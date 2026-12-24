/* temp/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'What is Temperature?',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Hot and cold',
      status: 'From absolute zero to the Sun',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You travelled from absolute zero to the Sun’s surface.',

      s1t: 'What is temperature?',
      s1f: 'Temperature tells how hot or cold something is. It is a measure of the average kinetic energy of its particles: the faster they jiggle, the higher the temperature. A thermometer measures it.',
      s2t: 'Ice: 0 °C',
      s2f: 'Pure water freezes at 0 °C and ice melts at 0 °C. Below 0 °C water stays frozen; we call those temperatures negative. The Celsius scale uses 0 °C and 100 °C as its two fixed points.',
      s3t: 'Room 25 °C, body 37 °C',
      s4t: 'Boiling water: 100 °C',
      s3f: 'A comfortable room is about 25 °C. A healthy human body is about 37 °C. A fever means the body temperature is higher; both are measured with a thermometer.',
      s4f: 'At normal pressure, water boils at 100 °C and turns into steam. Steam can be far hotter than 100 °C when heated further. High on a mountain, the air pressure is lower, so water boils below 100 °C.',
      s5t: 'Very hot: 200 °C to 6000 °C',
      s5f: 'An oven bakes around 200 °C. A fire is about 600 °C, lava can be 1000 °C, and the Sun’s surface is about 6000 °C. The Sun’s core is about 15 million °C; that heat comes from nuclear fusion.',
      s6t: 'Very cold: below zero',
      s6f: 'Dry ice is about −78 °C and liquid nitrogen about −196 °C. Absolute zero is −273.15 °C (0 K) — the coldest possible temperature, where particle motion is as small as it can be. There is no negative Kelvin.',

      wTemperature: 'temperature', wTemperatureD: 'How hot or cold something is; a measure of particles’ average kinetic energy.',
      wThermometer: 'thermometer', wThermometerD: 'A tool that measures temperature, often using a liquid or a sensor.',
      wFreezing: 'freezing', wFreezingD: 'The change from liquid to solid; water freezes at 0 °C.',
      wCelsius: 'Celsius', wCelsiusD: 'The temperature scale with 0 °C for freezing water and 100 °C for boiling water.',
      wBodyTemp: 'body temperature', wBodyTempD: 'A healthy human body is about 37 °C.',
      wRoom: 'room temperature', wRoomD: 'A comfortable indoor temperature, about 25 °C.',
      wBoiling: 'boiling', wBoilingD: 'The change from liquid to gas; water boils at 100 °C at normal pressure.',
      wSteam: 'steam', wSteamD: 'Water vapour; steam at 100 °C or hotter.',
      wLava: 'lava', wLavaD: 'Molten rock from a volcano, often around 1000 °C.',
      wSun: 'Sun', wSunD: 'Its surface is about 6000 °C; its core is about 15 million °C.',
      wAbsolute: 'absolute zero', wAbsoluteD: 'The lowest possible temperature, −273.15 °C or 0 K.',
      wKelvin: 'Kelvin', wKelvinD: 'The absolute temperature scale; 0 K is absolute zero, and there are no negative values.',

      helpTitle: 'Temperature ladder',
      helpSub: 'Useful reference points',
      helpBody: `
        <h3>Reference temperatures</h3>
        <ul>
          <li><code>−273 °C</code> absolute zero</li>
          <li><code>−196 °C</code> liquid nitrogen</li>
          <li><code>−78 °C</code> dry ice</li>
          <li><code>0 °C</code> ice / freezing water</li>
          <li><code>25 °C</code> room</li>
          <li><code>37 °C</code> human body</li>
          <li><code>100 °C</code> boiling water</li>
          <li><code>200 °C</code> oven</li>
          <li><code>600 °C</code> fire</li>
          <li><code>1000 °C</code> lava</li>
          <li><code>6000 °C</code> Sun surface</li>
        </ul>
        <h3>Hotter means faster particles</h3>
        <p>Temperature measures the average kinetic energy of particles. Heat flows from hot to cold until both reach the same temperature.</p>`
    },
    zh: {
      title: '温度是什么',
      menu: '菜单',
      hudStep: '步骤',
      lead: '热与冷',
      status: '从绝对零度到太阳',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你从绝对零度一直走到了太阳表面。',

      s1t: '温度是什么？',
      s1f: '温度表示一个东西有多热或多冷。它是粒子平均动能的量度：粒子抖得越快，温度越高。温度计可以测量它。',
      s2t: '冰：0 °C',
      s2f: '纯水在 0 °C 结冰，冰在 0 °C 融化。低于 0 °C，水保持结冰；我们叫这些温度负数。摄氏温标用 0 °C 和 100 °C 作为两个固定点。',
      s3t: '房间 25 °C，人体 37 °C',
      s4t: '沸水：100 °C',
      s3f: '舒服的房间大约 25 °C。健康人体大约 37 °C。发烧时体温会升高；两者都用温度计测量。',
      s4f: '在正常气压下，水在 100 °C 沸腾变成水蒸气。继续加热，水蒸气可以远高于 100 °C。高山上气压较低，水会在低于 100 °C 时沸腾。',
      s5t: '很热：200 °C 到 6000 °C',
      s5f: '烤箱大约 200 °C。火大约 600 °C，熔岩可达 1000 °C，太阳表面约 6000 °C。太阳核心约 1500 万 °C，那里的热量来自核聚变。',
      s6t: '很冷：零下',
      s6f: '干冰约 −78 °C，液氮约 −196 °C。绝对零度是 −273.15 °C（0 K）——最低可能的温度，粒子的运动已经小到不能再小。开尔文温标没有负数。',

      wTemperature: '温度', wTemperatureD: '一个东西有多热或多冷；是粒子平均动能的量度。',
      wThermometer: '温度计', wThermometerD: '测量温度的工具，常用液体或传感器。',
      wFreezing: '凝固', wFreezingD: '从液体变成固体；水在 0 °C 结冰。',
      wCelsius: '摄氏度', wCelsiusD: '水的冰点为 0 °C、沸点为 100 °C 的温标。',
      wBodyTemp: '体温', wBodyTempD: '健康人体大约 37 °C。',
      wRoom: '室温', wRoomD: '舒适的室内温度，大约 25 °C。',
      wBoiling: '沸腾', wBoilingD: '从液体变成气体；正常气压下水在 100 °C 沸腾。',
      wSteam: '水蒸气', wSteamD: '气态的水；100 °C 或更热的水蒸气。',
      wLava: '熔岩', wLavaD: '火山喷出的熔化岩石，通常约 1000 °C。',
      wSun: '太阳', wSunD: '表面约 6000 °C；核心约 1500 万 °C。',
      wAbsolute: '绝对零度', wAbsoluteD: '最低可能的温度，−273.15 °C 或 0 K。',
      wKelvin: '开尔文', wKelvinD: '绝对温标；0 K 是绝对零度，没有负值。',

      helpTitle: '温度阶梯',
      helpSub: '常用参考温度',
      helpBody: `
        <h3>参考温度</h3>
        <ul>
          <li><code>−273 °C</code> 绝对零度</li>
          <li><code>−196 °C</code> 液氮</li>
          <li><code>−78 °C</code> 干冰</li>
          <li><code>0 °C</code> 冰 / 水结冰</li>
          <li><code>25 °C</code> 房间</li>
          <li><code>37 °C</code> 人体</li>
          <li><code>100 °C</code> 沸水</li>
          <li><code>200 °C</code> 烤箱</li>
          <li><code>600 °C</code> 火</li>
          <li><code>1000 °C</code> 熔岩</li>
          <li><code>6000 °C</code> 太阳表面</li>
        </ul>
        <h3>越热，粒子越快</h3>
        <p>温度测量粒子的平均动能。热量从热的物体流向冷的物体，直到两者温度相同。</p>`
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
