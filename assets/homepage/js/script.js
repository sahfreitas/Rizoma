
document.addEventListener('DOMContentLoaded', () => {

  const hamburger = document.getElementById('navHamburger');
  const mobileMenu = document.getElementById('navMobile');

  const toggleMenu = (forceClose = false) => {
    const isOpen = mobileMenu.classList.contains('open') || forceClose;
    mobileMenu.classList.toggle('open', !isOpen);
    hamburger.classList.toggle('active', !isOpen);
    hamburger.setAttribute('aria-expanded', String(!isOpen));
    mobileMenu.setAttribute('aria-hidden', String(isOpen));
    document.body.style.overflow = isOpen ? '' : 'hidden';
  };

  hamburger.addEventListener('click', () => toggleMenu());

  mobileMenu.querySelectorAll('.nav-mobile-link').forEach(link => {
    link.addEventListener('click', () => toggleMenu(true));
  });
  mobileMenu.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => toggleMenu(true));
  });

  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 10);
  });

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });

  const heroScrollBtn = document.querySelector('.btn-ghost');
  if (heroScrollBtn) {
    heroScrollBtn.addEventListener('click', () => {
      const target = document.getElementById('como-funciona');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  const fadeEls = document.querySelectorAll('.fade-up');
  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const siblings = [...entry.target.parentElement.querySelectorAll('.fade-up')];
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.08}s`;
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  fadeEls.forEach(el => io.observe(el));

  const animCounter = (el, target, suffix = '') => {
    const dur = 1400;
    const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target < 10 ? (eased * target).toFixed(1) : Math.round(eased * target)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const stripObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      document.querySelectorAll('[data-count]').forEach(el => {
        animCounter(el, parseFloat(el.dataset.count), el.dataset.suffix || '');
      });
      stripObs.disconnect();
    }
  }, { threshold: 0.5 });
  const strip = document.querySelector('.strip');
  if (strip) stripObs.observe(strip);

});