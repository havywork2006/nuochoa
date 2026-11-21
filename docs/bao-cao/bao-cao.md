---
title: "BÁO CÁO BÀI TẬP LỚN – THIẾT KẾ WEB (IS19A)"
subtitle: "Dự án Front-End: STAMV Perfume – website bán nước hoa mô phỏng"
author: "Học viện Ngân hàng – Khoa Công nghệ thông tin và Kinh tế số"
date: "Hà Nội, 2026"
lang: vi-VN
---

**Giảng viên hướng dẫn:** TS. Ngô Văn Bình

**Nhóm thực hiện:** TODO – ghi họ tên, MSSV, lớp của từng thành viên

**Repository:** https://github.com/havywork2006/nuochoa

**Website demo:** https://nuochoa.demoproject.io.vn

> **Lưu ý khi hoàn thiện:** các mục đánh dấu `TODO` là thông tin chỉ nhóm mới có (tên thành viên, URL, số commit, kết quả kiểm tra thủ công). Nhóm cần điền bằng số liệu thật và đọc lại toàn bộ nội dung để chỉnh theo thực tế của nhóm trước khi nộp.

# Giới thiệu

## Bối cảnh và mục tiêu

STAMV Perfume là website bán nước hoa **mô phỏng**, được xây dựng cho học phần Thiết kế Web (IS19A). Chủ đề nước hoa đã được giảng viên đồng ý. Dự án vận dụng HTML5, CSS3, JavaScript, DOM, AJAX/JSON, jQuery và Bootstrap 4 để tạo một sản phẩm Front-End hoàn chỉnh, có thể triển khai thực tế.

Mục tiêu của dự án:

- Xây dựng website nhiều trang có phong cách thống nhất, hoạt động tốt trên máy tính, máy tính bảng và điện thoại.
- Có các chức năng tương tác: tìm kiếm, lọc, sắp xếp, công cụ tính giá, kiểm tra biểu mẫu và giỏ hàng.
- Tách dữ liệu khỏi giao diện bằng file JSON và tải bằng AJAX.
- Quản lý mã nguồn bằng Git, công bố website trên server và có tài liệu, kiểm thử đầy đủ.

## Phạm vi

Website thuộc nhóm **Front-End thuần**. Dự án không có backend, không có cơ sở dữ liệu, không có đăng nhập hay thanh toán thật. Toàn bộ giá, ưu đãi, mã giảm giá và thông tin liên hệ là **dữ liệu giả lập**. Website không thu thập hay lưu dữ liệu cá nhân thật.

# Phân tích người dùng và yêu cầu

## Vấn đề và người dùng

Người mới mua nước hoa thường khó chọn giữa nhiều mùi hương, khó so sánh giá theo dung tích và không biết rõ tổng chi phí cuối cùng (giảm giá, phí giao hàng). Dự án hướng tới hai nhóm người dùng:

| | Persona 1 – Minh Anh | Persona 2 – Quốc Bảo |
|---|---|---|
| Tuổi / nghề | 20, sinh viên năm 2 | 28, nhân viên văn phòng |
| Mục tiêu | Mua nước hoa nữ đầu tiên, ngân sách khoảng 3 triệu | Chọn quà sinh nhật, ngân sách khoảng 5 triệu |
| Thiết bị | Chủ yếu điện thoại | Máy tính và điện thoại |
| Nỗi đau | Không biết chọn EDT hay EDP, sợ phí ẩn | Ít thời gian, không rành về mùi hương |

*Ghi chú: hai persona là nhân vật giả định do nhóm xây dựng, không phải người thật.*

## User story

