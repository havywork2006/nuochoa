// =====================================
// 1. KHỞI TẠO CÁC THÀNH PHẦN MẶC ĐỊNH
// =====================================
document.addEventListener("DOMContentLoaded", function () {//Dom-Lấy danh sách các nút bấm, ô tìm kiếm, danh mục, câu hỏi và form để dùng chung cho toàn bộ file.
    const cacNutCauHoi = document.querySelectorAll(".accordion-header");// Lấy TẤT CẢ các thanh tiêu đề câu hỏi (trả về một danh sách NodeList)
    const oTimKiem = document.getElementById("searchInput");
    const nutXoaTimKiem = document.getElementById("clearSearch");
    const cacNutDanhMuc = document.querySelectorAll(".nut-danh-muc");
    const cacDanhMuc = document.querySelectorAll(".faq-category");
    const cacCauHoi = document.querySelectorAll(".faq-item");
    const thongBaoKhongCo = document.getElementById("noResults");
    const bieuMau = document.getElementById("faqForm");// Lấy thẻ biểu mẫu gửi câu hỏi ở cuối trang
    const thongBaoGui = document.getElementById("formToast");

    // =====================================
    // 2. CHỨC NĂNG MỞ / ĐÓNG CÂU HỎI//2 điều khiển trực tiếp các class .active và .dang-mo để kích hoạt hiệu ứng trượt max-height trong file CSS
    // =====================================
    cacNutCauHoi.forEach(function (nut) {// Duyệt qua từng nút tiêu đề câu hỏi trong danh sách
        nut.addEventListener("click", function () {
            const cauHoi = nut.closest(".faq-item");
            const noiDung = nut.nextElementSibling;
            const bieuTuong = nut.querySelector(".nut-mo-rong i");
            const dangMo = noiDung.classList.contains("active");

            // Đóng câu hỏi nếu đang mở
            if (dangMo) {
                noiDung.classList.remove("active");// Xóa class "active" để CSS thu chiều cao về 0
                cauHoi.classList.remove("dang-mo");
                bieuTuong.classList.remove("fa-minus");//xóa dấu (-)
                bieuTuong.classList.add("fa-plus");// Thêm lại icon dấu cộng (+)
            }
            // Mở câu hỏi nếu đang đóng
            else {
                noiDung.classList.add("active");// Thêm class "active" để CSS trượt mở nội dung trả lời
                cauHoi.classList.add("dang-mo");
                bieuTuong.classList.remove("fa-plus");
                bieuTuong.classList.add("fa-minus");
            }
        });
    });

    // Mặc định mở câu hỏi đầu tiên
    if (cacNutCauHoi.length > 0) {// Kiểm tra nếu trang có ít nhất 1 câu hỏi (độ dài danh sách > 0)
        cacNutCauHoi[0].click();
    }

    // =====================================
    // 3. CHỨC NĂNG LỌC DANH MỤC
    // =====================================
    cacNutDanhMuc.forEach(function (nut) {
        nut.addEventListener("click", function () {
            const danhMucDuocChon = nut.getAttribute("data-cat");// Đọc giá trị mã danh mục lưu trong thuộc tính data-cat (vd: "all", "thanh-vien"...)

            // Đổi trạng thái nút danh mục
            cacNutDanhMuc.forEach(function (nutKhac) {
                nutKhac.classList.remove("dang-chon");
            });
            nut.classList.add("dang-chon");

            // Hiển thị danh mục được chọn
            cacDanhMuc.forEach(function (danhMuc) {
                const tenDanhMuc = danhMuc.getAttribute("data-category");

                if (
                    danhMucDuocChon === "all" ||
                    tenDanhMuc === danhMucDuocChon
                ) {
                    danhMuc.style.display = "block";
                } else {
                    danhMuc.style.display = "none";
                }
            });

            // Xóa nội dung tìm kiếm
            oTimKiem.value = "";
            nutXoaTimKiem.classList.add("an");// Ẩn nút X xóa tìm kiếm
            thongBaoKhongCo.classList.add("an");

            // Hiển thị lại toàn bộ câu hỏi
            cacCauHoi.forEach(function (cauHoi) {
                cauHoi.style.display = "block";
            });
        });
    });

    // =====================================
    // 4. CHỨC NĂNG TÌM KIẾM CÂU HỎI
    // =====================================
    oTimKiem.addEventListener("input", function () {
        const tuKhoa = oTimKiem.value.toLowerCase().trim();// Lấy chữ đã gõ -> chuyển hết thành chữ thường -> cắt bỏ dấu cách thừa 2 đầu
        let tongKetQua = 0;

        // Hiện hoặc ẩn nút xóa
        if (tuKhoa.length > 0) {
            nutXoaTimKiem.classList.remove("an");
        } else {
            nutXoaTimKiem.classList.add("an");
        }

        // Khi tìm kiếm thì hiển thị tất cả danh mục trước
        cacDanhMuc.forEach(function (danhMuc) {
            danhMuc.style.display = "block";
        });

        // Kiểm tra từng câu hỏi
        cacDanhMuc.forEach(function (danhMuc) {
            let soKetQuaTrongDanhMuc = 0;
            const danhSachCauHoi = danhMuc.querySelectorAll(".faq-item");

            danhSachCauHoi.forEach(function (cauHoi) {
                const tieuDe = cauHoi.querySelector(".accordion-header");
                const noiDung = cauHoi.querySelector(".accordion-content");

                const noiDungTimKiem = (
                    tieuDe.textContent + " " + noiDung.textContent
                ).toLowerCase();

                // Nếu có từ khóa phù hợp
                if (noiDungTimKiem.includes(tuKhoa)) {
                    cauHoi.style.display = "block";
                    soKetQuaTrongDanhMuc++;
                    tongKetQua++;

                    // Tự động mở câu hỏi khi tìm kiếm
                    if (tuKhoa.length >= 2) {
                        moCauHoi(cauHoi);// Gọi hàm tự động bung mở câu trả lời ra cho người dùng đọc luôn
                    }
                } else {
                    cauHoi.style.display = "none";
                }
            });

            // Ẩn danh mục không có kết quả
            if (soKetQuaTrongDanhMuc === 0) {
                danhMuc.style.display = "none";
            }
        });

        // Thông báo khi không tìm thấy kết quả
        if (tongKetQua === 0) {
            thongBaoKhongCo.classList.remove("an");
        } else {
            thongBaoKhongCo.classList.add("an");
        }
    });

    // =====================================
    // 5. HÀM MỞ CÂU HỎI
    // =====================================
    function moCauHoi(cauHoi) {
        const nut = cauHoi.querySelector(".accordion-header");
        const noiDung = cauHoi.querySelector(".accordion-content");
        const bieuTuong = nut.querySelector(".nut-mo-rong i");

        noiDung.classList.add("active");
        cauHoi.classList.add("dang-mo");
        bieuTuong.classList.remove("fa-plus");
        bieuTuong.classList.add("fa-minus");
    }

    // =====================================
    // 6. XÓA TỪ KHÓA TÌM KIẾM
    // =====================================
    nutXoaTimKiem.addEventListener("click", function () {
        resetSearch();
    });

 // Hàm đặt lại tìm kiếm (Gắn vào window để thuộc tính onclick="resetSearch()" bên HTML gọi được)
    window.resetSearch = function () {
    window.resetSearch = function () {//giúp các nút bấm trong HTML (như nút "Xem tất cả câu hỏi" khi không có kết quả, hoặc nút Có / Không ở cuối mỗi câu trả lời)
        oTimKiem.value = "";
        nutXoaTimKiem.classList.add("an");
        thongBaoKhongCo.classList.add("an");

        // Chọn lại danh mục Tất cả
        const nutTatCa = document.querySelector(
            '.nut-danh-muc[data-cat="all"]'
        );
        if (nutTatCa) {
            nutTatCa.click();
        }
    };

    // =====================================
    // 7. PHẢN HỒI CÂU TRẢ LỜI HỮU ÍCH
    // =====================================
    window.handleFeedback = function (nut, coIch) {
        const khuVuc = nut.parentElement;
        const cacNutPhanHoi = khuVuc.querySelectorAll(".feedback-btn");

        if (coIch) {
            nut.innerHTML = '<i class="fa-solid fa-thumbs-up"></i> Cảm ơn bạn!';
            nut.style.color = "#15803D";
        } else {
            nut.innerHTML = '<i class="fa-solid fa-check"></i> Đã ghi nhận';
            nut.style.color = "#15803D";
        }

        // Không cho bấm lại sau khi phản hồi
        cacNutPhanHoi.forEach(function (nutPhanHoi) {
            nutPhanHoi.disabled = true;// Khóa nút (vô hiệu hóa) để người dùng không spam bình chọn nhiều lần
        });
    };

    // =====================================
    // 8. GỬI BIỂU MẪU THẮC MẮC
    // =====================================
    if (bieuMau) {
        bieuMau.addEventListener("submit", function (suKien) {
            // Ngăn trang tự tải lại
            suKien.preventDefault();// Chặn hành vi mặc định của trình duyệt (mặc định form gửi xong sẽ load lại toàn bộ trang web)
            // Hiển thị thông báo
            thongBaoGui.classList.remove("an");
            // Xóa dữ liệu trong biểu mẫu
            bieuMau.reset();
            // Tự động ẩn thông báo sau 4 giây
            setTimeout(function () {
                thongBaoGui.classList.add("an");
            }, 4000);
        });
    }
});
