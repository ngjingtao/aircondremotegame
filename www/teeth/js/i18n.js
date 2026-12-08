/* teeth/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Brush Your Teeth',
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Brushing steps',
      status: 'Two minutes, twice a day',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'Two minutes, twice a day — teeth clean!',
      playTitle: 'Brush for real',
      playSub: 'Drag the brush over the teeth to remove every plaque spot.',
      playLeft: 'Plaque left',
      playAgain: 'Brush again',
      playClose: 'Close',
      playDone: 'All clean! Two minutes, twice a day.',

      s1t: 'Get ready',
      s1f: 'Use a soft brush and a pea-sized smear of fluoride toothpaste. Fluoride makes enamel stronger and helps stop decay.',
      s2t: 'Outer surfaces',
      s2f: 'Brush the outside of the upper teeth, then the lower teeth, in small circles. Angle the bristles towards the gum line to clean plaque away.',
      s3t: 'Inner surfaces',
      s3f: 'Turn the brush upright and brush the inside of the front teeth and the back teeth. Do not forget the side facing your tongue and cheeks.',
      s4t: 'Chewing surfaces',
      s4f: 'Brush the flat tops of the back teeth with a gentle back-and-forth motion. These molars do the grinding, so food collects in their grooves.',
      s5t: 'The tongue',
      s5f: 'Gently brush or scrape the tongue to remove bacteria that cause bad breath. Then spit out the toothpaste.',
      s6t: 'Finish',
      s6f: 'Floss between the teeth once a day. Brush for two minutes, twice a day; do not rinse after brushing, so the fluoride stays. Change your brush every three months and visit the dentist.',

      wFluoride: 'fluoride', wFluorideD: 'A mineral in toothpaste that strengthens enamel and helps prevent cavities.',
      wBrush: 'soft brush', wBrushD: 'A toothbrush with soft bristles that cleans without hurting the gums.',
      wPlaque: 'plaque', wPlaqueD: 'A sticky film of bacteria that forms on teeth and causes decay.',
      wGum: 'gum line', wGumD: 'The edge where the tooth meets the gum; plaque hides here.',
      wInner: 'inner surface', wInnerD: 'The side of the teeth facing the tongue and the roof of the mouth.',
      wChew: 'chewing surface', wChewD: 'The flat top of a back tooth used for grinding food.',
      wMolar: 'molar', wMolarD: 'A large back tooth with a wide, grooved chewing surface.',
      wTongue: 'tongue', wTongueD: 'The muscle in the mouth; bacteria on it can cause bad breath.',
      wBacteria: 'bacteria', wBacteriaD: 'Tiny living things that turn sugar into acid and cause decay.',
      wFloss: 'floss', wFlossD: 'A thin thread that cleans the gaps between teeth where a brush cannot reach.',
      wTwoMin: 'two minutes', wTwoMinD: 'The brushing time recommended twice every day.',

      helpTitle: 'How to brush well',
      helpSub: 'Six steps, two minutes, twice a day',
      helpBody: `
        <h3>The six steps</h3>
        <ul>
          <li><code>1 Ready</code> — soft brush + pea-sized fluoride toothpaste.</li>
          <li><code>2 Outer</code> — small circles, angle to the gum line.</li>
          <li><code>3 Inner</code> — turn the brush upright.</li>
          <li><code>4 Chewing</code> — back-and-forth on the tops.</li>
          <li><code>5 Tongue</code> — brush it gently, then spit.</li>
          <li><code>6 Finish</code> — floss, two minutes, twice a day, no rinse.</li>
        </ul>
        <h3>Remember</h3>
        <p>Do not rinse right after brushing; the fluoride needs time to work. Change the brush every three months and see the dentist regularly.</p>`
    },
    zh: {
      title: '刷牙步骤',
      menu: '菜单',
      hudStep: '步骤',
      lead: '刷牙步骤',
      status: '每天两次，每次两分钟',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '每天两次，每次两分钟——牙齿干净了！',
      playTitle: '真的来刷牙',
      playSub: '用刷子在牙齿上拖动，把每一块牙菌斑都刷掉。',
      playLeft: '剩下牙菌斑',
      playAgain: '再刷一次',
      playClose: '关闭',
      playDone: '全部刷干净了！每天两次，每次两分钟。',

      s1t: '准备好',
      s1f: '用软毛牙刷和一颗豌豆大小的含氟牙膏。氟能让牙釉质更坚固，帮助预防蛀牙。',
      s2t: '刷外面',
      s2f: '先刷上牙外面，再刷下牙外面，用小小画圈的动作。刷毛要斜向牙龈线，才能清掉牙菌斑。',
      s3t: '刷里面',
      s3f: '把牙刷竖起来，刷门牙内侧和后牙内侧。不要忘了贴近舌头和脸颊的那一面。',
      s4t: '刷咬合面',
      s4f: '用轻轻来回的动作刷后牙的平面。臼齿负责磨碎食物，食物容易留在沟槽里。',
      s5t: '刷舌头',
      s5f: '轻轻刷或刮舌头，清掉引起口臭的细菌。然后把牙膏沫吐掉。',
      s6t: '完成',
      s6f: '每天用牙线清洁一次牙缝；每天刷两次，每次两分钟；刷完不要马上漱口，让氟留在牙齿上。每三个月换一次牙刷，定期看牙医。',

      wFluoride: '氟', wFluorideD: '牙膏里的矿物质，能让牙釉质更坚固，帮助预防蛀牙。',
      wBrush: '软毛牙刷', wBrushD: '刷毛柔软的牙刷，能清洁牙齿又不伤牙龈。',
      wPlaque: '牙菌斑', wPlaqueD: '牙齿表面形成的黏性细菌膜，会导致蛀牙。',
      wGum: '牙龈线', wGumD: '牙齿和牙龈交界的地方，牙菌斑容易藏在这里。',
      wInner: '内侧', wInnerD: '牙齿朝向舌头和上颚的一面。',
      wChew: '咬合面', wChewD: '后牙用来磨碎食物的平面。',
      wMolar: '臼齿', wMolarD: '后面的大牙，咬合面又宽又有沟槽。',
      wTongue: '舌头', wTongueD: '嘴里的肌肉，上面的细菌会引起口臭。',
      wBacteria: '细菌', wBacteriaD: '微小的生物，会把糖变成酸，造成蛀牙。',
      wFloss: '牙线', wFlossD: '细细的线，能清洁牙刷够不到的牙缝。',
      wTwoMin: '两分钟', wTwoMinD: '建议每天刷两次、每次两分钟。',

      helpTitle: '怎样好好刷牙',
      helpSub: '六个步骤，每天两次，每次两分钟',
      helpBody: `
        <h3>六个步骤</h3>
        <ul>
          <li><code>1 准备</code>——软毛牙刷 + 豌豆大小的含氟牙膏。</li>
          <li><code>2 外面</code>——小圈，刷毛斜向牙龈线。</li>
          <li><code>3 里面</code>——把牙刷竖起来。</li>
          <li><code>4 咬合面</code>——在平面上轻轻来回。</li>
          <li><code>5 舌头</code>——轻轻刷，然后吐掉。</li>
          <li><code>6 完成</code>——牙线、两分钟、每天两次、不要马上漱口。</li>
        </ul>
        <h3>记住</h3>
        <p>刷完不要马上漱口，氟需要时间发挥作用。每三个月换牙刷，定期看牙医。</p>`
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
