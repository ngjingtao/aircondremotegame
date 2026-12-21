/* carwash/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Car Wash & Pump',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'From dirt to shine',
      status: 'Pump, pressure and the wash line',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You followed a car through the pump, soap and the automatic wash.',

      s1t: 'Why wash the car?',
      s1f: 'Mud, dust, salt and bird droppings hold tiny grit that scratches paint. Washing protects the paint and stops rust. Use the right products: car soap, clean water and soft cloths or a car-wash line.',
      s2t: 'The pump and pressure',
      s2f: 'An electric motor spins a pump. Water enters the pump and is pushed into a narrow hose. A smaller nozzle makes the same flow come out faster and at higher pressure, so the jet can lift dirt. Too much pressure, or too close, can damage paint.',
      s3t: 'Pre-rinse',
      s3f: 'Start with a pre-rinse: water soaks the dirt and loosens the worst of it before soap. Work from the roof down, then rinse the wheels and arches last. Hold the nozzle at a safe distance, and never point a pressure washer at people.',
      s4t: 'Soap and scrub',
      s4f: 'Car shampoo lifts oil and holds dirt in the water so it can be rinsed away. Wash with a soft mitt or brush, top down, one panel at a time. In an automatic wash, sensors measure the car, and rotating brushes and foam curtains clean the body.',
      s5t: 'Rinse and dry',
      s5f: 'A clean rinse removes soap before it dries and leaves spots. Then dry with a soft microfibre cloth or an air blower. In an automatic wash, a spot-free rinse and strong air jets blow water off at the exit.',
      s6t: 'The automatic wash line',
      s6f: 'The car rolls along a conveyor through the stages: pre-wash, foam, brushes, rinse, wax or sealant, and dry. Sensors check the car’s position and size so brushes stop safely when needed. Many lines recycle most of the water through filters and a tank, and save energy and detergent.',

      wDirt: 'dirt', wDirtD: 'Mud, dust, salt and grit on a surface; trapped grit can scratch paint.',
      wPaint: 'paint', wPaintD: 'The coloured protective coat on a car body.',
      wPump: 'pump', wPumpD: 'A machine that moves water by pushing it through a pipe or hose.',
      wPressure: 'pressure', wPressureD: 'Force spread over an area; a narrow nozzle raises water pressure.',
      wPreRinse: 'pre-rinse', wPreRinseD: 'The first water spray that loosens loose dirt before soap.',
      wNozzle: 'nozzle', wNozzleD: 'The narrow tip that speeds up and shapes the water jet.',
      wDetergent: 'detergent', wDetergentD: 'A cleaning substance that lifts oil and dirt so water can rinse it away.',
      wBrush: 'brush', wBrushD: 'A soft tool or rotating set of bristles that scrubs the car body.',
      wRinse: 'rinse', wRinseD: 'Washing away soap and loose dirt with clean water.',
      wDry: 'dry', wDryD: 'Removing water with a cloth or air so no spots remain.',
      wSensor: 'sensor', wSensorD: 'A device that detects position, size or distance; the wash line uses it to control brushes.',
      wRecycle: 'recycle', wRecycleD: 'Use water again after filtering it, instead of sending it to the drain.',

      helpTitle: 'How a car wash works',
      helpSub: 'Pump, pressure, soap and automation',
      helpBody: `
        <h3>Water path</h3>
        <p>Tank → pump (motor + impeller) → hose → nozzle → car. Pressure rises when the same flow passes through a smaller opening.</p>
        <h3>Manual steps</h3>
        <ol>
          <li>Pre-rinse from the roof down.</li>
          <li>Soap and gently scrub one panel at a time.</li>
          <li>Rinse with clean water.</li>
          <li>Dry with a soft cloth or air.</li>
        </ol>
        <h3>Automatic line</h3>
        <p>Conveyor → pre-wash → foam → brushes → rinse → wax → dry. Sensors track the car; filters and tanks recycle water.</p>`
    },
    zh: {
      title: '洗车与水泵',
      menu: '菜单',
      hudStep: '步骤',
      lead: '从脏到亮',
      status: '水泵、压力与洗车线',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你跟着汽车经过了水泵、泡沫和自动洗车线。',

      s1t: '为什么要洗车？',
      s1f: '泥、灰尘、盐和鸟粪里的细小砂粒会刮花车漆。洗车能保护车漆、防止生锈。要用对产品：洗车液、清水和软布，或者自动洗车线。',
      s2t: '水泵与压力',
      s2f: '电动机带动水泵旋转。水进入水泵，被推进细细的水管。喷嘴越小，同样的水流出来越快、压力越高，水柱才能冲起泥污。压力太大或离得太近，会伤到车漆。',
      s3t: '预冲洗',
      s3f: '先预冲洗：水把泥泡软，在打泡沫前冲掉大部分脏东西。从车顶往下冲，最后冲车轮和轮拱。喷嘴要保持安全距离，绝不能把高压水枪对着人。',
      s4t: '泡沫与擦洗',
      s4f: '洗车液能把油污和泥分离，让水冲走。用软手套或软刷，从上往下，一块一块地洗。自动洗车时，传感器测量汽车，旋转刷和泡沫帘擦洗车身。',
      s5t: '冲洗与擦干',
      s5f: '用清水把泡沫冲掉，别让泡沫干掉留下水痕。再用软纤维布或吹风把水擦干。自动洗车里，出口处有去水痕冲洗和强力风刀把水吹走。',
      s6t: '自动洗车线',
      s6f: '汽车由传送带送过各个工位：预洗、泡沫、刷洗、冲洗、打蜡或封釉、烘干。传感器检查位置和大小，刷子会在需要时安全停下。很多洗车线会用过滤和水箱把大部分水循环再用，也节省能源和洗车液。',

      wDirt: '泥污', wDirtD: '表面的泥、灰尘、盐和砂粒；夹在里面的砂粒会刮伤车漆。',
      wPaint: '车漆', wPaintD: '车身上有颜色的保护涂层。',
      wPump: '水泵', wPumpD: '把水推过管道或水带的机器。',
      wPressure: '压力', wPressureD: '单位面积上的力；喷嘴变细会让水压升高。',
      wPreRinse: '预冲洗', wPreRinseD: '打泡沫前先用清水冲掉浮泥。',
      wNozzle: '喷嘴', wNozzleD: '让水流加速并形成水柱的细口。',
      wDetergent: '清洁剂', wDetergentD: '把油污和泥分离、让水能冲走的清洁物质。',
      wBrush: '刷子', wBrushD: '擦洗车身的软工具或旋转刷毛。',
      wRinse: '冲洗', wRinseD: '用清水冲掉泡沫和松动的泥污。',
      wDry: '擦干', wDryD: '用布或风把水去掉，避免留下水痕。',
      wSensor: '传感器', wSensorD: '检测位置、大小或距离的装置；洗车线用它控制刷子。',
      wRecycle: '循环利用', wRecycleD: '把水过滤后再用，而不是直接排走。',

      helpTitle: '洗车怎样工作',
      helpSub: '水泵、压力、泡沫与自动化',
      helpBody: `
        <h3>水的路线</h3>
        <p>水箱 → 水泵（电机 + 叶轮）→ 水管 → 喷嘴 → 汽车。同样的流量通过更小的开口，压力就会升高。</p>
        <h3>手工步骤</h3>
        <ol>
          <li>从车顶往下预冲洗。</li>
          <li>打泡沫，一块一块轻轻擦。</li>
          <li>用清水冲洗。</li>
          <li>用软布或风擦干。</li>
        </ol>
        <h3>自动洗车线</h3>
        <p>传送带 → 预洗 → 泡沫 → 刷洗 → 冲洗 → 打蜡 → 烘干。传感器跟踪汽车；过滤和水箱让水循环再用。</p>`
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
