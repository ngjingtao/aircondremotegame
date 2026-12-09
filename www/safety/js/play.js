/* safety/js/play.js — hazard room */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Hazard room', sub:'Tap every danger in the room. Find all six.', done:'All six hazards found — good safety eyes!', left:'Dangers left', reset:'Reset', note:'Look for water, damaged cables and overloaded sockets.', found:'Found a hazard!' })[k],
    ({ title:'危险房间', sub:'点出房间里所有危险，一共六个。', done:'六个危险都找到了——安全眼力真好！', left:'剩余危险', reset:'重置', note:'找找水、破损的电线和超载的插座。', found:'找到一个危险！' })[k]
  );
  const HAZARDS = [
    { id:'water', x:70, y:110, icon:'💧' },
    { id:'cable', x:120, y:215, icon:'🔌' },
    { id:'overload', x:250, y:100, icon:'🔌' },
    { id:'heater', x:275, y:205, icon:'🔥' },
    { id:'child', x:180, y:155, icon:'🧒' },
    { id:'plug', x:95, y:270, icon:'⚡' }
  ];
  let api, body, found = {}, left, note, solved = false;

  function render() {
    if (left) left.textContent = String(HAZARDS.length - Object.keys(found).length);
    if (note) {
      note.className = 'playlab-note';
      note.textContent = Object.keys(found).length ? t('found') : t('note');
    }
    body.querySelectorAll('.pl-object').forEach(el => {
      if (found[el.dataset.id]) el.classList.add('collected');
    });
    if (Object.keys(found).length >= HAZARDS.length && !solved) {
      solved = true;
      api.finish(t('done'), 'safety');
    }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; found = {}; solved = false;
    const items = HAZARDS.map(h =>
      '<g class="pl-object" data-id="' + h.id + '" transform="translate(' + h.x + ' ' + h.y + ')">' +
        '<circle r="16" fill="rgba(232,93,93,.18)" stroke="#e85d5d" stroke-width="1.5"/>' +
        '<text text-anchor="middle" y="6" font-size="16" font-family="system-ui">' + h.icon + '</text>' +
      '</g>'
    ).join('');
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 320" aria-hidden="true">' +
        '<rect width="340" height="320" fill="#101820"/>' +
        '<rect x="30" y="40" width="280" height="240" fill="#18242f" stroke="#5f7188" stroke-width="2"/>' +
        '<rect x="30" y="250" width="280" height="30" fill="#2a3542"/>' +
        '<rect x="40" y="90" width="54" height="40" rx="5" fill="#2f4a63" stroke="#8fa0b4" stroke-width="1"/>' +
        '<rect x="230" y="80" width="60" height="40" rx="5" fill="#2f4a63" stroke="#8fa0b4" stroke-width="1"/>' +
        '<rect x="250" y="180" width="50" height="50" rx="4" fill="#7a4a16"/>' +
        items +
      '</svg></div>' +
      '<div class="playlab-row">' + t('left') + '<b id="pl-left">6</b></div>' +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    left = body.querySelector('#pl-left');
    note = body.querySelector('#pl-note');
    body.querySelectorAll('.pl-object').forEach(el => el.addEventListener('click', () => {
      if (found[el.dataset.id]) return;
      found[el.dataset.id] = true;
      api.sound('blip');
      render();
    }));
    body.querySelector('#pl-reset').addEventListener('click', open);
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
