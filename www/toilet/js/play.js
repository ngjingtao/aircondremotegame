/* toilet/js/play.js — fault clinic */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Toilet fault clinic', sub:'Read the symptom, then tap the part that needs fixing.', done:'All four faults fixed!', reset:'Reset', weak:'Weak flush — which part?', running:'Cistern keeps running — which part?', smell:'Smell from the bowl — which part?', block:'Water will not drain — which part?', right:'Fixed it!', wrong:'Not that part — look again.' })[k],
    ({ title:'马桶维修站', sub:'看症状，点一下需要修理的零件。', done:'四个故障都修好了！', reset:'重置', weak:'冲水没力——是哪个零件？', running:'水箱一直流——是哪个零件？', smell:'马桶有臭味——是哪个零件？', block:'水排不下去——是哪个零件？', right:'修好了！', wrong:'不是这个零件——再看看。' })[k]
  );
  const CASES = [
    { id:'weak', part:'flapper', text:'weak' },
    { id:'running', part:'fill', text:'running' },
    { id:'smell', part:'seal', text:'smell' },
    { id:'block', part:'drain', text:'block' }
  ];
  const PARTS = [
    { id:'flapper', label:L('Flapper','翻板') },
    { id:'fill', label:L('Fill valve','进水阀') },
    { id:'seal', label:L('Water seal','水封') },
    { id:'drain', label:L('Drain','排水管') }
  ];
  let api, body, i = 0, note, solved = false;

  function render() {
    if (note) {
      note.className = 'playlab-note';
      note.textContent = i >= CASES.length ? t('done') : t(CASES[i].text);
    }
    body.querySelectorAll('[data-part]').forEach(b => { b.disabled = i >= CASES.length; });
    if (i >= CASES.length && !solved) { solved = true; api.finish(t('done'), 'toilet'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; i = 0; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 280" aria-hidden="true">' +
        '<rect width="340" height="280" fill="#102028"/>' +
        '<path d="M110 80 h120 v90 h-120 Z" fill="#cfe6f5" stroke="#8fa0b4" stroke-width="2"/>' +
        '<path d="M130 170 h80 v60 h-80 Z" fill="#eef6ff" stroke="#8fa0b4" stroke-width="2"/>' +
        '<path d="M170 230 v24" stroke="#8fa0b4" stroke-width="4"/>' +
        '<circle cx="170" cy="196" r="4" fill="#5fb6ef"/>' +
        '<text x="170" y="132" text-anchor="middle" font-size="9" fill="#2a3a48" font-family="system-ui">CISTERN</text>' +
        '<text x="170" y="206" text-anchor="middle" font-size="9" fill="#2a3a48" font-family="system-ui">BOWL</text>' +
      '</svg></div>' +
      '<div class="playlab-tray">' + PARTS.map(p => '<button class="playlab-part" data-part="' + p.id + '">' + p.label + '</button>').join('') + '</div>' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    note = body.querySelector('#pl-note');
    body.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => {
      if (i >= CASES.length) return;
      if (b.dataset.part === CASES[i].part) {
        note.textContent = t('right'); note.className = 'playlab-note ok';
        i++; api.sound('chime'); setTimeout(render, 350);
      } else {
        note.textContent = t('wrong'); note.className = 'playlab-note';
        api.sound('deny');
      }
    }));
    body.querySelector('#pl-reset').addEventListener('click', open);
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
