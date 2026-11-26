"""B2 — Bóc lời có mốc thời gian TỪNG TỪ (để làm phụ đề karaoke + canh B-roll đúng lúc nói).

Dùng: python3 scripts/transcribe.py public/aroll.mp4 words.json [--model medium]
Cài: pip install faster-whisper   (model tải tự động lần đầu; 'small' nhanh, 'medium'/'large-v3' chuẩn hơn với tiếng Việt)
Ra: words.json [{"w","s","e"}] + words.txt (đọc soát lỗi chính tả)
"""
import argparse, json, subprocess
import numpy as np
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--model', default='medium'); ap.add_argument('--lang', default='vi')
a = ap.parse_args()

# Đọc audio bằng ffmpeg -> numpy (tránh lỗi phiên bản PyAV)
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', a.src, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'])
audio = (np.frombuffer(raw, np.int16) / 32768).astype(np.float32)

model = WhisperModel(a.model, device='cpu', compute_type='int8')
segs, _ = model.transcribe(audio, language=a.lang, word_timestamps=True)
words, lines = [], []
for s in segs:
    lines.append(f'[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}')
    words += [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for w in s.words if w.word.strip()]
json.dump(words, open(a.dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
open(a.dst.replace('.json', '.txt'), 'w', encoding='utf-8').write('\n'.join(lines))
print('\n'.join(lines))
print(f'\n{len(words)} từ, {len(words) / max(1e-6, words[-1]["e"]):.1f} từ/giây')
