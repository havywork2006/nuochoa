/**
 * main.js - Hành vi chung của mọi trang (jQuery):
 *  1. Menu: đánh dấu trang hiện tại, thu gọn trên màn hình nhỏ
 *  2. Thẻ sản phẩm: đổi dung tích, thêm giỏ, mua ngay, mở trang chi tiết
 *  3. Giỏ hàng: huy hiệu số lượng + modal Bootstrap
 * Phụ thuộc: jQuery, Bootstrap 4 JS, core.js
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;

  /* 1. Menu ------------------------------------------------------------------ */
  function initMenu() {
    var current = window.location.pathname.split("/").pop() || "index.html";
    $(".main-menu a").each(function () {
      var href = ($(this).attr("href") || "").split("#")[0].split("?")[0].split("/").pop();
      if (href && href === current && !/[?]/.test($(this).attr("href"))) {
        $(this).addClass("active").attr("aria-current", "page");
      }
    });

    // Đóng menu thu gọn sau khi chọn một liên kết
    $("#main-menu a").on("click", function () {
      var $menu = $("#main-menu");
      if ($menu.hasClass("show")) {
        $menu.collapse("hide");
      }
    });

    $(".js-user").on("click", function (event) {
      event.preventDefault();
      Stamv.toast("Chức năng tài khoản chưa có trong bản mô phỏng.");
    });
  }

  /* 2. Thẻ sản phẩm ------------------------------------------------------------ */
  function refreshCardPrice($card) {
    Stamv.initCard($card);
    var size = parseInt($card.find(".select-dung-tich").val(), 10) || Stamv.DEFAULT_SIZE;
    var suffix = $card.attr("data-suffix");
    var base = parseInt($card.attr("data-base"), 10);
    var old = parseInt($card.attr("data-old"), 10);
    $card.find(".sale-price").text(Stamv.formatVND(Stamv.priceForSize(base, size), suffix));
    if (old) {
      $card.find(".old-price").text(Stamv.formatVND(Stamv.priceForSize(old, size), suffix));
    }
  }

  function initCards() {
    // Ủy quyền sự kiện: dùng được cho thẻ tạo bằng JS sau khi tải dữ liệu
    $(document).on("change", ".san-pham .select-dung-tich", function () {
      refreshCardPrice($(this).closest(".san-pham"));
    });

    $(document).on("click", ".nut-them-vao-gio-hang, .nut-gio-hang", function () {
      if (!$(this).closest(".san-pham").length) return; // thẻ khác (ví dụ Flash Sale) tự xử lý
      var info = Stamv.cardInfo($(this).closest(".san-pham"));
      Stamv.cart.add(info, info.size, 1);
      Stamv.toast("Đã thêm “" + info.name + "” (" + info.size + "ml) vào giỏ hàng.");
    });

    $(document).on("click", ".nut-mua-ngay, .nut-mua", function () {
      if (!$(this).closest(".san-pham").length) return;
      var info = Stamv.cardInfo($(this).closest(".san-pham"));
      Stamv.cart.add(info, info.size, 1);
      openCart();
    });

    // Bấm ảnh hoặc tên để mở trang chi tiết (giống bản gốc)
    $(document).on("click", ".san-pham .anh-san-pham img, .san-pham .ten-san-pham, .san-pham h3", function () {
      window.location.href = Stamv.detailUrl(Stamv.cardInfo($(this).closest(".san-pham")));
    });
    $(document).on("keydown", ".san-pham .ten-san-pham, .san-pham h3", function (event) {
      if (event.key === "Enter") {
        $(this).trigger("click");
      }
    });

    $(".san-pham").each(function () {
      Stamv.initCard($(this));
    });

    $(document).on("click", ".view-all-button[data-href]", function () {
      window.location.href = $(this).attr("data-href");
    });
  }

  /** Cho thẻ tạo bằng JS: làm cho tên sản phẩm focus được bằng bàn phím. */
  Stamv.decorateCards = function ($scope) {
    $scope.find(".san-pham .ten-san-pham, .san-pham h3").attr({ tabindex: 0, role: "link" });
  };

  /* 3. Giỏ hàng ---------------------------------------------------------------- */
  function updateBadge() {
    var count = Stamv.cart.count();
    $(".cart-count").text(count).attr("data-count", count);
  }

  function buildCartModal() {
    var html =
      '<div class="modal fade" id="cartModal" tabindex="-1" role="dialog" aria-labelledby="cartModalTitle" aria-hidden="true">' +
      '<div class="modal-dialog modal-dialog-scrollable" role="document"><div class="modal-content">' +
      '<div class="modal-header"><h2 class="modal-title" id="cartModalTitle">Giỏ hàng của bạn</h2>' +
      '<button type="button" class="close" data-dismiss="modal" aria-label="Đóng"><span aria-hidden="true">&times;</span></button></div>' +
      '<div class="modal-body" id="cartBody"></div>' +
      '<div class="modal-footer">' +
      '<p class="cart-total mb-0">Tạm tính: <strong id="cartTotal">0đ</strong></p>' +
      '<div class="cart-actions">' +
      '<a class="btn btn-link" href="' + Stamv.root + 'pages/calculator.html">Tính giá chi tiết</a>' +
      '<button type="button" class="btn btn-outline-danger btn-sm" id="cartClear">Xóa giỏ</button>' +
      '<button type="button" class="btn btn-danger btn-sm" id="cartCheckout">Thanh toán (mô phỏng)</button>' +
      "</div></div></div></div></div>";
    $("body").append(html);
  }

  function renderCartModal() {
    var $body = $("#cartBody").empty();
    var items = Stamv.cart.items();

    if (!items.length) {
      $body.append(Stamv.stateBox("empty", "Giỏ hàng đang trống. Hãy chọn một mùi hương bạn thích."));
      $("#cartTotal").text(Stamv.formatVND(0));
      return;
    }

    var total = 0;
    var $list = $("<div>", { class: "list-group list-group-flush" });
    $.each(items, function (_, line) {
      var unit = line.unitPrice != null ? line.unitPrice : Stamv.priceForSize(line.price, line.size);
      total += unit * line.qty;

      var $row = $("<div>", { class: "list-group-item cart-line" });
      $row.append(
        $("<img>", { src: Stamv.root + (line.image || "assets/images/logo.jpg"), alt: "", width: 64, height: 64 })
      );
      $row.append(
        $("<div>", { class: "cart-line__info" }).append(
          $("<strong>").text(line.name),
          $("<small>").text((line.brand ? line.brand + " • " : "") + line.size + "ml"),
          $("<span>", { class: "cart-line__price" }).text(Stamv.formatVND(unit))
        )
      );
      $row.append(
        $("<div>", { class: "cart-qty" }).append(
          $("<button>", { type: "button", "aria-label": "Giảm số lượng", "data-act": "dec" }).text("−"),
          $("<span>", { "aria-live": "polite" }).text(line.qty),
          $("<button>", { type: "button", "aria-label": "Tăng số lượng", "data-act": "inc" }).text("+")
        )
      );
      $row.append(
        $("<button>", { type: "button", class: "cart-remove", "aria-label": "Xóa " + line.name, "data-act": "del" }).append(
          $("<i>", { class: "fa-solid fa-trash", "aria-hidden": "true" })
        )
      );
      $row.data({ key: line.key, size: line.size, qty: line.qty });
      $list.append($row);
    });
    $body.append($list);
    $("#cartTotal").text(Stamv.formatVND(total));
  }

  function openCart() {
    renderCartModal();
    $("#cartModal").modal("show");
  }
  Stamv.openCart = openCart;

  function initCart() {
    buildCartModal();
    updateBadge();

    $(document).on("cart:changed", function () {
      updateBadge();
      if ($("#cartModal").hasClass("show")) {
        renderCartModal();
      }
    });

    $(document).on("click", ".js-open-cart", function (event) {
      event.preventDefault();
      openCart();
    });

    $("#cartBody").on("click", "[data-act]", function () {
      var $line = $(this).closest(".cart-line");
      var key = $line.data("key");
      var size = $line.data("size");
      var qty = $line.data("qty");
      var act = $(this).data("act");
      if (act === "inc") {
        Stamv.cart.setQty(key, size, qty + 1);
      } else if (act === "dec") {
        Stamv.cart.setQty(key, size, qty - 1);
      } else {
        Stamv.cart.remove(key, size);
      }
    });

    $("#cartClear").on("click", function () {
      Stamv.cart.clear();
    });

    $("#cartCheckout").on("click", function () {
      Stamv.toast("Đây là website mô phỏng học tập, không có thanh toán thật.");
    });
  }

  $(function () {
    initMenu();
    initCards();
    initCart();
  });
})(window, jQuery);
