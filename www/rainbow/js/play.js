/* rainbow/js/play.js — position the sun and spray */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Make a rainbow', sub:'Turn on the spray and find the 42° viewing angle.', done:'A rainbow appears at 42°!', angle:'Sun angle', spray:'Water spray', on:'ON', off:'OFF', reset:'Reset', note:'You need spray and about 42°.', miss:'No rainbow yet — adjust the angle or turn on the spray.' })[k],
    ({ title:'做一道彩虹', sub:'打开水雾，找到大约 42° 的观察角度。', done:'42° 时彩虹出现了！', angle:'太阳角度', spray:'水雾', on:'开', off:'关', reset:'重置', note:'需要水雾和大约 42°。', miss:'还没有彩虹——调整角度或打开水雾。' })[k]
  );
  let api, body, arcs, sun, note, aVal, spray = false, solved = false;

  function render() {
    const a = +aVal.value;
    const ok = spray && a >= 40 && a <= 44;
    if (arcs) arcs.classList.toggle('show', ok);
    if (sun) sun.setAttribute('transform', 'translate(' + (70 + a * 2) + ' 60)');
    if (note) {
      note.className = 'playlab-note' + (ok ? ' ok' : '');
      note.textContent = ok ? t('done') : t('miss');
    }
    if (ok && !solved) { solved = true; api.finish(t('done'), 'rainbow'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false; spray = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 320" aria-hidden="true">' +
        '<rect width="340" height="320" fill="#101a24"/>' +
        '<circle id="pl-sun" cx="110" cy="60" r="24" fill="#ffd166"/>' +
        '<g stroke="#ffe9a8" stroke-width="2" stroke-linecap="round" opacity=".7">' +
          '<path d="M110 26 v-10 M110 94 v10 M76 60 h-10 M144 60 h10"/>' +
        '</g>' +
        '<g id="pl-arcs" class="pl-rainbow" fill="none" stroke-linecap="round">' +
          '<path d="M60 250 A110 110 0 0 1 280 250" stroke="#e85d5d" stroke-width="8"/>' +
          '<path d="M74 250 A96 96 0 0 1 266 250" stroke="#f0a03a" stroke-width="8"/>' +
          '<path d="M88 250 A82 82 0 0 1 252 250" stroke="#ffd166" stroke-width="8"/>' +
          '<path d="M102 250 A68 68 0 0 1 238 250" stroke="#6fbf5f" stroke-width="8"/>' +
          '<path d="M116 250 A54 54 0 0 1 224 250" stroke="#5fb6ef" stroke-width="8"/>' +
          '<path d="M130 250 A40 40 0 0 1 210 250" stroke="#4a6fd8" stroke-width="8"/>' +
        '</g>' +
        '<g id="pl-spray" opacity=".25">' +
          '<circle cx="170" cy="280" r="46" fill="rgba(191,232,255,.28)"/>' +
          '<g stroke="#bfe8ff" stroke-width="2" stroke-linecap="round">' +
            '<path d="M146 280 q-12 -8 -20 0 M172 264 q-4 -12 6 -16 M190 286 q12 -6 18 4"/>' +
          '</g>' +
        '</g>' +
        '<circle cx="170" cy="300" r="9" fill="#8fa0b4"/>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('angle') + '<b id="pl-aval"></b></div>' +
      '<input class="playlab-range" id="pl-angle" type="range" min="0" max="90" step="1" value="20" />' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-spray">' + t('spray') + ': ' + t('off') + '</button>' +
        '<button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>' +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>';
    arcs = body.querySelector('#pl-arcs');
    sun = body.querySelector('#pl-sun');
    note = body.querySelector('#pl-note');
    aVal = body.querySelector('#pl-angle');
    const out = body.querySelector('#pl-aval');
    const sprayBtn = body.querySelector('#pl-spray');
    function sync() {
      out.textContent = aVal.value + '°';
      render();
    }
    aVal.addEventListener('input', sync);
    sprayBtn.addEventListener('click', () => {
      spray = !spray;
      sprayBtn.textContent = t('spray') + ': ' + (spray ? t('on') : t('off'));
      const g = body.querySelector('#pl-spray');
      if (g) g.setAttribute('opacity', spray ? '0.95' : '0.25');
      api.sound('blip');
      sync();
    });
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
