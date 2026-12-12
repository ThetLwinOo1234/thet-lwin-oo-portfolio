(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const root = document.documentElement;
  const header = $('.site-header');
  const nav = $('#navbar');
  const menu = $('#menu-toggle');
  const themeButton = $('#theme-toggle');
  const progress = $('#scroll-progress');
  const topButton = $('#back-to-top');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme preference: saved locally and applied without a flash on reload.
  const applyTheme = theme => {
    root.dataset.theme = theme;
    const light = theme === 'light';
    themeButton.innerHTML = light ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
    themeButton.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = light ? '#f5f7fb' : '#0b1020';
    try { localStorage.setItem('portfolio-theme', theme); } catch (_) {}
  };
  applyTheme(root.dataset.theme || 'dark');
  themeButton.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  // Mobile menu has one source of truth: aria-expanded.
  const closeMenu = () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
  };
  menu.addEventListener('click', event => {
    event.stopPropagation();
    const open = menu.getAttribute('aria-expanded') !== 'true';
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('#navbar a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !header.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
  });
  window.addEventListener('resize', () => { if (innerWidth > 760) closeMenu(); }, { passive: true });

  // Typing headline, disabled for visitors who request reduced motion.
  const typing = $('#typing');
  const phrases = ['modern websites.', 'full stack apps.', 'digital experiences.'];
  if (typing) {
    if (reduceMotion) typing.textContent = phrases[0];
    else {
      let word = 0, char = 0, deleting = false;
      const tick = () => {
        const phrase = phrases[word];
        char += deleting ? -1 : 1;
        typing.textContent = phrase.slice(0, char);
        let delay = deleting ? 38 : 78;
        if (!deleting && char === phrase.length) { deleting = true; delay = 1350; }
        else if (deleting && char === 0) { deleting = false; word = (word + 1) % phrases.length; delay = 350; }
        window.setTimeout(tick, delay);
      };
      tick();
    }
  }

  // Scroll effects: progress bar, sticky header, back-to-top, active section.
  const sections = $$('main section[id]');
  const navLinks = $$('#navbar a');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
      header.classList.toggle('scrolled', scrollY > 24);
      topButton.classList.toggle('visible', scrollY > 500);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    $$('.reveal').forEach((element, index) => {
      element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      revealObserver.observe(element);
    });
  } else $$('.reveal').forEach(element => element.classList.add('is-visible'));

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // EmailJS integration retains the existing project credentials/configuration.
  const form = $('#contact-form');
  if (form) form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('#send-btn');
    const status = $('#form-status');
    if (!window.emailjs) {
      status.textContent = 'Email service is not available. Please email me directly.';
      status.style.color = '#e58b36';
      return;
    }
    button.disabled = true;
    button.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin"></i>';
    status.textContent = '';
    try {
      await window.emailjs.sendForm('service_vymshcu', 'template_6za039d', form);
      status.textContent = 'Message sent successfully!';
      status.style.color = '#20b981';
      form.reset();
    } catch (error) {
      console.error('EmailJS error:', error);
      status.textContent = 'Unable to send right now. Please try again or email me directly.';
      status.style.color = '#e05252';
    } finally {
      button.disabled = false;
      button.innerHTML = 'Send message <i class="fa-solid fa-paper-plane"></i>';
    }
  });
})();


const EMAILJS_PUBLIC_KEY = 'hn1wryvocJ6vrCli8';
const EMAILJS_SERVICE_ID = 'service_vymshcu';
const EMAILJS_TEMPLATE_ID = 'template_6za039d';

emailjs.init({
    publicKey: EMAILJS_PUBLIC_KEY
});

// Send Email
emailjs.sendForm(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    form
);

