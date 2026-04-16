/* ─────────────────────────────────────────────────────────────
   exp-hover.js — floating logo circle that follows the cursor
   triggered by hovering the entire experience row
   ───────────────────────────────────────────────────────────── */

(function () {
  if (!window.matchMedia('(hover: hover)').matches) return;

  /* ── Floating circle ── */
  const float = document.createElement('div');
  float.id = 'exp-logo-float';
  const floatImg = document.createElement('img');
  floatImg.alt = '';
  float.appendChild(floatImg);
  document.body.appendChild(float);

  /* ── State ── */
  let mouseX = 0, mouseY = 0;
  let curX   = 0, curY   = 0;
  let active = false;

  const LERP     = 0.09;   // inertia — lower = more lag
  const OFFSET_X = -44;    // center circle on cursor X
  const OFFSET_Y = -44;    // center circle on cursor Y

  function lerp(a, b, t) { return a + (b - a) * t; }

  function tick() {
    const targetX = mouseX + OFFSET_X;
    const targetY = mouseY + OFFSET_Y;
    const dx = targetX - curX;
    const dy = targetY - curY;
    curX = lerp(curX, targetX, LERP);
    curY = lerp(curY, targetY, LERP);

    // Droplet stretch along direction of motion (only while active)
    const dist = Math.hypot(dx, dy);
    const stretch = active ? Math.min(dist / 160, 0.45) : 0;
    const base = active ? 1 : 0.6;
    const sx = base * (1 + stretch);
    const sy = base * (1 - stretch * 0.55);
    const angle = active ? Math.atan2(dy, dx) * 180 / Math.PI : -12;

    float.style.transform =
      `translate3d(${curX}px,${curY}px,0) rotate(${angle}deg) scale(${sx}, ${sy})`;
    requestAnimationFrame(tick);
  }

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  /* ── Attach to each row ── */
  document.querySelectorAll('.exp-row').forEach((row) => {
    const company = row.querySelector('.exp-company[data-logo]');
    if (!company) return;

    row.addEventListener('mouseenter', () => {
      floatImg.src = company.dataset.logo;
      active = true;
      // snap start position so it doesn't fly from 0,0
      curX = mouseX + OFFSET_X;
      curY = mouseY + OFFSET_Y;
      float.classList.add('is-visible');
    });

    row.addEventListener('mouseleave', () => {
      active = false;
      float.classList.remove('is-visible');
    });
  });

  tick();
})();
