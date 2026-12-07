# STAMV Perfume

Website bán nước hoa **mô phỏng** (Front-End thuần) cho bài tập lớn học phần **Thiết kế Web (IS19A)** – Học viện Ngân hàng, giảng viên TS. Ngô Văn Bình. Chủ đề nước hoa đã được giảng viên đồng ý.

> Mọi giá, ưu đãi, mã giảm giá và thông tin liên hệ là **dữ liệu giả lập**. Website không bán hàng, không có backend/cơ sở dữ liệu và không thu thập dữ liệu cá nhân thật.

- **Demo:** https://nuochoa.demoproject.io.vn
- **Repository:** `TODO: dán link GitHub`

## Thành viên và phân công

| Thành viên | MSSV | Vai trò     | Phần phụ trách                                     |
| ---------- | ---- | ----------- | -------------------------------------------------- |
| TODO       | TODO | Nhóm trưởng | Giao diện, CSS                                     |
| TODO       | TODO | Thành viên  | `calculator.js`, `validation.js`                   |
| TODO       | TODO | Thành viên  | `products.json`, `product.js`, `chitietsanpham.js` |
| TODO       | TODO | Thành viên  | Tài liệu, kiểm thử, deploy                         |

## Giao diện và chức năng

Giao diện là thiết kế gốc của nhóm (CSS riêng từng trang). Các chức năng yêu cầu của đề được gắn lên trên thiết kế đó.

| Trang              | Tệp                        | Tương tác chính                                                                                                                                                                                                      |
| ------------------ | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trang chủ          | `index.html`               | Hero, giới thiệu, **tab thương hiệu đổi video nền**, **5 khối sản phẩm tải bằng AJAX** (`home.json`), đánh giá, custom                                                                                               |
| Sản phẩm           | `product.html`             | **Tìm kiếm** (không phân biệt hoa/thường, dấu), **bộ lọc** mức giá / loại / thương hiệu, **5 kiểu sắp xếp**, phân trang 20 sp, trạng thái lưu trên URL                                                               |
| Chi tiết           | `chitietsanpham.html?id=…` | Đọc `id` từ query string, chọn dung tích/số lượng, thêm giỏ, mua ngay                                                                                                                                                |
| Tính giá           | `calculator.html`          | **Công cụ tính** giá đơn hàng: dung tích, số lượng, mã giảm giá, phí giao hàng                                                                                                                                       |
| Custom nước hoa    | `custom.html`              | Trang do nhóm thiết kế: chọn tầng hương (đầu/giữa/cuối), **khắc tên lên chai xem trước trực tiếp** (nội dung, kiểu chữ, màu), chọn dung tích (giá đổi theo), thẻ gợi ý tổ hợp, **thêm vào giỏ hàng chung**           |
| Giới thiệu         | `aboutus.html`             | Câu chuyện thương hiệu, mùi hương, giá trị                                                                                                                                                                           |
| Câu hỏi thường gặp | `cauhoi.html`              | Trang do nhóm thiết kế, dùng header/footer chung của website: **tìm kiếm**, **lọc theo danh mục**, accordion, nút phản hồi, **form gửi câu hỏi có kiểm tra dữ liệu** (JavaScript do nhóm viết: `javascript/CHTG.js`) |
| Liên hệ            | `lienhe.html`              | **Form validation** bằng JavaScript, lỗi hiện cạnh từng trường, alert thông báo                                                                                                                                      |
| Giỏ hàng           | modal trên mọi trang       | Lưu bằng `localStorage`, tăng/giảm/xóa                                                                                                                                                                               |

Dùng jQuery ở `core.js` (`$.ajax`), `main.js` (menu, thẻ sản phẩm, giỏ hàng) và các file xử lý trang. Bootstrap 4 dùng: lưới, modal (giỏ hàng), collapse (menu thu gọn), alert, spinner, list-group, các điều khiển biểu mẫu, button. Bootstrap được nạp bản **rút gọn** (`bootstrap-lite.css`) để không ghi đè CSS gốc của nhóm.

## Công nghệ

HTML5 ngữ nghĩa · CSS3 (Grid/Flexbox, media query) · JavaScript (DOM, sự kiện) · jQuery 3.6.4 · Bootstrap 4.6.2 · JSON/AJAX · Git/GitHub · Nginx.

## Chạy trên máy

Cần chạy qua máy chủ web (mở trực tiếp `file://` sẽ bị chặn AJAX).

