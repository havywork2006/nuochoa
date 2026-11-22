// =====================================================
// dangnhap.js - Trang Tài khoản (Đăng nhập / Đăng ký)
// Website tĩnh, không có máy chủ: tài khoản được lưu trong localStorage của trình duyệt
// (mô phỏng cho bài tập). Mật khẩu KHÔNG lưu dạng chữ thường mà lưu mã băm SHA-256.
// Không dùng onclick / script nội tuyến để phù hợp chính sách bảo mật (CSP) của máy chủ.
// =====================================================
(function () {
    "use strict";

    var KHOA_TAI_KHOAN = "stamv_tai_khoan";
    var KHOA_PHIEN = "stamv_phien_dang_nhap";
    var TRANG_CHU = document.body.getAttribute("data-home") || "index.html";

    var hopThongBao = document.getElementById("alert-message");
    var formDangNhap = document.getElementById("form-login");
    var formDangKy = document.getElementById("form-register");
    var tabDangNhap = document.getElementById("tab-login");
    var tabDangKy = document.getElementById("tab-register");
    var henChuyenTrang;

    // -------------------------------------------------
    // Lưu trữ (an toàn khi localStorage bị chặn)
    // -------------------------------------------------
    function docTaiKhoan() {
        try {
            var ds = JSON.parse(window.localStorage.getItem(KHOA_TAI_KHOAN) || "[]");
            return Array.isArray(ds) ? ds : [];
        } catch (loi) {
            return [];
        }
    }

    function ghiTaiKhoan(ds) {
        try {
            window.localStorage.setItem(KHOA_TAI_KHOAN, JSON.stringify(ds));
            return true;
        } catch (loi) {
            return false;
        }
    }

    function docPhien() {
        try {
            var tho = window.sessionStorage.getItem(KHOA_PHIEN) || window.localStorage.getItem(KHOA_PHIEN);
            return tho ? JSON.parse(tho) : null;
        } catch (loi) {
            return null;
        }
    }

    function ghiPhien(nguoiDung, nho) {
        var du = JSON.stringify({ name: nguoiDung.name, email: nguoiDung.email });
        try {
            window.sessionStorage.removeItem(KHOA_PHIEN);
            window.localStorage.removeItem(KHOA_PHIEN);
            window.sessionStorage.removeItem("stamv_current_user");
            window.localStorage.removeItem("stamv_current_user");
            var kho = nho ? window.localStorage : window.sessionStorage;
            kho.setItem(KHOA_PHIEN, du);
            kho.setItem("stamv_current_user", du); // khóa dùng chung với thanh tìm kiếm / header
        } catch (loi) {
            /* không lưu được thì chỉ mất trạng thái khi tải lại trang */
        }
    }

    function xoaPhien() {
        try {
            window.sessionStorage.removeItem(KHOA_PHIEN);
            window.localStorage.removeItem(KHOA_PHIEN);
            window.sessionStorage.removeItem("stamv_current_user");
            window.localStorage.removeItem("stamv_current_user");
        } catch (loi) {
            /* bỏ qua */
        }
    }

    // -------------------------------------------------
    // Mã băm mật khẩu
    // -------------------------------------------------
    function bamDonGian(chuoi) {
        var h = 5381;
        for (var i = 0; i < chuoi.length; i++) {
            h = ((h << 5) + h + chuoi.charCodeAt(i)) | 0;
        }
        return "d" + (h >>> 0).toString(16);
    }

    function bamMatKhau(email, matKhau) {
        var chuoi = "stamv|" + email + "|" + matKhau;
        if (window.crypto && window.crypto.subtle && window.TextEncoder) {
            return window.crypto.subtle
                .digest("SHA-256", new TextEncoder().encode(chuoi))
                .then(function (buf) {
                    return Array.prototype.map
                        .call(new Uint8Array(buf), function (b) {
                            return ("0" + b.toString(16)).slice(-2);
                        })
                        .join("");
                })
                .catch(function () {
                    return bamDonGian(chuoi);
                });
        }
        return Promise.resolve(bamDonGian(chuoi));
    }

    // -------------------------------------------------
    // Thông báo + chuyển tab
    // -------------------------------------------------
    function hienThongBao(loai, noiDung) {
        hopThongBao.className = "alert-box " + loai;
        hopThongBao.textContent = noiDung;
        hopThongBao.setAttribute("role", loai === "error" ? "alert" : "status");
    }

    function anThongBao() {
        hopThongBao.className = "alert-box";
        hopThongBao.textContent = "";
    }

    function chuyenTab(ten) {
        var dangNhap = ten === "login";
        formDangNhap.classList.toggle("active", dangNhap);
        formDangKy.classList.toggle("active", !dangNhap);
        tabDangNhap.classList.toggle("active", dangNhap);
        tabDangKy.classList.toggle("active", !dangNhap);
        tabDangNhap.setAttribute("aria-selected", dangNhap ? "true" : "false");
        tabDangKy.setAttribute("aria-selected", dangNhap ? "false" : "true");
        anThongBao();
    }

    // -------------------------------------------------
    // Kiểm tra dữ liệu
    // -------------------------------------------------
    var MAU_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function chuanHoaEmail(chu) {
        return String(chu || "").trim().toLowerCase();
    }

    // -------------------------------------------------
    // Đăng ký
    // -------------------------------------------------
    function xuLyDangKy(suKien) {
        suKien.preventDefault();
        var ten = document.getElementById("reg-name").value.replace(/\s+/g, " ").trim();
        var email = chuanHoaEmail(document.getElementById("reg-email").value);
        var matKhau = document.getElementById("reg-password").value;
        var xacNhan = document.getElementById("reg-confirm").value;

        if (ten.length < 2) {
            return hienThongBao("error", "Họ và tên cần có ít nhất 2 ký tự.");
        }
        if (!MAU_EMAIL.test(email)) {
            return hienThongBao("error", "Email chưa đúng định dạng (ví dụ: ten@gmail.com).");
        }
        if (matKhau.length < 6) {
            return hienThongBao("error", "Mật khẩu cần tối thiểu 6 ký tự.");
        }
        if (matKhau !== xacNhan) {
            return hienThongBao("error", "Mật khẩu xác nhận chưa khớp.");
        }
        var ds = docTaiKhoan();
        var daCo = ds.some(function (tk) {
            return tk.email === email;
        });
        if (daCo) {
            return hienThongBao("error", "Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.");
        }

        bamMatKhau(email, matKhau).then(function (bam) {
            ds.push({ name: ten, email: email, hash: bam, created: new Date().toISOString() });
            if (!ghiTaiKhoan(ds)) {
                return hienThongBao("error", "Trình duyệt đang chặn lưu dữ liệu nên chưa tạo được tài khoản.");
            }
            formDangKy.reset();
            chuyenTab("login");
            document.getElementById("login-email").value = email;
            hienThongBao("success", "Tạo tài khoản thành công! Hãy đăng nhập.");
            document.getElementById("login-password").focus();
        });
    }

    // -------------------------------------------------
    // Đăng nhập
    // -------------------------------------------------
    function xuLyDangNhap(suKien) {
        suKien.preventDefault();
        var email = chuanHoaEmail(document.getElementById("login-email").value);
        var matKhau = document.getElementById("login-password").value;
        var nho = document.getElementById("remember-me").checked;

        if (!MAU_EMAIL.test(email) || !matKhau) {
            return hienThongBao("error", "Vui lòng nhập email hợp lệ và mật khẩu.");
        }
        var tk = docTaiKhoan().filter(function (x) {
            return x.email === email;
        })[0];
        if (!tk) {
            return hienThongBao("error", "Email chưa được đăng ký. Hãy tạo tài khoản mới.");
        }
        bamMatKhau(email, matKhau).then(function (bam) {
            if (bam !== tk.hash) {
                return hienThongBao("error", "Mật khẩu chưa đúng. Vui lòng thử lại.");
            }
            ghiPhien(tk, nho);
            hienThongBao("success", "Đăng nhập thành công! Đang chuyển về trang chủ...");
            clearTimeout(henChuyenTrang);
            henChuyenTrang = setTimeout(function () {
                window.location.href = TRANG_CHU;
            }, 900);
        });
    }

    // -------------------------------------------------
    // Đã đăng nhập: hiện tên và nút đăng xuất
    // -------------------------------------------------
    function hienDaDangNhap(phien) {
        formDangNhap.classList.remove("active");
        formDangKy.classList.remove("active");
        document.querySelector(".auth-tabs").style.display = "none";
        hienThongBao("success", "Xin chào " + phien.name + "! Bạn đang đăng nhập bằng " + phien.email + ".");

        var khung = document.createElement("div");
        khung.id = "khung-dang-xuat";
        var ve = document.createElement("a");
        ve.className = "btn-submit";
        ve.href = TRANG_CHU;
        ve.textContent = "TIẾP TỤC MUA SẮM";
        ve.style.display = "block";
        ve.style.textAlign = "center";
        ve.style.textDecoration = "none";
        ve.style.marginBottom = "12px";
        var ho = document.createElement("a");
        ho.className = "btn-social";
        ho.href = "thongtintaikhoan.html";
        ho.textContent = "Thông tin tài khoản";
        ho.style.width = "100%";
        ho.style.marginBottom = "12px";
        ho.style.textDecoration = "none";
        var thoat = document.createElement("button");
        thoat.type = "button";
        thoat.className = "btn-social";
        thoat.style.width = "100%";
        thoat.textContent = "Đăng xuất";
        thoat.addEventListener("click", function () {
            xoaPhien();
            window.location.reload();
        });
        khung.appendChild(ve);
        khung.appendChild(ho);
        khung.appendChild(thoat);
        document.querySelector(".auth-container").appendChild(khung);
    }

    // -------------------------------------------------
    // Gắn sự kiện
    // -------------------------------------------------
    tabDangNhap.addEventListener("click", function () { chuyenTab("login"); });
    tabDangKy.addEventListener("click", function () { chuyenTab("register"); });
    formDangNhap.addEventListener("submit", xuLyDangNhap);
    formDangKy.addEventListener("submit", xuLyDangKy);

    Array.prototype.forEach.call(document.querySelectorAll(".toggle-password"), function (bieuTuong) {
        bieuTuong.setAttribute("role", "button");
        bieuTuong.setAttribute("tabindex", "0");
        bieuTuong.setAttribute("aria-label", "Hiện hoặc ẩn mật khẩu");
        function doi() {
            var o = document.getElementById(bieuTuong.getAttribute("data-target"));
            if (!o) {
                return;
            }
            var an = o.type === "password";
            o.type = an ? "text" : "password";
            bieuTuong.classList.toggle("fa-eye", !an);
            bieuTuong.classList.toggle("fa-eye-slash", an);
        }
        bieuTuong.addEventListener("click", doi);
        bieuTuong.addEventListener("keydown", function (suKien) {
            if (suKien.key === "Enter" || suKien.key === " ") {
                suKien.preventDefault();
                doi();
            }
        });
    });

    var quen = document.getElementById("quen-mat-khau");
    if (quen) {
        quen.addEventListener("click", function (suKien) {
            suKien.preventDefault();
            hienThongBao("success", "Vui lòng liên hệ CSKH (stamvperfume@gmail.com) để đặt lại mật khẩu.");
        });
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-social]"), function (nut) {
        nut.addEventListener("click", function () {
            hienThongBao("error", "Đăng nhập bằng " + nut.getAttribute("data-social") + " chưa có trong bản mô phỏng. Hãy dùng email.");
        });
    });

    var phien = docPhien();
    if (phien && phien.email) {
        hienDaDangNhap(phien);
    }
})();
