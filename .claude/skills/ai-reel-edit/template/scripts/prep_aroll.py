"""B1 — Chuẩn bị A-roll (cảnh quay nói chuyện): cắt khoảng lặng kiểu jump-cut, đưa về 1080x1920 @30fps,
chuẩn hoá âm lượng -14 LUFS (chuẩn TikTok/Reels).

Dùng: python3 scripts/prep_aroll.py raw.mp4 public/aroll.mp4 [--noise -35] [--min-silence 0.25] [--pad 0.06]
Video gốc giải mã: KHÔNG còn khoảng lặng nào > 0.3s, nhịp ~5.4 từ/giây.
"""
import argparse, json, re, subprocess

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--noise', type=float, default=-35, help='ngưỡng im lặng (dB)')
ap.add_argument('--min-silence', type=float, default=0.25, help='khoảng lặng tối thiểu để cắt (giây)')
ap.add_argument('--pad', type=float, default=0.06, help='giữ lại đệm trước/sau mỗi câu (giây)')
a = ap.parse_args()

dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a.src]))
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', a.src, '-af', f'silencedetect=noise={a.noise}dB:d={a.min_silence}', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
if len(ends) < len(starts):
    ends.append(dur)

keep, cur = [], 0.0
for s, e in zip(starts, ends):
    if s - cur > 0.05:
        keep.append([max(0, cur - a.pad), min(dur, s + a.pad)])
    cur = e
if dur - cur > 0.05:
    keep.append([max(0, cur - a.pad), dur])
merged = []
for k in keep:
    if merged and k[0] - merged[-1][1] < 0.1:
        merged[-1][1] = k[1]
    else:
        merged.append(k)

parts, labels = [], []
for i, (s, e) in enumerate(merged):
    parts.append(f'[0:v]trim={s:.3f}:{e:.3f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS[a{i}]')
    labels.append(f'[v{i}][a{i}]')
fc = ';'.join(parts) + f";{''.join(labels)}concat=n={len(merged)}:v=1:a=1[vc][ac];" \
     "[vc]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1[vo];" \
     "[ac]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ao]"
open(a.dst + '.filter.txt', 'w').write(fc)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.src, '-filter_complex_script', a.dst + '.filter.txt',
                '-map', '[vo]', '-map', '[ao]', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
                '-c:a', 'aac', '-b:a', '192k', a.dst], check=True)
new = sum(e - s for s, e in merged)
json.dump({'segments': merged, 'before': dur, 'after': new}, open(a.dst + '.cuts.json', 'w'), indent=1)
print(f'Đã cắt {len(merged)} đoạn: {dur:.1f}s -> {new:.1f}s (bỏ {dur - new:.1f}s khoảng lặng)')
