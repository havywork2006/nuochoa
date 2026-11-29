/* =====================================================
   TIN TỨC
   - Lọc bài viết theo chuyên mục
   - Form đăng ký nhận tin (kiểm tra email phía trình duyệt)
===================================================== */
(function () {
  "use strict";

  var tabs = document.querySelectorAll(".nut-chuyen-muc");
  var cards = document.querySelectorAll("#luoi-bai-viet .the-bai-viet");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var cat = tab.getAttribute("data-cat");

      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("dang-chon", on);
      });

      cards.forEach(function (card) {
        card.hidden = !(cat === "all" || card.getAttribute("data-cat") === cat);
      });
    });
  });

  var form = document.getElementById("form-dang-ky-tin");
  var input = document.getElementById("email-dang-ky");
  var msg = document.getElementById("thong-bao-dang-ky");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    if (!ok) {
      msg.textContent = "Vui lòng nhập email hợp lệ.";
      input.focus();
      return;
    }
    // TODO: gửi input.value tới server/dịch vụ email của bạn tại đây
    msg.textContent = "Cảm ơn bạn! STAMV đã ghi nhận email đăng ký.";
    form.reset();
  });
})();