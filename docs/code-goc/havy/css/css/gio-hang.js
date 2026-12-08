// =====================================================
// gio-hang.js - Giỏ hàng + mở trang chi tiết từ thẻ sản phẩm (dùng chung mọi trang)
// Không cần thư viện. Giỏ hàng lưu trong localStorage của trình duyệt (mô phỏng).
//  1. Bấm ảnh / tên sản phẩm ở TRANG CHỦ -> mở chitietsanpham.html (giống trang Sản phẩm)
//  2. Nút "Thêm vào giỏ hàng" / "Thêm giỏ" / "Mua ngay" ở thẻ sản phẩm và trang chi tiết
//  3. Biểu tượng giỏ hàng ở header: số lượng + cửa sổ giỏ hàng
//  4. Cung cấp window.Stamv.cart.add(...) để trang Custom (cs.js) thêm sản phẩm vào giỏ
// =====================================================
(function () {
    "use strict";

    var KHOA_LUU = "stamv_gio_hang_nuochoa";
    var MAC_DINH_KICH_THUOC = 100;

    window.Stamv = window.Stamv || {};

    // -------------------------------------------------
    // Tiện ích
    // -------------------------------------------------
    function laySo(chu) {
        return parseInt(String(chu || "").replace(/\D/g, ""), 10) || 0;
    }

    function dinhDangGia(so) {
        return String(Math.round(so)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
    }

    // Ảnh lưu từ website (assets/images/...) hiển thị được ở thư mục gốc (images/...)
    function duongDanAnh(anh) {
        return String(anh || "images/logo.jpg").replace(/^assets\/images\//, "images/");
    }

    function taoPhanTu(ten, thuocTinh, noiDung) {
        var el = document.createElement(ten);
        Object.keys(thuocTinh || {}).forEach(function (k) {
            el.setAttribute(k, thuocTinh[k]);
        });
        if (noiDung != null) {
            el.textContent = noiDung;
        }
        return el;
    }

    // -------------------------------------------------
    // Dữ liệu giỏ hàng
    // -------------------------------------------------
    function docGio() {
        try {
            var ds = JSON.parse(window.localStorage.getItem(KHOA_LUU) || "[]");
            return Array.isArray(ds) ? ds : [];
        } catch (loi) {
            return []; // localStorage bị chặn hoặc dữ liệu hỏng
        }
    }

    function ghiGio(ds) {
        try {
            window.localStorage.setItem(KHOA_LUU, JSON.stringify(ds));
        } catch (loi) {
            /* chỉ mất giỏ hàng khi tải lại trang */
        }
        capNhatHuyHieu();
        veLaiGio();
    }

    function tongSoLuong() {
        return docGio().reduce(function (tong, dong) {
            return tong + dong.qty;
        }, 0);
    }

    // item: { key, name, brand, image, price, unitPrice? } ; price là giá hiển thị của sản phẩm
    window.Stamv.cart = {
        add: function (item, size, qty) {
            var ds = docGio();
            size = Number(size) || MAC_DINH_KICH_THUOC;
            qty = Math.max(1, Math.min(20, parseInt(qty, 10) || 1));
            var tim = ds.filter(function (d) {
                return d.key === String(item.key) && d.size === size;
            })[0];
            if (tim) {
                tim.qty = Math.min(20, tim.qty + qty);
            } else {
                ds.push({
                    key: String(item.key),
                    name: String(item.name),
                    brand: String(item.brand || ""),
                    image: String(item.image || ""),
                    price: Number(item.unitPrice != null ? item.unitPrice : item.price) || 0,
                    size: size,
                    qty: qty
                });
            }
            ghiGio(ds);
        },
        count: tongSoLuong
    };

    // Cho các trang khác (ví dụ Flash Sale) dùng chung thông báo và cửa sổ giỏ hàng
    window.Stamv.thongBao = function (noiDung) { thongBao(noiDung); };
    window.Stamv.moGio = function () { moGio(); };

    // -------------------------------------------------
    // Thông báo nhỏ (toast)
    // -------------------------------------------------
    var hen;
    function thongBao(noiDung) {
        var el = document.getElementById("gio-hang-toast");
        if (!el) {
            el = taoPhanTu("div", { id: "gio-hang-toast", role: "status", "aria-live": "polite" });
            document.body.appendChild(el);
        }
        el.textContent = noiDung;
        el.classList.add("hien");
        clearTimeout(hen);
        hen = setTimeout(function () {
            el.classList.remove("hien");
        }, 2800);
    }

    // -------------------------------------------------
    // Huy hiệu số lượng trên biểu tượng giỏ hàng ở header
    // -------------------------------------------------
    function cacNutGioHang() {
        var ds = [];
        document.querySelectorAll(".header-actions a").forEach(function (a) {
            if (a.querySelector(".fa-bag-shopping")) {
                ds.push(a);
            }
        });
        return ds;
    }

    function capNhatHuyHieu() {
        var so = tongSoLuong();
        cacNutGioHang().forEach(function (a) {
            var hh = a.querySelector(".cart-count");
            if (!hh) {
                hh = taoPhanTu("span", { class: "cart-count" }, "0"); // trang chưa có sẵn huy hiệu
                a.appendChild(hh);
            }
            hh.textContent = so;
        });
    }

    // -------------------------------------------------
    // Cửa sổ giỏ hàng
    // -------------------------------------------------
    var khungGio;

    function dungKhungGio() {
        if (khungGio) {
            return;
        }
        khungGio = taoPhanTu("div", { id: "gio-hang-khung", class: "gio-hang-khung", hidden: "" });
        var nen = taoPhanTu("div", { class: "gio-hang-nen" });
        var hop = taoPhanTu("div", { class: "gio-hang-hop", role: "dialog", "aria-modal": "true", "aria-labelledby": "gio-hang-tieu-de" });

        var dau = taoPhanTu("div", { class: "gio-hang-dau" });
        dau.appendChild(taoPhanTu("h2", { id: "gio-hang-tieu-de" }, "Giỏ hàng của bạn"));
        var nutDong = taoPhanTu("button", { type: "button", class: "gio-hang-dong", "aria-label": "Đóng" }, "×");
        dau.appendChild(nutDong);

        var than = taoPhanTu("div", { id: "gio-hang-than", class: "gio-hang-than" });

        var chan = taoPhanTu("div", { class: "gio-hang-chan" });
        var tong = taoPhanTu("p", { class: "gio-hang-tong" }, "Tạm tính: ");
        tong.appendChild(taoPhanTu("strong", { id: "gio-hang-tong-tien" }, "0đ"));
        var hanhDong = taoPhanTu("div", { class: "gio-hang-hanh-dong" });
        var nutXoa = taoPhanTu("button", { type: "button", class: "gio-hang-nut-phu", id: "gio-hang-xoa" }, "Xóa giỏ");
        var nutThanhToan = taoPhanTu("button", { type: "button", class: "gio-hang-nut-chinh", id: "gio-hang-thanh-toan" }, "Thanh toán");
        hanhDong.appendChild(nutXoa);
        hanhDong.appendChild(nutThanhToan);
        chan.appendChild(tong);
        chan.appendChild(hanhDong);

        hop.appendChild(dau);
        hop.appendChild(than);
        hop.appendChild(chan);
        khungGio.appendChild(nen);
        khungGio.appendChild(hop);
        document.body.appendChild(khungGio);

        nen.addEventListener("click", dongGio);
        nutDong.addEventListener("click", dongGio);
        nutXoa.addEventListener("click", function () {
            ghiGio([]);
        });
        nutThanhToan.addEventListener("click", function () {
            if (!tongSoLuong()) {
                thongBao("Giỏ hàng đang trống.");
                return;
            }
            window.location.href = "thanhtoan.html";
        });
        document.addEventListener("keydown", function (suKien) {
            if (suKien.key === "Escape" && !khungGio.hidden) {
                dongGio();
            }
        });

        than.addEventListener("click", function (suKien) {
            var nut = suKien.target.closest("[data-hanh-dong]");
            if (!nut) {
                return;
            }
            var dong = nut.closest(".gio-hang-dong-sp");
            var khoa = dong.getAttribute("data-khoa");
            var kichThuoc = Number(dong.getAttribute("data-kich-thuoc"));
            var ds = docGio();
            var muc = ds.filter(function (d) { return d.key === khoa && d.size === kichThuoc; })[0];
            if (!muc) {
                return;
            }
            var hanhDongNut = nut.getAttribute("data-hanh-dong");
            if (hanhDongNut === "tang") {
                muc.qty = Math.min(20, muc.qty + 1);
            } else if (hanhDongNut === "giam") {
                muc.qty -= 1;
            } else {
                muc.qty = 0;
            }
            ghiGio(ds.filter(function (d) { return d.qty > 0; }));
        });
    }

    function veLaiGio() {
        if (!khungGio) {
            return;
        }
        var than = document.getElementById("gio-hang-than");
        var ds = docGio();
        than.textContent = "";
        var tong = 0;

        if (!ds.length) {
            than.appendChild(taoPhanTu("p", { class: "gio-hang-trong" }, "Giỏ hàng đang trống. Hãy chọn một mùi hương bạn thích."));
        }

        ds.forEach(function (d) {
            tong += d.price * d.qty;
            var dong = taoPhanTu("div", { class: "gio-hang-dong-sp", "data-khoa": d.key, "data-kich-thuoc": d.size });
            dong.appendChild(taoPhanTu("img", { src: duongDanAnh(d.image), alt: "", width: "64", height: "64" }));

            var thongTin = taoPhanTu("div", { class: "gio-hang-thong-tin" });
            thongTin.appendChild(taoPhanTu("strong", {}, d.name));
            thongTin.appendChild(taoPhanTu("small", {}, (d.brand ? d.brand + " • " : "") + d.size + "ml"));
            thongTin.appendChild(taoPhanTu("span", { class: "gio-hang-gia" }, dinhDangGia(d.price)));
            dong.appendChild(thongTin);

            var soLuong = taoPhanTu("div", { class: "gio-hang-so-luong" });
            soLuong.appendChild(taoPhanTu("button", { type: "button", "data-hanh-dong": "giam", "aria-label": "Giảm số lượng" }, "−"));
            soLuong.appendChild(taoPhanTu("span", { "aria-live": "polite" }, String(d.qty)));
            soLuong.appendChild(taoPhanTu("button", { type: "button", "data-hanh-dong": "tang", "aria-label": "Tăng số lượng" }, "+"));
            dong.appendChild(soLuong);

            dong.appendChild(taoPhanTu("button", { type: "button", class: "gio-hang-bo", "data-hanh-dong": "bo", "aria-label": "Xóa " + d.name }, "🗑"));
            than.appendChild(dong);
        });

        document.getElementById("gio-hang-tong-tien").textContent = dinhDangGia(tong);
    }

    function moGio() {
        dungKhungGio();
        veLaiGio();
        khungGio.hidden = false;
        document.body.classList.add("gio-hang-dang-mo");
        var nutDong = khungGio.querySelector(".gio-hang-dong");
        if (nutDong) {
            nutDong.focus();
        }
    }

    function dongGio() {
        if (khungGio) {
            khungGio.hidden = true;
        }
        document.body.classList.remove("gio-hang-dang-mo");
    }

    // -------------------------------------------------
    // Đọc dữ liệu từ thẻ sản phẩm (.san-pham) hoặc trang chi tiết
    // -------------------------------------------------
    var THUONG_HIEU_TAB = { gucci: "GUCCI", chanel: "CHANEL", dior: "DIOR", tomford: "TOM FORD", ysl: "YSL" };

    function thongTinThe(the) {
        var ten = (the.querySelector(".ten-san-pham, h3") || {}).textContent || "";
        ten = ten.replace(/\s+/g, " ").trim();
        var nhan = the.querySelector(".ten-thuong-hieu, .thuong-hieu");
        var thuongHieu = nhan ? nhan.textContent.trim() : "";
        if (!thuongHieu) {
            var tab = the.closest('.danh-sach-san-pham[id^="san-pham-"]');
            if (tab) {
                thuongHieu = THUONG_HIEU_TAB[tab.id.replace("san-pham-", "")] || "";
            }
        }
        var anh = the.querySelector(".anh-san-pham img");
        var giaEl = the.querySelector(".sale-price, .gia-san-pham");
        var giaCuEl = the.querySelector(".old-price");
        var chon = the.querySelector(".select-dung-tich");
        return {
            ten: ten,
            thuongHieu: thuongHieu,
            anh: anh ? anh.getAttribute("src") : "",
            giaChu: giaEl ? giaEl.textContent.trim() : "",
            giaCuChu: giaCuEl ? giaCuEl.textContent.trim() : "",
            gia: giaEl ? laySo(giaEl.textContent) : 0,
            kichThuoc: chon ? parseInt(chon.value, 10) || MAC_DINH_KICH_THUOC : MAC_DINH_KICH_THUOC
        };
    }

    function themTuThe(the) {
        var tt = thongTinThe(the);
        if (!tt.ten || !tt.gia) {
            thongBao("Sản phẩm này chưa có giá nên chưa thêm vào giỏ được.");
            return false;
        }
        window.Stamv.cart.add(
            { key: (tt.thuongHieu + "|" + tt.ten).toLowerCase(), name: tt.ten, brand: tt.thuongHieu, image: tt.anh, price: tt.gia },
            tt.kichThuoc,
            1
        );
        thongBao("Đã thêm “" + tt.ten + "” (" + tt.kichThuoc + "ml) vào giỏ hàng.");
        return true;
    }

    function themTuTrangChiTiet() {
        var ten = document.getElementById("product-name");
        var gia = document.getElementById("product-price");
        if (!ten || !gia) {
            return false;
        }
        var anh = document.getElementById("product-image");
        var hang = document.getElementById("product-brand");
        var chon = document.getElementById("detail-size");
        var soLuong = document.getElementById("quantity");
        var sl = Math.max(1, Math.min(20, parseInt(soLuong && soLuong.value, 10) || 1));
        var kichThuoc = chon ? parseInt(chon.value, 10) || MAC_DINH_KICH_THUOC : MAC_DINH_KICH_THUOC;
        var giaSo = laySo(gia.textContent);
        if (!giaSo) {
            thongBao("Chưa có thông tin giá nên chưa thêm vào giỏ được.");
            return false;
        }
        window.Stamv.cart.add(
            {
                key: ((hang ? hang.textContent.trim() : "") + "|" + ten.textContent.trim()).toLowerCase(),
                name: ten.textContent.trim(),
                brand: hang ? hang.textContent.trim() : "",
                image: anh ? anh.getAttribute("src") : "",
                price: giaSo
            },
            kichThuoc,
            sl
        );
        thongBao("Đã thêm " + sl + " × " + ten.textContent.trim() + " (" + kichThuoc + "ml) vào giỏ hàng.");
        return true;
    }

    // -------------------------------------------------
    // Mở trang chi tiết từ thẻ sản phẩm ở TRANG CHỦ (cùng cách với trang Sản phẩm)
    // -------------------------------------------------
    function laTrangChu() {
        var tep = window.location.pathname.split("/").pop();
        return tep === "" || tep === "index.html";
    }

    function moChiTiet(the) {
        var tt = thongTinThe(the);
        if (!tt.ten) {
            return;
        }
        var tham = new URLSearchParams({
            ten: tt.ten,
            thuongHieu: tt.thuongHieu,
            hinhAnh: tt.anh,
            gia: tt.giaChu,
            giaCu: tt.giaCuChu
        });
        window.location.href = "chitietsanpham.html?" + tham.toString();
    }

    // -------------------------------------------------
    // Gắn sự kiện
    // -------------------------------------------------
    document.addEventListener("DOMContentLoaded", function () {
        capNhatHuyHieu();

        // Biểu tượng giỏ hàng ở header
        cacNutGioHang().forEach(function (a) {
            a.setAttribute("role", "button");
            a.setAttribute("aria-label", "Mở giỏ hàng");
            a.addEventListener("click", function (suKien) {
                suKien.preventDefault();
                moGio();
            });
        });

        // Nút ở thẻ sản phẩm (ủy quyền sự kiện)
        document.addEventListener("click", function (suKien) {
            var nutThem = suKien.target.closest(".nut-them-vao-gio-hang, .nut-gio-hang");
            var nutMua = suKien.target.closest(".nut-mua-ngay, .nut-mua");
            if (nutThem || nutMua) {
                var the = (nutThem || nutMua).closest(".san-pham");
                if (the && themTuThe(the) && nutMua) {
                    moGio();
                }
                return;
            }

            // Trang chi tiết
            if (suKien.target.closest(".add-cart")) {
                themTuTrangChiTiet();
            } else if (suKien.target.closest(".buy-now")) {
                if (themTuTrangChiTiet()) {
                    moGio();
                }
            }
        });

        // Trang chủ: bấm ảnh / tên sản phẩm để xem chi tiết
        if (laTrangChu()) {
            document.querySelectorAll(".san-pham .anh-san-pham img, .san-pham .ten-san-pham, .san-pham h3").forEach(function (el) {
                el.style.cursor = "pointer";
                if (el.matches(".ten-san-pham, h3")) {
                    el.setAttribute("tabindex", "0");
                    el.setAttribute("role", "link");
                    el.addEventListener("keydown", function (suKien) {
                        if (suKien.key === "Enter") {
                            moChiTiet(el.closest(".san-pham"));
                        }
                    });
                }
                el.addEventListener("click", function () {
                    moChiTiet(el.closest(".san-pham"));
                });
            });
        }
    });
})();
