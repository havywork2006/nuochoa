// =====================================
// cs.js - Trang "Custom nước hoa"
// (Chưa có file cs.js của nhóm nên viết theo đúng id/class trong cs.html;
//  khi nhóm gửi cs.js thì thay file này.)
//  1. Chọn hương đầu / giữa / cuối -> cập nhật bảng tóm tắt
//  2. Nội dung khắc (đếm ký tự, kiểu chữ, màu chữ) -> hiện trực tiếp trên chai
//  3. Chọn dung tích -> cập nhật tổng chi phí
//  4. Gợi ý tổ hợp -> điền sẵn lựa chọn
//  5. Thêm vào giỏ hàng -> thông báo (và vào giỏ hàng chung của website nếu có)
// Không dùng thư viện: chạy được cả khi mở thư mục gốc (nuochoa) lẫn trên website.
// =====================================
document.addEventListener("DOMContentLoaded", function () {
    var chonDau = document.getElementById("top-note");
    var chonGiua = document.getElementById("middle-note");
    var chonCuoi = document.getElementById("base-note");
    var oKhac = document.getElementById("engrave-input");
    var demKyTu = document.getElementById("engrave-counter");
    var chuTrenChai = document.getElementById("bottle-text-overlay");
    var chonDungTich = document.getElementById("bottle-size");
    var tongGia = document.getElementById("total-price");
    var nutGioHang = document.querySelector(".btn-add-cart");
    var thongBao = document.getElementById("cart-toast");
    var cacNutFont = document.querySelectorAll(".font-btn");
    var cacNutMau = document.querySelectorAll(".color-btn");
    var cacTheDungTich = document.querySelectorAll(".size-card");
    var cacGoiY = document.querySelectorAll(".suggest-card");

    var CHU_MAC_DINH = "your name";
    var timerThongBao;

    // ---------- Tiện ích ----------
    function dinhDangGia(so) {
        return String(Math.round(so)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
    }

    function dungTichDangChon() {
        var radio = document.querySelector('input[name="bottle-size"]:checked');
        return radio ? radio.value : chonDungTich.value;
    }

    function giaHienTai() {
        var option = chonDungTich.querySelector('option[value="' + dungTichDangChon() + '"]');
        return option ? parseInt(option.getAttribute("data-price"), 10) || 0 : 0;
    }

    // ---------- 1. Bảng tóm tắt hương ----------
    function capNhatTomTat() {
        document.getElementById("summary-top").textContent = chonDau.value;
        document.getElementById("summary-middle").textContent = chonGiua.value;
        document.getElementById("summary-base").textContent = chonCuoi.value;
    }
    [chonDau, chonGiua, chonCuoi].forEach(function (o) {
        o.addEventListener("change", capNhatTomTat);
    });

    // ---------- 2. Chữ khắc ----------
    function capNhatChuKhac() {
        var noiDung = oKhac.value;
        demKyTu.textContent = noiDung.length + "/" + oKhac.maxLength;
        chuTrenChai.textContent = noiDung.trim() === "" ? CHU_MAC_DINH : noiDung;
    }
    oKhac.addEventListener("input", capNhatChuKhac);

    cacNutFont.forEach(function (nut) {
        nut.setAttribute("aria-pressed", nut.classList.contains("active") ? "true" : "false");
        nut.addEventListener("click", function () {
            cacNutFont.forEach(function (n) {
                n.classList.remove("active");
                n.setAttribute("aria-pressed", "false");
            });
            nut.classList.add("active");
            nut.setAttribute("aria-pressed", "true");
            chuTrenChai.style.fontFamily = nut.getAttribute("data-font");
        });
    });

    cacNutMau.forEach(function (nut) {
        nut.setAttribute("aria-pressed", nut.classList.contains("active") ? "true" : "false");
        nut.addEventListener("click", function () {
            cacNutMau.forEach(function (n) {
                n.classList.remove("active");
                n.setAttribute("aria-pressed", "false");
            });
            nut.classList.add("active");
            nut.setAttribute("aria-pressed", "true");
            chuTrenChai.style.color = nut.getAttribute("data-color");
        });
    });

    // ---------- 3. Dung tích và giá ----------
    function capNhatGia() {
        chonDungTich.value = dungTichDangChon();
        tongGia.textContent = dinhDangGia(giaHienTai());
        cacTheDungTich.forEach(function (the) {
            var radio = the.querySelector("input");
            the.classList.toggle("selected", radio.checked);
        });
    }
    cacTheDungTich.forEach(function (the) {
        the.querySelector("input").addEventListener("change", capNhatGia);
    });

    // ---------- 4. Gợi ý tổ hợp ----------
    function datGiaTri(chon, giaTri) {
        // Chỉ chọn khi giá trị có trong danh sách (tránh làm mất lựa chọn hiện tại)
        for (var i = 0; i < chon.options.length; i++) {
            if (chon.options[i].value === giaTri) {
                chon.value = giaTri;
                return true;
            }
        }
        return false;
    }

    function chonGoiY(the) {
        datGiaTri(chonDau, the.getAttribute("data-top"));
        datGiaTri(chonGiua, the.getAttribute("data-middle"));
        datGiaTri(chonCuoi, the.getAttribute("data-base"));
        capNhatTomTat();
        var khuTuyChinh = document.getElementById("custom-section");
        if (khuTuyChinh) {
            khuTuyChinh.scrollIntoView({ behavior: "smooth" });
        }
    }
    cacGoiY.forEach(function (the) {
        the.addEventListener("click", function () {
            chonGoiY(the);
        });
        the.addEventListener("keydown", function (suKien) {
            if (suKien.key === "Enter" || suKien.key === " ") {
                suKien.preventDefault();
                chonGoiY(the);
            }
        });
    });

    // ---------- 5. Thêm vào giỏ hàng ----------
    function hienThongBao() {
        thongBao.classList.add("show");
        clearTimeout(timerThongBao);
        timerThongBao = setTimeout(function () {
            thongBao.classList.remove("show");
        }, 3500);
    }

    nutGioHang.addEventListener("click", function () {
        var dungTich = parseInt(dungTichDangChon(), 10);
        var noiDungKhac = oKhac.value.trim();
        var nutFont = document.querySelector(".font-btn.active");
        var nutMau = document.querySelector(".color-btn.active");
        var gia = giaHienTai();

        // Nếu trang chạy trong website có giỏ hàng chung (Stamv.cart) thì thêm vào đó
        if (window.Stamv && window.Stamv.cart) {
            var moTa =
                "STAMV Custom • " + chonDau.value + " / " + chonGiua.value + " / " + chonCuoi.value +
                (noiDungKhac ? " • Khắc: " + noiDungKhac : "");
            var khoa = [
                "custom", chonDau.value, chonGiua.value, chonCuoi.value, noiDungKhac,
                nutFont ? nutFont.getAttribute("data-font") : "",
                nutMau ? nutMau.getAttribute("data-color") : "",
            ].join("|");
            window.Stamv.cart.add(
                {
                    key: khoa,
                    name: "Nước hoa Custom",
                    brand: moTa.slice(0, 160),
                    image: "assets/images/custom.jpg",
                    price: gia,
                    unitPrice: gia, // giá theo dung tích, không dùng hệ số giá của sản phẩm thường
                },
                dungTich,
                1
            );
        }
        hienThongBao();
    });

    // Trạng thái ban đầu
    capNhatTomTat();
    capNhatChuKhac();
    capNhatGia();
    var fontBanDau = document.querySelector(".font-btn.active");
    var mauBanDau = document.querySelector(".color-btn.active");
    if (fontBanDau) {
        chuTrenChai.style.fontFamily = fontBanDau.getAttribute("data-font");
    }
    if (mauBanDau) {
        chuTrenChai.style.color = mauBanDau.getAttribute("data-color");
    }
});
