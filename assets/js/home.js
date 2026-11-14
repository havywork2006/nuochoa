/**
 * home.js - Trang chủ: tải sản phẩm nổi bật từ products.json (AJAX).
 * Có đủ trạng thái: đang tải, thành công, rỗng, lỗi.
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;

  function loadFeatured() {
    var $grid = $("#featuredGrid");
    if (!$grid.length) {
      return;
    }

    $grid.empty().append(Stamv.stateBox("loading", "Đang tải sản phẩm nổi bật..."));

    Stamv.loadProducts()
      .done(function (products) {
        var featured = $.grep(products, function (p) {
          return p.featured;
        }).slice(0, 8);

        $grid.empty();
        if (!featured.length) {
          $grid.append(Stamv.stateBox("empty", "Chưa có sản phẩm nổi bật."));
          return;
        }
        $.each(featured, function (_, p) {
          $grid.append(Stamv.productCard(p));
        });
      })
      .fail(function () {
        $grid.empty().append(Stamv.stateBox("error", "Không tải được dữ liệu sản phẩm. Vui lòng thử lại sau."));
      });
  }

  $(loadFeatured);
})(window, jQuery);
