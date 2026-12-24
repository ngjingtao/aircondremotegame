/* shared/playkit.js — one small Play experiment for every activity.
   Adds a ▶ button and a slider that changes a real value, shows the
   consequence, and rewards reaching a good range. */
(function () {
  const $ = id => document.getElementById(id);

  function key() {
    const p = location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
    let k = p[p.length - 1] || '';
    if (k === 'index.html') k = p[p.length - 2] || '';
    return k;
  }

  function lang() { return (ARG.i18n && ARG.i18n.lang === 'en') ? 'en' : 'zh'; }
  function pick(v) { return v && typeof v === 'object' ? (v[lang()] || v.zh || v.en || '') : String(v || ''); }

  const id = (document.body && document.body.dataset && document.body.dataset.page) || key();
  const cfg = ARG.playConfigs && ARG.playConfigs[id];
  if (!cfg) return;
  if ($('btn-play')) return;                       // bespoke Play mode (teeth)

  let overlay = null, range = null, out = null, val = null, title = null, intro = null, label = null;
  let awarded = false, open = false;

  function outcome(v) {
    if (v < cfg.goodMin) {
      return { emoji: '⚠️', ok: false, text: pick({ en: 'Too low — try a higher setting.', zh: '太低了——调高一点。' }) };
    }
    if (v > cfg.goodMax) {
      return { emoji: '⚠️', ok: false, text: pick({ en: 'Too high — try a lower setting.', zh: '太高了——调低一点。' }) };
    }
    return { emoji: '✅', ok: true, text: pick(cfg.tip) + pick({ en: ' Goal reached.', zh: ' 达成目标。' }) };
  }

  function update() {
    const v = Number(range.value);
    const o = outcome(v);
    if (val) val.textContent = v + (cfg.unit || '');
    if (out) {
      out.className = 'pk-outcome' + (o.ok ? ' ok' : '');
      out.innerHTML = '<span class="pk-emoji">' + o.emoji + '</span><span>' + o.text + '</span>';
    }
    if (o.ok && !awarded) {
      awarded = true;
      if (cfg.sticker && ARG.progress) ARG.progress.award(cfg.sticker, 3);
      if (ARG.audio && ARG.audio.chime) ARG.audio.chime();
    }
  }

  function build() {
    overlay = document.createElement('div');
    overlay.id = 'pk-overlay';
    overlay.className = 'overlay pk-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="pk-card" role="dialog" aria-modal="true" aria-labelledby="pk-title">' +
        '<div class="pk-head"><h2 id="pk-title"></h2>' +
          '<button class="pk-close" id="pk-close" aria-label="Close">×</button></div>' +
        '<p class="pk-intro" id="pk-intro"></p>' +
        '<div class="pk-control">' +
          '<div class="pk-row"><span id="pk-label"></span><b id="pk-value"></b></div>' +
          '<input class="pk-range" id="pk-range" type="range" />' +
          '<div class="pk-scale"><span id="pk-min"></span><span id="pk-max"></span></div>' +
        '</div>' +
        '<div class="pk-outcome" id="pk-outcome"></div>' +
        '<div class="pk-actions"><button class="pk-reset" id="pk-reset" type="button"></button>' +
          '<button class="pk-done" id="pk-done" type="button">OK</button></div>' +
      '</div>';
    document.body.appendChild(overlay);

    title = $('pk-title');
    intro = $('pk-intro');
    label = $('pk-label');
    val = $('pk-value');
    range = $('pk-range');
    out = $('pk-outcome');
    range.min = String(cfg.min);
    range.max = String(cfg.max);
    range.step = String(cfg.step);
    range.value = String(cfg.value);
    $('pk-min').textContent = cfg.min + (cfg.unit || '');
    $('pk-max').textContent = cfg.max + (cfg.unit || '');

    range.addEventListener('input', update);
    $('pk-close').addEventListener('click', close);
    $('pk-done').addEventListener('click', close);
    $('pk-reset').addEventListener('click', () => {
      range.value = String(cfg.value);
      update();
      if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
    });
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('arg:lang', () => { if (open) applyText(); });
  }

  function applyText() {
    title.textContent = pick(cfg.title);
    intro.textContent = pick(cfg.intro);
    label.textContent = pick(cfg.label);
    $('pk-reset').textContent = pick({ en: 'Try a different setting', zh: '换个设置试试' });
    $('pk-done').textContent = pick({ en: 'Done', zh: '完成' });
    update();
  }

  function openPlay() {
    if (!overlay) build();
    awarded = false;
    range.value = String(cfg.value);
    applyText();
    overlay.hidden = false;
    open = true;
    track('play', 'Play');
    if (ARG.voice) ARG.voice.stop();
    if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
  }

  function track(section, label) {
    try { document.dispatchEvent(new CustomEvent('arg:section', { detail: { section, label } })); } catch (e) {}
  }

  function close() {
    if (overlay) overlay.hidden = true;
    open = false;
    track('page', 'Page');
  }

  function button() {
    const bar = document.querySelector('#topbar .tb-buttons') || document.querySelector('.tb-buttons');
    if (!bar) return;
    const b = document.createElement('button');
    b.id = 'pk-play';
    b.className = 'tb-btn';
    b.type = 'button';
    b.textContent = '▶';
    b.title = pick({ en: 'Play', zh: '玩一玩' });
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', openPlay);
    bar.insertBefore(b, bar.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', button);
  else button();
  setTimeout(button, 0);

})();
