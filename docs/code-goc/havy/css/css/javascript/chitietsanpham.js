// LẤY THÔNG TIN SẢN PHẨM TỪ ĐƯỜNG DẪN
const params = new URLSearchParams(window.location.search);

// Lấy dữ liệu sản phẩm
const ten = params.get("ten");
const thuongHieu = params.get("thuongHieu");
const hinhAnh = params.get("hinhAnh");
const gia = params.get("gia");
const giaCu = params.get("giaCu");

// Hiển thị thông tin lên trang chi tiết
if (ten) {
  document.getElementById("product-name").textContent = ten;
  document.getElementById("breadcrumb-name").textContent = ten;
}

if (thuongHieu) {
  document.getElementById("product-brand").textContent = thuongHieu;
}

if (hinhAnh) {
  document.getElementById("product-image").src = hinhAnh;
  document.getElementById("product-image").alt = ten || "Nước hoa";
}

if (gia) {
  document.getElementById("product-price").textContent = gia;
}

if (giaCu) {
  document.getElementById("product-old-price").textContent = giaCu;
}

// NÚT TĂNG GIẢM SỐ LƯỢNG
const quantity = document.getElementById("quantity");

document.getElementById("increase").addEventListener("click", function () {
  quantity.value = Number(quantity.value) + 1;
});

document.getElementById("decrease").addEventListener("click", function () {
  if (Number(quantity.value) > 1) {
    quantity.value = Number(quantity.value) - 1;
  }
});

// KHÔNG CHO NHẬP SỐ LƯỢNG NHỎ HƠN 1
quantity.addEventListener("change", function () {
  if (Number(quantity.value) < 1 || !Number.isFinite(Number(quantity.value))) {
    quantity.value = 1;
  }
});
