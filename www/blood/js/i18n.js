/* blood/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Blood Cells',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Inside your blood',
      status: 'Cells, plasma and bone marrow',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You followed blood from plasma to bone marrow.',

      s1t: 'What is blood?',
      s1f: 'Blood is a liquid tissue. About 55% is plasma, a pale yellow liquid; the rest is red blood cells, white blood cells and platelets. An adult has about 4–6 litres.',
      s2t: 'Red blood cells',
      s2f: 'Red cells are biconcave discs — flat with a dent — so they have more surface to carry oxygen. Haemoglobin inside them grabs oxygen in the lungs and releases it to the body. Mammal red cells lose their nucleus when mature and last about 120 days.',
      s3t: 'White blood cells',
      s3f: 'White cells defend the body. Neutrophils and macrophages engulf germs; lymphocytes make antibodies. There are far fewer white cells than red ones, but their number rises during infection.',
      s4t: 'Platelets',
      s4f: 'Platelets are small cell fragments. When a blood vessel is cut, they stick to the wound, change shape and release signals; fibrin threads form a net and a clot plugs the leak.',
      s5t: 'Plasma',
      s5f: 'Plasma is about 90% water. It carries nutrients from food, hormones, waste such as urea, carbon dioxide, and proteins that help clotting and immunity. Cells travel inside it.',
      s6t: 'Bone marrow',
      s6f: 'Most blood cells are made in the soft bone marrow inside bones. Stem cells divide into red cells, white cells and platelets. Iron, vitamin B12 and folate are needed; too few red cells causes anaemia. Healthy food, sleep and blood donation help.',

      wBlood: 'blood', wBloodD: 'The liquid tissue that carries oxygen, food and waste around the body.',
      wPlasma: 'plasma', wPlasmaD: 'The pale liquid part of blood; about 55% of blood and mostly water.',
      wRed: 'red blood cell', wRedD: 'A biconcave disc that carries oxygen using haemoglobin.',
      wHaemoglobin: 'haemoglobin', wHaemoglobinD: 'The iron-containing protein inside red cells that binds oxygen.',
      wWhite: 'white blood cell', wWhiteD: 'A cell of the immune system that fights germs.',
      wImmune: 'immune system', wImmuneD: 'The body’s defence network against bacteria, viruses and other invaders.',
      wPlatelet: 'platelet', wPlateletD: 'A small cell fragment that helps blood clot.',
      wClot: 'clot', wClotD: 'A plug of platelets and fibrin that stops bleeding from a wound.',
      wNutrient: 'nutrient', wNutrientD: 'A useful substance from food, carried by plasma to the cells.',
      wMarrow: 'bone marrow', wMarrowD: 'The soft tissue inside bones where most blood cells are made.',
      wAnaemia: 'anaemia', wAnaemiaD: 'A condition with too few red cells or too little haemoglobin.',

      helpTitle: 'Blood cells at a glance',
      helpSub: 'Red, white and platelets in plasma',
      helpBody: `
        <h3>The three cell types</h3>
        <ul>
          <li><code>Red cells</code> — biconcave discs with haemoglobin; carry oxygen; about 5 million per µL.</li>
          <li><code>White cells</code> — immune defence; engulf germs or make antibodies; about 7,000–11,000 per µL.</li>
          <li><code>Platelets</code> — cell fragments; stick to wounds and build a clot; about 150,000–400,000 per µL.</li>
        </ul>
        <h3>Plasma and marrow</h3>
        <p>Plasma is mostly water and carries nutrients, hormones and waste. Most blood cells are made in bone marrow from stem cells. Iron and vitamins B12 and folate are needed.</p>`
    },
    zh: {
      title: '血细胞',
      menu: '菜单',
      hudStep: '步骤',
      lead: '血液里面',
      status: '细胞、血浆和骨髓',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你跟着血液从血浆走到了骨髓。',

      s1t: '血液是什么？',
      s1f: '血液是一种液体组织。大约 55% 是血浆，一种淡黄色的液体；其余是红细胞、白细胞和血小板。成年人体内大约有 4–6 升血。',
      s2t: '红细胞',
      s2f: '红细胞是中间凹陷的圆盘，这样表面积更大，能运送更多氧气。里面的血红蛋白在肺里抓住氧气，再释放给身体。哺乳动物成熟的红细胞没有细胞核，大约能活 120 天。',
      s3t: '白细胞',
      s3f: '白细胞保护身体。中性粒细胞和巨噬细胞会吞掉病菌；淋巴细胞制造抗体。白细胞比红细胞少得多，但感染时数量会上升。',
      s4t: '血小板',
      s4f: '血小板是很小的细胞碎片。血管破了，它们会粘在伤口上、改变形状并发出信号；纤维蛋白形成网，把血凝块堵住破口。',
      s5t: '血浆',
      s5f: '血浆大约 90% 是水。它运送食物里的营养、激素、尿素等废物、二氧化碳，以及帮助凝血和免疫的蛋白质。细胞就在血浆里旅行。',
      s6t: '骨髓',
      s6f: '大多数血细胞在骨头里柔软的骨髓中制造。干细胞会变成红细胞、白细胞和血小板。需要铁、维生素 B12 和叶酸；红细胞太少会贫血。健康饮食、睡眠和献血都有帮助。',

      wBlood: '血液', wBloodD: '在身体里运送氧气、食物和废物的液体组织。',
      wPlasma: '血浆', wPlasmaD: '血液里的淡色液体部分；约占 55%，大部分是水。',
      wRed: '红细胞', wRedD: '中间凹陷的圆盘，用血红蛋白运送氧气。',
      wHaemoglobin: '血红蛋白', wHaemoglobinD: '红细胞里含铁的蛋白质，能结合氧气。',
      wWhite: '白细胞', wWhiteD: '免疫系统的细胞，负责对抗病菌。',
      wImmune: '免疫系统', wImmuneD: '身体对抗细菌、病毒等入侵者的防御系统。',
      wPlatelet: '血小板', wPlateletD: '帮助血液凝固的微小细胞碎片。',
      wClot: '血凝块', wClotD: '血小板和纤维蛋白形成的塞子，止住伤口出血。',
      wNutrient: '营养', wNutrientD: '食物里有用的物质，由血浆送给细胞。',
      wMarrow: '骨髓', wMarrowD: '骨头里柔软的组织，大多数血细胞在这里制造。',
      wAnaemia: '贫血', wAnaemiaD: '红细胞太少或血红蛋白不足的状况。',

      helpTitle: '血细胞一览',
      helpSub: '血浆里的红细胞、白细胞和血小板',
      helpBody: `
        <h3>三种细胞</h3>
        <ul>
          <li><code>红细胞</code>——含血红蛋白的凹盘；运送氧气；约每微升 500 万个。</li>
          <li><code>白细胞</code>——免疫防御；吞病菌或制造抗体；约每微升 7,000–11,000 个。</li>
          <li><code>血小板</code>——细胞碎片；粘住伤口、形成血凝块；约每微升 15–40 万个。</li>
        </ul>
        <h3>血浆和骨髓</h3>
        <p>血浆大部分是水，运送营养、激素和废物。大多数血细胞在骨髓里由干细胞制造；需要铁、维生素 B12 和叶酸。</p>`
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
