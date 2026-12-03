/* =====================================================
   XỬ LÝ CHUYỂN TAB, ĐĂNG NHẬP & ĐĂNG KÝ (dangnhap.js)
===================================================== */

function showAlert(message, type) {
  const alertBox = document.getElementById("alert-message");
  if (!alertBox) return;
  alertBox.textContent = message;
  alertBox.className = "alert-box " + type;
}

// Chuyển đổi qua lại giữa Tab Đăng nhập + Đăng ký
function switchTab(tab) {
  const alertBox = document.getElementById("alert-message");
  if (alertBox) alertBox.className = "alert-box";

  document.getElementById("tab-login")?.classList.toggle("active", tab === "login");
  document.getElementById("tab-register")?.classList.toggle("active", tab === "register");
  document.getElementById("form-login")?.classList.toggle("active", tab === "login");
  document.getElementById("form-register")?.classList.toggle("active", tab === "register");
}

// Ẩn / hiện mật khẩu
function togglePassword(inputId, icon) {
  const input = document.getElementById(inputId);
  if (!input) return;

  if (input.type === "password") {
    input.type = "text";
    icon.classList.replace("fa-eye", "fa-eye-slash");
  } else {
    input.type = "password";
    icon.classList.replace("fa-eye-slash", "fa-eye");
  }
}

// Xử lý Đăng ký
function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const confirm = document.getElementById("reg-confirm").value;

  if (password !== confirm) {
    showAlert("Mật khẩu xác nhận không khớp!", "error");
    return;
  }

  const newUser = { name, email, password, address: "", marketing: true };
  localStorage.setItem("stamv_account", JSON.stringify(newUser));
  showAlert("Đăng ký thành công! Đang chuyển sang đăng nhập...", "success");

  setTimeout(() => {
    switchTab("login");
    const loginEmail = document.getElementById("login-email");
    if (loginEmail) loginEmail.value = email;
  }, 900);
}

// Xử lý Đăng nhập -> Mở thẳng trang thongtintaikhoan.html
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const savedAccount = JSON.parse(localStorage.getItem("stamv_account"));

  if (savedAccount && savedAccount.email === email && savedAccount.password === password) {
    localStorage.setItem("stamv_current_user", JSON.stringify(savedAccount));
    showAlert(`Chào mừng ${savedAccount.name}! Đang mở hồ sơ...`, "success");
    setTimeout(() => {
      window.location.href = "thongtintaikhoan.html";
    }, 800);
  } else {
    showAlert("Email hoặc mật khẩu chưa đúng (hãy thử Đăng ký tài khoản trước).", "error");
  }
}

// Đăng nhập nhanh mạng xã hội (Demo)
function socialDemo(provider) {
  const demoUser = {
    name: `Khách ${provider}`,
    email: `user@${provider.toLowerCase()}.com`,
    address: "",
    marketing: true,
  };
  localStorage.setItem("stamv_current_user", JSON.stringify(demoUser));
  showAlert(`Đăng nhập bằng ${provider} thành công!`, "success");
  setTimeout(() => {
    window.location.href = "thongtintaikhoan.html";
  }, 800);
}

// Tự động chuyển sang trang thông tin tài khoản nếu đã đăng nhập sẵn
document.addEventListener("DOMContentLoaded", () => {
  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  if (currentUser) {
    window.location.href = "thongtintaikhoan.html";
  }
});
