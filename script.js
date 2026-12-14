document.addEventListener('DOMContentLoaded', () => {
  /* ================= 1. MOBILE MENU TOGGLE ================= */
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('active');
  });

  // ปิดเมนูมือถืออัตโนมัติเมื่อคลิกลิงก์
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ================= 2. ACTIVE MENU ON SCROLL ================= */
  const sections = document.querySelectorAll('section[id], footer[id]');

  function updateActiveNav() {
    const scrollY = window.scrollY + 130;
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav);

  /* ================= 3. BOOKING MODAL & PROMO CALCULATOR ================= */
  const bookingModal = document.getElementById('bookingModal');
  const openBookingBtns = document.querySelectorAll('.open-booking-btn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const doneModalBtn = document.getElementById('doneModalBtn');

  const bookingForm = document.getElementById('bookingForm');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const packageSelect = document.getElementById('packageSelect');
  const guestCountInput = document.getElementById('guestCount');
  const travelDateInput = document.getElementById('travelDate');

  const subtotalText = document.getElementById('subtotalText');
  const discountRow = document.getElementById('discountRow');
  const discountText = document.getElementById('discountText');
  const totalPriceText = document.getElementById('totalPriceText');
  const successMessage = document.getElementById('successMessage');

  // ตั้งค่าวันที่เริ่มต้นเป็นวันพรุ่งนี้
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  travelDateInput.min = tomorrow.toISOString().split('T')[0];
  travelDateInput.value = tomorrow.toISOString().split('T')[0];

  // คำนวณราคาและโปรโมชั่นลด 10% เมื่อจอง 2 คนขึ้นไป
  function calculateTotal() {
    const unitPrice = parseInt(packageSelect.value, 10) || 899;
    const guests = Math.max(1, parseInt(guestCountInput.value, 10) || 1);
    const subtotal = unitPrice * guests;

    let discount = 0;
    if (guests >= 2) {
      discount = Math.round(subtotal * 0.10);
      discountRow.style.display = 'flex';
    } else {
      discountRow.style.display = 'none';
    }

    const finalTotal = subtotal - discount;

    subtotalText.textContent = `${subtotal.toLocaleString()} บาท`;
    discountText.textContent = `-${discount.toLocaleString()} บาท`;
    totalPriceText.textContent = `${finalTotal.toLocaleString()} บาท`;

    return { guests, finalTotal, discount };
  }

  // เปิด Modal พร้อมเลือกแพ็กเกจตามปุ่มที่กด
  openBookingBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetPrice = btn.getAttribute('data-price');
      const isPromo = btn.getAttribute('data-promo') === 'true';

      if (targetPrice) {
        packageSelect.value = targetPrice;
      }
      if (isPromo && parseInt(guestCountInput.value, 10) < 2) {
        guestCountInput.value = 2;
      }

      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
      calculateTotal();
      bookingModal.classList.add('open');
      bookingModal.setAttribute('aria-hidden', 'false');
    });
  });

  function closeModal() {
    bookingModal.classList.remove('open');
    bookingModal.setAttribute('aria-hidden', 'true');
  }

  closeModalBtn.addEventListener('click', closeModal);
  doneModalBtn.addEventListener('click', closeModal);

  bookingModal.addEventListener('click', (e) => {
    if (e.target === bookingModal) {
      closeModal();
    }
  });

  packageSelect.addEventListener('change', calculateTotal);
  guestCountInput.addEventListener('input', calculateTotal);

  // ยืนยันฟอร์มการจอง
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const selectedOption = packageSelect.options[packageSelect.selectedIndex];
    const pkgName = selectedOption.getAttribute('data-name');
    const customerName = document.getElementById('customerName').value.trim();
    const dateVal = travelDateInput.value;
    const { guests, finalTotal, discount } = calculateTotal();

    const promoNote = discount > 0 ? ' (รับส่วนลดโปรโมชั่น 10% เรียบร้อยแล้ว)' : '';
    successMessage.textContent = `ขอบคุณคุณ ${customerName} สำหรับการจองแพ็กเกจ "${pkgName}" จำนวน ${guests} ท่าน เดินทางวันที่ ${dateVal} ยอดสุทธิ ${finalTotal.toLocaleString()} บาท${promoNote} เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยันการเดินทางโดยเร็วที่สุด`;

    bookingForm.hidden = true;
    bookingSuccess.hidden = false;
  });
});