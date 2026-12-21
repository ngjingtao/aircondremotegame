/* gps/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'How GPS Works',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Satellites in your pocket',
      status: 'Timing, distance and trilateration',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You found your position with four satellites and a clock.',

      s1t: 'A constellation of satellites',
      s1f: 'GPS — the Global Positioning System — is a group of about 30 working satellites orbiting Earth. Your phone or car is only a receiver: it listens to the satellites and does not send anything up. It needs signals from at least four satellites.',
      s2t: 'Each satellite broadcasts',
      s2f: 'Every GPS satellite carries atomic clocks and broadcasts a radio signal with two things: the exact time, and its own position in orbit (the ephemeris). The signal travels at the speed of light and carries a repeating code that the receiver can recognise.',
      s3t: 'Time becomes distance',
      s3f: 'The receiver notes when each signal arrived and compares it with the time the satellite stamped. Distance = speed × time. Radio travels about 300,000 km each second, so a satellite 20,000 km away takes about 0.067 seconds. A tiny timing error means a huge distance error.',
      s4t: 'Trilateration',
      s4f: 'Each satellite gives a sphere of possible positions around it. Two spheres meet in a circle; three spheres meet at a point (one of the two solutions is in space, so Earth rules it out). That is trilateration. A fourth satellite is needed because the receiver’s own clock is not perfect.',
      s5t: 'The clock problem',
      s5f: 'Satellite clocks are atomic and very stable; a phone’s clock is small and cheap. The receiver treats the clock error as one more unknown and solves for it with the fourth satellite. Atmospheric delay, tall buildings and reflections also add errors, so augmentation and multiple constellations help.',
      s6t: 'Everyday uses and accuracy',
      s6f: 'GPS guides phones, cars, ships, planes, delivery vans and farm machines. In open sky, a normal receiver is accurate to about 3–5 metres; extra corrections can reach centimetres. GPS is owned by the United States, while Galileo, GLONASS and BeiDou are other global systems. Location data is private — check which apps can see it.',

      wSatellite: 'satellite', wSatelliteD: 'A spacecraft orbiting Earth that broadcasts timing and position signals.',
      wConstellation: 'constellation', wConstellationD: 'A group of satellites working together, arranged so several are always visible.',
      wRadioWave: 'radio wave', wRadioWaveD: 'A fast electromagnetic wave used to send the GPS signal.',
      wEphemeris: 'ephemeris', wEphemerisD: 'The predicted orbit and position of a satellite, broadcast in its signal.',
      wSpeedOfLight: 'speed of light', wSpeedOfLightD: 'About 300,000 km per second; radio waves travel at this speed.',
      wTravelTime: 'travel time', wTravelTimeD: 'How long a signal takes to go from the satellite to the receiver.',
      wTrilateration: 'trilateration', wTrilaterationD: 'Finding a position from the distances to several known points.',
      wSphere: 'sphere', wSphereD: 'A ball-shaped set of points at the same distance from a centre.',
      wAtomicClock: 'atomic clock', wAtomicClockD: 'A clock that uses atoms’ vibrations; it loses less than a second in many years.',
      wClockError: 'clock error', wClockErrorD: 'The difference between the receiver’s clock and true time; the fourth satellite corrects it.',
      wReceiver: 'receiver', wReceiverD: 'The device that listens to GPS signals and calculates its position.',
      wAccuracy: 'accuracy', wAccuracyD: 'How close a measured position is to the true position; open-sky GPS is about 3–5 m.',
      wSatelliteD: 'A spacecraft orbiting Earth that broadcasts timing and position signals.',

      helpTitle: 'How GPS finds you',
      helpSub: 'Satellites, timing and trilateration',
      helpBody: `
        <h3>One line of maths</h3>
        <p><code>distance = speed of light × travel time</code></p>
        <h3>Why four satellites</h3>
        <ul>
          <li>Each satellite gives one sphere of possible positions.</li>
          <li>Three spheres narrow the position to one point on Earth.</li>
          <li>The fourth corrects the receiver’s cheap clock.</li>
        </ul>
        <h3>Accuracy</h3>
        <p>Open sky: about 3–5 m for a normal receiver. Buildings, mountains and the ionosphere cause errors. Multiple constellations (GPS, Galileo, GLONASS, BeiDou) and corrections improve it.</p>`
    },
    zh: {
      title: 'GPS 怎样工作',
      menu: '菜单',
      hudStep: '步骤',
      lead: '口袋里的卫星',
      status: '计时、距离和三角定位',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你用四颗卫星和一个时钟找到了自己的位置。',

      s1t: '一组卫星',
      s1f: 'GPS——全球定位系统——是由大约 30 颗工作卫星组成的系统。你的手机或汽车只是一个接收机：它只听卫星，不向卫星发送东西。它至少需要四颗卫星的信号。',
      s2t: '每颗卫星都在广播',
      s2f: '每颗 GPS 卫星都带着原子钟，并广播两种东西：准确的时间，以及自己在轨道上的位置（星历）。信号以光速传播，带着接收机可以识别的重复编码。',
      s3t: '时间变成距离',
      s3f: '接收机记下每个信号到达的时间，再和卫星标记的时间比较。距离 = 速度 × 时间。无线电每秒约走 30 万公里，所以 20,000 公里外的卫星信号大约要 0.067 秒。小小的时间误差会造成巨大的距离误差。',
      s4t: '三角定位',
      s4f: '每颗卫星都给出一个球面：所有可能位置到卫星距离相同。两个球面相交成一个圆；三个球面相交于一点（另一个解在太空里，地球可以排除）。这就是三球定位。还需要第四颗卫星，因为接收机自己的钟不完美。',
      s5t: '时钟问题',
      s5f: '卫星的原子钟非常稳定；手机里的钟又小又便宜。接收机把钟的误差当作另一个未知数，用第四颗卫星解出来。大气延迟、高楼和反射也会造成误差，所以增强系统和多种卫星系统能帮忙。',
      s6t: '日常用途与精度',
      s6f: 'GPS 为手机、汽车、船只、飞机、送货车和农机导航。在开阔天空，普通接收机大约准到 3–5 米；加上校正可以达到厘米级。GPS 由美国拥有，伽利略、格洛纳斯和北斗是其他全球系统。位置数据是隐私——要检查哪些应用能看见它。',

      wSatellite: '卫星', wSatelliteD: '绕地球运行、广播时间和位置信号的航天器。',
      wConstellation: '卫星星座', wConstellationD: '一组协同工作的卫星，安排得让天上总有几颗可见。',
      wRadioWave: '无线电波', wRadioWaveD: '发送 GPS 信号的快速电磁波。',
      wEphemeris: '星历', wEphemerisD: '卫星信号中广播的预测轨道和位置。',
      wSpeedOfLight: '光速', wSpeedOfLightD: '每秒约 30 万公里；无线电波以这个速度传播。',
      wTravelTime: '传播时间', wTravelTimeD: '信号从卫星到接收机所用的时间。',
      wTrilateration: '三球定位', wTrilaterationD: '根据到几个已知点的距离找出自己的位置。',
      wSphere: '球面', wSphereD: '到一个中心距离相同的所有点组成的球。',
      wAtomicClock: '原子钟', wAtomicClockD: '利用原子振动计时的钟，很多年才差不到一秒。',
      wClockError: '钟差', wClockErrorD: '接收机时钟和真实时间的差；第四颗卫星负责修正。',
      wReceiver: '接收机', wReceiverD: '接收 GPS 信号并算出位置的设备。',
      wAccuracy: '精度', wAccuracyD: '测得的位置和真实位置有多接近；开阔天空下 GPS 约 3–5 米。',

      helpTitle: 'GPS 怎样找到你',
      helpSub: '卫星、计时和三球定位',
      helpBody: `
        <h3>一个公式</h3>
        <p><code>距离 = 光速 × 传播时间</code></p>
        <h3>为什么是四颗卫星</h3>
        <ul>
          <li>每颗卫星给出一个可能位置的球面。</li>
          <li>三个球面把位置缩小到地球上的一个点。</li>
          <li>第四颗修正接收机便宜的钟。</li>
        </ul>
        <h3>精度</h3>
        <p>开阔天空下普通接收机约 3–5 米。建筑、高山和电离层会造成误差。多种卫星系统（GPS、伽利略、格洛纳斯、北斗）和校正可以改善。</p>`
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
