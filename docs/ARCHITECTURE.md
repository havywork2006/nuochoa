# Kiến trúc mã nguồn – đọc code trong 10 phút

Website tĩnh (không backend). Trình duyệt tải HTML → nạp JS → JS gọi AJAX lấy file JSON → vẽ giao diện bằng DOM.

**Nguyên tắc:** HTML và CSS gốc của nhóm được giữ nguyên làm giao diện. JavaScript chỉ thêm hành vi; `app.css` chỉ thêm những gì thiết kế gốc chưa có.

## 1. Nên đọc theo thứ tự này

| Bước | File | Vì sao |
|---|---|---|
| 1 | `assets/data/products.json`, `home.json` | Hiểu dữ liệu: danh mục (`id, brand, name, image, price, oldPrice, gender, concentration`) và 5 khối trang chủ |
| 2 | `assets/js/core.js` | Nền tảng dùng chung: tải JSON, định dạng tiền, đọc dữ liệu từ thẻ sản phẩm, giỏ hàng, toast |
| 3 | `assets/js/products.js` | Ví dụ đầy đủ nhất: lọc → sắp xếp → phân trang → vẽ |
| 4 | `assets/js/calculator.js` | Tách **logic thuần** (`Stamv.calc.compute`) khỏi **hiển thị** |
| 5 | `assets/js/validation.js` + `contact.js` | Validator thuần + gắn vào form |
| 6 | `assets/js/main.js` | Hành vi chung mọi trang: menu, thẻ sản phẩm, giỏ hàng (modal) |
| 7 | `assets/css/app.css` | Phần CSS bổ sung, có mục lục ở đầu file |

## 2. Bản đồ trang → CSS / JS

| Trang | CSS gốc | JS riêng của trang | Chức năng |
|---|---|---|---|
| `index.html` | `style.css` | `brand-tabs.js`, `home.js` | Tab thương hiệu (đổi video), 5 khối sản phẩm từ `home.json` |
| `pages/products.html` | `sanphamstyle.css` | `products.js` | Tìm kiếm, lọc, sắp xếp, phân trang |
| `pages/product-detail.html` | `chitietsanpham.css` | `product-detail.js` | Đọc `?id=`, chọn dung tích/số lượng |
| `pages/calculator.html` | `lienhestyle.css` | `calculator.js` | Tính giá đơn hàng |
| `pages/contact.html` | `lienhestyle.css` | `validation.js`, `contact.js` | Kiểm tra form |
| `pages/custom.html` | `cs.css`, `cs-extra.css`, `site-chrome.css` | `cs.js` (code của nhóm) | Trang Custom của nhóm: chọn hương, khắc chữ xem trước trên chai, dung tích, gợi ý. Thêm vào giỏ hàng chung qua `Stamv.cart.add` với `unitPrice` (giá cố định theo dung tích) |
| `pages/about.html` | `style.css`, `style2.css` | (không có) | Nội dung tĩnh |
| `pages/faq.html` | `chtg.css`, `chtg-extra.css`, `site-chrome.css` | `chtg.js` (code của nhóm) | Trang FAQ do nhóm thiết kế: accordion, tìm kiếm, lọc danh mục, phản hồi, form. Dùng header/footer chung (CSS của chúng nằm trong `site-chrome.css`, trích từ `lienhestyle.css`) + `main.js` cho menu và giỏ hàng |

Mọi trang đều nạp `bootstrap-lite.css` (trước CSS của trang) và `app.css` (sau cùng). Trang FAQ nạp thứ tự: `bootstrap-lite.css` → `chtg.css` (CSS của nhóm) → `chtg-extra.css` (trạng thái lỗi, ẩn/hiện) → `site-chrome.css` (header/footer chung) → `app.css`.

## 3. Thứ tự nạp

CSS: `bootstrap-lite.css` → CSS gốc của trang → `app.css`.
Script (cuối `<body>`): `jquery.min.js` → `bootstrap.bundle.min.js` → `core.js` → `main.js` → [JS riêng của trang]. Đảo thứ tự gây lỗi `$ is not defined` hoặc `Stamv is undefined`.

`core.js` tạo đối tượng toàn cục `Stamv` (namespace); các file sau gắn thêm vào đó (`Stamv.calc`, `Stamv.validation`).

## 4. Luồng dữ liệu

```
products.json ──AJAX──► Stamv.loadProducts() ──► products.js / product-detail.js / calculator.js
home.json     ──AJAX──► Stamv.loadHome()     ──► home.js (5 khối trên trang chủ)

Thẻ sản phẩm (viết sẵn hoặc tạo bằng JS)
   └─ Stamv.cardInfo($card) đọc tên/giá/ảnh từ DOM ──► giỏ hàng / trang chi tiết

Giỏ hàng: Stamv.cart.add/remove/setQty ──► localStorage ──► sự kiện "cart:changed" ──► main.js cập nhật huy hiệu + modal
```

Giỏ hàng lưu **bản chụp** sản phẩm (tên, giá, ảnh) chứ không chỉ id; dòng có `unitPrice` (sản phẩm Custom) dùng giá đó thay vì hệ số dung tích, vì thẻ viết sẵn ở trang chủ không nằm trong `products.json`.

## 5. Quy ước trong code

- **Không dùng `innerHTML` với dữ liệu động** – luôn `.text()` / `$("<tag>", {...})`.
- **Không script inline, không `onclick=`** – server có CSP `script-src 'self'`. Nút "Xem tất cả" dùng `data-href`.
- **Logic thuần tách khỏi DOM** (`calc.compute`, `validation.rules`, `applyFilters`) để viết test dễ.
- **Đường dẫn** dùng thuộc tính `data-root` trên `<body>` (`""` ở trang gốc, `"../"` ở `pages/`); JS đọc qua `Stamv.root`.
- **Tên file** chữ thường, không dấu, gạch ngang.
- **CSS gốc là nguồn sự thật cho giao diện**: muốn đổi diện mạo, sửa file CSS của trang. `app.css` chỉ nên chứa phần bổ sung.
- Bootstrap chỉ góp lưới/thành phần. Bản `bootstrap-lite.css` bỏ phần reset toàn cục để không đổi cỡ chữ, lề của thiết kế gốc.

## 6. Việc hay gặp

| Muốn… | Làm gì |
|---|---|
| Thêm / sửa sản phẩm trong danh mục | Sửa `assets/data/products.json` (thêm ảnh vào `assets/images/`). Không cần sửa HTML |
| Đổi sản phẩm ở các khối trang chủ | Sửa `assets/data/home.json` |
| Đổi màu thương hiệu | Màu `#b51f2b` nằm rải trong các file CSS gốc; tìm và thay |
| Thêm mã giảm giá | `Stamv.calc.COUPONS` trong `calculator.js`, rồi thêm test vào `tests/unit.html` |
| Đổi phí ship / ngưỡng miễn phí | `SHIP_FEE`, `FREE_SHIP_FROM` trong `calculator.js` |
| Đổi menu / footer | Header và footer được lặp ở mỗi file HTML – sửa **cả 7** (tìm `class="header"` / `chan-trang-web`) |
| Thêm trang mới | Copy `pages/faq.html`, đổi `<title>`, nội dung trong `<main>`, thêm liên kết vào menu + footer |
| Chạy kiểm thử | Mở `/tests/unit.html` và `/tests/smoke.html` qua máy chủ cục bộ |

## 7. Thư mục không thuộc “website”

`tests/`, `scripts/`, `deploy/`, `docs/`, `.github/` chỉ phục vụ phát triển/nộp bài; khi deploy bị loại khỏi server (xem `.github/workflows/deploy.yml`).
