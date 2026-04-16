/* ══════════════════════════════════════
   ГОРИЗОНТАЛЬНЫЙ СКРОЛЛ СТРАНИЦЫ
   Колесо мыши → движение вправо
   ══════════════════════════════════════ */
(function () {
  // Mobile: skip horizontal-scroll takeover entirely — CSS handles layout.
  if (window.innerWidth <= 768) return;

  var page = document.getElementById('hPage');
  if (!page) return;

  // Текущая позиция скролла (плавная)
  var currentX = 0;
  var targetX  = 0;
  var maxX     = 0;
  var raf      = null;

  function setMax() {
    maxX = page.scrollWidth - window.innerWidth;
  }

  // Плавная анимация к targetX
  function animate() {
    var diff = targetX - currentX;

    if (Math.abs(diff) < 0.5) {
      currentX = targetX;
      page.scrollLeft = currentX;
      raf = null;
      return;
    }

    currentX += diff * 0.1;    // 0.1 = инерция (0.05 медленнее, 0.2 быстрее)
    page.scrollLeft = currentX;
    raf = requestAnimationFrame(animate);
  }

  // Перехватываем колесо мыши
  window.addEventListener('wheel', function (e) {
    if (window.innerWidth <= 768) return;
    e.preventDefault();

    setMax();

    // deltaY (вертикаль) → горизонтальное движение
    var delta = e.deltaY || e.deltaX;
    targetX = Math.max(0, Math.min(maxX, targetX + delta));

    if (!raf) {
      raf = requestAnimationFrame(animate);
    }
  }, { passive: false });

  // Touch поддержка (мобильный)
  var touchStartX = 0;
  var touchStartY = 0;

  window.addEventListener('touchstart', function (e) {
    if (window.innerWidth <= 768) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (window.innerWidth <= 768) return;
    var dx = touchStartX - e.touches[0].clientX;
    var dy = touchStartY - e.touches[0].clientY;

    // Горизонтальный свайп
    if (Math.abs(dx) > Math.abs(dy)) {
      e.preventDefault();
      setMax();
      targetX = Math.max(0, Math.min(maxX, targetX + dx * 2));
      touchStartX = e.touches[0].clientX;
      if (!raf) raf = requestAnimationFrame(animate);
    }
  }, { passive: false });

  // Клавиши ← → тоже работают
  window.addEventListener('keydown', function (e) {
    if (window.innerWidth <= 768) return;
    setMax();
    if (e.key === 'ArrowRight') {
      targetX = Math.min(maxX, targetX + 300);
      if (!raf) raf = requestAnimationFrame(animate);
    }
    if (e.key === 'ArrowLeft') {
      targetX = Math.max(0, targetX - 300);
      if (!raf) raf = requestAnimationFrame(animate);
    }
  });

  // Инициализация
  setMax();
  window.addEventListener('resize', setMax);

})();
/* ══════════════════════════════════════ */

/* ══════════════════════════════════════
   DROP MENU TOGGLE
   ══════════════════════════════════════ */
(function () {
  function init() {
    var drop = document.getElementById('mDrop');
    var over = document.getElementById('mOverlay');
    if (!drop || !over) return;

    var on = false;

    var pg = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.m-item[data-page]').forEach(function (a) {
      if (a.dataset.page === pg) a.classList.add('active');
    });

    function openMenu()  { on = true;  drop.classList.add('open');    over.classList.add('open'); }
    function closeMenu() { on = false; drop.classList.remove('open'); over.classList.remove('open'); }

    // Delegated click — works even if button is re-rendered or covered by a wrapper
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && (t.id === 'menuToggle' || (t.closest && t.closest('#menuToggle')))) {
        e.preventDefault();
        e.stopPropagation();
        on ? closeMenu() : openMenu();
      }
    });

    over.addEventListener('click', closeMenu);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && on) closeMenu(); });
    drop.querySelectorAll('a:not([target])').forEach(function (a) { a.addEventListener('click', closeMenu); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* ══════════════════════════════════════ */

/* ══════════════════════════════════════
   PERSONA SWITCHER — PREMIUM TRANSITION
   ══════════════════════════════════════ */
(function () {
  function init() {
    var btns = document.querySelectorAll('.persona-btn');
    var display = document.querySelector('.persona-display');
    var isAnimating = false;
    if (!btns.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (isAnimating) return;
        var id = this.getAttribute('data-persona');
        var current = document.querySelector('.persona-img.is-visible');
        if (current && current.getAttribute('data-persona') === id) return;

        isAnimating = true;

        btns.forEach(function (b) { b.classList.remove('is-active'); });
        this.classList.add('is-active');

        if (display) display.classList.add('is-switching');

        if (current) {
          current.classList.remove('is-visible');
          current.classList.add('is-leaving');
        }

        setTimeout(function () {
          if (current) current.classList.remove('is-leaving');
          var target = document.querySelector('.persona-img[data-persona="' + id + '"]');
          if (target) target.classList.add('is-visible');

          setTimeout(function () {
            if (display) display.classList.remove('is-switching');
            isAnimating = false;
          }, 500);
        }, 350);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* ══════════════════════════════════════ */
