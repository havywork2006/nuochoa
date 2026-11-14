/**
 * calculator.js - Công cụ tính giá đơn hàng MÔ PHỎNG.
 *
 * Phần 1 (Stamv.calc): hàm tính toán thuần, không đụng DOM.
 * Phần 2: hiển thị kết quả và xử lý sự kiện (submit, input/change, click).
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;

  /* ---------- Phần 1: logic tính toán ---------- */

  var calc = {
    COUPONS: { STAMV10: 0.1, WELCOME5: 0.05 }, // mã mô phỏng
    FREE_SHIP_FROM: 5000000, // miễn phí vận chuyển từ mức này (sau giảm giá)
    SHIP_FEE: 30000,
    MAX_QTY: 20,

    /**
     * @param {{basePrice:number,size:number,qty:*,coupon:string}} input
     * @returns {{ok:true,...}|{ok:false,field:string,message:string}}
     */
    compute: function (input) {
      var base = Number(input.basePrice);
      if (!isFinite(base) || base <= 0) {
        return { ok: false, field: "product", message: "Vui lòng chọn sản phẩm." };
      }

      var size = Number(input.size);
      if (!Stamv.SIZE_FACTOR[size]) {
        return { ok: false, field: "size", message: "Dung tích không hợp lệ." };
      }

      var rawQty = String(input.qty == null ? "" : input.qty).trim();
      var qty = Number(rawQty);
      if (rawQty === "" || !isFinite(qty) || qty % 1 !== 0) {
        return { ok: false, field: "qty", message: "Số lượng phải là số nguyên." };
      }
      if (qty < 1 || qty > calc.MAX_QTY) {
        return { ok: false, field: "qty", message: "Số lượng phải từ 1 đến " + calc.MAX_QTY + "." };
      }

      var code = String(input.coupon || "").trim().toUpperCase();
      var rate = 0;
      if (code !== "") {
        if (!calc.COUPONS.hasOwnProperty(code)) {
          return { ok: false, field: "coupon", message: "Mã giảm giá không hợp lệ (thử STAMV10 hoặc WELCOME5)." };
        }
        rate = calc.COUPONS[code];
      }

      var unit = Stamv.priceForSize(base, size);
      var subtotal = unit * qty;
      var discount = Math.round(subtotal * rate);
      var afterDiscount = subtotal - discount;
      var shipping = afterDiscount >= calc.FREE_SHIP_FROM ? 0 : calc.SHIP_FEE;

      return {
        ok: true,
        unit: unit,
        qty: qty,
        subtotal: subtotal,
        discount: discount,
        rate: rate,
        shipping: shipping,
        total: afterDiscount + shipping,
      };
    },
  };

  Stamv.calc = calc;

  /* ---------- Phần 2: giao diện ---------- */

  var products = [];

  function currentInput() {
    var p = Stamv.findProduct(products, $("#calcProduct").val());
    return {
      basePrice: p ? p.price : 0,
      size: $('input[name="calcSize"]:checked').val(),
      qty: $("#calcQty").val(),
      coupon: $("#calcCoupon").val(),
    };
  }

  function showError(result) {
    var map = { product: "#calcProduct", qty: "#calcQty", coupon: "#calcCoupon" };
    $(".calc-card .form-control, .calc-card .custom-select").removeClass("is-invalid").attr("aria-invalid", "false");
    $(".calc-card .invalid-feedback").text("");
    if (map[result.field]) {
      $(map[result.field]).addClass("is-invalid").attr("aria-invalid", "true").trigger("focus");
      $(map[result.field]).closest(".form-group").find(".invalid-feedback").text(result.message);
    }
    $("#calcOutput").prop("hidden", true);
    $("#calcPlaceholder").prop("hidden", false);
  }

  function showResult(r) {
    $(".calc-card .is-invalid").removeClass("is-invalid").attr("aria-invalid", "false");
    $(".calc-card .invalid-feedback").text("");
    $("#outUnit").text(Stamv.formatVND(r.unit));
    $("#outQty").text(r.qty);
    $("#outSubtotal").text(Stamv.formatVND(r.subtotal));
    $("#outDiscount").text(r.discount ? "−" + Stamv.formatVND(r.discount) + " (" + Math.round(r.rate * 100) + "%)" : "0đ");
    $("#outShipping").text(r.shipping ? Stamv.formatVND(r.shipping) : "Miễn phí");
    $("#outTotal").text(Stamv.formatVND(r.total));
    $("#calcPlaceholder").prop("hidden", true);
    $("#calcOutput").prop("hidden", false);
  }

  function run() {
    var result = calc.compute(currentInput());
    if (result.ok) {
      showResult(result);
    } else {
      showError(result);
    }
  }

  function fillProducts(list, preselect) {
    var groups = {};
    $.each(list, function (_, p) {
      (groups[p.brand] = groups[p.brand] || []).push(p);
    });
    var $select = $("#calcProduct");
    $.each(Object.keys(groups).sort(), function (_, brand) {
      var $group = $("<optgroup>", { label: brand });
      $.each(groups[brand], function (_, p) {
        $group.append($("<option>", { value: p.id }).text(p.name + " – " + Stamv.formatVND(p.price)));
      });
      $select.append($group);
    });
    if (preselect && Stamv.findProduct(list, preselect)) {
      $select.val(preselect);
    }
  }

  function init() {
    var $form = $("#calcForm");
    if (!$form.length) {
      return;
    }

    $form.find(":input").prop("disabled", true);
    $("#calcState").append(Stamv.stateBox("loading", "Đang tải danh sách sản phẩm..."));

    Stamv.loadProducts()
      .done(function (list) {
        products = list;
        $("#calcState").empty();
        fillProducts(list, Stamv.getParam("id"));
        $form.find(":input").prop("disabled", false);

        // Hai kiểu sự kiện: submit (nút Tính) và input/change (tính lại ngay)
        $form.on("submit", function (event) {
          event.preventDefault();
          run();
        });
        $form.on("change input", "select, input", Stamv.debounce(function () {
          if (!$("#calcOutput").prop("hidden")) {
            run(); // chỉ tự cập nhật khi đã có kết quả
          }
        }, 150));
        $("#calcReset").on("click", function () {
          $form[0].reset();
          $(".calc-card .is-invalid").removeClass("is-invalid").attr("aria-invalid", "false");
          $(".calc-card .invalid-feedback").text("");
          $("#calcOutput").prop("hidden", true);
          $("#calcPlaceholder").prop("hidden", false);
        });
      })
      .fail(function () {
        $("#calcState").empty().append(Stamv.stateBox("error", "Không tải được danh sách sản phẩm. Vui lòng thử lại sau."));
      });
  }

  $(init);
})(window, jQuery);
