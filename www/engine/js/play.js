/* engine/js/play.js — turn the crank through 720° */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Turn the crank', sub:'Drag the crank through the full four-stroke cycle: intake, compression, power, exhaust.', done:'Full 720° cycle — the engine runs!', intake:'Intake', compression:'Compression', power:'Power', exhaust:'Exhaust', reset:'Reset', note:'Move the crank from 0° to 720°.' })[k],
    ({ title:'转动曲轴', sub:'把曲轴从 0° 转到 720°，走完进气、压缩、做功、排气四个冲程。', done:'完整的 720° 循环——发动机转起来了！', intake:'进气', compression:'压缩', power:'做功', exhaust:'排气', reset:'重置', note:'把曲轴从 0° 转到 720°。' })[k]
  );
  let api, body, val, note, piston, spark, solved = false;

  function render() {
    const a = +val.value;
    const stage = a < 180 ? 'intake' : a < 360 ? 'compression' : a < 540 ? 'power' : 'exhaust';
    if (piston) piston.setAttribute('transform', 'translate(0 ' + (Math.sin(a * Math.PI / 180) * 14) + ')');
    if (spark) spark.setAttribute('opacity', stage === 'power' ? '1' : '0.15');
    if (note) {
      note.className = 'playlab-note';
      note.textContent = t(stage) + ' · ' + a + '°';
    }
    if (a >= 720 && !solved) { solved = true; api.finish(t('done'), 'engine'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 280" aria-hidden="true">' +
        '<rect width="340" height="280" fill="#101820"/>' +
        '<rect x="110" y="50" width="120" height="150" rx="10" fill="#27323f" stroke="#5f7188" stroke-width="2"/>' +
        '<rect x="130" y="70" width="80" height="80" rx="6" fill="#0d141d"/>' +
        '<g id="pl-piston" transform="translate(0 0)">' +
          '<rect x="138" y="80" width="64" height="44" rx="5" fill="#8fa0b4"/>' +
          '<rect x="166" y="124" width="8" height="62" fill="#c8d1dd"/>' +
        '</g>' +
        '<circle id="pl-spark" cx="170" cy="66" r="7" fill="#ffd166" opacity=".15"/>' +
        '<path d="M150 48 v-16 M190 48 v-16" stroke="#e85d5d" stroke-width="4" stroke-linecap="round"/>' +
        '<text x="170" y="240" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">4-STROKE ENGINE</text>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('note') + '<b id="pl-aval"></b></div>' +
      '<input class="playlab-range" id="pl-crank" type="range" min="0" max="720" step="5" value="0" />' +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    val = body.querySelector('#pl-crank');
    note = body.querySelector('#pl-note');
    piston = body.querySelector('#pl-piston');
    spark = body.querySelector('#pl-spark');
    const out = body.querySelector('#pl-aval');
    val.addEventListener('input', () => { out.textContent = val.value + '°'; render(); });
    body.querySelector('#pl-reset').addEventListener('click', open);
    out.textContent = '0°';
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
