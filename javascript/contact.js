/**
 * contact.js - Form liên hệ: kiểm tra dữ liệu bằng validation.js, hiển thị lỗi
 * cạnh từng trường và thông báo kết quả bằng alert Bootstrap.
 * Biểu mẫu chỉ mô phỏng: không gửi hay lưu dữ liệu đi đâu.
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var MAX_MESSAGE = 500;

  function init() {
    var $form = $("#contact-form");
    if (!$form.length) {
      return;
    }

    var r = Stamv.validation.rules;
    var schema = {
      hoten: [
        r.required("Vui lòng nhập họ và tên."),
        r.minLength(2, "Họ tên cần ít nhất 2 ký tự."),
        r.maxLength(60, "Họ tên tối đa 60 ký tự."),
      ],
      dienthoai: [
        r.required("Vui lòng nhập số điện thoại."),
        r.phoneVN("Số điện thoại gồm 10 số, bắt đầu bằng 03/05/07/08/09 (hoặc +84)."),
      ],
      email: [r.email("Email chưa đúng định dạng, ví dụ ten@gmail.com.")],
      diachi: [r.maxLength(120, "Địa chỉ tối đa 120 ký tự.")],
      noidung: [
        r.required("Vui lòng nhập nội dung."),
        r.minLength(10, "Nội dung cần ít nhất 10 ký tự."),
        r.maxLength(MAX_MESSAGE, "Nội dung tối đa " + MAX_MESSAGE + " ký tự."),
      ],
    };

    Stamv.validation.bindForm($form, schema, function (values) {
      var $result = $("#contact-result").empty();
      $result.append(
        $("<div>", { class: "alert alert-success", role: "alert" }).append(
          $("<strong>").text("Cảm ơn " + $.trim(values.hoten) + "! "),
          document.createTextNode(
            "Yêu cầu tư vấn (mô phỏng) đã được ghi nhận. Website học tập này không lưu hoặc gửi dữ liệu của bạn."
          )
        )
      );
      $form[0].reset();
      $("#message-count").text("0/" + MAX_MESSAGE);
      $result[0].scrollIntoView({ behavior: "smooth", block: "center" });
    });

    $form.find('[name="noidung"]').on("input", function () {
      $("#message-count").text($(this).val().length + "/" + MAX_MESSAGE);
    });
  }

  $(init);
})(window, jQuery);
