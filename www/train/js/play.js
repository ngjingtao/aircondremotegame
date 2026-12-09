/* train/js/play.js — signals and switches */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Signals and switches', sub:'Set the signal green and the switch straight, then send the train to the platform.', done:'Safe route — the train reaches the platform!', signal:'Signal', stop:'Red', go:'Green', switch:'Switch', straight:'Straight', branch:'Branch', send:'Send train', reset:'Reset', note:'Green signal and straight track.', red:'The signal is red — the train must stop.', wrong:'The switch sends the train the wrong way.' })[k],
    ({ title:'信号与道岔', sub:'把信号调成绿灯、道岔调成直行，再让火车进站。', done:'路线安全——火车到站了！', signal:'信号', stop:'红灯', go:'绿灯', switch:'道岔', straight:'直行', branch:'支线', send:'发车', reset:'重置', note:'绿灯 + 直行。', red:'红灯——火车必须停下。', wrong:'道岔把火车带错方向了。' })[k]
  );
  let api, body, sig = false, straight = false, note, solved = false, train;

  function render() {
    if (body) {
      body.querySelector('#pl-sig').textContent = t('signal') + ': ' + (sig ? t('go') : t('stop'));
      body.querySelector('#pl-sw').textContent = t('switch') + ': ' + (straight ? t('straight') : t('branch'));
      body.querySelector('#pl-sig').classList.toggle('on', sig);
    }
    if (note) note.textContent = sig && straight ? t('note') : (!sig ? t('red') : t('wrong'));
    if (sig && straight && !solved) {
      solved = true;
      if (train) train.setAttribute('transform', 'translate(120 0)');
      api.finish(t('done'), 'train-0');
    }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; sig = false; straight = false; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 260" aria-hidden="true">' +
        '<rect width="340" height="260" fill="#101820"/>' +
        '<path d="M10 210 H330" stroke="#8fa0b4" stroke-width="6"/>' +
        '<path d="M170 210 H300 V250" stroke="#5f7188" stroke-width="6"/>' +
        '<g id="pl-train" transform="translate(50 0)">' +
          '<rect x="0" y="170" width="70" height="30" rx="6" fill="#5fb6ef"/>' +
          '<rect x="8" y="158" width="54" height="16" rx="4" fill="#8fd0ff"/>' +
          '<circle cx="16" cy="204" r="6" fill="#27323f"/><circle cx="54" cy="204" r="6" fill="#27323f"/>' +
        '</g>' +
        '<circle id="pl-signal" cx="290" cy="120" r="14" fill="#e85d5d"/>' +
      '</svg></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-sig"></button>' +
        '<button class="playlab-btn ghost" id="pl-sw"></button></div>' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn" id="pl-send">' + t('send') + '</button>' +
        '<button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    note = body.querySelector('#pl-note');
    train = body.querySelector('#pl-train');
    body.querySelector('#pl-sig').addEventListener('click', () => { sig = !sig; api.sound('blip'); body.querySelector('#pl-signal').setAttribute('fill', sig ? '#3ddc84' : '#e85d5d'); render(); });
    body.querySelector('#pl-sw').addEventListener('click', () => { straight = !straight; api.sound('blip'); render(); });
    body.querySelector('#pl-send').addEventListener('click', () => {
      if (sig && straight) { solved = true; if (train) train.setAttribute('transform', 'translate(200 0)'); api.finish(t('done'), 'train-0'); }
      else { note.textContent = !sig ? t('red') : t('wrong'); api.sound('deny'); }
    });
    body.querySelector('#pl-reset').addEventListener('click', open);
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
