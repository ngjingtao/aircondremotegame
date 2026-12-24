/* shared/playlab.js — small overlay shell for bespoke Play games */
window.ARG = window.ARG || {};

(function () {
  const NS = 'http://www.w3.org/2000/svg';
  let current = null;

  function track(section, label) {
    try { document.dispatchEvent(new CustomEvent('arg:section', { detail: { section, label } })); } catch (e) {}
  }

  function close() {
    if (current && current.ov) current.ov.hidden = true;
    current = null;
    if (ARG.voice) ARG.voice.stop();
    track('page', 'Page');
  }

  function open(opts) {
    close();
    const ov = document.createElement('div');
    ov.className = 'overlay playlab-overlay';
    ov.hidden = false;
    ov.innerHTML =
      '<div class="playlab-card" role="dialog" aria-modal="true">' +
        '<div class="playlab-head"><h2></h2><button class="playlab-close" type="button" aria-label="Close">×</button></div>' +
        '<p class="playlab-sub"></p>' +
        '<div class="playlab-body"></div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('h2').textContent = opts.title || '';
    ov.querySelector('.playlab-sub').textContent = opts.sub || '';
    const body = ov.querySelector('.playlab-body');
    const api = {
      ov, body, close,
      finish(text, sticker) {
        let done = body.querySelector('.playlab-done');
        if (!done) {
          done = document.createElement('div');
          done.className = 'playlab-done';
          ov.querySelector('.playlab-card').appendChild(done);
        }
        done.textContent = text;
        done.hidden = false;
        if (sticker && ARG.progress) ARG.progress.award(sticker, 3);
        if (ARG.audio && ARG.audio.cheer) ARG.audio.cheer();
        if (ARG.voice) { ARG.voice.stop(); ARG.voice.speak(text); }
      },
      sound(name) {
        if (ARG.audio && typeof ARG.audio[name] === 'function') ARG.audio[name]();
        else if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
      }
    };
    ov.querySelector('.playlab-close').addEventListener('click', close);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    current = api;
    track('play', 'Play');
    if (ARG.voice) ARG.voice.stop();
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
    const b = document.createElement('button');
    b.id = 'btn-play';
    b.className = 'tb-btn';
    b.textContent = '▶';
    b.title = 'Play';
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
