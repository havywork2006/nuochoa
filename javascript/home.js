/**
 * home.js - Trang chủ: tải các khối sản phẩm (nổi bật, mới, flash sale,
 * nước hoa nữ, nước hoa nam) từ assets/data/home.json bằng AJAX và dựng
 * thẻ sản phẩm có cùng cấu trúc HTML như bản gốc.
 * Có đủ trạng thái: đang tải, thành công, rỗng, lỗi (kèm nút thử lại).
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var SUFFIX = " VNĐ";

  function buildCard(p) {
    var $card = $("<article>", { class: "san-pham" });
    $card.attr({
      "data-base": p.price,
      "data-old": p.oldPrice || 0,
      "data-suffix": SUFFIX,
      "data-brand": p.brand || "",
    });

    $card.append(
      $("<div>", { class: "anh-san-pham" }).append(
        $("<img>", { src: Stamv.root + p.image, alt: p.name, loading: "lazy", width: 300, height: 300 })
      ),
      $("<span>", { class: "sale" }).text("-10% ").append($("<i>", { class: "fa-solid fa-tag", "aria-hidden": "true" }))
    );

    var $info = $("<div>", { class: "thong-tin-san-pham" });
    $info.append($("<p>", { class: "thuong-hieu" }).text(p.brand), $("<h3>").text(p.name));

    var $select = $("<select>", { class: "select-dung-tich", "aria-label": "Chọn dung tích" }).append(
      $("<option>", { value: "50ml" }).text("50ml"),
      $("<option>", { value: "100ml", selected: true }).text("100ml")
    );
    $info.append(
      $("<div>", { class: "chon-dung-tich" }).append($("<label>").text("Chọn dung tích:"), $select)
    );

    var $price = $("<div>", { class: "khu-vuc-gia" });
    if (p.oldPrice > p.price) {
      $price.append($("<p>", { class: "old-price" }).text(Stamv.formatVND(p.oldPrice, SUFFIX)));
    }
    $price.append($("<p>", { class: "sale-price" }).text(Stamv.formatVND(p.price, SUFFIX)));
    $info.append($price);

    $info.append(
      $("<div>", { class: "nhom-nut" }).append(
        $("<button>", { type: "button", class: "nut-gio-hang" }).append(
          $("<i>", { class: "fa-solid fa-basket-shopping", "aria-hidden": "true" }),
          document.createTextNode(" Thêm vào giỏ hàng")
        ),
        $("<button>", { type: "button", class: "nut-mua" }).text("Mua ngay")
      )
    );
    $card.append($info);
    return $card;
  }

  function showError($containers) {
    $containers.each(function () {
      var $box = $(this).empty();
      var $state = Stamv.stateBox("error", "Không tải được dữ liệu sản phẩm. Vui lòng thử lại.");
      $state.append(
        $("<button>", { type: "button", class: "btn btn-outline-danger btn-sm js-retry" }).text("Thử lại")
      );
      $box.append($state);
    });
  }

  function load() {
    var $containers = $("[data-home]");
    if (!$containers.length) {
      return;
    }
    $containers.each(function () {
      $(this).empty().append(Stamv.stateBox("loading", "Đang tải sản phẩm..."));
    });

    Stamv.loadHome()
      .done(function (data) {
        $containers.each(function () {
          var $box = $(this).empty();
          var list = data[$box.attr("data-home")] || [];
          if (!list.length) {
            $box.append(Stamv.stateBox("empty", "Chưa có sản phẩm trong mục này."));
            return;
          }
          $.each(list, function (_, p) {
            $box.append(buildCard(p));
          });
          Stamv.decorateCards($box);
        });
      })
      .fail(function () {
        showError($containers);
      });
  }

  $(document).on("click", ".js-retry", load);
  $(load);
})(window, jQuery);
