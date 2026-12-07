/* teeth/js/state.js — six steps of brushing */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'ready', title: 's1t', fact: 's1f',
      words: [{ term: 'wFluoride', def: 'wFluorideD' }, { term: 'wBrush', def: 'wBrushD' }]
    },
    {
      scene: 'outer', title: 's2t', fact: 's2f',
      words: [{ term: 'wPlaque', def: 'wPlaqueD' }, { term: 'wGum', def: 'wGumD' }]
    },
    {
      scene: 'inner', title: 's3t', fact: 's3f',
      words: [{ term: 'wInner', def: 'wInnerD' }, { term: 'wGum', def: 'wGumD' }]
    },
    {
      scene: 'chew', title: 's4t', fact: 's4f',
      words: [{ term: 'wChew', def: 'wChewD' }, { term: 'wMolar', def: 'wMolarD' }]
    },
    {
      scene: 'tongue', title: 's5t', fact: 's5f',
      words: [{ term: 'wTongue', def: 'wTongueD' }, { term: 'wBacteria', def: 'wBacteriaD' }]
    },
    {
      scene: 'finish', title: 's6t', fact: 's6f',
      words: [{ term: 'wFloss', def: 'wFlossD' }, { term: 'wTwoMin', def: 'wTwoMinD' }]
    }
  ];

  const s = { step: 0, seenAll: false };

  function press(action, el) {
    if (ARG.lesson && ARG.lesson.press) return ARG.lesson.press(action, el);
    return false;
  }

  function tick() {}

  return { STEPS, s, press, tick };
})();
