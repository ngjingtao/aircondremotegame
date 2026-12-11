/* telegraph/js/scene.js — key, sounder and tape */
window.ARG = window.ARG || {};

ARG.scene = (function () {
  const $ = id => document.getElementById(id);

  function build() {}

  function showCode(code) {
    const tape = $('tg-tape-marks');
    if (!tape) return;
    tape.innerHTML = '';
    let x = 36;
    code.split('').forEach(c => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      if (c === '.') { el.setAttribute('x', x); el.setAttribute('width', 6); x += 15; }
      else { el.setAttribute('x', x); el.setAttribute('width', 18); x += 27; }
      el.setAttribute('y', 448);
      el.setAttribute('height', 6);
      el.setAttribute('rx', 3);
      tape.appendChild(el);
    });
  }

  function setPressed(on) {
    const lever = $('tg-lever');
    if (lever) lever.setAttribute('transform', on ? 'rotate(-4 0 22)' : 'rotate(-18 0 22)');
    const arm = $('tg-arm');
    if (arm) arm.setAttribute('transform', on ? 'rotate(6 0 10)' : 'rotate(-14 0 10)');
    const scene = $('scene');
    if (scene) scene.classList.toggle('sending', on);
  }

  function render() {
    const S = ARG.sim.s;
    const t = ARG.i18n.t;
    const status = $('scene-status');
    if (status) {
      status.textContent = S.done ? t('factDone') : t('keyHint');
    }
    showCode(S.input);
  }

  return { build, render, setPressed };
})();
