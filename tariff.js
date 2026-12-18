/* Tariff «START» — Smart / Pro selection + booking form → send.php + забронированное время */

(function () {
  // ================ НАСТРОЙКИ ================
  const SEND_URL = '/.netlify/functions/send-telegram';
  const STORAGE_KEY = 'booked_times_start';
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

  const TARIFF_LABELS = { smart: 'Smart', pro: 'Pro', vip: 'VIP' };

  // Данные тарифов
  const TARIFFS = {
    smart: {
      name: 'Smart',
      title: '“START” — Smart',
      subtitle: 'базовый курс визажа',
      duration: '3 дня',
      practice: '6',
      modules: [
        { title: '— База.', desc: 'Типы кожи, тона, консилеры, подготовка лица, гигиена.' },
        { title: '— Дневной макияж.', desc: 'Естественный образ, акцент на одну зону.' },
        { title: '— Лёгкий вечерний.', desc: 'Простые техники для глаз и губ.' },
        { title: '— Работа с клиентом.', desc: 'Как выявить запрос, диалог, организация рабочего места, стерилизация, основы ценообразования.' }
      ],
      bonuses: [
        'чек лист нужной косметики',
        'подарочный бокс от меня',
        'на связи с вами в первое время'
      ]
    },
    pro: {
      name: 'Pro',
      title: '“START” — Pro',
      subtitle: 'расширенный курс визажа',
      duration: '5 дней',
      practice: '14',
      modules: [
        { title: '— База.', desc: 'Типы кожи, тона, консилеры, подготовка лица, гигиена.' },
        { title: '— Дневной макияж.', desc: 'Естественный образ, акцент на одну зону.' },
        { title: '— Вечерний макияж.', desc: 'Стрелки, стрейлинг, работа с тенями, техника растушевки.' },
        { title: '— Свадебный макияж.', desc: 'Долгосрочная стойкость, работа с невестой, подбор образа под платье.' },
        { title: '— Работа с клиентом.', desc: 'Как выявить запрос, диалог, организация рабочего места, стерилизация, основы ценообразования.' },
        { title: '— Продвижение мастера.', desc: 'Оформление соцсетей, портфолио, ценообразование, привлечение первых клиентов.' },
        { title: '— База + дневной + вечерний (углубление и повторение).', desc: 'Повторение базовых тем под присмотром мастера, отработка на моделях, разбор ошибок.' },
        { title: '— Свадебный стойкий макияж.', desc: 'Максимальная стойкость makeup для свадьбы, работа с невестой, подбор под платье и причёску.' },
        { title: '— Смоки айс.', desc: 'Техника растушевки теней, стрелочный вариант, работа с темными тонами и блестками.' },
        { title: '— Цветотипы и сложные сочетания.', desc: 'Определение цветотипа клиента, подбор палитры теней и помады, колористика.' }
      ],
      bonuses: [
        'чек лист нужной косметики',
        'подарочный бокс от меня',
        'на связи с вами в первое время',
        'шаблон прайс-листа в подарок',
        'поддержка 2 недели после курса'
      ]
    },
    vip: {
      name: 'VIP',
      title: '“START” — VIP',
      subtitle: 'третий тариф базового курса по макияжу',
      duration: '7 дней + 1 месяц наставничества',
      practice: '16',
      modules: [
        { title: '— База.', desc: 'Типы кожи, тона, консилеры, подготовка лица, гигиена.' },
        { title: '— Дневной макияж.', desc: 'Естественный образ, акцент на одну зону.' },
        { title: '— Вечерний макияж.', desc: 'Стрелки, стрейлинг, работа с тенями, техника растушевки.' },
        { title: '— Свадебный макияж.', desc: 'Долгосрочная стойкость, работа с невестой, подбор образа под платье.' },
        { title: '— Работа с клиентом.', desc: 'Как выявить запрос, диалог, организация рабочего места, стерилизация, основы ценообразования.' },
        { title: '— Продвижение мастера.', desc: 'Оформление соцсетей, портфолио, ценообразование, привлечение первых клиентов.' },
        { title: '— База + дневной + вечерний (углубление и повторение).', desc: 'Повторение базовых тем под присмотром мастера, отработка на моделях, разбор ошибок.' },
        { title: '— Сложные образы для видео и Reels.', desc: 'Макияж для видеосъёмки, учёт освещения, текстуры, стойкость в кадре.' },
        { title: '— Смоки айс.', desc: 'Техника растушевки теней, стрелочный вариант, работа с темными тонами и блестками.' },
        { title: '— Цветотипы и сложные сочетания.', desc: 'Определение цветотипа клиента, подбор палитры теней и помады, колористика.' },
        { title: '— Свадебный стойкий макияж.', desc: 'Максимальная стойкость makeup для свадьбы, работа с невестой, подбор под платье и причёску.' },
        { title: '— Бизнес. Формирование цен, упаковка профиля, первые записи.', desc: 'Как составить прайс-лист, оформить соцсети, привлечь первых клиентов.' },
        { title: '— Наставничество (3 месяца личной работы онлайн).', desc: 'Разбор работ, коррекция ошибок, помощь с первыми клиентами.' }
      ],
      bonuses: [
        'методическое пособие + презентация со всей теорией',
        'чек-лист косметики',
        'скидка 10 % на закупку материалов',
        'подарочный бокс от меня',
        'гайд по съёмке и обработке фото',
        '4 дополнительные отработки на моделях в течение 3 месяцев наставничества',
        'урок по Локонам (секреты стойких локонов)'
      ]
    }
  };

  let currentTariff = 'smart';
  let isSending = false;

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
      const tariffLabel = TARIFF_LABELS[b.tariff] || 'Smart';
      tr.innerHTML = `
        <td>${b.date}</td>
        <td>${b.time}</td>
        <td>${tariffLabel}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  // ---------- Обновление страницы под тариф ----------
  function applyTariff(tariffKey) {
    const t = TARIFFS[tariffKey];
    if (!t) return;

    currentTariff = tariffKey;

    // 1. Заголовок и подзаголовок
    const titleEl = document.getElementById('tariff-title');
    const subtitleEl = document.getElementById('tariff-subtitle');
    if (titleEl) titleEl.textContent = t.title;
    if (subtitleEl) subtitleEl.textContent = t.subtitle;

    // 2. Мета-информация
    const durationEl = document.getElementById('meta-duration');
    const practiceEl = document.getElementById('meta-practice');
    if (durationEl) durationEl.textContent = t.duration;
    if (practiceEl) practiceEl.textContent = t.practice;

    // 3. Модули
    const program = document.getElementById('program-list');
    if (program) {
      program.innerHTML = '';
      t.modules.forEach((mod) => {
        const el = document.createElement('div');
        el.className = 'module';
        el.innerHTML = `
          <h3 class="module-title">${mod.title}</h3>
          <p class="module-desc">${mod.desc}</p>
        `;
        program.appendChild(el);
      });
    }

    // 4. Бонусы
    const bonusList = document.getElementById('bonus-list');
    if (bonusList) {
      bonusList.innerHTML = '';
      t.bonuses.forEach((bonus) => {
        const li = document.createElement('li');
        li.className = 'bonus-item';
        li.textContent = bonus;
        bonusList.appendChild(li);
      });
    }

    // 5. Скрытое поле формы
    const hiddenTariff = document.getElementById('form-tariff');
    if (hiddenTariff) hiddenTariff.value = tariffKey;

    // 6. Кнопки тарифа на главной — визуальное выделение
    const btnSmart = document.getElementById('btn-smart');
    const btnPro = document.getElementById('btn-pro');
    const btnVip = document.getElementById('btn-vip');
    if (btnSmart && btnPro && btnVip) {
      btnSmart.classList.remove('active');
      btnPro.classList.remove('active');
      btnVip.classList.remove('active');
      if (tariffKey === 'smart') {
        btnSmart.classList.add('active');
        btnSmart.setAttribute('aria-checked', 'true');
        btnPro.setAttribute('aria-checked', 'false');
        btnVip.setAttribute('aria-checked', 'false');
      } else if (tariffKey === 'pro') {
        btnPro.classList.add('active');
        btnSmart.setAttribute('aria-checked', 'false');
        btnPro.setAttribute('aria-checked', 'true');
        btnVip.setAttribute('aria-checked', 'false');
      } else if (tariffKey === 'vip') {
        btnVip.classList.add('active');
        btnSmart.setAttribute('aria-checked', 'false');
        btnPro.setAttribute('aria-checked', 'false');
        btnVip.setAttribute('aria-checked', 'true');
      }
    }

    // 7. Radio-кнопки в модалке
    form.querySelectorAll('input[name="tariff"]').forEach((radio) => {
      radio.checked = radio.value === tariffKey;
    });

    // 8. Карточки тарифа в модалке
    form.querySelectorAll('.tariff-option').forEach((option) => {
      if (option.dataset.tariff === tariffKey) {
        option.classList.add('active');
      } else {
        option.classList.remove('active');
      }
    });
  }

  // ---------- Переключение тарифа на главной ----------
  const btnSmart = document.getElementById('btn-smart');
  const btnPro = document.getElementById('btn-pro');
  const btnVip = document.getElementById('btn-vip');

  if (btnSmart) btnSmart.addEventListener('click', () => applyTariff('smart'));
  if (btnPro) btnPro.addEventListener('click', () => applyTariff('pro'));
  if (btnVip) btnVip.addEventListener('click', () => applyTariff('vip'));

  // ---------- Переключение тарифа в модалке ----------
  form.querySelectorAll('.tariff-option').forEach((option) => {
    option.addEventListener('click', () => {
      const key = option.dataset.tariff;
      applyTariff(key);
    });
  });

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
    clearForm(currentTariff);
    renderTimeSlots();
  }

  function clearForm(keepTariff = currentTariff) {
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

    // Скрытое поле тарифа — сохраняем текущий тариф
    if (hiddenTariff) { hiddenTariff.value = keepTariff; hiddenTariff.setAttribute('value', keepTariff); }

    form.querySelectorAll('input[name="tariff"]').forEach((r) => {
      r.checked = r.value === keepTariff;
    });

    form.querySelectorAll('.tariff-option').forEach((o) =>
      o.classList.toggle('active', o.dataset.tariff === keepTariff)
    );

    document.getElementById('btn-smart').classList.remove('active');
    document.getElementById('btn-pro').classList.remove('active');
    document.getElementById('btn-vip').classList.remove('active');
    const activeBtn = document.getElementById('btn-' + keepTariff);
    if (activeBtn) activeBtn.classList.add('active');

    currentTariff = keepTariff;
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
    const tariff = fd.get('tariff');
    const date = fd.get('date');
    const time = fd.get('time');

    // Проверка, что слот не забронирован пока заполняли форму
    if (isBooked(date, time)) {
      alert('К сожалению, это время уже забронировано. Выберите другое.');
      renderTimeSlots();
      return;
    }

    const payload = {
      tariff: tariff,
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
