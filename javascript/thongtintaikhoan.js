// =====================================================
// thongtintaikhoan.js - Trang Thông tin tài khoản (Hồ sơ / Đơn hàng)
// Dữ liệu tài khoản nằm trong localStorage của trình duyệt (mô phỏng, không có máy chủ):
//   stamv_tai_khoan        : danh sách tài khoản { name, email, hash, address, marketing, created }
//   stamv_phien_dang_nhap  : phiên đăng nhập hiện tại { name, email } (sessionStorage hoặc localStorage)
//   stamv_don_hang         : (tùy chọn) danh sách đơn hàng của người dùng, nếu sau này có chức năng đặt hàng
// Không dùng onclick / script nội tuyến (phù hợp CSP của máy chủ).
// =====================================================
(function () { // Tạo hàm tự thực thi để giới hạn phạm vi biến và tránh xung đột với mã JavaScript khác
    "use strict"; // Bật chế độ nghiêm ngặt, giúp phát hiện một số lỗi cú pháp và lỗi sử dụng biến

    var KHOA_TAI_KHOAN = "stamv_tai_khoan"; // Khóa dùng để lưu danh sách tài khoản trong localStorage
    var KHOA_PHIEN = "stamv_phien_dang_nhap"; // Khóa dùng để lưu thông tin phiên đăng nhập
    var KHOA_NGUOI_DUNG = "stamv_current_user"; // Khóa lưu thông tin người dùng hiện tại
    var KHOA_DON_HANG = "stamv_don_hang"; // Khóa dùng để lưu danh sách đơn hàng
    var TRANG_DANG_NHAP = document.body.getAttribute("data-login") || "dangnhap.html"; // Lấy đường dẫn trang đăng nhập từ HTML, mặc định là dangnhap.html

    var phien = null; // Biến lưu phiên đăng nhập hiện tại, gồm name, email và kho lưu trữ
    var henThongBao; // Biến lưu mã hẹn giờ để tự động ẩn thông báo

    function $(id) { // Hàm rút gọn thao tác tìm phần tử HTML theo ID
        return document.getElementById(id); // Trả về phần tử có ID tương ứng
    }

    // -------------------------------------------------
    // Lưu trữ
    // -------------------------------------------------
    function docJson(kho, khoa, macDinh) { // Đọc dữ liệu JSON từ kho lưu trữ theo khóa được cung cấp
        try { // Bắt đầu khối xử lý ngoại lệ khi truy cập hoặc phân tích dữ liệu
            var tho = kho.getItem(khoa); // Lấy chuỗi dữ liệu đang được lưu theo khóa
            return tho ? JSON.parse(tho) : macDinh; // Chuyển chuỗi JSON thành dữ liệu JavaScript hoặc trả về giá trị mặc định nếu chưa có
        } catch (loi) { // Xử lý trường hợp dữ liệu lỗi hoặc trình duyệt không cho phép truy cập bộ nhớ
            return macDinh; // Trả về giá trị mặc định để chương trình tiếp tục hoạt động
        }
    }

    function docPhien() { // Hàm tìm và đọc phiên đăng nhập hiện tại
        var kho = [window.sessionStorage, window.localStorage]; // Tạo danh sách hai kho lưu trữ cần kiểm tra
        for (var i = 0; i < kho.length; i++) { // Duyệt lần lượt sessionStorage và localStorage
            var p = docJson(kho[i], KHOA_PHIEN, null); // Đọc thông tin phiên từ kho hiện tại
            if (p && p.email) { // Kiểm tra phiên tồn tại và có email người dùng
                p.kho = kho[i]; // Gắn kho lưu trữ chứa phiên vào đối tượng phiên
                return p; // Trả về phiên đăng nhập tìm được
            }
        }
        return null; // Trả về null nếu không tìm thấy phiên đăng nhập hợp lệ
    }

    function docTaiKhoan() { // Hàm đọc danh sách tài khoản đã lưu trên trình duyệt
        var ds = docJson(window.localStorage, KHOA_TAI_KHOAN, []); // Lấy danh sách tài khoản, mặc định là mảng rỗng
        return Array.isArray(ds) ? ds : []; // Chỉ trả về dữ liệu nếu đó là mảng, tránh lỗi khi dữ liệu không đúng cấu trúc
    }

    function ghiTaiKhoan(ds) { // Hàm lưu danh sách tài khoản vào localStorage
        try { // Bắt đầu xử lý thao tác lưu để tránh chương trình bị dừng khi có lỗi
            window.localStorage.setItem(KHOA_TAI_KHOAN, JSON.stringify(ds)); // Chuyển danh sách thành JSON và lưu vào trình duyệt
            return true; // Trả về true nếu lưu thành công
        } catch (loi) { // Xử lý lỗi khi trình duyệt chặn hoặc không đủ dung lượng lưu trữ
            return false; // Trả về false nếu không thể lưu dữ liệu
        }
    }

    function timTaiKhoan(ds) { // Hàm tìm tài khoản tương ứng với phiên đăng nhập hiện tại
        return ds.filter(function (tk) { // Lọc danh sách tài khoản theo điều kiện
            return tk.email === phien.email; // Chỉ giữ lại tài khoản có email trùng với email trong phiên
        })[0]; // Lấy tài khoản đầu tiên trong kết quả lọc
    }

    function xoaPhien() { // Hàm xóa thông tin phiên đăng nhập khỏi trình duyệt
        [window.sessionStorage, window.localStorage].forEach(function (kho) { // Duyệt qua cả hai kho lưu trữ
            try { // Bắt lỗi trong trường hợp không thể thao tác với kho lưu trữ
                kho.removeItem(KHOA_PHIEN); // Xóa dữ liệu phiên đăng nhập
                kho.removeItem(KHOA_NGUOI_DUNG); // Xóa dữ liệu người dùng hiện tại
            } catch (loi) { // Bắt lỗi nếu thao tác xóa không thực hiện được
                /* bỏ qua */ // Không thực hiện thêm hành động khi xảy ra lỗi
            }
        });
    }

    function ghiPhien() { // Hàm cập nhật thông tin phiên đăng nhập sau khi sửa hồ sơ
        var du = JSON.stringify({ name: phien.name, email: phien.email }); // Tạo chuỗi JSON chỉ chứa họ tên và email
        try { // Bắt đầu khối xử lý thao tác ghi dữ liệu
            phien.kho.setItem(KHOA_PHIEN, du); // Cập nhật thông tin phiên trong kho đang được sử dụng
            phien.kho.setItem(KHOA_NGUOI_DUNG, du); // Đồng bộ thông tin người dùng hiện tại trong cùng kho
        } catch (loi) { // Xử lý lỗi nếu trình duyệt không cho phép ghi dữ liệu
            /* bỏ qua */ // Bỏ qua lỗi để tránh làm gián đoạn giao diện
        }
    }

    // -------------------------------------------------
    // Thông báo nhỏ
    // -------------------------------------------------
    function thongBao(noiDung, loi) { // Hàm hiển thị thông báo thành công hoặc thông báo lỗi
        var el = $("profile-status"); // Lấy phần tử dùng để hiển thị trạng thái trên trang hồ sơ
        el.textContent = noiDung; // Gán nội dung thông báo vào phần tử
        el.className = "profile-status " + (loi ? "error" : "success"); // Chọn kiểu hiển thị error nếu có lỗi, ngược lại là success
        clearTimeout(henThongBao); // Hủy bộ hẹn giờ cũ để tránh thông báo bị ẩn quá sớm
        henThongBao = setTimeout(function () { // Tạo bộ hẹn giờ tự động ẩn thông báo
            el.className = "profile-status"; // Đưa class về trạng thái mặc định
            el.textContent = ""; // Xóa nội dung thông báo sau khi hết thời gian hiển thị
        }, 3200); // Tự động ẩn thông báo sau 3200 mili giây
    }

    // -------------------------------------------------
    // Hiển thị
    // -------------------------------------------------
    function chuCaiDau(ten) { // Hàm lấy chữ cái đầu tiên trong tên người dùng để hiển thị avatar
        var s = String(ten || "").trim(); // Chuyển tên thành chuỗi và loại bỏ khoảng trắng ở hai đầu
        return s ? s.charAt(0).toUpperCase() : "U"; // Trả về chữ cái đầu viết hoa hoặc chữ U nếu tên trống
    }

    function veHoSo() { // Hàm hiển thị thông tin hồ sơ của người dùng đang đăng nhập
        var tk = timTaiKhoan(docTaiKhoan()) || {}; // Tìm tài khoản trong danh sách, nếu không có thì dùng đối tượng rỗng
        $("display-user-name").textContent = phien.name || "Khách hàng"; // Hiển thị tên người dùng hoặc chữ Khách hàng nếu chưa có tên
        $("display-user-email").textContent = phien.email; // Hiển thị email của tài khoản
        $("profile-avatar-initial").textContent = chuCaiDau(phien.name); // Hiển thị chữ cái đầu tiên của tên trong avatar

        var diaChi = tk.address || ""; // Lấy địa chỉ đã lưu, mặc định là chuỗi rỗng nếu chưa có
        var el = $("display-user-address"); // Lấy phần tử hiển thị địa chỉ trên giao diện
        el.textContent = diaChi || "Chưa có địa chỉ nào được thêm"; // Hiển thị địa chỉ hoặc nội dung thông báo chưa có địa chỉ
        el.classList.toggle("text-muted", !diaChi); // Thêm hoặc bỏ class làm mờ tùy theo việc địa chỉ có tồn tại hay không
        $("btn-address-action").textContent = diaChi ? "Sửa" : "Thêm"; // Đổi nội dung nút thành Sửa hoặc Thêm tùy trạng thái địa chỉ

        $("marketing-toggle").checked = tk.marketing !== false; // Đặt trạng thái nhận email ưu đãi, mặc định bật nếu chưa có thiết lập
    }

    function veDonHang() { // Hàm hiển thị danh sách đơn hàng của người dùng hiện tại
        var ds = docJson(window.localStorage, KHOA_DON_HANG, []); // Đọc danh sách đơn hàng từ localStorage, mặc định là mảng rỗng
        ds = Array.isArray(ds) // Kiểm tra dữ liệu đơn hàng có phải là mảng hay không
            ? ds.filter(function (d) { // Nếu là mảng, lọc các đơn hàng thuộc người dùng hiện tại
                  return d && d.email === phien.email; // Chỉ giữ đơn hàng có email trùng với email đang đăng nhập
              })
            : []; // Nếu dữ liệu không phải mảng thì sử dụng danh sách rỗng
        if (!ds.length) { // Kiểm tra người dùng có đơn hàng nào hay không
            return; // Dừng hàm và giữ nguyên khung thông báo chưa có đơn hàng
        }
        var khung = $("danh-sach-don-hang"); // Lấy khu vực chứa danh sách đơn hàng
        $("khung-don-hang-trong").hidden = true; // Ẩn nội dung thông báo chưa có đơn hàng
        khung.hidden = false; // Hiển thị khu vực danh sách đơn hàng
        khung.textContent = ""; // Xóa nội dung cũ trước khi vẽ danh sách mới
        ds.forEach(function (d) { // Duyệt qua từng đơn hàng của người dùng
            var the = document.createElement("div"); // Tạo thẻ div đại diện cho một đơn hàng
            the.className = "profile-card order-card"; // Gán các class CSS để định dạng thẻ đơn hàng
            var trai = document.createElement("div"); // Tạo phần tử chứa thông tin mã đơn và ngày đặt
            var ma = document.createElement("strong"); // Tạo phần tử in đậm mã đơn hàng
            ma.textContent = "Đơn " + (d.id || ""); // Hiển thị mã đơn hàng, nếu không có ID thì để trống phần mã
            var ngay = document.createElement("div"); // Tạo phần tử hiển thị ngày đặt hàng
            ngay.className = "text-muted"; // Gán class làm mờ phần thông tin ngày
            ngay.textContent = d.date || ""; // Hiển thị ngày đặt hàng nếu có dữ liệu
            trai.append(ma, ngay); // Thêm mã đơn và ngày đặt vào phần tử bên trái
            var phai = document.createElement("div"); // Tạo phần tử chứa giá trị đơn hàng
            phai.className = "card-value"; // Gán class CSS định dạng giá trị đơn hàng
            phai.textContent = d.total || ""; // Hiển thị tổng tiền của đơn hàng nếu có
            the.append(trai, phai); // Ghép phần thông tin bên trái và giá trị bên phải vào thẻ đơn hàng
            khung.appendChild(the); // Thêm thẻ đơn hàng vào danh sách trên giao diện
        });
    }

    // -------------------------------------------------
    // Chuyển tab Đơn hàng / Hồ sơ
    // -------------------------------------------------
    function chuyenMuc(ten) { // Hàm chuyển đổi giữa mục Đơn hàng và mục Hồ sơ
        ["orders", "profile"].forEach(function (m) { // Duyệt qua tên của hai mục giao diện
            $("section-" + m).classList.toggle("active", m === ten); // Chỉ hiển thị phần nội dung có tên trùng với mục được chọn
            $("nav-" + m).classList.toggle("active", m === ten); // Đánh dấu mục điều hướng tương ứng đang được chọn
        });
    }

    // -------------------------------------------------
    // Sửa tên
    // -------------------------------------------------
    function moDongSua(hop, oNhap, giaTri) { // Hàm mở hoặc đóng khu vực chỉnh sửa thông tin
        var dangAn = hop.hidden; // Kiểm tra khu vực chỉnh sửa hiện đang bị ẩn hay không
        hop.hidden = !dangAn; // Đảo ngược trạng thái ẩn/hiện của khu vực chỉnh sửa
        if (dangAn) { // Nếu khu vực vừa được mở
            oNhap.value = giaTri || ""; // Điền giá trị hiện tại vào ô nhập, mặc định là chuỗi rỗng
            oNhap.focus(); // Đưa con trỏ vào ô nhập để người dùng chỉnh sửa ngay
        }
    }

    function luuTen() { // Hàm kiểm tra và lưu họ tên mới của người dùng
        var ten = $("input-edit-name").value.replace(/\s+/g, " ").trim(); // Lấy tên, gộp nhiều khoảng trắng thành một và xóa khoảng trắng hai đầu
        if (ten.length < 2) { // Kiểm tra tên có ít nhất 2 ký tự hay không
            return thongBao("Họ và tên cần có ít nhất 2 ký tự.", true); // Hiển thị thông báo lỗi nếu tên không hợp lệ
        }
        var ds = docTaiKhoan(); // Đọc danh sách tài khoản từ localStorage
        var tk = timTaiKhoan(ds); // Tìm tài khoản tương ứng với phiên đăng nhập
        if (tk) { // Kiểm tra tài khoản có tồn tại trong danh sách hay không
            tk.name = ten; // Cập nhật họ tên mới cho tài khoản
            if (!ghiTaiKhoan(ds)) { // Thử lưu danh sách tài khoản sau khi cập nhật
                return thongBao("Trình duyệt đang chặn lưu dữ liệu nên chưa cập nhật được.", true); // Thông báo nếu thao tác lưu thất bại
            }
        }
        phien.name = ten; // Cập nhật họ tên mới trong phiên đăng nhập hiện tại
        ghiPhien(); // Lưu lại thông tin phiên sau khi thay đổi họ tên
        $("edit-name-box").hidden = true; // Đóng khu vực chỉnh sửa họ tên
        veHoSo(); // Vẽ lại thông tin hồ sơ để hiển thị tên mới
        thongBao("Đã cập nhật họ và tên."); // Hiển thị thông báo cập nhật thành công
    }

    // -------------------------------------------------
    // Sửa địa chỉ
    // -------------------------------------------------
    function luuDiaChi() { // Hàm kiểm tra và lưu địa chỉ mới của người dùng
        var diaChi = $("input-edit-address").value.replace(/\s+/g, " ").trim(); // Lấy địa chỉ, chuẩn hóa khoảng trắng và loại bỏ khoảng trắng hai đầu
        if (diaChi.length < 8) { // Kiểm tra địa chỉ có đủ độ dài tối thiểu hay không
            return thongBao("Địa chỉ cần ghi rõ hơn (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành).", true); // Yêu cầu người dùng nhập địa chỉ chi tiết hơn
        }
        var ds = docTaiKhoan(); // Đọc danh sách tài khoản hiện có
        var tk = timTaiKhoan(ds); // Tìm tài khoản của người dùng đang đăng nhập
        if (!tk) { // Kiểm tra tài khoản có tồn tại hay không
            return thongBao("Không tìm thấy tài khoản trên trình duyệt này.", true); // Thông báo nếu không tìm thấy tài khoản
        }
        tk.address = diaChi.slice(0, 200); // Gán địa chỉ mới và giới hạn tối đa 200 ký tự
        if (!ghiTaiKhoan(ds)) { // Kiểm tra thao tác lưu địa chỉ vào localStorage
            return thongBao("Trình duyệt đang chặn lưu dữ liệu nên chưa lưu được địa chỉ.", true); // Thông báo nếu không thể lưu địa chỉ
        }
        $("edit-address-box").hidden = true; // Đóng khu vực chỉnh sửa địa chỉ
        veHoSo(); // Cập nhật lại phần hiển thị hồ sơ
        thongBao("Đã lưu địa chỉ."); // Hiển thị thông báo lưu địa chỉ thành công
    }

    // -------------------------------------------------
    // Tùy chọn tiếp thị
    // -------------------------------------------------
    function luuTiepThi() { // Hàm lưu lựa chọn nhận hoặc không nhận email ưu đãi
        var ds = docTaiKhoan(); // Đọc danh sách tài khoản hiện có
        var tk = timTaiKhoan(ds); // Tìm tài khoản của người dùng hiện tại
        if (tk) { // Kiểm tra tài khoản có tồn tại hay không
            tk.marketing = $("marketing-toggle").checked; // Cập nhật trạng thái bật/tắt nhận email tiếp thị theo checkbox
            ghiTaiKhoan(ds); // Lưu thay đổi vào localStorage
        }
        thongBao($("marketing-toggle").checked ? "Đã bật nhận email ưu đãi." : "Đã tắt nhận email ưu đãi."); // Hiển thị thông báo theo trạng thái lựa chọn hiện tại
    }

    // -------------------------------------------------
    // Đăng xuất
    // -------------------------------------------------
    function dangXuat() { // Hàm xử lý thao tác đăng xuất khỏi tài khoản
        xoaPhien(); // Xóa thông tin phiên đăng nhập trong sessionStorage và localStorage
        window.location.href = TRANG_DANG_NHAP; // Chuyển người dùng về trang đăng nhập
    }

    // -------------------------------------------------
    // Khởi động
    // -------------------------------------------------
    phien = docPhien(); // Kiểm tra và lấy phiên đăng nhập khi trang được tải
    if (!phien) { // Nếu không tìm thấy phiên đăng nhập hợp lệ
        window.location.replace(TRANG_DANG_NHAP); // Chuyển về trang đăng nhập và không giữ trang hồ sơ trong lịch sử điều hướng
        return; // Dừng thực thi phần còn lại của chương trình
    }

    $("nav-orders").addEventListener("click", function () { chuyenMuc("orders"); }); // Chuyển sang mục Đơn hàng khi người dùng nhấn điều hướng
    $("nav-profile").addEventListener("click", function () { chuyenMuc("profile"); }); // Chuyển sang mục Hồ sơ khi người dùng nhấn điều hướng
    $("btn-edit-name").addEventListener("click", function () { // Gắn sự kiện mở khu vực chỉnh sửa họ tên
        moDongSua($("edit-name-box"), $("input-edit-name"), phien.name); // Mở ô sửa tên và điền tên hiện tại
    });
    $("btn-cancel-name").addEventListener("click", function () { $("edit-name-box").hidden = true; }); // Đóng khu vực sửa tên khi nhấn Hủy
    $("btn-save-name").addEventListener("click", luuTen); // Gọi hàm lưu tên khi nhấn nút Lưu
    $("btn-address-action").addEventListener("click", function () { // Gắn sự kiện mở khu vực thêm hoặc sửa địa chỉ
        var tk = timTaiKhoan(docTaiKhoan()) || {}; // Lấy tài khoản hiện tại, dùng đối tượng rỗng nếu không tìm thấy
        moDongSua($("edit-address-box"), $("input-edit-address"), tk.address); // Mở ô nhập địa chỉ và điền địa chỉ hiện có
    });
    $("btn-cancel-address").addEventListener("click", function () { $("edit-address-box").hidden = true; }); // Đóng khu vực sửa địa chỉ khi nhấn Hủy
    $("btn-save-address").addEventListener("click", luuDiaChi); // Gọi hàm lưu địa chỉ khi nhấn nút Lưu
    $("marketing-toggle").addEventListener("change", luuTiepThi); // Lưu ngay lựa chọn tiếp thị khi trạng thái checkbox thay đổi
    $("btn-logout").addEventListener("click", dangXuat); // Gọi hàm đăng xuất khi nhấn nút đăng xuất trong hồ sơ
    $("btn-logout-all").addEventListener("click", dangXuat); // Gọi hàm đăng xuất khi nhấn nút đăng xuất ở vị trí khác

    // Nhấn Enter trong ô nhập = lưu
    $("input-edit-name").addEventListener("keydown", function (e) { // Theo dõi thao tác nhấn phím trong ô nhập họ tên
        if (e.key === "Enter") luuTen(); // Nếu nhấn Enter thì gọi hàm lưu họ tên
    });
    $("input-edit-address").addEventListener("keydown", function (e) { // Theo dõi thao tác nhấn phím trong ô nhập địa chỉ
        if (e.key === "Enter") luuDiaChi(); // Nếu nhấn Enter thì gọi hàm lưu địa chỉ
    });

    veHoSo(); // Hiển thị thông tin hồ sơ sau khi xác nhận người dùng đã đăng nhập
    veDonHang(); // Hiển thị danh sách đơn hàng tương ứng với tài khoản hiện tại
})(); // Kết thúc và thực thi hàm tự gọi (IIFE)
