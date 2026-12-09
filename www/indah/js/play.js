/* indah/js/play.js — treatment-plant operator */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Treatment-plant operator', sub:'Balance oxygen and return sludge to keep the bacteria healthy and the output clean.', done:'Clean output — the bacteria are healthy!', oxygen:'Oxygen', sludge:'Return sludge', clean:'Clean output', reset:'Reset', note:'Keep both in the green band.' })[k],
    ({ title:'污水处理厂操作员', sub:'平衡氧气和回流污泥，让细菌健康、出水干净。', done:'出水干净——细菌很健康！', oxygen:'氧气', sludge:'回流污泥', clean:'出水', reset:'重置', note:'让两个数值都落在绿色区间。' })[k]
  );
  let api, body, oVal, sVal, note, out, solved = false;

  function render() {
    const o = +oVal.value, s = +sVal.value;
    const ok = o >= 4 && o <= 7 && s >= 30 && s <= 70;
    if (out) out.textContent = (ok ? 95 : Math.round(45 + Math.abs(o - 5.5) * 4 + Math.abs(s - 50) * 0.25)) + '%';
    if (note) {
      note.className = 'playlab-note' + (ok ? ' ok' : '');
      note.textContent = ok ? t('done') : t('note');
    }
    if (ok && !solved) { solved = true; api.finish(t('done'), 'indah'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 260" aria-hidden="true">' +
        '<rect width="340" height="260" fill="#0d1a24"/>' +
        '<rect x="30" y="80" width="80" height="110" rx="8" fill="#1f6f8a" stroke="#8fd0ff" stroke-width="1.5"/>' +
        '<rect x="130" y="80" width="80" height="110" rx="8" fill="#2a6f4a" stroke="#6fbf5f" stroke-width="1.5"/>' +
        '<rect x="230" y="80" width="80" height="110" rx="8" fill="#1f5f8a" stroke="#8fd0ff" stroke-width="1.5"/>' +
        '<path d="M110 135 H130 M210 135 H230" stroke="#8fa0b4" stroke-width="4"/>' +
        '<text x="70" y="76" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">AERATION</text>' +
        '<text x="170" y="76" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">BACTERIA</text>' +
        '<text x="270" y="76" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">OUTPUT</text>' +
        '<circle cx="70" cy="135" r="14" fill="#67e8f9" opacity=".5"/>' +
        '<circle cx="170" cy="135" r="14" fill="#6fbf5f" opacity=".6"/>' +
        '<text x="270" y="138" text-anchor="middle" font-size="13" id="pl-out" fill="#8ef0b4" font-family="system-ui">—</text>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('oxygen') + '<b id="pl-oval"></b></div>' +
      '<input class="playlab-range" id="pl-oxygen" type="range" min="0" max="10" step="1" value="2" />' +
      '<div class="playlab-row">' + t('sludge') + '<b id="pl-sval"></b></div>' +
      '<input class="playlab-range" id="pl-sludge" type="range" min="0" max="100" step="5" value="80" />' +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    oVal = body.querySelector('#pl-oxygen');
    sVal = body.querySelector('#pl-sludge');
    note = body.querySelector('#pl-note');
    out = body.querySelector('#pl-out');
    const oo = body.querySelector('#pl-oval'), ss = body.querySelector('#pl-sval');
    function sync() { oo.textContent = oVal.value + ' mg/L'; ss.textContent = sVal.value + '%'; render(); }
    oVal.addEventListener('input', sync); sVal.addEventListener('input', sync);
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
