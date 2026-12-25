/* cooler/js/panel.js — display, feature icons and button states */
window.ARG = window.ARG || {};

ARG.panel = (function () {
  let els = {}, onAction = null, lastFact = '';

  function $(id) { return document.getElementById(id); }
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }

  function build(handler) {
    onAction = handler;
    els.fact = $('cl-fact');
    els.feedback = $('cl-feedback');
    els.temp = $('disp-temp');
    els.room = $('disp-room');
    els.speed = $('disp-speed');
    els.timer = $('disp-timer');
    els.water = $('disp-water');
    els.waterVal = $('disp-water-val');
    els.hudOutlet = $('hud-outlet');
    els.hudWater = $('hud-water');
    els.ctl = $('ctl');
    els.guide = $('btn-guide');
    els.buttons = {};
    if (els.ctl) {
      els.ctl.querySelectorAll('[data-action]').forEach(b => { els.buttons[b.dataset.action] = b; });
      els.ctl.addEventListener('pointerdown', ev => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
        if (!b) return;
        ev.preventDefault();
        if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
        b.classList.add('pressed');
        setTimeout(() => b.classList.remove('pressed'), 130);
        onAction(b.dataset.action, b);
      });
    }
    els.icons = {};
    if (els.ctl) els.ctl.querySelectorAll('[data-icon]').forEach(el => { els.icons[el.dataset.icon] = el; });
  }

  function render() {
    const S = ARG.sim.s;
    const t = ARG.i18n.t;
    if (!els.ctl) return;

    const fk = ARG.sim.factKey();
    if (fk !== lastFact) { lastFact = fk; setText(els.fact, t('fact' + (fk === 'statusOff' ? 'Off' : fk === 'statusFan' ? 'Fan' : fk === 'statusCool' ? 'Cool' : fk === 'statusDry' ? 'Dry' : fk === 'statusAuto' ? 'Auto' : 'Locked'))); }

    setText(els.temp, String(S.outlet));
    setText(els.room, S.room + '°C');
    setText(els.speed, t('speed' + S.speed));
    setText(els.timer, S.timerH ? Math.max(1, Math.ceil(S.timerMin)) + ' min' : t('timerOff'));
    if (els.water) els.water.style.width = Math.round(S.water) + '%';
    setText(els.waterVal, Math.round(S.water) + '%');
    setText(els.hudOutlet, S.outlet + '°C');
    setText(els.hudWater, Math.round(S.water) + '%');

    const lit = {
      power: S.power, cool: S.cool && S.water > 0, swing: S.swing && S.power,
      timer: S.timerH > 0, uv: S.uv && S.power, auto: S.auto && S.power, lock: S.lock
    };
    Object.keys(els.icons).forEach(k => els.icons[k].classList.toggle('on', !!lit[k]));

    const on = {
      power: S.power,
      speed: S.power && !S.auto,
      cool: S.cool && S.water > 0,
      swing: S.swing && S.power,
      timer: S.timerH > 0,
      uv: S.uv && S.power,
      auto: S.auto && S.power,
      lock: S.lock
    };
    Object.keys(on).forEach(k => {
      const b = els.buttons[k];
      if (!b) return;
      b.classList.toggle('on', !!on[k]);
      b.setAttribute('aria-pressed', on[k] ? 'true' : 'false');
    });
    if (els.buttons.speed) {
      els.buttons.speed.classList.toggle('on', S.power);
      els.buttons.speed.setAttribute('aria-label', t('btnSpeed') + ': ' + t('speed' + S.speed));
    }
    if (els.buttons.lock) {
      els.buttons.lock.classList.toggle('warn', S.lock);
      els.buttons.lock.setAttribute('aria-label', t('btnLock') + (S.lock ? ' ON' : ' OFF'));
    }

    if (els.feedback) {
      els.feedback.textContent = S.feedback ? t(S.feedback) : '';
      els.feedback.className = 'cl-feedback' + (S.feedback ? (S.feedbackOk ? ' ok' : ' no') : '');
    }
  }

  return { build, render, refresh() { lastFact = ''; } };
})();
