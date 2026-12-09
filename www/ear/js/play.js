/* ear/js/play.js — safe sound lab */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Sound lab', sub:'Adjust frequency and volume. Keep the volume in the safe band.', done:'Clear sound at a safe volume!', freq:'Frequency', vol:'Volume', reset:'Reset', note:'Find a clear pitch without a dangerous volume.', loud:'Too loud — protect your ears.', quiet:'A safe, comfortable volume.' })[k],
    ({ title:'声音实验室', sub:'调整频率和音量，让音量保持在安全范围。', done:'声音清楚，音量也安全！', freq:'频率', vol:'音量', reset:'重置', note:'找到清楚的音调，又不要太大。', loud:'太大声了——保护耳朵。', quiet:'安全、舒服的音量。' })[k]
  );
  let api, body, fVal, vVal, wave, note, solved = false;

  function render() {
    const f = +fVal.value, v = +vVal.value;
    const safe = v >= 40 && v <= 70;
    const good = f >= 300 && f <= 700;
    if (wave) {
      const amp = 8 + v * 0.35;
      const period = Math.max(8, 120 - f * 0.08);
      wave.setAttribute('d', 'M10 100 ' + Array.from({length: 20}, (_, i) => 'Q' + (10 + i * period / 2 + period / 4) + ' ' + (100 - amp) + ' ' + (10 + (i + 1) * period / 2) + ' 100').join(' '));
    }
    if (note) {
      note.className = 'playlab-note' + (safe && good ? ' ok' : '');
      note.textContent = !safe ? t('loud') : (good ? t('done') : t('quiet'));
    }
    if (safe && good && !solved) { solved = true; api.finish(t('done'), 'ear'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 240" aria-hidden="true">' +
        '<rect width="340" height="240" fill="#101820"/>' +
        '<path id="pl-wave" d="M10 100 Q30 70 50 100 Q70 130 90 100" fill="none" stroke="#8fd0ff" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M240 120 q-40 -70 0 -120 q40 50 0 120 Z" fill="#e8d7c0" opacity=".8" stroke="#b8a06a" stroke-width="1.4"/>' +
        '<circle cx="270" cy="70" r="6" fill="#ffd166" opacity=".7"/>' +
        '<path d="M10 120 H340" stroke="#2b3b4d" stroke-width="1.4"/>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('freq') + '<b id="pl-fval"></b></div>' +
      '<input class="playlab-range" id="pl-freq" type="range" min="100" max="1000" step="10" value="850" />' +
      '<div class="playlab-row">' + t('vol') + '<b id="pl-vval"></b></div>' +
      '<input class="playlab-range" id="pl-vol" type="range" min="0" max="120" step="5" value="90" />' +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    fVal = body.querySelector('#pl-freq');
    vVal = body.querySelector('#pl-vol');
    wave = body.querySelector('#pl-wave');
    note = body.querySelector('#pl-note');
    const fo = body.querySelector('#pl-fval'), vo = body.querySelector('#pl-vval');
    function sync() { fo.textContent = fVal.value + ' Hz'; vo.textContent = vVal.value + ' dB'; render(); }
    fVal.addEventListener('input', sync); vVal.addEventListener('input', sync);
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
