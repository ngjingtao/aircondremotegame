/* waterhome/js/play.js — open the valves in order */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Pipe and valve puzzle', sub:'Open the valves in order: source, treatment, tank, house.', done:'Water reaches the house safely!', next:'Open the next valve…', wrong:'Wrong valve — check the order.', reset:'Reset' })[k],
    ({ title:'管道与阀门', sub:'按顺序打开：水源、处理、储水罐、房子。', done:'水安全地送到家里了！', next:'打开下一个阀门……', wrong:'阀门顺序不对——再看一看。', reset:'重置' })[k]
  );
  const ORDER = [
    { id:'source', label:L('Source','水源') },
    { id:'treat', label:L('Treatment','处理') },
    { id:'tank', label:L('Tank','储水罐') },
    { id:'house', label:L('House','房子') }
  ];
  let api, body, idx = 0, note, solved = false;

  function render() {
    if (note) {
      note.className = 'playlab-note';
      note.textContent = idx >= ORDER.length ? t('done') : t('next');
    }
    body.querySelectorAll('[data-valve]').forEach(b => {
      const k = ORDER.findIndex(v => v.id === b.dataset.valve);
      b.disabled = idx >= ORDER.length;
      b.classList.toggle('used', k < idx);
      b.classList.toggle('on', k === idx - 1);
    });
    if (idx >= ORDER.length && !solved) { solved = true; api.finish(t('done'), 'water'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; idx = 0; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 280" aria-hidden="true">' +
        '<rect width="340" height="280" fill="#0d1a24"/>' +
        '<path d="M20 200 H80 V120 H140 V200 H200 V120 H260 V200 H320" fill="none" stroke="#5f7188" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M20 200 H80 V120 H140 V200 H200 V120 H260 V200 H320" fill="none" stroke="#67e8f9" stroke-width="4" stroke-linecap="round" opacity=".6"/>' +
        '<rect x="20" y="70" width="60" height="40" rx="6" fill="#2f4a63"/>' +
        '<rect x="140" y="70" width="60" height="40" rx="6" fill="#2f4a63"/>' +
        '<rect x="260" y="70" width="60" height="40" rx="6" fill="#2f4a63"/>' +
        '<text x="50" y="94" text-anchor="middle" font-size="9" fill="#cfe6ff" font-family="system-ui">SOURCE</text>' +
        '<text x="170" y="94" text-anchor="middle" font-size="9" fill="#cfe6ff" font-family="system-ui">TREAT</text>' +
        '<text x="290" y="94" text-anchor="middle" font-size="9" fill="#cfe6ff" font-family="system-ui">TANK</text>' +
      '</svg></div>' +
      '<div class="playlab-tray">' + ORDER.map(v => '<button class="playlab-part" data-valve="' + v.id + '">' + v.label + '</button>').join('') + '</div>' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    note = body.querySelector('#pl-note');
    body.querySelectorAll('[data-valve]').forEach(b => b.addEventListener('click', () => {
      if (idx >= ORDER.length) return;
      if (b.dataset.valve === ORDER[idx].id) { idx++; api.sound('blip'); render(); }
      else { note.textContent = t('wrong'); note.className = 'playlab-note'; api.sound('deny'); }
    }));
    body.querySelector('#pl-reset').addEventListener('click', open);
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
