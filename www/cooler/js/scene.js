/* cooler/js/scene.js — cooler cutaway states */
window.ARG = window.ARG || {};

ARG.scene = (function () {
  const $ = id => document.getElementById(id);
  const t = () => ARG.i18n.t;
  let scene = null, status = null, temp = null, mode = null, water = null;

  function build() {
    scene = $('scene');
    status = $('scene-status');
    temp = $('scene-temp');
    mode = $('scene-mode');
    water = $('cl-water-rect');
  }

  function render() {
    const S = ARG.sim.s;
    if (!scene) scene = $('scene');
    if (!scene) return;
    scene.dataset.power = S.power ? '1' : '0';
    scene.dataset.cool = S.cool && S.water > 0 ? '1' : '0';
    scene.dataset.speed = String(S.speed);
    scene.dataset.swing = S.swing && S.power ? '1' : '0';
    scene.dataset.uv = S.uv && S.power ? '1' : '0';
    scene.dataset.auto = S.auto && S.power ? '1' : '0';
    scene.dataset.lock = S.lock ? '1' : '0';
    if (status) status.textContent = t()(ARG.sim.factKey());
    if (temp) temp.textContent = String(S.outlet);
    if (mode) mode.textContent = S.lock ? 'LOCK' : !S.power ? 'OFF' : S.auto ? 'AUTO' : S.cool && S.water > 0 ? 'COOL' : 'FAN';
    if (water) {
      const h = Math.max(4, Math.round(58 * S.water / 100));
      water.setAttribute('y', String(424 - h));
      water.setAttribute('height', String(h));
    }
  }

  return { build, render };
})();
