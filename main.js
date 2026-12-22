/* КИТ РЕМОНТ · прототип главной страницы · интерактив */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;

  /* ── Шапка: тень после прокрутки ───────────────────────── */
  var header = doc.getElementById('site-header');
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ── Мобильное меню ─────────────────────────────────────── */
  var burger = doc.querySelector('.burger');
  var mobileMenu = doc.getElementById('mobile-menu');
  var lastFocused = null;

  function setMenu(open, returnFocus) {
    if (!burger || !mobileMenu) return;
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    if ('inert' in mobileMenu) mobileMenu.inert = !open;
    if (open) {
      lastFocused = doc.activeElement;
      var first = mobileMenu.querySelector('a, button');
      if (first) window.setTimeout(function () { first.focus(); }, 80);
    } else if (returnFocus) {
      (lastFocused && doc.contains(lastFocused) ? lastFocused : burger).focus();
    }
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      setMenu(!body.classList.contains('menu-open'), true);
    });

    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false, false);
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) {
        setMenu(false, true);
      }
      // простая ловушка фокуса внутри открытого меню
      if (e.key === 'Tab' && body.classList.contains('menu-open')) {
        var items = Array.prototype.slice.call(mobileMenu.querySelectorAll('a[href], button:not([disabled])'));
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    var desktopQuery = window.matchMedia('(min-width: 1181px)');
    var onDesktop = function (e) { if (e.matches) setMenu(false, false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onDesktop);
    else if (desktopQuery.addListener) desktopQuery.addListener(onDesktop);
  }

  /* ── Мягкое появление блоков при прокрутке ──────────────── */
  var revealNodes = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && revealNodes.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
    revealNodes.forEach(function (node) { revealObserver.observe(node); });
  } else {
    revealNodes.forEach(function (node) { node.classList.add('is-visible'); });
  }

  /* ── Сравнение «до / после» ─────────────────────────────── */
  var compareRange = doc.getElementById('compare-range');
  var compareStage = doc.getElementById('compare-stage');
  if (compareRange && compareStage) {
    var syncCompare = function () {
      var v = Math.max(0, Math.min(100, parseFloat(compareRange.value) || 0));
      compareStage.style.setProperty('--pos', v + '%');
      compareRange.setAttribute('aria-valuetext', Math.round(v) + ' процентов — после ремонта');
    };
    compareRange.addEventListener('input', syncCompare);
    compareRange.addEventListener('change', syncCompare);
    syncCompare();
  }

  /* ── Форма заявки (демо) ────────────────────────────────── */
  var form = doc.getElementById('lead-form');
  var formSuccess = doc.getElementById('form-success');
  var leadCard = form ? form.closest('.lead-card') : null;
  var nameInput = doc.getElementById('lead-name');
  var phoneInput = doc.getElementById('lead-phone');
  var consentInput = doc.getElementById('lead-consent');
  var serviceInput = doc.getElementById('service-input');
  var formService = doc.getElementById('form-service');
  var formServiceName = doc.getElementById('form-service-name');
  var serviceClear = doc.getElementById('form-service-clear');
  var successText = doc.getElementById('success-text');
  var newLeadBtn = doc.getElementById('new-lead');

  function setError(input, errorEl, message) {
    if (!input || !errorEl) return;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.classList.add('is-visible');
    } else {
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.classList.remove('is-visible');
    }
  }

  function digitsOf(value) { return (value || '').replace(/\D/g, ''); }

  function formatPhone(raw) {
    var digits = digitsOf(raw);
    if (!digits) return '';
    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.charAt(0) !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);
    var out = '+7';
    if (digits.length > 1) out += ' (' + digits.slice(1, 4);
    if (digits.length >= 5) out += ') ' + digits.slice(4, 7);
    if (digits.length >= 8) out += '-' + digits.slice(7, 9);
    if (digits.length >= 10) out += '-' + digits.slice(9, 11);
    return out;
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      var formatted = formatPhone(phoneInput.value);
      if (!formatted) { phoneInput.value = ''; return; }
      phoneInput.value = formatted;
      setError(phoneInput, doc.getElementById('phone-error'), '');
    });
    phoneInput.addEventListener('focus', function () {
      if (!phoneInput.value) phoneInput.value = '+7 (';
    });
    phoneInput.addEventListener('blur', function () {
      if (digitsOf(phoneInput.value).length <= 1) phoneInput.value = '';
    });
  }

  if (nameInput) {
    nameInput.addEventListener('input', function () {
      setError(nameInput, doc.getElementById('name-error'), '');
    });
  }
  if (consentInput) {
    consentInput.addEventListener('change', function () {
      setError(consentInput, doc.getElementById('consent-error'), '');
    });
  }

  function selectService(name) {
    if (!name || !serviceInput) return;
    serviceInput.value = name;
    if (formServiceName) formServiceName.textContent = name;
    if (formService) formService.hidden = false;
  }

  Array.prototype.forEach.call(doc.querySelectorAll('.service-card'), function (card) {
    card.addEventListener('click', function () {
      if (body.classList.contains('menu-open')) setMenu(false, false);
      selectService(card.getAttribute('data-service'));
    });
  });

  if (serviceClear) {
    serviceClear.addEventListener('click', function () {
      if (serviceInput) serviceInput.value = '';
      if (formService) formService.hidden = true;
      if (formServiceName) formServiceName.textContent = '';
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = (nameInput.value || '').trim();
      var digits = digitsOf(phoneInput.value);
      var consentOk = consentInput.checked;
      var valid = true;

      if (name.length < 2) {
        setError(nameInput, doc.getElementById('name-error'), 'Пожалуйста, укажите имя — минимум 2 буквы.');
        valid = false;
      } else {
        setError(nameInput, doc.getElementById('name-error'), '');
      }

      if (!(digits.length === 11 && digits.charAt(0) === '7')) {
        setError(phoneInput, doc.getElementById('phone-error'), 'Введите номер телефона полностью: +7 (___) ___-__-__.');
        valid = false;
      } else {
        setError(phoneInput, doc.getElementById('phone-error'), '');
      }

      if (!consentOk) {
        setError(consentInput, doc.getElementById('consent-error'), 'Отметьте согласие на обработку персональных данных.');
        valid = false;
      } else {
        setError(consentInput, doc.getElementById('consent-error'), '');
      }

      if (!valid) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Прототип: никуда не отправляем, показываем сценарий успеха.
      var service = serviceInput ? serviceInput.value : '';
      var firstName = name.split(/\s+/)[0];
      if (successText) {
        successText.textContent = service
          ? 'Спасибо, ' + firstName + '! Заявка на услугу «' + service + '» принята. Мы свяжемся с вами в рабочее время.'
          : 'Спасибо, ' + firstName + '! Мы свяжемся с вами в рабочее время.';
      }
      form.hidden = true;
      if (formService) formService.hidden = true;
      if (leadCard) leadCard.classList.add('is-success');
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.focus({ preventScroll: true });
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  if (newLeadBtn) {
    newLeadBtn.addEventListener('click', function () {
      if (!form) return;
      form.reset();
      if (serviceInput) serviceInput.value = '';
      if (formService) formService.hidden = true;
      if (formServiceName) formServiceName.textContent = '';
      ['lead-name', 'lead-phone', 'lead-consent'].forEach(function (id) {
        var el = doc.getElementById(id);
        if (el) el.removeAttribute('aria-invalid');
      });
      Array.prototype.forEach.call(doc.querySelectorAll('#lead-form .field-error'), function (el) {
        el.textContent = ''; el.classList.remove('is-visible');
      });
      if (formSuccess) formSuccess.hidden = true;
      if (leadCard) leadCard.classList.remove('is-success');
      form.hidden = false;
      if (nameInput) nameInput.focus();
    });
  }
})();
