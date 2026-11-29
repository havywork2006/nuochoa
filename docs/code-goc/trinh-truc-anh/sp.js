    const countdownElements = {
        hours: document.getElementById('hours'),
        minutes: document.getElementById('minutes'),
        seconds: document.getElementById('seconds'),
        status: document.getElementById('countdown-status')
    };

    function updateFlashSaleCountdown() {
        const now = new Date();
        const saleStart = new Date(now);
        saleStart.setHours(9, 0, 0, 0);

        const saleEnd = new Date(now);
        saleEnd.setHours(21, 0, 0, 0);

        let targetTime;
        if (now < saleStart) {
            targetTime = saleStart;
            countdownElements.status.textContent = 'Flash Sale bắt đầu lúc 09:00';
        } else if (now < saleEnd) {
            targetTime = saleEnd;
            countdownElements.status.textContent = 'Flash Sale đang diễn ra, kết thúc lúc 21:00';
        } else {
            targetTime = new Date(saleStart);
            targetTime.setDate(targetTime.getDate() + 1);
            countdownElements.status.textContent = 'Phiên hôm nay đã kết thúc. Phiên tiếp theo bắt đầu lúc 09:00';
        }

        const remainingSeconds = Math.max(0, Math.floor((targetTime - now) / 1000));
        const hours = Math.floor(remainingSeconds / 3600);
        const minutes = Math.floor((remainingSeconds % 3600) / 60);
        const seconds = remainingSeconds % 60;

        countdownElements.hours.textContent = String(hours).padStart(2, '0');
        countdownElements.minutes.textContent = String(minutes).padStart(2, '0');
        countdownElements.seconds.textContent = String(seconds).padStart(2, '0');
    }

    updateFlashSaleCountdown();
    setInterval(updateFlashSaleCountdown, 1000);