/* brave/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Brave Shot Quest',
      menu: 'Menu',
      lead: 'Clinic adventure',
      tokens: 'Bravery tokens',
      pause: 'Pause',
      stageStart: 'Choose patient',
      stageKit: 'Pack calm kit',
      stageCheckin: 'Check-in',
      stageWaiting: 'Waiting room',
      stageNurse: 'Nurse room',
      stageReward: 'Brave reward',
      stepOf: 'Step {n} of 6',

      startTitle: 'Brave Shot Quest — Clinic Adventure',
      startIntro: 'Today your plush is getting a pretend medicine shot. You are the brave helper. You can stop or pause any time.',
      startSafety: 'Pretend only — no real needles. Practice only on the plush, never on a person.',
      patientLabel: 'Who is the patient today?',
      roleLabel: 'Who are you today?',
      roleHelper: 'Brave helper',
      roleNurse: 'Nurse',
      helperScript: '“Today {name} is getting a medicine shot. You’re the brave helper.”',
      nurseScript: '“You’re the nurse today. {name} is the patient. You can show the helper what to do.”',
      startButton: 'Start adventure',
      guideButton: 'Grown-up guide',
      pFluffy: 'Fluffy', pBunny: 'Bunny', pBear: 'Bear',

      kitTitle: 'Pack a calm kit',
      kitIntro: 'Pick 2 calm cards to try, and 1 comfort item. There are no wrong choices.',
      copingLabel: 'Calm cards (pick 2)',
      comfortLabel: 'Comfort item (pick 1)',
      next: 'Next',
      pickTwo: 'Pick exactly 2 calm cards.',
      pickComfort: 'Pick one comfort item.',
      notInKit: 'That calm card is not in your kit this time.',
      cardAdded: 'Calm card packed.', cardRemoved: 'Calm card put back.', comfortSet: 'Comfort item packed.',

      cBreath: 'Blow 3 slow breaths', cSqueeze: 'Squeeze the plush', cCount: 'Count 1–5',
      cIspy: 'I-spy', cSong: 'Silly song', cLookaway: 'Look away', cHand: 'Hold a hand',
      fBlanket: 'Soft blanket', fToy: 'Favourite toy', fPillow: 'Little pillow', fHand: 'Grown-up’s hand',

      checkTitle: 'Check-in',
      checkIntro: 'How do you feel right now? Every feeling is allowed.',
      feelingLabel: 'Choose a feeling',
      iScared: 'Scared', iWorried: 'Worried', iOkay: 'Okay', iBrave: 'Brave', iSilly: 'Silly',
      parentFeeling: '“It’s okay to feel worried. Shots can feel like a quick pinch. You can choose how to help your body feel calmer.”',
      pickFeeling: 'Choose a feeling card first.', feelingSet: 'Thank you for telling me how you feel.',

      waitTitle: 'Waiting room',
      waitIntro: 'Waiting can feel long. Let’s play a silly game while we wait.',
      drawButton: 'Draw a silly card',
      nextNurse: 'Go to the nurse room',
      drawFirst: 'Draw a silly card first.',
      sillyDrawn: 'Silly! Try it together.',
      yFindBlue: 'Find something blue', yAnimalSound: 'Make an animal sound', yCountChairs: 'Count the chairs',
      ySillyFace: 'Make a silly face', yIspy: 'I-spy something round', ySillyWalk: 'Do a silly walk',

      nurseTitle: 'Nurse room',
      nurseIntro: 'The helper says: “Clean, quick pinch, bandage, done.” You don’t have to watch. You can count or look at me.',
      nurseNurseIntro: 'You are the nurse. Show the helper: clean, quick pinch, bandage, done. You can count or look away.',
      calmLabel: 'Try a calm card from your kit',
      calmHint: 'You don’t have to be silent. Try your calm plan.',
      stepClean: '1. Clean', stepPoke: '2. Gentle poke', stepBandage: '3. Bandage', stepDone: '4. Done',
      cleanButton: 'Clean the plush’s arm',
      pokeButton: 'Gentle poke sticker',
      pokeNote: 'Only on the plush or toy — never on a person.',
      bandageLabel: 'Choose a bandage colour',
      bBlue: 'Blue', bRed: 'Red', bYellow: 'Yellow', bGreen: 'Green', bPurple: 'Purple',
      doneButton: 'I’m done',
      cleanFirst: 'Let’s clean first.', calmFirst: 'Try one calm card from your kit first.',
      pokeFirst: 'Try the gentle poke on the plush first.', bandageFirst: 'Choose a bandage colour first.',
      cleaned: 'Clean!', calmUsed: 'Calm card tried — +1 bravery token.', calmAgain: 'That calm card is already in use — you can use it again any time.',
      pokeDone: 'Gentle poke done. If it feels like a pinch, your calm card helps.', bandageSet: 'Bandage on!',
      finished: 'Adventure complete. You tried your calm plan.',
      answerStop: 'You can say “stop” or “pause”.',

      rewardTitle: 'Brave reward',
      rewardIntro: 'You tried your calm plan — that is brave. Crying is okay too.',
      helpedLabel: 'Calm cards tried',
      planLabel: 'My real-visit plan',
      planPatient: 'Patient', planCoping: 'My calm cards', planComfort: 'Comfort item', planBandage: 'Bandage',
      planTokens: 'Bravery tokens',
      debrief1: 'What helped you today?',
      debrief2: 'What will you choose at the real clinic?',
      playAgain: 'Play again',
      guide2: 'Grown-up guide',
      savedPlan: 'Plan card saved on this device.',
      badge: 'Brave badge earned! You tried your calm plan.',

      pauseTitle: 'Pause',
      pauseBody: 'You can stop or take a breath. Nothing here is a race.',
      breathe: 'Breathe in… breathe out…',
      continue: 'Continue',
      stopForNow: 'Stop for now',
      pauseToken: 'You asked for a pause — that is a brave choice. +1 token.',

      guideTitle: 'For the grown-up',
      guideSub: 'Brave Shot Quest — how to use it gently',
      guideBody: `
        <h3>Before you play</h3>
        <ul>
          <li>Tell your child honestly about the real visit <strong>before</strong> playing. This is practice, not a surprise or a trick.</li>
          <li>Practice 1–2 days before a visit, not in the middle of a meltdown.</li>
          <li>Use only pretend equipment on a plush or toy. <strong>No real needles. Never pretend-inject into a person.</strong></li>
          <li>Your child can pause or stop at any time. If they get distressed, pause and cuddle; do not force completion.</li>
          <li>Do not promise “it won’t hurt”, hide the needle, or treat crying as bad. Shots can feel like a quick pinch.</li>
        </ul>
        <h3>Scripts to use</h3>
        <ul>
          <li>“Today Fluffy is getting a medicine shot. You’re the brave helper.”</li>
          <li>“Shots can feel like a quick pinch. You can choose how to help your body feel calmer.”</li>
          <li>“You can say stop or pause. We’ll take a breath together.”</li>
          <li>“Crying is okay. Brave means trying your calm plan, not being silent.”</li>
          <li>“You don’t have to watch. You can count or look at me.”</li>
        </ul>
        <h3>After the game</h3>
        <p>Ask: “What helped? What will you choose at the real clinic?” Save the plan card: your calm cards, comfort item and bandage colour. Tokens are given for trying a calm card or asking for a pause — never for “not crying”.</p>
        <h3>Variations</h3>
        <ul>
          <li><strong>Role reversal:</strong> let the child be the nurse; the plush is the patient.</li>
          <li><strong>Waiting room only:</strong> just use the calm cards and I-spy while waiting.</li>
          <li><strong>Education option:</strong> add one light card about germs and medicine helpers, without frightening detail.</li>
        </ul>`
    },
    zh: {
      title: '勇敢的一针',
      menu: '菜单',
      lead: '诊所小冒险',
      tokens: '勇敢贴纸',
      pause: '暂停',
      stageStart: '选病人',
      stageKit: '准备冷静包',
      stageCheckin: '登记',
      stageWaiting: '候诊室',
      stageNurse: '护士室',
      stageReward: '勇敢奖励',
      stepOf: '第 {n} 步，共 6 步',

      startTitle: '勇敢的一针 · 诊所小冒险',
      startIntro: '今天你的玩偶要打一针“假装的药”。你是勇敢的小帮手。随时可以暂停或停下来。',
      startSafety: '只是假装——没有真针头。只在玩偶上练习，绝不在人身上假装打针。',
      patientLabel: '今天谁当病人？',
      roleLabel: '今天你是谁？',
      roleHelper: '勇敢小帮手',
      roleNurse: '小护士',
      helperScript: '“今天 {name} 要打一针药。你是勇敢的小帮手。”',
      nurseScript: '“今天你是小护士，{name} 是病人。你可以教小帮手怎么做。”',
      startButton: '开始冒险',
      guideButton: '给大人看的指南',
      pFluffy: '毛毛', pBunny: '兔兔', pBear: '小熊',

      kitTitle: '准备冷静包',
      kitIntro: '选 2 张冷静卡试一试，再选 1 个安慰物品。选什么都不算错。',
      copingLabel: '冷静卡（选 2 张）',
      comfortLabel: '安慰物品（选 1 个）',
      next: '下一步',
      pickTwo: '请选 2 张冷静卡。',
      pickComfort: '请选 1 个安慰物品。',
      notInKit: '这张冷静卡这次没放进你的冷静包。',
      cardAdded: '冷静卡放好了。', cardRemoved: '冷静卡放回去了。', comfortSet: '安慰物品放好了。',

      cBreath: '慢慢吹 3 口气', cSqueeze: '捏紧玩偶', cCount: '数 1 到 5',
      cIspy: '我找一找', cSong: '唱傻傻的歌', cLookaway: '看向别处', cHand: '握住大人的手',
      fBlanket: '小毯子', fToy: '最爱的玩具', fPillow: '小枕头', fHand: '大人的手',

      checkTitle: '登记处',
      checkIntro: '你现在是什么感觉？什么感觉都可以。',
      feelingLabel: '选一张感觉卡',
      iScared: '害怕', iWorried: '担心', iOkay: '还好', iBrave: '勇敢', iSilly: '想搞笑',
      parentFeeling: '“会担心没关系。打针可能像被轻轻掐一下。你可以选一个办法，让身体舒服一点。”',
      pickFeeling: '先选一张感觉卡。', feelingSet: '谢谢你告诉我你的感觉。',

      waitTitle: '候诊室',
      waitIntro: '等待可以有点久。我们趁现在玩一个傻傻的小游戏。',
      drawButton: '抽一张搞笑卡',
      nextNurse: '去护士室',
      drawFirst: '先抽一张搞笑卡。',
      sillyDrawn: '好搞笑！一起做一做。',
      yFindBlue: '找一个蓝色的东西', yAnimalSound: '学一种动物叫', yCountChairs: '数一数椅子',
      ySillyFace: '做一个鬼脸', yIspy: '我找圆圆的东西', ySillyWalk: '走几步搞笑步',

      nurseTitle: '护士室',
      nurseIntro: '小帮手说：“擦干净、轻轻一下、贴创可贴、完成。”你可以不看，可以数数或看我。',
      nurseNurseIntro: '你是小护士。教小帮手：擦干净、轻轻一下、贴创可贴、完成。你可以数数或看别处。',
      calmLabel: '试一张冷静包里的卡',
      calmHint: '不一定要安静。试试你的冷静计划。',
      stepClean: '1. 擦干净', stepPoke: '2. 轻轻一下', stepBandage: '3. 创可贴', stepDone: '4. 完成',
      cleanButton: '擦干净玩偶的手臂',
      pokeButton: '轻轻一下贴纸',
      pokeNote: '只在玩偶或玩具上——绝不在人身上。',
      bandageLabel: '选一个创可贴颜色',
      bBlue: '蓝色', bRed: '红色', bYellow: '黄色', bGreen: '绿色', bPurple: '紫色',
      doneButton: '我完成了',
      cleanFirst: '我们先擦干净。', calmFirst: '先试一张冷静包里的卡。',
      pokeFirst: '先在玩偶上轻轻试一下。', bandageFirst: '先选一个创可贴颜色。',
      cleaned: '擦干净了！', calmUsed: '试了一张冷静卡——+1 勇敢贴纸。', calmAgain: '这张冷静卡已经在用了——可以随时再用。',
      pokeDone: '轻轻一下完成了。如果觉得像被掐一下，你的冷静卡会帮忙。', bandageSet: '创可贴贴好了！',
      finished: '冒险完成。你试过自己的冷静计划了。',
      answerStop: '你可以说“停”或“暂停”。',

      rewardTitle: '勇敢奖励',
      rewardIntro: '你试过自己的冷静计划——这就是勇敢。哭也没关系。',
      helpedLabel: '试过的冷静卡',
      planLabel: '我的真诊所计划卡',
      planPatient: '病人', planCoping: '我的冷静卡', planComfort: '安慰物品', planBandage: '创可贴',
      planTokens: '勇敢贴纸',
      debrief1: '今天什么帮到了你？',
      debrief2: '去真诊所时你想选什么？',
      playAgain: '再玩一次',
      guide2: '给大人看的指南',
      savedPlan: '计划卡已保存在这台设备上。',
      badge: '勇敢徽章到手！你试了自己的冷静计划。',

      pauseTitle: '暂停',
      pauseBody: '你可以停下来，或者一起呼吸。这里不是比赛。',
      breathe: '吸气……呼气……',
      continue: '继续',
      stopForNow: '先停在这里',
      pauseToken: '你要求暂停了——这是勇敢的选择。+1 贴纸。',

      guideTitle: '给大人看的指南',
      guideSub: '勇敢的一针——怎样温和地使用',
      guideBody: `
        <h3>开始之前</h3>
        <ul>
          <li>在开始之前，<strong>如实</strong>告诉孩子真诊所会发生什么。这是练习，不是惊喜，也不是骗他。</li>
          <li>提前 1–2 天练习，不要在孩子情绪崩溃时练习。</li>
          <li>只使用玩偶或玩具假装。<strong>不要用真针头。绝不在人身上假装打针。</strong></li>
          <li>孩子可以随时暂停或停止。如果他难过，就暂停、抱一抱，不要强迫完成。</li>
          <li>不要承诺“不会痛”、不要藏起针头、不要把哭当成不好。打针可能像被轻轻掐一下。</li>
        </ul>
        <h3>可以这样说</h3>
        <ul>
          <li>“今天毛毛要打一针药。你是勇敢的小帮手。”</li>
          <li>“打针可能像被轻轻掐一下。你可以选一个办法，让身体舒服一点。”</li>
          <li>“你可以说停或暂停。我们一起呼吸。”</li>
          <li>“哭也没关系。勇敢是试着用自己的冷静计划，不是不出声。”</li>
          <li>“你可以不看。你可以数数，或者看着我。”</li>
        </ul>
        <h3>游戏之后</h3>
        <p>问：“什么帮到了你？去真诊所时你想选什么？”保存计划卡：冷静卡、安慰物品和创可贴颜色。贴纸是给“试了冷静卡”或“要求暂停”的——不是奖励“没哭”。</p>
        <h3>其他玩法</h3>
        <ul>
          <li><strong>角色互换：</strong>让孩子当小护士，玩偶当病人。</li>
          <li><strong>只在候诊室玩：</strong>只用冷静卡和我找一找。</li>
          <li><strong>轻量科普：</strong>可以加一张关于细菌和药物小帮手的卡，但不要讲得吓人。</li>
        </ul>`
    }
  };

  /* card labels */
  const LABELS = {
    pFluffy: ['Fluffy', '毛毛'], pBunny: ['Bunny', '兔兔'], pBear: ['Bear', '小熊'],
    cBreath: ['Blow 3 slow breaths', '慢慢吹 3 口气'],
    cSqueeze: ['Squeeze the plush', '捏紧玩偶'],
    cCount: ['Count 1–5', '数 1 到 5'],
    cIspy: ['I-spy', '我找一找'],
    cSong: ['Silly song', '唱傻傻的歌'],
    cLookaway: ['Look away', '看向别处'],
    cHand: ['Hold a hand', '握住大人的手'],
    fBlanket: ['Soft blanket', '小毯子'], fToy: ['Favourite toy', '最爱的玩具'],
    fPillow: ['Little pillow', '小枕头'], fHand: ['Grown-up’s hand', '大人的手'],
    iScared: ['Scared', '害怕'], iWorried: ['Worried', '担心'], iOkay: ['Okay', '还好'],
    iBrave: ['Brave', '勇敢'], iSilly: ['Silly', '想搞笑'],
    bBlue: ['Blue', '蓝色'], bRed: ['Red', '红色'], bYellow: ['Yellow', '黄色'],
    bGreen: ['Green', '绿色'], bPurple: ['Purple', '紫色'],
    yFindBlue: ['Find something blue', '找一个蓝色的东西'],
    yAnimalSound: ['Make an animal sound', '学一种动物叫'],
    yCountChairs: ['Count the chairs', '数一数椅子'],
    ySillyFace: ['Make a silly face', '做一个鬼脸'],
    yIspy: ['I-spy something round', '我找圆圆的东西'],
    ySillyWalk: ['Do a silly walk', '走几步搞笑步']
  };
  Object.keys(LABELS).forEach(k => { DICT.en[k] = LABELS[k][0]; DICT.zh[k] = LABELS[k][1]; });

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
    if (ht) ht.textContent = t('guideTitle');
    const hs = document.getElementById('help-sub');
    if (hs) hs.textContent = t('guideSub');
    const hb = document.getElementById('help-body');
    if (hb) hb.innerHTML = DICT[lang].guideBody;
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