| Mã | User story | Chức năng đáp ứng |
|---|---|---|
| US1 | Là sinh viên, tôi muốn lọc theo khoảng giá để chỉ xem sản phẩm vừa túi tiền | Lọc, sắp xếp theo giá |
| US2 | Là người mua lần đầu, tôi muốn tìm theo tên hoặc hãng để nhanh thấy mùi mình biết | Tìm kiếm không phân biệt hoa, thường và dấu |
| US3 | Là người mua, tôi muốn biết tổng tiền gồm giảm giá và phí giao trước khi quyết định | Công cụ tính giá |
| US4 | Là người chọn quà, tôi muốn xem chi tiết và chọn dung tích để cân nhắc ngân sách | Trang chi tiết, đổi dung tích |
| US5 | Là người bận rộn, tôi muốn gửi yêu cầu tư vấn và biết form đã nhận hay chưa | Form kiểm tra dữ liệu, thông báo kết quả |
| US6 | Là người mua, tôi muốn giữ sản phẩm trong giỏ khi chuyển sang trang khác | Giỏ hàng lưu trong trình duyệt |

## Phạm vi chức năng

| Mức | Nội dung |
|---|---|
| Bắt buộc | 6 trang trở lên, HTML ngữ nghĩa, responsive 360/768/1200px, JSON/AJAX từ 12 bản ghi, tìm kiếm + 2 bộ lọc + sắp xếp, công cụ tính, form validation, Bootstrap 4 + jQuery, Git + hosting |
| Nên có | Giỏ hàng, phân trang, đồng bộ bộ lọc lên URL, trạng thái đang tải/lỗi/rỗng, hỗ trợ bàn phím, `prefers-reduced-motion` |
| Có thể có | Dark mode, biểu đồ, bài trắc nghiệm gợi ý mùi hương |
| Không làm | Backend, cơ sở dữ liệu, đăng nhập thật, thanh toán thật, dữ liệu khách hàng thật |

# Thiết kế

## Sitemap

```
index.html (Trang chủ)
├── pages/products.html ──► pages/product-detail.html?id=…
├── pages/calculator.html
├── pages/about.html
├── pages/faq.html
└── pages/contact.html
(Giỏ hàng: cửa sổ modal dùng chung trên mọi trang)
```

## Wireframe

TODO: chèn wireframe mức thấp (vẽ tay hoặc Figma) của các trang chính ở dạng desktop và mobile. Lưu file gốc trong thư mục `docs/wireframes/`.

## Hệ thống thiết kế

Giao diện do nhóm thiết kế và viết CSS riêng cho từng trang (`style.css`, `sanphamstyle.css`, `chitietsanpham.css`, `lienhestyle.css`, `cauhoi.css`, `style2.css`), bám theo bảng màu đỏ rượu của logo STAMV. File `app.css` chỉ bổ sung những phần mới (trạng thái tải, giỏ hàng, tính giá, responsive).

| Thành phần | Giá trị |
|---|---|
| Màu chính | `#b51f2b` (đỏ rượu), đậm hơn `#8f1721` và `#5c0a13` |
| Màu nhấn | `#d9a441` (vàng) |
| Màu chữ / nền | `#171717` / trắng, nền thẻ sản phẩm `#f0e3e3` |
| Font chính | Montserrat (không chân, dễ đọc trên màn hình) |
| Font tiêu đề trang chi tiết | Bodoni Moda (có chân, gợi cảm giác sang trọng) |
| Bo góc, đổ bóng | Thẻ sản phẩm bo 28px, nút bo tròn, đổ bóng nhẹ |

Quyết định thiết kế chính:

- **Phong cách sang trọng:** thanh thông báo đen chạy chữ, ảnh hero lớn, tiêu đề chữ in hoa đậm màu đỏ rượu, vàng làm điểm nhấn.
- **Thẻ sản phẩm thống nhất:** ảnh, tên hãng, tên mùi, chọn dung tích, giá hiện tại và giá cũ gạch ngang, nút Thêm giỏ / Mua ngay.
- **Trạng thái rõ ràng:** có hover, focus, active, disabled và lỗi cho nút và biểu mẫu; viền focus màu vàng không bị ẩn.
- **Responsive:** màn hình rộng giữ nguyên thiết kế; dưới 1300px menu thu gọn thành nút ba gạch, các lưới chuyển thành 2 rồi 1 cột trên điện thoại.

![Trang chủ trên máy tính](hinh-anh/hinh-01-trang-chu-desktop.png){ height=3in }

