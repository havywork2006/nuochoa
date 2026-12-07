/**
 * validation.js - Bộ kiểm tra dữ liệu biểu mẫu dùng chung + gắn vào form.
 *
 * Phần 1: các hàm kiểm tra thuần (không đụng DOM) -> dễ viết test case.
 * Phần 2: bindForm() hiển thị lỗi cạnh từng trường, hỗ trợ aria-invalid.
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;

  /* ---------- Phần 1: validator thuần. Trả về chuỗi lỗi hoặc "" nếu hợp lệ ---------- */

  var v = {
    required: function (message) {
      return function (value) {
        return String(value == null ? "" : value).trim() === "" ? message : "";
      };
    },
    minLength: function (n, message) {
      return function (value) {
        var s = String(value || "").trim();
        return s !== "" && s.length < n ? message : "";
      };
    },
    maxLength: function (n, message) {
      return function (value) {
        return String(value || "").trim().length > n ? message : "";
      };
    },
    email: function (message) {
      var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      return function (value) {
        var s = String(value || "").trim();
        return s !== "" && !pattern.test(s) ? message : "";
      };
    },
    /** SĐT Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx (đầu số 3,5,7,8,9). */
    phoneVN: function (message) {
      var pattern = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
      return function (value) {
        var s = String(value || "").replace(/[\s.-]/g, "");
        return s !== "" && !pattern.test(s) ? message : "";
      };
    },
    checked: function (message) {
      return function (value) {
        return value ? "" : message;
      };
    },
  };

  /** Chạy lần lượt các luật; trả về lỗi đầu tiên. */
  function validateValue(value, rules) {
    for (var i = 0; i < rules.length; i++) {
      var error = rules[i](value);
      if (error) {
        return error;
      }
    }
    return "";
  }

  /* ---------- Phần 2: gắn vào form ---------- */

  function fieldValue($field) {
    return $field.is(":checkbox") ? $field.prop("checked") : $field.val();
  }

  function showFieldState($field, error) {
    var $feedback = $field.closest(".form-group").find(".invalid-feedback").first();
    $field.toggleClass("is-invalid", !!error).toggleClass("is-valid", !error && fieldValue($field) !== "" && !$field.is(":checkbox"));
    $field.attr("aria-invalid", error ? "true" : "false");
    $feedback.text(error);
  }

  /**
   * @param {jQuery} $form
   * @param {Object} schema  { tenTruong: [validator, ...] }
   * @param {Function} onValid  gọi khi tất cả hợp lệ (nhận về object giá trị)
   */
  function bindForm($form, schema, onValid) {
    function checkField(name) {
      var $field = $form.find('[name="' + name + '"]');
      var error = validateValue(fieldValue($field), schema[name]);
      showFieldState($field, error);
      return error;
    }

    $.each(schema, function (name) {
      var $field = $form.find('[name="' + name + '"]');
      $field.on("blur change", function () {
        checkField(name);
      });
      $field.on("input", function () {
        if ($field.hasClass("is-invalid")) {
          checkField(name); // sửa lỗi xong thì xóa thông báo ngay
        }
      });
    });

    $form.on("submit", function (event) {
      event.preventDefault();
      var firstInvalid = null;
      $.each(schema, function (name) {
        if (checkField(name) && !firstInvalid) {
          firstInvalid = name;
        }
      });

      if (firstInvalid) {
        $form.find('[name="' + firstInvalid + '"]').trigger("focus");
        return;
      }

      var values = {};
      $.each(schema, function (name) {
        values[name] = fieldValue($form.find('[name="' + name + '"]'));
      });
      onValid(values);
    });

    $form.on("reset", function () {
      $form.find(".is-invalid, .is-valid").removeClass("is-invalid is-valid").removeAttr("aria-invalid");
      $form.find(".invalid-feedback").text("");
    });
  }

  Stamv.validation = { rules: v, validateValue: validateValue, bindForm: bindForm };
})(window, jQuery);
