/* cooler/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Evaporative Air Cooler',
      menu: 'Menu',
      lead: 'OUBER-style air cooler',
      statusOff: 'Ready — press Power',
      statusFan: 'Fan only — moves air',
      statusCool: 'Cooling with water evaporation',
      statusDry: 'Water empty — refill the tank',
      statusAuto: 'Auto — speed and cool follow temperature',
      statusLocked: 'Child lock is ON — hold lock to unlock',

      hudOutlet: 'Outlet', hudWater: 'Water',
      room: 'Room', outlet: 'Outlet air', water: 'Water tank', timer: 'Timer', speed: 'Speed',
      speed1: 'Low', speed2: 'Medium', speed3: 'High', timerOff: 'Off', waterEmpty: 'Empty',
      btnPower: 'Power', btnSpeed: 'Speed', btnCool: 'Cool', btnSwing: 'Swing',
      btnTimer: 'Timer', btnUV: 'UV', btnAuto: 'Auto', btnLock: 'Lock',
      btnRefill: 'Refill', btnReset: 'Reset', btnGuide: 'How it works',
      panelTitle: 'Control panel', features: 'Features',

      powerOn: 'Power on — press Speed or Cool.',
      powerOff: 'Power off.',
      locked: 'Child lock is ON — press Lock to unlock.',
      powerFirst: 'Press Power first.',
      noWater: 'Water tank is empty — press Refill.',
      speedSet: 'Fan speed changed.',
      coolOn: 'Cool on — the pump wets the honeycomb pad.',
      coolOff: 'Cool off — fan only.',
      swingOn: 'Swing on — louvres move the air left and right.',
      swingOff: 'Swing off.',
      uvOn: 'UV steriliser on.',
      uvOff: 'UV steriliser off.',
      autoOn: 'Auto on — speed and cooling follow the room temperature.',
      autoOff: 'Auto off.',
      timerSet: 'Timer set.',
      timerDone: 'Timer finished — power off.',
      lockOn: 'Child lock on — panel buttons are locked.',
      lockOff: 'Child lock off.',
      refilled: 'Water tank refilled to 100%.',
      empty: 'Water ran out — cooling stopped. Refill the tank.',
      resetDone: 'Settings reset.',
      badge: 'Cool air achieved — cooler badge earned!',

      factOff: 'Press Power to start the fan. Press Cool to add water evaporation for cooler air.',
      factFan: 'Fan only: it moves room air but does not add water. Press Cool for evaporative cooling.',
      factCool: 'The pump wets the honeycomb pad. Warm air passes through it; water evaporates and takes heat, so the outlet air is cooler.',
      factDry: 'The tank is empty. Refill to wet the honeycomb pad again.',
      factAuto: 'Auto chooses fan speed from the temperature and turns cooling on when water is available.',
      factLocked: 'Child lock is ON. Only the Lock button responds until you unlock it.',

      helpTitle: 'How an evaporative air cooler works',
      helpSub: 'Water evaporation, a fan and a honeycomb pad',
      helpBody: `
        <h3>The cooling loop</h3>
        <ol>
          <li>Warm, dry air is pulled into the cooler.</li>
          <li>The pump wets the honeycomb cooling pad and the float keeps the water level right.</li>
          <li>Air passes through the wet pad; water evaporates and absorbs heat from the air.</li>
          <li>The fan blows the cooled, slightly moister air into the room.</li>
          <li>Used water drains back to the tank; the float refills the pad tray.</li>
        </ol>
        <h3>What each button does</h3>
        <ul>
          <li><code>Power</code> — turns the fan and panel on/off.</li>
          <li><code>Speed</code> — cycles low / medium / high fan speed.</li>
          <li><code>Cool</code> — runs the water pump through the honeycomb pad; needs water.</li>
          <li><code>Swing</code> — moves the louvres left/right.</li>
          <li><code>Timer</code> — auto power-off after 1 / 2 / 4 / 8 hours.</li>
          <li><code>UV</code> — UV steriliser lamp.</li>
          <li><code>Auto</code> — picks fan speed from room temperature and enables cooling when water is available.</li>
          <li><code>Lock</code> — child lock; locks the other buttons.</li>
          <li><code>Refill</code> — fills the water tank to 100%.</li>
        </ul>
        <h3>Good to know</h3>
        <p>It is not an air conditioner: it has no compressor or refrigerant. It works best in hot, dry air with ventilation, so moist air can escape. Clean the pad and tank regularly, unplug before cleaning, and never drink the tank water.</p>`
    },
    zh: {
      title: '冷风机',
      menu: '菜单',
      lead: '奥柏式冷风机',
      statusOff: '已准备好——按电源键',
      statusFan: '只吹风——空气流动',
      statusCool: '正在用水蒸发降温',
      statusDry: '水箱空了——请加水',
      statusAuto: '自动——风速和制冷随温度变化',
      statusLocked: '童锁开启——按锁定键解锁',

      hudOutlet: '出风', hudWater: '水量',
      room: '室温', outlet: '出风温度', water: '水箱', timer: '定时', speed: '风速',
      speed1: '低', speed2: '中', speed3: '高', timerOff: '关', waterEmpty: '空',
      btnPower: '电源', btnSpeed: '风速', btnCool: '制冷', btnSwing: '摆风',
      btnTimer: '定时', btnUV: 'UV', btnAuto: '自动', btnLock: '童锁',
      btnRefill: '加水', btnReset: '重置', btnGuide: '工作原理',
      panelTitle: '控制面板', features: '功能',

      powerOn: '电源已开——按风速或制冷。',
      powerOff: '电源已关。',
      locked: '童锁开着——按锁定键解锁。',
      powerFirst: '请先按电源键。',
      noWater: '水箱空了——请按加水。',
      speedSet: '风速已切换。',
      coolOn: '制冷开——水泵打湿蜂窝湿帘。',
      coolOff: '制冷关——只吹风。',
      swingOn: '摆风开——导风板左右摆动。',
      swingOff: '摆风关。',
      uvOn: 'UV 杀菌灯开。',
      uvOff: 'UV 杀菌灯关。',
      autoOn: '自动开——风速和制冷跟着室温。',
      autoOff: '自动关。',
      timerSet: '定时已设置。',
      timerDone: '定时结束——电源关闭。',
      lockOn: '童锁开——面板按钮已锁定。',
      lockOff: '童锁关。',
      refilled: '水箱加满到 100%。',
      empty: '水用完了——制冷停止，请加水。',
      resetDone: '已重置。',
      badge: '吹出凉风了——冷风机徽章到手！',

      factOff: '按电源启动风扇。按制冷开启水蒸发，吹出更凉的空气。',
      factFan: '只吹风：让室内空气流动，但没有加水。按制冷才开启蒸发降温。',
      factCool: '水泵打湿蜂窝湿帘。热空气穿过湿帘，水蒸发吸收热量，所以出风更凉。',
      factDry: '水箱空了。加水后湿帘才能重新变湿。',
      factAuto: '自动会根据温度选风速，并在有水时开启制冷。',
      factLocked: '童锁开着。解锁前只有锁定键有反应。',

      helpTitle: '冷风机怎样工作',
      helpSub: '水蒸发、风扇和蜂窝湿帘',
      helpBody: `
        <h3>降温过程</h3>
        <ol>
          <li>热而干的空气被吸进冷风机。</li>
          <li>水泵把蜂窝湿帘打湿，浮球阀保持水位。</li>
          <li>空气穿过湿帘，水蒸发并吸收空气的热量。</li>
          <li>风扇把变凉、稍微湿润的空气吹进房间。</li>
          <li>多余的水流回水箱，浮球再给湿帘水槽补水。</li>
        </ol>
        <h3>每个按键的功能</h3>
        <ul>
          <li><code>电源</code>——开关风扇和面板。</li>
          <li><code>风速</code>——循环低 / 中 / 高风速。</li>
          <li><code>制冷</code>——启动水泵打湿湿帘；需要水。</li>
          <li><code>摆风</code>——导风板左右摆动。</li>
          <li><code>定时</code>——1 / 2 / 4 / 8 小时后自动关机。</li>
          <li><code>UV</code>——UV 杀菌灯。</li>
          <li><code>自动</code>——按室温选风速，有水时开启制冷。</li>
          <li><code>锁定</code>——童锁，锁住其他按钮。</li>
          <li><code>加水</code>——把水箱加满。</li>
        </ul>
        <h3>小知识</h3>
        <p>它不是空调：没有压缩机，也没有制冷剂。天气热、空气干燥时配合通风效果最好，让湿气排出去。定期清洗湿帘和水箱，清洁前拔掉插头，水箱里的水绝不能喝。</p>`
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
