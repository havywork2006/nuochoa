// =====================================================
// flashsale.js - Trang Flash Sale
//  1. Đồng hồ đếm ngược đến khi khung giờ hiện tại kết thúc / khung kế tiếp bắt đầu
//  2. Lọc theo khung giờ (Tất cả / 08:00 / 12:00 / 16:00 / 20:00)
//  3. Sắp xếp (mặc định / giảm nhiều nhất / giá tăng / giá giảm)
//  4. "Thêm vào giỏ" và "Mua ngay" dùng giỏ hàng chung (Stamv.cart trong core.js / main.js)
// Các khung giờ: 08:00-12:00, 12:00-16:00, 16:00-20:00, 20:00-24:00.
// =====================================================
(function () {
    "use strict";

    var KHUNG = [8, 12, 16, 20];
    var DO_DAI_KHUNG = 4; // giờ
    var KICH_THUOC_MAC_DINH = 100;

    var luoi = document.getElementById("luoi-sp-sale");
    if (!luoi) {
        return;
    }

    var khungDangChon = "all";
    var cacThe = Array.prototype.slice.call(luoi.querySelectorAll(".the-sp-sale"));
    var thuTuGoc = cacThe.slice();
    var cacNutKhung = document.querySelectorAll(".nut-khung-gio");

    function hai(so) {
        return so < 10 ? "0" + so : String(so);
    }

    // Trả về { loai: "dang"|"sap"|"het-ngay", khung, conLai (ms) }
    function trangThaiHienTai(bay) {
        var gio = bay.getHours();
        var giay = gio * 3600 + bay.getMinutes() * 60 + bay.getSeconds();
        var i;
        for (i = 0; i < KHUNG.length; i++) {
            var bd = KHUNG[i] * 3600;
            var kt = bd + DO_DAI_KHUNG * 3600;
            if (giay >= bd && giay < kt) {
                return { loai: "dang", khung: KHUNG[i], conLai: (kt - giay) * 1000 };
            }
        }
        for (i = 0; i < KHUNG.length; i++) {
            if (giay < KHUNG[i] * 3600) {
                return { loai: "sap", khung: KHUNG[i], conLai: (KHUNG[i] * 3600 - giay) * 1000 };
            }
        }
        // Sau 24h không xảy ra, nhưng để an toàn: chờ khung 08:00 hôm sau
        return { loai: "sap", khung: KHUNG[0], conLai: (24 * 3600 - giay + KHUNG[0] * 3600) * 1000 };
    }

    function trangThaiKhung(khung, tt) {
        if (tt.loai === "dang" && tt.khung === khung) {
            return "dang";
        }
        var bay = new Date();
        var giay = bay.getHours() * 3600 + bay.getMinutes() * 60 + bay.getSeconds();
        return giay >= (khung + DO_DAI_KHUNG) * 3600 ? "het" : "sap";
    }

    function capNhatDongHo() {
        var tt = trangThaiHienTai(new Date());
        var tong = Math.max(0, Math.floor(tt.conLai / 1000));
        var gio = Math.floor(tong / 3600);
        var phut = Math.floor((tong % 3600) / 60);
        var giay = tong % 60;

        document.getElementById("hours").textContent = hai(gio);
        document.getElementById("minutes").textContent = hai(phut);
        document.getElementById("seconds").textContent = hai(giay);

        var nhan = document.getElementById("nhan-gio-dem-nguoc");
        var trangThai = document.getElementById("countdown-status");
        if (tt.loai === "dang") {
            nhan.textContent = "Khung " + hai(tt.khung) + ":00 kết thúc sau";
            trangThai.textContent = "Đang diễn ra - nhanh tay chốt đơn!";
        } else {
            nhan.textContent = "Khung " + hai(tt.khung) + ":00 bắt đầu sau";
            trangThai.textContent = "Sắp diễn ra - hãy quay lại đúng giờ nhé.";
        }

        Array.prototype.forEach.call(cacNutKhung, function (nut) {
            var gt = nut.getAttribute("data-slot");
            var nhanPhu = nut.querySelector(".trang-thai-khung-gio");
            nut.classList.remove("dang-dien-ra");
            if (gt === "all") {
                return;
            }
            var t = trangThaiKhung(parseInt(gt, 10), tt);
            if (t === "dang") {
                nut.classList.add("dang-dien-ra");
                nhanPhu.textContent = "Đang diễn ra";
            } else if (t === "sap") {
                nhanPhu.textContent = "Sắp diễn ra";
            } else {
                nhanPhu.textContent = "Đã kết thúc";
            }
        });
    }

    // -------------------------------------------------
    // Lọc + sắp xếp
    // -------------------------------------------------
    function giaTri(the, ten) {
        return parseInt(the.getAttribute(ten), 10) || 0;
    }

    function veLai() {
        var kieu = document.getElementById("chon-sap-xep").value;
        var ds = thuTuGoc.slice();
        if (kieu === "discount") {
            ds.sort(function (a, b) { return giaTri(b, "data-discount") - giaTri(a, "data-discount"); });
        } else if (kieu === "price-asc") {
            ds.sort(function (a, b) { return giaTri(a, "data-price") - giaTri(b, "data-price"); });
        } else if (kieu === "price-desc") {
            ds.sort(function (a, b) { return giaTri(b, "data-price") - giaTri(a, "data-price"); });
        }

        var cu = luoi.querySelector(".khong-co-sp");
        if (cu) {
            cu.remove();
        }

        var dem = 0;
        ds.forEach(function (the) {
            var hien = khungDangChon === "all" || the.getAttribute("data-slot") === khungDangChon;
            the.hidden = !hien;
            if (hien) {
                dem++;
            }
            luoi.appendChild(the);
        });

        if (dem === 0) {
            var trong = document.createElement("p");
            trong.className = "khong-co-sp";
            trong.textContent = "Chưa có sản phẩm trong khung giờ này.";
            luoi.appendChild(trong);
        }
    }

    Array.prototype.forEach.call(cacNutKhung, function (nut) {
        nut.addEventListener("click", function () {
            Array.prototype.forEach.call(cacNutKhung, function (n) {
                n.classList.remove("dang-chon");
                n.setAttribute("aria-pressed", "false");
            });
            nut.classList.add("dang-chon");
            nut.setAttribute("aria-pressed", "true");
            khungDangChon = nut.getAttribute("data-slot");
            veLai();
        });
    });

    document.getElementById("chon-sap-xep").addEventListener("change", veLai);

    // -------------------------------------------------
    // Giỏ hàng
    // -------------------------------------------------
    function themVaoGio(the) {
        if (!(window.Stamv && window.Stamv.cart)) {
            return false;
        }
        var ten = (the.querySelector(".ten-sp-sale") || {}).textContent || "";
        var hang = (the.querySelector(".ten-hang-sale") || {}).textContent || "";
        var anh = the.querySelector(".anh-the-sp-sale img");
        var gia = giaTri(the, "data-price");
        ten = ten.trim();
        hang = hang.trim();
        if (!ten || !gia) {
            return false;
        }
        window.Stamv.cart.add(
            {
                key: ("flash|" + hang + "|" + ten).toLowerCase(),
                name: ten,
                brand: hang + " • Flash Sale",
                image: anh ? window.Stamv.rootRelative(anh.getAttribute("src")) : "",
                price: gia,
                unitPrice: gia
            },
            KICH_THUOC_MAC_DINH,
            1
        );
        if (window.Stamv.toast) {
            window.Stamv.toast("Đã thêm “" + ten + "” (Flash Sale) vào giỏ hàng.");
        }
        var hh = document.querySelector(".header-actions .cart-count");
        if (hh) {
            hh.classList.remove("nay-len");
            void hh.offsetWidth; // chạy lại hiệu ứng nảy
            hh.classList.add("nay-len");
        }
        return true;
    }

    luoi.addEventListener("click", function (suKien) {
        var nut = suKien.target.closest("[data-add], [data-buy]");
        if (!nut) {
            return;
        }
        var the = nut.closest(".the-sp-sale");
        if (the && themVaoGio(the) && nut.hasAttribute("data-buy") && window.Stamv.openCart) {
            window.Stamv.openCart();
        }
    });

    // -------------------------------------------------
    // Bấm ảnh / tên sản phẩm để mở trang chi tiết (giống trang Sản phẩm)
    // -------------------------------------------------
    function moChiTiet(the) {
        var ten = ((the.querySelector(".ten-sp-sale") || {}).textContent || "").trim();
        if (!ten) {
            return;
        }
        var hang = ((the.querySelector(".ten-hang-sale") || {}).textContent || "").trim();
        var anh = the.querySelector(".anh-the-sp-sale img");
        var giaCu = ((the.querySelector(".gia-cu") || {}).textContent || "").replace(/\D/g, "");
        var tham = new URLSearchParams({
            ten: ten,
            thuongHieu: hang,
            hinhAnh: anh ? window.Stamv.rootRelative(anh.getAttribute("src")) : "",
            gia: String(giaTri(the, "data-price")),
            giaCu: giaCu
        });
        window.location.href = "product-detail.html?" + tham.toString();
    }

    Array.prototype.forEach.call(cacThe, function (the) {
        var tenEl = the.querySelector(".ten-sp-sale");
        var anhEl = the.querySelector(".anh-the-sp-sale");
        [tenEl, anhEl].forEach(function (el) {
            if (el) {
                el.style.cursor = "pointer";
            }
        });
        if (tenEl) {
            tenEl.setAttribute("tabindex", "0");
            tenEl.setAttribute("role", "link");
            tenEl.addEventListener("keydown", function (suKien) {
                if (suKien.key === "Enter") {
                    moChiTiet(the);
                }
            });
        }
        [tenEl, anhEl].forEach(function (el) {
            if (el) {
                el.addEventListener("click", function () { moChiTiet(the); });
            }
        });
    });

    capNhatDongHo();
    setInterval(capNhatDongHo, 1000);
    veLai();
})();