# Cài đặt chức năng

## Cấu trúc mã nguồn

```
stamv-perfume/
├── index.html
├── pages/        products, product-detail, calculator, about, faq, contact
├── assets/
│   ├── css/      bootstrap-lite.css, style.css, style2.css, sanphamstyle.css,
│   │             chitietsanpham.css, lienhestyle.css, cauhoi.css, app.css
│   ├── js/       jquery, bootstrap bundle, core, main, home, brand-tabs, products,
│   │             product-detail, calculator, validation, contact
│   ├── data/     products.json (100 bản ghi), home.json (25 sản phẩm trang chủ)
│   ├── video/    video nền theo thương hiệu (5 file mp4)
│   └── images/
├── docs/         tài liệu, báo cáo, wireframe
├── tests/        unit.html, smoke.html
├── deploy/       nginx.conf
└── scripts/      serve.ps1
```

Cấu trúc bám theo thư mục đề xuất của đề bài; HTML, CSS và JavaScript được tách file, không viết inline. Hướng dẫn đọc code nhanh nằm ở `docs/ARCHITECTURE.md`.

## HTML ngữ nghĩa và khả năng truy cập

- Mỗi trang có `doctype`, `lang="vi"`, `charset`, `viewport`, `title` và `description`.
- Mỗi trang chỉ có một `<main>` và một `<h1>`; dùng `header`, `nav`, `section`, `article`, `footer` đúng chức năng. Thẻ sản phẩm là `<article>`.
- Có liên kết "Bỏ qua đến nội dung chính" (skip link); menu đánh dấu trang hiện tại bằng `aria-current="page"`.
- Mọi ảnh có `alt`; mọi ô nhập có `label` liên kết; nút dùng `<button>`, liên kết dùng `<a>`.
- Thông báo lỗi biểu mẫu dùng `aria-invalid`; kết quả động dùng vùng `aria-live`.

**Bảng kiểm khả năng truy cập cơ bản**

| Hạng mục | Trạng thái |
|---|---|
| Một `<main>`, một `<h1>` trên mỗi trang | Đạt (đã kiểm tra trên 7 trang) |
| Thẻ `alt` cho ảnh có nội dung | Đạt |
| `label` liên kết với từng ô nhập | Đạt |
| Nút dùng `<button>`, liên kết dùng `<a>` | Đạt |
| Skip link, `aria-current`, `aria-live` | Đạt |
| Viền focus bàn phím không bị ẩn | Có định nghĩa `:focus-visible`; TODO nhóm kiểm tra bằng phím Tab |
| Độ tương phản màu chữ | TODO nhóm kiểm tra bằng công cụ (DevTools / Lighthouse) |

## Responsive và Bootstrap

Website được kiểm tra bằng trình duyệt ở ba độ rộng 360px, 768px và 1200px; kết quả đo cho thấy trang không có thanh cuộn ngang ở 360px và 768px.

| Độ rộng | Số cột thẻ sản phẩm | Menu |
|---|---|---|
| 360px (điện thoại) | 2 | Thu gọn thành nút ba gạch |
| 768px (máy tính bảng) | 3 | Thu gọn |
| 1200px (máy tính) | 4 | Hiện đầy đủ |

**Bảng kiểm ba kích thước màn hình**

| Tiêu chí | 360px | 768px | 1200px |
|---|---|---|---|
| Không có thanh cuộn ngang | Đạt | Đạt | Đạt |
| Menu dùng được | Nút ba gạch | Nút ba gạch | Hiện đầy đủ |
| Thẻ sản phẩm đổi số cột | 2 cột | 3 cột | 4 cột |
| Biểu mẫu và bảng không tràn | Đạt | Đạt | Đạt |
| Vùng bấm tối thiểu 44px | Đạt (nút giỏ, menu, số lượng) | Đạt | Đạt |
| Thao tác bằng cảm ứng thật | TODO | TODO | – |

