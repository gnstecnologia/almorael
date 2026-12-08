import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { isValidBrazilianPhone, leadWhatsAppUrl } from '../lead.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export function initInteractions() {
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cleanup = [];
  const media = gsap.matchMedia();
  const scenes = [];
  let disposed = false;
  const faqAnswers = [...document.querySelectorAll('.faq-answer')];
  const magneticButtons = [...document.querySelectorAll('.magnetic')];
  const header = document.querySelector('.header');
  const navigation = document.querySelector('.nav');
  const menu = document.querySelector('.menu-button');

  function on(target, type, listener, options) {
    target.addEventListener(type, listener, options);
    cleanup.push(() => target.removeEventListener(type, listener, options));
  }
  const closeMenu = () => {
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Abrir menu');
    navigation.classList.remove('open');
  };
  on(menu, 'click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    navigation.classList.toggle('open', open);
  });
  on(document, 'keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      closeMenu();
      menu.focus();
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    on(link, 'click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      closeMenu();
      const hash = link.getAttribute('href');
      const focusTarget = () => {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        history.replaceState(null, '', hash);
      };
      if (reducedQuery.matches) {
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 82 });
        focusTarget();
      } else {
        gsap.to(window, { duration: .95, scrollTo: { y: target, offsetY: 82, autoKill: true }, ease: 'power3.inOut', onComplete: focusTarget });
      }
    });
  });
  on(window, 'scroll', () => header.classList.toggle('scrolled', window.scrollY > 24), { passive: true });
  header.classList.toggle('scrolled', window.scrollY > 24);

  const details = [...document.querySelectorAll('.faq-item')];
  function setDetail(detail, open) {
    const answer = detail.querySelector('.faq-answer');
    gsap.killTweensOf(answer);
    if (open) {
      detail.open = true;
      if (!reducedQuery.matches) {
        gsap.fromTo(answer, { height: 0, opacity: .3 }, { height: answer.scrollHeight, opacity: 1, duration: .35, clearProps: 'height,opacity', ease: 'power2.out', onComplete: () => ScrollTrigger.refresh() });
      }
    } else if (!reducedQuery.matches) {
      gsap.to(answer, { height: 0, opacity: 0, duration: .25, onComplete: () => {
        detail.open = false;
        gsap.set(answer, { clearProps: 'height,opacity' });
        ScrollTrigger.refresh();
      } });
    } else detail.open = false;
  }
  details.forEach((detail) => on(detail.querySelector('summary'), 'click', (event) => {
    event.preventDefault();
    const opening = !detail.open;
    if (opening) details.filter((other) => other !== detail && other.open).forEach((other) => setDetail(other, false));
    setDetail(detail, opening);
  }));

  const form = document.querySelector('#form-orcamento');
  if (form) {
    const error = form.querySelector('#form-error');
    const panels = [...form.querySelectorAll('.form__panel')];
    const steps = [...form.querySelectorAll('.form__step')];
    const barFill = form.querySelector('.form__bar-fill');
    const nextBtn = form.querySelector('.form__next');
    const backBtn = form.querySelector('.form__back');
    const submitBtn = form.querySelector('.form__submit');
    const total = panels.length;
    let current = 1;
    const requiredByStep = { 1: ['name', 'email', 'phone'], 2: ['environment', 'location'], 3: [] };

    function fieldValid(name) {
      const el = form.elements[name];
      if (!el) return true;
      const value = (el.value || '').trim();
      if (!value) return false;
      if (name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (name === 'phone') return isValidBrazilianPhone(value);
      return true;
    }
    function setStep(n) {
      current = n;
      panels.forEach((p) => p.classList.toggle('is-active', Number(p.dataset.panel) === n));
      steps.forEach((s) => {
        s.classList.toggle('is-active', Number(s.dataset.step) <= n);
        s.classList.toggle('is-current', Number(s.dataset.step) === n);
      });
      barFill.style.width = ((n - 1) / (total - 1) * 100) + '%';
      backBtn.hidden = n === 1;
      nextBtn.hidden = n === total;
      submitBtn.hidden = n !== total;
    }
    function validateStep(n) {
      const names = requiredByStep[n] || [];
      for (const name of names) {
        if (!fieldValid(name)) { form.elements[name].focus(); return false; }
      }
      return true;
    }
    on(nextBtn, 'click', () => {
      if (validateStep(current)) { error.hidden = true; setStep(current + 1); }
      else error.hidden = false;
    });
    on(backBtn, 'click', () => { error.hidden = true; setStep(current - 1); });
    on(form, 'input', () => { error.hidden = true; });
    on(form, 'submit', (event) => {
      event.preventDefault();
      const allRequired = ['name', 'email', 'phone', 'environment', 'location'];
      const stepOf = { name: 1, email: 1, phone: 1, environment: 2, location: 2 };
      const firstInvalid = allRequired.find((name) => !fieldValid(name));
      if (firstInvalid) {
        setStep(stepOf[firstInvalid]);
        error.hidden = false;
        return;
      }
      error.hidden = true;
      const url = leadWhatsAppUrl(new FormData(form));
      const opened = window.open(url, '_blank');
      if (opened) opened.opener = null;
      else window.location.assign(url);
    });
  }

  media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 801px)', pointer: '(pointer: fine)' }, (context) => {
    const { motion, pointer } = context.conditions;
    gsap.to('.page-progress', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: .2 } });
    if (!motion) return;
    const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
    entrance.from('.hero-overline', { opacity: 0, y: 15, duration: .7 })
      .from('.line-mask > span', { yPercent: 110, duration: 1.1, stagger: .13 }, .1)
      .from('.hero-description, .hero-actions, .hero-location', { opacity: 0, y: 20, duration: .8, stagger: .1 }, .5)
      .from('.hero-media', { opacity: 0, scale: .96, duration: 1.2 }, .2)
      .from('.hero-bottom', { opacity: 0, duration: .8 }, .9);
    gsap.utils.toArray('[data-reveal]').forEach((element) => {
      gsap.from(element, { y: 28, opacity: 0, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 92%', once: true } });
    });
    gsap.from('.process-track-line', { scaleX: 0, ease: 'none', scrollTrigger: { trigger: '.process-track', start: 'top 82%', end: 'bottom 50%', scrub: .6 } });
    gsap.to('.ambient-light', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    const unbind = [];
    if (pointer) {
      document.querySelectorAll('.magnetic').forEach((button) => {
        const move = (event) => {
          const rect = button.getBoundingClientRect();
          gsap.to(button, { x: (event.clientX - rect.left - rect.width / 2) * .1, y: (event.clientY - rect.top - rect.height / 2) * .14, duration: .3, ease: 'power2.out' });
        };
        const leave = () => gsap.to(button, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.5)' });
        button.addEventListener('pointermove', move);
        button.addEventListener('pointerleave', leave);
        unbind.push(() => { button.removeEventListener('pointermove', move); button.removeEventListener('pointerleave', leave); gsap.killTweensOf(button); gsap.set(button, { clearProps: 'transform' }); });
      });
    }
    return () => unbind.forEach((fn) => fn());
  });

  // Keep the Three.js payload in its own lazy chunk, leaving content and conversion available first.
  import('./led-scene.js').then(({ mountLedScene }) => {
    if (disposed) return;
    const led = mountLedScene(document.querySelector('#led-scene'), { reducedMotion: reducedQuery.matches, variant: 'hero' });
    const engineering = mountLedScene(document.querySelector('#engineering-scene'), { reducedMotion: reducedQuery.matches, variant: 'engineering' });
    scenes.push(led, engineering);
    if (!led.available) document.querySelector('.scene-control').hidden = true;
    document.querySelectorAll('.mode').forEach((button) => on(button, 'click', () => {
      document.querySelectorAll('.mode').forEach((mode) => {
        mode.classList.toggle('active', mode === button);
        mode.setAttribute('aria-pressed', String(mode === button));
      });
      led.setMode(Number(button.dataset.mode));
    }));
    media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 801px)' }, (context) => {
      const { motion } = context.conditions;
      if (motion) {
        ScrollTrigger.create({ trigger: '.led-stage', start: 'top top', end: 'bottom top', onUpdate: (self) => led.setScroll(self.progress) });
      }
      // A seção técnica é um palco contínuo: os três elementos têm animações próprias,
      // sem pin ou desmontagem guiada pelo scroll.
      engineering.setExplode(0);
      document.querySelectorAll('.engineering-step').forEach((item) => item.classList.add('active'));
      document.querySelectorAll('.technical-scale [data-layer]').forEach((item) => item.classList.add('active'));
    });
    ScrollTrigger.refresh();
  }).catch((error) => {
    console.warn('Experiência 3D indisponível; conteúdo e orçamento permanecem disponíveis.', error);
    document.querySelectorAll('.scene-host').forEach((host) => { host.dataset.webgl = 'unavailable'; });
    const control = document.querySelector('.scene-control');
    if (control) control.hidden = true;
  });

  document.fonts?.ready.then(() => { if (!disposed) ScrollTrigger.refresh(); });
  const dispose = () => {
    disposed = true;
    media.revert();
    gsap.killTweensOf(window);
    faqAnswers.forEach((answer) => gsap.killTweensOf(answer));
    magneticButtons.forEach((button) => gsap.killTweensOf(button));
    cleanup.forEach((fn) => fn());
    scenes.forEach((scene) => scene.destroy());
  };
  if (import.meta.hot) import.meta.hot.dispose(dispose);
  return dispose;
}
