/**
 * contact.js - Form đăng ký tư vấn: kiểm tra dữ liệu bằng validation.js,
 * đếm ký tự và hiển thị kết quả bằng alert của Bootstrap (không gửi dữ liệu đi đâu).
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var MAX_MESSAGE = 500;

  function init() {
    var $form = $("#contactForm");
    if (!$form.length) {
      return;
    }

    var r = Stamv.validation.rules;
    var schema = {
      fullName: [
        r.required("Vui lòng nhập họ và tên."),
        r.minLength(2, "Họ tên cần ít nhất 2 ký tự."),
        r.maxLength(60, "Họ tên tối đa 60 ký tự."),
      ],
      email: [r.required("Vui lòng nhập email."), r.email("Email chưa đúng định dạng, ví dụ ten@gmail.com.")],
      phone: [r.required("Vui lòng nhập số điện thoại."), r.phoneVN("Số điện thoại Việt Nam gồm 10 số, bắt đầu bằng 03/05/07/08/09.")],
      topic: [r.required("Vui lòng chọn chủ đề cần tư vấn.")],
      message: [
        r.required("Vui lòng nhập nội dung."),
        r.minLength(10, "Nội dung cần ít nhất 10 ký tự."),
        r.maxLength(MAX_MESSAGE, "Nội dung tối đa " + MAX_MESSAGE + " ký tự."),
      ],
      agree: [r.checked("Bạn cần đồng ý để tiếp tục.")],
    };

    Stamv.validation.bindForm($form, schema, function (values) {
      var $result = $("#contactResult").empty();
      $result.append(
        $("<div>", { class: "alert alert-success", role: "alert" }).append(
          $("<strong>").text("Cảm ơn " + values.fullName.trim() + "! "),
          document.createTextNode("Yêu cầu tư vấn mô phỏng đã được ghi nhận. Website học tập này không lưu hoặc gửi dữ liệu của bạn.")
        )
      );
      $form[0].reset();
      $("#messageCount").text("0/" + MAX_MESSAGE);
      $result[0].scrollIntoView({ behavior: "smooth", block: "center" });
    });

    $form.find('[name="message"]').on("input", function () {
      $("#messageCount").text($(this).val().length + "/" + MAX_MESSAGE);
    });
  }

  $(init);
})(window, jQuery);
