/* electric/js/play.js — build a closed circuit */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Build a circuit', sub:'Place the battery, wire, switch and bulb. Close the switch to light the bulb.', done:'The circuit is closed — the bulb lights!', open:'Switch open — the bulb is dark.', miss:'The circuit is incomplete.', battery:'Battery', wire:'Wire', switch:'Switch', bulb:'Bulb', reset:'Start again', note:'Tap each part to place it.' })[k],
    ({ title:'搭建电路', sub:'放上电池、导线、开关和灯泡，再合上开关，让灯泡亮起来。', done:'电路接通了——灯泡亮了！', open:'开关断开——灯泡不亮。', miss:'电路还不完整。', battery:'电池', wire:'导线', switch:'开关', bulb:'灯泡', reset:'重新搭建', note:'点一下零件，把它放上去。' })[k]
  );
  let api, body, placed, switchOn, solved, note, tray, svg;

  function scene() {
    return '<div class="playlab-scene"><svg viewBox="0 0 340 300" aria-hidden="true">' +
      '<rect width="340" height="300" fill="#0c1720"/>' +
      '<path id="pl-wire-line" class="pl-wire" d="M92 232 H124 M184 232 C220 232 252 200 252 128 M252 54 C252 18 150 18 42 60 L42 210"/>' +
      '<rect id="slot-battery" class="pl-slot" x="18" y="210" width="72" height="44" rx="8"/>' +
      '<rect id="slot-switch" class="pl-slot" x="124" y="210" width="60" height="44" rx="8"/>' +
      '<circle id="slot-bulb" class="pl-slot" cx="252" cy="86" r="38"/>' +
      '<text x="54" y="236" text-anchor="middle" font-size="10" fill="#9fb3c6" font-family="system-ui">BATTERY</text>' +
      '<text x="154" y="236" text-anchor="middle" font-size="10" fill="#9fb3c6" font-family="system-ui">SWITCH</text>' +
      '<text x="252" y="90" text-anchor="middle" font-size="10" fill="#9fb3c6" font-family="system-ui">BULB</text>' +
      '<circle id="pl-bulb" class="pl-bulb" cx="252" cy="80" r="24"/>' +
      '<path d="M244 60 q8 -8 16 0 M252 52 v-8" stroke="#8fa0b4" stroke-width="2" fill="none"/>' +
      '<rect id="pl-switch" class="pl-switch" x="136" y="220" width="36" height="24" rx="5"/>' +
      '<path id="pl-lever" d="M142 236 L166 226" stroke="#e8eef8" stroke-width="3" stroke-linecap="round"/>' +
      '</svg></div>';
  }

  function render() {
    if (!body) return;
    const complete = placed.battery && placed.wire && placed.switch && placed.bulb;
    ['battery','switch','bulb'].forEach(p => {
      const el = body.querySelector('#slot-' + p);
      if (el) el.classList.toggle('filled', !!placed[p]);
    });
    const wire = body.querySelector('#pl-wire-line');
    if (wire) wire.classList.toggle('live', complete && switchOn);
    const sw = body.querySelector('#pl-switch');
    if (sw) sw.classList.toggle('on', !!switchOn);
    const lever = body.querySelector('#pl-lever');
    if (lever) lever.setAttribute('d', switchOn ? 'M142 236 L166 232' : 'M142 236 L166 226');
    const bulb = body.querySelector('#pl-bulb');
    if (bulb) bulb.classList.toggle('lit', complete && switchOn);
    if (tray) tray.querySelectorAll('[data-part]').forEach(b => {
      const p = b.dataset.part;
      b.classList.toggle('used', !!placed[p]);
      b.disabled = !!placed[p];
    });
    if (note) {
      note.className = 'playlab-note' + (complete && switchOn ? ' ok' : '');
      note.textContent = complete ? (switchOn ? t('done') : t('open')) : t('miss');
    }
    if (complete && switchOn && !solved) {
      solved = true;
      api.finish(t('done'), 'electric');
    }
  }

  function place(part) {
    if (placed[part]) return;
    placed[part] = true;
    api.sound('blip');
    render();
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body;
    placed = {};
    switchOn = false;
    solved = false;
    body.innerHTML = scene() +
      '<div class="playlab-note" id="pl-note">' + t('note') + '</div>' +
      '<div class="playlab-tray">' +
        '<button class="playlab-part" data-part="battery">🔋 ' + t('battery') + '</button>' +
        '<button class="playlab-part" data-part="wire">➰ ' + t('wire') + '</button>' +
        '<button class="playlab-part" data-part="switch">⏻ ' + t('switch') + '</button>' +
        '<button class="playlab-part" data-part="bulb">💡 ' + t('bulb') + '</button>' +
      '</div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    tray = body.querySelector('.playlab-tray');
    note = body.querySelector('#pl-note');
    body.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => place(b.dataset.part)));
    body.querySelector('#pl-switch').addEventListener('click', () => {
      if (!placed.switch) { api.sound('deny'); return; }
      switchOn = !switchOn;
      api.sound('blip');
      render();
    });
    body.querySelector('#pl-reset').addEventListener('click', () => { open(); });
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