Các thành phần Bootstrap 4 được dùng: navbar thu gọn, hệ thống lưới, modal (giỏ hàng), collapse/accordion (câu hỏi thường gặp), tabs (trang chi tiết), breadcrumb, pagination, alert, các điều khiển biểu mẫu. Giao diện chính là CSS riêng của nhóm; Bootstrap chỉ góp lưới và các thành phần mới. Nhóm dùng bản Bootstrap **rút gọn** (`bootstrap-lite.css`, bỏ phần reset toàn cục) và nạp trước CSS của nhóm, nên diện mạo mặc định của Bootstrap không ghi đè thiết kế gốc. Bootstrap và jQuery được đặt trong thư mục `assets` để website chạy được khi mất kết nối Internet.

![Danh mục sản phẩm trên máy tính](hinh-anh/hinh-02-danh-muc-desktop.png){ height=3in }

|  |  |
|:---:|:---:|
| ![Điện thoại 360px](hinh-anh/hinh-06-trang-chu-mobile-360.png){ height=3in } | ![Máy tính bảng 768px](hinh-anh/hinh-07-danh-muc-tablet-768.png){ height=3in } |

*Hình: Trang chủ trên điện thoại (360px, trái) và danh mục trên máy tính bảng (768px, phải).*

## Dữ liệu JSON và AJAX

Hai file dữ liệu được tải bằng AJAX: `assets/data/products.json` (danh mục) và `assets/data/home.json` (25 sản phẩm của 5 khối ở trang chủ: nổi bật, mới, flash sale, nước hoa nữ, nước hoa nam). File `products.json` chứa **100 bản ghi** (mỗi hãng 20 sản phẩm: Gucci, Chanel, Dior, Tom Ford, YSL). Mỗi bản ghi có các trường nhất quán:

| Trường | Ý nghĩa |
|---|---|
| `id` | Mã sản phẩm dạng chữ không dấu, dùng trên URL |
| `brand`, `name` | Thương hiệu, tên mùi |
| `image` | Đường dẫn ảnh |
| `price`, `oldPrice` | Giá hiện tại và giá cũ (đồng, chai 100ml) |
| `gender` | `nam`, `nu` hoặc `unisex` |
| `concentration` | `EDT`, `EDP` hoặc `Parfum` |
| `featured` | Có hiển thị ở mục nổi bật của trang chủ hay không |

Hàm `Stamv.loadProducts()` trong `core.js` tải JSON bằng `$.ajax`, lưu cache để các thành phần trên cùng trang dùng chung một lần tải. Mọi nơi dùng dữ liệu đều xử lý đủ **bốn trạng thái**: đang tải (biểu tượng quay), thành công, không có kết quả và lỗi (thông báo thân thiện). Nhờ vậy có thể thay đổi sản phẩm bằng cách sửa file JSON mà không cần sửa HTML.

Dữ liệu động được đưa vào trang bằng `.text()` và tạo phần tử DOM, không dùng `innerHTML`, nhằm tránh chèn mã HTML ngoài ý muốn.

## Tìm kiếm, lọc, sắp xếp và phân trang

Trang danh mục (`products.js`) cung cấp:

- **Tìm kiếm** theo tên và thương hiệu, không phân biệt chữ hoa, chữ thường và dấu tiếng Việt (chuẩn hóa bằng `normalize("NFD")`); có độ trễ 250ms để không lọc lại sau từng phím.
- **Ba bộ lọc kết hợp:** thương hiệu, nhóm dành cho (nam/nữ/unisex) và khoảng giá (dưới 3 triệu, 3–5 triệu, trên 5 triệu).
- **Năm kiểu sắp xếp:** mặc định, tên A→Z, tên Z→A, giá tăng dần, giá giảm dần.
- **Phân trang** 12 sản phẩm một trang (100 sản phẩm tương ứng 9 trang).
- **Đồng bộ lên URL** (ví dụ `?brand=DIOR&sort=price-asc&page=2`) để chia sẻ hoặc tải lại đúng trạng thái.

