# `public/edit.json` — kịch bản dựng

Mọi thời gian tính bằng **giây trên A-roll đã cắt** (khớp với `words.json`).

```jsonc
{
  "fps": 30,
  "durationSec": 49.0,                 // = thời điểm kết thúc từ cuối + ~0.8s
  "aroll": "aroll.mp4",                // file trong public/
  "hookBadge": {"text": "VIDEO NÀY ĐƯỢC EDIT\n100% BẰNG AI", "from": 0, "to": 7.85},
  "zooms": [{"from": 2.95, "to": 3.47, "scale": 1.15}],   // punch-in cắt cứng, chỉ khi A-roll full/tối
  "sfx": [{"src": "chime.wav", "at": 47.15, "volume": 0.15}],
  "music": {"src": "bed.mp3", "volume": 0.06},            // tùy chọn — mẫu KHÔNG dùng
  "words": [{"w": "Đây", "s": 0.0, "e": 0.18, "hl": false}],
  "scenes": [ /* xem bên dưới */ ]
}
```

A-roll tự đổi trạng thái theo loại scene:
- **tối (dim)**: `title`, `quote`, `bigText`, `keyword`, `steps`, `cta`
- **PiP**: `ring`, `chart` (mặc định trái), `imageCard` (mặc định phải) — đổi bằng `"pip": "tl" | "tr"`
- **ẩn (B-roll toàn màn)**: `flow`, `grid`, `versus`
- ngoài scene: **full**

`bg` (tùy chọn, scene B-roll/PiP): tên file video/ảnh trong `public/` làm nền (tự tối 64%).

## Các scene

```jsonc
{"type": "title", "from": 0, "to": 2.95,
 "lines": [{"text": "Dùng AI"}, {"text": "để edit"}, {"text": "hàng loạt video", "italic": true, "at": 0.9}]}

{"type": "quote", "from": 11.0, "to": 13.4, "text": "Không cần chỉnh sửa hay góp ý gì cho nó luôn."}

{"type": "bigText", "from": 14.9, "to": 16.9, "text": "chi phí không hề đáng kể"}   // nên kèm 1 zoom cùng khoảng

{"type": "keyword", "from": 23.5, "to": 25.8, "tag": "Code-based", "sub": "Tạo video với độ chính xác cao"}

{"type": "steps", "from": 42.6, "to": 43.9, "title": "Cài đặt lần đầu",
 "items": [{"meta": "~15 phút", "text": "Sẵn sàng sử dụng", "at": 42.8}]}

{"type": "cta", "from": 46.9, "to": 49.0, "title": "Comment \"Claude Video\"", "sub": "Để nhận ngay hướng dẫn chi tiết"}

{"type": "flow", "from": 3.47, "to": 6.2, "bg": "phone.mp4",
 "boxes": [{"text": "Ra lệnh bằng văn bản", "at": 3.7}, {"text": "AI tạo video minh họa", "at": 4.9}]}

{"type": "ring", "from": 7.85, "to": 11.0, "value": 100, "label": "DO CLAUDE AI TẠO RA", "countSec": 1.0, "pip": "tl"}

{"type": "imageCard", "from": 17.6, "to": 20.9, "src": "robot.jpg", "caption": "Chi phí chỉ dựa trên token tiêu thụ", "pip": "tr"}

{"type": "grid", "from": 25.8, "to": 34.6, "title": "Năng lực của AI", "bg": "timeline.mp4",
 "items": [{"big": "Motion", "small": "Graphic"}, {"big": "Hiệu ứng", "small": "Chữ"}, {"big": "Chèn ảnh", "small": "Tùy chọn"}]}
 // items không có "at" → tự so le 0.15s; tối đa 4 item

{"type": "versus", "from": 34.6, "to": 37.8, "a": "VIDEO DỌC", "b": "VIDEO NGANG", "vs": "vs"}

{"type": "chart", "from": 39.1, "to": 41.0, "title": "Tiết kiệm chi phí Editor", "direction": "down", "pip": "tl"}
```

## Giới hạn độ dài chữ (để không tràn khung)
| Scene | Tối đa |
|---|---|
| title | 3 dòng × ~12 ký tự |
| quote | ~60 ký tự |
| bigText | ~28 ký tự |
| keyword.tag | ~12 ký tự |
| flow box | ~24 ký tự, tối đa 3 box |
| grid big | ~9 ký tự |
| versus a/b | ~12 ký tự |
| chart title | ~26 ký tự |
| cta title | ~26 ký tự |

## Thêm loại scene mới
Thêm 1 nhánh trong `src/types.ts` (union `Scene`) + 1 `case` trong `src/scenes/Scenes.tsx`, và (nếu cần) khai báo chế độ A-roll trong `modeOf()` ở `src/components/Aroll.tsx`. Giữ đúng font/màu trong `theme.ts`.
