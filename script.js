(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initForm();
  initFAQ();
  initToggles();

  try {
    if (window.gsap) {
      if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
      initAnimations();
    }
  } catch (e) { /* animações não devem derrubar o restante */ }

  try {
    if (window.THREE) {
      initLED();
    } else {
      fallbackPanel();
    }
  } catch (e) {
    fallbackPanel();
  }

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

    gsap.from('.d3-stage', {
      scale: 0.92, opacity: 0, duration: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: '.d3-stage', start: 'top 85%' }
    });
  }

  /* ---------- Three.js ---------- */
  var LED = { scene: null, camera: null, renderer: null, group: null, pixelGroups: {}, activeShape: 'horizontal' };

  function initLED() {
    var stage = document.getElementById('d3-stage');
    var panel = document.getElementById('d3-panel');
    if (!stage) return;

    LED.scene = new THREE.Scene();
    LED.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    LED.camera.position.set(0, 0, 9);

    try {
      LED.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      fallbackPanel();
      return;
    }
    // WebGL context nulo (navegadores sem GPU/headless): usa o fallback CSS.
    if (!LED.renderer.getContext()) {
      fallbackPanel();
      return;
    }
    LED.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    stage.appendChild(LED.renderer.domElement);

    LED.group = new THREE.Group();
    LED.scene.add(LED.group);

    LED.pixelGroups = {
      horizontal: buildPanel(6.0, 3.4, 48, 27),
      vertical: buildPanel(2.6, 5.0, 22, 40),
      cubos: buildCubes()
    };
    Object.keys(LED.pixelGroups).forEach(function (k) {
      LED.group.add(LED.pixelGroups[k]);
      LED.pixelGroups[k].visible = (k === LED.activeShape);
    });

    function resize() {
      var W = stage.clientWidth || 600;
      var H = stage.clientHeight || 380;
      LED.renderer.setSize(W, H);
      LED.camera.aspect = W / H;
      LED.camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) {
      updatePixels(0);
      LED.renderer.render(LED.scene, LED.camera);
      if (panel) panel.style.display = 'none';
      return;
    }

    var tx = 0, ty = 0, curX = 0, curY = 0;
    stage.addEventListener('pointermove', function (e) {
      var rect = stage.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ty = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    });
    stage.addEventListener('pointerleave', function () { tx = 0; ty = 0; });

    var t = 0;
    function render() {
      requestAnimationFrame(render);
      t += 0.016;
      updatePixels(t);
      curX += (tx * 0.5 - curX) * 0.06;
      curY += (-ty * 0.4 - curY) * 0.06;
      LED.group.rotation.y = curX;
      LED.group.rotation.x = curY;
      LED.group.position.y = Math.sin(t * 0.6) * 0.08;
      LED.renderer.render(LED.scene, LED.camera);
    }
    render();

    if (panel) panel.style.display = 'none';
  }

  function buildPanel(w, h, cols, rows) {
    var g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), new THREE.MeshBasicMaterial({ color: 0x0d1016 })));
    var frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.06), new THREE.MeshBasicMaterial({ color: 0x232a38 }));
    frame.position.z = -0.06;
    g.add(frame);

    var count = cols * rows;
    var pixels = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.09, 0.09, 0.03),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      count
    );
    var dummy = new THREE.Object3D();
    var tmp = new THREE.Color();
    var gapX = w / cols, gapY = h / rows;
    var ox = -w / 2 + gapX / 2, oy = -h / 2 + gapY / 2;
    var i = 0, r, c;
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        dummy.position.set(ox + c * gapX, oy + r * gapY, 0.12);
        dummy.updateMatrix();
        pixels.setMatrixAt(i, dummy.matrix);
        pixels.setColorAt(i, tmp.setRGB(0.05, 0.05, 0.07));
        i++;
      }
    }
    pixels.instanceMatrix.needsUpdate = true;
    if (pixels.instanceColor) pixels.instanceColor.needsUpdate = true;
    g.add(pixels);
    g.userData = { pixels: pixels, cols: cols, rows: rows, type: 'panel' };
    return g;
  }

  function buildCubes() {
    var g = new THREE.Group();
    var count = 27;
    var cubes = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.55, 0.55, 0.55),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      count
    );
    var dummy = new THREE.Object3D();
    var tmp = new THREE.Color();
    var i = 0, x, y, z;
    for (x = -1; x <= 1; x++) {
      for (y = -1; y <= 1; y++) {
        for (z = -1; z <= 1; z++) {
          dummy.position.set(x * 0.72, y * 0.72, z * 0.72);
          dummy.updateMatrix();
          cubes.setMatrixAt(i, dummy.matrix);
          cubes.setColorAt(i, tmp.setRGB(0.05, 0.05, 0.07));
          i++;
        }
      }
    }
    cubes.instanceMatrix.needsUpdate = true;
    if (cubes.instanceColor) cubes.instanceColor.needsUpdate = true;
    g.add(cubes);
    g.userData = { pixels: cubes, cols: 3, rows: 3, type: 'cubes' };
    return g;
  }

  function updatePixels(t) {
    var WHITE = new THREE.Color('#f2f1ed');
    var RED = new THREE.Color('#D70004');
    var BLUE = new THREE.Color('#0071D8');
    var tmp = new THREE.Color();

    Object.keys(LED.pixelGroups).forEach(function (k) {
      var g = LED.pixelGroups[k];
      if (!g.visible) return;
      var d = g.userData;
      var pixels = d.pixels;
      var cols = d.cols, rows = d.rows;
      var idx = 0, r, c;
      for (r = 0; r < rows; r++) {
        for (c = 0; c < cols; c++) {
          if (d.type === 'panel') {
            var found = barAt(c, r, cols, rows);
            if (found) {
              var pulse = 0.72 + 0.28 * Math.sin(t * 2.2 + found * 1.4);
              tmp.copy(found === 1 ? WHITE : (found === 2 ? RED : BLUE)).multiplyScalar(pulse);
            } else {
              var wv = Math.sin(t * 1.7 + (c - r) * 0.3);
              var shimmer = (wv * 0.5 + 0.5) * 0.34;
              tmp.setRGB(0.02 + shimmer * 0.25, 0.02 + shimmer * 0.3, 0.05 + shimmer * 0.55);
            }
          } else {
            var d2 = Math.max(Math.abs(c - 1), Math.abs(r - 1));
            tmp.copy(d2 === 0 ? RED : (d2 === 1 ? BLUE : WHITE)).multiplyScalar(0.7 + 0.3 * Math.sin(t * 2 + d2));
          }
          pixels.setColorAt(idx, tmp);
          idx++;
        }
      }
      if (pixels.instanceColor) pixels.instanceColor.needsUpdate = true;
    });
  }

  function barAt(c, r, cols, rows) {
    var f = function (v, full) { return Math.round(v * full); };
    var bars = [
      { c0: f(0.27, cols), c1: f(0.35, cols), r0: f(0.30, rows), r1: f(0.70, rows), v: 1 },
      { c0: f(0.44, cols), c1: f(0.52, cols), r0: f(0.24, rows), r1: f(0.76, rows), v: 2 },
      { c0: f(0.60, cols), c1: f(0.68, cols), r0: f(0.18, rows), r1: f(0.82, rows), v: 3 }
    ];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      if (c >= b.c0 && c <= b.c1 && r >= b.r0 && r <= b.r1) return b.v;
    }
    return 0;
  }

  function initToggles() {
    var toggles = document.querySelectorAll('.d3-toggle');
    toggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var shape = btn.getAttribute('data-shape');
        toggles.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        if (LED.group && LED.pixelGroups) {
          Object.keys(LED.pixelGroups).forEach(function (k) {
            LED.pixelGroups[k].visible = (k === shape);
          });
          LED.activeShape = shape;
        }
      });
    });
  }

  function fallbackPanel() {
    var grid = document.getElementById('d3-grid');
    if (!grid) return;
    var COLS = 12, ROWS = 6, n = COLS * ROWS;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      frag.appendChild(s);
    }
    grid.appendChild(frag);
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

      if (!nome || !emailOk || (digits.length !== 10 && digits.length !== 11) || !env) {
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
