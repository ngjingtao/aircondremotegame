/* brave/js/scene.js — clinic map, plush patient and bandage */
window.ARG = window.ARG || {};

ARG.scene = (function () {
  const $ = id => document.getElementById(id);
  const COLORS = { blue: '#5fb6ef', red: '#e85d5d', yellow: '#ffd166', green: '#6fbf5f', purple: '#9b6fd8' };
  const STAGE_LABEL = {
    start: 'stageStart', kit: 'stageKit', checkin: 'stageCheckin',
    waiting: 'stageWaiting', nurse: 'stageNurse', reward: 'stageReward'
  };
  let els = {};

  function build() {
    els = {
      scene: $('scene'), status: $('scene-status'), emoji: $('br-patient-emoji'),
      name: $('br-patient-name'), bandage: $('br-bandage'), bandageG: $('br-bandage-g'),
      sticker: $('br-poke-sticker')
    };
  }

  function render() {
    if (!els.scene) build();
    const S = ARG.sim.s;
    const t = ARG.i18n.t;
    const p = ARG.sim.patient();
    if (!els.scene) return;
    els.scene.dataset.stage = S.stage;
    els.scene.dataset.poke = S.poke ? '1' : '0';
    els.scene.dataset.bandage = S.bandage || '';
    if (els.emoji) els.emoji.textContent = p.icon;
    if (els.name) els.name.textContent = t('p' + p.id.charAt(0).toUpperCase() + p.id.slice(1));
    if (els.bandage) els.bandage.setAttribute('fill', COLORS[S.bandage] || '#5fb6ef');
    if (els.bandageG) els.bandageG.style.opacity = S.poke ? '1' : '0';
    if (els.sticker) els.sticker.style.opacity = (S.stage === 'nurse' && !S.poke) ? '1' : '0';
    if (els.status) els.status.textContent = t(STAGE_LABEL[S.stage] || 'stageStart');
  }

  return { build, render, STAGE_LABEL };
})();
