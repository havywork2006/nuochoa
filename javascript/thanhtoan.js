// thanhtoan.js - Trang Thanh toán: đọc giỏ hàng, kiểm tra thông tin giao hàng, lưu đơn hàng.
// Đơn hàng lưu trong localStorage của trình duyệt (trang Thông tin tài khoản đọc để hiển thị).
(function () { // Tạo hàm tự thực thi để giới hạn phạm vi biến và tránh ảnh hưởng đến mã JavaScript khác.
  "use strict"; // Bật chế độ nghiêm ngặt để hạn chế các lỗi cú pháp và lỗi sử dụng biến.

  var KHOA_GIO = "stamv_cart_v2"; // Khóa dùng để lưu trữ dữ liệu giỏ hàng trong localStorage.
  var KHOA_DON = "stamv_don_hang"; // Khóa dùng để lưu trữ danh sách đơn hàng.
  var PHI_SHIP = 30000; // Phí vận chuyển mặc định là 30.000 đồng.
  var MIEN_PHI_TU = 5000000; // Đơn hàng từ 5.000.000 đồng trở lên được miễn phí vận chuyển.

  function $(id) { // Hàm hỗ trợ lấy phần tử HTML thông qua thuộc tính id.
    return document.getElementById(id); // Trả về phần tử HTML có id tương ứng.
  }

  function docJson(kho, khoa, macDinh) { // Hàm đọc dữ liệu JSON từ localStorage hoặc sessionStorage.
    try { // Bắt đầu khối xử lý ngoại lệ để tránh lỗi khi đọc dữ liệu.
      var tho = kho.getItem(khoa); // Lấy dữ liệu được lưu theo khóa truyền vào.
      return tho ? JSON.parse(tho) : macDinh; // Nếu có dữ liệu thì chuyển JSON thành đối tượng, nếu không thì trả về giá trị mặc định.
    } catch (loi) { // Xử lý trường hợp dữ liệu bị lỗi hoặc không thể phân tích JSON.
      return macDinh; // Trả về giá trị mặc định nếu xảy ra lỗi.
    }
  }

  function dinhDang(so) { // Hàm định dạng số tiền theo cách hiển thị tiền Việt Nam.
    return String(Math.round(so)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ"; // Làm tròn số, thêm dấu chấm phân cách hàng nghìn và nối thêm ký hiệu đồng.
  }

  var gio = docJson(window.localStorage, KHOA_GIO, []); // Đọc danh sách sản phẩm trong giỏ hàng từ localStorage, mặc định là mảng rỗng.
  if (!Array.isArray(gio) || !gio.length) { // Kiểm tra giỏ hàng có phải mảng hợp lệ và có chứa sản phẩm hay không.
    $("tt-trong").hidden = false; // Hiển thị thông báo giỏ hàng đang trống.
    return; // Dừng thực thi nếu không có sản phẩm để thanh toán.
  }
  $("tt-noi-dung").hidden = false; // Hiển thị nội dung chính của trang thanh toán khi giỏ hàng có sản phẩm.

  var phien =
    docJson(window.sessionStorage, "stamv_phien_dang_nhap", null) || // Ưu tiên đọc thông tin phiên đăng nhập từ sessionStorage.
    docJson(window.localStorage, "stamv_phien_dang_nhap", null); // Nếu không có thì tiếp tục đọc từ localStorage.

  var tamTinh = 0; // Khởi tạo biến lưu tổng tiền của các sản phẩm trước khi tính phí vận chuyển.
  gio.forEach(function (d) { // Duyệt qua từng sản phẩm trong giỏ hàng.
    var donGia = d.unitPrice != null ? d.unitPrice : window.Stamv.priceForSize(d.price, d.size); // Lấy đơn giá đã lưu hoặc tính giá theo dung tích sản phẩm.
    tamTinh += donGia * d.qty; // Cộng thành tiền của sản phẩm (đơn giá nhân số lượng) vào tổng tiền tạm tính.
    var li = document.createElement("li"); // Tạo phần tử li để hiển thị một sản phẩm trong danh sách thanh toán.
    var anh = document.createElement("img"); // Tạo phần tử img để hiển thị hình ảnh sản phẩm.
    anh.src = String(d.image || "images/logo.jpg").replace( // Lấy đường dẫn ảnh, nếu không có thì sử dụng ảnh logo mặc định.
      /^assets\/images\//, // Kiểm tra phần đầu đường dẫn có phải là assets/images/ hay không.
      "images/", // Thay assets/images/ bằng images/ để phù hợp với đường dẫn ảnh trên trang.
    );
    anh.alt = ""; // Để trống văn bản thay thế của ảnh.
    var ten = document.createElement("span"); // Tạo phần tử span để chứa tên sản phẩm và thông tin dung tích.
    ten.className = "tt-ten-sp"; // Gán class CSS để định dạng tên sản phẩm.
    ten.textContent = d.name; // Hiển thị tên sản phẩm.
    var nho = document.createElement("small"); // Tạo phần tử small để hiển thị thông tin dung tích và số lượng.
    nho.textContent = d.size + "ml × " + d.qty; // Hiển thị dung tích sản phẩm và số lượng được đặt mua.
    ten.appendChild(nho); // Đưa thông tin dung tích và số lượng vào bên trong phần tử tên sản phẩm.
    var gia = document.createElement("strong"); // Tạo phần tử strong để hiển thị thành tiền của sản phẩm.
    gia.textContent = dinhDang(donGia * d.qty); // Tính và định dạng thành tiền của sản phẩm.
    li.append(anh, ten, gia); // Đưa ảnh, tên sản phẩm và thành tiền vào phần tử li.
    $("tt-ds").appendChild(li); // Thêm sản phẩm vào danh sách hiển thị trên trang thanh toán.
  });
  var phi = tamTinh >= MIEN_PHI_TU ? 0 : PHI_SHIP; // Nếu tổng tiền đạt 5 triệu thì phí ship bằng 0, ngược lại là 30.000 đồng.
  $("tt-tam-tinh").textContent = dinhDang(tamTinh); // Hiển thị tổng tiền sản phẩm trước phí vận chuyển.
  $("tt-phi").textContent = phi ? dinhDang(phi) : "Miễn phí"; // Hiển thị phí vận chuyển hoặc chữ Miễn phí.
  $("tt-tong").textContent = dinhDang(tamTinh + phi); // Hiển thị tổng số tiền khách hàng cần thanh toán.

  // Điền sẵn tên và địa chỉ nếu đã đăng nhập
  if (phien && phien.email) { // Kiểm tra người dùng đã đăng nhập và có email trong thông tin phiên hay chưa.
    $("tt-ten").value = phien.name || ""; // Tự động điền tên người dùng vào ô họ và tên.
    var tk = (docJson(window.localStorage, "stamv_tai_khoan", []) || []).filter( // Đọc danh sách tài khoản và lọc tài khoản theo email đang đăng nhập.
      function (x) { // Hàm kiểm tra từng tài khoản trong danh sách.
        return x.email === phien.email; // Chỉ giữ lại tài khoản có email trùng với email của phiên đăng nhập.
      },
    )[0]; // Lấy tài khoản đầu tiên tìm được.
    if (tk && tk.address) { // Kiểm tra tài khoản tồn tại và đã lưu địa chỉ hay chưa.
      $("tt-dia-chi").value = tk.address; // Tự động điền địa chỉ đã lưu vào ô địa chỉ giao hàng.
    }
  }

  $("tt-form").addEventListener("submit", function (suKien) { // Lắng nghe sự kiện gửi biểu mẫu khi người dùng nhấn nút đặt hàng.
    suKien.preventDefault(); // Ngăn trình duyệt tải lại trang theo hành vi gửi biểu mẫu mặc định.
    var ten = $("tt-ten").value.trim(); // Lấy họ tên và loại bỏ khoảng trắng ở đầu, cuối.
    var sdt = $("tt-sdt").value.replace(/[\s.]/g, ""); // Lấy số điện thoại và loại bỏ khoảng trắng cùng dấu chấm.
    var diaChi = $("tt-dia-chi").value.trim(); // Lấy địa chỉ giao hàng và loại bỏ khoảng trắng ở hai đầu.
    var loi = ""; // Khởi tạo biến lưu thông báo lỗi, ban đầu không có lỗi.
    if (ten.length < 2) { // Kiểm tra họ tên có ít hơn 2 ký tự hay không.
      loi = "Vui lòng nhập họ và tên."; // Gán thông báo yêu cầu người dùng nhập họ tên hợp lệ.
    } else if (!/^(0|\+84)[35789]\d{8}$/.test(sdt)) { // Kiểm tra số điện thoại có đúng định dạng di động Việt Nam được quy định hay không.
      loi = "Số điện thoại chưa đúng định dạng."; // Gán thông báo lỗi nếu số điện thoại không hợp lệ.
    } else if (diaChi.length < 8) { // Kiểm tra địa chỉ có ít hơn 8 ký tự hay không.
      loi = "Vui lòng nhập địa chỉ nhận hàng đầy đủ hơn."; // Yêu cầu người dùng nhập địa chỉ chi tiết hơn.
    }
    $("tt-loi").textContent = loi; // Hiển thị thông báo lỗi trên giao diện.
    if (loi) { // Kiểm tra nếu biến loi đang chứa thông báo lỗi.
      return; // Dừng xử lý, không tiếp tục tạo đơn hàng.
    }

    var ma = "ST" + String(Date.now()).slice(-6); // Tạo mã đơn hàng bằng tiền tố ST và 6 chữ số cuối của thời gian hiện tại.
    var ds = docJson(window.localStorage, KHOA_DON, []); // Đọc danh sách đơn hàng hiện có từ localStorage.
    ds = Array.isArray(ds) ? ds : []; // Đảm bảo dữ liệu đơn hàng là một mảng, nếu không thì khởi tạo mảng rỗng.
    ds.unshift({ // Thêm đơn hàng mới vào đầu danh sách để đơn hàng mới nhất xuất hiện trước.
      id: ma, // Lưu mã đơn hàng.
      email: phien && phien.email ? phien.email : "", // Lưu email người đặt hàng nếu đã đăng nhập, nếu không thì để trống.
      date: new Date().toLocaleDateString("vi-VN"), // Lưu ngày đặt hàng theo định dạng ngày tháng Việt Nam.
      total: dinhDang(tamTinh + phi), // Lưu tổng tiền đơn hàng đã bao gồm phí vận chuyển.
    });
    try { // Bắt đầu khối xử lý lưu dữ liệu và bắt lỗi nếu trình duyệt không cho phép.
      window.localStorage.setItem(KHOA_DON, JSON.stringify(ds)); // Chuyển danh sách đơn hàng thành JSON và lưu vào localStorage.
      window.localStorage.removeItem(KHOA_GIO); // Xóa dữ liệu giỏ hàng sau khi đặt hàng thành công.
    } catch (e) { // Xử lý trường hợp trình duyệt không cho phép lưu hoặc xóa dữ liệu.
      $("tt-loi").textContent = // Hiển thị thông báo lỗi trên giao diện.
        "Trình duyệt đang chặn lưu dữ liệu nên chưa đặt được hàng."; // Thông báo người dùng chưa thể hoàn tất đặt hàng.
      return; // Dừng xử lý nếu thao tác lưu dữ liệu thất bại.
    }

    var cach = document.querySelector('input[name="tt-cach"]:checked').value; // Lấy phương thức thanh toán mà người dùng đã chọn.
    $("tt-xong-noi-dung").textContent = // Bắt đầu thiết lập nội dung thông báo đặt hàng thành công.
      "Mã đơn " + // Hiển thị phần mở đầu của thông báo.
      ma + // Hiển thị mã đơn hàng vừa tạo.
      " • Tổng " + // Thêm nhãn tổng tiền.
      dinhDang(tamTinh + phi) + // Hiển thị tổng tiền cần thanh toán.
      " • " + // Thêm dấu phân cách giữa các thông tin.
      cach + // Hiển thị phương thức thanh toán đã chọn.
      "."; // Kết thúc câu thông báo.
    $("tt-noi-dung").hidden = true; // Ẩn nội dung biểu mẫu thanh toán sau khi đặt hàng thành công.
    $("tt-xong").hidden = false; // Hiển thị khu vực thông báo đặt hàng thành công.
    window.scrollTo(0, 0); // Cuộn trang về vị trí đầu tiên để người dùng nhìn thấy thông báo.
  });
})();
