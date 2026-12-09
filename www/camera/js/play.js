/* camera/js/play.js — exposure mission */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Photo mission', sub:'Balance aperture, ISO and shutter for a clear, well-exposed photo.', done:'Perfect exposure — sharp and bright!', aperture:'Aperture', iso:'ISO', shutter:'Shutter', reset:'Reset', note:'Aperture 4–8, ISO 400–800, shutter 1/125–1/250.', dark:'Too dark — let in more light.', bright:'Too bright — reduce the light.' })[k],
    ({ title:'拍照任务', sub:'平衡光圈、ISO 和快门，拍出一张清楚、曝光合适的照片。', done:'曝光完美——又清楚又明亮！', aperture:'光圈', iso:'ISO', shutter:'快门', reset:'重置', note:'光圈 4–8，ISO 400–800，快门 1/125–1/250。', dark:'太暗了——多进一点光。', bright:'太亮了——减少一点光。' })[k]
  );
  let api, body, ap, iso, sh, note, solved = false;

  function render() {
    const a = +ap.value, i = +iso.value, s = +sh.value;
    const ok = a >= 4 && a <= 8 && i >= 400 && i <= 800 && s >= 125 && s <= 250;
    const bright = a <= 2.8 || i >= 1600 || s <= 60;
    if (note) {
      note.className = 'playlab-note' + (ok ? ' ok' : '');
      note.textContent = ok ? t('done') : (bright ? t('bright') : t('dark'));
    }
    if (ok && !solved) { solved = true; api.finish(t('done'), 'camera'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 220" aria-hidden="true">' +
        '<rect width="340" height="220" fill="#101820"/>' +
        '<rect x="60" y="60" width="220" height="120" rx="12" fill="#27323f" stroke="#8fa0b4" stroke-width="2"/>' +
        '<circle cx="170" cy="120" r="40" fill="#0d141d" stroke="#5fb6ef" stroke-width="3"/>' +
        '<circle cx="170" cy="120" r="20" fill="#8fd0ff" opacity=".45"/>' +
        '<rect x="90" y="44" width="50" height="18" rx="5" fill="#3a4654"/>' +
        '<circle cx="250" cy="72" r="6" fill="#e85d5d"/>' +
        '<text x="170" y="200" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">CAMERA</text>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('aperture') + '<b id="pl-aval"></b></div>' +
      '<input class="playlab-range" id="pl-ap" type="range" min="1.8" max="16" step="0.2" value="11" />' +
      '<div class="playlab-row">' + t('iso') + '<b id="pl-ival"></b></div>' +
      '<input class="playlab-range" id="pl-iso" type="range" min="100" max="3200" step="100" value="2000" />' +
      '<div class="playlab-row">' + t('shutter') + '<b id="pl-sval"></b></div>' +
      '<input class="playlab-range" id="pl-sh" type="range" min="30" max="1000" step="5" value="1000" />' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    ap = body.querySelector('#pl-ap'); iso = body.querySelector('#pl-iso'); sh = body.querySelector('#pl-sh');
    note = body.querySelector('#pl-note');
    const ao = body.querySelector('#pl-aval'), io = body.querySelector('#pl-ival'), so = body.querySelector('#pl-sval');
    function sync() {
      ao.textContent = 'f/' + Number(ap.value).toFixed(1);
      io.textContent = iso.value;
      so.textContent = '1/' + sh.value;
      render();
    }
    ap.addEventListener('input', sync); iso.addEventListener('input', sync); sh.addEventListener('input', sync);
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
