/* eye/js/play.js — distance and lens focus */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Focus the eye', sub:'Move the object and adjust the lens until the image on the retina is sharp.', done:'Sharp image on the retina!', dist:'Object distance', focus:'Lens focus', reset:'Reset', note:'Move the object, then focus the lens.', far:'The image is blurry — adjust the focus.', sharp:'The image is sharp.' })[k],
    ({ title:'眼睛对焦', sub:'移动物体，再调整晶状体，让视网膜上的图像变清晰。', done:'视网膜上的图像清晰了！', dist:'物体距离', focus:'晶状体焦距', reset:'重置', note:'先移动物体，再调焦。', far:'图像还模糊——继续调焦。', sharp:'图像清晰。' })[k]
  );
  let api, body, svg, image, obj, note, dVal, fVal, solved = false;

  function required(d) { return Math.round(92 - d * 6); }

  function render() {
    const d = +dVal.value, f = +fVal.value;
    const req = required(d);
    const diff = Math.abs(f - req);
    const ok = diff <= 8;
    if (obj) obj.setAttribute('transform', 'translate(' + (20 + d * 7) + ' 170)');
    if (image) {
      image.setAttribute('class', 'pl-image' + (ok ? '' : (diff <= 20 ? ' blur-sm' : ' blur-lg')));
      image.setAttribute('opacity', ok ? '1' : '0.75');
    }
    if (note) {
      note.className = 'playlab-note' + (ok ? ' ok' : '');
      note.textContent = ok ? t('sharp') : t('far');
    }
    if (ok && !solved) { solved = true; api.finish(t('done'), 'eye'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 320" aria-hidden="true">' +
        '<rect width="340" height="320" fill="#101820"/>' +
        '<g id="pl-object" transform="translate(48 170)">' +
          '<circle r="14" fill="#ffd166" stroke="#b8862b" stroke-width="1.4"/>' +
          '<text y="5" text-anchor="middle" font-size="12" font-family="system-ui">🌻</text>' +
        '</g>' +
        '<circle cx="190" cy="170" r="78" fill="#f1f5f9" stroke="#8fa0b4" stroke-width="2"/>' +
        '<path d="M126 120 C100 140 100 200 126 220 C144 232 158 210 158 170 C158 130 144 108 126 120 Z" fill="#bfe8ff" opacity=".8" stroke="#8fd0ff" stroke-width="1.4"/>' +
        '<circle cx="150" cy="170" r="30" fill="#4aa8c8" stroke="#123b4c" stroke-width="1.4"/>' +
        '<circle cx="150" cy="170" r="13" fill="#060b10"/>' +
        '<ellipse id="pl-lens" cx="172" cy="170" rx="10" ry="34" fill="#dff3ff" opacity=".75" stroke="#4aa8c8" stroke-width="1.4"/>' +
        '<path d="M250 120 C272 140 272 200 250 220" class="pl-wire" stroke="#ff9a9a" stroke-width="8"/>' +
        '<circle id="pl-image" class="pl-image" cx="246" cy="170" r="18" fill="#ffd166"/>' +
        '<path d="M48 170 H110 M190 152 H226" stroke="#8fd0ff" stroke-width="1.4" stroke-dasharray="4 4" opacity=".55"/>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('dist') + '<b id="pl-dval"></b></div>' +
      '<input class="playlab-range" id="pl-dist" type="range" min="1" max="10" step="1" value="3" />' +
      '<div class="playlab-row">' + t('focus') + '<b id="pl-fval"></b></div>' +
      '<input class="playlab-range" id="pl-focus" type="range" min="0" max="100" step="2" value="40" />' +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    svg = body.querySelector('svg');
    image = body.querySelector('#pl-image');
    obj = body.querySelector('#pl-object');
    note = body.querySelector('#pl-note');
    dVal = body.querySelector('#pl-dist');
    fVal = body.querySelector('#pl-focus');
    const outD = body.querySelector('#pl-dval'), outF = body.querySelector('#pl-fval');
    function sync() {
      outD.textContent = dVal.value;
      outF.textContent = fVal.value;
      render();
    }
    dVal.addEventListener('input', sync);
    fVal.addEventListener('input', sync);
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
