/**
 * product.js - Trang danh mục: tải products.json bằng AJAX rồi tìm kiếm,
 * lọc (mức giá, loại sản phẩm, thương hiệu), sắp xếp và phân trang (20 sp/trang).
 * Trạng thái được đồng bộ lên URL, ví dụ:
 *   ?brand=DIOR&gender=nam&price=2-6&sort=price-asc&page=2&q=sauvage
 * Hỗ trợ liên kết cũ: ?category=nam|nu|unisex, ?cat=..., ?flash=1.
 */
(function (window, $) { // khai báo vùng hoạt động riêng của các biến trong file, ko ảnh hưởng tới các file khác
  "use strict"; //báo lỗi nếu chưa khai báo biến

  var Stamv = window.Stamv; // kho dữ liệu dùng chung
  var PAGE_SIZE = 20; // 20 sản phẩm mỗi trang
  var FLASH_MIN_DISCOUNT = 12; // % giảm tối thiểu để xếp vào Flash Sale

  var PRICE_RANGES = {
    "1-2": [1000000, 2000000],
    "2-6": [2000000, 6000000],
    "6-15": [6000000, 15000000],
    "15-20": [15000000, 20000000],
    "20+": [20000000, Infinity],
  };
  var TYPES = ["nam", "nu", "unisex"];
  var SORTERS = { //Tập hợp các hàm quy tắc sắp xếp
    "default": null,
    "name-asc": function (a, b) { return a.name.localeCompare(b.name, "vi"); },
    "name-desc": function (a, b) { return b.name.localeCompare(a.name, "vi"); },
    "price-asc": function (a, b) { return a.price - b.price; },
    "price-desc": function (a, b) { return b.price - a.price; },
  };

  var all = []; //Mảng rỗng chờ chứa toàn bộ danh sách sản phẩm sau khi tải xong từ products.json.
  var state = { q: "", brand: [], type: [], price: [], sort: "default", page: 1, flash: false }; // lưu bộ lọc hiện tại của khách hang

  /* ---------- Lọc + sắp xếp (hàm thuần, dễ kiểm thử) ---------- */

  function inPriceRanges(price, keys) {
    if (!keys.length) { //chưa chọn bộ lọc giá
      return true;  // hiển thị mặc định  
    }
    for (var i = 0; i < keys.length; i++) { //duyệt qua từng khoảng giá tăng dần
      var range = PRICE_RANGES[keys[i]]; //tra cứu trên bảng Khoảng Giá 
      if (range && price >= range[0] && price < range[1]) { // đưa ra khoảng giá phù hợp 
        return true; // hiển thị sản phẩm
      }
    }
    return false; //ko có khoảng nào thì ko hiển thị
  }

  function applyFilters(products, s) { //điều kiện lọc đa điều kiện, products là tất cả sản phẩm, s là điều kiện
    var keyword = Stamv.normalizeText(s.q); //gọi hàm để chuẩn hóa chuỗi chữ: chữ thường, ko dấu, ko khoảng trắng đầu cuối -> lưu vào keyword 
    var result = $.grep(products, function (p) { //vòng lặp duyệt hết tất cả sản phẩm thỏa mãn điều kiện -> danh sách sản phẩm là Result 
      if (s.flash && p.discount < FLASH_MIN_DISCOUNT) { // điều kiện flash sale
        return false;
      }
      if (keyword && Stamv.normalizeText(p.brand + " " + p.name).indexOf(keyword) === -1) { //nếu từ khóa nhập vào ko tồn tại 
        return false;
      }
      if (s.brand.length && $.inArray(p.brand, s.brand) === -1) { //lọc hãng. Nếu hãng của sản phẩm ko giống hãng người dung chọn thì xóa
        return false;
      }
      if (s.type.length && $.inArray(p.gender, s.type) === -1) { //nếu người dùng có chọn giới tính  VÀ giới tính của sản phẩm  không nằm trong danh sách giới tính đã chọn loại bỏ sản phẩm
        return false;
      }
      return inPriceRanges(p.price, s.price); //kiểm tra giá
    });
    var sorter = SORTERS[s.sort]; // tra cứu bảng quy tắc (giá giảm, tăng, tên A-Z,...)
    return sorter ? result.slice().sort(sorter) : result; // đưa ra bảng kết quả
  }

  /* ---------- Hiển thị ---------- */

  var SUFFIX = "đ";

  function buildCard(p) {
    var $card = $("<div>", { class: "san-pham" }).attr({
      "data-id": p.id,
      "data-base": p.price,
      "data-old": p.oldPrice || 0,
      "data-suffix": SUFFIX,
      "data-brand": p.brand,
    });

    $card.append(
      $("<div>", { class: "anh-san-pham" }).append(
        $("<img>", { src: Stamv.root + p.image, alt: p.brand + " " + p.name, loading: "lazy", width: 300, height: 300 }),
        $("<span>", { class: "sale" }).text("-10% ").append($("<i>", { class: "fa-solid fa-tag", "aria-hidden": "true" }))
      ),
      $("<p>", { class: "ten-thuong-hieu" }).text(p.brand),
      $("<h4>", { class: "ten-san-pham" }).text(p.name),
      $("<div>", { class: "chon-dung-tich" }).append(
        $("<label>").text("Dung tích:"),
        $("<select>", { class: "select-dung-tich", "aria-label": "Chọn dung tích" }).append(
          $("<option>").text("50ml"),
          $("<option>", { selected: true }).text("100ml")
        )
      ),
      $("<div>", { class: "khu-vuc-gia" }).append(
        $("<p>", { class: "sale-price" }).text(Stamv.formatVND(p.price, SUFFIX)),
        p.oldPrice > p.price ? $("<p>", { class: "old-price" }).text(Stamv.formatVND(p.oldPrice, SUFFIX)) : null
      ),
      $("<div>", { class: "nhom-nut" }).append(
        $("<button>", { type: "button", class: "nut-them-vao-gio-hang" }).text("Thêm giỏ"),
        $("<button>", { type: "button", class: "nut-mua-ngay" }).text("Mua ngay")
      )
    );
    return $card;
  }

  function renderPagination(totalPages) {
    var $nav = $("#pagination").empty();
    if (totalPages <= 1) {
      return;
    }
    var $prev = $("<button>", { type: "button", class: "nut-trang nut-dieu-huong", "aria-label": "Trang trước" })
      .text("«")
      .prop("disabled", state.page === 1)
      .attr("data-page", state.page - 1);
    var $nums = $("<div>", { class: "cac-nut-so-trang" });
    for (var i = 1; i <= totalPages; i++) {
      var $n = $("<button>", { type: "button", class: "nut-trang nut-so" + (i === state.page ? " active" : "") })
        .text(i)
        .attr("data-page", i);
      if (i === state.page) {
        $n.attr("aria-current", "page");
      }
      $nums.append($n);
    }
    var $next = $("<button>", { type: "button", class: "nut-trang nut-dieu-huong", "aria-label": "Trang sau" })
      .text("»")
      .prop("disabled", state.page === totalPages)
      .attr("data-page", state.page + 1);
    $nav.append($prev, $nums, $next);
  }

  function render() {
    var filtered = applyFilters(all, state);
    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    state.page = Math.min(Math.max(1, state.page), totalPages);

    var pageItems = filtered.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
    var $grid = $("#product-grid").empty();

    if (!filtered.length) {
      $grid.append(Stamv.stateBox("empty", "Không tìm thấy sản phẩm phù hợp. Hãy thử đổi từ khóa hoặc bộ lọc."));
    } else {
      $.each(pageItems, function (_, p) {
        $grid.append(buildCard(p));
      });
      Stamv.decorateCards($grid);
    }

    $("#product-title").text((state.flash ? "FLASH SALE" : "TẤT CẢ SẢN PHẨM") + " (" + filtered.length + ")");
    $("#product-summary").text(
      filtered.length
        ? "Hiển thị " + pageItems.length + " sản phẩm / trang (Trang " + state.page + " / " + totalPages + ")"
        : "Không có sản phẩm nào khớp bộ lọc"
    );
    renderPagination(filtered.length ? totalPages : 0);
    $(".nut-sap-xep").each(function () {
      $(this).toggleClass("active", $(this).attr("data-sort") === state.sort);
    });
    syncUrl();
  }

  /* ---------- Đồng bộ URL ---------- */

  function syncUrl() {
    var params = new URLSearchParams();
    if (state.q) { params.set("q", state.q); }
    if (state.brand.length) { params.set("brand", state.brand.join(",")); }
    if (state.type.length) { params.set("gender", state.type.join(",")); }
    if (state.price.length) { params.set("price", state.price.join(",")); }
    if (state.sort !== "default") { params.set("sort", state.sort); }
    if (state.page > 1) { params.set("page", state.page); }
    if (state.flash) { params.set("flash", "1"); }
    var query = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : ""));
  }

  function list(name) {
    var raw = Stamv.getParam(name);
    return raw ? raw.split(",") : [];
  }

  function readUrl() {
    var category = Stamv.getParam("category") || Stamv.getParam("cat") || "";
    state.q = (Stamv.getParam("q") || "").slice(0, 60);
    state.brand = $.grep(list("brand"), function (b) { return $(".dong-lua-chon input[data-filter=brand][value='" + b + "']").length > 0; });
    state.type = $.grep(list("gender"), function (t) { return $.inArray(t, TYPES) > -1; });
    if (!state.type.length && $.inArray(category, TYPES) > -1) {
      state.type = [category];
    }
    state.price = $.grep(list("price"), function (k) { return PRICE_RANGES[k]; });
    state.sort = SORTERS.hasOwnProperty(Stamv.getParam("sort")) ? Stamv.getParam("sort") : "default";
    state.page = parseInt(Stamv.getParam("page"), 10) || 1;
    state.flash = Stamv.getParam("flash") === "1";
  }

  function fillControls() {
    $("[data-search]").val(state.q);
    $(".dong-lua-chon input[data-filter]").each(function () {
      var kind = $(this).attr("data-filter");
      $(this).prop("checked", $.inArray($(this).val(), state[kind]) > -1);
    });
  }

  /* ---------- Sự kiện ---------- */

  function collectChecked(kind) {
    return $(".dong-lua-chon input[data-filter=" + kind + "]:checked")
      .map(function () { return $(this).val(); })
      .get();
  }

  function bindEvents() {
    $(".dong-lua-chon input[data-filter]").on("change", function () {
      state.price = collectChecked("price");
      state.type = collectChecked("type");
      state.brand = collectChecked("brand");
      state.page = 1;
      render();
    });

    var onSearch = Stamv.debounce(function (value) {
      state.q = value;
      state.page = 1;
      render();
    }, 250);
    $("[data-search]").on("input", function () {
      var value = $(this).val();
      $("[data-search]").not(this).val(value); // hai ô tìm kiếm dùng chung một từ khóa
      onSearch(value);
    });

    $(".nut-sap-xep").on("click", function () {
      state.sort = $(this).attr("data-sort") || "default";
      state.page = 1;
      render();
    });

    $("#pagination").on("click", "button[data-page]", function () {
      if ($(this).prop("disabled")) {
        return;
      }
      state.page = parseInt($(this).attr("data-page"), 10) || 1;
      render();
      var target = document.getElementById("khu-vuc-san-pham-main");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  /* ---------- Khởi tạo ---------- */

  function load() {
    var $grid = $("#product-grid");
    if (!$grid.length) {
      return;
    }
    $grid.empty().append(Stamv.stateBox("loading", "Đang tải danh sách sản phẩm..."));

    Stamv.loadProducts()
      .done(function (products) {
        all = products;
        readUrl();
        fillControls();
        render();
        if (Stamv.getParam("focus") === "search") {
          $("[data-search]").first().trigger("focus");
        }
      })
      .fail(function () {
        var $state = Stamv.stateBox("error", "Không tải được dữ liệu sản phẩm. Hãy kiểm tra kết nối rồi thử lại.");
        $state.append($("<button>", { type: "button", class: "btn btn-outline-danger btn-sm js-retry" }).text("Thử lại"));
        $grid.empty().append($state);
      });
  }

  $(document).on("click", ".js-retry", load);
  $(function () {
    bindEvents();
    load();
  });
})(window, jQuery);
