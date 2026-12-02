(function () {
  'use strict';

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* 3D interaction (recreated lightweight — original GSAP scene not extractable) */
  var stage = document.getElementById('d3-stage');
  var panel = document.getElementById('d3-panel');
  var grid = document.getElementById('d3-grid');

  if (stage && panel && grid) {
    var COLS = 12, ROWS = 6;
    for (var i = 0; i < COLS * ROWS; i++) {
      var s = document.createElement('span');
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      s.style.animationDuration = (2 + Math.random() * 3).toFixed(2) + 's';
      grid.appendChild(s);
    }

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    if (!reduce && finePointer) {
      stage.addEventListener('pointermove', function (ev) {
        var r = stage.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        panel.style.transform =
          'translateY(-50%) rotateX(' + (-y * 14).toFixed(1) + 'deg) rotateY(' + (x * 18).toFixed(1) + 'deg)';
      });
      stage.addEventListener('pointerleave', function () {
        panel.style.transform = 'translateY(-50%) rotateX(0deg) rotateY(0deg)';
      });
    }
  }

  /* WhatsApp form — builds a prefilled message, never auto-sends */
  var form = document.getElementById('form-orcamento');
  var error = document.getElementById('form-error');
  var WA = '5521999473143';

  function isValidPhone(v) {
    var d = v.replace(/\D/g, '');
    return d.length === 10 || d.length === 11;
  }

  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(form);
      var nome = (data.get('nome') || '').toString().trim();
      var tel = (data.get('telefone') || '').toString().trim();
      var local = (data.get('local') || '').toString().trim();
      var obj = (data.get('objetivo') || '').toString().trim();

      if (!nome || !isValidPhone(tel)) {
        if (error) error.hidden = false;
        return;
      }
      if (error) error.hidden = true;

      var lines = ['Olá, Almo Rael! Quero conversar sobre um projeto de tela de LED sob medida.'];
      lines.push('Nome: ' + nome);
      lines.push('WhatsApp: ' + tel);
      if (local) lines.push('Localização: ' + local);
      if (obj) lines.push('Objetivo: ' + obj);

      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  }
})();
