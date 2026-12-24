/* quake/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Earthquakes',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'When the ground shakes',
      status: 'Plates, faults and seismic waves',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You followed stress in the crust to the waves and safe actions.',

      s1t: 'What is an earthquake?',
      s1f: 'Earth’s outer shell is broken into huge tectonic plates. Where plates meet, cracks called faults cut the rock. An earthquake is a sudden slip on a fault: rock that was stuck suddenly moves, releasing stored energy as shaking.',
      s2t: 'Stress builds up',
      s2f: 'Slow motion in the mantle pushes the plates. At a locked fault the rock bends and stores elastic energy for years — stress builds. When the stress passes friction’s grip, the fault ruptures and the rock snaps back. This is the elastic rebound idea.',
      s3t: 'Focus and epicenter',
      s3f: 'The focus (hypocenter) is the point underground where the rupture begins. The epicenter is the point on the surface directly above it. Shaking spreads out from the focus in all directions. Shallow earthquakes usually shake the surface more strongly.',
      s4t: 'Seismic waves',
      s4f: 'Body waves travel through Earth: P waves are fastest and push-pull the rock; S waves are slower and shake it side to side, and cannot pass through liquid. Surface waves travel along the crust, are slowest, and often cause the most damage. A seismograph records all of them.',
      s5t: 'Magnitude and effects',
      s5f: 'Magnitude measures the energy released; the scale is logarithmic, so each whole step is about 32 times more energy. Intensity describes how strongly a place shakes and the damage done. Strong quakes can cause landslides, liquefaction, fires and tsunamis, and aftershocks follow.',
      s6t: 'Stay safe',
      s6f: 'If you are indoors: drop to your hands and knees, take cover under a strong table, and hold on; stay away from windows. Outdoors, move away from buildings and wires. Near the coast, a strong or long quake means move to high ground for a tsunami. Earthquakes cannot be predicted yet, so prepare a kit and know the plan.',

      wPlate: 'plate', wPlateD: 'A huge piece of Earth’s crust and upper mantle that moves slowly over the mantle.',
      wFault: 'fault', wFaultD: 'A crack in rock where the two sides can slide past each other.',
      wStress: 'stress', wStressD: 'Force per area inside the rock; stress bends the rock and stores energy.',
      wRupture: 'rupture', wRuptureD: 'The sudden breaking and slipping of a fault that starts an earthquake.',
      wFocus: 'focus', wFocusD: 'The underground point where an earthquake rupture begins; also called the hypocenter.',
      wEpicenter: 'epicenter', wEpicenterD: 'The point on Earth’s surface directly above the focus.',
      wPWave: 'P wave', wPWaveD: 'The fastest seismic body wave; it pushes and pulls rock in the direction it travels.',
      wSWave: 'S wave', wSWaveD: 'A slower body wave that shakes rock side to side; it cannot travel through liquid.',
      wMagnitude: 'magnitude', wMagnitudeD: 'A measure of the energy released by an earthquake; the scale is logarithmic.',
      wSeismograph: 'seismograph', wSeismographD: 'An instrument that records ground shaking as a trace.',
      wAftershock: 'aftershock', wAftershockD: 'A smaller earthquake that follows the main shock as the fault adjusts.',
      wDropCover: 'drop, cover, hold', wDropCoverD: 'The safe action indoors: drop down, take cover under strong furniture and hold on.',

      helpTitle: 'How earthquakes work',
      helpSub: 'Plates, faults, waves and safety',
      helpBody: `
        <h3>The cause</h3>
        <p>Plate motion bends and stresses rock at a locked fault. When friction fails, the rock snaps back — an earthquake.</p>
        <h3>The path</h3>
        <ul>
          <li><code>Focus</code> — underground rupture point.</li>
          <li><code>Epicenter</code> — surface point above it.</li>
          <li><code>P wave</code> — fastest, push-pull.</li>
          <li><code>S wave</code> — slower, side-to-side, blocked by liquid.</li>
          <li><code>Surface waves</code> — slowest, often most damaging.</li>
        </ul>
        <h3>Safety</h3>
        <p>Drop, cover and hold on indoors; move away from buildings outdoors; after a strong coastal quake go to high ground. Aftershocks can follow.</p>`
    },
    zh: {
      title: '地震',
      menu: '菜单',
      hudStep: '步骤',
      lead: '大地为什么会摇晃',
      status: '板块、断层和地震波',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你跟着地壳里的应力走到了地震波和安全行动。',

      s1t: '什么是地震？',
      s1f: '地球的外壳破成许多巨大的板块。板块相接的地方有裂缝，叫做断层。地震就是断层突然滑动：原本卡住的岩石突然移动，把储存的能量释放成震动。',
      s2t: '应力不断积累',
      s2f: '地幔里的缓慢运动推着板块。在卡住的断层上，岩石会弯曲并储存弹性能量很多年——应力不断积累。当应力超过摩擦的阻挡，断层就破裂，岩石弹回原形。这叫弹性回跳。',
      s3t: '震源和震中',
      s3f: '震源（focus）是地下开始破裂的点。震中（epicenter）是震源正上方的地面点。震动从震源向四面八方传播。浅源地震通常让地面摇得更厉害。',
      s4t: '地震波',
      s4f: '体波穿过地球：P 波最快，推拉着岩石前进；S 波较慢，左右摇晃，不能通过液体。面波沿地壳传播，最慢，往往造成最大破坏。地震仪会把它们全部记录下来。',
      s5t: '震级和影响',
      s5f: '震级衡量释放的能量；标度是对数的，所以每差一级，能量约差 32 倍。烈度描述某个地方摇得多厉害、破坏多大。强震会造成滑坡、土壤液化、火灾和海啸，随后还有余震。',
      s6t: '保持安全',
      s6f: '如果在室内：趴下，用双手和膝盖支撑，躲到结实桌子下并抓牢；远离窗户。在室外：远离建筑物和电线。在海边，如果地震很强或持续很久，要立刻往高处走，防海啸。地震目前还不能预测，所以要准备应急包并知道逃生计划。',

      wPlate: '板块', wPlateD: '地壳和上地幔的一大块，在地幔上缓慢移动。',
      wFault: '断层', wFaultD: '岩石中的裂缝，两边可以相对滑动。',
      wStress: '应力', wStressD: '岩石内部单位面积受到的力；会让岩石弯曲并储存能量。',
      wRupture: '破裂', wRuptureD: '断层突然断开滑动，引发地震。',
      wFocus: '震源', wFocusD: '地下开始破裂的点，也叫震源。',
      wEpicenter: '震中', wEpicenterD: '震源正上方的地面点。',
      wPWave: 'P 波', wPWaveD: '最快的体波，沿传播方向推拉岩石。',
      wSWave: 'S 波', wSWaveD: '较慢的体波，左右摇晃岩石，不能通过液体。',
      wMagnitude: '震级', wMagnitudeD: '衡量地震释放能量的标度，是对数的。',
      wSeismograph: '地震仪', wSeismographD: '把地面震动记录成曲线的仪器。',
      wAftershock: '余震', wAftershockD: '主震之后，断层调整时发生的较小地震。',
      wDropCover: '趴下、掩护、抓牢', wDropCoverD: '室内安全行动：趴下，躲到结实家具下，并抓牢。',

      helpTitle: '地震怎样发生',
      helpSub: '板块、断层、地震波与安全',
      helpBody: `
        <h3>原因</h3>
        <p>板块运动让卡住的断层两侧岩石弯曲、积累应力。摩擦力撑不住时，岩石突然弹回——地震。</p>
        <h3>路径</h3>
        <ul>
          <li><code>震源</code>——地下破裂点。</li>
          <li><code>震中</code>——震源正上方的地面点。</li>
          <li><code>P 波</code>——最快，推拉。</li>
          <li><code>S 波</code>——较慢，左右摇，不能过液体。</li>
          <li><code>面波</code>——最慢，往往破坏最大。</li>
        </ul>
        <h3>安全</h3>
        <p>室内趴下、掩护、抓牢；室外远离建筑；海边强震后去高处。余震可能接着来。</p>`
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
