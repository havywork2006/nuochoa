// =====================================================
// tintuc.js - Trang Tin tức & Cẩm nang
//  1. Lọc bài theo chuyên mục (Tất cả / Cẩm nang / Xu hướng / Review)
//  2. Phân trang (6 bài mỗi trang); ẩn thanh phân trang khi chỉ có một trang
// Không dùng onclick / script nội tuyến (phù hợp CSP của máy chủ).
// =====================================================
(function () {
    "use strict";

    var SO_BAI_MOI_TRANG = 6;
    var luoi = document.getElementById("luoi-bai-viet");
    if (!luoi) {
        return;
    }

    var cacThe = Array.prototype.slice.call(luoi.querySelectorAll(".the-bai-viet"));
    var cacNutMuc = document.querySelectorAll(".nut-chuyen-muc");
    var thanhTrang = document.querySelector(".phan-trang");
    var chuyenMuc = "all";
    var trang = 1;

    function tapBaiKhop() {
        return cacThe.filter(function (the) {
            return chuyenMuc === "all" || the.getAttribute("data-cat") === chuyenMuc;
        });
    }

    function veThanhTrang(soTrang) {
        thanhTrang.textContent = "";
        thanhTrang.hidden = soTrang <= 1;
        if (soTrang <= 1) {
            return;
        }
        for (var i = 1; i <= soTrang; i++) {
            var nut = document.createElement("button");
            nut.type = "button";
            nut.textContent = String(i);
            nut.setAttribute("data-trang", String(i));
            nut.setAttribute("aria-label", "Trang " + i);
            if (i === trang) {
                nut.className = "dang-chon";
                nut.setAttribute("aria-current", "page");
            }
            thanhTrang.appendChild(nut);
        }
        if (trang < soTrang) {
            var tiep = document.createElement("button");
            tiep.type = "button";
            tiep.setAttribute("data-trang", String(trang + 1));
            tiep.setAttribute("aria-label", "Trang sau");
            tiep.innerHTML = '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
            thanhTrang.appendChild(tiep);
        }
    }

    function veLai() {
        var khop = tapBaiKhop();
        var soTrang = Math.max(1, Math.ceil(khop.length / SO_BAI_MOI_TRANG));
        trang = Math.min(trang, soTrang);
        var batDau = (trang - 1) * SO_BAI_MOI_TRANG;
        cacThe.forEach(function (the) {
            var viTri = khop.indexOf(the);
            the.hidden = viTri === -1 || viTri < batDau || viTri >= batDau + SO_BAI_MOI_TRANG;
        });
        if (thanhTrang) {
            veThanhTrang(soTrang);
        }
    }

    Array.prototype.forEach.call(cacNutMuc, function (nut) {
        nut.addEventListener("click", function () {
            Array.prototype.forEach.call(cacNutMuc, function (n) {
                n.classList.remove("dang-chon");
                n.setAttribute("aria-pressed", "false");
            });
            nut.classList.add("dang-chon");
            nut.setAttribute("aria-pressed", "true");
            chuyenMuc = nut.getAttribute("data-cat") || "all";
            trang = 1;
            veLai();
        });
    });

    if (thanhTrang) {
        thanhTrang.addEventListener("click", function (suKien) {
            var nut = suKien.target.closest("button[data-trang]");
            if (!nut) {
                return;
            }
            trang = parseInt(nut.getAttribute("data-trang"), 10) || 1;
            veLai();
            luoi.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    }

    veLai();
})();