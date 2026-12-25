/* shared/depth.js — 3D tilt for home tiles and stage light tracking.
   Pointer-only, pointer-fine only; never blocks clicks or touch scrolling. */
(function () {
  if (typeof document === 'undefined') return;
  const fine = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  let active = null, raf = 0, last = null;
  const rafFn = window.requestAnimationFrame || (fn => setTimeout(fn, 16));

  function reset(el) {
    if (!el || !el.style) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  function move() {
    raf = 0;
    if (!active || !last) return;
    const r = active.getBoundingClientRect ? active.getBoundingClientRect() : null;
    if (!r || !r.width || !r.height) return;
    const x = Math.max(0, Math.min(1, (last.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (last.clientY - r.top) / r.height));
    active.style.setProperty('--ry', ((x - 0.5) * 11).toFixed(2) + 'deg');
    active.style.setProperty('--rx', ((0.5 - y) * 9).toFixed(2) + 'deg');
  }

  document.addEventListener('pointermove', function (ev) {
    if (!fine || !fine.matches) return;
    if (ev.pointerType === 'touch') return;
    const tile = ev.target && ev.target.closest ? ev.target.closest('a.tile') : null;
    if (!tile) {
      if (active) { reset(active); active = null; }
      return;
    }
    if (tile !== active) {
      if (active) reset(active);
      active = tile;
    }
    last = ev;
    if (!raf) raf = rafFn(move);
  }, { passive: true });

  document.addEventListener('pointerleave', function () {
    if (active) { reset(active); active = null; }
  }, { passive: true });

  /* stage light follows the pointer on activity pages */
  document.addEventListener('pointermove', function (ev) {
    if (ev.pointerType === 'touch') return;
    const scene = document.getElementById('scene');
    if (!scene || !scene.getBoundingClientRect) return;
    const r = scene.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
    scene.style.setProperty('--sx', (10 + x * 80).toFixed(1) + '%');
    scene.style.setProperty('--sy', (8 + y * 70).toFixed(1) + '%');
  }, { passive: true });
})();
