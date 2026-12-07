// Đường dẫn video tương ứng cho từng thương hiệu
const dulieuthuonghieu = { // hàm const (giống declare) dùng để khai báo hằng số vì thế không thể thay đổi giá trị của nó sau khi đã được gán
  gucci: "Videonen/gucci.mp4", // lưu đường dẫn video cho thương hiệu Gucci
  chanel: "Videonen/chanel.mp4",
  dior: "Videonen/dior.mp4",
  tomford: "Videonen/tomford.mp4",
  ysl: "Videonen/ysl.mp4"
};

// Lấy danh sách các phần tử HTML, những phần tử nào thay đổi thì lấy
const danhsachnuttab = document.querySelectorAll('.nut-tab'); // tìm và lấy tất cả các phần tử có class là 'nut-tab' và lưu vào 1 danh sách 
const videonenEl = document.getElementById('video-nen-thuong-hieu'); // tìm và lấy phần tử video có id là 'video-nen-thuong-hieu' và lưu vào biến videonenEl
const danhsachnhomsanpham = document.querySelectorAll('.danh-sach-san-pham'); // tìm và lấy tất cả các phần tử có class là 'danh-sach-san-pham' và lưu vào 1 danh sách 

// Click chuyển đổi tab
danhsachnuttab.forEach(nut => { // dùng vòng lặp forEach để duyệt qua từng phần tử trong danh sách danhsachnuttab và thực hiện hành động khi click vào từng nút
  nut.addEventListener('click', () => { // click vào từng nút
    const mathuonghieu = nut.getAttribute('data-brand');

    // 1. Đổi background của nút tab được chọn và bỏ chọn các nút khác
    danhsachnuttab.forEach(item => item.classList.remove('dang-chon'));
    nut.classList.add('dang-chon');

    // 2. Chuyển video tương ứng 
    if (dulieuthuonghieu[mathuonghieu] && videonenEl) { // kiểm tra xem có tồn tại đường dẫn video cho thương hiệu được chọn 
      videonenEl.src = dulieuthuonghieu[mathuonghieu];  // và phần tử video có tồn tại hay không nếu có thì gán đường dẫn video tương ứng cho phần tử video
      videonenEl.play(); //video sẽ được phát ngay lập túc
    }

    // 3. Đổi danh sách sản phẩm bên dưới
    danhsachnhomsanpham.forEach(nhom => nhom.classList.remove('dang-chon')); //quét qua dssp và xóa bỏ nút đang được chọn khỏi tất cả
    const nhomSanPhamHienTai = document.getElementById(`san-pham-${mathuonghieu}`); // dấu ` dùng để ghép chuỗi 
    if (nhomSanPhamHienTai) {
      nhomSanPhamHienTai.classList.add('dang-chon'); // nếu tìm thấy khối đó thì gắn "đang chọn"
    }
  });
});