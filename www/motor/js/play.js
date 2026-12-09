/* motor/js/play.js — drive the motor safely */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Drive the motor', sub:'Set voltage and load so the fan spins strongly without overheating.', done:'Strong spin, cool coil!', voltage:'Voltage', load:'Load', rpm:'Fan speed', reset:'Reset', note:'6–9 V and load up to 70%.', hot:'Too much load — the coil is heating.', weak:'Too little voltage — the fan barely turns.' })[k],
    ({ title:'驱动电机', sub:'调整电压和负载，让风扇转得有力又不过热。', done:'转得有力，线圈也不烫！', voltage:'电压', load:'负载', rpm:'风扇转速', reset:'重置', note:'6–9 V，负载不超过 70%。', hot:'负载太大——线圈开始发热。', weak:'电压太低——风扇几乎不转。' })[k]
  );
  let api, body, volt, load, fan, note, solved = false;

  function render() {
    const v = +volt.value, l = +load.value;
    const rpm = Math.max(0, v * 180 - l * 4);
    const ok = v >= 6 && v <= 9 && l <= 70 && rpm > 600;
    if (fan) fan.classList.toggle('on', rpm > 100);
    if (note) {
      note.className = 'playlab-note' + (ok ? ' ok' : '');
      note.textContent = ok ? t('done') : (l > 70 ? t('hot') : t('weak'));
    }
    if (ok && !solved) { solved = true; api.finish(t('done'), 'motor'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 260" aria-hidden="true">' +
        '<rect width="340" height="260" fill="#101820"/>' +
        '<circle cx="110" cy="140" r="52" fill="#27323f" stroke="#5f7188" stroke-width="2"/>' +
        '<g id="pl-fan" class="pl-fan" transform="translate(110 140)">' +
          '<path d="M0 0 L-10 -46 Q0 -56 10 -46 Z M0 0 L40 -22 Q52 -12 40 -2 Z M0 0 L-30 30 Q-40 18 -30 8 Z" fill="#8fd0ff"/>' +
          '<circle r="7" fill="#e8eef8"/>' +
        '</g>' +
        '<rect x="190" y="80" width="110" height="60" rx="6" fill="#2f4a63" stroke="#8fa0b4" stroke-width="1.4"/>' +
        '<text x="245" y="116" text-anchor="middle" font-size="10" fill="#9fb3c6" font-family="system-ui">MOTOR</text>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('voltage') + '<b id="pl-vval"></b></div>' +
      '<input class="playlab-range" id="pl-volt" type="range" min="3" max="12" step="1" value="11" />' +
      '<div class="playlab-row">' + t('load') + '<b id="pl-lval"></b></div>' +
      '<input class="playlab-range" id="pl-load" type="range" min="0" max="100" step="5" value="85" />' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    volt = body.querySelector('#pl-volt');
    load = body.querySelector('#pl-load');
    fan = body.querySelector('#pl-fan');
    note = body.querySelector('#pl-note');
    const vo = body.querySelector('#pl-vval'), lo = body.querySelector('#pl-lval');
    function sync() {
      const v = +volt.value, l = +load.value;
      vo.textContent = v + ' V'; lo.textContent = l + '%';
      render();
    }
    volt.addEventListener('input', sync); load.addEventListener('input', sync);
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
