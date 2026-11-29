document.addEventListener("DOMContentLoaded", () => {
  const danhsachsanpham = document.querySelector(".danh-sach-san-pham");
  const nutsapxep = document.querySelectorAll(".nut-sap-xep");
  let tuKhoaTimKiemHeader = "";

  // =====================================================
  // HÀM HỖ TRỢ LẤY DỮ LIỆU TỪ THẺ SẢN PHẨM
  // =====================================================
  function layGiaSo(sanPham) {
    const giaText =
      sanPham.querySelector(".sale-price")?.textContent ||
      sanPham.querySelector(".price")?.textContent ||
      "0";
    return parseInt(giaText.replace(/\D/g, "")) || 0;
  }

  function layGiaHienThi(sanPham) {
    return (
      sanPham.querySelector(".sale-price")?.textContent.trim() ||
      sanPham.querySelector(".price")?.textContent.trim() ||
      ""
    );
  }

  function layTen(sanPham) {
    return sanPham.querySelector(".ten-san-pham")?.textContent.trim() || "";
  }

  function layAnh(sanPham) {
    return sanPham.querySelector("img")?.getAttribute("src") || "";
  }

  function layVanBanDayDu(sanPham) {
    const altAnh = sanPham.querySelector("img")?.alt || "";
    const dataLoai = sanPham.dataset.loai || sanPham.dataset.category || "";
    const dataBrand = sanPham.dataset.brand || sanPham.dataset.thuonghieu || "";
    return `${sanPham.textContent} ${altAnh} ${dataLoai} ${dataBrand}`.toLowerCase();
  }

  function khopMucGia(gia, nhanMucGia) {
    const text = nhanMucGia.toLowerCase();
    if (text.includes("1 triệu - 2 triệu")) return gia >= 1000000 && gia <= 2000000;
    if (text.includes("2 triệu - 6 triệu")) return gia >= 2000000 && gia <= 6000000;
    if (text.includes("6 triệu - 15 triệu")) return gia >= 6000000 && gia <= 15000000;
    if (text.includes("15 triệu - 20 triệu")) return gia >= 15000000 && gia <= 20000000;
    if (text.includes("trên 20 triệu")) return gia > 20000000;
    return true;
  }

  function khopLoaiSanPham(vanBanSP, nhanLoai) {
    const loai = nhanLoai.toLowerCase().trim();
    if (vanBanSP.includes(loai)) return true;
    if (loai.includes("nam") && /\bnam\b/.test(vanBanSP)) return true;
    if (loai.includes("nữ") && /\bnữ\b/.test(vanBanSP)) return true;
    if (loai.includes("unisex") && vanBanSP.includes("unisex")) return true;
    return false;
  }

  function khopThuongHieu(vanBanSP, nhanBrand) {
    const brand = nhanBrand.toLowerCase().trim();
    if (brand === "ysl") {
      return vanBanSP.includes("ysl") || vanBanSP.includes("yves saint laurent");
    }
    return vanBanSP.includes(brand);
  }

  // =====================================================
  // 1. BỘ LỌC TÌM KIẾM (SIDEBAR + TỪ KHÓA HEADER)
  // =====================================================
  let apDungBoLoc = () => {};
  let xoaTatCaBoLoc = () => {};

  if (danhsachsanpham) {
    const danhsachgoc = Array.from(danhsachsanpham.querySelectorAll(".san-pham"));

    // Thanh hiển thị từ khóa đang tìm phía trên lưới sản phẩm
    const bannerTimKiem = document.createElement("div");
    bannerTimKiem.className = "active-search-banner";
    danhsachsanpham.parentNode.insertBefore(bannerTimKiem, danhsachsanpham);

    // Thông báo khi không có sản phẩm khớp
    const thongBaoTrong = document.createElement("div");
    thongBaoTrong.className = "filter-empty-notice";
    thongBaoTrong.style.display = "none";
    thongBaoTrong.innerHTML = `
      <p>Không tìm thấy sản phẩm nào phù hợp với điều kiện tìm kiếm.</p>
      <button type="button" class="btn-reset-filter">Xóa tất cả bộ lọc</button>
    `;
    danhsachsanpham.parentNode.insertBefore(thongBaoTrong, danhsachsanpham.nextSibling);

    const cacNhomBoLoc = document.querySelectorAll(".cot-bo-loc-phai .nhom-bo-loc");
    const tieuDeBoLoc = document.querySelector(".filter-title-header");

    let nutBoLocNhanh = null;
    if (tieuDeBoLoc) {
      nutBoLocNhanh = document.createElement("button");
      nutBoLocNhanh.type = "button";
      nutBoLocNhanh.className = "clear-filter-link";
      nutBoLocNhanh.textContent = "Bỏ lọc";
      nutBoLocNhanh.style.display = "none";
      tieuDeBoLoc.appendChild(nutBoLocNhanh);
    }

    apDungBoLoc = function () {
      const mucGiaDaChon = [];
      const loaiDaChon = [];
      const thuongHieuDaChon = [];

      cacNhomBoLoc.forEach((nhom) => {
        const tieuDeNhom = nhom.querySelector("h4")?.textContent.trim().toUpperCase() || "";
        nhom.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
          const nhan = cb.closest("label")?.querySelector("span")?.textContent.trim() || "";
          if (!nhan) return;

          if (tieuDeNhom.includes("MỨC GIÁ")) mucGiaDaChon.push(nhan);
          else if (tieuDeNhom.includes("LOẠI SẢN PHẨM")) loaiDaChon.push(nhan);
          else if (tieuDeNhom.includes("THƯƠNG HIỆU")) thuongHieuDaChon.push(nhan);
        });
      });

      const dangLoc =
        mucGiaDaChon.length > 0 ||
        loaiDaChon.length > 0 ||
        thuongHieuDaChon.length > 0 ||
        tuKhoaTimKiemHeader !== "";

      if (nutBoLocNhanh) {
        nutBoLocNhanh.style.display = dangLoc ? "inline-block" : "none";
      }

      const tatCaSanPham = Array.from(danhsachsanpham.querySelectorAll(".san-pham"));
      let soLuongKhop = 0;

      tatCaSanPham.forEach((sp) => {
        const giaSP = layGiaSo(sp);
        const vanBanSP = layVanBanDayDu(sp);

        const datGia =
          mucGiaDaChon.length === 0 || mucGiaDaChon.some((muc) => khopMucGia(giaSP, muc));
        const datLoai =
          loaiDaChon.length === 0 || loaiDaChon.some((loai) => khopLoaiSanPham(vanBanSP, loai));
        const datThuongHieu =
          thuongHieuDaChon.length === 0 ||
          thuongHieuDaChon.some((brand) => khopThuongHieu(vanBanSP, brand));
        const datTuKhoa =
          !tuKhoaTimKiemHeader || vanBanSP.includes(tuKhoaTimKiemHeader.toLowerCase());

        if (datGia && datLoai && datThuongHieu && datTuKhoa) {
          soLuongKhop++;
          const trangMoi = Math.floor((soLuongKhop - 1) / 20) + 1;
          sp.setAttribute("data-page", trangMoi);
          sp.classList.remove("an-san-pham");
        } else {
          sp.setAttribute("data-page", "0");
          sp.classList.add("an-san-pham");
        }
      });

      if (tuKhoaTimKiemHeader) {
        bannerTimKiem.style.display = "flex";
        bannerTimKiem.innerHTML = `
          <span>Kết quả tìm kiếm cho: <strong>"${tuKhoaTimKiemHeader}"</strong> (${soLuongKhop} sản phẩm)</span>
          <button type="button" id="btn-clear-header-search">Xóa tìm kiếm</button>
        `;
        bannerTimKiem
          .querySelector("#btn-clear-header-search")
          ?.addEventListener("click", () => {
            tuKhoaTimKiemHeader = "";
            const inputHeader = document.getElementById("stamv-header-search-input");
            if (inputHeader) inputHeader.value = "";
            apDungBoLoc();
          });
      } else {
        bannerTimKiem.style.display = "none";
      }

      if (typeof hienThiTrang === "function") {
        hienThiTrang(1);
      }

      thongBaoTrong.style.display = soLuongKhop === 0 ? "block" : "none";
    };

    xoaTatCaBoLoc = function () {
      tuKhoaTimKiemHeader = "";
      const inputHeader = document.getElementById("stamv-header-search-input");
      if (inputHeader) inputHeader.value = "";

      document
        .querySelectorAll('.cot-bo-loc-phai input[type="checkbox"]')
        .forEach((cb) => (cb.checked = false));

      document
        .querySelectorAll('.cot-bo-loc-phai input:not([type="checkbox"])')
        .forEach((inp) => {
          inp.value = "";
          inp.dispatchEvent(new Event("input"));
        });

      apDungBoLoc();
    };

    cacNhomBoLoc.forEach((nhom) => {
      nhom.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.addEventListener("change", apDungBoLoc);
      });

      const oTimKiemNho = nhom.querySelector('input:not([type="checkbox"])');
      if (oTimKiemNho) {
        oTimKiemNho.addEventListener("input", function () {
          const tuKhoa = this.value.trim().toLowerCase();
          nhom.querySelectorAll(".dong-lua-chon").forEach((dong) => {
            const tenLuaChon = dong.textContent.toLowerCase();
            dong.style.display = tenLuaChon.includes(tuKhoa) ? "" : "none";
          });
        });
      }
    });

    nutBoLocNhanh?.addEventListener("click", xoaTatCaBoLoc);
    thongBaoTrong.querySelector(".btn-reset-filter")?.addEventListener("click", xoaTatCaBoLoc);

    // =====================================================
    // 2. SẮP XẾP SẢN PHẨM
    // =====================================================
    nutsapxep.forEach((nut) => {
      nut.addEventListener("click", function () {
        nutsapxep.forEach((btn) => btn.classList.remove("active"));
        this.classList.add("active");

        const loaiSapXep = this.textContent.trim();
        let danhSachHienTai = Array.from(danhsachsanpham.querySelectorAll(".san-pham"));

        if (loaiSapXep.includes("Mặc định")) {
          danhSachHienTai = [...danhsachgoc];
        } else if (loaiSapXep.includes("Tên A-Z")) {
          danhSachHienTai.sort((a, b) => layTen(a).localeCompare(layTen(b), "vi"));
        } else if (loaiSapXep.includes("Tên Z-A")) {
          danhSachHienTai.sort((a, b) => layTen(b).localeCompare(layTen(a), "vi"));
        } else if (loaiSapXep.includes("Giá thấp đến cao")) {
          danhSachHienTai.sort((a, b) => layGiaSo(a) - layGiaSo(b));
        } else if (loaiSapXep.includes("Giá cao xuống thấp")) {
          danhSachHienTai.sort((a, b) => layGiaSo(b) - layGiaSo(a));
        }

        danhSachHienTai.forEach((sp) => danhsachsanpham.appendChild(sp));
        apDungBoLoc();
      });
    });
  }

  // =====================================================
  // 3. THANH TÌM KIẾM NƯỚC HOA TRÊN HEADER (NÚT KÍNH LÚP)
  // =====================================================
  const searchIcon = document.querySelector(".header-actions .fa-magnifying-glass");
  const searchBtn = searchIcon ? searchIcon.closest("a") : null;

  if (searchBtn) {
    const backdrop = document.createElement("div");
    backdrop.className = "stamv-search-backdrop";

    const panel = document.createElement("div");
    panel.className = "stamv-search-panel";
    panel.innerHTML = `
      <div class="stamv-search-inner">
        <form class="stamv-search-top" id="stamv-header-search-form">
          <div class="stamv-search-input-wrap">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              id="stamv-header-search-input"
              class="stamv-search-input"
              placeholder="Nhập tên nước hoa hoặc thương hiệu (Dior, YSL, Chanel, Gucci...)"
              autocomplete="off"
            />
            <button type="button" class="stamv-search-clear" id="stamv-search-clear">&times;</button>
          </div>
          <button type="submit" class="stamv-search-submit">Tìm kiếm</button>
          <button type="button" class="stamv-search-close" id="stamv-search-close" title="Đóng">&times;</button>
        </form>

        <div class="stamv-search-tags">
          <span>Gợi ý:</span>
          <button type="button" class="stamv-search-tag" data-kw="Dior">Dior</button>
          <button type="button" class="stamv-search-tag" data-kw="YSL">YSL</button>
          <button type="button" class="stamv-search-tag" data-kw="Chanel">Chanel</button>
          <button type="button" class="stamv-search-tag" data-kw="Gucci">Gucci</button>
          <button type="button" class="stamv-search-tag" data-kw="Tom Ford">Tom Ford</button>
          <button type="button" class="stamv-search-tag" data-kw="Nam">Nước hoa nam</button>
          <button type="button" class="stamv-search-tag" data-kw="Nữ">Nước hoa nữ</button>
        </div>

        <div class="stamv-search-results" id="stamv-search-results"></div>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(panel);

    const searchForm = document.getElementById("stamv-header-search-form");
    const searchInput = document.getElementById("stamv-header-search-input");
    const clearBtn = document.getElementById("stamv-search-clear");
    const closeBtn = document.getElementById("stamv-search-close");
    const resultsBox = document.getElementById("stamv-search-results");

    function moThanhTimKiem() {
      panel.classList.add("active");
      backdrop.classList.add("active");
      setTimeout(() => searchInput.focus(), 150);
    }

    function dongThanhTimKiem() {
      panel.classList.remove("active");
      backdrop.classList.remove("active");
    }

    function thucHienTimKiem(tuKhoa) {
      tuKhoaTimKiemHeader = tuKhoa.trim();
      apDungBoLoc();
      dongThanhTimKiem();

      const khuVucSP = document.getElementById("khu-vuc-san-pham-main");
      if (khuVucSP) {
        khuVucSP.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    // Gợi ý sản phẩm trực tiếp ngay khi gõ
    function capNhatGoiYTrựcTiep(tuKhoa) {
      const kw = tuKhoa.trim().toLowerCase();
      clearBtn.style.display = kw ? "block" : "none";

      if (!kw || !danhsachsanpham) {
        resultsBox.style.display = "none";
        resultsBox.innerHTML = "";
        return;
      }

      const tatCaSP = Array.from(danhsachsanpham.querySelectorAll(".san-pham"));
      const spKhop = tatCaSP.filter((sp) => layVanBanDayDu(sp).includes(kw));

      resultsBox.style.display = "block";
      if (spKhop.length === 0) {
        resultsBox.innerHTML = `<div style="padding: 10px; color: #777; font-size: 13px;">Không có sản phẩm nào khớp với "${tuKhoa}".</div>`;
        return;
      }

      resultsBox.innerHTML = spKhop
        .slice(0, 5)
        .map(
          (sp, idx) => `
          <div class="stamv-search-item" data-index="${idx}">
            <img src="${layAnh(sp)}" alt="${layTen(sp)}" />
            <div class="stamv-search-item-info">
              <div class="stamv-search-item-name">${layTen(sp)}</div>
              <div class="stamv-search-item-price">${layGiaHienThi(sp)}</div>
            </div>
          </div>
        `
        )
        .join("");

      resultsBox.querySelectorAll(".stamv-search-item").forEach((item, idx) => {
        item.addEventListener("click", () => {
          thucHienTimKiem(layTen(spKhop[idx]));
        });
      });
    }

    searchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      moThanhTimKiem();
    });

    closeBtn.addEventListener("click", dongThanhTimKiem);
    backdrop.addEventListener("click", dongThanhTimKiem);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") dongThanhTimKiem();
    });

    searchInput.addEventListener("input", () => capNhatGoiYTrựcTiep(searchInput.value));

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      capNhatGoiYTrựcTiep("");
      searchInput.focus();
    });

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      thucHienTimKiem(searchInput.value);
    });

    panel.querySelectorAll(".stamv-search-tag").forEach((tag) => {
      tag.addEventListener("click", () => {
        const kw = tag.dataset.kw || "";
        searchInput.value = kw;
        thucHienTimKiem(kw);
      });
    });
  }

  // =====================================================
  // 4. CLICK GHIM MEGA MENU
  // =====================================================
  const btnSanPham = document.getElementById("btn-san-pham");
  const megaItem = document.querySelector(".mega-item");

  if (btnSanPham && megaItem) {
    btnSanPham.addEventListener("click", (e) => {
      e.preventDefault();
      megaItem.classList.toggle("active-click");
    });

    document.addEventListener("click", (e) => {
      if (!megaItem.contains(e.target)) {
        megaItem.classList.remove("active-click");
      }
    });
  }

  // =====================================================
  // 5. ĐỔI ĐƯỜNG DẪN NÚT TÀI KHOẢN (GIỮ NGUYÊN ICON TRÒN)
  // =====================================================
  const currentUser = JSON.parse(localStorage.getItem("stamv_current_user"));
  const userLink = document.querySelector('a[href="dangnhap.html"]');

  if (currentUser && userLink) {
    userLink.href = "thongtintaikhoan.html";
    userLink.title = `Tài khoản: ${currentUser.name}`;
  }
});