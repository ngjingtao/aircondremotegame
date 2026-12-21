/* thunder/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Why Thunder Happens',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Thunder and lightning',
      status: 'Charge, flash, shock wave',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You followed a lightning bolt from charge to thunder.',

      s1t: 'Thunder is the sound of lightning',
      s1f: 'Lightning is a huge electric spark in the air. Thunder is the sound that lightning makes. They happen together, but you see the flash first because light travels much faster than sound.',
      s2t: 'Charge builds in the cloud',
      s2f: 'In a thundercloud, ice crystals and water drops collide as air rises. This separates electric charge: the top becomes positive, the bottom negative. The negative base pushes positive charge into the ground below.',
      s3t: 'The lightning path',
      s3f: 'When the electric field is strong enough, a stepped leader zigzags down from the cloud, ionising the air. It meets an upward streamer from the ground, and a powerful return stroke runs up the channel. Several strokes can follow in one flash.',
      s4t: 'The air explodes',
      s4f: 'The lightning channel heats the air to about 30,000°C — hotter than the Sun’s surface. The air expands explosively outward, faster than sound, making a shock wave. We hear that shock wave as thunder: a sharp crack nearby and a long rumble far away.',
      s5t: 'See it, then hear it',
      s5f: 'Light travels about 300,000 km/s; sound travels about 343 m/s. Count the seconds between the flash and the thunder; every 3 seconds means the strike is about 1 km away. If you hear thunder, the storm is close.',
      s6t: 'Stay safe',
      s6f: 'When thunder roars, go indoors. Stay away from trees, water, open fields and metal. The 30-30 rule: if thunder comes within 30 seconds of lightning, go inside; wait 30 minutes after the last thunder. Lightning can travel far from the cloud, so act early.',
      wLightning: 'lightning', wLightningD: 'A huge electric spark from a cloud to the ground, another cloud, or the air.',
      wThunder: 'thunder', wThunderD: 'The sound made by the shock wave of superheated air along a lightning channel.',
      wCharge: 'electric charge', wChargeD: 'Positive or negative electricity; opposite charges pull together and can spark.',
      wStormCloud: 'thundercloud', wStormCloudD: 'A tall storm cloud where ice and water collide and charge separates.',
      wLeader: 'stepped leader', wLeaderD: 'The first zigzag path of ionised air reaching down from the cloud.',
      wReturnStroke: 'return stroke', wReturnStrokeD: 'The powerful upward current that flows along the ionised channel and makes the flash.',
      wHeat: 'heat', wHeatD: 'Energy that makes air expand; lightning heats the channel to about 30,000°C.',
      wShockwave: 'shock wave', wShockwaveD: 'A sudden pressure wave moving faster than sound when air is pushed outward.',
      wLightSpeed: 'speed of light', wLightSpeedD: 'About 300,000 km per second; light reaches you almost instantly.',
      wSoundSpeed: 'speed of sound', wSoundSpeedD: 'About 343 m per second in air; slow enough to count seconds.',
      wSafety: 'safety', wSafetyD: 'Actions that keep you from being hurt; with thunder, go indoors.',
      wThunderRule: '30-30 rule', wThunderRuleD: 'Go inside if thunder follows lightning within 30 seconds; wait 30 minutes after the last thunder.',

      helpTitle: 'Why thunder happens',
      helpSub: 'Lightning, superheated air and sound',
      helpBody: `
        <h3>The sequence</h3>
        <ol>
          <li>Ice and water collide in a thundercloud and separate charge.</li>
          <li>A stepped leader reaches down; a return stroke flashes up.</li>
          <li>The channel heats to about 30,000°C.</li>
          <li>The air expands explosively — a shock wave.</li>
          <li>We hear that shock wave as thunder.</li>
        </ol>
        <h3>Count the seconds</h3>
        <p>Light is nearly instant; sound takes about 3 seconds per kilometre. Count seconds from flash to thunder and divide by 3 to estimate distance in kilometres. If you can hear thunder, go indoors; stay away from trees, water and open fields.</p>`
    },
    zh: {
      title: '雷声为什么会响',
      menu: '菜单',
      hudStep: '步骤',
      lead: '雷声与闪电',
      status: '电荷、闪光、冲击波',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你跟着闪电从电荷走到了雷声。',

      s1t: '雷声就是闪电的声音',
      s1f: '闪电是空气里巨大的电火花，雷声是闪电发出的声音。它们同时发生，但你总是先看到闪光，因为光比声音快得多。',
      s2t: '云里聚集电荷',
      s2f: '雷雨云里，冰晶和水滴在上升气流中互相碰撞，把电荷分开：云顶带正电，云底带负电。带负电的云底会把正电荷推到地面上。',
      s3t: '闪电的通道',
      s3f: '当电场足够强时，一条梯级先导从云里曲折向下，使空气电离。它和地面向上的先导相遇，强大的回击沿通道向上冲。一次闪光里可以有好几次回击。',
      s4t: '空气爆炸',
      s4f: '闪电通道把空气加热到约 30,000°C，比太阳表面还热。空气炸开般向外膨胀，比声音还快，形成冲击波。我们听到的雷声就是这个冲击波：近处是清脆的炸响，远处是长长的隆隆声。',
      s5t: '先看到，再听到',
      s5f: '光约每秒 30 万公里；声音约每秒 343 米。数一数闪光和雷声之间隔了几秒；每 3 秒大约表示闪电在 1 公里外。听到雷声，就说明雷雨离你不远。',
      s6t: '注意安全',
      s6f: '听到雷声，赶快进屋。远离树木、水边、空地和金属。30-30 规则：闪电后 30 秒内听到雷声就进屋；最后一次雷声后再等 30 分钟。闪电可以离云很远，所以要早点行动。',
      wLightning: '闪电', wLightningD: '云到地面、云到云或云到空气之间的巨大电火花。',
      wThunder: '雷声', wThunderD: '闪电通道中过热空气的冲击波发出的声音。',
      wCharge: '电荷', wChargeD: '正电或负电；异种电荷互相吸引，可能产生火花。',
      wStormCloud: '雷雨云', wStormCloudD: '冰和水碰撞、电荷分离的高大雷暴云。',
      wLeader: '梯级先导', wLeaderD: '从云里向下伸展的第一条曲折电离空气通道。',
      wReturnStroke: '回击', wReturnStrokeD: '沿电离通道向上冲的强大电流，形成闪光。',
      wHeat: '热量', wHeatD: '让空气膨胀的能量；闪电把通道加热到约 30,000°C。',
      wShockwave: '冲击波', wShockwaveD: '空气被猛烈推开时形成、比声音更快的压力波。',
      wLightSpeed: '光速', wLightSpeedD: '每秒约 30 万公里；光几乎瞬间到达你的眼睛。',
      wSoundSpeed: '声速', wSoundSpeedD: '空气中每秒约 343 米；慢到可以数秒数。',
      wSafety: '安全', wSafetyD: '保护自己不受伤的行动；打雷时进屋。',
      wThunderRule: '30-30 规则', wThunderRuleD: '闪电后 30 秒内听到雷声就进屋；最后一次雷声后等 30 分钟。',

      helpTitle: '雷声为什么会响',
      helpSub: '闪电、过热空气和声音',
      helpBody: `
        <h3>过程</h3>
        <ol>
          <li>雷雨云里冰和水碰撞，电荷分开。</li>
          <li>梯级先导向下伸；回击向上闪。</li>
          <li>通道加热到约 30,000°C。</li>
          <li>空气猛烈膨胀——冲击波。</li>
          <li>我们听到的冲击波就是雷声。</li>
        </ol>
        <h3>数秒数</h3>
        <p>光几乎瞬间到达；声音大约每 3 秒走 1 公里。从闪光数到雷声，再除以 3，就能估计公里数。听到雷声就进屋；远离树木、水边和空地。</p>`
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
