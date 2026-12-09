/* magnet/js/play.js — drag the magnet and collect iron objects */
(function () {
  const L = (en, zh) => (ARG.i18n && ARG.i18n.lang === 'en') ? en : zh;
  const t = k => L(
    ({ title:'Magnet table', sub:'Drag the magnet over the objects. It picks up iron and steel, not wood or plastic.', done:'All the iron objects are collected!', left:'Iron left', pole:'Flip pole', reset:'Reset', note:'Drag the magnet with your finger.', same:'Same poles repel.', opposite:'Opposite poles attract.' })[k],
    ({ title:'磁铁桌', sub:'拖动磁铁经过物体。它能吸起铁和钢，不会吸木头或塑料。', done:'所有铁制品都吸起来了！', left:'剩余铁制品', pole:'翻转磁极', reset:'重置', note:'用手指拖动磁铁。', same:'同极相斥。', opposite:'异极相吸。' })[k]
  );
  const ITEMS = [
    { id:'clip1', x:64, y:104, iron:true, icon:'📎' },
    { id:'nail1', x:92, y:204, iron:true, icon:'🔩' },
    { id:'screw1', x:150, y:78, iron:true, icon:'🔩' },
    { id:'key1', x:228, y:96, iron:true, icon:'🗝️' },
    { id:'pin1', x:262, y:222, iron:true, icon:'📌' },
    { id:'clip2', x:118, y:258, iron:true, icon:'📎' },
    { id:'wood1', x:62, y:166, iron:false, icon:'🪵' },
    { id:'plastic1', x:230, y:252, iron:false, icon:'🧴' },
    { id:'coin1', x:300, y:82, iron:false, icon:'🪙' }
  ];
  let api, body, svg, magnet, note, left, pole = 'N', collected = {}, solved = false, drag = false;

  function render() {
    if (svg) {
      const m = magnet;
      if (m) m.setAttribute('data-pole', pole);
      const n = Object.keys(collected).length;
      if (left) left.textContent = String(6 - n);
      if (note) {
        note.className = 'playlab-note';
        note.textContent = t('note') + ' ' + (pole === 'N' ? t('opposite') : t('same'));
      }
      svg.querySelectorAll('.pl-object').forEach(el => {
        if (collected[el.dataset.id]) el.classList.add('collected');
      });
    }
    if (Object.keys(collected).length >= 6 && !solved) {
      solved = true;
      api.finish(t('done'), 'magnet');
    }
  }

  function check(x, y) {
    ITEMS.forEach(it => {
      if (!it.iron || collected[it.id]) return;
      const dx = it.x - x, dy = it.y - y;
      if (dx * dx + dy * dy < 62 * 62) {
        collected[it.id] = true;
        api.sound('blip');
      }
    });
    render();
  }

  function scene() {
    const objects = ITEMS.map(it =>
      '<g class="pl-object" data-id="' + it.id + '" transform="translate(' + it.x + ' ' + it.y + ')">' +
        '<circle r="15" fill="rgba(255,255,255,.07)" stroke="#5f7188" stroke-width="1"/>' +
        '<text text-anchor="middle" y="6" font-size="16" font-family="system-ui">' + it.icon + '</text>' +
      '</g>'
    ).join('');
    return '<div class="playlab-scene"><svg id="pl-table" viewBox="0 0 340 320" aria-hidden="true">' +
      '<rect width="340" height="320" fill="#111a24"/>' +
      '<path d="M0 260 H340" stroke="#2b3b4d" stroke-width="2"/>' +
      '<text x="286" y="300" text-anchor="middle" font-size="9" fill="#7f93a6" font-family="system-ui">S</text>' +
      '<g id="pl-fixed" transform="translate(300 170)">' +
        '<rect x="-12" y="-30" width="24" height="60" rx="4" fill="#e85d5d"/>' +
        '<rect x="-12" y="0" width="24" height="30" rx="4" fill="#5fb6ef"/>' +
        '<text x="0" y="-16" text-anchor="middle" font-size="9" fill="#fff" font-family="system-ui">S</text>' +
        '<text x="0" y="18" text-anchor="middle" font-size="9" fill="#fff" font-family="system-ui">N</text>' +
      '</g>' +
      objects +
      '<g id="pl-magnet" class="pl-magnet" transform="translate(170 160)">' +
        '<rect x="-24" y="-18" width="48" height="36" rx="5" fill="#e85d5d"/>' +
        '<rect x="-24" y="0" width="48" height="18" rx="5" fill="#5fb6ef"/>' +
        '<text x="0" y="-5" text-anchor="middle" font-size="11" fill="#fff" font-family="system-ui">N</text>' +
        '<text x="0" y="15" text-anchor="middle" font-size="11" fill="#fff" font-family="system-ui">S</text>' +
      '</g>' +
      '</svg></div>';
  }

  function open() {
    api = ARG.playlab.open({ title: t('title'), sub: t('sub') });
    body = api.body;
    collected = {};
    solved = false;
    pole = 'N';
    body.innerHTML = scene() +
      '<div class="playlab-row">' + t('left') + '<b id="pl-left">6</b></div>' +
      '<div class="playlab-note" id="pl-note"></div>' +
      '<div class="playlab-actions"><button class="playlab-btn ghost" id="pl-pole">' + t('pole') + '</button>' +
        '<button class="playlab-btn ghost" id="pl-reset">' + t('reset') + '</button></div>';
    svg = body.querySelector('#pl-table');
    magnet = body.querySelector('#pl-magnet');
    note = body.querySelector('#pl-note');
    left = body.querySelector('#pl-left');
    body.querySelector('#pl-pole').addEventListener('click', () => {
      pole = pole === 'N' ? 'S' : 'N';
      api.sound('blip');
      render();
    });
    body.querySelector('#pl-reset').addEventListener('click', open);

    const move = ev => {
      if (!drag) return;
      ev.preventDefault();
      const p = ARG.playlab.point(svg, ev);
      magnet.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      check(p.x, p.y);
    };
    magnet.addEventListener('pointerdown', ev => {
      drag = true;
      try { magnet.setPointerCapture(ev.pointerId); } catch (e) {}
      ev.preventDefault();
      move(ev);
    });
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', () => { drag = false; });
    svg.addEventListener('pointerleave', () => { drag = false; });
    render();
  }

  ARG.playOpen = open;
  const b = document.getElementById('btn-play');
  if (b) b.addEventListener('click', open);
})();
