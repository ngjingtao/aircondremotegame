/* testpanel/js/play.js — mystery-fault diagnosis */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Fault diagnosis', sub:'Read the symptom, then choose the test that finds the fault.', done:'All four faults diagnosed!', reset:'Reset', plug:'No power at all — which test?', bulb:'Lamp does not light — which test?', standby:'Meter still reads power when off — which test?', short:'RCD trips — which test?', right:'Correct diagnosis!', wrong:'That test does not fit the symptom.' })[k],
    ({ title:'故障诊断', sub:'看症状，选择能找到故障的测试。', done:'四个故障都诊断出来了！', reset:'重置', plug:'完全没电——测什么？', bulb:'灯不亮——测什么？', standby:'关掉后电表还有读数——测什么？', short:'漏电保护跳闸——测什么？', right:'诊断正确！', wrong:'这个测试不适合这个症状。' })[k]
  );
  const CASES = [
    { id:'plug', test:'plugtest' },
    { id:'bulb', test:'bulbtest' },
    { id:'standby', test:'standbytest' },
    { id:'short', test:'rcdtest' }
  ];
  const TESTS = [
    { id:'plugtest', label:L('Check the plug','检查插头') },
    { id:'bulbtest', label:L('Swap the bulb','换灯泡') },
    { id:'standbytest', label:L('Test standby load','测待机负载') },
    { id:'rcdtest', label:L('Press the RCD test','按漏电保护测试') }
  ];
  let api, body, i = 0, note, solved = false;

  function render() {
    if (note) {
      note.className = 'playlab-note';
      note.textContent = i >= CASES.length ? t('done') : t(CASES[i].id);
    }
    body.querySelectorAll('[data-test]').forEach(b => { b.disabled = i >= CASES.length; });
    if (i >= CASES.length && !solved) { solved = true; api.finish(t('done'), 'testpanel'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; i = 0; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 240" aria-hidden="true">' +
        '<rect width="340" height="240" fill="#101820"/>' +
        '<rect x="30" y="50" width="130" height="150" rx="8" fill="#18242f" stroke="#5f7188" stroke-width="2"/>' +
        '<rect x="50" y="70" width="90" height="60" rx="5" fill="#0d141d"/>' +
        '<text x="95" y="106" text-anchor="middle" font-size="20" fill="#8ef0b4" font-family="ui-monospace,monospace">0.0</text>' +
        '<text x="95" y="150" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">METER</text>' +
        '<circle cx="230" cy="120" r="30" fill="#27323f" stroke="#8fa0b4" stroke-width="2"/>' +
        '<circle cx="230" cy="120" r="12" fill="#ffd166" opacity=".6"/>' +
        '<rect x="190" y="170" width="80" height="22" rx="4" fill="#3a4654"/>' +
      '</svg></div>' +
      '<div class="playlab-tray">' + TESTS.map(tst => '<button class="playlab-part" data-test="' + tst.id + '">' + tst.label + '</button>').join('') + '</div>' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    note = body.querySelector('#pl-note');
    body.querySelectorAll('[data-test]').forEach(b => b.addEventListener('click', () => {
      if (i >= CASES.length) return;
      if (b.dataset.test === CASES[i].test) {
        note.textContent = t('right'); note.className = 'playlab-note ok';
        i++; api.sound('chime'); setTimeout(render, 350);
      } else {
        note.textContent = t('wrong'); note.className = 'playlab-note';
        api.sound('deny');
      }
    }));
    body.querySelector('#pl-reset').addEventListener('click', open);
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
