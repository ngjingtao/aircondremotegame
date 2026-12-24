/* shared/telemetry.js — play-time analytics (teacher/admin dashboard)

   One section is active at a time: the page, a lesson step, or a Play mode.
   Only active, visible time is counted. The server can switch tracking off
   from /admin/; this script asks /api/analytics/config on load and every 60s. */
(function () {
  const $ = (typeof document !== 'undefined') ? document : null;
  if (!$) return;

  let enabled = false;
  let current = null;
  let acc = 0;
  let startedAt = 0;
  let visible = true;
  let loading = false;
  let timer = 0;

  function now() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }

  function activity() {
    const b = $.body;
    if (b && b.dataset && b.dataset.page) return b.dataset.page;
    const parts = (location.pathname || '/').split('/').filter(Boolean);
    if (!parts.length || parts[0] === 'index.html') return 'home';
    return parts[0];
  }

  function send(durationMs) {
    if (!enabled || !current) return;
    if (!(durationMs >= 1000 && durationMs <= 3600000)) return;
    const payload = {
      activity: activity(),
      section: current.section,
      label: current.label || current.section,
      durationMs: Math.round(durationMs)
    };
    try {
      if (typeof fetch === 'function') {
        fetch('/api/analytics/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true
        }).catch(() => {});
      }
    } catch (e) {}
  }

  function pause() {
    if (!current || !visible) return;
    acc += Math.max(0, now() - startedAt);
    startedAt = now();
  }

  function flush() {
    if (!current || !enabled) return;
    if (visible) acc += Math.max(0, now() - startedAt);
    startedAt = now();
    if (acc >= 1000) {
      send(acc);
      acc = 0;
    }
  }

  function startSection() {
    startedAt = now();
  }

  function setSection(section, label) {
    if (!section) return;
    flush();
    current = { section: String(section).slice(0, 80), label: String(label || section).slice(0, 120) };
    acc = 0;
    startedAt = now();
  }

  function loadConfig() {
    if (loading) return;
    if (typeof fetch !== 'function') return;
    loading = true;
    fetch('/api/analytics/config', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        const was = enabled;
        enabled = !!(d && d.enabled !== false);
        if (enabled && !current) setSection('page', 'Page');
        if (enabled && !was) { acc = 0; startedAt = now(); }
        if (!enabled) acc = 0;
      })
      .catch(() => { /* offline or no analytics server */ })
      .finally(() => { loading = false; });
  }

  function boot() {
    if (!$ || !$.addEventListener) return;
    setSection('page', 'Page');
    visible = !($.visibilityState === 'hidden');
    loadConfig();
    timer = setInterval(loadConfig, 60000);
    $.addEventListener('arg:section', e => {
      const d = (e && e.detail) || {};
      setSection(d.section || 'page', d.label || 'Page');
    });
    $.addEventListener('visibilitychange', () => {
      const hidden = $.visibilityState === 'hidden';
      if (hidden === !visible) return;
      if (hidden) { flush(); visible = false; }
      else { visible = true; startedAt = now(); }
    });
    window.addEventListener('pagehide', () => { flush(); });
    window.addEventListener('beforeunload', () => { flush(); });
  }

  if ($.readyState === 'loading') $.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.ARG = window.ARG || {};
  ARG.telemetry = {
    section: setSection,
    flush,
    isEnabled: () => enabled
  };
})();
