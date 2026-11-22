# Bảng test case

Tự động: mở `/tests/unit.html` (TC01–TC31) và `/tests/smoke.html` (ST01–ST55) qua máy chủ web. Kết quả lần chạy gần nhất: **31/31 và 55/55 đạt** (Microsoft Edge, chạy ngày tạo dự án). Nhóm cần chạy lại trước khi nộp và ghi lại kết quả của mình.

## A. Công cụ tính giá (`Stamv.calc.compute`)

Quy tắc: giá 50ml = 60% giá 100ml làm tròn nghìn đồng; mã STAMV10 giảm 10%, WELCOME5 giảm 5%; phí ship 30.000đ, miễn phí khi tổng sau giảm ≥ 5.000.000đ; số lượng nguyên 1–20.

| Mã | Dữ liệu vào | Kết quả mong đợi |
|---|---|---|
| TC01 | 3.400.000đ, 100ml, ×1, không mã | Tổng 3.430.000đ (ship 30.000đ) |
| TC02 | 3.400.000đ, 50ml, ×1 | Đơn giá 2.040.000đ, tổng 2.070.000đ |
| TC03 | 3.400.000đ, 100ml, ×2 | 6.800.000đ, miễn phí ship |
| TC04 | như TC03 + STAMV10 | Giảm 680.000đ, tổng 6.120.000đ |
| TC05 | 2.500.000đ, 100ml, ×2 (biên 5.000.000đ) | Miễn phí ship, tổng 5.000.000đ |
| TC06 | như TC05 + WELCOME5 | Giảm 250.000đ, còn 4.750.000đ → ship 30.000đ, tổng 4.780.000đ |
| TC07 | số lượng 0 | Lỗi ở trường số lượng |
| TC08 | số lượng 21 | Lỗi ở trường số lượng |
| TC09 | số lượng 1.5 | Lỗi ở trường số lượng |
| TC10 | số lượng rỗng | Lỗi ở trường số lượng |
| TC11 | số lượng “abc” (NaN) | Lỗi ở trường số lượng |
| TC12 | mã “abc” | Lỗi ở trường mã giảm giá |
| TC13 | mã “ stamv10 ” (chữ thường, có khoảng trắng) | Hợp lệ, giảm 340.000đ, tổng 3.090.000đ |
| TC14 | dung tích 70ml | Lỗi dung tích |
| TC15 | chưa chọn sản phẩm | Lỗi sản phẩm |

## B. Kiểm tra biểu mẫu

| Mã | Trường / dữ liệu | Mong đợi |
|---|---|---|
| TC16 | required với chuỗi rỗng/khoảng trắng | Báo lỗi |
| TC17 | required với “An” | Hợp lệ |
| TC18 | email `ten@gmail.com` | Hợp lệ |
| TC19 | email `tengmail.com` | Báo lỗi |
| TC20 | SĐT `0912345678` | Hợp lệ |
| TC21 | SĐT `+84 912 345 678` | Hợp lệ |
| TC22 | SĐT `0123456789` (đầu 01) | Báo lỗi |
| TC23 | SĐT `091234567` (thiếu số) | Báo lỗi |
| TC24 | minLength 10 với “ngắn” | Báo lỗi |
| TC25 | maxLength 5 với “sáu ký” | Báo lỗi |
| TC26 | checkbox chưa chọn | Báo lỗi |
| TC27 | nhiều luật, luật đầu lỗi | Trả lỗi của luật đầu |

## C. Tiện ích

| Mã | Nội dung | Mong đợi |
|---|---|---|
| TC28 | `formatVND(3400000)` | `3.400.000đ` |
| TC29 | `formatVND(0)` | `0đ` |
| TC30 | `priceForSize(2999000, 50)` | `1.799.000đ` (làm tròn nghìn) |
| TC31 | `normalizeText("  Đào Hương  ")` | `dao huong` |

## D. Thao tác giao diện (smoke test, `tests/smoke.html`)

