/**
 * main.js - Hành vi chung của mọi trang (jQuery):
 *  1. Đánh dấu menu của trang hiện tại
 *  2. Nút "lên đầu trang" + cuộn mượt tới anchor
 *  3. Giỏ hàng: huy hiệu số lượng, modal giỏ hàng, nút "Thêm vào giỏ"
 * Phụ thuộc: jQuery, Bootstrap 4 JS, core.js
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var DEFAULT_SIZE = 100;

  /* 1. Menu trang hiện tại ------------------------------------------------ */
  function markActiveNav() {
    var current = window.location.pathname.split("/").pop() || "index.html";
    $(".site-header .nav-link").each(function () {
      var target = ($(this).attr("href") || "").split("/").pop().split("?")[0];
      var isActive = target === current;
      $(this).toggleClass("active", isActive);
      if (isActive) {
        $(this).attr("aria-current", "page");
      }
    });
  }

  /* 2. Back-to-top + smooth scroll ----------------------------------------- */
  function initScrollHelpers() {
    var $btn = $("<button>", {
      type: "button",
      class: "back-to-top",
      "aria-label": "Lên đầu trang",
    }).append($("<i>", { class: "fa-solid fa-arrow-up", "aria-hidden": "true" }));
    $("body").append($btn);

    $(window).on(
      "scroll",
      Stamv.debounce(function () {
        $btn.toggle($(window).scrollTop() > 400);
      }, 80)
    );

    $btn.on("click", function () {
      $("html, body").animate({ scrollTop: 0 }, 400);
    });

    $('a[href^="#"]').on("click", function (event) {
      var hash = this.hash;
      if (hash.length > 1 && $(hash).length) {
        event.preventDefault();
        $("html, body").animate({ scrollTop: $(hash).offset().top - 80 }, 400);
        $(hash).attr("tabindex", "-1").trigger("focus");
      }
    });
  }

  /* 3. Giỏ hàng -------------------------------------------------------------- */
  function updateBadge() {
    var count = Stamv.cart.count();
    $(".cart-count").text(count).attr("aria-label", count + " sản phẩm trong giỏ");
  }

  function buildCartModal() {
    var html =
      '<div class="modal fade" id="cartModal" tabindex="-1" role="dialog" aria-labelledby="cartModalTitle" aria-hidden="true">' +
      '<div class="modal-dialog modal-dialog-scrollable" role="document"><div class="modal-content">' +
      '<div class="modal-header"><h2 class="modal-title h5" id="cartModalTitle">Giỏ hàng của bạn</h2>' +
      '<button type="button" class="close" data-dismiss="modal" aria-label="Đóng"><span aria-hidden="true">&times;</span></button></div>' +
      '<div class="modal-body" id="cartBody"></div>' +
      '<div class="modal-footer justify-content-between">' +
      '<p class="mb-0">Tạm tính: <strong class="price" id="cartTotal">0đ</strong></p>' +
      "<div>" +
      '<button type="button" class="btn btn-outline-brand btn-sm" id="cartClear">Xóa giỏ</button> ' +
      '<button type="button" class="btn btn-brand btn-sm" id="cartCheckout">Thanh toán (mô phỏng)</button>' +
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

    $body.append(Stamv.stateBox("loading", "Đang tải giỏ hàng..."));
    Stamv.loadProducts()
      .done(function (products) {
        $body.empty();
        var total = 0;

        $.each(items, function (_, item) {
          var p = Stamv.findProduct(products, item.id);
          if (!p) {
            return;
          }
          var unit = Stamv.priceForSize(p.price, item.size);
          total += unit * item.qty;

          var $line = $("<div>", { class: "cart-line" });
          $line.append($("<img>", { src: p.imageUrl, alt: "", width: 64, height: 64 }));
          $line.append(
            $("<div>", { class: "cart-line__info" }).append(
              $("<strong>").text(p.name),
              $("<small>", { class: "text-muted" }).text(p.brand + " • " + item.size + "ml"),
              $("<div>", { class: "price" }).text(Stamv.formatVND(unit))
            )
          );

          var $qty = $("<div>", { class: "qty-control" });
          $qty.append(
            $("<button>", { type: "button", "aria-label": "Giảm số lượng", "data-act": "dec" }).text("−"),
            $("<span>", { class: "px-2", "aria-live": "polite" }).text(item.qty),
            $("<button>", { type: "button", "aria-label": "Tăng số lượng", "data-act": "inc" }).text("+")
          );
          $line.append($qty);
          $line.append(
            $("<button>", { type: "button", class: "icon-btn", "aria-label": "Xóa " + p.name, "data-act": "del" }).append(
              $("<i>", { class: "fa-solid fa-trash", "aria-hidden": "true" })
            )
          );
          $line.data({ id: item.id, size: item.size, qty: item.qty });
          $body.append($line);
        });

        $("#cartTotal").text(Stamv.formatVND(total));
      })
      .fail(function () {
        $body.empty().append(Stamv.stateBox("error", "Không tải được dữ liệu giỏ hàng. Vui lòng thử lại."));
      });
  }

  function initCart() {
    buildCartModal();
    updateBadge();
    $(document).on("cart:changed", function () {
      updateBadge();
      if ($("#cartModal").hasClass("show")) {
        renderCartModal();
      }
    });

    $(document).on("click", ".js-open-cart", function () {
      renderCartModal();
      $("#cartModal").modal("show");
    });

    // Thêm nhanh từ thẻ sản phẩm (ủy quyền sự kiện cho phần tử tạo động)
    $(document).on("click", ".btn-add-cart", function () {
      var id = $(this).data("id");
      Stamv.cart.add(id, DEFAULT_SIZE, 1);
      Stamv.toast("Đã thêm vào giỏ hàng (" + DEFAULT_SIZE + "ml).");
    });

    $("#cartBody").on("click", "[data-act]", function () {
      var $line = $(this).closest(".cart-line");
      var id = $line.data("id");
      var size = $line.data("size");
      var qty = $line.data("qty");
      var act = $(this).data("act");
      if (act === "inc") {
        Stamv.cart.setQty(id, size, qty + 1);
      } else if (act === "dec") {
        Stamv.cart.setQty(id, size, qty - 1);
      } else {
        Stamv.cart.remove(id, size);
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
    markActiveNav();
    initScrollHelpers();
    initCart();
  });
})(window, jQuery);
