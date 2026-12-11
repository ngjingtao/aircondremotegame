/* telegraph/js/main.js — key timing and sounder tone */
(function () {
  const CW = 300, CH = 640;
  const $ = id => document.getElementById(id);
  let toastTimer = null, downAt = 0, pressing = false, holdTimer = 0;
  let actx = null, osc = null, gain = null;

  function toast(text, good) {
    if (!text) return;
    const el = $('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('good', !!good);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function layout() {
    const mainEl = document.querySelector('main');
    const panel = $('ctl-panel');
    const scaler = $('ctl-scaler');
    if (!mainEl || !panel) return;
    if (ARG.shell && ARG.shell.isCollapsed()) { panel.style.flexBasis = '0px'; return; }
    if (ARG.shell && ARG.shell.isStacked && ARG.shell.isStacked()) {
      ARG.shell.stackPanel({ panel: panel, scaler: scaler, w: CW, h: CH, varName: '--ctl-scale' });
      return;
    }
    const totalW = mainEl.clientWidth;
    const availH = panel.clientHeight - 16;
    const tablet = totalW >= 700 && mainEl.clientHeight >= 560;
    const maxPanelW = Math.min(totalW * (tablet ? 0.48 : 0.56), tablet ? 520 : 430);
    const maxScale = tablet ? 1.4 : 1.15;
    let scale = Math.min((maxPanelW - 20) / CW, availH / CH);
    scale = Math.max(0.30, Math.min(scale, maxScale));
    document.documentElement.style.setProperty('--ctl-scale', scale);
    scaler.style.width = (CW * scale) + 'px';
    scaler.style.height = (CH * scale) + 'px';
    panel.style.flexBasis = (CW * scale + 20) + 'px';
  }

  function toneOn() {
    if (!ARG.audio || !ARG.audio.enabled) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      osc = actx.createOscillator();
      gain = actx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 620;
      gain.gain.value = 0.08;
      osc.connect(gain); gain.connect(actx.destination);
      osc.start();
    } catch (e) { actx = null; }
  }
  function toneOff() {
    try {
      if (osc) { osc.stop(); osc.disconnect(); }
      if (gain) gain.disconnect();
    } catch (e) {}
    osc = null; gain = null;
  }

  function updateHold() {
    const el = $('tg-hold');
    if (el && pressing) el.textContent = ((performance.now() - downAt) / 1000).toFixed(2) + ' s';
  }

  function keyDown() {
    if (pressing) return;
    pressing = true;
    downAt = performance.now();
    ARG.scene.setPressed(true);
    toneOn();
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
    holdTimer = setInterval(updateHold, 50);
    updateHold();
  }

  function keyUp() {
    if (!pressing) return;
    pressing = false;
    clearInterval(holdTimer);
    ARG.scene.setPressed(false);
    toneOff();
    const ms = performance.now() - downAt;
    const code = ms >= ARG.sim.DOT ? '-' : '.';
    const hold = $('tg-hold');
    if (hold) hold.textContent = (ms / 1000).toFixed(2) + ' s · ' + (code === '.' ? '·' : '—');
    ARG.sim.pressCode(code);
    after();
  }

  function speak() {
    const S = ARG.sim.s;
    const t = ARG.i18n.t;
    if (S.feedback) { ARG.voice.stop(); ARG.voice.speak(t(S.feedback)); return; }
    ARG.voice.stop(); ARG.voice.speakIn($('tg-fact'), t(ARG.sim.factKey()));
  }

  function after() {
    ARG.panel.render();
    ARG.scene.render();
    if (ARG.sim.s.done && !ARG.progress.starsOf('telegraph')) {
      toast(ARG.i18n.t('toastDone'), true);
      ARG.audio.cheer();
      ARG.voice.stop(); ARG.voice.speak(ARG.i18n.t('toastDone'));
      ARG.progress.award('telegraph', 1);
    }
    speak();
  }

  function handleAction(action) {
    const res = ARG.sim.press(action);
    if (!res) return;
    if (res.sound && typeof ARG.audio[res.sound] === 'function') ARG.audio[res.sound]();
    else ARG.audio.blip();
    if (action === 'reset') { ARG.panel.refresh(); ARG.scene.render(); }
    after();
  }

  function boot() {
    ARG.scene.build();
    ARG.panel.build(handleAction);
    ARG.i18n.apply();
    ARG.voice.attach();
    ARG.shell.attach();
    ARG.a11y.init();

    $('btn-lang').addEventListener('click', () => {
      ARG.i18n.toggle();
      ARG.voice.syncLang();
      ARG.i18n.apply();
      ARG.panel.refresh();
      ARG.panel.render();
      ARG.scene.render();
    });
    $('btn-sound').addEventListener('click', e => {
      const on = ARG.audio.toggle();
      e.currentTarget.textContent = on ? '🔊' : '🔇';
    });
    $('btn-sound').textContent = ARG.audio.enabled ? '🔊' : '🔇';

    const key = $('tg-key');
    if (key) {
      key.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        try { key.setPointerCapture(ev.pointerId); } catch (e) {}
        keyDown();
      });
      key.addEventListener('pointerup', ev => { ev.preventDefault(); keyUp(); });
      key.addEventListener('pointercancel', keyUp);
      key.addEventListener('pointerleave', keyUp);
    }
    window.addEventListener('pointerup', keyUp);

    document.addEventListener('keydown', e => {
      if (e.code === 'Space' && !e.repeat) { e.preventDefault(); keyDown(); }
    });
    document.addEventListener('keyup', e => {
      if (e.code === 'Space') { e.preventDefault(); keyUp(); }
    });

    const help = $('help-overlay');
    $('btn-help').addEventListener('click', () => { help.hidden = false; });
    $('help-close').addEventListener('click', () => { help.hidden = true; });
    help.addEventListener('click', e => { if (e.target === help) help.hidden = true; });

    ARG.voice.speakOnTap($('tg-fact'));
    ARG.voice.speakOnTap($('help-body'));

    layout();
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', () => setTimeout(layout, 250));
    if (window.ResizeObserver) new ResizeObserver(layout).observe(document.querySelector('main'));
    setTimeout(layout, 60);
    setTimeout(layout, 400);

    document.addEventListener('arg:telegraph', () => {
      ARG.panel.render();
      ARG.scene.render();
    });

    document.addEventListener('arg:lang', () => {
      ARG.panel.refresh();
      ARG.panel.render();
      ARG.scene.render();
    });

    ARG.panel.render();
    ARG.scene.render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
