/* ─────────────────────────────────────────────────────────────
   cursor.js — custom cursor markup injected into DOM
   ───────────────────────────────────────────────────────────── */

(function () {
  // Only on desktop
  if (window.matchMedia('(pointer: coarse)').matches) return;

  // Inject cursor elements
  const cursorHTML = `
    <div id="cursor">
      <span class="cursor__label"></span>
    </div>
    <div id="cursor-dot"></div>
  `;
  document.body.insertAdjacentHTML('afterbegin', cursorHTML);

  // Inject cursor styles
  const style = document.createElement('style');
  style.textContent = `
    *, *::before, *::after { cursor: none !important; }

    #cursor {
      position: fixed;
      top: 0; left: 0;
      width: 40px; height: 40px;
      border: 1px solid rgba(255,255,255,0.4);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      margin: -20px 0 0 -20px;
      transition: width 0.3s ease, height 0.3s ease,
                  background 0.3s ease, border-color 0.3s ease;
      display: flex; align-items: center; justify-content: center;
    }

    #cursor-dot {
      position: fixed;
      top: 0; left: 0;
      width: 5px; height: 5px;
      background: #4A8C4A;
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
      margin: -2.5px 0 0 -2.5px;
    }

    #cursor.cursor--hover {
      width: 72px; height: 72px;
      margin: -36px 0 0 -36px;
      background: rgba(74, 140, 74, 0.12);
      border-color: #4A8C4A;
    }

    .cursor__label {
      font-family: 'DM Sans', sans-serif;
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #4A8C4A;
      opacity: 0;
      transition: opacity 0.2s;
    }

    #cursor.cursor--hover .cursor__label { opacity: 1; }
  `;
  document.head.appendChild(style);
})();
