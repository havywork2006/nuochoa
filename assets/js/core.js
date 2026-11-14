/**
 * core.js - Tiện ích dùng chung: định dạng tiền, tải dữ liệu JSON (AJAX),
 * giỏ hàng (localStorage) và thông báo toast.
 * Phụ thuộc: jQuery (nạp trước file này).
 */
(function (window, $) {
  "use strict";

  var Stamv = (window.Stamv = window.Stamv || {});

  /** Tiền tố đường dẫn: "" ở trang gốc, "../" ở thư mục pages/. */
  Stamv.root = document.body.getAttribute("data-root") || "";

  /** Hệ số giá theo dung tích (giá niêm yết trong JSON là của chai 100ml). */
  Stamv.SIZE_FACTOR = { 50: 0.6, 100: 1 };

  /* ---------- Định dạng & chuỗi ---------- */

  /** 3400000 -> "3.400.000đ" */
  Stamv.formatVND = function (value) {
    var n = Math.round(Number(value) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
  };

  /** Giá theo dung tích, làm tròn đến nghìn đồng. */
  Stamv.priceForSize = function (basePrice, size) {
    var factor = Stamv.SIZE_FACTOR[size];
    if (!factor || !(basePrice > 0)) {
      return 0;
    }
    return Math.round((basePrice * factor) / 1000) * 1000;
  };

  /** Bỏ dấu + chữ thường để tìm kiếm không phân biệt hoa/thường, dấu. */
  Stamv.normalizeText = function (text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  };

  Stamv.debounce = function (fn, wait) {
    var timer;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait);
    };
  };

  Stamv.getParam = function (name) {
    return new URLSearchParams(window.location.search).get(name);
  };

  Stamv.GENDER_LABEL = { nam: "Nước hoa nam", nu: "Nước hoa nữ", unisex: "Unisex" };

  /* ---------- Dữ liệu sản phẩm (AJAX, có cache) ---------- */

  var productsRequest = null;

  /**
   * Tải products.json một lần duy nhất. Trả về jQuery promise.
   * Mỗi sản phẩm được gắn thêm `imageUrl` (đã ghép tiền tố đường dẫn).
   */
  Stamv.loadProducts = function () {
    if (!productsRequest) {
      productsRequest = $.ajax({
        url: Stamv.root + "assets/data/products.json",
        dataType: "json",
        cache: true,
      }).then(function (data) {
        if (!$.isArray(data)) {
          return $.Deferred().reject("invalid").promise();
        }
        return $.map(data, function (p) {
          p.imageUrl = Stamv.root + p.image;
          p.discount = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
          return p;
        });
      });
      // Nếu lỗi, cho phép thử lại ở lần gọi sau.
      productsRequest.fail(function () {
        productsRequest = null;
      });
    }
    return productsRequest;
  };

  Stamv.findProduct = function (products, id) {
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === id) {
        return products[i];
      }
    }
    return null;
  };

  /* ---------- Giao diện trạng thái (loading / rỗng / lỗi) ---------- */

  Stamv.stateBox = function (type, message) {
    var $box = $("<div>", { class: "state-box", role: type === "error" ? "alert" : "status" });
    if (type === "loading") {
      $box.append($("<div>", { class: "spinner-brand", "aria-hidden": "true" }));
    } else {
      var icon = type === "error" ? "fa-triangle-exclamation" : "fa-magnifying-glass";
      $box.append($("<i>", { class: "fa-solid " + icon, "aria-hidden": "true" }));
      if (type === "error") {
        $box.addClass("state-box--error");
      }
    }
    $box.append($("<p>").text(message));
    return $box;
  };

  /* ---------- Thẻ sản phẩm (dùng ở trang chủ, danh mục, chi tiết) ---------- */

  Stamv.productCard = function (p) {
    var detailUrl = Stamv.root + "pages/product-detail.html?id=" + encodeURIComponent(p.id);
    var $card = $("<article>", { class: "product-card" });

    var $media = $("<a>", { class: "product-card__media", href: detailUrl, "aria-label": "Xem " + p.name });
    $media.append($("<img>", { src: p.imageUrl, alt: p.brand + " " + p.name, loading: "lazy", width: 300, height: 300 }));
    $card.append($media);

    if (p.discount > 0) {
      $card.append($("<span>", { class: "product-card__badge" }).text("-" + p.discount + "%"));
    }

    var $body = $("<div>", { class: "product-card__body" });
    $body.append($("<p>", { class: "product-card__brand" }).text(p.brand));
    $body.append(
      $("<h3>", { class: "product-card__title" }).append($("<a>", { href: detailUrl }).text(p.name))
    );

    var $price = $("<p>", { class: "mb-2" }).append($("<span>", { class: "price" }).text(Stamv.formatVND(p.price)));
    if (p.oldPrice > p.price) {
      $price.append($("<span>", { class: "price-old" }).text(Stamv.formatVND(p.oldPrice)));
    }
    $body.append($price);

    var $actions = $("<div>", { class: "product-card__actions" });
    $actions.append(
      $("<button>", { type: "button", class: "btn btn-outline-brand btn-add-cart", "data-id": p.id }).append(
        $("<i>", { class: "fa-solid fa-bag-shopping mr-2", "aria-hidden": "true" }),
        document.createTextNode("Thêm vào giỏ")
      )
    );
    $body.append($actions);
    $card.append($body);

    return $("<div>", { class: "product-col" }).append($card);
  };

  /* ---------- Giỏ hàng (localStorage) ---------- */

  var CART_KEY = "stamv_cart_v1";

  function readCart() {
    try {
      var raw = window.localStorage.getItem(CART_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return $.isArray(parsed) ? parsed : [];
    } catch (e) {
      return []; // localStorage bị chặn hoặc dữ liệu hỏng
    }
  }

  function writeCart(items) {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (e) {
      /* bỏ qua: giỏ hàng chỉ mất khi tải lại trang */
    }
    $(document).trigger("cart:changed");
  }

  Stamv.cart = {
    items: readCart,

    add: function (id, size, qty) {
      var items = readCart();
      size = Number(size) || 100;
      qty = Math.max(1, Math.min(20, parseInt(qty, 10) || 1));
      var found = false;
      $.each(items, function (_, item) {
        if (item.id === id && item.size === size) {
          item.qty = Math.min(20, item.qty + qty);
          found = true;
        }
      });
      if (!found) {
        items.push({ id: id, size: size, qty: qty });
      }
      writeCart(items);
    },

    setQty: function (id, size, qty) {
      var items = $.grep(readCart(), function (item) {
        return !(item.id === id && item.size === size && qty < 1);
      });
      $.each(items, function (_, item) {
        if (item.id === id && item.size === size) {
          item.qty = Math.min(20, qty);
        }
      });
      writeCart(items);
    },

    remove: function (id, size) {
      writeCart(
        $.grep(readCart(), function (item) {
          return !(item.id === id && item.size === size);
        })
      );
    },

    clear: function () {
      writeCart([]);
    },

    count: function () {
      var total = 0;
      $.each(readCart(), function (_, item) {
        total += item.qty;
      });
      return total;
    },
  };

  /* ---------- Toast ---------- */

  Stamv.toast = function (message) {
    var $wrap = $(".toast-wrap");
    if (!$wrap.length) {
      $wrap = $("<div>", { class: "toast-wrap", role: "status", "aria-live": "polite" }).appendTo("body");
    }
    var $msg = $("<div>", { class: "toast-msg" }).text(message).appendTo($wrap);
    setTimeout(function () {
      $msg.fadeOut(300, function () {
        $msg.remove();
      });
    }, 2600);
  };
})(window, jQuery);
