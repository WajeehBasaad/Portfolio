(() => {
  'use strict';

  const root = document.documentElement;
  const languageButton = document.querySelector('.language-toggle');
  const themeButton = document.querySelector('.theme-toggle');
  const navButton = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  const form = document.querySelector('#contactForm');
  const status = document.querySelector('#formStatus');
  let activeProject = null;

  let language = 'ar';
  try { language = localStorage.getItem('wajeeh-language') || 'ar'; } catch (error) { /* Storage may be disabled. */ }

  function updateProjectModal(trigger) {
    document.querySelector('#projectModalTitle').textContent = trigger.getAttribute('data-title-' + language);
    document.querySelector('#projectModalDescription').textContent = trigger.getAttribute('data-detail-' + language);
    document.querySelector('#projectModalCategory').textContent = trigger.getAttribute('data-category-label-' + language);
    document.querySelector('#projectModalLink').href = trigger.dataset.url;
  }

  function setLanguage(nextLanguage) {
    language = nextLanguage === 'en' ? 'en' : 'ar';
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.body.lang = language;
    document.querySelectorAll('.i18n').forEach((element) => {
      const value = element.getAttribute('data-' + language);
      if (value !== null) element.innerHTML = value;
    });
    document.querySelectorAll('[data-ar-label][data-en-label]').forEach((element) => {
      element.setAttribute('aria-label', element.getAttribute('data-' + language + '-label'));
    });
    document.querySelectorAll('[data-alt-ar][data-alt-en]').forEach((element) => {
      element.alt = element.getAttribute('data-alt-' + language);
    });
    document.querySelectorAll('[data-placeholder-ar][data-placeholder-en]').forEach((element) => {
      element.placeholder = element.getAttribute('data-placeholder-' + language);
    });
    languageButton.querySelector('span').textContent = language === 'ar' ? 'EN' : 'عربي';
    const isDark = root.dataset.theme === 'dark';
    const themeLabel = isDark
      ? (language === 'ar' ? 'تفعيل الوضع الفاتح' : 'Enable light mode')
      : (language === 'ar' ? 'تفعيل الوضع الداكن' : 'Enable dark mode');
    themeButton.setAttribute('aria-label', themeLabel);
    themeButton.title = themeLabel;
    if (activeProject) updateProjectModal(activeProject);
    try { localStorage.setItem('wajeeh-language', language); } catch (error) { /* Storage may be disabled. */ }
    if (form) form.querySelectorAll('input, textarea').forEach((field) => {
      if (field.dataset.touched === 'true') validateField(field);
    });
  }

  function setTheme(theme) {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton.innerHTML = dark ? '<i class="bi bi-sun" aria-hidden="true"></i>' : '<i class="bi bi-moon-stars" aria-hidden="true"></i>';
    const label = dark
      ? (language === 'ar' ? 'تفعيل الوضع الفاتح' : 'Enable light mode')
      : (language === 'ar' ? 'تفعيل الوضع الداكن' : 'Enable dark mode');
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = dark ? '#141513' : '#f8f7f3';
    try { localStorage.setItem('wajeeh-theme', dark ? 'dark' : 'light'); } catch (error) { /* Storage may be disabled. */ }
  }

  let initialTheme = 'light';
  try { initialTheme = localStorage.getItem('wajeeh-theme') || 'light'; } catch (error) { /* Storage may be disabled. */ }
  setTheme(initialTheme);
  setLanguage(language);

  languageButton.addEventListener('click', () => setLanguage(language === 'ar' ? 'en' : 'ar'));
  themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  navButton.addEventListener('click', () => {
    const expanded = navButton.getAttribute('aria-expanded') === 'true';
    navButton.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open', !expanded);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    navButton.setAttribute('aria-expanded', 'false');
  }));

  // Project category filtering uses jQuery as requested.
  $('.filter-button').on('click', function () {
    const category = $(this).data('filter');
    $('.filter-button').removeClass('is-active').attr('aria-pressed', 'false');
    $(this).addClass('is-active').attr('aria-pressed', 'true');
    let visibleCount = 0;
    $('.project-card').each(function () {
      const visible = category === 'all' || $(this).data('category') === category;
      if (visible) visibleCount += 1;
      $(this).stop(true, true).toggle(visible);
    });
    document.querySelector('#projectsEmpty').hidden = visibleCount > 0;
  });

  // Populate one Bootstrap modal from the selected project card.
  const projectModal = document.querySelector('#projectModal');
  projectModal.addEventListener('show.bs.modal', (event) => {
    activeProject = event.relatedTarget || null;
    if (activeProject) updateProjectModal(activeProject);
  });
  projectModal.addEventListener('hidden.bs.modal', () => { activeProject = null; });

  const errors = {
    ar: {
      name: 'اكتب اسمًا من حرفين على الأقل.', email: 'أدخل بريدًا إلكترونيًا صحيحًا.',
      subject: 'أضف عنوانًا قصيرًا للرسالة.', message: 'اكتب رسالة من ١٢ حرفًا على الأقل.',
      invalid: 'يرجى مراجعة الحقول المحددة.'
    },
    en: {
      name: 'Enter a name with at least two characters.', email: 'Enter a valid email address.',
      subject: 'Add a short subject.', message: 'Write a message of at least 12 characters.',
      invalid: 'Please review the highlighted fields.'
    }
  };

  function validateField(field) {
    let valid = field.checkValidity();
    if (field.type === 'text' || field.tagName === 'TEXTAREA') valid = field.value.trim().length >= Number(field.minLength || 1);
    if (field.type === 'email') valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
    field.setAttribute('aria-invalid', valid ? 'false' : 'true');
    const error = document.querySelector('#' + field.id + '-error');
    if (error) {
      error.textContent = valid ? '' : errors[language][field.name];
      error.hidden = valid;
    }
    return valid;
  }

  form.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      field.dataset.touched = 'true';
      validateField(field);
      status.textContent = '';
      status.classList.remove('is-error');
    });
    field.addEventListener('blur', () => {
      if (field.value.length) {
        field.dataset.touched = 'true';
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = Array.from(form.querySelectorAll('input, textarea'));
    const invalidField = fields.find((field) => {
      field.dataset.touched = 'true';
      return !validateField(field);
    });
    if (invalidField) {
      status.textContent = errors[language].invalid;
      status.classList.add('is-error');
      invalidField.focus();
      return;
    }
    status.textContent = language === 'ar'
      ? 'تم التحقق من رسالتك وتجهيزها. أضف خدمة إرسال لتصل إلى بريدك.'
      : 'Your message is valid and ready. Connect a delivery service to receive it.';
    status.classList.remove('is-error');
    form.reset();
    fields.forEach((field) => {
      delete field.dataset.touched;
      field.setAttribute('aria-invalid', 'false');
      const error = document.querySelector('#' + field.id + '-error');
      if (error) { error.textContent = ''; error.hidden = true; }
    });
  });

  document.querySelector('#year').textContent = String(new Date().getFullYear());
})();
