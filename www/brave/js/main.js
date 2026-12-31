/* brave/js/main.js — clinic adventure actions, pause, guide and badge */
(function () {
  const CW = 300, CH = 640;
  const $ = id => document.getElementById(id);
  const STAGE_LABEL = {
    start: 'stageStart', kit: 'stageKit', checkin: 'stageCheckin',
    waiting: 'stageWaiting', nurse: 'stageNurse', reward: 'stageReward'
  };
  let toastTimer = null, awarded = false, lastStage = '', lastLabel = '';

  function toast(text, good) {
    if (!text) return;
    const el = $('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('good', !!good);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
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

  function name() {
    const p = ARG.sim.s.patient;
    return ARG.i18n.t('p' + p.charAt(0).toUpperCase() + p.slice(1));
  }

  function stagePrompt() {
    const S = ARG.sim.s;
    const t = ARG.i18n.t;
    if (S.stage === 'start') return t(S.role === 'nurse' ? 'nurseScript' : 'helperScript').replace('{name}', name());
    if (S.stage === 'kit') return t('kitIntro');
    if (S.stage === 'checkin') return t('parentFeeling');
    if (S.stage === 'waiting') return t(S.silly ? 'y' + S.silly.charAt(0).toUpperCase() + S.silly.slice(1) : 'waitIntro');
    if (S.stage === 'nurse') return t(S.role === 'nurse' ? 'nurseNurseIntro' : 'nurseIntro');
    return t('rewardIntro') + ' ' + t('debrief1');
  }

  function speakStageOrFeedback() {
    const S = ARG.sim.s;
    const t = ARG.i18n.t;
    ARG.voice.stop();
    if (S.feedback) ARG.voice.speak(t(S.feedback));
    else ARG.voice.speak(stagePrompt());
  }

  function trackStage() {
    const S = ARG.sim.s;
    const label = ARG.i18n.t(STAGE_LABEL[S.stage] || 'stageStart');
    if (S.stage !== lastStage || label !== lastLabel) {
      lastStage = S.stage; lastLabel = label;
      try { document.dispatchEvent(new CustomEvent('arg:section', { detail: { section: 'stage-' + S.stage, label } })); } catch (e) {}
    }
  }

  function checkBadge() {
    const S = ARG.sim.s;
    if (S.stage === 'reward' && !awarded) {
      awarded = true;
      ARG.progress.award('brave', 1);
      toast(ARG.i18n.t('badge'), true);
      if (ARG.audio && ARG.audio.cheer) ARG.audio.cheer();
    }
  }

  function render() {
    ARG.panel.render();
    ARG.scene.render();
    trackStage();
    checkBadge();
  }

  function handleAction(action, el) {
    const res = ARG.sim.press(action, el);
    if (!res) return;
    if (res.sound && typeof ARG.audio[res.sound] === 'function') ARG.audio[res.sound]();
    else ARG.audio.blip();
    if (action === 'reset') awarded = false;
    render();
    speakStageOrFeedback();
  }

  function openGuide() {
    const help = $('help-overlay');
    if (!help) return;
    help.hidden = false;
    if (ARG.voice) { ARG.voice.stop(); ARG.voice.speak(ARG.i18n.t('guideSub')); }
  }

  function openPause() {
    ARG.sim.press('pause');
    render();
    const ov = $('pause-overlay');
    if (ov) ov.hidden = false;
    try { document.dispatchEvent(new CustomEvent('arg:section', { detail: { section: 'pause', label: ARG.i18n.t('pauseTitle') } })); } catch (e) {}
    if (ARG.voice) { ARG.voice.stop(); ARG.voice.speak(ARG.i18n.t('pauseBody')); }
  }

  function closePause() {
    const ov = $('pause-overlay');
    if (ov) ov.hidden = true;
    trackStage();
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
      render();
    });
    $('btn-sound').addEventListener('click', e => {
      const on = ARG.audio.toggle();
      e.currentTarget.textContent = on ? '🔊' : '🔇';
    });
    $('btn-sound').textContent = ARG.audio.enabled ? '🔊' : '🔇';

    $('btn-help').addEventListener('click', openGuide);
    $('btn-guide').addEventListener('click', openGuide);
    const help = $('help-overlay');
    $('help-close').addEventListener('click', () => { help.hidden = true; });
    help.addEventListener('click', e => { if (e.target === help) help.hidden = true; });

    $('btn-pause').addEventListener('click', openPause);
    $('pause-continue').addEventListener('click', () => {
      closePause();
      ARG.voice.stop();
      ARG.voice.speak(ARG.i18n.t('continue'));
    });
    $('pause-stop').addEventListener('click', () => {
      $('pause-overlay').hidden = true;
      ARG.sim.reset();
      awarded = false;
      render();
      ARG.voice.stop();
      ARG.voice.speak(ARG.i18n.t('stopForNow'));
    });

    ARG.voice.speakOnTap($('help-body'));
    ARG.voice.speakOnTap($('br-stage'));

    layout();
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', () => setTimeout(layout, 250));
    if (window.ResizeObserver) new ResizeObserver(layout).observe(document.querySelector('main'));
    setTimeout(layout, 60);
    setTimeout(layout, 400);

    document.addEventListener('arg:lang', () => {
      ARG.panel.refresh();
      render();
    });

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
