# Đề xuất dự án – STAMV Perfume (Bài 1)

> Bản nháp để nhóm **đọc, chỉnh sửa theo thực tế của nhóm** và ký tên. Persona là nhân vật giả định, không phải người thật.

## 1. Chủ đề và vấn đề

Website nước hoa mô phỏng cho 5 thương hiệu Gucci, Chanel, Dior, Tom Ford, YSL (chủ đề đã được giảng viên đồng ý).

**Vấn đề:** người mới mua nước hoa khó lựa chọn giữa nhiều mùi hương, khó so sánh giá theo dung tích và không rõ tổng tiền cuối cùng (giảm giá, phí giao hàng).

**Giá trị:** tìm nhanh bằng tìm kiếm + bộ lọc; biết trước tổng tiền bằng công cụ tính giá; nhận tư vấn qua biểu mẫu.

## 2. Persona

| | Persona 1 – Minh Anh | Persona 2 – Quốc Bảo |
|---|---|---|
| Tuổi / nghề | 20, sinh viên năm 2 | 28, nhân viên văn phòng |
| Mục tiêu | Mua nước hoa nữ đầu tiên, ngân sách khoảng 3 triệu | Chọn quà sinh nhật cho bạn gái, ngân sách 5 triệu |
| Hành vi | Dùng điện thoại, hay lọc theo giá, sợ phí ẩn | Dùng cả máy tính và điện thoại, muốn so sánh nhanh |
| Nỗi đau | Không biết chọn nồng độ EDT hay EDP; sợ bị lừa giá | Ít thời gian, không rành về mùi hương |
| Kỳ vọng | Lọc theo giá, xem tổng tiền rõ ràng | Có người tư vấn, giao nhanh |

## 3. User story và chức năng

| Mã | User story | Chức năng | Trang |
|---|---|---|---|
| US1 | Là sinh viên, tôi muốn **lọc theo khoảng giá** để chỉ xem sản phẩm vừa túi tiền | Lọc, sắp xếp theo giá | products |
| US2 | Là người mua lần đầu, tôi muốn **tìm theo tên/hãng** để nhanh thấy mùi mình biết | Tìm kiếm không phân biệt hoa/thường, dấu | products |
| US3 | Là người mua, tôi muốn **biết tổng tiền gồm giảm giá và phí giao** trước khi quyết định | Công cụ tính giá | calculator |
| US4 | Là người chọn quà, tôi muốn **xem chi tiết và chọn dung tích** để cân nhắc ngân sách | Trang chi tiết, đổi dung tích | product-detail |
| US5 | Là người bận rộn, tôi muốn **gửi yêu cầu tư vấn** và biết form nhận hay chưa | Form validation, thông báo kết quả | contact |
| US6 | Là người mua, tôi muốn **giữ sản phẩm trong giỏ** khi đi tiếp trang khác | Giỏ hàng localStorage | mọi trang |

## 4. Phạm vi (MoSCoW)

| Mức | Nội dung |
|---|---|
| **Must** | 6+ trang, HTML semantic, responsive 360/768/1200, JSON/AJAX 12+ bản ghi, tìm kiếm + 2 bộ lọc + sắp xếp, công cụ tính giá, form validation, Bootstrap 4 + jQuery, Git + hosting, README/báo cáo/AI_USAGE |
| **Should** | Giỏ hàng (localStorage), phân trang, đồng bộ bộ lọc lên URL, trạng thái loading/lỗi/rỗng, hỗ trợ bàn phím, `prefers-reduced-motion` |
| **Could** | Dark mode, biểu đồ so sánh giá, bài trắc nghiệm gợi ý mùi hương, video nền hero |
| **Won’t** | Backend, cơ sở dữ liệu, đăng nhập thật, thanh toán thật, dữ liệu khách hàng thật |

## 5. Sitemap

```
index.html (Trang chủ)
├── pages/products.html ──► pages/product-detail.html?id=…
├── pages/calculator.html
├── pages/about.html
├── pages/faq.html
└── pages/contact.html
(Giỏ hàng: modal dùng chung trên mọi trang)
```

## 6. Wireframe

Đặt ảnh wireframe (vẽ tay hoặc Figma/Balsamiq) của 6+ trang vào `docs/wireframes/`:
`home.png`, `products.png`, `product-detail.png`, `calculator.png`, `about-faq.png`, `contact.png`, `mobile.png`.
Gợi ý bố cục: tham khảo mục “Minh họa bố cục” trong đề; mỗi wireframe ghi chú vùng header/main/footer và các thành phần tương tác.

## 7. Môi trường và quy ước

- VS Code + Live Server (hoặc `scripts/serve.ps1`), Edge/Chrome DevTools, Git.
- Tên file: chữ thường, không dấu, dấu gạch ngang (`product-detail.html`).
- Nhánh Git: `main` (ổn định), `feature/<tên-chức-năng>`; mỗi thành viên ≥ 5 commit có ý nghĩa; review qua Pull Request.
- Commit message: động từ + đối tượng, ví dụ `Add price range filter to products page`.
