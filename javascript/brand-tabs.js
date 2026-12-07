/**
 * brand-tabs.js - Khối "Thương hiệu nước hoa" ở trang chủ: bấm tab để đổi
 * video nền và danh sách sản phẩm theo thương hiệu (logic của bản gốc,
 * viết lại bằng jQuery, thêm hỗ trợ bàn phím và prefers-reduced-motion).
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var VIDEOS = {
    gucci: "assets/video/gucci.mp4",
    chanel: "assets/video/chanel.mp4",
    dior: "assets/video/dior.mp4",
    tomford: "assets/video/tomford.mp4",
    ysl: "assets/video/ysl.mp4",
  };

  function init() {
    var $tabs = $(".nut-tab");
    var video = document.getElementById("video-nen-thuong-hieu");
    if (!$tabs.length) {
      return;
    }

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (video && reduceMotion) {
      video.pause();
      video.removeAttribute("autoplay");
    }

    $tabs.attr({ role: "tab", type: "button" });
    $tabs.parent().attr("role", "tablist");

    $tabs.on("click", function () {
      var brand = $(this).attr("data-brand");

      $tabs.removeClass("dang-chon").attr("aria-selected", "false");
      $(this).addClass("dang-chon").attr("aria-selected", "true");

      if (video && VIDEOS[brand]) {
        video.src = Stamv.root + VIDEOS[brand];
        if (!reduceMotion) {
          var played = video.play();
          if (played && played.catch) {
            played.catch(function () {
              /* trình duyệt chặn tự phát: bỏ qua, video vẫn hiển thị khung đầu */
            });
          }
        }
      }

      $(".khu-vuc-san-pham .danh-sach-san-pham").removeClass("dang-chon");
      $("#san-pham-" + brand).addClass("dang-chon");
    });
  }

  $(init);
})(window, jQuery);
