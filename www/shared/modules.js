/* shared/modules.js — per-activity on/off switches from /admin/
   Disabled activities are removed from the home menu and direct visits are
   blocked with a clear message. Re-checks every 60 seconds. */
(function () {
  const $ = (typeof document !== 'undefined') ? document : null;
  if (!$) return;
  let modules = {};
  let overlay = null;

  function pageKey() {
    const b = $.body;
    if (b && b.dataset && b.dataset.page) return b.dataset.page;
    const parts = (location.pathname || '/').split('/').filter(Boolean);
    if (!parts.length || parts[0] === 'index.html') return 'home';
    return parts[0];
  }

  function applyHome() {
    const tiles = $.querySelectorAll ? $.querySelectorAll('a.tile[href]') : [];
    Array.prototype.forEach.call(tiles, a => {
      const href = a.getAttribute('href') || '';
      const key = href.split('/')[0];
      const off = key && modules[key] === false;
      a.classList.toggle('is-off', !!off);
      if (off) a.setAttribute('aria-hidden', 'true');
      else a.removeAttribute('aria-hidden');
    });
    const groups = $.querySelectorAll ? $.querySelectorAll('.group') : [];
    Array.prototype.forEach.call(groups, g => {
      const vis = g.querySelectorAll('a.tile:not(.is-off)').length;
      g.classList.toggle('is-off-group', vis === 0);
    });
  }

  function overlayFor(key) {
    if (!overlay) {
      overlay = $.createElement('div');
      overlay.id = 'module-off';
      overlay.className = 'module-off';
      overlay.innerHTML =
        '<div class="module-off-card">' +
          '<div class="module-off-ico">◌</div>' +
          '<h1>This activity is turned off</h1>' +
          '<p>这个游戏目前已被关闭。</p>' +
          '<p class="module-off-sub">It can be enabled again from the admin dashboard.<br/>可以在管理后台重新开启。</p>' +
          '<a class="module-off-back" href="../index.html">‹ Back to menu / 返回菜单</a>' +
        '</div>';
      $.body.appendChild(overlay);
    }
    overlay.hidden = false;
  }

  function applyPage() {
    const key = pageKey();
    if (key === 'home') { applyHome(); return; }
    if (modules[key] === false) overlayFor(key);
    else if (overlay) overlay.hidden = true;
  }

  function load() {
    if (typeof fetch !== 'function') return;
    fetch('/api/analytics/config', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !d.modules) return;
        modules = d.modules;
        writeCache();
        applyPage();
      })
      .catch(() => {});
  }

  function readCache() {
    try {
      const raw = localStorage.getItem('arg.modules.v1');
      if (!raw) return null;
      const d = JSON.parse(raw);
      return d && typeof d === 'object' ? d : null;
    } catch (e) { return null; }
  }
  function writeCache() {
    try { localStorage.setItem('arg.modules.v1', JSON.stringify(modules)); } catch (e) {}
  }

  function boot() {
    const cached = readCache();
    if (cached) { modules = cached; applyPage(); }
    load();
    setInterval(load, 60000);
  }

  if ($.readyState === 'loading') $.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
