/* shared/playlab.js — small overlay shell for bespoke Play games */
window.ARG = window.ARG || {};

(function () {
  const NS = 'http://www.w3.org/2000/svg';
  let current = null;
  let lastFocus = null;

  function track(section, label) {
    try { document.dispatchEvent(new CustomEvent('arg:section', { detail: { section, label } })); } catch (e) {}
  }

  function close() {
    if (current && current.ov) current.ov.hidden = true;
    current = null;
    if (ARG.voice) ARG.voice.stop();
    track('page', 'Page');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function open(opts) {
    opts = opts || {};
    close();
    lastFocus = document.activeElement;
    const ov = document.createElement('div');
    ov.className = 'overlay playlab-overlay';
    ov.hidden = false;
    ov.innerHTML =
      '<div class="playlab-card" role="dialog" aria-modal="true" aria-labelledby="playlab-title" tabindex="-1">' +
        '<div class="playlab-head"><h2 id="playlab-title"></h2>' +
          '<button class="playlab-listen" type="button" aria-label="Listen">🔊</button>' +
          '<button class="playlab-close" type="button" aria-label="Close">×</button></div>' +
        '<p class="playlab-sub" role="button" tabindex="0"></p>' +
        '<div class="playlab-body"></div>' +
      '</div>';
    document.body.appendChild(ov);
    const titleEl = ov.querySelector('h2');
    const subEl = ov.querySelector('.playlab-sub');
    titleEl.textContent = opts.title || '';
    subEl.textContent = opts.sub || '';
    const body = ov.querySelector('.playlab-body');

    function say(text, el) {
      if (!ARG.voice) return;
      ARG.voice.stop();
      if (el) ARG.voice.speakIn(el, text);
      else ARG.voice.speak(text);
    }
    function instructions() {
      say(opts.narration || ((opts.title || '') + '. ' + (opts.sub || '')), subEl);
    }

    const api = {
      ov, body, close,
      say,
      read: say,
      feedback(text, el) { say(text, el || subEl); },
      finish(text, sticker) {
        let done = body.querySelector('.playlab-done');
        if (!done) {
          done = document.createElement('div');
          done.className = 'playlab-done';
          done.setAttribute('role', 'status');
          done.setAttribute('aria-live', 'polite');
          ov.querySelector('.playlab-card').appendChild(done);
        }
        done.textContent = text;
        done.hidden = false;
        if (sticker && ARG.progress) ARG.progress.award(sticker, 3);
        if (ARG.audio && ARG.audio.cheer) ARG.audio.cheer();
        say(text, done);
      },
      sound(name) {
        if (ARG.audio && typeof ARG.audio[name] === 'function') ARG.audio[name]();
        else if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
      }
    };
    ov.querySelector('.playlab-close').addEventListener('click', close);
    ov.querySelector('.playlab-listen').addEventListener('click', instructions);
    subEl.addEventListener('click', instructions);
    subEl.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); instructions(); }
    });
    function announceNote() {
      const done = body.querySelector('.playlab-done');
      if (done && !done.hidden) return;
      const note = body.querySelector('.playlab-note');
      if (note && note.textContent && note.textContent.trim()) say(note.textContent, note);
    }
    ov.addEventListener('click', e => {
      if (e.target === ov) { close(); return; }
      const b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (b && !b.classList.contains('playlab-close') && !b.classList.contains('playlab-listen')) announceNote();
    });
    /* Sliders read the result when the child lifts their finger, not on every
       tiny movement while dragging. */
    body.addEventListener('change', e => {
      if (e.target && e.target.type === 'range') announceNote();
    });
    ov.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    current = api;
    track('play', opts.title || 'Play');
    if (opts.silent !== true) instructions();
    const closeButton = ov.querySelector('.playlab-close');
    if (closeButton && closeButton.focus) closeButton.focus();
    return api;
  }

  function point(svg, ev) {
    const ctm = svg.getScreenCTM && svg.getScreenCTM();
    if (ctm) {
      const p = svg.createSVGPoint();
      p.x = ev.clientX; p.y = ev.clientY;
      return p.matrixTransform(ctm.inverse());
    }
    const r = svg.getBoundingClientRect();
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const w = (vb && vb.width) || 340, h = (vb && vb.height) || 320;
    return { x: (ev.clientX - r.left) / r.width * w, y: (ev.clientY - r.top) / r.height * h };
  }

  function button() {
    const bar = document.querySelector('#topbar .tb-buttons') || document.querySelector('.tb-buttons');
    if (!bar || document.getElementById('btn-play')) return;
    if (document.body && document.body.classList) document.body.classList.add('has-play');
    const b = document.createElement('button');
    b.id = 'btn-play';
    b.className = 'tb-btn';
    b.type = 'button';
    b.textContent = '▶';
    b.title = (ARG.i18n && ARG.i18n.lang === 'zh') ? '玩一玩' : 'Play';
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', () => {
      if (ARG.playOpen) ARG.playOpen();
    });
    bar.insertBefore(b, bar.firstChild);
  }

  ARG.playlab = { open, point, close, NS, button };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', button);
  else button();
  setTimeout(button, 0);
})();
