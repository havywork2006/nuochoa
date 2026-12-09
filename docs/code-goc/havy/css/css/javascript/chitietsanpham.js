
  7  (function (window, $) {
  8    "use strict";
  9  
 10    var Stamv = window.Stamv;
 11    var product = null;
 12  
 13    function selectedSize() { //dung tích đang chọn
 14      return parseInt($("#detail-size").val(), 10) || Stamv.DEFAULT_SIZE; 
 15    }
 16  
 17    function currentQty() { // số lượng, nằm trong 1-20
 18      var qty = parseInt($("#quantity").val(), 10);
 19      return Math.min(Math.max(qty >= 1 ? qty : 1, 1), 20);
 20    }
 21  
 22    function refreshPrice() { // tính lại giá
 23      var size = selectedSize();
 24      $("#product-price").text(Stamv.formatVND(Stamv.priceForSize(product.price, size)));
 25      var oldPrice = Stamv.priceForSize(product.oldPrice, size);
 26      $("#product-old-price").text(oldPrice > Stamv.priceForSize(product.price, size) ? Stamv.formatVND(oldPrice) : "");
 27    }
 28  
 29    function fromQuery() { //đọc kiểu link cũ
 30      var name = Stamv.getParam("ten");
 31      var price = Stamv.parsePrice(Stamv.getParam("gia"));
 32      if (!name || !price) {
 33        return null;
 34      }
 35      var image = Stamv.rootRelative(Stamv.getParam("hinhAnh") || "");
 36      return {
 37        id: "",
 38        key: name.toLowerCase(),
 39        name: name.slice(0, 120), // cắt bớt độ dài
 40        brand: (Stamv.getParam("thuongHieu") || "").slice(0, 40),
 41        image: /^images\/[\w.-]+$/.test(image) ? image : "images/logo.jpg", // chỉ nhận ảnh nội bộ
 42        price: price,
 43        oldPrice: Stamv.parsePrice(Stamv.getParam("giaCu")),
 44      };
 45    }
 46  
 47    function render(p) {
 48      document.title = p.name + " | STAMV Perfume";
 49      $("#breadcrumb-name").text(p.name);
 50      $("#product-brand").text(p.brand);
 51      $("#product-name").text(p.name);
 52      $("#product-image").attr({ src: Stamv.root + p.image, alt: (p.brand + " " + p.name).trim() });
 53      refreshPrice();
 54  
 55      if (!$(".detail-calc").length) {
 56        $(".purchase-buttons").after(
 57          $("<p>", { class: "detail-calc" }).append(
 58            $("<a>", { href: Stamv.root + "calculator.html" + (p.id ? "?id=" + encodeURIComponent(p.id) : "") }).text(
 59              "Tính giá đơn hàng chi tiết →"
 60            )
 61          )
 62        );
 63      }
 64      $("#detail-state").empty();
 65      $("#product-detail").prop("hidden", false);
 66    }
 67  
 68    function bindEvents() {
 69      $("#detail-size").on("change", refreshPrice); //tính lại giá
 70  
 71      $("#increase").on("click", function () {
 72        $("#quantity").val(Math.min(20, currentQty() + 1));
 73      });
 74      $("#decrease").on("click", function () {
 75        $("#quantity").val(Math.max(1, currentQty() - 1));
 76      });
 77      $("#quantity").on("change", function () {
 78        $(this).val(currentQty()); // ép về 1–20, tránh NaN
 79      });
 80  
 81      $(".add-cart").on("click", function () {
 82        Stamv.cart.add(product, selectedSize(), currentQty());
 83        Stamv.toast("Đã thêm " + currentQty() + " × " + product.name + " (" + selectedSize() + "ml) vào giỏ hàng.");
 84      });
 85      $(".buy-now").on("click", function () {
 86        Stamv.cart.add(product, selectedSize(), currentQty());
 87        $(".js-open-cart").first().trigger("click");
 88      });
 89    }
 90  
 91    function show(p) {
 92      product = p;
 93      $("#detail-size").val("100ml"); // giá niêm yết là giá chai 100ml (bản gốc để mặc định 50ml)
 94      render(p);
 95      bindEvents();
 96    }
 97  
 98    function init() {
 99      var $state = $("#detail-state");
100      if (!$state.length) {
101        return;
102      }
103  
104      var id = Stamv.getParam("id");
105      if (!id) {
106        var legacy = fromQuery();
107        if (legacy) {
108          show(legacy);
109        } else {
110          $state.append(Stamv.stateBox("error", "Chưa chọn sản phẩm. Hãy quay lại danh mục để chọn một mùi hương."));
111        }
112        return;
113      }
114  
115      $state.append(Stamv.stateBox("loading", "Đang tải thông tin sản phẩm..."));
116      Stamv.loadProducts()
117        .done(function (products) {
118          var found = Stamv.findProduct(products, id);
119          if (!found) {
120            $state.empty().append(Stamv.stateBox("error", "Không tìm thấy sản phẩm này. Có thể liên kết đã cũ."));
121            return;
122          }
123          found.key = found.id;
124          show(found);
125        })
126        .fail(function () {
127          $state.empty().append(Stamv.stateBox("error", "Không tải được dữ liệu sản phẩm. Vui lòng thử lại sau."));
128        });
129    }
130  
131    $(init);
132  })(window, jQuery);