Phần lọc và sắp xếp được viết thành hàm thuần `applyFilters()` tách khỏi phần vẽ giao diện, giúp dễ kiểm thử và đọc hiểu.

## Trang chi tiết sản phẩm

Trang `product-detail.html` đọc `id` từ query string (ví dụ `?id=dior-sauvage-edt`), tìm sản phẩm trong dữ liệu và hiển thị ảnh, tên, nhóm, nồng độ, giá. Người dùng chọn dung tích (50ml, 100ml) và số lượng (1–20), thêm vào giỏ hoặc mua ngay. Trang có ba tab (mô tả, thông số, vận chuyển & đổi trả) và danh sách sản phẩm cùng thương hiệu. Khi `id` thiếu hoặc không tồn tại, trang hiện thông báo lỗi thay vì để trống.

## Công cụ tính giá đơn hàng

Công cụ cho phép chọn sản phẩm, dung tích, số lượng và mã giảm giá để biết tổng tiền. Quy tắc tính (mô phỏng):

- Giá chai 50ml bằng 60% giá chai 100ml, làm tròn đến nghìn đồng.
- Tạm tính = đơn giá × số lượng (số lượng nguyên từ 1 đến 20).
- Mã giảm giá: `STAMV10` giảm 10%, `WELCOME5` giảm 5%; không phân biệt hoa/thường, bỏ khoảng trắng thừa.
- Phí vận chuyển 30.000đ; miễn phí khi tổng sau giảm giá từ 5.000.000đ trở lên.
- Tổng thanh toán = tạm tính − giảm giá + phí vận chuyển.

Mã nguồn tách riêng **hàm tính** `Stamv.calc.compute()` (không đụng DOM, trả về kết quả hoặc lỗi kèm tên trường) khỏi phần hiển thị. Cách tách này cho phép kiểm thử trực tiếp bằng các test case ở mục kiểm thử. Lỗi nhập liệu (số lượng 0, thập phân, chữ, mã sai) được báo ngay cạnh trường tương ứng và không hiện kết quả sai.

![Công cụ tính giá đơn hàng](hinh-anh/hinh-04-tinh-gia-desktop.png){ height=3in }

## Kiểm tra dữ liệu biểu mẫu

Trang liên hệ (`validation.js` + `contact.js`) có sáu trường: họ tên, email, số điện thoại, chủ đề, nội dung (đếm ký tự 0/500) và ô đồng ý. Các luật kiểm tra được viết thành hàm thuần (`required`, `minLength`, `maxLength`, `email`, `phoneVN`, `checked`) và gắn vào biểu mẫu:

- Số điện thoại Việt Nam: `0` hoặc `+84` theo sau là đầu số 3, 5, 7, 8, 9 và 8 chữ số.
- Kiểm tra khi rời ô, khi gửi và tự xóa lỗi khi người dùng sửa đúng.
- Khi gửi sai, con trỏ nhảy tới trường lỗi đầu tiên; khi đúng hiện thông báo thành công bằng alert của Bootstrap.
- Biểu mẫu chỉ kiểm tra và hiển thị kết quả, **không gửi hay lưu** dữ liệu; trang nhắc người dùng không nhập thông tin cá nhân thật.

## Giỏ hàng và jQuery

Giỏ hàng lưu trong `localStorage` (có xử lý trường hợp trình duyệt chặn lưu trữ), mở bằng modal Bootstrap trên mọi trang, cho phép tăng, giảm, xóa và hiển thị tạm tính. Khi giỏ thay đổi, mã phát sự kiện `cart:changed` để huy hiệu và modal tự cập nhật.

jQuery được dùng ở các xử lý có ý nghĩa: gọi AJAX (`$.ajax`), dựng phần tử DOM, ủy quyền sự kiện cho thẻ sản phẩm tạo động, cuộn mượt tới anchor, nút lên đầu trang, modal giỏ hàng, hiệu ứng ẩn/hiện của thông báo. Nội dung cốt lõi vẫn đọc được khi hiệu ứng không chạy; hiệu ứng chuyển động được tắt với người dùng chọn `prefers-reduced-motion`.

