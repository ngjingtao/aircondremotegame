/* telegraph/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: 'Morse Telegraph',
      menu: 'Menu',
      lead: 'Telegraph office',
      hudScore: 'Sent', hudRound: 'Letter',
      target: 'Send this letter',
      round: 'Letter', codeHint: 'Code',
      keyHint: 'Press the key: a short tap is a dot, a longer press is a dash.',
      dot: 'DOT', dash: 'DASH', hint: 'SHOW CODE', reset: 'NEW MESSAGE',
      tape: 'Paper tape',
      factSend: 'Close the key, and current flows through the wire to the sounder. Short press = dot; long press = dash.',
      factDone: 'Message sent. The sounder clicked the code, and the tape recorded it.',
      keep: 'Keep going…',
      right: 'Correct — next letter!',
      wrong: 'Not that code — try again.',
      resultTitle: 'Message sent',
      resultText: 'You sent {s} of {n} letters with {m} mistakes.',
      again: 'SEND AGAIN',
      toastDone: 'Telegraph badge earned!',
      helpTitle: 'How the telegraph works',
      helpSub: 'One wire, a key and an electromagnet',
      helpBody: `
        <h3>The circuit</h3>
        <ol>
          <li>Press the key. Its lever closes an electrical circuit.</li>
          <li>Current flows from the battery through the wire to the sounder.</li>
          <li>Inside the sounder, the current energises an electromagnet.</li>
          <li>The magnet pulls an iron armature down — <strong>click</strong>.</li>
          <li>Release the key; the circuit opens, the spring pulls the armature back — <strong>clack</strong>.</li>
        </ol>
        <h3>Morse timing</h3>
        <ul>
          <li><code>dot</code> — short press.</li>
          <li><code>dash</code> — a press three times as long.</li>
          <li>Gap inside a letter: one dot-length.</li>
          <li>Gap between letters: three dot-lengths.</li>
          <li>Gap between words: seven dot-lengths.</li>
        </ul>
        <p>Samuel Morse and Alfred Vail demonstrated the commercial telegraph in 1844. Operators read the clicks by ear or copied the marks on paper tape. The same on/off idea later carried messages by radio.</p>
        <h3>Common letters</h3>
        <p><code>E .</code> <code>T -</code> <code>A .-</code> <code>S ...</code> <code>O ---</code> <code>H ....</code> <code>SOS ... --- ...</code></p>`
    },
    zh: {
      title: '摩尔斯电报',
      menu: '菜单',
      lead: '电报室',
      hudScore: '已发送', hudRound: '字母',
      target: '发送这个字母',
      round: '字母', codeHint: '电码',
      keyHint: '按键：短按是点，长按是划。',
      dot: '点', dash: '划', hint: '显示电码', reset: '新消息',
      tape: '纸条',
      factSend: '按下电键，电流沿导线流到音响器。短按是点，长按是划。',
      factDone: '消息发送完毕。音响器响出电码，纸条也记录下来。',
      keep: '继续……',
      right: '正确——下一个字母！',
      wrong: '电码不对——再试一次。',
      resultTitle: '消息发送完毕',
      resultText: '你发送了 {s} / {n} 个字母，错了 {m} 次。',
      again: '再发一次',
      toastDone: '电报徽章到手！',
      helpTitle: '电报怎样工作',
      helpSub: '一根导线、一个电键和一块电磁铁',
      helpBody: `
        <h3>电路</h3>
        <ol>
          <li>按下电键，杠杆闭合电路。</li>
          <li>电流从电池经过导线流到音响器。</li>
          <li>音响器里的电磁铁通电。</li>
          <li>电磁铁吸下铁衔铁——发出“嗒”。</li>
          <li>松开电键，电路断开，弹簧把衔铁拉回——发出“哒”。</li>
        </ol>
        <h3>摩尔斯的时间规则</h3>
        <ul>
          <li><code>点</code>——短按。</li>
          <li><code>划</code>——按的时间是点的三倍。</li>
          <li>字母内间隔：一个点的时间。</li>
          <li>字母之间：三个点的时间。</li>
          <li>单词之间：七个点的时间。</li>
        </ul>
        <p>1844 年，摩尔斯和维尔展示了商业电报。报务员用耳朵听“嗒哒”，或把符号抄在纸条上。后来同样的开/关思路又被无线电使用。</p>
        <h3>常见字母</h3>
        <p><code>E .</code> <code>T -</code> <code>A .-</code> <code>S ...</code> <code>O ---</code> <code>H ....</code> <code>SOS ... --- ...</code></p>`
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
