// =====================================
// CHTG.js - Trang "Câu hỏi thường gặp"
// Code của nhóm (CHTG.js). Các chỗ do tích hợp vào website thêm/sửa được đánh dấu
// bằng chú thích [TÍCH HỢP]:
//  - Server có CSP "script-src 'self'" nên không dùng được onclick="..." trong HTML:
//    các nút được nối sự kiện bằng addEventListener (mục 9).
//  - Thêm thuộc tính truy cập (aria-expanded, aria-controls) cho accordion.
//  - Tìm kiếm không phân biệt dấu; không tìm trong dòng "câu trả lời có hữu ích không".
//  - Form có kiểm tra dữ liệu (dùng validation.js) trước khi hiện thông báo.
// =====================================

// =====================================
// 1. KHỞI TẠO CÁC THÀNH PHẦN
// =====================================
document.addEventListener("DOMContentLoaded", function () {
    const cacNutCauHoi = document.querySelectorAll(".accordion-header");
    const oTimKiem = document.getElementById("searchInput");
    const nutXoaTimKiem = document.getElementById("clearSearch");
    const cacNutDanhMuc = document.querySelectorAll(".nut-danh-muc");
    const cacDanhMuc = document.querySelectorAll(".faq-category");
    const cacCauHoi = document.querySelectorAll(".faq-item");
    const thongBaoKhongCo = document.getElementById("noResults");
    const bieuMau = document.getElementById("faqForm");
    const thongBaoGui = document.getElementById("formToast");

    // [TÍCH HỢP] Bỏ dấu + chữ thường để tìm kiếm không phân biệt hoa/thường, dấu
    function chuanHoa(chuoi) {
        if (window.Stamv && window.Stamv.normalizeText) {
            return window.Stamv.normalizeText(chuoi);
        }
        return String(chuoi).toLowerCase();
    }

    // [TÍCH HỢP] Gán id/aria-controls cho từng câu hỏi để trình đọc màn hình hiểu quan hệ nút - nội dung
    cacCauHoi.forEach(function (cauHoi, i) {
        const nut = cauHoi.querySelector(".accordion-header");
        const noiDung = cauHoi.querySelector(".accordion-content");
        noiDung.id = "faq-panel-" + (i + 1);
        nut.setAttribute("aria-controls", noiDung.id);
        nut.setAttribute("aria-expanded", "false");
    });

    // =====================================
    // 2. CHỨC NĂNG MỞ / ĐÓNG CÂU HỎI
    // =====================================
    cacNutCauHoi.forEach(function (nut) {
        nut.addEventListener("click", function () {
            const cauHoi = nut.closest(".faq-item");
            const noiDung = nut.nextElementSibling;
            const bieuTuong = nut.querySelector(".nut-mo-rong i");
            const dangMo = noiDung.classList.contains("active");

            // Đóng câu hỏi nếu đang mở
            if (dangMo) {
                noiDung.classList.remove("active");
                cauHoi.classList.remove("dang-mo");
                bieuTuong.classList.remove("fa-minus");
                bieuTuong.classList.add("fa-plus");
                nut.setAttribute("aria-expanded", "false"); // [TÍCH HỢP]
            }
            // Mở câu hỏi nếu đang đóng
            else {
                noiDung.classList.add("active");
                cauHoi.classList.add("dang-mo");
                bieuTuong.classList.remove("fa-plus");
                bieuTuong.classList.add("fa-minus");
                nut.setAttribute("aria-expanded", "true"); // [TÍCH HỢP]
            }
        });
    });

    // Mặc định mở câu hỏi đầu tiên
    if (cacNutCauHoi.length > 0) {
        cacNutCauHoi[0].click();
    }

    // =====================================
    // 3. CHỨC NĂNG LỌC DANH MỤC
    // =====================================
    cacNutDanhMuc.forEach(function (nut) {
        nut.addEventListener("click", function () {
            const danhMucDuocChon = nut.getAttribute("data-cat");

            // Đổi trạng thái nút danh mục
            cacNutDanhMuc.forEach(function (nutKhac) {
                nutKhac.classList.remove("dang-chon");
                nutKhac.setAttribute("aria-pressed", "false"); // [TÍCH HỢP]
            });
            nut.classList.add("dang-chon");
            nut.setAttribute("aria-pressed", "true"); // [TÍCH HỢP]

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
            nutXoaTimKiem.classList.add("an");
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
        const tuKhoa = chuanHoa(oTimKiem.value).trim();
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

                // [TÍCH HỢP] Bỏ dòng "Câu trả lời này có hữu ích không?" khỏi phạm vi tìm
                const banSaoNoiDung = noiDung.cloneNode(true);
                const khuPhanHoi = banSaoNoiDung.querySelector(".phan-hoi");
                if (khuPhanHoi) {
                    khuPhanHoi.remove();
                }

                const noiDungTimKiem = chuanHoa(
                    tieuDe.textContent + " " + banSaoNoiDung.textContent
                );

                // Nếu có từ khóa phù hợp
                if (noiDungTimKiem.includes(tuKhoa)) {
                    cauHoi.style.display = "block";
                    soKetQuaTrongDanhMuc++;
                    tongKetQua++;

                    // Tự động mở câu hỏi khi tìm kiếm
                    if (tuKhoa.length >= 2) {
                        moCauHoi(cauHoi);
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
        nut.setAttribute("aria-expanded", "true"); // [TÍCH HỢP]
    }

    // =====================================
    // 6. XÓA TỪ KHÓA TÌM KIẾM
    // =====================================
    nutXoaTimKiem.addEventListener("click", function () {
        resetSearch();
    });

    // Hàm đặt lại tìm kiếm
    window.resetSearch = function () {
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
            nutPhanHoi.disabled = true;
        });
    };

    // =====================================
    // 8. GỬI BIỂU MẪU THẮC MẮC
    // =====================================
    // [TÍCH HỢP] Kiểm tra dữ liệu bằng validation.js; trả về true nếu hợp lệ
    function kiemTraBieuMau() {
        if (!(window.Stamv && window.Stamv.validation)) {
            return true; // không có thư viện thì cho gửi như bản gốc
        }
        const r = window.Stamv.validation.rules;
        const luat = {
            hoTen: [
                r.required("Vui lòng nhập họ và tên."),
                r.minLength(2, "Họ tên cần ít nhất 2 ký tự."),
                r.maxLength(60, "Họ tên tối đa 60 ký tự."),
            ],
            soDienThoai: [
                r.required("Vui lòng nhập số điện thoại / Zalo."),
                r.phoneVN("Số điện thoại gồm 10 số, bắt đầu bằng 03/05/07/08/09 (hoặc +84)."),
            ],
            noiDung: [
                r.required("Vui lòng nhập nội dung câu hỏi."),
                r.minLength(10, "Nội dung cần ít nhất 10 ký tự."),
                r.maxLength(500, "Nội dung tối đa 500 ký tự."),
            ],
        };

        let truongLoiDauTien = null;
        Object.keys(luat).forEach(function (ten) {
            const truong = bieuMau.elements[ten];
            const loi = window.Stamv.validation.validateValue(truong.value, luat[ten]);
            const khungLoi = truong.closest(".form-group").querySelector(".invalid-feedback");
            truong.classList.toggle("is-invalid", !!loi);
            truong.setAttribute("aria-invalid", loi ? "true" : "false");
            khungLoi.textContent = loi;
            if (loi && !truongLoiDauTien) {
                truongLoiDauTien = truong;
            }
        });
        if (truongLoiDauTien) {
            truongLoiDauTien.focus();
            return false;
        }
        return true;
    }

    if (bieuMau) {
        // [TÍCH HỢP] Sửa đúng thì xóa thông báo lỗi ngay
        bieuMau.addEventListener("input", function (suKien) {
            if (suKien.target.classList && suKien.target.classList.contains("is-invalid")) {
                kiemTraBieuMau();
            }
        });

        bieuMau.addEventListener("submit", function (suKien) {
            // Ngăn trang tự tải lại
            suKien.preventDefault();
            // [TÍCH HỢP] Dừng nếu dữ liệu chưa hợp lệ
            if (!kiemTraBieuMau()) {
                return;
            }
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

    // =====================================
    // 9. [TÍCH HỢP] NỐI SỰ KIỆN CHO NÚT (thay cho onclick trong HTML)
    // =====================================
    document.querySelectorAll(".feedback-btn").forEach(function (nut) {
        nut.addEventListener("click", function () {
            window.handleFeedback(nut, nut.getAttribute("data-vote") === "up");
        });
    });

    const nutDatLai = document.getElementById("resetSearch");
    if (nutDatLai) {
        nutDatLai.addEventListener("click", function () {
            window.resetSearch();
        });
    }
});