```powershell
# Windows, không cần cài thêm gì
powershell -ExecutionPolicy Bypass -File scripts\serve.ps1
# mở http://localhost:8080/
```

Hoặc dùng tiện ích **Live Server** của VS Code, hoặc `python -m http.server 8080`.

## Kiểm thử

- `http://localhost:8080/tests/unit.html` → 31 test (công cụ tính, validator, tiện ích).
- `http://localhost:8080/tests/smoke.html` → 55 test thao tác giao diện (tab thương hiệu, tìm kiếm, lọc, sắp xếp, phân trang, chi tiết, giỏ hàng, tính giá, form liên hệ, trang FAQ).
- Bảng test case: [docs/TESTCASES.md](docs/TESTCASES.md).

## Cấu trúc thư mục

```
stamv-perfume/
├── index.html + các trang .html ở thư mục gốc:
│                     product, chitietsanpham, calculator, custom, aboutus, cauhoi, lienhe,
│                     tintuc, baiviet1-7, flashsale, dangnhap, thongtintaikhoan
├── css/              bootstrap-lite, style, style2, sanphamstyle, chitietsanpham,
│                     lienhestyle, chtg (trang FAQ), cs (trang Custom), *-extra, site-chrome (header/footer chung), app.css
├── javascript/       jquery, bootstrap bundle, core, main, home, brand-tabs, products,
│                     product-detail, calculator, validation, contact, chtg, cs
├── data/             products.json (100 bản ghi), home.json (25 sản phẩm trang chủ)
├── video_nen/        video nền theo thương hiệu (5 file mp4, khoảng 133 MB)
├── images/           logo, ảnh sản phẩm, ảnh nền (tên không dấu, chữ thường)
├── docs/             ARCHITECTURE, PROPOSAL, TESTCASES, AI_USAGE, DEPLOY, REPORT_OUTLINE,
│                     bao-cao/ (báo cáo Word), wireframes/
├──
├──
├── tests/            unit.html, smoke.html
├──
├── scripts/serve.ps1
└── .github/workflows/deploy.yml
```

## Triển khai

## Nguồn tài nguyên

| Tài nguyên                                                      | Giấy phép / nguồn                                                                                                                                                                                               |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bootstrap 4.6.2                                                 | MIT – getbootstrap.com                                                                                                                                                                                          |
| jQuery 3.6.4                                                    | MIT – jquery.com                                                                                                                                                                                                |
| Font Awesome 6.5.2 (CDN)                                        | Icons CC BY 4.0, Fonts SIL OFL, Code MIT – fontawesome.com                                                                                                                                                      |
| Google Fonts: Montserrat, Bodoni Moda, Plus Jakarta Sans (CDN)  | SIL OFL – fonts.google.com                                                                                                                                                                                      |
| Ảnh sản phẩm, logo, video nền                                   | Ảnh/video thương hiệu Gucci, Chanel, Dior, Tom Ford, YSL thu thập từ Internet; thuộc quyền của chủ sở hữu, chỉ dùng cho mục đích học tập. `TODO: ghi rõ nguồn từng ảnh nếu giảng viên yêu cầu`                  |
| Ảnh nền banner (`banner-home.jpg`, `banner-products.jpg`)       | Unsplash, tải về lưu cùng dự án                                                                                                                                                                                 |
| Ảnh trang FAQ (`faq-banner.jpg`, `faq-vip.jpg`, `faq-tips.jpg`) | Unsplash, tải về lưu cùng dự án (nhóm dùng trong thiết kế trang FAQ)                                                                                                                                            |
| Ảnh trang Custom (`custom-*.jpg/webp`)                          | Unsplash, Pinterest và một số trang bán hàng (nhóm dùng trong thiết kế), tải về lưu cùng dự án. Ảnh "Hương đầu" gốc bị trang nguồn chặn tải nên thay bằng `custom.jpg`. `TODO: xác nhận nguồn và quyền sử dụng` |
| Ảnh nền tầm nhìn/sứ mệnh (`vision-bg.jpg`, `mission-bg.jpg`)    | Pinterest, tải về lưu cùng dự án; `TODO: xác nhận nguồn và quyền sử dụng`                                                                                                                                       |
| Dữ liệu `products.json`, `home.json`                            | Giá, giảm giá, phân loại giới tính là dữ liệu giả lập do nhóm nhập                                                                                                                                              |

## Việc sử dụng AI

Xem [docs/AI_USAGE.md](docs/AI_USAGE.md).
