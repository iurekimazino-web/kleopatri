/* Tariff «VIP» — booking form → send.php + забронированное время */

(function () {
  // ================ НАСТРОЙКИ ================
  const SEND_URL = '/.netlify/functions/send-telegram';
  const STORAGE_KEY = 'booked_times_vip';
  // ===========================================

  const modal = document.getElementById('bookingModal');
  const openBtn = document.getElementById('openForm');
  const closeBtn = document.getElementById('closeModalBtn');
  const backdrop = document.getElementById('closeModal');
  const form = document.getElementById('bookingForm');
  const submitBtn = document.getElementById('submitBtn');
  const successScreen = document.getElementById('successScreen');
  const closeSuccessBtn = document.getElementById('closeSuccess');
  const backToTariffsBtn = document.getElementById('backToTariffs');
  const timeSelect = form.elements['time'];
  const dateInput = form.elements['date'];
  let isSending = false;

  // ---------- Маска телефона +7 (___) ___ __ __ ----------
  const phoneInput = form.querySelector('input[name="phone"]');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.startsWith('8')) v = '7' + v.slice(1);
      if (!v.startsWith('7')) v = '7' + v;
      if (v.length > 11) v = v.slice(0, 11);

      let f = '+7';
      if (v.length >= 4) {
        f += ' (' + v.slice(1, 4) + ')';
      } else if (v.length > 1) {
        f += ' (' + v.slice(1, 4);
      }
      if (v.length > 4) f += ' ' + v.slice(4, 7);
      if (v.length >= 7) f += ' ' + v.slice(7, 9);
      if (v.length >= 9) f += ' ' + v.slice(9, 11);

      e.target.value = f;
    });

    // Умное Backspace: удаляем последнюю цифру из чистого номера
    phoneInput.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        e.preventDefault();
        let v = phoneInput.value.replace(/\D/g, '');
        if (v.startsWith('8')) v = '7' + v.slice(1);
        if (!v.startsWith('7')) v = '7' + v;
        if (v.length > 1) v = v.slice(0, -1);
        if (!v.startsWith('7')) v = '7' + v;

        let f = '+7';
        if (v.length >= 4) {
          f += ' (' + v.slice(1, 4) + ')';
        } else if (v.length > 1) {
          f += ' (' + v.slice(1, 4);
        }
        if (v.length > 4) f += ' ' + v.slice(4, 7);
        if (v.length >= 7) f += ' ' + v.slice(7, 9);
        if (v.length >= 9) f += ' ' + v.slice(9, 11);

        phoneInput.value = f;
        phoneInput.dispatchEvent(new Event('input'));
      }
    });
  }

  // Доступные слоты времени
  const TIME_SLOTS = [
    '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  // ---------- Работа с локальным хранилищем ----------
  function getBooked() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveBooked(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function isBooked(date, time) {
    return getBooked().some((b) => b.date === date && b.time === time);
  }

  function bookTime(date, time, name, phone, tariff) {
    const list = getBooked();
    list.push({ date, time, name, phone, tariff });
    saveBooked(list);
  }

  function renderBookedTable() {
    const list = getBooked();
    const tbody = document.getElementById('bookedTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    list.forEach((b) => {
      const tr = document.createElement('tr');
      const tariffLabel = b.tariff === 'pro' ? 'Pro' : b.tariff === 'vip' ? 'VIP' : 'Smart';
      tr.innerHTML = `
        <td>${b.date}</td>
        <td>${b.time}</td>
        <td>${tariffLabel}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  // ---------- Заполнение селекта времени ----------
  function renderTimeSlots() {
    const date = dateInput.value;
    if (!date) {
      timeSelect.innerHTML = '<option value="">Сначала выберите дату</option>';
      timeSelect.disabled = true;
      return;
    }

    timeSelect.disabled = false;
    timeSelect.innerHTML = '<option value="">Выберите время</option>';

    TIME_SLOTS.forEach((slot) => {
      const option = document.createElement('option');
      option.value = slot;
      option.textContent = slot;
      if (isBooked(date, slot)) {
        option.disabled = true;
        option.textContent = slot + ' — занято';
      }
      timeSelect.appendChild(option);
    });
  }

  dateInput.addEventListener('change', renderTimeSlots);

  // ---------- Открыть модалку ----------
  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    successScreen.hidden = true;
    form.style.display = 'block';
    clearForm();
    renderTimeSlots();
  }

  function clearForm() {
    const nameInput = form.querySelector('input[name="name"]');
    const phoneInput = form.querySelector('input[name="phone"]');
    const emailInput = form.querySelector('input[name="email"]');
    const dateInputEl = form.querySelector('input[name="date"]');
    const timeSelectEl = form.querySelector('select[name="time"]');
    const commentInput = form.querySelector('textarea[name="comment"]');
    const agreeCheckbox = form.querySelector('input[name="agree"]');
    const hiddenTariff = document.getElementById('form-tariff');

    if (nameInput) { nameInput.value = ''; nameInput.setAttribute('value', ''); nameInput.classList.remove('error'); }
    if (phoneInput) {
      phoneInput.value = '';
      phoneInput.setAttribute('value', '');
      phoneInput.classList.remove('error');
    }
    if (emailInput) { emailInput.value = ''; emailInput.setAttribute('value', ''); emailInput.classList.remove('error'); }
    if (dateInputEl) { dateInputEl.value = ''; dateInputEl.setAttribute('value', ''); dateInputEl.classList.remove('error'); }
    if (timeSelectEl) { timeSelectEl.selectedIndex = 0; timeSelectEl.classList.remove('error'); }
    if (commentInput) { commentInput.value = ''; commentInput.innerHTML = ''; commentInput.classList.remove('error'); }
    if (agreeCheckbox) agreeCheckbox.checked = false;

    if (hiddenTariff) { hiddenTariff.value = 'vip'; hiddenTariff.setAttribute('value', 'vip'); }
  }

  // ---------- Закрыть модалку ----------
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    successScreen.hidden = true;
    form.style.display = 'block';
    clearForm();
  }

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  // ---------- Отправка заявки ----------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (isSending) return;

    // Валидация обязательных полей
    let valid = true;
    form.querySelectorAll('[required]').forEach((field) => {
      if (!field.value.trim()) {
        valid = false;
        field.classList.add('error');
        field.addEventListener(
          'input',
          () => field.classList.remove('error'),
          { once: true }
        );
      }
    });
    if (!valid) return;

    const fd = new FormData(form);
    const date = fd.get('date');
    const time = fd.get('time');

    // Проверка, что слот не забронирован пока заполняли форму
    if (isBooked(date, time)) {
      alert('К сожалению, это время уже забронировано. Выберите другое.');
      renderTimeSlots();
      return;
    }

    const payload = {
      tariff: 'vip',
      name: fd.get('name'),
      phone: fd.get('phone'),
      email: fd.get('email') || '',
      date: date,
      time: time,
      comment: fd.get('comment') || ''
    };

    isSending = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';

    try {
      const response = await fetch(SEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!result.ok) throw new Error(result.error || 'Ошибка отправки');

      // Бронируем время только после успешной отправки
      bookTime(date, time, payload.name, payload.phone, payload.tariff);

      document.getElementById('bookedTableSection').hidden = false;
      renderBookedTable();

      form.style.display = 'none';
      successScreen.hidden = false;
    } catch (err) {
      console.error(err);
      alert(
        'Не удалось отправить заявку. Проверьте подключение к интернету или напишите мне в Telegram напрямую.'
      );
    } finally {
      isSending = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Отправить заявку';
    }
  });

  closeSuccessBtn.addEventListener('click', () => {
    successScreen.hidden = true;
    form.style.display = 'block';
    clearForm();
    renderTimeSlots();
    renderBookedTable();
  });

  // ---------- Загрузить существующие записи при открытии страницы ----------
  renderBookedTable();

  backToTariffsBtn.addEventListener('click', () => {
    closeModal();
  });

  // ---------- Закрыть по Esc ----------
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // ---------- Очистить форму при загрузке страницы ----------
  clearForm();
})();
