(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- GSAP animations ---------- */
  if (window.gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    initAnimations();
  }

  /* ---------- Three.js LED panel ---------- */
  if (window.THREE) {
    initLED();
  } else {
    fallbackPanel();
  }

  /* ---------- WhatsApp form ---------- */
  initForm();

  function initAnimations() {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('.hero .eyebrow', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 })
      .fromTo('.hero h1', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.35')
      .fromTo('.hero .hero__sub', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '-=0.45')
      .fromTo('.hero__media', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.45');

    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      if (el.closest('.hero')) return;
      gsap.fromTo(el, { y: 24, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    stagger('.solucoes .card');
    stagger('.gallery .tile');
    stagger('.stats .stat');
    stagger('.diff .diff__item');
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

  function initLED() {
    var stage = document.getElementById('d3-stage');
    var panel = document.getElementById('d3-panel');
    if (!stage) return;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      fallbackPanel();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    stage.appendChild(renderer.domElement);

    var group = new THREE.Group();
    scene.add(group);

    group.add(new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 3.4, 0.16),
      new THREE.MeshBasicMaterial({ color: 0x0d1016 })
    ));
    var frame = new THREE.Mesh(
      new THREE.BoxGeometry(6.18, 3.58, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x232a38 })
    );
    frame.position.z = -0.06;
    group.add(frame);

    var COLS = 48, ROWS = 27;
    var count = COLS * ROWS;
    var pixels = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.09, 0.09, 0.03),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      count
    );
    var dummy = new THREE.Object3D();
    var tmp = new THREE.Color();
    var gap = 0.11;
    var w = COLS * gap, h = ROWS * gap;
    var ox = -w / 2 + gap / 2, oy = -h / 2 + gap / 2;
    var i = 0, r, c;
    for (r = 0; r < ROWS; r++) {
      for (c = 0; c < COLS; c++) {
        dummy.position.set(ox + c * gap, oy + r * gap, 0.12);
        dummy.updateMatrix();
        pixels.setMatrixAt(i, dummy.matrix);
        pixels.setColorAt(i, tmp.setRGB(0.05, 0.05, 0.07));
        i++;
      }
    }
    pixels.instanceMatrix.needsUpdate = true;
    if (pixels.instanceColor) pixels.instanceColor.needsUpdate = true;
    group.add(pixels);

    var WHITE = new THREE.Color('#f2f1ed');
    var RED = new THREE.Color('#f04438');
    var BLUE = new THREE.Color('#214eff');
    var bars = [
      { c0: 13, c1: 17, r0: 9, r1: 18, color: WHITE },
      { c0: 21, c1: 25, r0: 7, r1: 20, color: RED },
      { c0: 29, c1: 33, r0: 5, r1: 22, color: BLUE }
    ];

    function updatePixels(t) {
      var idx = 0, b, bar, found = 0;
      for (r = 0; r < ROWS; r++) {
        for (c = 0; c < COLS; c++) {
          bar = null;
          for (b = 0; b < 3; b++) {
            var B = bars[b];
            if (c >= B.c0 && c <= B.c1 && r >= B.r0 && r <= B.r1) { bar = B; found = b; break; }
          }
          if (bar) {
            var pulse = 0.72 + 0.28 * Math.sin(t * 2.2 + found * 1.4);
            tmp.copy(bar.color).multiplyScalar(pulse);
          } else {
            var wv = Math.sin(t * 1.7 + (c - r) * 0.3);
            var shimmer = (wv * 0.5 + 0.5) * 0.34;
            tmp.setRGB(0.02 + shimmer * 0.25, 0.02 + shimmer * 0.3, 0.05 + shimmer * 0.55);
          }
          pixels.setColorAt(idx, tmp);
          idx++;
        }
      }
      if (pixels.instanceColor) pixels.instanceColor.needsUpdate = true;
    }

    function resize() {
      var W = stage.clientWidth || 600;
      var H = stage.clientHeight || 380;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) {
      updatePixels(0);
      renderer.render(scene, camera);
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
      group.rotation.y = curX;
      group.rotation.x = curY;
      group.position.y = Math.sin(t * 0.6) * 0.08;
      renderer.render(scene, camera);
    }
    render();

    if (panel) panel.style.display = 'none';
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

  function initForm() {
    var form = document.getElementById('form-orcamento');
    var error = document.getElementById('form-error');
    var WA = '5521999473143';
    if (!form) return;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(form);
      var nome = (data.get('nome') || '').toString().trim();
      var tel = (data.get('telefone') || '').toString().trim();
      var local = (data.get('local') || '').toString().trim();
      var obj = (data.get('objetivo') || '').toString().trim();

      var digits = tel.replace(/\D/g, '');
      if (!nome || (digits.length !== 10 && digits.length !== 11)) {
        if (error) error.hidden = false;
        return;
      }
      if (error) error.hidden = true;

      var lines = ['Olá, Almo Rael! Quero conversar sobre um projeto de tela de LED sob medida.'];
      lines.push('Nome: ' + nome);
      lines.push('WhatsApp: ' + tel);
      if (local) lines.push('Localização: ' + local);
      if (obj) lines.push('Objetivo: ' + obj);

      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  }
})();
