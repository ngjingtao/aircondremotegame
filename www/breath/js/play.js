/* breath/js/play.js — gas exchange */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Gas exchange', sub:'Move oxygen into the blood and carbon dioxide out, while keeping activity steady.', done:'Oxygen in, carbon dioxide out — gas exchange complete!', activity:'Activity', o2:'O₂ in blood', co2:'CO₂ out', addO2:'+ O₂', addCO2:'+ CO₂', reset:'Reset', note:'Bring 3 O₂ in and send 3 CO₂ out.', need:'Move more oxygen and carbon dioxide.' })[k],
    ({ title:'气体交换', sub:'把氧气送进血液、把二氧化碳排出去，同时让活动强度保持平稳。', done:'氧气进、二氧化碳出——气体交换完成！', activity:'活动强度', o2:'血液中的 O₂', co2:'排出的 CO₂', addO2:'+ O₂', addCO2:'+ CO₂', reset:'重置', note:'送进 3 个 O₂，排出 3 个 CO₂。', need:'继续交换氧气和二氧化碳。' })[k]
  );
  let api, body, act, o2 = 0, co2 = 0, o2El, co2El, note, solved = false;

  function render() {
    if (o2El) o2El.textContent = String(o2);
    if (co2El) co2El.textContent = String(co2);
    const safe = +act.value >= 30 && +act.value <= 70;
    if (note) {
      note.className = 'playlab-note' + (o2 >= 3 && co2 >= 3 && safe ? ' ok' : '');
      note.textContent = o2 >= 3 && co2 >= 3 && safe ? t('done') : t('need');
    }
    if (o2 >= 3 && co2 >= 3 && safe && !solved) { solved = true; api.finish(t('done'), 'breath'); }
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body; o2 = 0; co2 = 0; solved = false;
    body.innerHTML =
      '<div class="playlab-scene"><svg viewBox="0 0 340 260" aria-hidden="true">' +
        '<rect width="340" height="260" fill="#101820"/>' +
        '<circle cx="90" cy="130" r="48" fill="#8fd0ff" opacity=".22" stroke="#8fd0ff" stroke-width="1.5"/>' +
        '<path d="M42 130 q48 -30 96 0 q-48 30 -96 0 Z" fill="#e85d5d" opacity=".35"/>' +
        '<path d="M160 100 H300" stroke="#e85d5d" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M160 160 H300" stroke="#5fb6ef" stroke-width="10" stroke-linecap="round"/>' +
        '<text x="90" y="80" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">ALVEOLUS</text>' +
        '<text x="230" y="88" text-anchor="middle" font-size="9" fill="#9fb3c6" font-family="system-ui">BLOOD</text>' +
        '<text x="90" y="134" text-anchor="middle" font-size="16" font-family="system-ui">🫁</text>' +
      '</svg></div>' +
      '<div class="playlab-row">' + t('activity') + '<b id="pl-act"></b></div>' +
      '<input class="playlab-range" id="pl-activity" type="range" min="0" max="100" step="5" value="20" />' +
      '<div class="playlab-row">' + t('o2') + '<b id="pl-o2">0</b></div>' +
      '<div class="playlab-row">' + t('co2') + '<b id="pl-co2">0</b></div>' +
      '<div class="playlab-actions"><button class="playlab-btn" id="pl-add-o2">' + t('addO2') + '</button>' +
        '<button class="playlab-btn" id="pl-add-co2">' + t('addCO2') + '</button>' +
        '<button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>' +
      '<div class="playlab-note" id="pl-note"></div>';
    act = body.querySelector('#pl-activity');
    o2El = body.querySelector('#pl-o2');
    co2El = body.querySelector('#pl-co2');
    note = body.querySelector('#pl-note');
    const ao = body.querySelector('#pl-act');
    function sync() { ao.textContent = act.value; render(); }
    act.addEventListener('input', sync);
    body.querySelector('#pl-add-o2').addEventListener('click', () => { if (o2 < 3) { o2++; api.sound('blip'); } render(); });
    body.querySelector('#pl-add-co2').addEventListener('click', () => { if (co2 < 3) { co2++; api.sound('blip'); } render(); });
    body.querySelector('#pl-reset').addEventListener('click', open);
    sync();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
