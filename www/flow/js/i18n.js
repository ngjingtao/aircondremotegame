/* flow/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Blood Flow & Breathing',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Why does it flow?',
      status: 'Blood, lungs and oxygen',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You connected blood flow and breathing.',

      s1t: 'Why blood flows',
      s1f: 'Blood moves to carry oxygen and nutrients to every part of the body, and to take away carbon dioxide and other waste. Kidneys clean waste into urine, skin releases some waste, and lungs refill oxygen and remove carbon dioxide. Then the clean blood returns to the heart.',
      s2t: 'Arteries, veins and capillaries',
      s2f: 'Arteries carry oxygen-rich blood away from the heart; it is bright red. Veins carry oxygen-poor blood back; it is dark red. Between them, capillaries form a very fine network throughout the body where oxygen and food pass into cells and waste passes out.',
      s3t: 'Why we breathe',
      s3f: 'The body needs oxygen but cannot make it. We get it only from air by breathing. Inhaled air is rich in oxygen; exhaled air is rich in carbon dioxide. Without enough oxygen, organs are damaged; severe lack of oxygen can be fatal.',
      s4t: 'The airway',
      s4f: 'Air enters through the nose or mouth and passes the epiglottis into the trachea (windpipe). The trachea divides into bronchi, which branch inside each lung like a tree. The left and right lungs sit on either side of the heart.',
      s5t: 'The diaphragm',
      s5f: 'The diaphragm is a dome-shaped muscle between the chest and abdomen. When it contracts and flattens, the chest expands and air is drawn in — inhale. When it relaxes and domes up, air is pushed out — exhale.',
      s6t: 'Alveoli and gas exchange',
      s6f: 'At the ends of the bronchi are millions of alveoli, each wrapped in capillaries. Oxygen moves from the air into the blood; carbon dioxide moves from the blood into the air. At rest only about 5% of alveoli are needed; exercise uses more, and regular exercise increases lung capacity.',

      wTransport: 'transport', wTransportD: 'Moving useful substances from one place to another in the body.',
      wWaste: 'waste', wWasteD: 'Unwanted substances made by the body, such as carbon dioxide and urea.',
      wArtery: 'artery', wArteryD: 'A blood vessel that carries oxygen-rich blood away from the heart.',
      wVein: 'vein', wVeinD: 'A blood vessel that carries oxygen-poor blood back towards the heart.',
      wOxygen: 'oxygen', wOxygenD: 'The gas from air that cells need to release energy from food.',
      wCarbonDioxide: 'carbon dioxide', wCarbonDioxideD: 'The waste gas made by cells, carried by blood to the lungs and exhaled.',
      wTrachea: 'trachea', wTracheaD: 'The windpipe; the tube that carries air from the throat to the bronchi.',
      wBronchi: 'bronchi', wBronchiD: 'The two main branches of the trachea that lead into the lungs.',
      wDiaphragm: 'diaphragm', wDiaphragmD: 'The dome-shaped muscle below the lungs that drives breathing.',
      wInhale: 'inhale', wInhaleD: 'To breathe air into the lungs.',
      wAlveoli: 'alveoli', wAlveoliD: 'Tiny air sacs at the ends of the airways where oxygen and carbon dioxide are exchanged.',
      wCapacity: 'lung capacity', wCapacityD: 'How much air the lungs can hold; regular exercise can increase it.',

      helpTitle: 'Blood flow and breathing',
      helpSub: 'Transport, lungs, diaphragm and alveoli',
      helpBody: `
        <h3>Blood is transport</h3>
        <p>Blood carries oxygen and nutrients to cells and takes carbon dioxide and other waste away. Kidneys, skin and lungs remove waste; the cleaned blood returns to the heart.</p>
        <h3>Vessels</h3>
        <ul>
          <li><code>Artery</code> — oxygen-rich, bright red, away from the heart.</li>
          <li><code>Vein</code> — oxygen-poor, dark red, back to the heart.</li>
          <li><code>Capillary</code> — the finest network, where exchange happens.</li>
        </ul>
        <h3>Breathing</h3>
        <p>Air travels: nose/mouth → trachea → bronchi → lungs → alveoli. The diaphragm contracts and flattens to inhale; it relaxes and domes up to exhale. In the alveoli, oxygen enters the blood and carbon dioxide leaves it.</p>`
    },
    zh: {
      title: '血液流动与呼吸',
      menu: '菜单',
      hudStep: '步骤',
      lead: '为什么会流动？',
      status: '血液、肺和氧气',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你把血液流动和呼吸连起来了。',

      s1t: '血液为什么流动',
      s1f: '血液流动，把氧气和营养送到身体各处，并带走二氧化碳和其他废物。肾把废物变成尿液，皮肤排出一些废物，肺补充氧气、排出二氧化碳。变干净的血液再流回心脏。',
      s2t: '动脉、静脉和毛细血管',
      s2f: '动脉把富含氧气的血从心脏运出去，颜色鲜红。静脉把缺氧的血运回心脏，颜色暗红。在两者之间，毛细血管在全身织成很细的网，氧气和营养从这里进入细胞，废物从这里出来。',
      s3t: '人为什么要呼吸',
      s3f: '身体需要氧气，却不能自己制造氧气，只能通过呼吸从空气里获得。吸入的空气富含氧气，呼出的气体富含二氧化碳。缺氧会让器官受损，严重缺氧会危及生命。',
      s4t: '呼吸道',
      s4f: '空气从鼻子或嘴进入，经过会厌进入气管。气管分成左右两条支气管，在肺里像树枝一样不断分支。左右两片肺分别位于心脏两侧。',
      s5t: '膈肌',
      s5f: '膈肌是胸腔和腹腔之间一块圆顶形的肌肉。它收缩、变平时，胸腔扩大，空气被吸进来——吸气。它放松、重新拱起时，空气被推出去——呼气。',
      s6t: '肺泡和气体交换',
      s6f: '支气管末端有无数肺泡，每个肺泡外面都缠着毛细血管。氧气从空气进入血液，二氧化碳从血液进入空气。安静时只需要大约 5% 的肺泡；运动时需要更多，经常运动能增加肺活量。',

      wTransport: '运输', wTransportD: '把有用的物质从身体一处送到另一处。',
      wWaste: '废物', wWasteD: '身体产生的无用物质，例如二氧化碳和尿素。',
      wArtery: '动脉', wArteryD: '把富含氧气的血从心脏运走的血管。',
      wVein: '静脉', wVeinD: '把缺氧的血运回心脏的血管。',
      wOxygen: '氧气', wOxygenD: '空气里让细胞释放食物能量的气体。',
      wCarbonDioxide: '二氧化碳', wCarbonDioxideD: '细胞产生的废气，由血液送到肺再呼出。',
      wTrachea: '气管', wTracheaD: '把空气从喉咙送到支气管的管道。',
      wBronchi: '支气管', wBronchiD: '气管分出的两条主支，通向左右肺。',
      wDiaphragm: '膈肌', wDiaphragmD: '肺下方圆顶形的肌肉，负责呼吸。',
      wInhale: '吸气', wInhaleD: '把空气吸进肺里。',
      wAlveoli: '肺泡', wAlveoliD: '气道末端的小气囊，氧气和二氧化碳在这里交换。',
      wCapacity: '肺活量', wCapacityD: '肺能容纳多少空气；经常运动可以增加肺活量。',

      helpTitle: '血液流动与呼吸',
      helpSub: '运输、肺、膈肌和肺泡',
      helpBody: `
        <h3>血液是运输工具</h3>
        <p>血液把氧气和营养送到细胞，并带走二氧化碳和其他废物。肾、皮肤和肺负责排出废物；干净的血液回到心脏。</p>
        <h3>血管</h3>
        <ul>
          <li><code>动脉</code>——富含氧气、鲜红，离开心脏。</li>
          <li><code>静脉</code>——缺氧、暗红，回到心脏。</li>
          <li><code>毛细血管</code>——最细的网，物质在这里交换。</li>
        </ul>
        <h3>呼吸</h3>
        <p>空气路线：鼻/口 → 气管 → 支气管 → 肺 → 肺泡。膈肌收缩变平帮助吸气，放松拱起帮助呼气。肺泡里氧气进入血液，二氧化碳离开血液。</p>`
    }
  };

  let lang = ARG.store.get('arg.lang');
  if (!lang || !DICT[lang]) lang = 'zh';
  if (ARG.config && ARG.config.lockLang) lang = ARG.config.lockLang;

  const t = k => (DICT[lang] && DICT[lang][k] !== undefined) ? DICT[lang][k] : k;

  function apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = DICT[lang][el.dataset.i18n];
      if (v !== undefined) el.textContent = v;
    });
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    const ht = document.getElementById('help-title');
    if (ht) ht.textContent = t('helpTitle');
    const hs = document.getElementById('help-sub');
    if (hs) hs.textContent = t('helpSub');
    const hb = document.getElementById('help-body');
    if (hb) hb.innerHTML = DICT[lang].helpBody;
    const bl = document.getElementById('btn-lang');
    if (bl) {
      bl.textContent = lang === 'en' ? '中文' : 'EN';
      if (ARG.config && ARG.config.lockLang) bl.hidden = true;
    }
  }

  function setLang(l) {
    if (ARG.config && ARG.config.lockLang) l = ARG.config.lockLang;
    if (!DICT[l]) l = 'en';
    lang = l;
    ARG.store.set('arg.lang', l);
    apply();
  }

  return {
    t, apply, setLang,
    toggle: () => setLang(lang === 'en' ? 'zh' : 'en'),
    get lang() { return lang; }
  };
})();
