# STAMV Perfume

Website bán nước hoa **mô phỏng** (Front-End thuần) cho bài tập lớn học phần **Thiết kế Web (IS19A)** – Học viện Ngân hàng, giảng viên TS. Ngô Văn Bình. Chủ đề nước hoa đã được giảng viên đồng ý.

> Mọi giá, ưu đãi, mã giảm giá và thông tin liên hệ là **dữ liệu giả lập**. Website không bán hàng, không có backend/cơ sở dữ liệu và không thu thập dữ liệu cá nhân thật.

- **Demo:** `TODO: dán URL website sau khi deploy`
- **Repository:** `TODO: dán link GitHub`

## Thành viên và phân công

| Thành viên | MSSV | Vai trò | Phần phụ trách |
|---|---|---|---|
| TODO | TODO | Nhóm trưởng | Giao diện, `main.css` |
| TODO | TODO | Thành viên | `calculator.js`, `validation.js` |
| TODO | TODO | Thành viên | `products.json`, `products.js`, `product-detail.js` |
| TODO | TODO | Thành viên | Tài liệu, kiểm thử, deploy |

## Chức năng

| Trang | Tệp | Tương tác chính |
|---|---|---|
| Trang chủ | `index.html` | Hero, thương hiệu, **sản phẩm nổi bật tải bằng AJAX** |
| Danh mục | `pages/products.html` | **Tìm kiếm** (không phân biệt hoa/thường, dấu), **lọc** 3 tiêu chí (hãng, giới tính, khoảng giá), **sắp xếp** 5 kiểu, phân trang, trạng thái URL |
| Chi tiết | `pages/product-detail.html?id=…` | Đọc `id` từ query string, chọn dung tích/số lượng, tabs, sản phẩm liên quan |
| Tính giá | `pages/calculator.html` | **Công cụ tính** giá đơn hàng: dung tích, số lượng, mã giảm giá, phí giao hàng |
| Giới thiệu | `pages/about.html` | Vấn đề, người dùng, giá trị, hướng phát triển |
| Câu hỏi | `pages/faq.html` | Accordion (Bootstrap collapse) |
| Liên hệ | `pages/contact.html` | **Form validation** bằng JavaScript, lỗi hiện cạnh từng trường |
| Giỏ hàng | modal trên mọi trang | Lưu bằng `localStorage`, tăng/giảm/xóa |

Dùng jQuery ở: `main.js` (điều hướng, cuộn mượt, back-to-top, modal giỏ hàng), `core.js` (`$.ajax`), các file xử lý trang. Bootstrap 4 dùng: navbar, grid, modal, collapse/accordion, tabs, breadcrumb, pagination, alert, form controls; được tùy biến mạnh bằng `assets/css/main.css`.

## Công nghệ

HTML5 ngữ nghĩa · CSS3 (biến CSS, Flexbox/Grid) · JavaScript (DOM, sự kiện) · jQuery 3.6.4 · Bootstrap 4.6.2 · JSON/AJAX · Git/GitHub · Nginx.

## Chạy trên máy

Cần chạy qua máy chủ web (mở trực tiếp `file://` sẽ bị chặn AJAX).

```powershell
# Windows, không cần cài thêm gì
powershell -ExecutionPolicy Bypass -File scripts\serve.ps1
# mở http://localhost:8080/
```

Hoặc dùng tiện ích **Live Server** của VS Code, hoặc `python -m http.server 8080`.

## Kiểm thử

- Mở `http://localhost:8080/tests/unit.html` → 31 test (công cụ tính, validator, tiện ích).
- Mở `http://localhost:8080/tests/smoke.html` → 15 test thao tác giao diện (tìm kiếm, lọc, chi tiết, giỏ hàng, tính giá, form).
- Bảng test case: [docs/TESTCASES.md](docs/TESTCASES.md).

## Cấu trúc thư mục

> Muốn đọc code nhanh? Xem [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (thứ tự đọc, bản đồ trang → JS, luồng dữ liệu) và [CONTRIBUTING.md](CONTRIBUTING.md) (Git flow, quy ước).

```
stamv-perfume/
├── index.html
├── pages/            products, product-detail, calculator, about, faq, contact
├── assets/
│   ├── css/          bootstrap.min.css, main.css
│   ├── js/           jquery, bootstrap bundle, core, main, home, products,
│   │                 product-detail, calculator, validation, contact
│   ├── data/         products.json (100 bản ghi)
│   └── images/       logo, ảnh sản phẩm (tên không dấu, chữ thường)
├── docs/             ARCHITECTURE, PROPOSAL, TESTCASES, AI_USAGE, DEPLOY, REPORT_OUTLINE, wireframes/
├── CONTRIBUTING.md   quy ước Git và mã nguồn
├── .editorconfig
├── tests/            unit.html, smoke.html
├── deploy/nginx.conf
├── scripts/serve.ps1
└── .github/workflows/deploy.yml
```

## Triển khai

Xem [docs/DEPLOY.md](docs/DEPLOY.md) (VPS Linux + Nginx, có thể tự động bằng GitHub Actions).

## Nguồn tài nguyên

| Tài nguyên | Giấy phép / nguồn |
|---|---|
| Bootstrap 4.6.2 | MIT – getbootstrap.com |
| jQuery 3.6.4 | MIT – jquery.com |
| Font Awesome 6.5.2 (CDN) | Icons CC BY 4.0, Fonts SIL OFL, Code MIT – fontawesome.com |
| Google Fonts: Montserrat, Playfair Display (CDN) | SIL OFL – fonts.google.com |
| Ảnh sản phẩm, logo | Ảnh thương hiệu Gucci, Chanel, Dior, Tom Ford, YSL thu thập từ Internet; thuộc quyền của chủ sở hữu, chỉ dùng cho mục đích học tập. `TODO: ghi rõ nguồn từng ảnh nếu giảng viên yêu cầu` |
| Dữ liệu `products.json` | Giá, giảm giá, phân loại giới tính là dữ liệu giả lập do nhóm nhập |

## Việc sử dụng AI

Xem [docs/AI_USAGE.md](docs/AI_USAGE.md).
