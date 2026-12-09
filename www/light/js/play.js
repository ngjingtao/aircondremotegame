/* light/js/play.js — move the lamp and angle the mirror */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Shadow and mirror lab', sub:'Move the lamp to make a clear shadow, and angle the mirror to hit the target.', done:'Clear shadow and the beam hits the target!', shadow:'Shadow size', angle:'Mirror angle', reset:'Reset', note:'Adjust both controls.', shadowBad:'The shadow is not the right size.', angleBad:'The beam misses the target.' })[k],
    ({ title:'影子与镜子实验', sub:'移动台灯做出清楚的影子，再转动镜子让光打到目标。', done:'影子清楚，光也打中目标了！', shadow:'影子大小', angle:'镜子角度', reset:'重置', note:'调整两个控制。', shadowBad:'影子大小还不对。', angleBad:'光没有打中目标。' })[k]
  );
  let api, body, svg, shadow, beam, sVal, aVal, note, solved = false;
  const GOOD = { shadowMin: 88, shadowMax: 112, angleMin: 40, angleMax: 50 };

  function shadowWidth(d) { return 156 - d * 8; }
  function render() {
    const d = +sVal.value, a = +aVal.value;
    const w = shadowWidth(d);
    const okS = w >= GOOD.shadowMin && w <= GOOD.shadowMax;
    const okA = a >= GOOD.angleMin && a <= GOOD.angleMax;
    if (shadow) { shadow.setAttribute('width', w); shadow.setAttribute('x', 250 - w / 2); }
    if (beam) {
      const rad = a * Math.PI / 180;
      const x = 170 + Math.cos(rad) * 90, y = 250 - Math.sin(rad) * 90;
      beam.setAttribute('x2', x); beam.setAttribute('y2', y);
    }
    if (note) {
      note.className = 'playlab-note' + (okS && okA ? ' ok' : '');
      note.textContent = okS && okA ? t('done') : (!okS ? t('shadowBad') : t('angleBad'));
    }
    if (okS && okA && !solved) { solved = true; api.finish(t('done'), 'light'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 320" aria-hidden="true">' +
        '<rect width="340" height="320" fill="#101820"/>' +
        '<path d="M0 292 H340" stroke="#2b3b4d" stroke-width="2"/>' +
        '<circle cx="50" cy="140" r="20" fill="#ffd166" opacity=".9"/>' +
        '<path d="M50 120 v-14 M50 160 v14 M30 140 h-14 M70 140 h14" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="210" y="120" width="8" height="134" fill="#27323f"/>' +
        '<rect id="pl-shadow" class="pl-shadow" x="250" y="150" width="100" height="104" rx="4"/>' +
        '<circle cx="286" cy="120" r="8" fill="#3ddc84" opacity=".8"/>' +
        '<circle cx="170" cy="210" r="22" fill="#8fa0b4" stroke="#c8d1dd" stroke-width="1.4"/>' +
        '<path d="M170 188 v-28" stroke="#c8d1dd" stroke-width="2"/>' +
        '<rect x="136" y="262" width="68" height="8" rx="4" fill="#5fb6ef" transform="rotate(18 170 266)"/>' +
        '<line id="pl-beam" x1="170" y1="250" x2="240" y2="190" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('shadow') + '<b id="pl-sval"></b></div>' +
      '<input class="playlab-range" id="pl-sdist" type="range" min="2" max="10" step="1" value="4" />' +
      '<div class="playlab-row">' + t('angle') + '<b id="pl-aval"></b></div>' +
      '<input class="playlab-range" id="pl-angled" type="range" min="0" max="80" step="1" value="20" />' +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    svg = body.querySelector('svg');
    shadow = body.querySelector('#pl-shadow');
    beam = body.querySelector('#pl-beam');
    sVal = body.querySelector('#pl-sdist');
    aVal = body.querySelector('#pl-angled');
    note = body.querySelector('#pl-note');
    const outS = body.querySelector('#pl-sval'), outA = body.querySelector('#pl-aval');
    function sync() {
      outS.textContent = shadowWidth(+sVal.value) + ' px';
      outA.textContent = aVal.value + '°';
      render();
    }
    sVal.addEventListener('input', sync);
    aVal.addEventListener('input', sync);
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
