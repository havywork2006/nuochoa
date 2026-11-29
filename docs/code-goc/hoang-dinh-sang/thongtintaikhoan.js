function switchProfileSection(section) {
  document.getElementById("nav-orders")?.classList.toggle("active", section === "orders");
  document.getElementById("nav-profile")?.classList.toggle("active", section === "profile");
  document.getElementById("section-orders")?.classList.toggle("active", section === "orders");
  document.getElementById("section-profile")?.classList.toggle("active", section === "profile");
}

function toggleEditName() {
  const box = document.getElementById("edit-name-box");
  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  if (!box || !currentUser) return;

  const isHidden = box.style.display === "none";
  box.style.display = isHidden ? "flex" : "none";
  if (isHidden) {
    document.getElementById("input-edit-name").value = currentUser.name || "";
  }
}

function saveUserName() {
  const newName = document.getElementById("input-edit-name").value.trim();
  if (!newName) return;

  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  currentUser.name = newName;
  localStorage.setItem("stamv_current_user", JSON.stringify(currentUser));
  localStorage.setItem("stamv_account", JSON.stringify(currentUser));

  renderProfileData(currentUser);
  toggleEditName();
}

function toggleEditAddress() {
  const box = document.getElementById("edit-address-box");
  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  if (!box || !currentUser) return;

  const isHidden = box.style.display === "none";
  box.style.display = isHidden ? "flex" : "none";
  if (isHidden) {
    document.getElementById("input-edit-address").value = currentUser.address || "";
  }
}

function saveUserAddress() {
  const newAddress = document.getElementById("input-edit-address").value.trim();
  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  currentUser.address = newAddress;
  localStorage.setItem("stamv_current_user", JSON.stringify(currentUser));
  localStorage.setItem("stamv_account", JSON.stringify(currentUser));

  renderProfileData(currentUser);
  toggleEditAddress();
}

function saveMarketingPref() {
  const isChecked = document.getElementById("marketing-toggle").checked;
  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  if (!currentUser) return;

  currentUser.marketing = isChecked;
  localStorage.setItem("stamv_current_user", JSON.stringify(currentUser));
  localStorage.setItem("stamv_account", JSON.stringify(currentUser));
}

function logoutUser(allDevices = false) {
  const msg = allDevices
    ? "Bạn có chắc muốn đăng xuất khỏi tất cả thiết bị?"
    : "Bạn có chắc muốn đăng xuất?";
  if (confirm(msg)) {
    localStorage.removeItem("stamv_current_user");
    window.location.href = "productsforles.html";
  }
}

function renderProfileData(user) {
  const nameEl = document.getElementById("display-user-name");
  const emailEl = document.getElementById("display-user-email");
  const avatarEl = document.getElementById("profile-avatar-initial");
  const addressEl = document.getElementById("display-user-address");
  const addrBtn = document.getElementById("btn-address-action");
  const marketingEl = document.getElementById("marketing-toggle");

  if (nameEl) nameEl.textContent = user.name || "Khách hàng";
  if (emailEl) emailEl.textContent = user.email || "";
  if (avatarEl) avatarEl.textContent = (user.name || "U").trim().charAt(0).toUpperCase();

  if (addressEl && addrBtn) {
    if (user.address) {
      addressEl.textContent = user.address;
      addressEl.classList.remove("text-muted");
      addrBtn.textContent = "Sửa";
    } else {
      addressEl.textContent = "Chưa có địa chỉ nào được thêm";
      addressEl.classList.add("text-muted");
      addrBtn.textContent = "Thêm";
    }
  }

  if (marketingEl && typeof user.marketing === "boolean") {
    marketingEl.checked = user.marketing;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  if (!currentUser) {
    window.location.href = "dangnhap.html";
    return;
  }
  renderProfileData(currentUser);
});