/* ═══════════════════════════════════════════════════════════
   shared/lang.js — the language gate

   Chinese is the default. Tapping the language button opens a
   one-digit addition quiz with eight number buttons per question.
   A wrong answer moves to the next question; all five must be correct
   to unlock English for five minutes. A countdown runs, then the app
   returns to Chinese.

   Loaded after shared/store.js and before the page's i18n.
   ═══════════════════════════════════════════════════════════ */
window.ARG = window.ARG || {};

(function () {

  const NEED = 5;
  const OPTIONS = 8;
  const SECONDS = 300;
  const KEY = 'arg.enUntil';
  const store = ARG.store || { get: () => null, set: () => {} };

  let until = Number(store.get(KEY) || 0);
  if (!(until > Date.now())) {
    until = 0;
    store.set(KEY, '0');
    store.set('arg.lang', 'zh');
  } else {
    store.set('arg.lang', 'en');
  }

  let chip = null, quiz = null, qEl = null, optsEl = null, progEl = null, fbEl = null, retryEl = null;
  let correct = 0, answered = 0, a = 0, b = 0, busy = false, done = false, timer = 0;

  function active() { return until > Date.now(); }
  function remaining() { return Math.max(0, until - Date.now()); }
  function mmss(ms) {
    const s = Math.ceil(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  /* ─────────── countdown ─────────── */
  function ensureChip() {
    if (chip || !document.body) return;
    chip = document.createElement('div');
    chip.id = 'lang-timer';
    chip.className = 'lang-timer';
    chip.hidden = true;
    document.body.appendChild(chip);
  }
  function showChip() {
    ensureChip();
    if (!chip) return;
    chip.hidden = false;
    chip.textContent = 'EN · ' + mmss(remaining());
  }
  function hideChip() { if (chip) chip.hidden = true; }
  function tick() {
    clearTimeout(timer);
    if (!until) { hideChip(); return; }
    if (!active()) { switchToChinese(); return; }
    showChip();
    timer = setTimeout(tick, 1000);
  }

  /* ─────────── quiz ─────────── */
  function ensureQuiz() {
    if (quiz || !document.body) return;
    quiz = document.createElement('div');
    quiz.id = 'lang-quiz';
    quiz.className = 'overlay';
    quiz.hidden = true;
    quiz.innerHTML =
      '<div class="overlay-card lang-quiz-card" role="dialog" aria-modal="true" aria-labelledby="lang-quiz-title">' +
        '<h2 id="lang-quiz-title">数学小测验</h2>' +
        '<p class="lang-quiz-sub">每题 8 个数字选项。选错会进入下一题；5 题全对才能切换 English 5 分钟。</p>' +
        '<div class="lang-quiz-q" id="lang-quiz-question">…</div>' +
        '<div class="lang-quiz-options" id="lang-quiz-options"></div>' +
        '<div class="lang-quiz-progress" id="lang-quiz-progress">0 / 5</div>' +
        '<div class="lang-quiz-feedback" id="lang-quiz-feedback"></div>' +
        '<button class="lang-quiz-submit" id="lang-quiz-retry" type="button" hidden>再来一次</button>' +
        '<button class="lang-quiz-cancel" id="lang-quiz-close" type="button">取消</button>' +
      '</div>';
    document.body.appendChild(quiz);

    qEl = document.getElementById('lang-quiz-question');
    optsEl = document.getElementById('lang-quiz-options');
    progEl = document.getElementById('lang-quiz-progress');
    fbEl = document.getElementById('lang-quiz-feedback');
    retryEl = document.getElementById('lang-quiz-retry');

    if (optsEl) {
      optsEl.addEventListener('click', e => {
        const b = e.target && e.target.closest ? e.target.closest('[data-value]') : null;
        if (b) choose(+b.dataset.value);
      });
    }
    if (retryEl) retryEl.addEventListener('click', openQuiz);
    const close = document.getElementById('lang-quiz-close');
    if (close) close.addEventListener('click', closeQuiz);
    quiz.addEventListener('click', e => { if (e.target === quiz) closeQuiz(); });
  }

  function feedback(text, ok) {
    if (!fbEl) return;
    fbEl.textContent = text;
    fbEl.className = 'lang-quiz-feedback' + (ok ? ' ok' : '');
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function makeOptions(answer) {
    const out = [answer];
    while (out.length < OPTIONS) {
      const v = Math.floor(Math.random() * 19);   // 0…18
      if (out.indexOf(v) < 0) out.push(v);
    }
    return shuffle(out);
  }

  function renderOptions(answer) {
    if (!optsEl) return;
    optsEl.innerHTML = makeOptions(answer).map(v =>
      '<button class="lang-opt" data-value="' + v + '" type="button">' + v + '</button>'
    ).join('');
  }

  function newQuestion() {
    a = 1 + Math.floor(Math.random() * 9);
    b = 1 + Math.floor(Math.random() * 9);
    busy = false;
    if (qEl) qEl.textContent = a + ' + ' + b + ' = ?';
    if (progEl) progEl.textContent = correct + ' / ' + NEED;
    if (retryEl) retryEl.hidden = true;
    feedback('', true);
    renderOptions(a + b);
  }

  function choose(v) {
    if (busy || done) return;
    busy = true;
    if (optsEl) {
      const btns = optsEl.querySelectorAll('.lang-opt');
      Array.prototype.forEach.call(btns, b => { b.disabled = true; });
    }

    answered++;
    if (v === a + b) {
      correct++;
      feedback('✔ 对了！', true);
    } else {
      feedback('✘ 下一题。', false);
    }
    if (progEl) progEl.textContent = correct + ' / ' + NEED;

    if (answered >= NEED) {
      if (correct === NEED) {
        done = true;
        feedback('✔ 5 / 5 — 正在切换到 English…', true);
        setTimeout(pass, 700);
      } else {
        feedback('你答对了 ' + correct + ' / ' + NEED + '，要全部正确才能切换。再来一次。', false);
        if (retryEl) retryEl.hidden = false;
      }
      return;
    }

    setTimeout(newQuestion, 650);
  }

  function openQuiz() {
    ensureQuiz();
    if (!quiz) return;
    correct = 0;
    answered = 0;
    busy = false;
    done = false;
    if (progEl) progEl.textContent = '0 / ' + NEED;
    if (retryEl) retryEl.hidden = true;
    newQuestion();
    quiz.hidden = false;
  }

  function closeQuiz() {
    clearTimeout(timer);
    if (quiz) quiz.hidden = true;
  }

  /* ─────────── passing / timeout ─────────── */
  function pass() {
    until = Date.now() + SECONDS * 1000;
    store.set(KEY, String(until));
    store.set('arg.lang', 'en');
    if (quiz) quiz.hidden = true;

    if (ARG.i18n) { ARG.i18n.setLang('en'); ARG.i18n.apply(); }
    if (ARG.voice) ARG.voice.syncLang();
    document.dispatchEvent(new CustomEvent('arg:lang', { detail: { lang: 'en' } }));

    showChip();
    tick();

    setTimeout(() => { try { location.reload(); } catch (e) {} }, 150);
  }

  function switchToChinese() {
    until = 0;
    store.set(KEY, '0');
    store.set('arg.lang', 'zh');

    if (ARG.i18n) { ARG.i18n.setLang('zh'); ARG.i18n.apply(); }
    if (ARG.voice) ARG.voice.syncLang();
    document.dispatchEvent(new CustomEvent('arg:lang', { detail: { lang: 'zh' } }));

    hideChip();
    if (quiz) quiz.hidden = true;
  }

  function request() {
    if (active()) { switchToChinese(); return; }
    openQuiz();
  }

  function wrapI18n() {
    if (!ARG.i18n || ARG.i18n.__langGated) return;
    ARG.i18n.toggle = function () {
      request();
      return ARG.i18n.lang;
    };
    ARG.i18n.__langGated = true;
  }

  function init() {
    ensureChip();
    ensureQuiz();
    wrapI18n();
    if (until) { showChip(); tick(); } else hideChip();
  }

  ARG.langGate = {
    request, switchToChinese, active, remaining,
    need: NEED, options: OPTIONS, seconds: SECONDS
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(init, 0);

})();
