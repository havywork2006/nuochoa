// =====================================================
// dangnhap.js - Trang Tài khoản (Đăng nhập / Đăng ký)
// Website tĩnh, không có máy chủ: tài khoản được lưu trong localStorage của trình duyệt
// (mô phỏng cho bài tập). Mật khẩu KHÔNG lưu dạng chữ thường mà lưu mã băm SHA-256.
// Không dùng onclick / script nội tuyến để phù hợp chính sách bảo mật (CSP) của máy chủ.
// =====================================================
(function () { // khai báo không gian hoạt động của các biến tránh ảnh hưởng đến các file JS khác
    "use strict"; 

// khai báo sẵn các khóa dự trữ
    var KHOA_TAI_KHOAN = "stamv_tai_khoan";
    var KHOA_PHIEN = "stamv_phien_dang_nhap";
    var TRANG_CHU = document.body.getAttribute("data-home") || "index.html";

    var hopThongBao = document.getElementById("alert-message");
    var formDangNhap = document.getElementById("form-login");
    var formDangKy = document.getElementById("form-register");
    var tabDangNhap = document.getElementById("tab-login");
    var tabDangKy = document.getElementById("tab-register");
    var henChuyenTrang; // Chỉ khi nào người dùng bấm đăng nhập thành công thì hàm setTimeout mới chạy và gán mã ID đó vào biến này

    // -------------------------------------------------
    // Lưu trữ (an toàn khi localStorage bị chặn)
    // -------------------------------------------------
    function docTaiKhoan() {  //lấy danh sách toàn bộ tài khoản đã đăng ký từ localStorage ra để kiểm tra hoặc thêm tài khoản mới
        try {
            var ds = JSON.parse(window.localStorage.getItem(KHOA_TAI_KHOAN) || "[]"); // lấy danh sách toàn bộ tài khoản đã được đăng ký tè localstorage
            return Array.isArray(ds) ? ds : []; //khi khách hàng mới lần đầu vào web trả về null
        } catch (loi) { 
            return []; // thay vì báo lỗi hàm trả về rỗng
        }
    }

    function ghiTaiKhoan(ds) { //lưu danh sách tài khoản vào bộ nhớ
        try {                                                                 // local.stItem ghi đè lên dữ liệu cũ bằng danh sách mới nhất đã thêm tài khoản
            window.localStorage.setItem(KHOA_TAI_KHOAN, JSON.stringify(ds)); // JSON.stringify(ds) biến đổi dữ liệu thành dạng chuỗi
            return true; // thành công
        } catch (loi) {
            return false; // báo lỗi
        }
    }

    function docPhien() { //kiểm tra xem hiện tại có tài khoản nào đang đăng nhập hay không
        try {
            var tho = window.sessionStorage.getItem(KHOA_PHIEN) || window.localStorage.getItem(KHOA_PHIEN); // sessionstorage dành cho phiên tạm thời khi người dùng không chọn ghi nhớ đăng nhập
            return tho ? JSON.parse(tho) : null; //hàm JSON.parse(tho) dịch chuỗi dữ liệu thành một đối tượng JavaScript chứa tên và email người dùng.   //localstorage dành cho phiên dài hạn khi người dùng có chọn ghi nhớ đăng nhập
        } catch (loi) { 
            return null; //chưa có ai đăng nhập
        }
    }

    function ghiPhien(nguoiDung, nho) { //lưu thông tin phiên đăng nhập của người dùng hiện tại
        var du = JSON.stringify({ name: nguoiDung.name, email: nguoiDung.email }); //du = dữ liệu
        try {
            window.sessionStorage.removeItem(KHOA_PHIEN);   // xóa sạch phiên đăng nhập trước đó 
            window.localStorage.removeItem(KHOA_PHIEN);
            window.sessionStorage.removeItem("stamv_current_user");
            window.localStorage.removeItem("stamv_current_user");
            var kho = nho ? window.localStorage : window.sessionStorage;  //nếu người dùng ghi nhớ phiên đăng nhâp kho sẽ tới localstorage (giữ đăng nhập ngay cả khi tắt trình duyệt)
            kho.setItem(KHOA_PHIEN, du); //ghi thông tin phiên đăng nhập vào đúng bộ nhớ trình duyệt 
            kho.setItem("stamv_current_user", du); // khóa dùng chung với thanh tìm kiếm / header
        } catch (loi) {
            /* không lưu được thì chỉ mất trạng thái khi tải lại trang */
        }
    }

    function xoaPhien() { //đăng xuất 
        try {
            window.sessionStorage.removeItem(KHOA_PHIEN);
            window.localStorage.removeItem(KHOA_PHIEN);
            window.sessionStorage.removeItem("stamv_current_user"); 
            window.localStorage.removeItem("stamv_current_user");
        } catch (loi) {
            /* bỏ qua */
        }
    }

    // -------------------------------------------------
    // Mã băm mật khẩu
    // -------------------------------------------------
    function bamDonGian(chuoi) {
        var h = 5381;
        for (var i = 0; i < chuoi.length; i++) { //Duyệt qua lần lượt từng ký tự một trong chuỗi đầu vào
            h = ((h << 5) + h + chuoi.charCodeAt(i)) | 0; //Công thức nhân 33 và cộng mã ký tự
        }
        return "d" + (h >>> 0).toString(16); //Định dạng chuỗi đầu ra, gắn thêm "d" để phân biệt rõ ràng đây là chuỗi băm tạo ra từ hàm dự phòng chứ ko phải 256
    }

    function bamMatKhau(email, matKhau) {
        var chuoi = "stamv|" + email + "|" + matKhau; //Thay vì chỉ băm mỗi mật khẩu, code ghép thêm tiền tố thương hiệu "stamv" và chính email của người dùng ngăn cách bởi dấu |
        if (window.crypto && window.crypto.subtle && window.TextEncoder) { //Đảm bảo trình duyệt có hỗ trợ sẵn bộ công cụ mã hóa Web Crypto API và bộ chuyển đổi văn bản sang byte trước khi gọi làm
            return window.crypto.subtle
                .digest("SHA-256", new TextEncoder().encode(chuoi)) //Băm SHA-256 và chuyển sang chuỗi Hex
                .then(function (buf) {
                    return Array.prototype.map
                        .call(new Uint8Array(buf), function (b) {
                            return ("0" + b.toString(16)).slice(-2);
                        })
                        .join("");
                })
                .catch(function () {
                    return bamDonGian(chuoi);
                });
        }
        return Promise.resolve(bamDonGian(chuoi));
    }

    // -------------------------------------------------
    // Thông báo + chuyển tab
    // -------------------------------------------------
function hienThongBao(loai, noiDung) { // Hàm hiển thị thông báo theo loại và nội dung được truyền vào
    hopThongBao.className = "alert-box " + loai; // Gán class để xác định kiểu thông báo (success hoặc error)
    hopThongBao.textContent = noiDung; // Hiển thị nội dung thông báo lên giao diện
    hopThongBao.setAttribute("role", loai === "error" ? "alert" : "status"); // Thiết lập vai trò thông báo để hỗ trợ trình đọc màn hình
}

function anThongBao() { // Hàm ẩn thông báo hiện tại
    hopThongBao.className = "alert-box"; // Đưa class về trạng thái mặc định
    hopThongBao.textContent = ""; // Xóa nội dung thông báo
}

function chuyenTab(ten) { // Hàm chuyển đổi giữa hai tab dựa trên tên được truyền vào
    var dangNhap = ten === "login"; // Kiểm tra tab được chọn có phải là Đăng nhập hay không
    formDangNhap.classList.toggle("active", dangNhap); // Hiển thị form đăng nhập nếu dangNhap là true
    formDangKy.classList.toggle("active", !dangNhap); // Hiển thị form đăng ký nếu dangNhap là false
    tabDangNhap.classList.toggle("active", dangNhap); // Đánh dấu tab đăng nhập đang được chọn
    tabDangKy.classList.toggle("active", !dangNhap); // Đánh dấu tab đăng ký đang được chọn
    tabDangNhap.setAttribute("aria-selected", dangNhap ? "true" : "false"); // Cập nhật trạng thái lựa chọn của tab đăng nhập
    tabDangKy.setAttribute("aria-selected", dangNhap ? "false" : "true"); // Cập nhật trạng thái lựa chọn của tab đăng ký
    anThongBao(); // Xóa thông báo cũ khi chuyển tab
}

// -------------------------------------------------
// Kiểm tra dữ liệu
// -------------------------------------------------
var MAU_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // Biểu thức chính quy dùng để kiểm tra định dạng email

function chuanHoaEmail(chu) { // Hàm chuẩn hóa địa chỉ email
    return String(chu || "").trim().toLowerCase(); // Chuyển thành chuỗi, loại bỏ khoảng trắng hai đầu và chuyển về chữ thường
}

// -------------------------------------------------
// Đăng ký
// -------------------------------------------------
function xuLyDangKy(suKien) { // Hàm xử lý khi người dùng gửi biểu mẫu đăng ký
    suKien.preventDefault(); // Ngăn trình duyệt tải lại trang khi gửi biểu mẫu

    var ten = document.getElementById("reg-name").value.replace(/\s+/g, " ").trim(); // Lấy họ tên, chuẩn hóa khoảng trắng giữa các từ
    var email = chuanHoaEmail(document.getElementById("reg-email").value); // Lấy và chuẩn hóa email
    var matKhau = document.getElementById("reg-password").value; // Lấy mật khẩu người dùng nhập
    var xacNhan = document.getElementById("reg-confirm").value; // Lấy mật khẩu xác nhận

    if (ten.length < 2) { // Kiểm tra họ tên có ít nhất 2 ký tự hay không
        return hienThongBao("error", "Họ và tên cần có ít nhất 2 ký tự."); // Hiển thị lỗi nếu họ tên không hợp lệ
    }

    if (!MAU_EMAIL.test(email)) { // Kiểm tra email có đúng định dạng hay không
        return hienThongBao("error", "Email chưa đúng định dạng (ví dụ: ten@gmail.com)."); // Thông báo lỗi nếu email sai
    }

    if (matKhau.length < 6) { // Kiểm tra mật khẩu có tối thiểu 6 ký tự hay không
        return hienThongBao("error", "Mật khẩu cần tối thiểu 6 ký tự."); // Thông báo lỗi nếu mật khẩu quá ngắn
    }

    if (matKhau !== xacNhan) { // So sánh mật khẩu và mật khẩu xác nhận
        return hienThongBao("error", "Mật khẩu xác nhận chưa khớp."); // Thông báo nếu hai mật khẩu không giống nhau
    }

    var ds = docTaiKhoan(); // Lấy danh sách tài khoản đã được lưu
    var daCo = ds.some(function (tk) { // Kiểm tra trong danh sách có tài khoản sử dụng email này hay chưa
        return tk.email === email; // Trả về true nếu tìm thấy email trùng khớp
    });

    if (daCo) { // Kiểm tra email đã tồn tại hay chưa
        return hienThongBao("error", "Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập."); // Thông báo nếu email đã được sử dụng
    }

    bamMatKhau(email, matKhau).then(function (bam) { // Mã hóa mật khẩu và thực hiện các bước tiếp theo khi hoàn tất
        ds.push({ name: ten, email: email, hash: bam, created: new Date().toISOString() }); // Thêm tài khoản mới vào danh sách
        if (!ghiTaiKhoan(ds)) { // Kiểm tra thao tác lưu tài khoản có thành công hay không
            return hienThongBao("error", "Trình duyệt đang chặn lưu dữ liệu nên chưa tạo được tài khoản."); // Thông báo nếu không thể lưu dữ liệu
        }
        formDangKy.reset(); // Xóa dữ liệu trong biểu mẫu đăng ký
        chuyenTab("login"); // Chuyển sang tab đăng nhập sau khi đăng ký thành công
        document.getElementById("login-email").value = email; // Tự động điền email vừa đăng ký vào form đăng nhập
        hienThongBao("success", "Tạo tài khoản thành công! Hãy đăng nhập."); // Hiển thị thông báo đăng ký thành công
        document.getElementById("login-password").focus(); // Đưa con trỏ đến ô nhập mật khẩu
    });
}
    // -------------------------------------------------
// Đăng nhập
// -------------------------------------------------
function xuLyDangNhap(suKien) { // Hàm xử lý khi người dùng gửi biểu mẫu đăng nhập
    suKien.preventDefault(); // Ngăn trình duyệt tải lại trang khi gửi biểu mẫu

    var email = chuanHoaEmail(document.getElementById("login-email").value); // Lấy và chuẩn hóa email
    var matKhau = document.getElementById("login-password").value; // Lấy mật khẩu người dùng nhập
    var nho = document.getElementById("remember-me").checked; // Kiểm tra người dùng có chọn ghi nhớ đăng nhập hay không

    if (!MAU_EMAIL.test(email) || !matKhau) { // Kiểm tra email hợp lệ và mật khẩu không được để trống
        return hienThongBao("error", "Vui lòng nhập email hợp lệ và mật khẩu."); // Hiển thị thông báo nếu dữ liệu không hợp lệ
    }

    var tk = docTaiKhoan().filter(function (x) { // Lọc danh sách tài khoản theo email người dùng nhập
        return x.email === email; // Giữ lại tài khoản có email trùng khớp
    })[0]; // Lấy tài khoản đầu tiên tìm được trong kết quả lọc

    if (!tk) { // Kiểm tra có tìm thấy tài khoản hay không
        return hienThongBao("error", "Email chưa được đăng ký. Hãy tạo tài khoản mới."); // Thông báo nếu tài khoản chưa tồn tại
    }

    bamMatKhau(email, matKhau).then(function (bam) { // Mã hóa mật khẩu nhập vào để đối chiếu với dữ liệu đã lưu
        if (bam !== tk.hash) { // So sánh mật khẩu sau mã hóa với mật khẩu đã lưu
            return hienThongBao("error", "Mật khẩu chưa đúng. Vui lòng thử lại."); // Thông báo nếu mật khẩu không chính xác
        }

        ghiPhien(tk, nho); // Lưu thông tin phiên đăng nhập và trạng thái ghi nhớ
        hienThongBao("success", "Đăng nhập thành công! Đang chuyển về trang chủ..."); // Hiển thị thông báo đăng nhập thành công
        clearTimeout(henChuyenTrang); // Hủy bộ đếm thời gian chuyển trang trước đó nếu có
        henChuyenTrang = setTimeout(function () { // Thiết lập thời gian chờ trước khi chuyển trang
            window.location.href = TRANG_CHU; // Chuyển người dùng về trang chủ
        }, 900); // Thực hiện chuyển trang sau 900 mili giây
    });
}

// -------------------------------------------------
// Đã đăng nhập: hiện tên và nút đăng xuất
// -------------------------------------------------
function hienDaDangNhap(phien) { // Hàm hiển thị giao diện khi người dùng đã đăng nhập
    formDangNhap.classList.remove("active"); // Ẩn biểu mẫu đăng nhập
    formDangKy.classList.remove("active"); // Ẩn biểu mẫu đăng ký
    document.querySelector(".auth-tabs").style.display = "none"; // Ẩn khu vực chuyển đổi giữa hai tab
    hienThongBao("success", "Xin chào " + phien.name + "! Bạn đang đăng nhập bằng " + phien.email + "."); // Hiển thị lời chào và email tài khoản

    var khung = document.createElement("div"); // Tạo phần tử div làm khung chứa các nút chức năng
    khung.id = "khung-dang-xuat"; // Đặt ID cho khung vừa tạo

    var ve = document.createElement("a"); // Tạo liên kết quay về trang chủ
    ve.className = "btn-submit"; // Gán class CSS cho liên kết
    ve.href = TRANG_CHU; // Thiết lập đường dẫn đến trang chủ
    ve.textContent = "TIẾP TỤC MUA SẮM"; // Thiết lập nội dung hiển thị
    ve.style.display = "block"; // Hiển thị liên kết dưới dạng khối
    ve.style.textAlign = "center"; // Căn giữa nội dung liên kết
    ve.style.textDecoration = "none"; // Loại bỏ gạch chân của liên kết
    ve.style.marginBottom = "12px"; // Tạo khoảng cách phía dưới liên kết

    var ho = document.createElement("a"); // Tạo liên kết đến trang thông tin tài khoản
    ho.className = "btn-social"; // Gán class CSS cho liên kết
    ho.href = "thongtintaikhoan.html"; // Thiết lập đường dẫn đến trang thông tin tài khoản
    ho.textContent = "Thông tin tài khoản"; // Thiết lập nội dung hiển thị
    ho.style.width = "100%"; // Thiết lập chiều rộng bằng 100% khung chứa
    ho.style.marginBottom = "12px"; // Tạo khoảng cách phía dưới liên kết
    ho.style.textDecoration = "none"; // Loại bỏ gạch chân của liên kết

    var thoat = document.createElement("button"); // Tạo nút đăng xuất
    thoat.type = "button"; // Xác định đây là nút thông thường, không gửi biểu mẫu
    thoat.className = "btn-social"; // Gán class CSS cho nút
    thoat.style.width = "100%"; // Thiết lập chiều rộng nút bằng 100% khung chứa
    thoat.textContent = "Đăng xuất"; // Thiết lập nội dung hiển thị trên nút

    thoat.addEventListener("click", function () { // Gắn sự kiện khi người dùng nhấn nút đăng xuất
        xoaPhien(); // Xóa thông tin phiên đăng nhập
        window.location.reload(); // Tải lại trang để cập nhật giao diện sau khi đăng xuất
    });

    khung.appendChild(ve); // Thêm nút tiếp tục mua sắm vào khung
    khung.appendChild(ho); // Thêm nút thông tin tài khoản vào khung
    khung.appendChild(thoat); // Thêm nút đăng xuất vào khung
    document.querySelector(".auth-container").appendChild(khung); // Đưa toàn bộ khung chức năng vào giao diện đăng nhập
}

// -------------------------------------------------
// Gắn sự kiện
// -------------------------------------------------
tabDangNhap.addEventListener("click", function () { chuyenTab("login"); }); // Chuyển sang tab đăng nhập khi người dùng nhấn vào tab
tabDangKy.addEventListener("click", function () { chuyenTab("register"); }); // Chuyển sang tab đăng ký khi người dùng nhấn vào tab
formDangNhap.addEventListener("submit", xuLyDangNhap); // Gọi hàm xử lý đăng nhập khi gửi biểu mẫu
formDangKy.addEventListener("submit", xuLyDangKy); // Gọi hàm xử lý đăng ký khi gửi biểu mẫu


// -------------------------------------------------
// Chức năng ẩn/ hiện mật khẩu
// -------------------------------------------------
Array.prototype.forEach.call(document.querySelectorAll(".toggle-password"), function (bieuTuong) { // Duyệt qua tất cả biểu tượng hiện hoặc ẩn mật khẩu
    bieuTuong.setAttribute("role", "button"); // Xác định biểu tượng có vai trò như một nút bấm
    bieuTuong.setAttribute("tabindex", "0"); // Cho phép người dùng di chuyển đến biểu tượng bằng phím Tab
    bieuTuong.setAttribute("aria-label", "Hiện hoặc ẩn mật khẩu"); // Cung cấp mô tả cho trình đọc màn hình

    function doi() { // Hàm thay đổi trạng thái hiển thị mật khẩu
        var o = document.getElementById(bieuTuong.getAttribute("data-target")); // Lấy ô nhập mật khẩu tương ứng thông qua thuộc tính data-target
        if (!o) { // Kiểm tra ô nhập mật khẩu có tồn tại hay không
            return; // Dừng hàm nếu không tìm thấy ô nhập
        }

        var an = o.type === "password"; // Kiểm tra mật khẩu hiện đang bị ẩn hay không
        o.type = an ? "text" : "password"; // Chuyển kiểu nhập giữa text và password
        bieuTuong.classList.toggle("fa-eye", !an); // Hiển thị biểu tượng con mắt mở khi mật khẩu đang hiện
        bieuTuong.classList.toggle("fa-eye-slash", an); // Hiển thị biểu tượng con mắt gạch khi mật khẩu đang ẩn
    }

    bieuTuong.addEventListener("click", doi); // Gọi hàm đổi trạng thái khi nhấn vào biểu tượng
    bieuTuong.addEventListener("keydown", function (suKien) { // Gắn sự kiện khi người dùng nhấn phím trên biểu tượng
        if (suKien.key === "Enter" || suKien.key === " ") { // Kiểm tra người dùng nhấn Enter hoặc phím Space
            suKien.preventDefault(); // Ngăn hành vi mặc định của phím Space
            doi(); // Thực hiện hiện hoặc ẩn mật khẩu
        }
    });
});
