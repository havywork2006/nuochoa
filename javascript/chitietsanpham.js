/**
 * chitietsanpham.js - Trang chi tiết sản phẩm.
 *  - Ưu tiên đọc ?id= (sản phẩm trong products.json, tải bằng AJAX)
 *  - Tương thích bản gốc: ?ten=&thuongHieu=&hinhAnh=&gia=&giaCu= (thẻ ở trang chủ)
 * Có trạng thái đang tải / không tìm thấy / lỗi.
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var product = null;

  function selectedSize() {
    return parseInt($("#detail-size").val(), 10) || Stamv.DEFAULT_SIZE;
  }

  function currentQty() {
    var qty = parseInt($("#quantity").val(), 10);
    return Math.min(Math.max(qty >= 1 ? qty : 1, 1), 20);
  }

  function refreshPrice() {
    var size = selectedSize();
    $("#product-price").text(
      Stamv.formatVND(Stamv.priceForSize(product.price, size)),
    );
    var oldPrice = Stamv.priceForSize(product.oldPrice, size);
    $("#product-old-price").text(
      oldPrice > Stamv.priceForSize(product.price, size)
        ? Stamv.formatVND(oldPrice)
        : "",
    );
  }

  function fromQuery() {
    var name = Stamv.getParam("ten");
    var price = Stamv.parsePrice(Stamv.getParam("gia"));
    if (!name || !price) {
      return null;
    }
    var image = Stamv.rootRelative(Stamv.getParam("hinhAnh") || "");
    return {
      id: "",
      key: name.toLowerCase(),
      name: name.slice(0, 120),
      brand: (Stamv.getParam("thuongHieu") || "").slice(0, 40),
      image: /^images\/[\w.-]+$/.test(image) ? image : "images/logo.jpg", // chỉ nhận ảnh nội bộ
      price: price,
      oldPrice: Stamv.parsePrice(Stamv.getParam("giaCu")),
    };
  }

  function render(p) {
    document.title = p.name + " | STAMV Perfume";
    $("#breadcrumb-name").text(p.name);
    $("#product-brand").text(p.brand);
    $("#product-name").text(p.name);
    $("#product-image").attr({
      src: Stamv.root + p.image,
      alt: (p.brand + " " + p.name).trim(),
    });
    refreshPrice();
    $("#detail-state").empty();
    $("#product-detail").prop("hidden", false);
  }

  function bindEvents() {
    $("#detail-size").on("change", refreshPrice);

    $("#increase").on("click", function () {
      $("#quantity").val(Math.min(20, currentQty() + 1));
    });
    $("#decrease").on("click", function () {
      $("#quantity").val(Math.max(1, currentQty() - 1));
    });
    $("#quantity").on("change", function () {
      $(this).val(currentQty()); // ép về 1–20, tránh NaN
    });

    $(".add-cart").on("click", function () {
      Stamv.cart.add(product, selectedSize(), currentQty());
      Stamv.toast(
        "Đã thêm " +
          currentQty() +
          " × " +
          product.name +
          " (" +
          selectedSize() +
          "ml) vào giỏ hàng.",
      );
    });
    $(".buy-now").on("click", function () {
      Stamv.cart.add(product, selectedSize(), currentQty());
      $(".js-open-cart").first().trigger("click");
    });
  }

  function show(p) {
    product = p;
    $("#detail-size").val("100ml"); // giá niêm yết là giá chai 100ml (bản gốc để mặc định 50ml)
    render(p);
    bindEvents();
  }

  function init() {
    var $state = $("#detail-state");
    if (!$state.length) {
      return;
    }

    var id = Stamv.getParam("id");
    if (!id) {
      var legacy = fromQuery();
      if (legacy) {
        show(legacy);
      } else {
        $state.append(
          Stamv.stateBox(
            "error",
            "Chưa chọn sản phẩm. Hãy quay lại danh mục để chọn một mùi hương.",
          ),
        );
      }
      return;
    }

    $state.append(Stamv.stateBox("loading", "Đang tải thông tin sản phẩm..."));
    Stamv.loadProducts()
      .done(function (products) {
        var found = Stamv.findProduct(products, id);
        if (!found) {
          $state
            .empty()
            .append(
              Stamv.stateBox(
                "error",
                "Không tìm thấy sản phẩm này. Có thể liên kết đã cũ.",
              ),
            );
          return;
        }
        found.key = found.id;
        show(found);
      })
      .fail(function () {
        $state
          .empty()
          .append(
            Stamv.stateBox(
              "error",
              "Không tải được dữ liệu sản phẩm. Vui lòng thử lại sau.",
            ),
          );
      });
  }

  $(init);
})(window, jQuery);
