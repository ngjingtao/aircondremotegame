/* aircond/js/play.js — control the room */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Cool the room', sub:'Set a comfortable temperature and close the window to keep the cool air in.', done:'Comfortable room, low waste!', temp:'Temperature', window:'Window', closed:'Closed', open:'Open', reset:'Reset', note:'22–26°C with the window closed.', hot:'Too warm — lower the setting.', cold:'Too cold — raise the setting.', leak:'Cool air is escaping through the window.' })[k],
    ({ title:'让房间凉快', sub:'把温度调到舒服的范围，关上门窗，别让冷气跑掉。', done:'房间舒服，也不浪费！', temp:'温度', window:'窗户', closed:'关', open:'开', reset:'重置', note:'22–26°C，窗户关着。', hot:'太热了——调低一点。', cold:'太冷了——调高一点。', leak:'冷气正从窗户跑掉。' })[k]
  );
  let api, body, temp, winBtn, note, win = true, solved = false;

  function render() {
    const v = +temp.value;
    const ok = v >= 22 && v <= 26 && !win;
    if (note) {
      note.className = 'playlab-note' + (ok ? ' ok' : '');
      note.textContent = ok ? t('done') : (win ? t('leak') : (v < 22 ? t('cold') : t('hot')));
    }
    if (winBtn) winBtn.textContent = t('window') + ': ' + (win ? t('open') : t('closed'));
    if (ok && !solved) { solved = true; api.finish(t('done'), 'air-2'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false; win = true;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 280" aria-hidden="true">' +
        '<rect width="340" height="280" fill="#101820"/>' +
        '<rect x="20" y="40" width="300" height="200" rx="8" fill="#18242f" stroke="#5f7188" stroke-width="2"/>' +
        '<rect x="220" y="60" width="80" height="70" fill="#3a5a70" stroke="#8fa0b4" stroke-width="3"/>' +
        '<rect x="50" y="80" width="70" height="60" rx="6" fill="#27323f" stroke="#8fa0b4" stroke-width="2"/>' +
        '<text x="85" y="116" text-anchor="middle" font-size="10" fill="#8fd0ff" font-family="system-ui">AC</text>' +
        '<rect x="40" y="210" width="140" height="20" rx="5" fill="#2a3542"/>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('temp') + '<b id="pl-tval"></b></div>' +
      '<input class="playlab-range" id="pl-temp" type="range" min="16" max="30" step="1" value="28" />' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-win">' + t('window') + ': ' + t('open') + '</button>' +
        '<button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>' +
      '<div class="playlab-note" id="pl-note"></div>';
    temp = body.querySelector('#pl-temp');
    winBtn = body.querySelector('#pl-win');
    note = body.querySelector('#pl-note');
    const out = body.querySelector('#pl-tval');
    function sync() { out.textContent = temp.value + '°C'; render(); }
    temp.addEventListener('input', sync);
    winBtn.addEventListener('click', () => { win = !win; api.sound('blip'); render(); });
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
