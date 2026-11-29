/* =====================================================
   FLASH SALE
   - Đếm ngược theo khung giờ trong ngày
   - Lọc sản phẩm theo khung giờ, sắp xếp
   - Thêm vào giỏ (cập nhật số trên icon giỏ hàng)
===================================================== */
(function () {
  "use strict";

  // Mỗi khung kéo dài 4 giờ.
  var SLOTS = [
    { id: "8", start: 8, end: 12 },
    { id: "12", start: 12, end: 16 },
    { id: "16", start: 16, end: 20 },
    { id: "20", start: 20, end: 24 },
  ];

  var hoursEl = document.getElementById("hours");
  var minutesEl = document.getElementById("minutes");
  var secondsEl = document.getElementById("seconds");
  var statusEl = document.getElementById("countdown-status");
  var labelEl = document.getElementById("nhan-gio-dem-nguoc");
  var slotButtons = document.querySelectorAll(".nut-khung-gio");
  var grid = document.getElementById("luoi-sp-sale");
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".the-sp-sale"));
  var countEl = document.getElementById("so-luong-sp-sale");
  var sortEl = document.getElementById("chon-sap-xep");
  var cartCount = document.querySelector(".cart-count");

  var activeSlot = "all";

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function pad2(n) {
    return pad(n) + ":00";
  }

  /* ---------- ĐỒNG HỒ ĐẾM NGƯỢC ---------- */
  function slotState(slot, hourNow) {
    if (hourNow >= slot.end) return "ended";
    if (hourNow >= slot.start) return "live";
    return "upcoming";
  }

  function tick() {
    var now = new Date();
    var hourNow = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;

    var live = null;
    var next = null;
    SLOTS.forEach(function (s) {
      var st = slotState(s, hourNow);
      if (st === "live") live = s;
      if (st === "upcoming" && !next) next = s;
    });

    // Cập nhật trạng thái trên từng tab khung giờ
    slotButtons.forEach(function (btn) {
      var id = btn.getAttribute("data-slot");
      if (id === "all") return;
      var slot = SLOTS.filter(function (s) {
        return s.id === id;
      })[0];
      var st = slotState(slot, hourNow);
      var stateEl = btn.querySelector(".trang-thai-khung-gio");
      btn.classList.toggle("dang-dien-ra", st === "live");
      stateEl.textContent =
        st === "live" ? "Đang diễn ra" : st === "upcoming" ? "Sắp diễn ra" : "Đã kết thúc";
    });

    // Chọn mốc đếm ngược
    var target = new Date(now);
    if (live) {
      target.setHours(live.end, 0, 0, 0);
      labelEl.textContent = "Khung " + pad2(live.start) + " kết thúc sau";
      statusEl.textContent = "Đang diễn ra: khung " + pad2(live.start);
    } else if (next) {
      target.setHours(next.start, 0, 0, 0);
      labelEl.textContent = "Khung " + pad2(next.start) + " bắt đầu sau";
      statusEl.textContent = "Sắp diễn ra: khung " + pad2(next.start);
    } else {
      // Đã hết khung 20:00, mốc tiếp theo là 08:00 sáng mai
      target.setDate(target.getDate() + 1);
      target.setHours(SLOTS[0].start, 0, 0, 0);
      labelEl.textContent = "Khung " + pad2(SLOTS[0].start) + " ngày mai bắt đầu sau";
      statusEl.textContent = "Hôm nay đã hết Flash Sale";
    }

    var diff = Math.max(0, Math.floor((target - now) / 1000));
    hoursEl.textContent = pad(Math.floor(diff / 3600));
    minutesEl.textContent = pad(Math.floor((diff % 3600) / 60));
    secondsEl.textContent = pad(diff % 60);
  }

  /* ---------- LỌC + SẮP XẾP ---------- */
  function render() {
    var visible = cards.filter(function (card) {
      return activeSlot === "all" || card.getAttribute("data-slot") === activeSlot;
    });

    var mode = sortEl.value;
    var sorted = visible.slice();
    if (mode === "discount") {
      sorted.sort(function (a, b) {
        return Number(b.dataset.discount) - Number(a.dataset.discount);
      });
    } else if (mode === "price-asc") {
      sorted.sort(function (a, b) {
        return Number(a.dataset.price) - Number(b.dataset.price);
      });
    } else if (mode === "price-desc") {
      sorted.sort(function (a, b) {
        return Number(b.dataset.price) - Number(a.dataset.price);
      });
    }

    cards.forEach(function (card) {
      card.hidden = visible.indexOf(card) === -1;
    });
    // Đẩy thẻ theo thứ tự mới (mặc định giữ thứ tự HTML)
    (mode === "default" ? visible : sorted).forEach(function (card) {
      grid.appendChild(card);
    });

    countEl.textContent = visible.length + " sản phẩm";
  }

  slotButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeSlot = btn.getAttribute("data-slot");
      slotButtons.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("dang-chon", on);
      });
      render();
    });
  });

  sortEl.addEventListener("change", render);

  /* ---------- GIỎ HÀNG ---------- */
  function addToCart(btn) {
    var n = parseInt(cartCount.textContent, 10) || 0;
    cartCount.textContent = n + 1;
    cartCount.classList.remove("nay-len");
    void cartCount.offsetWidth; // khởi động lại animation
    cartCount.classList.add("nay-len");

    if (btn.hasAttribute("data-add")) {
      var old = btn.textContent;
      btn.textContent = "Đã thêm ✓";
      setTimeout(function () {
        btn.textContent = old;
      }, 1200);
    }
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add], [data-buy]");
    if (!btn) return;
    addToCart(btn);
    // "Mua ngay": thêm vào giỏ rồi chuyển sang trang thanh toán của bạn, ví dụ:
    // if (btn.hasAttribute("data-buy")) window.location.href = "cart.html";
  });

  tick();
  setInterval(tick, 1000);
  render();
})();