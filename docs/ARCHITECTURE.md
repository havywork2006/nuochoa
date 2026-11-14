# Kiến trúc mã nguồn – đọc code trong 10 phút

Website tĩnh (không backend). Trình duyệt tải HTML → nạp JS → JS gọi AJAX lấy `products.json` → vẽ giao diện bằng DOM.

## 1. Nên đọc theo thứ tự này

| Bước | File | Vì sao |
|---|---|---|
| 1 | `assets/data/products.json` | Hiểu dữ liệu: `id, brand, name, image, price, oldPrice, gender, concentration, featured` |
| 2 | `assets/js/core.js` | Nền tảng dùng chung: tải JSON, định dạng tiền, thẻ sản phẩm, giỏ hàng, toast |
| 3 | `assets/js/products.js` | Ví dụ đầy đủ nhất: lọc → sắp xếp → phân trang → vẽ |
| 4 | `assets/js/calculator.js` | Tách **logic thuần** (`Stamv.calc.compute`) khỏi **hiển thị** |
| 5 | `assets/js/validation.js` + `contact.js` | Validator thuần + gắn vào form |
| 6 | `assets/js/main.js` | Hành vi chung mọi trang (jQuery): menu, cuộn, modal giỏ hàng |
| 7 | `assets/css/main.css` | Đọc phần 1 (design tokens) trước, các phần sau theo mục lục ở đầu file |

## 2. Bản đồ trang → file JS

| Trang | JS riêng của trang | Chức năng |
|---|---|---|
| `index.html` | `home.js` | Sản phẩm nổi bật |
| `pages/products.html` | `products.js` | Tìm kiếm, lọc, sắp xếp, phân trang |
| `pages/product-detail.html` | `product-detail.js` | Đọc `?id=`, chọn dung tích/số lượng |
| `pages/calculator.html` | `calculator.js` | Tính giá đơn hàng |
| `pages/contact.html` | `validation.js`, `contact.js` | Kiểm tra form |
| `pages/about.html`, `pages/faq.html` | (không có) | Nội dung tĩnh + accordion Bootstrap |

## 3. Thứ tự nạp script (cuối mỗi trang)

```
jquery.min.js → bootstrap.bundle.min.js → core.js → main.js → [JS riêng của trang]
```

`core.js` tạo đối tượng toàn cục `Stamv` (namespace); các file sau gắn thêm vào đó (`Stamv.calc`, `Stamv.validation`). Đảo thứ tự sẽ gây lỗi `$ is not defined` hoặc `Stamv is undefined`.

## 4. Luồng dữ liệu

```
products.json ──AJAX──► Stamv.loadProducts() (có cache, trả promise)
                              │
        ┌─────────────────────┼──────────────────────┐
        ▼                     ▼                      ▼
   home.js (8 nổi bật)   products.js            product-detail.js / calculator.js
                         applyFilters() → render()   findProduct(id)
                              │
                              ▼
                    Stamv.productCard(p)  →  DOM (dùng .text(), không innerHTML)

Giỏ hàng: Stamv.cart.add/remove/setQty ──► localStorage ──► sự kiện "cart:changed" ──► main.js cập nhật huy hiệu + modal
```

## 5. Quy ước trong code

- **Không dùng `innerHTML` với dữ liệu động** – luôn `.text()` / `$("<tag>", {...})` để tránh chèn HTML ngoài ý muốn.
- **Logic thuần tách khỏi DOM** (`calc.compute`, `validation.rules`, `applyFilters`) để viết test dễ.
- **Đường dẫn** dùng thuộc tính `data-root` trên `<body>` (`""` ở trang gốc, `"../"` ở `pages/`); JS đọc qua `Stamv.root`.
- **Tên file** chữ thường, không dấu, gạch ngang. Ảnh sản phẩm theo `thuonghieu + tenmui`.
- **CSS**: biến trong `:root`, class dạng BEM nhẹ (`product-card__title`), không dùng `!important` (ngoại lệ duy nhất: khối `prefers-reduced-motion` để tắt hiệu ứng).

## 6. Việc hay gặp

| Muốn… | Làm gì |
|---|---|
| Thêm / sửa sản phẩm | Sửa `assets/data/products.json` (thêm ảnh vào `assets/images/`). Không cần sửa HTML |
| Đổi màu chủ đạo | Sửa biến `--color-brand` ở đầu `main.css` |
| Thêm mã giảm giá | `Stamv.calc.COUPONS` trong `calculator.js`, rồi thêm test vào `tests/unit.html` |
| Đổi phí ship / ngưỡng miễn phí | `SHIP_FEE`, `FREE_SHIP_FROM` trong `calculator.js` |
| Đổi menu / footer | Header và footer được lặp ở 7 file HTML – sửa **cả 7** (tìm `site-header` / `site-footer`) |
| Thêm trang mới | Copy `pages/faq.html`, đổi `<title>`, nội dung `<main>`, thêm liên kết vào menu + footer 7 trang |
| Chạy kiểm thử | Mở `/tests/unit.html` và `/tests/smoke.html` qua máy chủ cục bộ |

## 7. Thư mục không thuộc “website”

`tests/`, `scripts/`, `deploy/`, `docs/`, `.github/` chỉ phục vụ phát triển/nộp bài; khi deploy bị loại khỏi VPS (xem `deploy/nginx.conf`, `.github/workflows/deploy.yml`).
