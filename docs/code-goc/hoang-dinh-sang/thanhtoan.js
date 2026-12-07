// =====================================================
// thongtintaikhoan.js - Trang Thông tin tài khoản (Hồ sơ / Đơn hàng)
// Dữ liệu tài khoản nằm trong localStorage của trình duyệt (mô phỏng, không có máy chủ):
//   stamv_tai_khoan        : danh sách tài khoản { name, email, hash, address, marketing, created }
//   stamv_phien_dang_nhap  : phiên đăng nhập hiện tại { name, email } (sessionStorage hoặc localStorage)
//   stamv_don_hang         : (tùy chọn) danh sách đơn hàng của người dùng, nếu sau này có chức năng đặt hàng
// Không dùng onclick / script nội tuyến (phù hợp CSP của máy chủ).
// =====================================================
(function () {
    "use strict";

    var KHOA_TAI_KHOAN = "stamv_tai_khoan";
    var KHOA_PHIEN = "stamv_phien_dang_nhap";
    var KHOA_NGUOI_DUNG = "stamv_current_user";
    var KHOA_DON_HANG = "stamv_don_hang";
    var TRANG_DANG_NHAP = document.body.getAttribute("data-login") || "dangnhap.html";

    var phien = null; // { name, email, kho }
    var henThongBao;

    function $(id) {
        return document.getElementById(id);
    }

    // -------------------------------------------------
    // Lưu trữ
    // -------------------------------------------------
    function docJson(kho, khoa, macDinh) {
        try {
            var tho = kho.getItem(khoa);
            return tho ? JSON.parse(tho) : macDinh;
        } catch (loi) {
            return macDinh;
        }
    }

    function docPhien() {
        var kho = [window.sessionStorage, window.localStorage];
        for (var i = 0; i < kho.length; i++) {
            var p = docJson(kho[i], KHOA_PHIEN, null);
            if (p && p.email) {
                p.kho = kho[i];
                return p;
            }
        }
        return null;
    }

    function docTaiKhoan() {
        var ds = docJson(window.localStorage, KHOA_TAI_KHOAN, []);
        return Array.isArray(ds) ? ds : [];
    }

    function ghiTaiKhoan(ds) {
        try {
            window.localStorage.setItem(KHOA_TAI_KHOAN, JSON.stringify(ds));
            return true;
        } catch (loi) {
            return false;
        }
    }

    function timTaiKhoan(ds) {
        return ds.filter(function (tk) {
            return tk.email === phien.email;
        })[0];
    }

    function xoaPhien() {
        [window.sessionStorage, window.localStorage].forEach(function (kho) {
            try {
                kho.removeItem(KHOA_PHIEN);
                kho.removeItem(KHOA_NGUOI_DUNG);
            } catch (loi) {
                /* bỏ qua */
            }
        });
    }

    function ghiPhien() {
        var du = JSON.stringify({ name: phien.name, email: phien.email });
        try {
            phien.kho.setItem(KHOA_PHIEN, du);
            phien.kho.setItem(KHOA_NGUOI_DUNG, du);
        } catch (loi) {
            /* bỏ qua */
        }
    }

    // -------------------------------------------------
    // Thông báo nhỏ
    // -------------------------------------------------
    function thongBao(noiDung, loi) {
        var el = $("profile-status");
        el.textContent = noiDung;
        el.className = "profile-status " + (loi ? "error" : "success");
        clearTimeout(henThongBao);
        henThongBao = setTimeout(function () {
            el.className = "profile-status";
            el.textContent = "";
        }, 3200);
    }

    // -------------------------------------------------
    // Hiển thị
    // -------------------------------------------------
    function chuCaiDau(ten) {
        var s = String(ten || "").trim();
        return s ? s.charAt(0).toUpperCase() : "U";
    }

    function veHoSo() {
        var tk = timTaiKhoan(docTaiKhoan()) || {};
        $("display-user-name").textContent = phien.name || "Khách hàng";
        $("display-user-email").textContent = phien.email;
        $("profile-avatar-initial").textContent = chuCaiDau(phien.name);

        var diaChi = tk.address || "";
        var el = $("display-user-address");
        el.textContent = diaChi || "Chưa có địa chỉ nào được thêm";
        el.classList.toggle("text-muted", !diaChi);
        $("btn-address-action").textContent = diaChi ? "Sửa" : "Thêm";

        $("marketing-toggle").checked = tk.marketing !== false; // mặc định bật
    }

    function veDonHang() {
        var ds = docJson(window.localStorage, KHOA_DON_HANG, []);
        ds = Array.isArray(ds)
            ? ds.filter(function (d) {
                  return d && d.email === phien.email;
              })
            : [];
        if (!ds.length) {
            return; // giữ nguyên khung "chưa có đơn hàng"
        }
        var khung = $("danh-sach-don-hang");
        $("khung-don-hang-trong").hidden = true;
        khung.hidden = false;
        khung.textContent = "";
        ds.forEach(function (d) {
            var the = document.createElement("div");
            the.className = "profile-card order-card";
            var trai = document.createElement("div");
            var ma = document.createElement("strong");
            ma.textContent = "Đơn " + (d.id || "");
            var ngay = document.createElement("div");
            ngay.className = "text-muted";
            ngay.textContent = d.date || "";
            trai.append(ma, ngay);
            var phai = document.createElement("div");
            phai.className = "card-value";
            phai.textContent = d.total || "";
            the.append(trai, phai);
            khung.appendChild(the);
        });
    }

    // -------------------------------------------------
    // Chuyển tab Đơn hàng / Hồ sơ
    // -------------------------------------------------
    function chuyenMuc(ten) {
        ["orders", "profile"].forEach(function (m) {
            $("section-" + m).classList.toggle("active", m === ten);
            $("nav-" + m).classList.toggle("active", m === ten);
        });
    }

    // -------------------------------------------------
    // Sửa tên
    // -------------------------------------------------
    function moDongSua(hop, oNhap, giaTri) {
        var dangAn = hop.hidden;
        hop.hidden = !dangAn;
        if (dangAn) {
            oNhap.value = giaTri || "";
            oNhap.focus();
        }
    }

    function luuTen() {
        var ten = $("input-edit-name").value.replace(/\s+/g, " ").trim();
        if (ten.length < 2) {
            return thongBao("Họ và tên cần có ít nhất 2 ký tự.", true);
        }
        var ds = docTaiKhoan();
        var tk = timTaiKhoan(ds);
        if (tk) {
            tk.name = ten;
            if (!ghiTaiKhoan(ds)) {
                return thongBao("Trình duyệt đang chặn lưu dữ liệu nên chưa cập nhật được.", true);
            }
        }
        phien.name = ten;
        ghiPhien();
        $("edit-name-box").hidden = true;
        veHoSo();
        thongBao("Đã cập nhật họ và tên.");
    }

    // -------------------------------------------------
    // Sửa địa chỉ
    // -------------------------------------------------
    function luuDiaChi() {
        var diaChi = $("input-edit-address").value.replace(/\s+/g, " ").trim();
        if (diaChi.length < 8) {
            return thongBao("Địa chỉ cần ghi rõ hơn (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành).", true);
        }
        var ds = docTaiKhoan();
        var tk = timTaiKhoan(ds);
        if (!tk) {
            return thongBao("Không tìm thấy tài khoản trên trình duyệt này.", true);
        }
        tk.address = diaChi.slice(0, 200);
        if (!ghiTaiKhoan(ds)) {
            return thongBao("Trình duyệt đang chặn lưu dữ liệu nên chưa lưu được địa chỉ.", true);
        }
        $("edit-address-box").hidden = true;
        veHoSo();
        thongBao("Đã lưu địa chỉ.");
    }

    // -------------------------------------------------
    // Tùy chọn tiếp thị
    // -------------------------------------------------
    function luuTiepThi() {
        var ds = docTaiKhoan();
        var tk = timTaiKhoan(ds);
        if (tk) {
            tk.marketing = $("marketing-toggle").checked;
            ghiTaiKhoan(ds);
        }
        thongBao($("marketing-toggle").checked ? "Đã bật nhận email ưu đãi." : "Đã tắt nhận email ưu đãi.");
    }

    // -------------------------------------------------
    // Đăng xuất
    // -------------------------------------------------
    function dangXuat() {
        xoaPhien();
        window.location.href = TRANG_DANG_NHAP;
    }

    // -------------------------------------------------
    // Khởi động
    // -------------------------------------------------
    phien = docPhien();
    if (!phien) {
        window.location.replace(TRANG_DANG_NHAP);
        return;
    }

    $("nav-orders").addEventListener("click", function () { chuyenMuc("orders"); });
    $("nav-profile").addEventListener("click", function () { chuyenMuc("profile"); });
    $("btn-edit-name").addEventListener("click", function () {
        moDongSua($("edit-name-box"), $("input-edit-name"), phien.name);
    });
    $("btn-cancel-name").addEventListener("click", function () { $("edit-name-box").hidden = true; });
    $("btn-save-name").addEventListener("click", luuTen);
    $("btn-address-action").addEventListener("click", function () {
        var tk = timTaiKhoan(docTaiKhoan()) || {};
        moDongSua($("edit-address-box"), $("input-edit-address"), tk.address);
    });
    $("btn-cancel-address").addEventListener("click", function () { $("edit-address-box").hidden = true; });
    $("btn-save-address").addEventListener("click", luuDiaChi);
    $("marketing-toggle").addEventListener("change", luuTiepThi);
    $("btn-logout").addEventListener("click", dangXuat);
    $("btn-logout-all").addEventListener("click", dangXuat);

    // Nhấn Enter trong ô nhập = lưu
    $("input-edit-name").addEventListener("keydown", function (e) {
        if (e.key === "Enter") luuTen();
    });
    $("input-edit-address").addEventListener("keydown", function (e) {
        if (e.key === "Enter") luuDiaChi();
    });

    veHoSo();
    veDonHang();
})();
