/**
 * product-detail.js - Trang chi tiết: đọc ?id= từ URL, tìm sản phẩm trong
 * products.json, hiển thị thông tin, chọn dung tích/số lượng và thêm vào giỏ.
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var product = null;

  function selectedSize() {
    return Number($('input[name="size"]:checked').val()) || 100;
  }

  function currentQty() {
    var qty = parseInt($("#qtyInput").val(), 10);
    if (!(qty >= 1)) {
      qty = 1;
    }
    return Math.min(qty, 20);
  }

  function refreshPrice() {
    var size = selectedSize();
    var scale = Stamv.SIZE_FACTOR[size];
    var price = Stamv.priceForSize(product.price, size);
    var oldPrice = Stamv.priceForSize(product.oldPrice, size);
    $("#detailPrice").text(Stamv.formatVND(price));
    $("#detailOldPrice").text(oldPrice > price ? Stamv.formatVND(oldPrice) : "");
    $("#specVolume").text(size + "ml");
    $("#priceNote").text(scale === 1 ? "Giá niêm yết chai 100ml (mô phỏng)." : "Giá chai " + size + "ml tính theo hệ số mô phỏng.");
  }

  function renderProduct(p) {
    document.title = p.brand + " " + p.name + " | STAMV Perfume";
    $("#breadcrumbName").text(p.name);
    $("#detailBrand").text(p.brand);
    $("#detailTitle").text(p.name);
    $("#detailImage").attr({ src: p.imageUrl, alt: p.brand + " " + p.name });

    $("#detailChips")
      .empty()
      .append($("<span>", { class: "chip" }).text(Stamv.GENDER_LABEL[p.gender] || p.gender))
      .append($("<span>", { class: "chip" }).text(p.concentration));
    if (p.discount > 0) {
      $("#detailChips").append($("<span>", { class: "chip" }).text("Giảm " + p.discount + "%"));
    }

    $("#detailDesc").text(
      p.name +
        " của thương hiệu " +
        p.brand +
        " thuộc dòng " +
        (Stamv.GENDER_LABEL[p.gender] || "") .toLowerCase() +
        ", nồng độ " +
        p.concentration +
        ". Nội dung mô tả, giá và ưu đãi trên trang này là dữ liệu mô phỏng phục vụ học tập."
    );
    $("#specBrand").text(p.brand);
    $("#specConcentration").text(p.concentration);
    $("#specGender").text(Stamv.GENDER_LABEL[p.gender] || p.gender);

    refreshPrice();
    $("#detailContent").prop("hidden", false);
    $("#detailState").empty();
    $("#detailCalcLink").attr("href", Stamv.root + "pages/calculator.html?id=" + encodeURIComponent(p.id));
  }

  function renderRelated(products, p) {
    var related = $.grep(products, function (x) {
      return x.brand === p.brand && x.id !== p.id;
    }).slice(0, 4);

    var $grid = $("#relatedGrid").empty();
    if (!related.length) {
      $("#relatedSection").prop("hidden", true);
      return;
    }
    $.each(related, function (_, x) {
      $grid.append(Stamv.productCard(x));
    });
  }

  function bindEvents() {
    $('input[name="size"]').on("change", refreshPrice);

    $("#qtyInc").on("click", function () {
      $("#qtyInput").val(Math.min(20, currentQty() + 1));
    });
    $("#qtyDec").on("click", function () {
      $("#qtyInput").val(Math.max(1, currentQty() - 1));
    });
    $("#qtyInput").on("change", function () {
      $(this).val(currentQty()); // ép về khoảng 1–20, tránh NaN
    });

    $("#addToCart").on("click", function () {
      Stamv.cart.add(product.id, selectedSize(), currentQty());
      Stamv.toast("Đã thêm " + currentQty() + " × " + product.name + " (" + selectedSize() + "ml) vào giỏ.");
    });

    $("#buyNow").on("click", function () {
      Stamv.cart.add(product.id, selectedSize(), currentQty());
      $(".js-open-cart").first().trigger("click");
    });
  }

  function init() {
    var $state = $("#detailState");
    if (!$state.length) {
      return;
    }

    var id = Stamv.getParam("id");
    if (!id) {
      $state.append(Stamv.stateBox("error", "Chưa chọn sản phẩm. Hãy quay lại danh mục để chọn một mùi hương."));
      return;
    }

    $state.append(Stamv.stateBox("loading", "Đang tải thông tin sản phẩm..."));

    Stamv.loadProducts()
      .done(function (products) {
        product = Stamv.findProduct(products, id);
        if (!product) {
          $state.empty().append(Stamv.stateBox("error", "Không tìm thấy sản phẩm này. Có thể liên kết đã cũ."));
          return;
        }
        renderProduct(product);
        renderRelated(products, product);
        bindEvents();
      })
      .fail(function () {
        $state.empty().append(Stamv.stateBox("error", "Không tải được dữ liệu sản phẩm. Vui lòng thử lại sau."));
      });
  }

  $(init);
})(window, jQuery);