# Kiểm thử

## Phương pháp

Nhóm xây dựng hai bộ kiểm thử chạy ngay trên trình duyệt và có thể mở lại bất kỳ lúc nào qua máy chủ cục bộ:

- `tests/unit.html`: **31 test** cho công cụ tính giá, hàm kiểm tra biểu mẫu và hàm tiện ích.
- `tests/smoke.html`: **28 test** thao tác giao diện thật (tab thương hiệu, tìm kiếm, lọc theo giá/loại/thương hiệu, sắp xếp, phân trang, trang chi tiết, giỏ hàng, công cụ tính, biểu mẫu).

Bảng test case đầy đủ nằm ở `docs/TESTCASES.md`. Một số trường hợp tiêu biểu:

| Mã | Dữ liệu vào | Kết quả mong đợi | Kết quả |
|---|---|---|---|
| TC01 | 3.400.000đ, 100ml, ×1, không mã | Tổng 3.430.000đ (phí ship 30.000đ) | Đạt |
| TC03 | 3.400.000đ, 100ml, ×2 | 6.800.000đ, miễn phí vận chuyển | Đạt |
| TC04 | như TC03 + mã STAMV10 | Giảm 680.000đ, tổng 6.120.000đ | Đạt |
| TC05 | 2.500.000đ, 100ml, ×2 (biên 5.000.000đ) | Miễn phí vận chuyển | Đạt |
| TC06 | như TC05 + WELCOME5 | Còn 4.750.000đ nên có phí ship, tổng 4.780.000đ | Đạt |
| TC07 | số lượng 0 | Báo lỗi ở trường số lượng | Đạt |
| TC09 | số lượng 1.5 | Báo lỗi | Đạt |
| TC12 | mã giảm giá “abc” | Báo lỗi ở trường mã | Đạt |
| TC22 | SĐT `0123456789` | Báo lỗi | Đạt |
| ST04 | Tìm “SAUVAGE” | Chỉ hiện sản phẩm có “sauvage” | Đạt |
| ST05 | Tìm từ khóa không tồn tại | Hiện thông báo không có kết quả | Đạt |
| ST10 | Mở chi tiết với `id` sai | Hiện thông báo lỗi | Đạt |
| ST14 | Gửi form liên hệ rỗng | 6 trường báo lỗi | Đạt |

## Kết quả

Khi chạy trên trình duyệt Microsoft Edge (chế độ không giao diện), **31/31 test logic và 28/28 test giao diện đều đạt**. Ngoài ra đã kiểm tra: toàn bộ liên kết và ảnh nội bộ không bị hỏng, các trang không tràn ngang ở 360px và 768px (đã bổ sung responsive cho footer, bộ lọc, đánh giá và trang giới thiệu), và máy chủ cục bộ chặn truy cập ra ngoài thư mục dự án.

Trong quá trình làm, nhóm gặp và sửa các lỗi sau:

| Vấn đề | Cách xử lý |
|---|---|
| Website cũ viết cứng 100 sản phẩm trong một file HTML 98KB, nội dung nằm sau thẻ `</html>`, có liên kết tới trang chưa tồn tại và tên ảnh sai | Dựng lại theo cấu trúc đề; tách dữ liệu ra JSON; đổi tên ảnh sang chữ thường không dấu |
| Giá cũ trong thẻ sản phẩm bị tràn ở màn hình hẹp | Cho giá cũ xuống dòng ở độ rộng dưới 576px |
| Ảnh nền banner và khối tầm nhìn/sứ mệnh lấy từ Unsplash/Pinterest bị chính sách bảo mật (CSP) của server chặn | Tải 4 ảnh về lưu trong `assets/images/` |
| Bốn ảnh trong menu "Sản phẩm" bị hỏng do sai tên file (ví dụ `ysl-babydoll.jpg`) | Trỏ lại đúng ảnh có trong thư mục |
| Trang chi tiết hiển thị giá chai 50ml thay vì giá niêm yết vì ô dung tích mặc định là 50ml | Đặt mặc định 100ml |
| Footer, bộ lọc, khối đánh giá và trang giới thiệu bị tràn ngang trên điện thoại (360px) | Bổ sung quy tắc responsive trong `app.css` |
| Cấu hình Nginx chặn thư mục `tests/`, `docs/` có thể bị bỏ qua vì thứ tự khớp `location` | Đưa khối chặn lên trước các khối khớp theo đuôi file |

