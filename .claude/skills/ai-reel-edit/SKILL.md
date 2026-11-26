---
name: ai-reel-edit
description: Dựng video dọc talking-head (TikTok/Reels/Shorts) theo đúng phong cách "Video này được edit 100% bằng AI" — phụ đề karaoke serif, card chữ trên nền tối, B-roll motion graphic (vòng %, flow, grid, VS, chart, ảnh AI), PiP người nói co về góc, jump-cut sạch khoảng lặng. Dùng khi người dùng đưa video quay thô / kịch bản và muốn edit giống mẫu này, hoặc nói "edit video như mẫu", "làm phụ đề + broll", "dựng reel bằng code", "ai reel edit".
---

# AI Reel Edit — dựng video giống mẫu 100% bằng code (Remotion)

Video mẫu được dựng **bằng code** (React/Remotion), không phải CapCut. Skill này gồm:
- `template/` — project Remotion đã code sẵn toàn bộ hiệu ứng của mẫu (đã render thử, so khung hình với bản gốc).
- `references/style-dna.md` — thông số giải mã: màu, font, vị trí pixel, chuyển cảnh, âm thanh.
- `references/original-timeline.md` — timeline từng giây của video mẫu (dùng làm khuôn khi lên kịch bản dựng).
- `references/edit-schema.md` — cấu trúc file `edit.json` (kịch bản dựng) + mọi loại scene.

## Quy trình (làm đúng thứ tự)

**B0 — Mục tiêu.** Hỏi người dùng nếu thiếu: video quay thô (A-roll — cảnh người nói), từ khóa thương hiệu cần viết đúng, CTA cuối (comment gì / nhận gì), có B-roll/ảnh minh họa riêng không. Không bịa số liệu đưa lên card.

**B1 — Cài template (1 lần).**
```bash
cp -r <skill>/template ./reel && cd reel && npm install
# Nếu máy không tải được Chrome của Remotion: export REMOTION_CHROME=/đường/dẫn/chrome
```

**B2 — Chuẩn bị A-roll** (cắt khoảng lặng, 1080x1920, -14 LUFS):
```bash
python3 scripts/prep_aroll.py raw.mp4 public/aroll.mp4
```
Mẫu gốc: không còn khoảng lặng > 0.3s, nhịp ~5.4 từ/giây. Nếu người nói bị cắt cụt chữ → tăng `--pad 0.1`; còn hụt hơi dài → giảm `--min-silence 0.2`.

**B3 — Bóc lời từng từ** (`pip install faster-whisper`):
```bash
python3 scripts/transcribe.py public/aroll.mp4 words.json --model medium
```

**B4 — Soát chính tả + chọn từ nhấn.** Whisper hay sai tên riêng/thuật ngữ (mẫu: "Glot"→Claude, "tóc kênh"→token, "cost"→code). Đọc `words.txt`, tạo `fixes.json`, rồi:
```bash
python3 scripts/fix_words.py words.json fixes.json words_fixed.json
```
Từ nhấn (`highlight`, tô coral): ~1 từ / 2–3 giây — tên sản phẩm, con số, động từ hành động, từ "đắt giá" của câu. Không nhấn từ đệm.

**B5 — Lên kịch bản dựng `public/edit.json`.** Đọc `references/edit-schema.md` + `references/original-timeline.md`. Quy tắc nhịp của mẫu:
1. **0–3s hook**: scene `title` (2 dòng trắng + 1 dòng nghiêng hồng kem) + `hookBadge` cam ở đỉnh, giữ badge tới khi vào B-roll đầu tiên (~8s).
2. **Cứ 2–4 giây phải đổi hình**: luân phiên A-roll full ↔ punch-in zoom 1.12–1.15 (cắt cứng) ↔ card overlay ↔ B-roll.
3. Tỷ lệ mẫu: ~45% A-roll (có zoom), ~20% A-roll tối + card chữ, ~35% B-roll motion graphic.
4. Chọn scene theo nội dung câu nói:
   | Câu nói có… | Scene |
   |---|---|
   | quy trình A → B | `flow` |
   | con số %, tỷ lệ | `ring` (có PiP) |
   | câu "đinh", trích dẫn | `quote` |
   | cụm nhấn mạnh ngắn | `bigText` (kèm zoom) |
   | khái niệm/thuật ngữ | `keyword` |
   | danh sách 2–4 tính năng | `grid` |
   | so sánh 2 thứ | `versus` |
   | tăng/giảm chi phí, xu hướng | `chart` (có PiP) |
   | ảnh minh họa/AI image | `imageCard` (có PiP) |
   | thời gian/các bước | `steps` |
   | kêu gọi comment | `cta` (+ SFX chime) |
5. Mốc `from` của scene = thời điểm từ khóa tương ứng bắt đầu được nói (lấy `s` trong words). Phần tử con (`at`) xuất hiện đúng lúc nói từ đó.
6. Không để 2 scene chồng nhau; giữa 2 scene B-roll nên có ≥1.2s A-roll để người xem thấy lại mặt.

**B6 — QA khung hình** trước khi render full (rẻ, nhanh):
```bash
node scripts/stills.mjs 1.5 5 9 18 27 40 47   # ra out/still_*.png — mở xem từng ảnh
```
Kiểm: chữ không đè mặt người nói, phụ đề ≤1 dòng, card không tràn lề 66px, tiếng Việt không vỡ dấu.

**B7 — Render**: `npx remotion render Reel out/reel.mp4` (hoặc `npm run studio` để xem/chỉnh trực quan).

## Những thứ KHÔNG được đổi nếu muốn giống mẫu
- Font: Playfair Display (mọi chữ chính, Bold/Italic), JetBrains Mono (nhãn nhỏ viết hoa giãn chữ), Montserrat ExtraBold (badge cam).
- Bảng màu trong `template/src/theme.ts` (coral `#F4876F`, hồng kem `#F8DCD2`, cam badge `#F88000`, nền `#0F121D`).
- Khung cố định: thanh coral 94×6px + hairline trắng 16% ở đỉnh — hiện suốt video.
- Phụ đề: Playfair Bold 50px, tâm ở y=1485 (77% chiều cao), 3–5 từ/trang, chưa đọc = trắng 42%, đã đọc = trắng, từ khóa đã đọc = coral. Không viền, chỉ bóng mờ.
- Chuyển cảnh: crossfade 0.3s A-roll↔B-roll; PiP co/giãn 0.5s ease-in-out; card vào = fade + trượt lên 24px trong 0.3s; zoom là cắt cứng (không animate).
- Âm thanh: chỉ giọng nói, không nhạc nền; 1 tiếng chime nhỏ khi CTA hiện (`scripts/make_chime.sh`).

## Lưu ý
- Logo TikTok + màn outro TikTok trong video mẫu là do TikTok tự gắn khi tải về — KHÔNG dựng lại.
- B-roll nền (điện thoại, màn hình dựng phim, chart nến) trong mẫu là stock footage tối đi ~65%: đặt file vào `public/` rồi khai báo `"bg": "ten_file.mp4"`. Không có thì template dùng gradient tối (vẫn đẹp).
- Ảnh cho `imageCard`: ảnh AI (Nano Banana / Midjourney) hoặc ảnh chụp màn hình website, tỷ lệ ~1:1.
