/* shared/delight.js — shared fun layer: confetti, star bursts, tap sparkles

   Loaded after progress.js so sticker awards can celebrate. Safe in tests and
   respects prefers-reduced-motion. No inline styles/scripts (CSP friendly). */
(function () {
  if (typeof document === 'undefined') return;
  const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const motionOff = () => !!(reduced && reduced.matches);
  let layer = null;

  function ensureLayer() {
    if (layer && layer.parentNode) return layer;
    layer = document.getElementById('dl-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'dl-layer';
      layer.className = 'dl-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    return layer;
  }

  function center() {
    return {
      x: (window.innerWidth || 360) / 2,
      y: (window.innerHeight || 640) / 2
    };
  }

  function burst(x, y, count, big) {
    if (motionOff() || typeof document.body === 'undefined') return;
    const host = ensureLayer();
    const n = Math.max(1, Math.min(36, count || 16));
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'dl-p dl-c' + ((Math.random() * 8 | 0) + 1) + (big ? ' dl-big' : '');
      if (i % 3 === 0) p.textContent = '★';
      else if (i % 5 === 0) p.textContent = '✦';
      const a = (Math.PI * 2 * i / n) + Math.random() * 0.6;
      const d = 50 + Math.random() * (big ? 150 : 90);
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      host.appendChild(p);
      const dx = Math.cos(a) * d;
      const dy = Math.sin(a) * d - (big ? 30 : 8);
      if (p.animate) {
        p.animate([
          { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) rotate(' + ((Math.random() * 300 - 150) | 0) + 'deg) scale(' + (big ? 1.25 : 0.6) + ')', opacity: 0 }
        ], { duration: 650 + Math.random() * (big ? 450 : 250), easing: 'cubic-bezier(.15,.7,.25,1)', fill: 'forwards' });
      }
      setTimeout(() => { try { p.remove(); } catch (e) {} }, 1150);
    }
  }

  function flash() {
    if (motionOff() || typeof document.body === 'undefined') return;
    const f = document.createElement('div');
    f.className = 'dl-flash';
    f.setAttribute('aria-hidden', 'true');
    document.body.appendChild(f);
    setTimeout(() => { try { f.remove(); } catch (e) {} }, 620);
  }

  function reward(id, stars) {
    const c = center();
    burst(c.x, c.y, stars >= 3 ? 30 : 20, true);
    flash();
    const badge = document.createElement('div');
    badge.className = 'dl-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = stars >= 3 ? '🌟' : '⭐';
    document.body.appendChild(badge);
    setTimeout(() => { try { badge.remove(); } catch (e) {} }, 1000);
    try { if (navigator.vibrate) navigator.vibrate([15, 30, 20]); } catch (e) {}
  }

  /* Tap sparkles on buttons and tiles. */
  document.addEventListener('pointerdown', function (ev) {
    if (motionOff()) return;
    const t = ev.target && ev.target.closest ? ev.target.closest('button, a.tile, [role="button"]') : null;
    if (!t || t.disabled || t.getAttribute('aria-disabled') === 'true') return;
    const x = (ev.clientX || center().x);
    const y = (ev.clientY || center().y);
    burst(x, y, 6, false);
  }, { passive: true });

  /* Hook sticker awards after progress.js is ready. */
  function hookProgress() {
    if (!window.ARG || !window.ARG.progress || window.ARG.progress.__delight) return;
    const orig = window.ARG.progress.award;
    window.ARG.progress.award = function (id, stars) {
      const before = window.ARG.progress.starsOf(id);
      const got = orig.apply(this, arguments);
      if (got > before) {
        reward(id, got);
        try { document.dispatchEvent(new CustomEvent('arg:reward', { detail: { id, stars: got } })); } catch (e) {}
      }
      return got;
    };
    window.ARG.progress.__delight = true;
  }
  hookProgress();
  setTimeout(hookProgress, 0);

  function addRandom() {
    if (!document.body || document.body.dataset.page !== 'home') return;
    if (document.getElementById('dl-random')) return;
    const pick = () => {
      const list = document.querySelectorAll('a.tile:not(.is-off)');
      if (!list.length) return;
      const el = list[Math.floor(Math.random() * list.length)];
      if (el && el.click) el.click();
    };
    const b = document.createElement('button');
    b.id = 'dl-random';
    b.type = 'button';
    b.className = 'dl-random';
    const label = () => (document.documentElement.lang || '').startsWith('zh') ? '随机玩一个' : 'Surprise me';
    b.innerHTML = '<span>🎲</span>';
    const text = document.createElement('em');
    text.style.fontStyle = 'normal';
    text.textContent = label();
    b.appendChild(text);
    b.addEventListener('click', pick);
    document.addEventListener('arg:lang', () => { text.textContent = label(); });
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addRandom);
  else addRandom();
  setTimeout(addRandom, 50);

  window.ARG = window.ARG || {};
  ARG.delight = { burst, reward, flash, burstCenter: function (n, big) { const c = center(); burst(c.x, c.y, n || 18, !!big); } };
})();
