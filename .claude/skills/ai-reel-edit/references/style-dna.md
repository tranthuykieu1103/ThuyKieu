# Style DNA — giải mã video mẫu

Nguồn: video TikTok 53.4s, 576×1024 (TikTok nén lại; bản dựng gốc 1080×1920 @30fps). Thông số dưới đây đã quy đổi về 1080×1920.

## 1. Định dạng & nhịp
| Mục | Giá trị |
|---|---|
| Khung | 1080×1920, 30fps, H.264 |
| Thời lượng nội dung | ~49s (+4s outro TikTok tự gắn) |
| Nhịp nói | 5.4 từ/giây, 0 khoảng lặng > 0.3s (jump-cut) |
| Số lần đổi hình | ~22 lần / 49s → trung bình 2.2s/lần |
| Loudness | ~-18 LUFS bản tải về (khuyên xuất -14 LUFS) |

## 2. Các lớp hình (dưới → trên)
1. Nền B-roll (stock footage tối 36% độ sáng + gradient) — chỉ ở scene B-roll
2. A-roll: full / tối 52% / PiP / ẩn
3. Nội dung scene (card, chữ, chart)
4. Khung cố định: thanh coral + hairline đỉnh; badge cam (0–8s)
5. Phụ đề karaoke

## 3. Màu
| Token | Hex | Dùng cho |
|---|---|---|
| accent | `#F4876F` | thanh đỉnh, từ khóa phụ đề |
| blush | `#F8DCD2` | dòng tiêu đề nghiêng, vòng %, đường chart, viền PiP, chữ quote |
| badge | `#F88000` | badge "VIDEO NÀY ĐƯỢC EDIT 100% BẰNG AI" |
| tagBg | `#804840` (≈ rgba(160,82,66,.78)) | nền tag "Code-based" |
| bgDark | `#0F121D` | nền B-roll khi không có footage |
| bgWarm | `#1A0F10` + radial `#3B1C18` | nền scene ảnh (ấm, nâu đỏ) |
| textDim | trắng 42% | từ phụ đề chưa đọc |
| hairline | trắng 16% | đường kẻ mảnh |

## 4. Chữ
| Vị trí | Font | Cỡ (px @1080) | Ghi chú |
|---|---|---|---|
| Phụ đề | Playfair Display 700 | 50 | tâm y=1485, bóng `0 2px 10px rgba(0,0,0,.65)` |
| Title hook | Playfair 700 / 700 italic | 112 / 120 | dòng nghiêng màu blush, xuất hiện khi được nói |
| Badge | Montserrat 800 UPPERCASE | 38 | cam, 2 dòng, top 196 |
| Quote | Playfair 400 italic | 58 | dấu ” blush 110px phía trên |
| Keyword tag | Playfair 700 italic | 96 | nền tagBg; dòng phụ JetBrains Mono 30 |
| Nhãn nhỏ | JetBrains Mono 400 UPPERCASE | 19–24 | giãn chữ 0.22–0.45em, trắng 55% |
| VS | Playfair 700 UPPERCASE | 92 | giãn chữ 0.13em, trắng 80% |

## 5. Vị trí cố định
- Lề an toàn: 66px trái/phải.
- Thanh coral: x=66, y=98, 94×6. Hairline: y=122, từ x=66 tới 1014.
- PiP: 368×460 (tỷ lệ 4:5, cắt video), top=134, cách lề 54, bo góc 22, viền blush 5px + bóng đổ. Góc trái (`tl`) cho ring/chart, góc phải (`tr`) cho imageCard.
- Card ảnh: 692×685 tại (194, 655), viền blush 5px, bo 18, caption Playfair 46 trên gradient đen.

## 6. Chuyển động
| Hiệu ứng | Thông số |
|---|---|
| Card vào | fade 0→1 + trượt lên 24px + scale .97→1, 0.3s, ease-out (0.16,1,0.3,1) |
| Card ra | fade 0.2s |
| Phần tử con (box, dòng, item) | xuất hiện đúng lúc nói từ đó, fade + trượt 18px 0.35s; nếu không có mốc: so le 0.15s |
| A-roll → B-roll | crossfade 0.3s |
| A-roll ↔ PiP | co/giãn khung 0.5s, ease-in-out (0.65,0,0.35,1), bo góc + viền tăng dần |
| Punch-in zoom | scale 1.12–1.15, tâm (50%, 38%), CẮT CỨNG không animate |
| Vòng % | đếm 0→giá trị trong 1.0s ease-out, nét 20px, track trắng 10% |
| Chart | vẽ đường 1.3s, chấm sáng xuất hiện ở cuối |
| Mũi tên CTA ↓↓↓ | nhún lên xuống ±6px |
| Ảnh trong card | zoom chậm 1.04→1.08 (Ken Burns) |

## 7. Phụ đề karaoke
- Chia trang: tối đa 5 từ hoặc 24 ký tự, ngắt ở dấu câu hoặc khi ngừng > 0.35s.
- Trang hiện tới khi trang sau bắt đầu → luôn có phụ đề, không nhấp nháy.
- Màu theo thời gian: chưa đọc trắng 42% → đã đọc trắng; từ khóa đã đọc → coral.
- Không pop/scale từng chữ (mẫu không dùng).

## 8. Âm thanh
- Chỉ giọng nói (không nhạc nền, không whoosh chuyển cảnh) — phổ tần không có nhạc.
- 1 tiếng chime (2 nốt ~1.3kHz + ~2kHz, tắt dần 1.2s) rất nhỏ ngay khi CTA hiện.
- Giọng: cắt sạch khoảng lặng, chuẩn hoá loudness.
