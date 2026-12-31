/* brave/js/panel.js — stage UI, cards, checklist and plan */
window.ARG = window.ARG || {};

ARG.panel = (function () {
  const STAGES = ['start', 'kit', 'checkin', 'waiting', 'nurse', 'reward'];
  const STAGE_LABEL = { start: 'stageStart', kit: 'stageKit', checkin: 'stageCheckin', waiting: 'stageWaiting', nurse: 'stageNurse', reward: 'stageReward' };
  let els = {}, onAction = null;

  function $(id) { return document.getElementById(id); }
  function t(k) { return ARG.i18n.t(k); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function label(id) { return t(id.charAt(0).toUpperCase() + id.slice(1)); }
  function patientName() {
    return t('p' + ARG.sim.s.patient.charAt(0).toUpperCase() + ARG.sim.s.patient.slice(1));
  }
  function card(action, id, icon, text, extra) {
    return '<button class="br-card' + (extra || '') + '" type="button" data-action="' + action + '" data-id="' + esc(id) + '">' +
      '<b>' + icon + '</b><span>' + esc(text) + '</span></button>';
  }

  function build(handler) {
    onAction = handler;
    els.stage = $('br-stage');
    els.feedback = $('br-feedback');
    els.tokens = $('hud-tokens');
    els.step = $('hud-step');
    els.stageLabel = $('hud-stage-label');
  }

  function bindButtons() {
    if (!els.stage || !els.stage.querySelectorAll) return;
    els.stage.querySelectorAll('[data-action]').forEach(b => {
      b.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
        b.classList.add('pressed');
        setTimeout(() => b.classList.remove('pressed'), 130);
        onAction(b.dataset.action, b);
      });
    });
  }

  function startView(S) {
    const name = patientName();
    const scriptKey = S.role === 'nurse' ? 'nurseScript' : 'helperScript';
    return '<div class="br-head"><h2>' + esc(t('startTitle')) + '</h2><p>' + esc(t('startIntro')) + '</p>' +
      '<p class="br-safety">🛟 ' + esc(t('startSafety')) + '</p></div>' +
      '<div class="br-section"><div class="br-label">' + esc(t('patientLabel')) + '</div><div class="br-grid three">' +
        ARG.sim.PATIENTS.map(p => '<button type="button" class="br-pick' + (S.patient === p.id ? ' sel' : '') + '" data-action="patient" data-id="' + p.id + '">' +
          '<b>' + p.icon + '</b><span>' + esc(t('p' + p.id.charAt(0).toUpperCase() + p.id.slice(1))) + '</span></button>').join('') +
      '</div></div>' +
      '<div class="br-section"><div class="br-label">' + esc(t('roleLabel')) + '</div><div class="br-grid two">' +
        '<button type="button" class="br-pick' + (S.role === 'helper' ? ' sel' : '') + '" data-action="role" data-id="helper"><b>🧑‍🍼</b><span>' + esc(t('roleHelper')) + '</span></button>' +
        '<button type="button" class="br-pick' + (S.role === 'nurse' ? ' sel' : '') + '" data-action="role" data-id="nurse"><b>🧑‍⚕️</b><span>' + esc(t('roleNurse')) + '</span></button>' +
      '</div></div>' +
      '<div class="br-script">' + esc(t(scriptKey).replace('{name}', name)) + '</div>' +
      '<button class="br-primary" type="button" data-action="next">' + esc(t('startButton')) + ' →</button>';
  }

  function kitView(S) {
    return '<div class="br-head"><h2>' + esc(t('kitTitle')) + '</h2><p>' + esc(t('kitIntro')) + '</p></div>' +
      '<div class="br-label">' + esc(t('copingLabel')) + '</div><div class="br-grid three">' +
        ARG.sim.COPING.map(c => card('coping', c.id, c.icon, t('c' + c.id.charAt(0).toUpperCase() + c.id.slice(1)), S.kit.indexOf(c.id) >= 0 ? ' sel' : '')).join('') +
      '</div>' +
      '<div class="br-label">' + esc(t('comfortLabel')) + '</div><div class="br-grid four">' +
        ARG.sim.COMFORT.map(c => card('comfort', c.id, c.icon, t('f' + c.id.charAt(0).toUpperCase() + c.id.slice(1)), S.comfort === c.id ? ' sel' : '')).join('') +
      '</div>' +
      '<div class="br-picked">' + S.kit.map(id => '<span class="br-tag">' + esc(t('c' + id.charAt(0).toUpperCase() + id.slice(1))) + '</span>').join('') +
        (S.comfort ? '<span class="br-tag">' + esc(t('f' + S.comfort.charAt(0).toUpperCase() + S.comfort.slice(1))) + '</span>' : '') + '</div>' +
      '<button class="br-primary" type="button" data-action="next">' + esc(t('next')) + ' →</button>';
  }

  function checkinView(S) {
    return '<div class="br-head"><h2>' + esc(t('checkTitle')) + '</h2><p>' + esc(t('checkIntro')) + '</p></div>' +
      '<div class="br-label">' + esc(t('feelingLabel')) + '</div><div class="br-feelings">' +
        ARG.sim.FEELINGS.map(f => card('feeling', f.id, f.icon, t('i' + f.id.charAt(0).toUpperCase() + f.id.slice(1)), S.feeling === f.id ? ' sel' : '')).join('') +
      '</div>' +
      (S.feeling ? '<div class="br-script">' + esc(t('parentFeeling')) + '</div>' : '') +
      '<button class="br-primary" type="button" data-action="next">' + esc(t('next')) + ' →</button>';
  }

  function waitingView(S) {
    return '<div class="br-head"><h2>' + esc(t('waitTitle')) + '</h2><p>' + esc(t('waitIntro')) + '</p></div>' +
      (S.silly ? '<div class="br-silly"><span>🤪</span><b>' + esc(t('y' + S.silly.charAt(0).toUpperCase() + S.silly.slice(1))) + '</b></div>' : '<div class="br-silly empty">🪑 🌿 🎈</div>') +
      '<button class="br-primary" type="button" data-action="silly">🎴 ' + esc(t('drawButton')) + '</button>' +
      '<button class="br-second" type="button" data-action="next">' + esc(t('nextNurse')) + ' →</button>';
  }

  function nurseView(S) {
    const calm = ARG.sim.COPING.filter(c => S.kit.indexOf(c.id) >= 0)
      .map(c => '<button class="br-card calm' + (S.usedCoping.indexOf(c.id) >= 0 ? ' used' : '') + '" type="button" data-action="calm" data-id="' + c.id + '">' +
        '<b>' + c.icon + '</b><span>' + esc(t('c' + c.id.charAt(0).toUpperCase() + c.id.slice(1))) + '</span></button>').join('');
    const steps = [
      { done: S.clean, text: t('stepClean') },
      { done: S.poke, text: t('stepPoke') },
      { done: !!S.bandage, text: t('stepBandage') },
      { done: false, text: t('stepDone') }
    ];
    return '<div class="br-head"><h2>' + esc(t('nurseTitle')) + '</h2><p>' +
      esc(t(S.role === 'nurse' ? 'nurseNurseIntro' : 'nurseIntro')) + '</p></div>' +
      '<div class="br-steps">' + steps.map(s => '<span class="br-step' + (s.done ? ' done' : '') + '">' + (s.done ? '✓ ' : '') + esc(s.text) + '</span>').join('') + '</div>' +
      '<div class="br-label">' + esc(t('calmLabel')) + '</div><div class="br-grid two">' + (calm || '<span class="br-empty">' + esc(t('pickTwo')) + '</span>') + '</div>' +
      '<div class="br-label">' + esc(t('bandageLabel')) + '</div><div class="br-colors">' +
        ARG.sim.BANDAGES.map(c => '<button type="button" class="br-color' + (S.bandage === c ? ' sel' : '') + '" data-action="bandage" data-id="' + c + '" aria-label="' + esc(t('b' + c.charAt(0).toUpperCase() + c.slice(1))) + '"><i class="dot-' + c + '"></i></button>').join('') +
      '</div>' +
      '<div class="br-actions">' +
        '<button class="br-mini" type="button" data-action="clean">🧼 ' + esc(t('cleanButton')) + '</button>' +
        '<button class="br-mini" type="button" data-action="poke">⭐ ' + esc(t('pokeButton')) + '</button>' +
      '</div>' +
      '<p class="br-note">' + esc(t('pokeNote')) + '</p>' +
      '<button class="br-primary" type="button" data-action="next">' + esc(t('doneButton')) + ' →</button>';
  }

  function rewardView(S) {
    const p = ARG.sim.patient();
    const name = patientName();
    const coping = S.usedCoping.length ? S.usedCoping.map(id => t('c' + id.charAt(0).toUpperCase() + id.slice(1))).join(' + ') : '—';
    return '<div class="br-head"><h2>🏅 ' + esc(t('rewardTitle')) + '</h2><p>' + esc(t('rewardIntro')) + '</p></div>' +
      '<div class="br-badge">🏅</div>' +
      '<div class="br-debrief"><b>' + esc(t('debrief1')) + '</b><p>' + esc(t('helpedLabel')) + ': ' + esc(coping) + '</p>' +
      '<b>' + esc(t('debrief2')) + '</b><p class="br-muted">' + esc(t('answerStop')) + '</p></div>' +
      '<div class="br-plan"><div class="br-plan-title">📋 ' + esc(t('planLabel')) + '</div>' +
        '<div class="br-plan-row"><span>' + esc(t('planPatient')) + '</span><b>' + esc(name) + '</b></div>' +
        '<div class="br-plan-row"><span>' + esc(t('planCoping')) + '</span><b>' + esc(coping) + '</b></div>' +
        '<div class="br-plan-row"><span>' + esc(t('planComfort')) + '</span><b>' + esc(S.comfort ? t('f' + S.comfort.charAt(0).toUpperCase() + S.comfort.slice(1)) : '—') + '</b></div>' +
        '<div class="br-plan-row"><span>' + esc(t('planBandage')) + '</span><b>' + esc(S.bandage ? t('b' + S.bandage.charAt(0).toUpperCase() + S.bandage.slice(1)) : '—') + '</b></div>' +
        '<div class="br-plan-row"><span>' + esc(t('planTokens')) + '</span><b>' + S.tokens + '</b></div>' +
      '</div>' +
      '<p class="br-saved">' + esc(t('savedPlan')) + '</p>' +
      '<button class="br-primary" type="button" data-action="reset">' + esc(t('playAgain')) + ' ↺</button>';
  }

  function render() {
    if (!els.stage) return;
    const S = ARG.sim.s;
    let html = '';
    if (S.stage === 'start') html = startView(S);
    else if (S.stage === 'kit') html = kitView(S);
    else if (S.stage === 'checkin') html = checkinView(S);
    else if (S.stage === 'waiting') html = waitingView(S);
    else if (S.stage === 'nurse') html = nurseView(S);
    else html = rewardView(S);
    els.stage.innerHTML = html;
    bindButtons();
    if (els.feedback) {
      els.feedback.textContent = S.feedback ? t(S.feedback) : '';
      els.feedback.className = 'br-feedback' + (S.feedback ? (S.feedbackOk ? ' ok' : ' no') : '');
    }
    if (els.tokens) els.tokens.textContent = String(S.tokens);
    if (els.step) els.step.textContent = (STAGES.indexOf(S.stage) + 1) + ' / 6';
    if (els.stageLabel) els.stageLabel.textContent = t(STAGE_LABEL[S.stage] || 'stageStart');
  }

  return { build, render, refresh() {} };
})();
