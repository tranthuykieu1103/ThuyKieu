"""Sửa lỗi nhận dạng giọng nói + đánh dấu từ khóa (hl) cho phụ đề.

Dùng: python3 scripts/fix_words.py words.json fixes.json out.json
fixes.json = {"replace": {"Glot": "Claude", "tóc kênh": "token"}, "highlight": ["AI", "Claude", "100%"]}
- replace: hỗ trợ cụm 1-3 từ (cụm nhiều từ được gộp thành 1 word, giữ thời gian đầu-cuối)
- highlight: từ (không phân biệt hoa thường, bỏ dấu câu) sẽ tô coral khi được đọc
"""
import json, re, sys

words = json.load(open(sys.argv[1], encoding='utf-8'))
cfg = json.load(open(sys.argv[2], encoding='utf-8'))
rep = cfg.get('replace', {})
hl = {h.lower() for h in cfg.get('highlight', [])}
strip = lambda s: re.sub(r'[.,!?…"“”]', '', s).lower()

out, i = [], 0
while i < len(words):
    done = False
    for n in (3, 2, 1):
        chunk = words[i:i + n]
        if len(chunk) < n:
            continue
        key = ' '.join(strip(w['w']) for w in chunk)
        for src, dst in rep.items():
            if key == src.lower():
                tail = re.findall(r'[.,!?…]$', chunk[-1]['w'])
                out.append({'w': dst + (tail[0] if tail else ''), 's': chunk[0]['s'], 'e': chunk[-1]['e']})
                i += n
                done = True
                break
        if done:
            break
    if not done:
        out.append(dict(words[i]))
        i += 1

for w in out:
    if strip(w['w']) in hl or w['w'].lower() in hl:
        w['hl'] = True
json.dump(out, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'{len(out)} words, {sum(1 for w in out if w.get("hl"))} highlighted')
