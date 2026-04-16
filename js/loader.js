/* ─────────────────────────────────────────────────────────────
   loader.js — page intro loader
   ───────────────────────────────────────────────────────────── */

(function () {
  // Inject loader markup
  const loaderHTML = `
    <div id="loader">
      <div class="loader__inner">
        <span class="loader__name">Olena Zaporozhets</span>
        <div class="loader__bar-wrap">
          <div class="loader__bar"></div>
        </div>
        <span class="loader__label">Loading</span>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('afterbegin', loaderHTML);

  // Inject loader styles
  const style = document.createElement('style');
  style.textContent = `
    #loader {
      position: fixed;
      inset: 0;
      background: #0D0D0D;
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 0.6s ease, visibility 0.6s ease;
    }

    #loader.loader--hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .loader__inner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .loader__name {
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #fff;
    }

    .loader__bar-wrap {
      width: 180px;
      height: 1px;
      background: #222;
      overflow: hidden;
    }

    .loader__bar {
      height: 100%;
      background: #4A8C4A;
      animation: loaderBar 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes loaderBar {
      from { width: 0; }
      to   { width: 100%; }
    }

    .loader__label {
      font-family: 'DM Sans', sans-serif;
      font-size: 10px;
      font-weight: 400;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #555;
    }

    body:not(.loaded) { overflow: hidden; }
  `;
  document.head.appendChild(style);

  // Hide loader after 1.2s
  window.addEventListener('load', () => {
    setTimeout(() => {
      const loader = document.getElementById('loader');
      if (loader) loader.classList.add('loader--hidden');
      document.body.classList.add('loaded');
    }, 1200);
  });
})();
