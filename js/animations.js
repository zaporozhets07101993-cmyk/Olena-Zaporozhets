/* ─────────────────────────────────────────────────────────────
   animations.js — scroll reveals, cursor, loader, parallax
   ───────────────────────────────────────────────────────────── */

/* ── 1. Page loader ──────────────────────────────────────── */
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('loader--hidden');
      document.body.classList.add('loaded');
    }, 600);
  });
}

/* ── 2. Scroll-reveal (IntersectionObserver) ─────────────── */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.anim-fade-up, .anim-fade-in, .anim-slide-left, .anim-slide-right, .anim-scale, .fade-up'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible', 'visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

  targets.forEach(el => observer.observe(el));
}

/* ── 3. Custom cursor ────────────────────────────────────── */
function initCursor() {
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursor-dot');
  if (!cursor || !cursorDot) return;

  let mouseX = 0, mouseY = 0;
  let curX = 0, curY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  // Smooth lag for outer ring
  function animateCursor() {
    curX += (mouseX - curX) * 0.12;
    curY += (mouseY - curY) * 0.12;
    cursor.style.transform = `translate(${curX}px, ${curY}px)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states
  const hoverEls = document.querySelectorAll('a, button, .project-row, .portfolio-item, [data-cursor]');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('cursor--hover');
      const label = el.dataset.cursor;
      if (label) cursor.dataset.label = label;
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('cursor--hover');
      delete cursor.dataset.label;
    });
  });
}

/* ── 4. Skill bars animate on enter ─────────────────────── */
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const w = bar.dataset.width || bar.style.width;
        bar.style.width = '0';
        bar.style.transformOrigin = 'left';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bar.style.transition = 'width 1.2s cubic-bezier(0.22, 1, 0.36, 1)';
            bar.style.width = w;
          });
        });
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.4 });

  bars.forEach(bar => {
    bar.dataset.width = bar.style.width;
    bar.style.width = '0';
    observer.observe(bar);
  });
}

/* ── 5. Parallax on scroll ───────────────────────────────── */
function initParallax() {
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;

  function onScroll() {
    const scrollY = window.scrollY;
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.2;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + scrollY) - window.innerHeight / 2;
      el.style.transform = `translateY(${offset * speed}px)`;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ── 6. Nav active link on scroll ───────────────────────── */
function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle(
            'nav-link--active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
}

/* ── 7. Magnetic buttons ─────────────────────────────────── */
function initMagneticButtons() {
  const magnets = document.querySelectorAll('[data-magnetic]');
  magnets.forEach(el => {
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

/* ── 8. Text splitting for hero reveal ───────────────────── */
function initHeroReveal() {
  const words = document.querySelectorAll('.hero-word, .hero-word-italic');
  words.forEach((word, i) => {
    word.style.opacity = '0';
    word.style.clipPath = 'inset(0 100% 0 0)';
    word.style.transition = `opacity 0s, clip-path 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${0.1 + i * 0.14}s`;
    setTimeout(() => {
      word.style.opacity = '1';
      word.style.clipPath = 'inset(0 0% 0 0)';
    }, 100);
  });

  const photoCard = document.querySelector('.hero-photo-card, .hero-photo-placeholder');
  if (photoCard) {
    photoCard.style.opacity = '0';
    photoCard.style.transform = 'translateY(20px)';
    photoCard.style.transition = 'opacity 0.8s ease 0.55s, transform 0.8s cubic-bezier(0.22,1,0.36,1) 0.55s';
    setTimeout(() => {
      photoCard.style.opacity = '1';
      photoCard.style.transform = 'translateY(0)';
    }, 100);
  }

  const heroBottom = document.querySelector('.hero-bottom');
  if (heroBottom) {
    heroBottom.style.opacity = '0';
    heroBottom.style.transition = 'opacity 0.7s ease 0.8s';
    setTimeout(() => { heroBottom.style.opacity = '1'; }, 100);
  }
}

/* ── 9. Counter animation for numbers ───────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.count || el.textContent);
  const suffix = el.dataset.suffix || '';
  const duration = 1400;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

/* ── Init all ────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initScrollReveal();
  initCursor();
  initSkillBars();
  initParallax();
  initNavHighlight();
  initMagneticButtons();
  initHeroReveal();
  initCounters();
});
