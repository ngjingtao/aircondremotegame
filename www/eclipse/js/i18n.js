/* eclipse/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Eclipses & Moon Phases',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Sun, Earth and Moon in 3D',
      status: 'Shadows, phases, 日食 and 月食',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You followed the Moon through its phases and two kinds of eclipse.',

      s1t: 'Shadows make eclipses',
      s1f: 'Light from the Sun travels in straight lines. A solid body blocks it and casts a shadow cone. An eclipse happens when the Sun, Earth and Moon line up: either one body enters another’s shadow, or its shadow falls on another body.',
      s2t: '月相 — moon phases',
      s2f: 'The Moon orbits Earth about every 29.5 days. Half of the Moon is always lit by the Sun, but from Earth we see different amounts of the lit half. Between Sun and Earth is new moon; opposite is full moon; halfway are first and last quarter. Waxing means growing, waning means shrinking.',
      s3t: '日食 — solar eclipse',
      s3f: 'At new moon the Moon can pass between the Sun and Earth. The Moon’s narrow umbra makes a total eclipse for a small area; the wider penumbra gives a partial eclipse. If the Moon looks smaller it leaves a bright ring — an annular eclipse. Never look at the Sun without certified eclipse glasses.',
      s4t: '月食 — lunar eclipse',
      s4f: 'At full moon Earth can pass between the Sun and the Moon. The Moon enters Earth’s shadow. Sunlight bending through Earth’s atmosphere leaks red light into the shadow, so a totally eclipsed Moon glows red — a blood moon. A lunar eclipse is safe to watch with your eyes.',
      s5t: 'Why not every month?',
      s5f: 'The Moon’s orbit is tilted about 5° from Earth’s orbit around the Sun. Most months, a new or full moon passes above or below the Sun–Earth line, so no eclipse occurs. Eclipses happen only near the two crossing points — the nodes — when the Moon is also at new or full.',
      s6t: 'Look safely',
      s6f: 'For a solar eclipse use certified ISO 12312-2 eclipse glasses or a solar filter; ordinary sunglasses, binoculars and telescopes are not safe. You can project the Sun through a pinhole onto paper. A lunar eclipse is dim and safe to watch directly. Never look at the Sun outside the brief total phase.',

      wEclipse: 'eclipse', wEclipseD: 'When one body passes into another’s shadow or its shadow falls on another body.',
      wShadow: 'shadow', wShadowD: 'The dark region behind an object that blocks light.',
      wPhase: 'moon phase', wPhaseD: 'The shape of the lit part of the Moon as seen from Earth.',
      wOrbit: 'orbit', wOrbitD: 'The curved path of the Moon around Earth, taking about 29.5 days for a phase cycle.',
      wSolarEclipse: 'solar eclipse', wSolarEclipseD: 'The Moon blocking the Sun’s light from reaching Earth.',
      wPenumbra: 'penumbra', wPenumbraD: 'The lighter outer shadow, where only part of the Sun is hidden.',
      wLunarEclipse: 'lunar eclipse', wLunarEclipseD: 'The Moon entering Earth’s shadow.',
      wBloodMoon: 'blood moon', wBloodMoonD: 'A totally eclipsed Moon glowing red because Earth’s atmosphere bends red light into the shadow.',
      wTilt: 'tilt', wTiltD: 'The Moon’s orbit is tilted about 5° from Earth’s orbital plane.',
      wNode: 'node', wNodeD: 'A point where the Moon’s tilted orbit crosses Earth’s orbit; eclipses happen near nodes.',
      wEclipseGlasses: 'eclipse glasses', wEclipseGlassesD: 'Certified ISO 12312-2 filters that make looking at a solar eclipse safe.',
      wPinhole: 'pinhole projector', wPinholeD: 'A small hole that projects a safe image of the Sun onto paper.',

      helpTitle: 'Eclipses and moon phases',
      helpSub: 'One Sun, two shadows, many phases',
      helpBody: `
        <h3>月相 Moon phases</h3>
        <p>The Moon is always half lit. As it orbits Earth in 29.5 days, we see new, crescent, quarter, gibbous and full phases; then waning back to new.</p>
        <h3>日食 Solar eclipse</h3>
        <p>New moon between Sun and Earth. Umbra = total; penumbra = partial; annular = ring of fire. Only view with certified eclipse glasses or a pinhole projector.</p>
        <h3>月食 Lunar eclipse</h3>
        <p>Full moon enters Earth’s shadow. Earth’s atmosphere scatters blue light and bends red light in — the blood moon. Safe to watch directly.</p>
        <h3>Why not monthly?</h3>
        <p>The Moon’s orbit is tilted 5°, so it usually passes above or below the alignment; eclipses occur only near the nodes.</p>`
    },
    zh: {
      title: '日食、月食与月相',
      menu: '菜单',
      hudStep: '步骤',
      lead: '太阳、地球和月球（3D）',
      status: '影子、月相、日食和月食',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你跟着月球走过了月相和两种食。',

      s1t: '影子造成食',
      s1f: '太阳光沿直线传播。不透明的物体会挡住光，在后面形成影子。当太阳、地球和月球排成一条线时，一个天体进入另一个的影子，或自己的影子落到另一个天体上，就发生食。',
      s2t: '月相',
      s2f: '月球大约每 29.5 天绕地球一圈。月球总有一半被太阳照亮，但从地球看，我们看到的亮面比例不同。在太阳和地球之间是新月；对面是满月；中间是上弦和下弦。亮面变大叫盈，变小叫亏。',
      s3t: '日食',
      s3f: '新月时，月球可能转到太阳和地球之间。月球狭窄的本影里看到日全食，较宽半影里看到日偏食。如果月球看起来较小，就留下一个亮环——日环食。没有合格的日食眼镜，绝不能直视太阳。',
      s4t: '月食',
      s4f: '满月时，地球可能转到太阳和月球之间，月球进入地球的影子。阳光穿过地球大气时蓝光被散射，红光被折射进影子，所以全食的月亮会发红——血月。月食用肉眼直接看是安全的。',
      s5t: '为什么不是每个月都有？',
      s5f: '月球轨道和地球绕太阳的轨道倾斜约 5°。大多数月份，新月或满月从太阳—地球连线的上方或下方经过，所以没有食。只有月球在交点附近，又恰好是新月或满月时，才会发生食。',
      s6t: '安全观看',
      s6f: '看日食要用合格的 ISO 12312-2 日食眼镜或太阳滤镜；普通墨镜、望远镜都不安全。可以用小孔把太阳投影到纸上。月食光线暗，可以直接安全观看。除了短暂的全食阶段，绝不能直视太阳。',

      wEclipse: '食', wEclipseD: '一个天体进入另一个的影子，或它的影子落到另一个天体上。',
      wShadow: '影子', wShadowD: '物体挡住光后在后面形成的区域。',
      wPhase: '月相', wPhaseD: '从地球看到的月球被照亮部分的形状。',
      wOrbit: '轨道', wOrbitD: '月球绕地球的路径，月相周期约 29.5 天。',
      wSolarEclipse: '日食', wSolarEclipseD: '月球挡住太阳照向地球的光。',
      wPenumbra: '半影', wPenumbraD: '较淡的外层影子，只遮住太阳的一部分。',
      wLunarEclipse: '月食', wLunarEclipseD: '月球进入地球的影子。',
      wBloodMoon: '血月', wBloodMoonD: '月全食时月球发红，因为地球大气把红光折射进影子。',
      wTilt: '倾斜', wTiltD: '月球轨道相对地球轨道平面倾斜约 5°。',
      wNode: '交点', wNodeD: '倾斜的月球轨道和地球轨道相交的点；食通常发生在交点附近。',
      wEclipseGlasses: '日食眼镜', wEclipseGlassesD: '符合 ISO 12312-2 的镜片，让观看日食变安全。',
      wPinhole: '小孔投影', wPinholeD: '用一个小孔把太阳的安全影像投到纸上。',

      helpTitle: '日食、月食和月相',
      helpSub: '一个太阳、两种影子、许多月相',
      helpBody: `
        <h3>月相</h3>
        <p>月球总有一半被照亮。它用 29.5 天绕地球一圈，我们依次看到新月、娥眉月、上弦、盈凸、满月，然后再亏回新月。</p>
        <h3>日食</h3>
        <p>新月在太阳和地球之间。本影=全食，半影=偏食，环食=一圈亮环。只能用合格的日食眼镜或小孔投影观看。</p>
        <h3>月食</h3>
        <p>满月进入地球影子。地球大气散射蓝光、折射红光进去——血月。可以直接安全观看。</p>
        <h3>为什么不是每月？</h3>
        <p>月球轨道倾斜 5°，所以大多数月份从连线的上方或下方经过；只有在交点附近才会发生食。</p>`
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
