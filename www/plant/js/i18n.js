/* plant/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'How Plants Make Oxygen',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'The oxygen factory',
      status: 'Sunlight, water and carbon dioxide',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You followed sunlight through a leaf to the oxygen we breathe.',

      s1t: 'Plants make oxygen',
      s1f: 'Green plants make their own food by photosynthesis. Using sunlight, they turn carbon dioxide and water into glucose and release oxygen. The oxygen we breathe comes mostly from plants and algae.',
      s2t: 'Leaves and chlorophyll',
      s2f: 'Leaves are shaped to catch light. Inside are chloroplasts full of chlorophyll, the green pigment that absorbs red and blue light and reflects green. That is why leaves look green.',
      s3t: 'Two inputs',
      s3f: 'Carbon dioxide enters the leaf through tiny pores called stomata. Water is pulled up from the roots through xylem tubes in the stem and reaches the leaf veins.',
      s4t: 'Splitting water',
      s4f: 'In the light reactions, sunlight energy splits water molecules inside the chloroplast. Oxygen is released as a gas, and the energy is stored for the next step. The oxygen comes from water, not from carbon dioxide.',
      s5t: 'Making glucose',
      s5f: 'The Calvin cycle uses that stored energy to join carbon dioxide into glucose. The overall equation is 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂. The sugar is food for the plant; oxygen leaves through the stomata.',
      s6t: 'Day, night and the ocean',
      s6f: 'Plants also respire all day and night, using some oxygen and releasing carbon dioxide, but in daylight photosynthesis makes more oxygen than respiration uses. Ocean phytoplankton make roughly half of Earth’s oxygen. Protect forests, rivers and oceans.',
      wPhotosynthesis: 'photosynthesis', wPhotosynthesisD: 'The process where plants use light to make glucose from carbon dioxide and water, releasing oxygen.',
      wOxygen: 'oxygen', wOxygenD: 'The gas released by photosynthesis and needed by animals and plants for respiration.',
      wChlorophyll: 'chlorophyll', wChlorophyllD: 'The green pigment in chloroplasts that absorbs light energy.',
      wChloroplast: 'chloroplast', wChloroplastD: 'The green structure inside a plant cell where photosynthesis happens.',
      wStomata: 'stomata', wStomataD: 'Tiny pores on a leaf, mostly underneath, that let carbon dioxide in and oxygen and water vapour out.',
      wXylem: 'xylem', wXylemD: 'The plant tissue that carries water upward from the roots to the leaves.',
      wWater: 'water', wWaterD: 'H₂O; taken in by roots and split during photosynthesis.',
      wLight: 'light', wLightD: 'The sunlight energy that drives photosynthesis.',
      wGlucose: 'glucose', wGlucoseD: 'A simple sugar made by photosynthesis; food and stored energy for the plant.',
      wCalvin: 'Calvin cycle', wCalvinD: 'The set of reactions that uses energy to turn carbon dioxide into glucose.',
      wRespiration: 'respiration', wRespirationD: 'Releasing energy from food in cells; it uses oxygen and makes carbon dioxide, day and night.',
      wPhytoplankton: 'phytoplankton', wPhytoplanktonD: 'Tiny plant-like organisms in the ocean that photosynthesise and produce much of Earth’s oxygen.',

      helpTitle: 'How plants make oxygen',
      helpSub: 'Photosynthesis in six steps',
      helpBody: `
        <h3>The equation</h3>
        <p><code>6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂</code></p>
        <h3>Step by step</h3>
        <ul>
          <li><code>Leaf</code> — chlorophyll in chloroplasts absorbs light.</li>
          <li><code>Inputs</code> — CO₂ through stomata; water up xylem.</li>
          <li><code>Light reactions</code> — water is split; oxygen is released.</li>
          <li><code>Calvin cycle</code> — CO₂ becomes glucose.</li>
          <li><code>Day and night</code> — plants respire too; net oxygen is positive in daylight.</li>
          <li><code>Ocean</code> — phytoplankton make about half of Earth’s oxygen.</li>
        </ul>`
    },
    zh: {
      title: '植物怎样制造氧气',
      menu: '菜单',
      hudStep: '步骤',
      lead: '氧气工厂',
      status: '阳光、水和二氧化碳',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你跟着阳光穿过叶子，走到了我们呼吸的氧气。',

      s1t: '植物制造氧气',
      s1f: '绿色植物通过光合作用制造自己的食物。它们利用阳光，把二氧化碳和水变成葡萄糖，并释放氧气。我们呼吸的氧气大多来自植物和藻类。',
      s2t: '叶子与叶绿素',
      s2f: '叶子的形状适合接收阳光。里面有叶绿体，装满叶绿素——一种吸收红光和蓝光、反射绿光的绿色色素。所以叶子看起来是绿色的。',
      s3t: '两种输入',
      s3f: '二氧化碳通过叶子上叫做气孔的小孔进入。水从根部被吸上来，经过茎里的木质部，到达叶脉。',
      s4t: '分解水',
      s4f: '在光反应中，阳光的能量在叶绿体里把水分子分解。氧气作为气体被释放，能量则留给下一步使用。氧气来自水，不是来自二氧化碳。',
      s5t: '制造葡萄糖',
      s5f: '卡尔文循环用储存的能量把二氧化碳合成葡萄糖。总反应式是 6CO₂ + 6H₂O + 光 → C₆H₁₂O₆ + 6O₂。糖是植物的食物；氧气从气孔出去。',
      s6t: '白天、夜晚和海洋',
      s6f: '植物白天黑夜都在呼吸，用掉一些氧气、放出二氧化碳；但白天光合作用制造的氧气比呼吸用掉的多。海洋浮游植物制造了地球大约一半的氧气。保护森林、河流和海洋。',
      wPhotosynthesis: '光合作用', wPhotosynthesisD: '植物利用光，把二氧化碳和水变成葡萄糖并释放氧气的过程。',
      wOxygen: '氧气', wOxygenD: '光合作用释放、动物和植物呼吸需要的气体。',
      wChlorophyll: '叶绿素', wChlorophyllD: '叶绿体里吸收光能的绿色色素。',
      wChloroplast: '叶绿体', wChloroplastD: '植物细胞里进行光合作用的绿色结构。',
      wStomata: '气孔', wStomataD: '叶子上（大多在下表面）的小孔，让二氧化碳进入，氧气和水蒸气出去。',
      wXylem: '木质部', wXylemD: '把水从根向上运到叶子的植物组织。',
      wWater: '水', wWaterD: 'H₂O；由根吸收，在光合作用中被分解。',
      wLight: '光', wLightD: '驱动光合作用的阳光能量。',
      wGlucose: '葡萄糖', wGlucoseD: '光合作用制造的一种简单糖，是植物的食物和储存能量。',
      wCalvin: '卡尔文循环', wCalvinD: '利用能量把二氧化碳变成葡萄糖的一系列反应。',
      wRespiration: '呼吸作用', wRespirationD: '细胞从食物释放能量；需要氧气并产生二氧化碳，白天黑夜都进行。',
      wPhytoplankton: '浮游植物', wPhytoplanktonD: '海洋里微小的植物状生物，进行光合作用，制造地球大量氧气。',

      helpTitle: '植物怎样制造氧气',
      helpSub: '六步看懂光合作用',
      helpBody: `
        <h3>反应式</h3>
        <p><code>6CO₂ + 6H₂O + 光 → C₆H₁₂O₆ + 6O₂</code></p>
        <h3>一步一步</h3>
        <ul>
          <li><code>叶子</code>——叶绿体里的叶绿素吸收光。</li>
          <li><code>输入</code>——二氧化碳经气孔；水经木质部向上。</li>
          <li><code>光反应</code>——水被分解；氧气被释放。</li>
          <li><code>卡尔文循环</code>——二氧化碳变成葡萄糖。</li>
          <li><code>白天和夜晚</code>——植物也呼吸；白天净产生氧气。</li>
          <li><code>海洋</code>——浮游植物制造地球约一半氧气。</li>
        </ul>`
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
