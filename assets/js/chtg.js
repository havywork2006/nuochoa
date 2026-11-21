/**
 * chtg.js - Trang "Câu hỏi thường gặp" (Giải đáp thắc mắc):
 *  1. Accordion mở/đóng từng câu hỏi
 *  2. Tìm kiếm không phân biệt hoa/thường, dấu + lọc theo danh mục
 *  3. Nút "Câu trả lời này có hữu ích không?"
 *  4. Form gửi câu hỏi có kiểm tra dữ liệu (mô phỏng, không gửi đi đâu)
 * Phụ thuộc: jQuery, core.js, validation.js
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var HIDDEN = "an"; // class ẩn phần tử của bản thiết kế
  var state = { q: "", cat: "all" };

  /* 1. Accordion ------------------------------------------------------------ */
  function initAccordion() {
    $(".faq-item").each(function (i) {
      var panelId = "faq-panel-" + (i + 1);
      $(this).find(".accordion-content").attr("id", panelId);
      $(this).find(".accordion-header").attr("aria-controls", panelId);
    });

    // Theo CSS của nhóm: phần nội dung mở bằng class "active", mục câu hỏi thêm "dang-mo"
    $(".accordion-header").on("click", function () {
      var $item = $(this).closest(".faq-item");
      var $content = $item.find(".accordion-content");
      var open = !$content.hasClass("active");
      $content.toggleClass("active", open);
      $item.toggleClass("dang-mo", open);
      $(this).attr("aria-expanded", open ? "true" : "false");
      $(this)
        .find(".nut-mo-rong i")
        .toggleClass("fa-plus", !open)
        .toggleClass("fa-minus", open);
    });
  }

  /* 2. Tìm kiếm + lọc danh mục ----------------------------------------------- */
  function itemText($item) {
    // Chỉ tìm trong câu hỏi và câu trả lời, bỏ phần nút phản hồi
    return Stamv.normalizeText($item.clone().find(".phan-hoi").remove().end().text());
  }

  function applyFilters() {
    var keyword = Stamv.normalizeText(state.q);
    var total = 0;

    $(".faq-category").each(function () {
      var $category = $(this);
      var inCategory = state.cat === "all" || $category.attr("data-category") === state.cat;
      var visible = 0;

      $category.find(".faq-item").each(function () {
        var match = !keyword || itemText($(this)).indexOf(keyword) > -1;
        $(this).toggleClass(HIDDEN, !match);
        if (match) {
          visible++;
        }
      });

      var show = inCategory && visible > 0;
      $category.toggleClass(HIDDEN, !show);
      if (show) {
        total += visible;
      }
    });

    $("#noResults").toggleClass(HIDDEN, total > 0);
    $("#clearSearch").toggleClass(HIDDEN, !state.q);
  }

  function resetSearch() {
    state.q = "";
    state.cat = "all";
    $("#searchInput").val("");
    $(".nut-danh-muc").removeClass("dang-chon").attr("aria-pressed", "false");
    $('.nut-danh-muc[data-cat="all"]').addClass("dang-chon").attr("aria-pressed", "true");
    applyFilters();
  }

  function initSearch() {
    var onInput = Stamv.debounce(function (value) {
      state.q = $.trim(value).slice(0, 80);
      applyFilters();
    }, 200);

    $("#searchInput").on("input", function () {
      onInput($(this).val());
    });

    $("#clearSearch").on("click", function () {
      state.q = "";
      $("#searchInput").val("").trigger("focus");
      applyFilters();
    });

    $("#resetSearch").on("click", function () {
      resetSearch();
      $("#searchInput").trigger("focus");
    });

    $(".nut-danh-muc")
      .attr("aria-pressed", "false")
      .on("click", function () {
        state.cat = $(this).attr("data-cat");
        $(".nut-danh-muc").removeClass("dang-chon").attr("aria-pressed", "false");
        $(this).addClass("dang-chon").attr("aria-pressed", "true");
        applyFilters();
      });
    $('.nut-danh-muc[data-cat="all"]').attr("aria-pressed", "true");
  }

  /* 3. Phản hồi "có hữu ích không" -------------------------------------------- */
  function initFeedback() {
    $(document).on("click", ".feedback-btn", function () {
      var $box = $(this).closest(".phan-hoi");
      if ($box.hasClass("da-phan-hoi")) {
        return;
      }
      var isUp = $(this).attr("data-vote") === "up";
      if (isUp) {
        var match = $(this).text().match(/\((\d+)\)/);
        if (match) {
          var count = parseInt(match[1], 10) + 1;
          $(this).empty().append($("<i>", { class: "fa-solid fa-thumbs-up", "aria-hidden": "true" }), document.createTextNode(" Có (" + count + ")"));
        }
      }
      $box.addClass("da-phan-hoi");
      $(this).attr("aria-pressed", "true").addClass("dang-chon");
      $box.find(".feedback-btn").prop("disabled", true);
      $box.find("> span").first().text("Cảm ơn bạn đã phản hồi!");
    });
  }

  /* 4. Form gửi câu hỏi ---------------------------------------------------------- */
  function initForm() {
    var $form = $("#faqForm");
    if (!$form.length) {
      return;
    }
    var r = Stamv.validation.rules;
    var schema = {
      hoTen: [
        r.required("Vui lòng nhập họ và tên."),
        r.minLength(2, "Họ tên cần ít nhất 2 ký tự."),
        r.maxLength(60, "Họ tên tối đa 60 ký tự."),
      ],
      soDienThoai: [
        r.required("Vui lòng nhập số điện thoại / Zalo."),
        r.phoneVN("Số điện thoại gồm 10 số, bắt đầu bằng 03/05/07/08/09 (hoặc +84)."),
      ],
      noiDung: [
        r.required("Vui lòng nhập nội dung câu hỏi."),
        r.minLength(10, "Nội dung cần ít nhất 10 ký tự."),
        r.maxLength(500, "Nội dung tối đa 500 ký tự."),
      ],
    };

    var timer;
    Stamv.validation.bindForm($form, schema, function () {
      var $toast = $("#formToast").removeClass(HIDDEN);
      $form[0].reset();
      clearTimeout(timer);
      timer = setTimeout(function () {
        $toast.addClass(HIDDEN);
      }, 6000);
    });
  }

  $(function () {
    initAccordion();
    initSearch();
    initFeedback();
    initForm();
  });
})(window, jQuery);
