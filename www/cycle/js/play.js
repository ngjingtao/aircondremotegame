/* cycle/js/play.js — route a water drop */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Where does the drop go?', sub:'Tap the stages in order: ocean, evaporation, cloud, rain, ground, river.', done:'The drop completed the water cycle!', next:'Next stage…', wrong:'Not that stage yet — try another.', reset:'Reset' })[k],
    ({ title:'小水滴去哪里？', sub:'按顺序点：海洋、蒸发、云、雨、地面、河流。', done:'小水滴完成了水循环！', next:'下一站……', wrong:'还不是这一站——再试试。', reset:'重置' })[k]
  );
  const STAGES = [
    { id:'ocean', icon:'🌊', x:60, y:250, label:L('Ocean','海洋') },
    { id:'evap', icon:'☀️', x:100, y:180, label:L('Evaporation','蒸发') },
    { id:'cloud', icon:'☁️', x:170, y:90, label:L('Cloud','云') },
    { id:'rain', icon:'🌧️', x:230, y:170, label:L('Rain','雨') },
    { id:'ground', icon:'🪨', x:190, y:250, label:L('Ground','地面') },
    { id:'river', icon:'🏞️', x:290, y:250, label:L('River','河流') }
  ];
  let api, body, idx = 0, note, drop, solved = false;

  function render() {
    if (drop) {
      const s = STAGES[Math.min(idx, STAGES.length - 1)];
      drop.setAttribute('transform', 'translate(' + s.x + ' ' + s.y + ')');
    }
    if (note) {
      note.className = 'playlab-note';
      note.textContent = idx >= STAGES.length ? t('done') : t('next');
    }
    body.querySelectorAll('[data-stage]').forEach(b => {
      b.disabled = idx >= STAGES.length;
      b.classList.toggle('used', STAGES.findIndex(s => s.id === b.dataset.stage) < idx);
    });
    if (idx >= STAGES.length && !solved) { solved = true; api.finish(t('done'), 'cycle'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; idx = 0; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 320" aria-hidden="true">' +
        '<rect width="340" height="320" fill="#0d1a24"/>' +
        '<path d="M0 270 Q80 240 170 270 T340 270 V320 H0 Z" fill="#1f5f8a"/>' +
        '<path d="M0 180 Q80 150 170 180 T340 180 V270 H0 Z" fill="#2f7f4a" opacity=".55"/>' +
        '<g id="pl-drop" transform="translate(60 250)">' +
          '<path d="M0 -14 q10 14 0 22 q-10 -8 0 -22 Z" fill="#8fd0ff"/>' +
        '</g>' +
        '<text x="170" y="34" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">WATER CYCLE</text>' +
      '</svg></div>' +
      '<div class="playlab-tray">' + STAGES.map(s => '<button class="playlab-part" data-stage="' + s.id + '">' + s.icon + ' ' + s.label + '</button>').join('') + '</div>' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    drop = body.querySelector('#pl-drop');
    note = body.querySelector('#pl-note');
    body.querySelectorAll('[data-stage]').forEach(b => b.addEventListener('click', () => {
      if (idx >= STAGES.length) return;
      if (b.dataset.stage === STAGES[idx].id) { idx++; api.sound('blip'); render(); }
      else { note.textContent = t('wrong'); api.sound('deny'); }
    }));
    body.querySelector('#pl-reset').addEventListener('click', open);
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
