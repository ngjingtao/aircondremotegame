/* telegraph/js/panel.js — word, current letter and tape */
window.ARG = window.ARG || {};

ARG.panel = (function () {
  const T = () => ARG.i18n.t;
  let els = {}, onAction = null, lastFact = '';

  function $(id) { return document.getElementById(id); }
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function sym(c) { return c === '.' ? '·' : '—'; }
  function codeStr(w) { return w.split('').map(ch => ARG.sim.MORSE[ch] || '').join(' '); }

  function build(handler) {
    onAction = handler;
    els.fact = $('tg-fact');
    els.word = $('tg-word');
    els.meaning = $('tg-meaning');
    els.letter = $('tg-letter');
    els.code = $('tg-code');
    els.letters = $('tg-letters');
    els.round = $('tg-round');
    els.tape = $('tg-tape');
    els.feedback = $('tg-feedback');
    els.score = $('hud-score');
    els.hudRound = $('hud-round');
    els.result = $('tg-result');
    els.stars = $('tg-stars');
    els.resText = $('tg-res-text');
    els.chart = $('tg-chart');

    if (els.chart) {
      els.chart.innerHTML = ARG.sim.WORDS.map(w =>
        '<span title="' + w.w + '"><b>' + w.w + '</b><i>' + codeStr(w.w) + '</i></span>'
      ).join('');
    }

    const ctl = $('ctl');
    if (ctl) {
      ctl.addEventListener('pointerdown', ev => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
        if (!b) return;
        ev.preventDefault();
        if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
        b.classList.add('pressed');
        setTimeout(() => b.classList.remove('pressed'), 130);
        onAction(b.dataset.action, b);
      });
    }
  }

  function render() {
    const S = ARG.sim.s;
    const t = T();
    const w = ARG.sim.word();
    const ch = ARG.sim.letter();

    const fk = ARG.sim.factKey();
    if (fk !== lastFact) { lastFact = fk; setText(els.fact, t(fk)); }

    setText(els.word, w.w);
    setText(els.meaning, ARG.i18n.lang === 'en' ? '' : w.zh);
    setText(els.letter, ch);
    setText(els.code, (S.hint || S.feedbackOk) ? ARG.sim.code().split('').map(sym).join(' ') : '? ? ?');

    if (els.letters) {
      els.letters.innerHTML = w.w.split('').map((c, i) => {
        const state = i < S.li ? ' done' : (i === S.li ? ' current' : '');
        return '<span class="wletter' + state + '">' + c + '</span>';
      }).join('');
    }

    setText(els.round, Math.min(S.wi + 1, S.words.length) + ' / ' + S.words.length);
    setText(els.hudRound, Math.min(S.wi + 1, S.words.length) + ' / ' + S.words.length);
    setText(els.score, String(S.score));

    if (els.tape) {
      els.tape.innerHTML = S.input ? S.input.split('').map(c =>
        '<span class="mark ' + (c === '.' ? 'dot' : 'dash') + '"></span>'
      ).join('') : '<span class="tape-empty">—</span>';
    }

    if (els.feedback) {
      els.feedback.textContent = S.feedback ? t(S.feedback) : '';
      els.feedback.className = 'feedback' + (S.feedback ? (S.feedbackOk ? ' ok' : ' no') : '');
    }

    if (els.result) els.result.hidden = !S.done;
    if (S.done) {
      const st = ARG.sim.stars();
      setText(els.stars, '★★★☆☆☆'.slice(3 - st, 6 - st));
      setText(els.resText, t('resultText').replace('{s}', S.score).replace('{n}', S.words.length).replace('{m}', S.mistakes));
    }
  }

  return { build, render, refresh() { lastFact = ''; } };
})();
