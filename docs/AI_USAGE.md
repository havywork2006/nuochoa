# AI Usage Log

> Nhật ký này ghi nhận việc dùng AI **đúng như đã diễn ra**. Mục có `TODO` là việc nhóm phải tự xác nhận/điền – **không điền thay bằng thông tin chưa làm thật**. Đề bài yêu cầu mọi mã do AI gợi ý phải được đọc, kiểm thử, chỉnh sửa và giải thích được; giảng viên có thể yêu cầu viết lại/sửa một phần mã khi bảo vệ.

## Phần nhóm tự thực hiện (không dùng AI)

Mã gốc của từng thành viên được lưu nguyên trạng trong `docs/code-goc/<tên-thành-viên>/`, kèm file ghi chú do chính thành viên viết. Đây là nguồn của giao diện và phần lớn tính năng trang; AI (xem các Entry bên dưới) dùng các file này làm đầu vào để ghép vào cấu trúc chung và bổ sung chức năng đề yêu cầu.

| Thành viên | Phần tự làm | File gốc (`docs/code-goc/…`) | Đã đưa vào website |
|---|---|---|---|
| Hoàng Đình Sáng | Trang danh sách sản phẩm: lưới sản phẩm, header 3 nút, mega menu ghim, bộ lọc đa điều kiện (mức giá, loại, thương hiệu) có ô tìm trong từng nhóm, thanh tìm kiếm trượt có gợi ý kèm ảnh/giá, sắp xếp theo tên/giá. Trang đăng nhập/đăng ký: 2 tab, ẩn/hiện mật khẩu, kiểm tra xác nhận mật khẩu, lưu tài khoản bằng `localStorage`. Trang thông tin tài khoản: xem/sửa hồ sơ, địa chỉ, tùy chọn email, chặn trang khi chưa đăng nhập, đăng xuất. | `hoang-dinh-sang/`: `product.*`, `dangnhap.*`, `thongtintaikhoan.*` | `pages/products.html` (giao diện), `pages/dangnhap.html`, `pages/thongtintaikhoan.html` + CSS/JS tương ứng |
| Lưu Trà My | Mục Feedback (đánh giá khách hàng), mục Custom nước hoa ở trang chủ, chân trang (footer) chung; tham gia trang Custom nước hoa, FAQ, Giới thiệu. | `luu-tra-my/`: `fb.*`, `custom.*`, `cs.js`, `CHTG.*`, `about.*` | Khối feedback và footer, `pages/custom.html` + `assets/js/cs.js`, `pages/faq.html`, `pages/about.html` |
| Phạm Thanh Thùy | Phần Giới thiệu (trang chủ và trang riêng); trang FAQ (giao diện, accordion, responsive); trang Custom nước hoa. | `pham-thanh-thuy/`: `about.html`, `CHTG.*`, `custom.*` | `pages/about.html`, `pages/faq.html` + `assets/js/chtg.js`, `pages/custom.html` |
| Trịnh Trúc Anh | Trang Liên hệ (thông tin cửa hàng, form); Flash Sale (đồng hồ đếm ngược theo khung giờ, lọc theo khung giờ, sắp xếp, nhãn giảm giá, thanh "đã bán", thêm giỏ); Tin tức (bài nổi bật, lọc chuyên mục, phân trang) và 7 trang chi tiết bài viết; các khu sản phẩm trang chủ (nổi bật, mới, flash sale, nam/nữ). | `trinh-truc-anh/`: `lienhe.*`, `flashsale.*`, `tintuc.*`, `baiviet*.html`, `baiviet.css`, `sp.*` | `pages/contact.html`, `pages/flashsale.html`, `pages/tintuc.html`, `pages/baiviet1–7.html`, các khối sản phẩm trang chủ |

Ghi chú:

- Với trang FAQ (`chtg.js`) và Custom (`cs.js`), code chạy trên website là code của nhóm; AI chỉ thêm các đoạn có đánh dấu `[TÍCH HỢP]` (xem Entry 03, 04).
- Ở các trang còn lại, giao diện HTML/CSS là của nhóm, còn phần JS xử lý dữ liệu (AJAX, lọc/sắp xếp, giỏ hàng, tính giá, validation) do AI viết lại theo markup gốc (xem Entry 01, 02).
- `TODO` Lưu Trà My và Phạm Thanh Thùy cùng ghi phụ trách FAQ, Custom và Giới thiệu: hai bạn ghi rõ ai làm phần nào (giao diện/CSS/JS) để tránh trùng.
- `TODO` Bổ sung MSSV và phần việc của các thành viên chưa có trong bảng (nếu có).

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

## Entry 02 – Dựng lại website theo giao diện gốc của nhóm