## Kiểm thử thủ công (nhóm tự điền)

| Hạng mục | Kết quả / ngày / người kiểm |
|---|---|
| Điều hướng bằng bàn phím (Tab, Enter) trên 7 trang | TODO |
| Trình duyệt Chrome, Firefox, Edge | TODO |
| Thử trên điện thoại thật | TODO |
| Lighthouse (tham khảo) Accessibility / Performance | TODO |
| Thử trên URL sau khi triển khai (Console không lỗi, Network không 404) | TODO |

# Triển khai và quản lý mã nguồn

## Git

Mã nguồn được quản lý trên GitHub (`havywork2006/nuochoa`), nhánh `main`. Quy ước làm việc nhóm nằm ở `CONTRIBUTING.md`: mỗi tính năng một nhánh `feature/...`, mở Pull Request và có người review; commit message dạng câu mệnh lệnh mô tả hành động (ví dụ "Add price range filter to products page").

Lịch sử hiện có 12 commit khởi tạo, tách theo từng nhóm thay đổi (dữ liệu, CSS, JavaScript, HTML, kiểm thử, tài liệu).

| Thành viên | Số commit | Nội dung đóng góp chính |
|---|---|---|
| TODO | TODO | TODO |
| TODO | TODO | TODO |
| TODO | TODO | TODO |
| TODO | TODO | TODO |

*Đề yêu cầu mỗi thành viên tối thiểu 5 commit có ý nghĩa. Nhóm điền số liệu thật lấy từ `git shortlog -sn`.*

## Triển khai

Website là file tĩnh nên chỉ cần máy chủ web. Nhóm triển khai trên VPS Linux với Nginx:

- File `deploy/nginx.conf` cấu hình thư mục gốc, nén gzip, cache ảnh/CSS/JS, tiêu đề bảo mật cơ bản và chặn truy cập các thư mục không thuộc website (`tests`, `docs`, `scripts`, `deploy`, `.git`).
- Việc đưa code lên có thể làm thủ công bằng `scp`/`rsync` hoặc tự động bằng GitHub Actions (`.github/workflows/deploy.yml`) mỗi lần đẩy code lên nhánh `main`. Quy trình xác thực dùng khóa SSH riêng dành cho việc triển khai, khóa bí mật được lưu trong GitHub Secrets và không nằm trong mã nguồn.
- Quy trình chi tiết ở `docs/DEPLOY.md`. Đường dẫn tài nguyên dùng chữ thường và tương đối nên không lỗi chữ hoa, chữ thường trên Linux.

URL website: https://nuochoa.demoproject.io.vn (máy chủ do người quản lý Zafago cung cấp; trang có `noindex` nên không xuất hiện trên Google, nhưng giảng viên vẫn mở bình thường).

# Ý tưởng và cơ hội phát triển

**Giá trị mang lại:** giúp người mới tìm nhanh bằng bộ lọc, biết trước tổng tiền bằng công cụ tính giá và nhận gợi ý qua biểu mẫu tư vấn.

**Hướng phát triển:**

1. Bài trắc nghiệm gợi ý mùi hương theo tính cách, dịp sử dụng và ngân sách.
2. Bổ sung backend và cơ sở dữ liệu để quản lý kho, đơn hàng, tài khoản và thanh toán thật.
3. Dịch vụ chiết nước hoa mini để khách thử trước khi mua chai đầy đủ.
4. So sánh sản phẩm cạnh nhau và biểu đồ giá theo dung tích.

TODO: nhóm bổ sung minh chứng cho giá trị sử dụng (khảo sát nhanh bạn bè, phản hồi khi thử website) nếu có.

