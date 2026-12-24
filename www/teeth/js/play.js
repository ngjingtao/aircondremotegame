/* teeth/js/play.js — direct brushing: drag the brush, remove plaque */
(function () {
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const SPOTS = [
    [104, 180], [126, 170], [152, 164], [180, 162], [208, 164], [234, 170], [258, 180],
    [104, 256], [128, 264], [154, 268], [180, 270], [206, 268], [232, 264], [258, 256],
    [138, 158], [204, 158], [138, 274], [204, 274],
    [154, 296], [184, 296]
  ];
  let svg = null, layer = null, brush = null, leftEl = null, doneEl = null;
  let spots = [], remaining = 0, brushing = false, finished = false;

  function t(k) { return ARG.i18n.t(k); }

  function point(ev) {
    if (!svg) return null;
    const ctm = svg.getScreenCTM && svg.getScreenCTM();
    if (ctm) {
      const p = svg.createSVGPoint();
      p.x = ev.clientX; p.y = ev.clientY;
      return p.matrixTransform(ctm.inverse());
    }
    const r = svg.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * 340, y: (ev.clientY - r.top) / r.height * 420 };
  }

  function buildPlaque() {
    if (!layer) return;
    layer.innerHTML = '';
    spots = [];
    remaining = SPOTS.length;
    SPOTS.forEach(([x, y], i) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x);
      c.setAttribute('cy', y);
      c.setAttribute('r', 7);
      c.setAttribute('class', 'plaque');
      c.dataset.i = String(i);
      layer.appendChild(c);
      spots.push({ el: c, x, y, gone: false });
    });
    if (leftEl) leftEl.textContent = String(remaining);
    if (doneEl) doneEl.hidden = true;
    finished = false;
  }

  function removeAt(x, y) {
    if (finished) return;
    let touched = false;
    spots.forEach(s => {
      if (s.gone) return;
      const dx = s.x - x, dy = s.y - y;
      if (dx * dx + dy * dy < 26 * 26) {
        s.gone = true;
        s.el.classList.add('gone');
        remaining--;
        touched = true;
      }
    });
    if (touched) {
      if (leftEl) leftEl.textContent = String(remaining);
      if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
    }
    if (remaining <= 0 && !finished) {
      finished = true;
      if (doneEl) {
        doneEl.hidden = false;
        doneEl.textContent = t('playDone');
      }
      if (ARG.progress) ARG.progress.award('teeth', 3);
      if (ARG.audio && ARG.audio.cheer) ARG.audio.cheer();
      if (ARG.voice) { ARG.voice.stop(); ARG.voice.speak(t('playDone')); }
    }
  }

  function move(ev) {
    if (!brush) return;
    const p = point(ev);
    if (!p) return;
    brush.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
    if (brushing) removeAt(p.x, p.y);
  }

  function track(section, label) {
    try { document.dispatchEvent(new CustomEvent('arg:section', { detail: { section, label } })); } catch (e) {}
  }

  function open() {
    const ov = $('play-overlay');
    if (!ov) return;
    if (!svg) svg = $('play-art');
    if (!layer) layer = $('plaque-layer');
    if (!brush) brush = $('play-brush');
    leftEl = $('play-left');
    doneEl = $('play-done');
    if (ARG.voice) ARG.voice.stop();
    buildPlaque();
    ov.hidden = false;
    brushing = false;
    track('play', 'Play');
    if (ARG.audio && ARG.audio.blip) ARG.audio.blip();
  }

  function close() {
    const ov = $('play-overlay');
    if (ov) ov.hidden = true;
    brushing = false;
    track('page', 'Page');
    if (ARG.voice) ARG.voice.stop();
  }

  function bind() {
    const btn = $('btn-play');
    if (btn) btn.addEventListener('click', open);
    const closeBtn = $('play-close');
    if (closeBtn) closeBtn.addEventListener('click', close);
    const reset = $('play-reset');
    if (reset) reset.addEventListener('click', () => { buildPlaque(); if (ARG.audio && ARG.audio.blip) ARG.audio.blip(); });
    const ov = $('play-overlay');
    if (ov) ov.addEventListener('click', e => { if (e.target === ov) close(); });

    if (!svg) svg = $('play-art');
    if (!layer) layer = $('plaque-layer');
    if (!brush) brush = $('play-brush');
    leftEl = $('play-left');
    doneEl = $('play-done');

    if (svg) {
      svg.addEventListener('pointerdown', ev => {
        brushing = true;
        try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
        ev.preventDefault();
        move(ev);
      });
      svg.addEventListener('pointermove', ev => {
        if (!brushing) return;
        ev.preventDefault();
        move(ev);
      });
      svg.addEventListener('pointerup', () => { brushing = false; });
      svg.addEventListener('pointercancel', () => { brushing = false; });
      svg.addEventListener('pointerleave', () => { brushing = false; });
    }

    document.addEventListener('arg:lang', () => {
      if (doneEl && !doneEl.hidden) doneEl.textContent = t('playDone');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

})();
