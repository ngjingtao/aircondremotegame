/* season/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Day, Night & Seasons',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Earth turning in sunlight',
      status: 'Rotation, tilt and the four season points',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You followed sunlight through day, night and the four seasons.',

      s1t: 'Day and night',
      s1f: 'Earth is a spinning sphere. The Sun lights only the half facing it; the other half is in shadow. Earth turns west to east once about every 24 hours, so the lit half becomes day and the dark half becomes night. The line between them is the terminator.',
      s2t: 'Morning, noon, evening, night',
      s3t: 'The tilted axis',
      s2f: 'As a place rotates into the sunlight it sees sunrise in the east. At noon the Sun is highest; then the place rotates out of the light and sees sunset in the west, followed by night. This repeats every 24 hours.',
      s3f: 'Earth’s axis is tilted about 23.5° from the vertical. Earth also travels around the Sun once in about 365.25 days — one revolution. Because the axis keeps pointing the same way in space, different places get more or less direct sunlight and longer or shorter days through the year. Seasons come from this tilt, not from distance to the Sun.',
      s4t: '春分 and 秋分 — the equinoxes',
      s5t: '夏至 — summer solstice',
      s6t: '冬至 — winter solstice',
      s4f: 'At the March equinox (春分, about 20–21 March) and the September equinox (秋分, about 22–23 September), the Sun shines directly over the equator. Day and night are about 12 hours each everywhere, and the terminator passes through both poles.',
      s5f: 'At the June solstice (夏至, about 21 June), the North Pole tilts towards the Sun. Sunlight hits directly at the Tropic of Cancer (23.5° N); the northern half has its longest day and summer, while the southern half has winter.',
      s6f: 'At the December solstice (冬至, about 21 December), the North Pole tilts away from the Sun. Sunlight hits directly at the Tropic of Capricorn (23.5° S); the northern half has its shortest day and winter, while the southern half has summer and long days. Above the Arctic Circle the Sun can stay below the horizon — polar night.',

      wRotation: 'rotation', wRotationD: 'Spinning of Earth on its axis; one turn takes about 24 hours.',
      wDayNight: 'day and night', wDayNightD: 'Day is the sunlit half of Earth; night is the half facing away from the Sun.',
      wSunrise: 'sunrise', wSunriseD: 'The moment a place rotates into sunlight; the Sun appears in the east.',
      wSunset: 'sunset', wSunsetD: 'The moment a place rotates out of sunlight; the Sun drops below the western horizon.',
      wAxis: 'axis', wAxisD: 'The imaginary line through Earth’s poles; Earth is tilted 23.5° on it.',
      wRevolution: 'revolution', wRevolutionD: 'One trip of Earth around the Sun, about 365.25 days.',
      wEquinox: 'equinox', wEquinoxD: 'Around 20 March and 22 September, when the Sun is directly over the equator and day and night are equal.',
      wEquator: 'equator', wEquatorD: 'The imaginary line halfway between the poles, at 0° latitude.',
      wSolstice: 'solstice', wSolsticeD: 'Around 21 June and 21 December, when the Sun reaches its furthest north or south point.',
      wTropicCancer: 'Tropic of Cancer', wTropicCancerD: 'The latitude 23.5° N where the Sun is overhead at the June solstice.',
      wTropicCapricorn: 'Tropic of Capricorn', wTropicCapricornD: 'The latitude 23.5° S where the Sun is overhead at the December solstice.',
      wPolarDay: 'polar day', wPolarDayD: 'When the Sun stays above the horizon for 24 hours inside the polar circle in summer.',

      helpTitle: 'Day, night and the four seasons',
      helpSub: 'Earth rotating under the Sun',
      helpBody: `
        <h3>One day</h3>
        <p>Earth rotates west to east every 24 hours. The half facing the Sun is day; the other half is night; the terminator separates them.</p>
        <h3>One year</h3>
        <p>Earth’s axis is tilted 23.5°. As Earth revolves around the Sun in 365.25 days, the tilt keeps pointing the same way, so the direct rays and day length change.</p>
        <h3>Four points</h3>
        <ul>
          <li><code>春分 March equinox</code> — Sun overhead at the equator, equal day/night.</li>
          <li><code>夏至 June solstice</code> — Sun overhead at 23.5° N; northern summer.</li>
          <li><code>秋分 September equinox</code> — Sun overhead at the equator again.</li>
          <li><code>冬至 December solstice</code> — Sun overhead at 23.5° S; northern winter.</li>
        </ul>`
    },
    zh: {
      title: '昼夜与四季',
      menu: '菜单',
      hudStep: '步骤',
      lead: '阳光下的地球',
      status: '自转、地轴倾斜和四季四点',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你跟着阳光走过了昼夜和春分、夏至、秋分、冬至。',

      s1t: '白天和黑夜',
      s1f: '地球是一个旋转的球体。太阳只照亮朝向它的那一半，另一半在阴影里。地球自西向东转，大约每 24 小时转一圈，所以被照亮的一半是白天，背光的一半是黑夜。两者的分界线叫晨昏线。',
      s2t: '早晨、中午、傍晚、夜晚',
      s3t: '倾斜的地轴',
      s2f: '一个地方随着地球转进阳光，就看到东边的日出。中午太阳最高；再转出阳光，就看到西边的日落，然后是夜晚。这个过程每 24 小时重复一次。',
      s3f: '地轴和竖直方向倾斜约 23.5°。地球绕太阳转一圈约 365.25 天——这是一次公转。因为地轴在太空里始终指向同一方向，不同地方在一年中得到的阳光直射程度和白天长短会变化。四季来自地轴倾斜，不是来自离太阳的远近。',
      s4t: '春分与秋分',
      s5t: '夏至',
      s6t: '冬至',
      s4f: '春分（约 3 月 20–21 日）和秋分（约 9 月 22–23 日）时，太阳直射赤道。各地白天和黑夜大约各 12 小时，晨昏线经过南北两极。',
      s5f: '夏至（约 6 月 21 日）时，北极倾向太阳。阳光直射北回归线（北纬 23.5°）；北半球白天最长、是夏天，南半球是冬天。',
      s6f: '冬至（约 12 月 21 日）时，北极背离太阳。阳光直射南回归线（南纬 23.5°）；北半球白天最短、是冬天，南半球是夏天、白天长。北极圈内太阳可能整天不升起——极夜。',

      wRotation: '自转', wRotationD: '地球绕地轴旋转；转一圈大约 24 小时。',
      wDayNight: '昼夜', wDayNightD: '白天是地球被太阳照亮的一半；黑夜是背对太阳的一半。',
      wSunrise: '日出', wSunriseD: '一个地方转进阳光的时刻；太阳从东方升起。',
      wSunset: '日落', wSunsetD: '一个地方转出阳光的时刻；太阳落到西边地平线以下。',
      wAxis: '地轴', wAxisD: '穿过地球南北极的假想线；地球的地轴倾斜 23.5°。',
      wRevolution: '公转', wRevolutionD: '地球绕太阳走一圈，大约 365.25 天。',
      wEquinox: '分', wEquinoxD: '约 3 月 20 日和 9 月 22 日，太阳直射赤道，昼夜等长。',
      wEquator: '赤道', wEquatorD: '两极中间、纬度 0° 的假想线。',
      wSolstice: '至', wSolsticeD: '约 6 月 21 日和 12 月 21 日，太阳到达最北或最南的位置。',
      wTropicCancer: '北回归线', wTropicCancerD: '北纬 23.5°；夏至时太阳直射这里。',
      wTropicCapricorn: '南回归线', wTropicCapricornD: '南纬 23.5°；冬至时太阳直射这里。',
      wPolarDay: '极昼', wPolarDayD: '极圈内夏天太阳 24 小时都不落下。',

      helpTitle: '昼夜和四季',
      helpSub: '阳光下的地球自转',
      helpBody: `
        <h3>一天</h3>
        <p>地球每 24 小时自西向东转一圈。朝向太阳的一半是白天，另一半是黑夜；晨昏线把它们分开。</p>
        <h3>一年</h3>
        <p>地轴倾斜 23.5°。地球用 365.25 天绕太阳公转，地轴始终指向同一方向，所以阳光直射点和白天长度会变化。</p>
        <h3>四个点</h3>
        <ul>
          <li><code>春分</code>——太阳直射赤道，昼夜等长。</li>
          <li><code>夏至</code>——太阳直射北纬 23.5°，北半球夏天。</li>
          <li><code>秋分</code>——太阳再次直射赤道。</li>
          <li><code>冬至</code>——太阳直射南纬 23.5°，北半球冬天。</li>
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