| Mã | Thao tác | Mong đợi |
|---|---|---|
| ST01 | Mở trang chủ | 5 khối × 5 sản phẩm tải bằng AJAX từ `home.json` |
| ST02 | Xem giá ở trang chủ | Giá có định dạng `… VNĐ` |
| ST03 | Bấm tab CHANEL | Hiện danh sách Chanel, ẩn danh sách Gucci |
| ST04 | Thêm sản phẩm trang chủ vào giỏ | Huy hiệu giỏ = 1 |
| ST05 | Bấm biểu tượng giỏ hàng | Mở modal có 1 dòng |
| ST06 | Mở trang sản phẩm | 20 thẻ ở trang 1 |
| ST07 | Phân trang | 5 nút số trang (100 sp / 20) |
| ST08 | Tiêu đề trang sản phẩm | Hiện `(100)` |
| ST09 | Tìm “SAUVAGE” | Chỉ hiện sản phẩm có “sauvage”, không phân biệt hoa thường |
| ST10 | Tìm từ khóa không tồn tại | Hiện thông báo không có kết quả |
| ST11 | Lọc DIOR + sắp xếp giá tăng dần | Chỉ DIOR, giá tăng dần |
| ST12 | Lọc mức giá 2–6 triệu | Mọi giá nằm trong [2.000.000; 6.000.000) |
| ST13 | Sang trang 2 | Vẫn 20 thẻ, hiện “Trang 2 / 5” |
| ST14 | Mở `?category=nu` | Chỉ hiện nước hoa nữ, ô “Nước hoa nữ” được tick |
| ST15 | Mở `?flash=1` | Tiêu đề FLASH SALE và có sản phẩm |
| ST16 | Mở chi tiết `?id=dior-sauvage-edt` | Hiện đúng tên “Sauvage EDT” |
| ST17 | Chi tiết sau khi tải | Khối nội dung chính được hiển thị |
| ST18 | Đổi sang 50ml | Giá thay đổi |
| ST19 | Thêm vào giỏ ở trang chi tiết | Huy hiệu giỏ = 1 |
| ST20 | Chi tiết với id sai | Thông báo lỗi, ẩn nội dung |
| ST21 | Chi tiết với liên kết kiểu cũ (`ten`, `gia`…) | Hiện đúng tên và giá |
| ST22 | Mở công cụ tính | Danh sách sản phẩm được nạp |
| ST23 | Tính với số lượng 2 | Hiện kết quả có đơn vị đ |
| ST24 | Số lượng 0 | Lỗi cạnh trường, ẩn kết quả |
| ST25 | Gửi form liên hệ rỗng | 3 trường bắt buộc báo lỗi |
| ST26 | SĐT `0123456789` | Bị từ chối |
| ST27 | Form hợp lệ | Hiện alert thành công |
| ST28 | Mở trang câu hỏi | Có 8 câu hỏi |
| ST28b | Header/footer của trang FAQ | Dùng header/footer chung: menu 7 mục, nút giỏ hàng, footer; không còn header riêng |
| ST28c | Menu | Mục “Câu hỏi thường gặp” được đánh dấu |
| ST28d | Bấm giỏ hàng ở header | Mở modal giỏ hàng |
| ST29 | Mở trang FAQ | Mặc định mở câu hỏi đầu tiên (`active`, `dang-mo`, `aria-expanded=true`) |
| ST30 | Bấm câu đang mở / bấm lại | Đóng, rồi mở lại |
| ST31 | Tìm “VIP” | Chỉ còn câu liên quan (không phân biệt hoa thường) và tự mở các câu khớp |
| ST31b | Tìm “the vip” (không dấu) | Vẫn thấy câu về thẻ VIP |
| ST32 | Tìm từ khóa không tồn tại | Hiện khối “Không tìm thấy câu hỏi phù hợp” |
| ST33 | Bấm “Đặt lại tìm kiếm” | Trả về đủ 8 câu, xóa từ khóa |
| ST34 | Lọc danh mục “Đặt hàng” | Chỉ còn 1 câu |
| ST35 | Bấm “Có” | Hiện “Cảm ơn bạn!” và khóa cả hai nút phản hồi |
| ST36 | Gửi form rỗng | 3 trường báo lỗi |
| ST37 | Form hợp lệ | Hiện thông báo gửi thành công |
### Trang Custom (ST43–ST55)

| Mã | Thao tác | Mong đợi |
|---|---|---|
| ST43 | Mở trang Custom | Header/footer chung và đủ 4 thẻ gợi ý |
| ST44 | Giá mặc định | 50ml = 1.299.000đ |
| ST45 | Đổi hương đầu | Bảng tóm tắt cập nhật |
| ST46 | Nhập chữ khắc “Linh” | Hiện trên chai, bộ đếm `4/20` |
| ST47 | Xóa chữ khắc | Về chữ mẫu “your name” |
| ST48 | Chọn kiểu chữ Serif | Font trên chai đổi sang Playfair, nút được đánh dấu |
| ST49 | Chọn màu chữ | Màu trên chai đổi |
| ST50 | Chọn 100ml | Giá 1.890.000đ, thẻ dung tích được chọn |
| ST51 | Chọn 30ml | Giá 890.000đ |
| ST52 | Bấm gợi ý “Ngọt ngào & Quyến rũ” | Điền sẵn 3 tầng hương |
| ST53 | Bấm gợi ý có giá trị không có trong danh sách | Giữ lựa chọn cũ |
| ST54 | Thêm vào giỏ hàng | Hiện thông báo, huy hiệu giỏ = 1 |
| ST55 | Mở giỏ hàng chung | Có dòng “Nước hoa Custom” đúng giá 890.000đ |
## E. Kiểm thử thủ công (nhóm tự điền trước khi nộp)

| Hạng mục | Cách kiểm | Kết quả / ngày / người |
|---|---|---|
| Responsive 360 / 768 / 1200px | DevTools, chụp ảnh đưa vào báo cáo | |
| Điều hướng bàn phím (Tab) | Mọi nút/liên kết focus được, viền focus rõ | |
| Console không lỗi | Thao tác 7 trang chính | |
| Trình duyệt | Chrome, Edge, Firefox | |
| Lighthouse (tham khảo) | Accessibility / Performance | |
| URL sau deploy | Mở trên điện thoại thật | |
| Khi `products.json` lỗi | Đổi tên file tạm thời → thấy thông báo lỗi, không trắng trang | |
