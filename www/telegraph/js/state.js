/* telegraph/js/state.js — send Morse with a telegraph key */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const ROUNDS = [
    { letter: 'E', code: '.' },
    { letter: 'T', code: '-' },
    { letter: 'A', code: '.-' },
    { letter: 'S', code: '...' },
    { letter: 'O', code: '---' },
    { letter: 'H', code: '....' }
  ];

  const DOT = 220;           // ms: shorter is a dot, longer a dash

  function fresh() {
    return {
      i: 0, input: '', score: 0, mistakes: 0,
      busy: false, done: false, hint: false,
      feedback: '', feedbackOk: false
    };
  }

  let S = fresh();

  function round() { return ROUNDS[S.i] || ROUNDS[ROUNDS.length - 1]; }
  function code() { return round().code; }
  function stars() {
    if (!S.done) return 0;
    if (S.mistakes === 0) return 3;
    if (S.mistakes <= 2) return 2;
    return 1;
  }

  function next() {
    S.i++;
    S.input = '';
    S.hint = false;
    S.feedback = '';
    S.busy = false;
    if (S.i >= ROUNDS.length) { S.done = true; }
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
      }, 900);
      return { sound: 'warn', wrong: true };
    }

    if (S.input.length === code().length) {
      S.score++;
      S.busy = true;
      S.feedback = 'right';
      S.feedbackOk = true;
      setTimeout(() => {
        if (S.i + 1 >= ROUNDS.length) {
          S.done = true;
          S.busy = false;
        } else {
          next();
        }
      }, 850);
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

  const ACTIONS = {
    code: (el) => pressCode(el && el.dataset ? el.dataset.code : '.'),
    hint, reset,
    dot: () => pressCode('.'),
    dash: () => pressCode('-')
  };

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
    press, pressCode, reset, next, round, code, stars, factKey, ROUNDS, DOT,
    fresh: () => { S = fresh(); return S; }
  };
})();
