document.addEventListener("DOMContentLoaded", function () {

    // =================================================
    // 1. KHAI BÁO CÁC PHẦN TỬ
    // =================================================

    const engraveInput = document.getElementById("engrave-input");
    const textOverlay = document.getElementById("bottle-text-overlay");
    const fontButtons = document.querySelectorAll(".font-btn");
    const colorButtons = document.querySelectorAll(".color-btn");

    const bottleSizeSelect = document.getElementById("bottle-size");
    const sizeRadios = document.querySelectorAll('input[name="bottle-size"]');
    const sizeCards = document.querySelectorAll(".size-card");

    const totalPriceDisplay = document.getElementById("total-price");

    const topNoteSelect = document.getElementById("top-note");
    const middleNoteSelect = document.getElementById("middle-note");
    const baseNoteSelect = document.getElementById("base-note");

    const summaryTop = document.getElementById("summary-top");
    const summaryMiddle = document.getElementById("summary-middle");
    const summaryBase = document.getElementById("summary-base");

    const engraveCounter = document.getElementById("engrave-counter");


    // =================================================
    // 2. KHẮC TÊN LÊN THÂN CHAI
    // =================================================

    function updateEngraving() { //Định nghĩa hàm updateEngraving. Dòng if kiểm tra nếu không tìm thấy ô nhập hoặc vùng hiển thị chữ thì dừng hàm ngay (return) để tránh báo lỗi.

        if (!engraveInput || !textOverlay) return;

        const engravedName = engraveInput.value.trim();

        textOverlay.textContent = engravedName || "your name";//Gán nội dung đó lên thân chai (textOverlay.textContent). Nếu chưa nhập gì (chuỗi rỗng), hiển thị chữ mặc định "your name".

        // Cập nhật bộ đếm ký tự
        if (engraveCounter) {
            engraveCounter.textContent =
                engraveInput.value.length + "/20";
        }
    }

    if (engraveInput && textOverlay) {

        updateEngraving();

        engraveInput.addEventListener("input", updateEngraving);
    }


    // =================================================
    // 3. THAY ĐỔI FONT CHỮ KHẮC
    // =================================================

    if (fontButtons.length > 0 && textOverlay) {

        fontButtons.forEach(button => {

            button.addEventListener("click", function () {

                fontButtons.forEach(btn => {
                    btn.classList.remove("active");
                });

                this.classList.add("active");

                const selectedFont = this.getAttribute("data-font");

                if (selectedFont) {
                    textOverlay.style.fontFamily = selectedFont;
                }

            });

        });

    }


    // =================================================
    // 4. THAY ĐỔI MÀU CHỮ KHẮC
    // =================================================

    if (colorButtons.length > 0 && textOverlay) {

        colorButtons.forEach(button => {

            button.addEventListener("click", function () {

                colorButtons.forEach(btn => {
btn.classList.remove("active");
                });

                this.classList.add("active");

                const selectedColor = this.getAttribute("data-color");

                if (selectedColor) {
                    textOverlay.style.color = selectedColor;
                }

            });

        });

    }


    // =================================================
    // 5. CẬP NHẬT GIÁ TIỀN
    // =================================================

    function updatePrice() {

        if (!bottleSizeSelect || !totalPriceDisplay) return;

        const selectedOption =
            bottleSizeSelect.options[bottleSizeSelect.selectedIndex];

        if (!selectedOption) return;

        const price = Number(selectedOption.getAttribute("data-price"));

        if (!isNaN(price) && price > 0) {

            totalPriceDisplay.textContent =
                price.toLocaleString("vi-VN") + "đ";

        }

    }

    // Khi dung tích select thay đổi
    if (bottleSizeSelect) {

        bottleSizeSelect.addEventListener("change", function () {

            // Đồng bộ thẻ dung tích
            sizeRadios.forEach(radio => {

                radio.checked = radio.value === this.value;

                const card = radio.closest(".size-card");

                if (card) {
                    card.classList.toggle("selected", radio.checked);
                }

            });

            updatePrice();

        });

    }


    // =================================================
    // 6. CHỌN DUNG TÍCH 30ML - 50ML - 100ML
    // =================================================

    if (sizeRadios.length > 0) {

        sizeRadios.forEach(radio => {

            radio.addEventListener("change", function () {

                if (!this.checked) return;

                // Cập nhật viền thẻ đang chọn
                sizeCards.forEach(card => {
                    card.classList.remove("selected");
                });

                const selectedCard = this.closest(".size-card");

                if (selectedCard) {
                    selectedCard.classList.add("selected");
                }

                // Đồng bộ với select ẩn
                if (bottleSizeSelect) {

                    bottleSizeSelect.value = this.value;

                    // Kích hoạt sự kiện cập nhật giá
                    bottleSizeSelect.dispatchEvent(
                        new Event("change")
                    );

                }

            });

        });

    }

    // Cập nhật giá ban đầu
    updatePrice();


    // =================================================
    // 7. ĐỒNG BỘ TẦNG HƯƠNG VỚI BẢNG CHI TIẾT
    // =================================================

    function updateSummary() {

        if (summaryTop && topNoteSelect) {
            summaryTop.textContent = topNoteSelect.value;
        }

        if (summaryMiddle && middleNoteSelect) {
summaryMiddle.textContent = middleNoteSelect.value;
        }

        if (summaryBase && baseNoteSelect) {
            summaryBase.textContent = baseNoteSelect.value;
        }

    }

    if (topNoteSelect) {
        topNoteSelect.addEventListener("change", updateSummary);
    }

    if (middleNoteSelect) {
        middleNoteSelect.addEventListener("change", updateSummary);
    }

    if (baseNoteSelect) {
        baseNoteSelect.addEventListener("change", updateSummary);
    }

    // Hiển thị thông tin ban đầu
    updateSummary();


    // =================================================
    // 8. CHỌN NHANH TỪ CÁC THẺ GỢI Ý MÙI HƯƠNG
    // =================================================

    const suggestCards = document.querySelectorAll(".suggest-card");

    suggestCards.forEach(card => {

        const arrowBtn = card.querySelector(".arrow-btn");

        if (!arrowBtn) return;

        arrowBtn.addEventListener("click", function (e) {

            e.preventDefault();
            e.stopPropagation();

            const topVal = card.getAttribute("data-top");
            const middleVal = card.getAttribute("data-middle");
            const baseVal = card.getAttribute("data-base");

            if (topVal && topNoteSelect) {
                topNoteSelect.value = topVal;
            }

            if (middleVal && middleNoteSelect) {
                middleNoteSelect.value = middleVal;
            }

            if (baseVal && baseNoteSelect) {
                baseNoteSelect.value = baseVal;
            }

            updateSummary();

            const customSection =
                document.getElementById("custom-section");

            if (customSection) {

                customSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });


    // =================================================
    // 9. THÔNG BÁO THÊM VÀO GIỎ HÀNG
    // =================================================

    const addCartBtn = document.querySelector(".btn-add-cart");
    const cartToast = document.getElementById("cart-toast");

    if (addCartBtn && cartToast) {

        let toastTimer;

        addCartBtn.addEventListener("click", function (e) {

            e.preventDefault();

            cartToast.classList.add("show");

            clearTimeout(toastTimer);

            toastTimer = setTimeout(function () {

                cartToast.classList.remove("show");

            }, 3000);

        });

    }

});
