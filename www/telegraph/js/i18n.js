/* telegraph/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Morse Telegraph',
      menu: 'Menu',
      lead: 'Telegraph office',
      hudScore: 'Words sent', hudRound: 'Word',
      target: 'Send this word',
      word: 'Word', letter: 'Letter', codeHint: 'Code',
      keyHint: 'Hold the brass key: a short press is a dot, a longer press is a dash. Each letter advances automatically.',
      hint: 'SHOW CODE', reset: 'NEW MESSAGE',
      tape: 'Paper tape', hold: 'Hold',
      factSend: 'Press the key and hold it. The circuit closes, the sounder clicks, and the marks go onto the tape. Send the whole word.',
      factDone: 'Message sent. The sounder clicked every letter, and the tape recorded the code.',
      keep: 'Keep going…',
      letterRight: 'Letter sent — next letter.',
      wordRight: 'Word sent!',
      wrong: 'That is not the code — send the letter again.',
      resultTitle: 'Message sent',
      resultText: 'You sent {s} of {n} words with {m} mistakes.',
      again: 'SEND AGAIN',
      toastDone: 'Telegraph badge earned!',
      helpTitle: 'The theory of the telegraph',
      helpSub: 'Coded electrical pulses along one wire',
      helpBody: `
        <h3>What a telegraph is</h3>
        <p>A telegraph turns a written message into short electrical pulses, sends them along a wire, and turns them back into clicks or marks at the far end. It was the first practical way to communicate faster than a person could travel.</p>
        <h3>1. The circuit</h3>
        <ol>
          <li>The sender's key is a switch. Pressing it closes the circuit.</li>
          <li>A battery pushes current through the line wire to the receiver.</li>
          <li>At the receiver, the current energises an electromagnet in the sounder.</li>
          <li>The magnet pulls an iron armature down — <strong>click</strong>.</li>
          <li>A spring pulls the armature back when the key is released — <strong>clack</strong>.</li>
        </ol>
        <h3>2. The code</h3>
        <p>Morse code is a <strong>variable-length code</strong>. Each letter is a sequence of short and long pulses: dot (·) and dash (—).</p>
        <ul>
          <li>dot = one unit of current</li>
          <li>dash = three units</li>
          <li>gap inside a letter = one unit</li>
          <li>gap between letters = three units</li>
          <li>gap between words = seven units</li>
        </ul>
        <p>In this game the key measures how long you hold it: under 220 ms is a dot, longer is a dash. The app advances letters for you; real operators inserted the timing gaps by hand.</p>
        <h3>3. Why it worked</h3>
        <p>Only two states are needed: current on or current off. That is robust over long, noisy wires. Repeaters and relays could re-send the pulses, and one wire could connect cities, then continents by undersea cable.</p>
        <h3>4. The network</h3>
        <p>Telegraph offices took a written telegram, sent it by key, and a receiving office wrote it down. Trained operators could read by ear at high speed. Samuel Morse and Alfred Vail demonstrated the commercial telegraph in 1844 between Washington and Baltimore; later systems added teleprinters and radio.</p>
        <h3>5. Limits</h3>
        <p>One message travels at a time on a wire, sending is manual, and operators need training. The telegraph still changed news, railways, business and war because it separated communication from transport.</p>`
    },
    zh: {
      title: '摩尔斯电报',
      menu: '菜单',
      lead: '电报室',
      hudScore: '已发送单词', hudRound: '单词',
      target: '发送这个单词',
      word: '单词', letter: '当前字母', codeHint: '电码',
      keyHint: '按住铜电键：短按是点，长按是划。每发完一个字母会自动进入下一个。',
      hint: '显示电码', reset: '新消息',
      tape: '纸条', hold: '按住',
      factSend: '按住电键，电路闭合，音响器发出咔嗒声，符号留在纸条上。把整个单词发完。',
      factDone: '消息发送完毕。音响器把每个字母都响了出来，纸条也记录了电码。',
      keep: '继续……',
      letterRight: '字母发出去了——下一个字母。',
      wordRight: '单词发送成功！',
      wrong: '电码不对——把这个字母重发一次。',
      resultTitle: '消息发送完毕',
      resultText: '你发送了 {s} / {n} 个单词，错了 {m} 次。',
      again: '再发一次',
      toastDone: '电报徽章到手！',
      helpTitle: '电报的原理',
      helpSub: '一根导线上的编码电流脉冲',
      helpBody: `
        <h3>电报是什么</h3>
        <p>电报把写下来的消息变成一串短促的电流脉冲，沿导线送到远处，再变回声响或纸带上的符号。它是第一种比人旅行更快的实用通信方式。</p>
        <h3>1. 电路</h3>
        <ol>
          <li>发送端的电键就是一个开关。按下就闭合电路。</li>
          <li>电池把电流沿线路送到接收端。</li>
          <li>接收端的电流让音响器里的电磁铁通电。</li>
          <li>电磁铁吸下铁衔铁——发出“嗒”。</li>
          <li>松开电键，弹簧把衔铁拉回——发出“哒”。</li>
        </ol>
        <h3>2. 电码</h3>
        <p>摩尔斯电码是一种<strong>变长编码</strong>。每个字母由短脉冲（点）和长脉冲（划）组成。</p>
        <ul>
          <li>点 = 1 个时间单位</li>
          <li>划 = 3 个时间单位</li>
          <li>字母内间隔 = 1 个单位</li>
          <li>字母之间 = 3 个单位</li>
          <li>单词之间 = 7 个单位</li>
        </ul>
        <p>这个游戏用电键按下的时间判断：少于 220 毫秒是点，更长是划。字母之间的间隔由程序自动处理；真实报务员要自己掌握节奏。</p>
        <h3>3. 为什么可靠</h3>
        <p>只需要两种状态：有电流和没电流。长导线、噪声和弱信号都不容易把它弄错。中继器和继电器可以重新发送脉冲，一根导线可以连接城市，后来还能通过海底电缆连接大洲。</p>
        <h3>4. 电报网络</h3>
        <p>电报局收到写好的电文，用键盘发出；接收局再抄下来。熟练的报务员能听声音高速抄收。1844 年，摩尔斯和维尔在华盛顿与巴尔的摩之间演示了商业电报；后来出现了电传打字机和无线电电报。</p>
        <h3>5. 局限</h3>
        <p>一根线一次只能发一条消息，发报靠人工，报务员需要训练。但电报把“通信”从“运输”中分离出来，改变了新闻、铁路、商业和战争。</p>`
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