# Hạn chế

- Giá, giảm giá, mã giảm giá và thông tin liên hệ là dữ liệu giả lập; hệ số giá chai 50ml (60%) là giả định của nhóm.
- Phân loại nam/nữ/unisex trong `products.json` do nhóm tự gán theo tên sản phẩm nên chưa phải phân loại chính thức của hãng.
- Header và footer được lặp ở 7 file HTML nên khi đổi menu phải sửa cả 7 trang.
- Hai tab Tom Ford và YSL ở khối thương hiệu của trang chủ vẫn là nội dung tạm của bản thiết kế đầu (3 thẻ giống nhau, YSL chưa có ảnh); nhóm cần thay bằng sản phẩm thật.
- Một số mục trong menu (Flash Sale, Tin tức, chính sách giao hàng/đổi trả, điều khoản) chưa có trang riêng nên đang trỏ về trang gần nhất.
- Ảnh sản phẩm thu thập từ Internet, thuộc quyền của chủ sở hữu và chỉ dùng cho mục đích học tập.
- Giỏ hàng chỉ lưu trong trình duyệt; chưa có đăng nhập, thanh toán và đồng bộ giữa các thiết bị.
- Chưa đo Lighthouse và chưa kiểm thử với trình đọc màn hình.

# Phân công và tự đánh giá đóng góp

| Thành viên | Phần phụ trách | Tự đánh giá (%) |
|---|---|---|
| TODO | TODO | TODO |
| TODO | TODO | TODO |
| TODO | TODO | TODO |
| TODO | TODO | TODO |

# Việc sử dụng AI và nguồn tài nguyên

## Sử dụng AI

Nhóm dùng công cụ AI Claude Code (Anthropic) để hỗ trợ dựng khung dự án, viết mã nguồn, bộ kiểm thử và tài liệu. Nhật ký chi tiết (mục đích, tóm tắt yêu cầu, phần mã bị ảnh hưởng và cách kiểm chứng) nằm ở `docs/AI_USAGE.md`. Mọi thành viên có trách nhiệm đọc, kiểm thử, chỉnh sửa và giải thích được phần mã mình phụ trách khi bảo vệ.

TODO: mỗi thành viên bổ sung phần mình đã tự viết hoặc tự sửa.

## Nguồn tài nguyên

| Tài nguyên | Giấy phép / nguồn |
|---|---|
| Bootstrap 4.6.2 | MIT – getbootstrap.com |
| jQuery 3.6.4 | MIT – jquery.com |
| Font Awesome 6.5.2 | Icons CC BY 4.0, Fonts SIL OFL, Code MIT – fontawesome.com |
| Google Fonts: Montserrat, Bodoni Moda, Plus Jakarta Sans | SIL OFL – fonts.google.com |
| Ảnh sản phẩm và logo | Ảnh thương hiệu thu thập từ Internet; chỉ dùng cho học tập |
| Ảnh nền banner và khối tầm nhìn/sứ mệnh (4 ảnh) | Unsplash và Pinterest, đã tải về lưu cùng dự án vì server chỉ cho phép ảnh từ chính website; thuộc quyền của chủ sở hữu, chỉ dùng cho học tập |
| Dữ liệu `products.json`, `home.json` | Dữ liệu giả lập do nhóm nhập |

# Kết luận

Dự án đã hoàn thành website STAMV Perfume gồm 7 trang liên kết, thống nhất phong cách, đáp ứng trên ba kích thước màn hình, có đầy đủ nhóm chức năng theo yêu cầu: tải dữ liệu JSON bằng AJAX, tìm kiếm, lọc, sắp xếp, phân trang, công cụ tính giá, kiểm tra biểu mẫu và giỏ hàng; sử dụng đúng phạm vi Bootstrap 4 và jQuery; có bộ kiểm thử tự động đạt toàn bộ. Điểm cần hoàn thiện trước khi nộp là điền thông tin nhóm, minh chứng đóng góp trên Git, kết quả kiểm thử thủ công, wireframe và URL triển khai.
