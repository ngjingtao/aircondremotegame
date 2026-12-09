/* laundry/js/play.js — sort clothes before washing */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Sort the laundry', sub:'Put each item in the right basket: lights, darks or wool.', done:'All clothes sorted — wash safely!', item:'Item', lights:'Lights', darks:'Darks', wool:'Wool', reset:'Reset', note:'Read the care label, then choose a basket.', wrong:'Wrong basket — that could shrink or dye the clothes.', right:'Right basket!' })[k],
    ({ title:'分拣衣物', sub:'把每件衣服放进正确的篮子：浅色、深色或羊毛。', done:'衣服都分好了——可以安全洗衣！', item:'衣物', lights:'浅色', darks:'深色', wool:'羊毛', reset:'重置', note:'看清洗涤标签，再选篮子。', wrong:'篮子错了——衣服可能缩水或染色。', right:'分对了！' })[k]
  );
  const ITEMS = [
    { id:'tee', cat:'lights', icon:'👕' },
    { id:'jeans', cat:'darks', icon:'👖' },
    { id:'sweater', cat:'wool', icon:'🧶' },
    { id:'socks', cat:'lights', icon:'🧦' },
    { id:'shirt', cat:'darks', icon:'👔' },
    { id:'scarf', cat:'wool', icon:'🧣' }
  ];
  let api, body, i = 0, note, solved = false, itemEl;

  function render() {
    if (itemEl) {
      const it = ITEMS[Math.min(i, ITEMS.length - 1)];
      itemEl.textContent = it.icon + ' ' + t('item') + ' ' + (i + 1) + '/' + ITEMS.length;
    }
    if (note) {
      note.className = 'playlab-note';
      note.textContent = i >= ITEMS.length ? t('done') : t('note');
    }
    body.querySelectorAll('[data-bin]').forEach(b => { b.disabled = i >= ITEMS.length; });
    if (i >= ITEMS.length && !solved) { solved = true; api.finish(t('done'), 'laundry-wash'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; i = 0; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 240" aria-hidden="true">' +
        '<rect width="340" height="240" fill="#101820"/>' +
        '<rect x="20" y="30" width="90" height="170" rx="10" fill="#2f4a63"/>' +
        '<rect x="125" y="30" width="90" height="170" rx="10" fill="#3a2f4a"/>' +
        '<rect x="230" y="30" width="90" height="170" rx="10" fill="#3a4a2f"/>' +
        '<text x="65" y="220" text-anchor="middle" font-size="10" fill="#cfe6ff" font-family="system-ui">LIGHTS</text>' +
        '<text x="170" y="220" text-anchor="middle" font-size="10" fill="#cfe6ff" font-family="system-ui">DARKS</text>' +
        '<text x="275" y="220" text-anchor="middle" font-size="10" fill="#cfe6ff" font-family="system-ui">WOOL</text>' +
        '<text id="pl-item" x="170" y="130" text-anchor="middle" font-size="18" fill="#ffd166" font-family="system-ui"></text>' +
      '</svg></div>' +
      '<div class="playlab-tray">' +
        '<button class="playlab-part" data-bin="lights">' + t('lights') + '</button>' +
        '<button class="playlab-part" data-bin="darks">' + t('darks') + '</button>' +
        '<button class="playlab-part" data-bin="wool">' + t('wool') + '</button>' +
      '</div>' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    itemEl = body.querySelector('#pl-item');
    note = body.querySelector('#pl-note');
    body.querySelectorAll('[data-bin]').forEach(b => b.addEventListener('click', () => {
      if (i >= ITEMS.length) return;
      if (b.dataset.bin === ITEMS[i].cat) { i++; api.sound('blip'); render(); }
      else { note.textContent = t('wrong'); api.sound('deny'); }
    }));
    body.querySelector('#pl-reset').addEventListener('click', open);
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
