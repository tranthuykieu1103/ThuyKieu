# Công cụ phân tích Facebook Page

Công cụ tự động lấy bài viết của một Facebook Page (qua Apify), phân tích
tương tác và nhu cầu khách hàng, rồi xuất báo cáo HTML đẹp mắt.

## Quy trình 3 bước

1. **Lấy bài viết** — gọi Apify actor `apify/facebook-posts-scraper` để lấy
   10 bài viết gần nhất của page.
2. **Phân tích** — tính tổng/trung bình tương tác (thích, bình luận, chia sẻ),
   tìm bài hiệu quả nhất, trích từ khóa nổi bật và nhận diện 6 nhóm nhu cầu
   khách hàng (hỏi giá, đặt hàng, vận chuyển, tư vấn, khuyến mãi, liên hệ).
3. **Báo cáo** — tạo file HTML/CSS độc lập trong thư mục `output/`.

## Yêu cầu

- Node.js phiên bản 18 trở lên (không cần cài thêm thư viện nào).
- Một token API của Apify — lấy tại
  https://console.apify.com/account/integrations

## Cài đặt

```bash
cp .env.example .env
# Mở file .env và điền token Apify của bạn vào APIFY_API_TOKEN
```

## Sử dụng

```bash
# Phân tích một page bằng URL
node src/index.js https://www.facebook.com/highlandscoffeevietnam

# Hoặc chỉ cần tên page
node src/index.js highlandscoffeevietnam

# Tùy chọn số lượng bài viết (mặc định 10)
node src/index.js highlandscoffeevietnam --limit=10

# Chạy thử với dữ liệu mẫu (không gọi API, không tốn credit)
node src/index.js --mock
```

Sau khi chạy xong, mở file HTML trong thư mục `output/` bằng trình duyệt
để xem báo cáo.

## Cấu trúc dự án

```
src/
  index.js     — điểm vào CLI, điều phối 3 bước
  apify.js     — gọi Apify API để lấy bài viết Facebook
  analyzer.js  — phân tích tương tác và nhu cầu khách hàng
  report.js    — tạo báo cáo HTML/CSS
  config.js    — đọc token từ file .env
  mock.js      — dữ liệu mẫu để chạy thử
output/        — nơi lưu báo cáo HTML (tự tạo)
```

## Lưu ý

- File `.env` chứa token và **không** được đưa lên Git (đã có trong
  `.gitignore`). Tuyệt đối không chia sẻ token công khai.
- Mỗi lần chạy thật sẽ tiêu tốn credit trên tài khoản Apify của bạn.
- Apify chỉ lấy được dữ liệu công khai của page; số liệu bình luận/chia sẻ
  phụ thuộc vào dữ liệu mà actor trả về.
