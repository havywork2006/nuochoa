/**
 * timkiem.js - Thanh tìm kiếm nước hoa trên header (bấm kính lúp), dùng chung mọi trang.
 *  - Gõ tới đâu gợi ý sản phẩm tới đó (tối đa 5, đọc từ assets/data/products.json bằng AJAX)
 *  - Ở trang Sản phẩm: lọc ngay danh sách (dùng ô tìm kiếm sẵn có của trang)
 *  - Ở trang khác: chuyển sang products.html?q=<từ khóa>
 *  - Bấm một gợi ý: mở trang chi tiết sản phẩm đó
 *  - Nút tài khoản: hiện tên người dùng khi đã đăng nhập
 * Không dùng onclick / script nội tuyến (phù hợp CSP của máy chủ).
 */
(function ($) {
  "use strict";

  var Stamv = window.Stamv;
  if (!Stamv) {
    return;
  }

  $(function () {
    var $kinhLup = $(".header-actions .fa-magnifying-glass").first().closest("a");
    var trangSanPham = $("[data-search]").length > 0; // chỉ trang Sản phẩm có ô tìm kiếm tích hợp

    function chuanHoa(text) {
      return Stamv.normalizeText ? Stamv.normalizeText(text) : String(text || "").toLowerCase();
    }

    if ($kinhLup.length) {
      var $backdrop = $('<div class="stamv-search-backdrop"></div>');
      var $panel = $(
        '<div class="stamv-search-panel" role="dialog" aria-label="Tìm kiếm sản phẩm">' +
          '<div class="stamv-search-inner">' +
          '<form class="stamv-search-top" id="stamv-header-search-form">' +
          '<div class="stamv-search-input-wrap">' +
          '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>' +
          '<input type="text" id="stamv-header-search-input" class="stamv-search-input" maxlength="60" autocomplete="off" aria-label="Từ khóa tìm kiếm" placeholder="Nhập tên nước hoa hoặc thương hiệu (Dior, YSL, Chanel, Gucci...)" />' +
          '<button type="button" class="stamv-search-clear" id="stamv-search-clear" aria-label="Xóa từ khóa">&times;</button>' +
          "</div>" +
          '<button type="submit" class="stamv-search-submit">Tìm kiếm</button>' +
          '<button type="button" class="stamv-search-close" id="stamv-search-close" title="Đóng" aria-label="Đóng">&times;</button>' +
          "</form>" +
          '<div class="stamv-search-tags"><span>Gợi ý:</span>' +
          '<button type="button" class="stamv-search-tag" data-kw="Dior">Dior</button>' +
          '<button type="button" class="stamv-search-tag" data-kw="YSL">YSL</button>' +
          '<button type="button" class="stamv-search-tag" data-kw="Chanel">Chanel</button>' +
          '<button type="button" class="stamv-search-tag" data-kw="Gucci">Gucci</button>' +
          '<button type="button" class="stamv-search-tag" data-kw="Tom Ford">Tom Ford</button>' +
          "</div>" +
          '<div class="stamv-search-results" id="stamv-search-results"></div>' +
          "</div></div>"
      );
      $("body").append($backdrop, $panel);

      var $input = $("#stamv-header-search-input");
      var $clear = $("#stamv-search-clear");
      var $results = $("#stamv-search-results");
      var products = null;

      function taiSanPham() {
        if (products) {
          return $.Deferred().resolve(products).promise();
        }
        return Stamv.loadProducts().then(
          function (list) {
            products = list;
            return list;
          },
          function () {
            products = [];
            return products;
          }
        );
      }

      function mo() {
        $panel.addClass("active");
        $backdrop.addClass("active");
        taiSanPham();
        setTimeout(function () {
          $input.trigger("focus");
        }, 150);
      }

      function dong() {
        $panel.removeClass("active");
        $backdrop.removeClass("active");
      }

      function timKiem(tuKhoa) {
        var kw = $.trim(tuKhoa);
        dong();
        if (trangSanPham) {
          $("[data-search]").first().val(kw).trigger("input"); // dùng bộ lọc sẵn có của trang
          var $main = $("#main");
          if ($main.length) {
            $main[0].scrollIntoView({ behavior: "smooth", block: "start" });
          }
        } else {
          window.location.href =
            Stamv.root + "pages/products.html" + (kw ? "?q=" + encodeURIComponent(kw) : "");
        }
      }

      function veGoiY(ds, tuKhoa) {
        $results.empty().show();
        if (!ds.length) {
          $results.append(
            $("<div>", { text: 'Không có sản phẩm nào khớp với "' + tuKhoa + '".' }).css({
              padding: "10px",
              color: "#777",
              "font-size": "13px",
            })
          );
          return;
        }
        $.each(ds.slice(0, 5), function (_, p) {
          var url = Stamv.detailUrl({ id: p.id, name: p.name, brand: p.brand, image: p.image, price: p.price, oldPrice: p.oldPrice });
          var $dong = $("<a>", { class: "stamv-search-item", href: url, style: "text-decoration:none" });
          $dong.append($("<img>", { src: Stamv.root + p.image, alt: p.name }));
          $dong.append(
            $('<div class="stamv-search-item-info"></div>')
              .append($('<div class="stamv-search-item-name"></div>').text(p.name))
              .append($('<div class="stamv-search-item-price"></div>').text(Stamv.formatVND(p.price)))
          );
          $results.append($dong);
        });
      }

      function capNhatGoiY() {
        var goc = $.trim($input.val());
        var kw = chuanHoa(goc);
        $clear.toggle(!!kw);
        if (!kw) {
          $results.hide().empty();
          return;
        }
        taiSanPham().then(function (list) {
          if (chuanHoa($.trim($input.val())) !== kw) {
            return; // người dùng đã gõ tiếp
          }
          veGoiY(
            $.grep(list, function (p) {
              return chuanHoa(p.brand + " " + p.name).indexOf(kw) !== -1;
            }),
            goc
          );
        });
      }

      $kinhLup.attr({ role: "button", "aria-label": "Tìm kiếm sản phẩm" }).on("click", function (event) {
        event.preventDefault();
        mo();
      });
      $("#stamv-search-close").on("click", dong);
      $backdrop.on("click", dong);
      $(document).on("keydown", function (event) {
        if (event.key === "Escape") {
          dong();
        }
      });
      $input.on("input", capNhatGoiY);
      $clear.on("click", function () {
        $input.val("").trigger("focus");
        capNhatGoiY();
      });
      $("#stamv-header-search-form").on("submit", function (event) {
        event.preventDefault();
        timKiem($input.val());
      });
      $panel.on("click", ".stamv-search-tag", function () {
        var kw = $(this).attr("data-kw") || "";
        $input.val(kw);
        timKiem(kw);
      });

      var tuKhoaDiaChi = (Stamv.getParam("q") || "").slice(0, 60);
      if (tuKhoaDiaChi) {
        $input.val(tuKhoaDiaChi);
        $clear.show();
      }
    }

    // ---- Nút tài khoản: hiện tên khi đã đăng nhập ----
    function docNguoiDung() {
      var khoa = ["stamv_phien_dang_nhap", "stamv_current_user"];
      var kho = [window.sessionStorage, window.localStorage];
      for (var i = 0; i < kho.length; i++) {
        for (var j = 0; j < khoa.length; j++) {
          try {
            var tho = kho[i].getItem(khoa[j]);
            if (tho) {
              return JSON.parse(tho);
            }
          } catch (loi) {
            /* bỏ qua */
          }
        }
      }
      return null;
    }

    var nguoiDung = docNguoiDung();
    var $taiKhoan = $('.header-actions a[href$="dangnhap.html"]').first();
    if (nguoiDung && nguoiDung.name && $taiKhoan.length) {
      $taiKhoan.attr({
        title: "Tài khoản: " + nguoiDung.name,
        "aria-label": "Tài khoản: " + nguoiDung.name,
        href: $taiKhoan.attr("href").replace("dangnhap.html", "thongtintaikhoan.html"),
      });
    }
  });
})(jQuery);