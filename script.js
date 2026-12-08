(function () {
  'use strict';

  initForm();
  initFAQ();

  try {
    if (window.gsap) {
      if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
      initAnimations();
    }
  } catch (e) { /* animações não devem derrubar o restante */ }

  /* ---------- GSAP ---------- */
  function initAnimations() {
    gsap.fromTo('.hero .eyebrow', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
    gsap.fromTo('.hero h1', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.1 });
    gsap.fromTo('.hero .hero__sub', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.25 });
    gsap.fromTo('.hero__cta', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.4 });
    gsap.fromTo('.hero__media', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.35 });

    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      gsap.fromTo(el, { y: 24, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    stagger('.solucoes .card');
    stagger('.gallery .tile');
    stagger('.stats .stat');
    stagger('.diff .diff__item');
    stagger('.steps .step');

    gsap.from('.case', {
      y: 28, opacity: 0, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: '.case', start: 'top 85%' }
    });

    function stagger(sel) {
      var els = gsap.utils.toArray(sel);
      if (!els.length) return;
      gsap.from(els, {
        y: 28, opacity: 0, duration: 0.7, ease: 'power2.out', stagger: 0.1,
        scrollTrigger: { trigger: els[0], start: 'top 85%' }
      });
    }

    gsap.utils.toArray('[data-count]').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var o = { v: 0 };
      gsap.to(o, {
        v: target, duration: 1.8, ease: 'power1.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
        onUpdate: function () { el.textContent = Math.round(o.v); }
      });
    });

    gsap.to('.hero__media', {
      yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ---------- FAQ ---------- */
  function initFAQ() {
    document.querySelectorAll('.faq__q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.parentElement;
        var isOpen = item.classList.contains('is-open');
        document.querySelectorAll('.faq__item.is-open').forEach(function (open) {
          open.classList.remove('is-open');
          open.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          var a = item.querySelector('.faq__a');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });
  }

  /* ---------- Form ---------- */
  function initForm() {
    var form = document.getElementById('form-orcamento');
    var error = document.getElementById('form-error');
    var WA = '5521999473143';
    if (!form) return;

    var panels = Array.prototype.slice.call(form.querySelectorAll('.form__panel'));
    var steps = Array.prototype.slice.call(form.querySelectorAll('.form__step'));
    var barFill = form.querySelector('.form__bar-fill');
    var nextBtn = form.querySelector('.form__next');
    var backBtn = form.querySelector('.form__back');
    var submitBtn = form.querySelector('.form__submit');
    var total = panels.length;
    var current = 1;

    var requiredByStep = {
      1: ['name', 'email', 'phone'],
      2: ['environment', 'location'],
      3: []
    };

    function fieldValid(name) {
      var el = form.elements[name];
      if (!el) return true;
      var v = (el.value || '').trim();
      if (!v) return false;
      if (name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if (name === 'phone') { var d = v.replace(/\D/g, ''); return d.length === 10 || d.length === 11; }
      return true;
    }

    function setStep(n) {
      current = n;
      panels.forEach(function (p) { p.classList.toggle('is-active', Number(p.dataset.panel) === n); });
      steps.forEach(function (s) {
        s.classList.toggle('is-active', Number(s.dataset.step) <= n);
        s.classList.toggle('is-current', Number(s.dataset.step) === n);
      });
      barFill.style.width = ((n - 1) / (total - 1) * 100) + '%';
      backBtn.hidden = n === 1;
      nextBtn.hidden = n === total;
      submitBtn.hidden = n !== total;
    }

    function validateStep(n) {
      var names = requiredByStep[n] || [];
      for (var i = 0; i < names.length; i++) {
        if (!fieldValid(names[i])) { form.elements[names[i]].focus(); return false; }
      }
      return true;
    }

    nextBtn.addEventListener('click', function () {
      if (validateStep(current)) { error.hidden = true; setStep(current + 1); }
      else { error.hidden = false; }
    });
    backBtn.addEventListener('click', function () { error.hidden = true; setStep(current - 1); });
    form.addEventListener('input', function () { error.hidden = true; });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(form);

      var nome = (data.get('name') || '').toString().trim();
      var email = (data.get('email') || '').toString().trim();
      var phone = (data.get('phone') || '').toString().trim();
      var profile = (data.get('profile') || '').toString().trim();
      var env = (data.get('environment') || '').toString().trim();
      var height = (data.get('height') || '').toString().trim();
      var width = (data.get('width') || '').toString().trim();
      var location = (data.get('location') || '').toString().trim();
      var solution = (data.get('solution') || '').toString().trim();
      var message = (data.get('message') || '').toString().trim();

      var digits = phone.replace(/\D/g, '');
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!nome || !emailOk || (digits.length !== 10 && digits.length !== 11) || !env || !location) {
        if (error) error.hidden = false;
        return;
      }
      if (error) error.hidden = true;

      var lines = ['Olá, Almo Rael! Quero conversar sobre um projeto de tela de LED sob medida.'];
      lines.push('Nome: ' + nome);
      lines.push('E-mail: ' + email);
      lines.push('Telefone / WhatsApp: ' + phone);
      if (profile) lines.push('Perfil: ' + profile);
      lines.push('Ambiente: ' + env);
      if (height) lines.push('Altura estimada: ' + height + 'm');
      if (width) lines.push('Largura estimada: ' + width + 'm');
      lines.push('Localização: ' + location);
      if (solution && solution !== 'Ainda quero orientação') lines.push('Solução desejada: ' + solution);
      if (message) lines.push('Ideia: ' + message);

      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  }
})();
