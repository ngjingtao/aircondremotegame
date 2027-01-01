/* shared/playkit.js — one small Play experiment for every activity.
   Big − / + buttons work alongside the slider. Every press changes the value,
   shows the consequence and gives optional spoken feedback. */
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
  let awarded = false, open = false, lastFocus = null, lastOutcome = '';

  function outcome(v) {
    if (v < cfg.goodMin) {
      return { emoji: '👆', ok: false, text: pick({ en: 'Try a higher setting.', zh: '再调高一点试试。' }) };
    }
    if (v > cfg.goodMax) {
      return { emoji: '👇', ok: false, text: pick({ en: 'Try a lower setting.', zh: '再调低一点试试。' }) };
    }
    return { emoji: '🌟', ok: true, text: pick({ en: 'That works! You found the good range.', zh: '成功了！你找到合适的范围了。' }) };
  }

  function number(v) {
    /* 1.8 → 1.8 but 4.0 → 4, without rounding a real decimal step */
    return String(Math.round(v * 100) / 100);
  }

  function currentText(v) { return number(v) + (cfg.unit || ''); }

  function update(opts) {
    if (!range) return;
    const v = Number(range.value);
    const o = outcome(v);
    lastOutcome = o.text;
    if (val) val.textContent = currentText(v);
    if (out) {
      out.className = 'pk-outcome' + (o.ok ? ' ok' : '');
      out.innerHTML = '<span class="pk-emoji" aria-hidden="true">' + o.emoji + '</span><span>' + o.text + '</span>';
    }
    range.setAttribute('aria-valuetext', currentText(v));
    if (o.ok && !awarded) {
      awarded = true;
      if (cfg.sticker && ARG.progress) ARG.progress.award(cfg.sticker, 3);
      if (ARG.audio && ARG.audio.chime) ARG.audio.chime();
    }
    /* Do not read continuously while a finger is dragging. The dedicated
       Listen button is always available; a button press reads the consequence. */
    if (opts && opts.speak && ARG.voice) {
      ARG.voice.stop();
      ARG.voice.speakIn(out, currentText(v) + '. ' + o.text + (o.ok ? ' ' + pick(cfg.tip) : ''));
    }
  }

  function stepBy(direction) {
    if (!range) return;
    const v = Number(range.value);
    const next = Math.max(Number(range.min), Math.min(Number(range.max), v + direction * Number(range.step)));
    range.value = String(Math.round(next * 100) / 100);
    if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
    update({ speak: true });
  }

  function listenIntro() {
    if (!ARG.voice) return;
    ARG.voice.stop();
    ARG.voice.speakIn(intro, pick(cfg.title) + '. ' + pick(cfg.intro));
  }

  function listenOutcome() {
    if (!ARG.voice) return;
    ARG.voice.stop();
    ARG.voice.speakIn(out, currentText(Number(range.value)) + '. ' + lastOutcome + '. ' + pick(cfg.tip));
  }

  function build() {
    overlay = document.createElement('div');
    overlay.id = 'pk-overlay';
    overlay.className = 'overlay pk-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="pk-card" role="dialog" aria-modal="true" aria-labelledby="pk-title" tabindex="-1">' +
        '<div class="pk-head"><h2 id="pk-title"></h2>' +
          '<button class="pk-listen" id="pk-listen" type="button">🔊</button>' +
          '<button class="pk-close" id="pk-close" type="button" aria-label="Close">×</button></div>' +
        '<p class="pk-intro" id="pk-intro" role="button" tabindex="0"></p>' +
        '<div class="pk-control">' +
          '<div class="pk-row"><span id="pk-label"></span><b id="pk-value"></b></div>' +
          '<div class="pk-stepper">' +
            '<button class="pk-step" id="pk-minus" type="button">−</button>' +
            '<input class="pk-range" id="pk-range" type="range" />' +
            '<button class="pk-step" id="pk-plus" type="button">+</button>' +
          '</div>' +
          '<div class="pk-scale"><span id="pk-min"></span><span id="pk-max"></span></div>' +
        '</div>' +
        '<div class="pk-outcome" id="pk-outcome" role="status" aria-live="polite"></div>' +
        '<div class="pk-theory"><span aria-hidden="true">💡</span><span id="pk-tip"></span>' +
          '<button id="pk-tip-listen" class="pk-tip-listen" type="button">🔊</button></div>' +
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

    range.addEventListener('input', () => update());
    $('pk-minus').addEventListener('click', () => stepBy(-1));
    $('pk-plus').addEventListener('click', () => stepBy(1));
    $('pk-listen').addEventListener('click', listenIntro);
    $('pk-tip-listen').addEventListener('click', listenOutcome);
    if (ARG.voice && ARG.voice.speakOnTap) {
      ARG.voice.speakOnTap(intro);
      ARG.voice.speakOnTap(out, () => currentText(Number(range.value)) + '. ' + lastOutcome + '. ' + pick(cfg.tip));
    }
    intro.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); listenIntro(); }
    });
    $('pk-close').addEventListener('click', close);
    $('pk-done').addEventListener('click', close);
    $('pk-reset').addEventListener('click', () => {
      range.value = String(cfg.value);
      update({ speak: true });
      if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
    });
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    document.addEventListener('arg:lang', () => { if (open) applyText(); });
  }

  function applyText() {
    const lower = pick({ en: 'Lower the setting', zh: '调低一点' });
    const higher = pick({ en: 'Raise the setting', zh: '调高一点' });
    title.textContent = pick(cfg.title);
    intro.textContent = pick(cfg.intro);
    intro.title = pick({ en: 'Tap to hear the instructions', zh: '点一下听说明' });
    label.textContent = pick(cfg.label);
    $('pk-tip').textContent = pick(cfg.tip);
    $('pk-minus').setAttribute('aria-label', lower);
    $('pk-minus').title = lower;
    $('pk-plus').setAttribute('aria-label', higher);
    $('pk-plus').title = higher;
    $('pk-listen').setAttribute('aria-label', pick({ en: 'Listen to the instructions', zh: '听说明' }));
    $('pk-listen').title = pick({ en: 'Listen to the instructions', zh: '听说明' });
    $('pk-tip-listen').setAttribute('aria-label', pick({ en: 'Listen to the explanation', zh: '听原理' }));
    $('pk-tip-listen').title = pick({ en: 'Listen to the explanation', zh: '听原理' });
    $('pk-close').setAttribute('aria-label', pick({ en: 'Close', zh: '关闭' }));
    range.setAttribute('aria-label', pick(cfg.label));
    $('pk-reset').textContent = pick({ en: 'Start again', zh: '重新开始' });
    $('pk-done').textContent = pick({ en: 'Done', zh: '完成' });
    update();
  }

  function openPlay() {
    if (!overlay) build();
    lastFocus = document.activeElement;
    awarded = false;
    range.value = String(cfg.value);
    applyText();
    overlay.hidden = false;
    open = true;
    track('play', pick(cfg.title));
    if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
    listenIntro();
    const first = $('pk-minus');
    if (first && first.focus) first.focus();
  }

  function track(section, label) {
    try { document.dispatchEvent(new CustomEvent('arg:section', { detail: { section, label } })); } catch (e) {}
  }

  function close() {
    if (overlay) overlay.hidden = true;
    open = false;
    track('page', 'Page');
    if (ARG.voice) ARG.voice.stop();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function button() {
    const bar = document.querySelector('#topbar .tb-buttons') || document.querySelector('.tb-buttons');
    if (!bar || $('pk-play')) return;
    if (document.body && document.body.classList) document.body.classList.add('has-play');
    const b = document.createElement('button');
    b.id = 'pk-play';
    b.className = 'tb-btn';
    b.type = 'button';
    b.textContent = '▶';
    b.title = pick({ en: 'Play an experiment', zh: '玩一个小实验' });
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', openPlay);
    bar.insertBefore(b, bar.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', button);
  else button();
  setTimeout(button, 0);

})();
