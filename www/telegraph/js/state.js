/* telegraph/js/state.js — send whole words with a real telegraph key */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.',
    H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.',
    O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-',
    V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..'
  };

  const WORDS = [
    { w: 'CAT', zh: '猫' },
    { w: 'DOG', zh: '狗' },
    { w: 'SUN', zh: '太阳' },
    { w: 'HAT', zh: '帽子' },
    { w: 'BIRD', zh: '鸟' }
  ];

  const DOT = 220;           // ms: shorter is a dot, longer a dash

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function fresh() {
    return {
      words: shuffle(WORDS).slice(0, 5),
      wi: 0, li: 0, input: '',
      score: 0, mistakes: 0,
      busy: false, done: false, hint: false,
      feedback: '', feedbackOk: false
    };
  }

  let S = fresh();

  function word() { return S.words[S.wi] || S.words[S.words.length - 1]; }
  function letter() { return word().w[S.li] || word().w[word().w.length - 1]; }
  function code() { return MORSE[letter()]; }
  function stars() {
    if (!S.done) return 0;
    if (S.mistakes === 0) return 3;
    if (S.mistakes <= 2) return 2;
    return 1;
  }

  function notify() {
    try { document.dispatchEvent(new CustomEvent('arg:telegraph')); } catch (e) {}
  }

  function nextWord() {
    S.wi++;
    S.li = 0;
    S.input = '';
    S.hint = false;
    S.feedback = '';
    S.busy = false;
    if (S.wi >= S.words.length) S.done = true;
    notify();
  }

  function completeWord() {
    S.score++;
    S.busy = true;
    S.feedback = 'wordRight';
    S.feedbackOk = true;
    setTimeout(() => {
      if (S.wi + 1 >= S.words.length) { S.done = true; S.busy = false; notify(); }
      else nextWord();
    }, 1100);
  }

  function completeLetter() {
    S.li++;
    S.input = '';
    S.busy = true;
    S.feedback = 'letterRight';
    S.feedbackOk = true;
    setTimeout(() => {
      if (S.done) return;
      S.busy = false;
      S.feedback = '';
      notify();
    }, 700);
  }

  function pressCode(c) {
    if (S.busy || S.done) return { sound: 'deny' };
    if (c !== '.' && c !== '-') return { sound: 'deny' };
    S.input += c;

    if (!code().startsWith(S.input)) {
      S.mistakes++;
      S.busy = true;
      S.feedback = 'wrong';
      S.feedbackOk = false;
      setTimeout(() => {
        if (S.done) return;
        S.input = '';
        S.busy = false;
        S.feedback = '';
        notify();
      }, 850);
      return { sound: 'warn', wrong: true };
    }

    if (S.input.length === code().length) {
      if (S.li + 1 >= word().w.length) completeWord();
      else completeLetter();
      return { sound: 'chime', ok: true };
    }

    S.feedback = 'keep';
    S.feedbackOk = true;
    return { sound: 'blip' };
  }

  function hint() {
    S.hint = true;
    return { sound: 'blip' };
  }

  function reset() {
    S = fresh();
    return { sound: 'chime' };
  }

  const ACTIONS = { hint, reset, code: (el) => pressCode(el && el.dataset ? el.dataset.code : '.') };

  function press(action, el) {
    const fn = ACTIONS[action];
    if (!fn) return null;
    return fn(el) || { sound: 'blip' };
  }

  function factKey() {
    if (S.done) return 'factDone';
    return 'factSend';
  }

  return {
    get s() { return S; },
    press, pressCode, reset, nextWord, word, letter, code, stars, factKey,
    WORDS, MORSE, DOT, fresh: () => { S = fresh(); return S; }
  };
})();