- **Công cụ:** Claude Code (mô hình Claude Sonnet 5.5, Anthropic)
- **Ngày:** 20/11/2026
- **Mục đích:** Bản dựng ở Entry 01 có giao diện khác thiết kế gốc của nhóm. Yêu cầu: sửa lại để trông giống bản gốc, vẫn giữ các chức năng đề yêu cầu (JSON/AJAX, Bootstrap, jQuery, công cụ tính, validation).
- **Tóm tắt prompt:** Nhóm chọn hướng “giữ giao diện gốc, thêm tính năng đề yêu cầu”.
- **Đầu ra đã dùng:**
  - Chuyển HTML và CSS gốc của nhóm sang cấu trúc mới bằng script (đổi đường dẫn ảnh/video, tách script inline, thay danh sách sản phẩm viết cứng bằng vùng nạp dữ liệu). Script chuyển đổi chỉ chạy một lần ngoài repo; HTML trong repo là nguồn chính.
  - `assets/js/*.js` viết lại theo markup gốc (`core.js`, `main.js`, `home.js`, `brand-tabs.js`, `products.js`, `product-detail.js`, `contact.js`); `calculator.js` và `validation.js` giữ lại.
  - `assets/css/app.css` (bổ sung responsive, giỏ hàng, tính giá), `bootstrap-lite.css` (Bootstrap bỏ phần reset toàn cục), `assets/data/home.json` (trích từ các thẻ viết sẵn ở trang chủ gốc).
  - Tải 4 ảnh nền ngoài (Unsplash, Pinterest) về lưu cùng dự án vì CSP của server chỉ cho ảnh từ chính site.
- **Cách kiểm chứng đã thực hiện:** so ảnh chụp bản mới và bản gốc ở cùng độ rộng; chạy `tests/unit.html` (31/31) và `tests/smoke.html` (28/28) bằng Microsoft Edge ở chế độ không giao diện; kiểm tra không còn liên kết/ảnh hỏng; đo tràn ngang ở 360px và 768px.
- **Cách kiểm chứng nhóm còn phải làm:** `TODO` đọc và giải thích được từng file JS; `TODO` so với bản gốc trên máy mình và báo điểm khác biệt; `TODO` kiểm tra bằng bàn phím và trên điện thoại thật.
- **File/commit liên quan:** `TODO` ghi hash commit.

## Entry 03 – Tích hợp trang Câu hỏi thường gặp do nhóm thiết kế

- **Công cụ:** Claude Code (mô hình Claude Sonnet 5.5, Anthropic)
- **Ngày:** 21/11/2026
- **Mục đích:** Đưa trang `CHTG.html` + `CHTG.css` của nhóm vào website thay trang FAQ cũ. Ban đầu giữ header/footer riêng của nhóm; sau đó nhóm yêu cầu dùng header/footer chung của website để có menu đầy đủ và giỏ hàng.
- **Tóm tắt prompt:** “Đây là phần nhóm tôi làm, thêm vào nhé rồi tôi gửi CSS.”
- **Đầu ra đã dùng:** `pages/faq.html` (chuyển từ file của nhóm: bỏ `onclick` inline, thêm nhãn truy cập và khung báo lỗi), `assets/js/chtg.js` (ban đầu AI viết theo markup vì chưa có file JS của nhóm; sau khi nhóm gửi `CHTG.js` thì thay bằng code của nhóm, AI chỉ thêm các đoạn đánh dấu `[TÍCH HỢP]`: nối sự kiện thay cho `onclick` bị CSP chặn, thuộc tính truy cập, tìm kiếm không dấu, kiểm tra dữ liệu form), `assets/css/chtg-extra.css`, `assets/css/site-chrome.css` (trích phần header/footer chung từ `lienhestyle.css`). CSS của nhóm giữ nguyên, chỉ đổi 1 ảnh nền từ Unsplash sang ảnh lưu cùng dự án vì CSP của server.
- **Cách kiểm chứng đã thực hiện:** 10 test mới trong `tests/smoke.html` (tổng 37/37 đạt), ảnh chụp desktop và điện thoại.
- **Cách kiểm chứng nhóm còn phải làm:** `TODO` đọc và giải thích được `chtg.js` (phần của nhóm và các đoạn `[TÍCH HỢP]`).
- **File/commit liên quan:** `TODO`
## Entry 04 – Tích hợp trang Custom nước hoa

- **Công cụ:** Claude Code (mô hình Claude Sonnet 5.5, Anthropic)
- **Ngày:** 22/11/2026
- **Mục đích:** Đưa trang `cs.html` + `cs.css` của nhóm vào cả thư mục gốc `nuochoa` và dự án `stamv-perfume`, dùng header/footer chung, nối nút “Custom Nước hoa” của header.
- **Tóm tắt prompt:** “Bây giờ đến phần custom nước hoa nha” kèm file HTML và CSS.
- **Đầu ra đã dùng:** `pages/custom.html` và `custom.html` (nội dung của nhóm, thay header/footer, ảnh ngoài tải về lưu cùng dự án), `assets/css/cs-extra.css`, `site-chrome.css`, `assets/js/cs.js` (ban đầu AI viết theo id/class trong HTML vì chưa có JS; sau khi nhóm gửi `cs.js` thì thay bằng code của nhóm, AI chỉ thêm các đoạn đánh dấu `[TÍCH HỢP]`: bỏ qua giá trị không có trong danh sách hương, bấm cả thẻ/bàn phím cho gợi ý, aria-pressed, thêm vào giỏ hàng chung), thêm trường `unitPrice` cho giỏ hàng (`core.js`, `main.js`) để sản phẩm Custom có giá riêng theo dung tích.
- **Cách kiểm chứng đã thực hiện:** 13 test mới trong `tests/smoke.html` (tổng 55/55 đạt), ảnh chụp desktop và điện thoại.
- **Cách kiểm chứng nhóm còn phải làm:** `TODO` đọc và giải thích được `cs.js` (phần của nhóm và các đoạn `[TÍCH HỢP]`); `TODO` xác nhận nguồn ảnh.
- **File/commit liên quan:** `TODO`
## Entry 05 – (mẫu, nhóm tự điền cho các lần dùng AI sau)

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
