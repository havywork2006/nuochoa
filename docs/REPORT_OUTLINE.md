# Dàn ý báo cáo 8–12 trang

Gợi ý số trang trong ngoặc. Điền nội dung thật của nhóm; ảnh chụp lấy từ website đã deploy.

1. **Giới thiệu (1 trang):** bối cảnh, mục tiêu, phạm vi (nêu rõ “mô phỏng, không backend, không dữ liệu thật”).
2. **Phân tích người dùng và yêu cầu (1–1,5 trang):** 2 persona, 6 user story, bảng MoSCoW (lấy từ `PROPOSAL.md`).
3. **Thiết kế (2 trang):** sitemap, wireframe (desktop + mobile), design system (bảng màu `--color-brand #a51d32`, `--color-gold #d9a441`; font Playfair Display + Montserrat; khoảng cách, bo góc, bóng), lý do chọn các quyết định UI/UX.
4. **Cài đặt chức năng (3 trang):**
   - HTML ngữ nghĩa và khả năng truy cập (skip link, label, aria, focus).
   - Responsive: ảnh chụp 360px / 768px / 1200px và bảng kiểm.
   - Dữ liệu `products.json`, AJAX, tìm kiếm/lọc/sắp xếp, phân trang, đồng bộ URL.
   - Công cụ tính giá: công thức, tách hàm `compute` (logic) và phần hiển thị.
   - Form validation, giỏ hàng localStorage.
   - Vai trò của jQuery và Bootstrap, phần CSS tự xây dựng.
5. **Kiểm thử (1–1,5 trang):** bảng test case (từ `TESTCASES.md`), kết quả chạy, lỗi đã gặp và cách sửa.
6. **Triển khai và quản lý mã nguồn (1 trang):** Git flow, số commit mỗi thành viên, deploy Nginx/GitHub Actions, URL demo.
7. **Ý tưởng và cơ hội phát triển (0,5–1 trang):** giá trị, hướng mở rộng (trắc nghiệm gợi ý mùi, backend thật, dịch vụ chiết mini).
8. **Hạn chế và hướng phát triển (0,5 trang):** dữ liệu giả lập, phân loại giới tính/giá do nhóm tự đặt, chưa có đăng nhập/thanh toán.
9. **Phân công và tự đánh giá đóng góp (0,5 trang)** + **Tài liệu tham khảo / nguồn tài nguyên.**

## Kịch bản bảo vệ gợi ý (khoảng 14–15 phút)

| Phần | Thời lượng | Nội dung |
|---|---|---|
| Mở đầu | 1 phút | Vấn đề, người dùng, giá trị |
| Thiết kế | 2 phút | Sitemap, wireframe, responsive |
| Demo | 5–6 phút | Trang chủ → danh mục (tìm, lọc, sắp xếp) → chi tiết → giỏ hàng → tính giá (thử mã STAMV10, số lượng sai) → form liên hệ (lỗi + thành công) |
| Kỹ thuật | 2 phút | HTML/CSS/Bootstrap, JS/DOM, JSON/AJAX, jQuery, Git/deploy |
| Hướng phát triển | 1 phút | Mở rộng, giới hạn hiện tại |
| Hỏi đáp | 3–5 phút | Mỗi người giải thích và thao tác phần mình làm |

Chuẩn bị sẵn: bản chạy cục bộ (`scripts\serve.ps1`) phòng khi mạng lớp gặp sự cố; 8–12 slide.
