# AI Usage Log

> Nhật ký này ghi nhận việc dùng AI **đúng như đã diễn ra**. Mục có `TODO` là việc nhóm phải tự xác nhận/điền – **không điền thay bằng thông tin chưa làm thật**. Đề bài yêu cầu mọi mã do AI gợi ý phải được đọc, kiểm thử, chỉnh sửa và giải thích được; giảng viên có thể yêu cầu viết lại/sửa một phần mã khi bảo vệ.

## Entry 01 – Dựng khung dự án và mã nguồn

- **Công cụ:** Claude Code (mô hình Claude Sonnet 5.5, Anthropic)
- **Ngày:** 14/11/2026
- **Mục đích:** Phân tích yêu cầu đề bài; dựng lại website nước hoa theo cấu trúc đề (pages/, assets/, products.json); viết mã HTML/CSS/JS, tài liệu và cấu hình deploy.
- **Tóm tắt prompt:** Cung cấp file đề bài; yêu cầu kiểm tra yêu cầu để đạt điểm cao; yêu cầu “code dự án chuyên nghiệp”, giữ chủ đề nước hoa đã được giảng viên đồng ý, deploy lên VPS Linux.
- **Đầu ra đã dùng:**
  - `assets/js/*.js`: tải JSON/AJAX, tìm kiếm/lọc/sắp xếp/phân trang, trang chi tiết, công cụ tính giá, validation, giỏ hàng localStorage, hành vi jQuery chung.
  - `assets/css/main.css`, 7 trang HTML, `assets/data/products.json` (trích từ danh sách 100 sản phẩm của website cũ của nhóm; giá/giảm giá/phân loại giới tính là dữ liệu giả lập).
  - `tests/unit.html`, `tests/smoke.html`, `scripts/serve.ps1`, `deploy/nginx.conf`, `.github/workflows/deploy.yml`, các file trong `docs/`.
- **Cách kiểm chứng đã thực hiện (trong phiên làm việc):** chạy `tests/unit.html` (31/31 đạt) và `tests/smoke.html` (15/15 đạt) bằng Microsoft Edge ở chế độ headless; kiểm tra liên kết/ảnh nội bộ (0 liên kết hỏng); kiểm tra không tràn ngang ở 360px và 768px; xem ảnh chụp trang chủ.
- **Cách kiểm chứng nhóm còn phải làm:** `TODO` đọc và giải thích được từng file JS; `TODO` chạy lại test và ghi kết quả vào `docs/TESTCASES.md` mục E; `TODO` kiểm tra thủ công trên điện thoại thật và trình duyệt khác; `TODO` ghi tên thành viên review từng phần.
- **File/commit liên quan:** `TODO` ghi hash commit sau khi commit lần đầu.

## Entry 02 – (mẫu, nhóm tự điền cho các lần dùng AI sau)

- Công cụ: …
- Ngày: …
- Mục đích: …
- Tóm tắt prompt: …
- Đầu ra đã dùng (đã chỉnh sửa gì): …
- Cách kiểm chứng: …
- File/commit liên quan: …

## Cam kết

- Không đưa dữ liệu cá nhân, mật khẩu, khóa API hay thông tin nội bộ lên công cụ AI.
- Thư viện, ảnh và đoạn mã tham khảo đã ghi nguồn trong `README.md`.
- `TODO` Mỗi thành viên xác nhận phần mình hiểu và tự giải thích được: ____________________
