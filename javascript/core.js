/**
 * core.js - Tiện ích dùng chung: định dạng tiền, tải dữ liệu JSON (AJAX),
 * giỏ hàng (localStorage), thông báo toast và đọc dữ liệu từ thẻ sản phẩm.
 * Phụ thuộc: jQuery (nạp trước file này).
 */
(function (window, $) {
  "use strict";

  var Stamv = (window.Stamv = window.Stamv || {});

  /** Tiền tố đường dẫn: "" ở trang gốc, "../" ở thư mục pages/. */
  Stamv.root = document.body.getAttribute("data-root") || "";

  /** Hệ số giá theo dung tích (giá niêm yết trong JSON là của chai 100ml). */
  Stamv.SIZE_FACTOR = { 50: 0.6, 100: 1 };
  Stamv.DEFAULT_SIZE = 100;
  Stamv.GENDER_LABEL = { nam: "Nước hoa nam", nu: "Nước hoa nữ", unisex: "Nước hoa unisex" };

  /* ---------- Định dạng & chuỗi ---------- */

  /** 3400000 -> "3.400.000đ" (suffix mặc định "đ", trang chủ dùng " VNĐ"). */
  Stamv.formatVND = function (value, suffix) {
    var n = Math.round(Number(value) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (suffix == null ? "đ" : suffix);
  };

  /** Lấy số nguyên từ chuỗi giá: "3.400.000 VNĐ" -> 3400000. */
  Stamv.parsePrice = function (text) {
    return parseInt(String(text || "").replace(/\D/g, ""), 10) || 0;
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

  /** Bỏ các "../" ở đầu để lưu đường dẫn ảnh tính từ thư mục gốc website. */
  Stamv.rootRelative = function (path) {
    return String(path || "").replace(/^(\.\.\/|\.\/)+/, "");
  };

  /* ---------- Dữ liệu (AJAX, có cache) ---------- */

  var requests = {};

  function loadJson(name) {
    if (!requests[name]) {
      requests[name] = $.ajax({
        url: Stamv.root + "assets/data/" + name + ".json",
        dataType: "json",
        cache: true,
      }).then(function (data) {
        return data && typeof data === "object" ? data : $.Deferred().reject("invalid").promise();
      });
      // Nếu lỗi, cho phép thử lại ở lần gọi sau.
      requests[name].fail(function () {
        requests[name] = null;
      });
    }
    return requests[name];
  }

  /** Danh mục sản phẩm (mảng). Mỗi sản phẩm có thêm `discount` (% giảm). */
  Stamv.loadProducts = function () {
    return loadJson("products").then(function (data) {
      if (!$.isArray(data)) {
        return $.Deferred().reject("invalid").promise();
      }
      return $.map(data, function (p) {
        p.discount = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
        return p;
      });
    });
  };

  /** Dữ liệu các khối sản phẩm trên trang chủ: { "sp-noi-bat": [...], ... }. */
  Stamv.loadHome = function () {
    return loadJson("home");
  };

  Stamv.findProduct = function (products, id) {
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === id) {
        return products[i];
      }
    }
    return null;
  };

  /* ---------- Trạng thái tải / rỗng / lỗi ---------- */

  Stamv.stateBox = function (type, message) {
    var $box = $("<div>", { class: "state-box", role: type === "error" ? "alert" : "status" });
    if (type === "loading") {
      $box.append($("<div>", { class: "spinner-border text-danger", "aria-hidden": "true" }));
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

  /* ---------- Thẻ sản phẩm: dữ liệu <-> DOM ---------- */

  /**
   * Gắn dữ liệu gốc vào thẻ .san-pham để thêm giỏ hàng / đổi dung tích.
   * Dùng cho cả thẻ viết sẵn trong HTML (trang chủ) lẫn thẻ tạo bằng JS.
   */
  Stamv.initCard = function ($card) {
    if ($card.attr("data-base")) {
      return;
    }
    var priceText = $card.find(".sale-price, .gia-san-pham").first().text();
    var oldText = $card.find(".old-price").first().text();
    var tab = $card.closest(".danh-sach-san-pham[id^='san-pham-']").attr("id") || "";
    var tabBrands = { gucci: "GUCCI", chanel: "CHANEL", dior: "DIOR", tomford: "TOM FORD", ysl: "YSL" };
    $card.attr({
      "data-base": Stamv.parsePrice(priceText),
      "data-old": Stamv.parsePrice(oldText),
      "data-suffix": /VN/i.test(priceText) ? " VNĐ" : /đ/.test(priceText) ? "đ" : " đ",
      "data-brand": $.trim($card.find(".ten-thuong-hieu, .thuong-hieu").first().text()) || tabBrands[tab.replace("san-pham-", "")] || "",
    });
  };

  /** Đọc thông tin sản phẩm từ thẻ để đưa vào giỏ hàng hoặc mở trang chi tiết. */
  Stamv.cardInfo = function ($card) {
    Stamv.initCard($card);
    var name = $.trim($card.find(".ten-san-pham, h3").first().text()).replace(/\s+/g, " ");
    var imgSrc = $card.find(".anh-san-pham img").first().attr("src") || "";
    var sizeText = $card.find(".select-dung-tich").val() || "100ml";
    return {
      id: $card.attr("data-id") || "",
      key: $card.attr("data-id") || name.toLowerCase(),
      name: name,
      brand: $card.attr("data-brand") || "",
      image: Stamv.rootRelative(imgSrc),
      price: parseInt($card.attr("data-base"), 10) || 0,
      oldPrice: parseInt($card.attr("data-old"), 10) || 0,
      size: parseInt(sizeText, 10) || Stamv.DEFAULT_SIZE,
    };
  };

  /** Địa chỉ trang chi tiết cho một thẻ sản phẩm. */
  Stamv.detailUrl = function (info) {
    var base = Stamv.root + "pages/product-detail.html?";
    if (info.id) {
      return base + "id=" + encodeURIComponent(info.id);
    }
    return (
      base +
      new URLSearchParams({
        ten: info.name,
        thuongHieu: info.brand,
        hinhAnh: info.image,
        gia: String(info.price),
        giaCu: String(info.oldPrice || ""),
      }).toString()
    );
  };

  /* ---------- Giỏ hàng (localStorage) ---------- */

  var CART_KEY = "stamv_cart_v2";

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

    /** @param {{key,name,brand,image,price}} item  price là giá chai 100ml */
    add: function (item, size, qty) {
      var items = readCart();
      size = Number(size) || Stamv.DEFAULT_SIZE;
      qty = Math.max(1, Math.min(20, parseInt(qty, 10) || 1));
      var found = false;
      $.each(items, function (_, line) {
        if (line.key === item.key && line.size === size) {
          line.qty = Math.min(20, line.qty + qty);
          found = true;
        }
      });
      if (!found) {
        items.push({
          key: String(item.key),
          name: String(item.name),
          brand: String(item.brand || ""),
          image: String(item.image || ""),
          price: Number(item.price) || 0,
          // Sản phẩm có giá cố định theo dung tích (ví dụ Custom) mang theo unitPrice;
          // sản phẩm thường không có trường này và tính theo hệ số dung tích.
          unitPrice: item.unitPrice != null ? Number(item.unitPrice) : undefined,
          size: size,
          qty: qty,
        });
      }
      writeCart(items);
    },

    setQty: function (key, size, qty) {
      var items = $.grep(readCart(), function (line) {
        return !(line.key === key && line.size === size && qty < 1);
      });
      $.each(items, function (_, line) {
        if (line.key === key && line.size === size) {
          line.qty = Math.min(20, qty);
        }
      });
      writeCart(items);
    },

    remove: function (key, size) {
      writeCart(
        $.grep(readCart(), function (line) {
          return !(line.key === key && line.size === size);
        })
      );
    },

    clear: function () {
      writeCart([]);
    },

    count: function () {
      var total = 0;
      $.each(readCart(), function (_, line) {
        total += line.qty;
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
