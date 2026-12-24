/* Admin dashboard — play time by activity and sub-section. */
(function () {
  const $ = id => document.getElementById(id);
  let key = '';
  let enabled = null;
  let refreshTimer = 0;

  function msg(text, err) {
    const el = $('ad-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'ad-msg' + (err ? ' err' : '');
  }
  function loginMsg(text, err) {
    const el = $('ad-login-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'ad-msg' + (err ? ' err' : '');
  }

  function fmt(ms) {
    const s = Math.round(ms / 1000);
    if (s < 60) return s + ' s';
    const m = Math.floor(s / 60), r = s % 60;
    if (m < 60) return m + 'm ' + String(r).padStart(2, '0') + 's';
    const h = Math.floor(m / 60), mm = m % 60;
    return h + 'h ' + String(mm).padStart(2, '0') + 'm';
  }
  function ago(ts) {
    if (!ts) return '—';
    const d = Math.max(0, Date.now() - ts);
    if (d < 60000) return Math.round(d / 1000) + 's ago';
    if (d < 3600000) return Math.round(d / 60000) + 'm ago';
    if (d < 86400000) return Math.round(d / 3600000) + 'h ago';
    return Math.round(d / 86400000) + 'd ago';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  function show(view) {
    $('ad-login').hidden = view !== 'login';
    $('ad-view').hidden = view !== 'view';
  }

  function paintModules(data) {
    const mods = data.modules || {};
    const acts = data.activities || Object.keys(mods).sort();
    const host = $('ad-modules');
    if (!host) return;
    host.innerHTML = acts.map(k => {
      const on = mods[k] !== false;
      return '<div class="ad-mod' + (on ? '' : ' off') + '">' +
        '<b title="' + esc(k) + '">' + esc(k) + '</b>' +
        '<button class="ad-mod-btn' + (on ? '' : ' off') + '" type="button" data-mod="' + esc(k) + '" data-on="' + (on ? '1' : '0') + '">' + (on ? 'ON' : 'OFF') + '</button>' +
      '</div>';
    }).join('');
  }

  async function toggleModule(modKey, on, btn) {
    if (!modKey) return;
    if (btn) btn.disabled = true;
    try {
      const r = await fetch('/api/modules/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key },
        body: JSON.stringify({ key: modKey, enabled: on })
      });
      if (r.status === 401) { show('login'); loginMsg('Wrong admin key.', true); return; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      await load();
      msg(modKey + (on ? ' enabled.' : ' disabled.'));
    } catch (e) {
      msg('Module toggle failed: ' + e.message, true);
      if (btn) btn.disabled = false;
    }
  }

  function paint(data) {
    paintModules(data);
    enabled = data.enabled !== false;
    $('ad-state').textContent = enabled ? 'ON' : 'OFF';
    $('ad-state').className = enabled ? 'ad-state-on' : 'ad-state-off';
    $('ad-total').textContent = fmt(data.totalMs || 0);
    const acts = new Set((data.rows || []).map(r => r.activity));
    $('ad-activities').textContent = String(acts.size);
    $('ad-updated').textContent = data.generatedAt ? new Date(data.generatedAt).toLocaleTimeString() : '—';
    const btn = $('ad-toggle');
    btn.textContent = enabled ? 'Disable tracking' : 'Enable tracking';
    btn.classList.toggle('warn', enabled);
    const rows = (data.rows || []).slice().sort((a, b) => a.activity.localeCompare(b.activity) || b.totalMs - a.totalMs);
    $('ad-rows').innerHTML = rows.map(r =>
      '<tr>' +
        '<td>' + esc(r.activity) + '</td>' +
        '<td class="ad-section">' + esc(r.section) + '</td>' +
        '<td>' + esc(r.label || r.section) + '</td>' +
        '<td>' + esc(r.plays) + '</td>' +
        '<td class="ad-total">' + fmt(r.totalMs) + '</td>' +
        '<td>' + fmt(r.plays ? r.totalMs / r.plays : 0) + '</td>' +
        '<td class="ad-last">' + ago(r.last) + '</td>' +
      '</tr>'
    ).join('') || '<tr><td colspan="7" class="ad-empty">No play time recorded yet.</td></tr>';
  }

  async function load() {
    if (!key) { show('login'); return; }
    try {
      const r = await fetch('/api/analytics/summary', { headers: { 'X-Admin-Key': key }, cache: 'no-store' });
      if (r.status === 401) {
        show('login');
        loginMsg('Wrong admin key.', true);
        return;
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      show('view');
      paint(data);
      msg('');
    } catch (e) {
      msg('Could not load: ' + e.message, true);
    }
  }

  async function toggle() {
    if (enabled === null) return;
    const next = !enabled;
    try {
      const r = await fetch('/api/analytics/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key },
        body: JSON.stringify({ enabled: next })
      });
      if (r.status === 401) { show('login'); loginMsg('Wrong admin key.', true); return; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      enabled = d.enabled;
      await load();
      msg(enabled ? 'Tracking is ON.' : 'Tracking is OFF. Browsers stop sending after their next check (up to 60 s).');
    } catch (e) {
      msg('Toggle failed: ' + e.message, true);
    }
  }

  function open() {
    key = $('ad-key').value.trim();
    if (!key) { loginMsg('Enter the admin key.', true); return; }
    try { sessionStorage.setItem('pl-admin-key', key); } catch (e) {}
    loginMsg('');
    load();
  }

  function boot() {
    try { key = sessionStorage.getItem('pl-admin-key') || ''; } catch (e) {}
    if (key) { $('ad-key').value = key; load(); } else show('login');
    $('ad-open').addEventListener('click', open);
    $('ad-key').addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    $('ad-refresh').addEventListener('click', load);
    $('ad-toggle').addEventListener('click', toggle);
    const modHost = $('ad-modules');
    if (modHost) modHost.addEventListener('click', ev => {
      const b = ev.target && ev.target.closest ? ev.target.closest('[data-mod]') : null;
      if (!b) return;
      const on = b.dataset.on === '1';
      toggleModule(b.dataset.mod, !on, b);
    });
    $('ad-forget').addEventListener('click', () => {
      key = '';
      try { sessionStorage.removeItem('pl-admin-key'); } catch (e) {}
      $('ad-key').value = '';
      show('login');
      loginMsg('Key forgotten.', false);
    });
    refreshTimer = setInterval(() => { if (key && !document.hidden) load(); }, 15000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
