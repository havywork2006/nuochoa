// thanhtoan.js - Trang Thanh toán: đọc giỏ hàng, kiểm tra thông tin giao hàng, lưu đơn hàng.
// Đơn hàng lưu trong localstorage của trình duyệt (trang Thông tin tài khoản đọc để hiển thị).
(function () {
    "use strict";

    var KHOA_GIO = "stamv_gio_hang_nuochoa";
    var KHOA_DON = "stamv_don_hang";
    var PHI_SHIP = 30000;
    var MIEN_PHI_TU = 5000000;

    function $(id) { return document.getElementById(id); }

    function docJson(kho, khoa, macDinh) {
        try {
            var tho = kho.getItem(khoa);
            return tho ? JSON.parse(tho) : macDinh;
        } catch (loi) {
            return macDinh;
        }
    }

    function dinhDang(so) {
        return String(Math.round(so)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
    }

    var gio = docJson(window.localStorage, KHOA_GIO, []);
    if (!Array.isArray(gio) || !gio.length) {
        $("tt-trong").hidden = false;
        return;
    }
    $("tt-noi-dung").hidden = false;

    var phien = docJson(window.sessionStorage, "stamv_phien_dang_nhap", null) ||
        docJson(window.localStorage, "stamv_phien_dang_nhap", null);

    var tamTinh = 0;
    gio.forEach(function (d) {
        tamTinh += d.price * d.qty;
        var li = document.createElement("li");
        var anh = document.createElement("img");
        anh.src = String(d.image || "images/logo.jpg").replace(/^assets\/images\//, "images/");
        anh.alt = "";
        var ten = document.createElement("span");
        ten.className = "tt-ten-sp";
        ten.textContent = d.name;
        var nho = document.createElement("small");
        nho.textContent = d.size + "ml × " + d.qty;
        ten.appendChild(nho);
        var gia = document.createElement("strong");
        gia.textContent = dinhDang(d.price * d.qty);
        li.append(anh, ten, gia);
        $("tt-ds").appendChild(li);
    });
    var phi = tamTinh >= MIEN_PHI_TU ? 0 : PHI_SHIP;
    $("tt-tam-tinh").textContent = dinhDang(tamTinh);
    $("tt-phi").textContent = phi ? dinhDang(phi) : "Miễn phí";
    $("tt-tong").textContent = dinhDang(tamTinh + phi);

    // Điền sẵn tên và địa chỉ nếu đã đăng nhập
    if (phien && phien.email) {
        $("tt-ten").value = phien.name || "";
        var tk = (docJson(window.localStorage, "stamv_tai_khoan", []) || []).filter(function (x) {
            return x.email === phien.email;
        })[0];
        if (tk && tk.address) {
            $("tt-dia-chi").value = tk.address;
        }
    }

    $("tt-form").addEventListener("submit", function (suKien) {
        suKien.preventDefault();
        var ten = $("tt-ten").value.trim();
        var sdt = $("tt-sdt").value.replace(/[\s.]/g, "");
        var diaChi = $("tt-dia-chi").value.trim();
        var loi = "";
        if (ten.length < 2) {
            loi = "Vui lòng nhập họ và tên.";
        } else if (!/^(0|\+84)[35789]\d{8}$/.test(sdt)) {
            loi = "Số điện thoại chưa đúng định dạng.";
        } else if (diaChi.length < 8) {
            loi = "Vui lòng nhập địa chỉ nhận hàng đầy đủ hơn.";
        }
        $("tt-loi").textContent = loi;
        if (loi) {
            return;
        }

        var ma = "ST" + String(Date.now()).slice(-6);
        var ds = docJson(window.localStorage, KHOA_DON, []);
        ds = Array.isArray(ds) ? ds : [];
        ds.unshift({
            id: ma,
            email: phien && phien.email ? phien.email : "",
            date: new Date().toLocaleDateString("vi-VN"),
            total: dinhDang(tamTinh + phi)
        });
        try {
            window.localStorage.setItem(KHOA_DON, JSON.stringify(ds));
            window.localStorage.removeItem(KHOA_GIO);
        } catch (e) {
            $("tt-loi").textContent = "Trình duyệt đang chặn lưu dữ liệu nên chưa đặt được hàng.";
            return;
        }

        var cach = document.querySelector('input[name="tt-cach"]:checked').value;
        $("tt-xong-noi-dung").textContent =
            "Mã đơn " + ma + " • Tổng " + dinhDang(tamTinh + phi) + " • " + cach + ".";
        $("tt-noi-dung").hidden = true;
        $("tt-xong").hidden = false;
        window.scrollTo(0, 0);
    });
})();
