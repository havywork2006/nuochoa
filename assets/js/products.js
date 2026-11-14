/**
 * products.js - Trang danh mục: tìm kiếm, lọc (hãng, giới tính, khoảng giá),
 * sắp xếp và phân trang trên dữ liệu AJAX từ products.json.
 * Trạng thái bộ lọc được đồng bộ lên URL (?q=&brand=&gender=&price=&sort=&page=).
 */
(function (window, $) {
  "use strict";

  var Stamv = window.Stamv;
  var PAGE_SIZE = 12;

  var PRICE_RANGES = {
    under3: function (p) { return p < 3000000; },
    "3to5": function (p) { return p >= 3000000 && p <= 5000000; },
    over5: function (p) { return p > 5000000; },
  };

  var SORTERS = {
    "default": null,
    "name-asc": function (a, b) { return a.name.localeCompare(b.name, "vi"); },
    "name-desc": function (a, b) { return b.name.localeCompare(a.name, "vi"); },
    "price-asc": function (a, b) { return a.price - b.price; },
    "price-desc": function (a, b) { return b.price - a.price; },
  };

  var allProducts = [];
  var state = { q: "", brand: "", gender: "", price: "", sort: "default", page: 1 };

  /* ---------- Lọc + sắp xếp (hàm thuần, dễ kiểm thử) ---------- */

  function applyFilters(products, s) {
    var keyword = Stamv.normalizeText(s.q);
    var result = $.grep(products, function (p) {
      if (keyword && Stamv.normalizeText(p.brand + " " + p.name).indexOf(keyword) === -1) {
        return false;
      }
      if (s.brand && p.brand !== s.brand) {
        return false;
      }
      if (s.gender && p.gender !== s.gender) {
        return false;
      }
      if (s.price && PRICE_RANGES[s.price] && !PRICE_RANGES[s.price](p.price)) {
        return false;
      }
      return true;
    });

    var sorter = SORTERS[s.sort];
    if (sorter) {
      result = result.slice().sort(sorter);
    }
    return result;
  }

  /* ---------- Hiển thị ---------- */

  function renderPagination(totalPages) {
    var $nav = $("#pagination").empty();
    if (totalPages <= 1) {
      return;
    }

    function item(label, page, opts) {
      opts = opts || {};
      var $li = $("<li>", { class: "page-item" + (opts.active ? " active" : "") + (opts.disabled ? " disabled" : "") });
      var $a = $("<a>", { class: "page-link", href: "#", "data-page": page, "aria-label": opts.aria || "Trang " + label }).text(label);
      if (opts.active) {
        $a.attr("aria-current", "page");
      }
      return $li.append($a);
    }

    $nav.append(item("‹", state.page - 1, { disabled: state.page === 1, aria: "Trang trước" }));
    for (var i = 1; i <= totalPages; i++) {
      $nav.append(item(String(i), i, { active: i === state.page }));
    }
    $nav.append(item("›", state.page + 1, { disabled: state.page === totalPages, aria: "Trang sau" }));
  }

  function render() {
    var filtered = applyFilters(allProducts, state);
    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    state.page = Math.min(Math.max(1, state.page), totalPages);

    var start = (state.page - 1) * PAGE_SIZE;
    var pageItems = filtered.slice(start, start + PAGE_SIZE);
    var $grid = $("#productGrid").empty();

    if (!filtered.length) {
      $grid.append(Stamv.stateBox("empty", "Không tìm thấy sản phẩm phù hợp. Hãy thử đổi từ khóa hoặc bộ lọc."));
    } else {
      $.each(pageItems, function (_, p) {
        $grid.append(Stamv.productCard(p));
      });
    }

    $("#resultCount").text(
      filtered.length ? "Hiển thị " + (start + 1) + "–" + (start + pageItems.length) + " trong " + filtered.length + " sản phẩm" : "0 sản phẩm"
    );
    renderPagination(filtered.length ? totalPages : 0);
    syncUrl();
  }

  /* ---------- Đồng bộ URL ---------- */

  function syncUrl() {
    var params = new URLSearchParams();
    $.each(state, function (key, value) {
      var isDefault = value === "" || value === "default" || (key === "page" && value === 1);
      if (!isDefault) {
        params.set(key, value);
      }
    });
    var query = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : ""));
  }

  function readUrl() {
    var cat = Stamv.getParam("cat"); // tương thích liên kết "?cat=nam" từ menu
    var gender = Stamv.getParam("gender") || (Stamv.GENDER_LABEL[cat] ? cat : "");
    state.q = (Stamv.getParam("q") || "").slice(0, 60);
    state.brand = Stamv.getParam("brand") || "";
    state.gender = Stamv.GENDER_LABEL[gender] ? gender : "";
    state.price = PRICE_RANGES[Stamv.getParam("price")] ? Stamv.getParam("price") : "";
    state.sort = SORTERS.hasOwnProperty(Stamv.getParam("sort")) ? Stamv.getParam("sort") : "default";
    state.page = parseInt(Stamv.getParam("page"), 10) || 1;
  }

  function fillControls() {
    $("#searchInput").val(state.q);
    $("#brandFilter").val(state.brand);
    $("#genderFilter").val(state.gender);
    $("#priceFilter").val(state.price);
    $("#sortSelect").val(state.sort);
  }

  function fillBrandOptions() {
    var brands = [];
    $.each(allProducts, function (_, p) {
      if ($.inArray(p.brand, brands) === -1) {
        brands.push(p.brand);
      }
    });
    brands.sort();
    $.each(brands, function (_, b) {
      $("#brandFilter").append($("<option>", { value: b }).text(b));
    });
  }

  /* ---------- Sự kiện ---------- */

  function bindEvents() {
    var onSearch = Stamv.debounce(function () {
      state.q = $("#searchInput").val();
      state.page = 1;
      render();
    }, 250);

    $("#searchInput").on("input", onSearch);

    $("#brandFilter, #genderFilter, #priceFilter, #sortSelect").on("change", function () {
      state.brand = $("#brandFilter").val();
      state.gender = $("#genderFilter").val();
      state.price = $("#priceFilter").val();
      state.sort = $("#sortSelect").val();
      state.page = 1;
      render();
    });

    $("#filterForm").on("submit", function (event) {
      event.preventDefault(); // Enter trong ô tìm kiếm không tải lại trang
    });

    $("#resetFilters").on("click", function () {
      state = { q: "", brand: "", gender: "", price: "", sort: "default", page: 1 };
      fillControls();
      render();
    });

    $("#pagination").on("click", "a.page-link", function (event) {
      event.preventDefault();
      var page = parseInt($(this).data("page"), 10);
      if (!page || $(this).parent().hasClass("disabled")) {
        return;
      }
      state.page = page;
      render();
      $("html, body").animate({ scrollTop: $("#productSection").offset().top - 90 }, 250);
    });
  }

  /* ---------- Khởi tạo ---------- */

  function init() {
    var $grid = $("#productGrid");
    if (!$grid.length) {
      return;
    }

    $grid.append(Stamv.stateBox("loading", "Đang tải danh sách sản phẩm..."));
    $("#filterForm :input").prop("disabled", true);

    Stamv.loadProducts()
      .done(function (products) {
        allProducts = products;
        $("#filterForm :input").prop("disabled", false);
        fillBrandOptions();
        readUrl();
        fillControls();
        bindEvents();
        render();
      })
      .fail(function () {
        $grid.empty().append(
          Stamv.stateBox("error", "Không tải được dữ liệu sản phẩm. Hãy kiểm tra kết nối hoặc chạy website qua máy chủ web.")
        );
      });
  }

  $(init);
})(window, jQuery);
