/* blood/js/state.js — six steps: blood and its cells */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'intro', title: 's1t', fact: 's1f',
      words: [{ term: 'wBlood', def: 'wBloodD' }, { term: 'wPlasma', def: 'wPlasmaD' }]
    },
    {
      scene: 'red', title: 's2t', fact: 's2f',
      words: [{ term: 'wRed', def: 'wRedD' }, { term: 'wHaemoglobin', def: 'wHaemoglobinD' }]
    },
    {
      scene: 'white', title: 's3t', fact: 's3f',
      words: [{ term: 'wWhite', def: 'wWhiteD' }, { term: 'wImmune', def: 'wImmuneD' }]
    },
    {
      scene: 'platelet', title: 's4t', fact: 's4f',
      words: [{ term: 'wPlatelet', def: 'wPlateletD' }, { term: 'wClot', def: 'wClotD' }]
    },
    {
      scene: 'plasma', title: 's5t', fact: 's5f',
      words: [{ term: 'wPlasma', def: 'wPlasmaD' }, { term: 'wNutrient', def: 'wNutrientD' }]
    },
    {
      scene: 'marrow', title: 's6t', fact: 's6f',
      words: [{ term: 'wMarrow', def: 'wMarrowD' }, { term: 'wAnaemia', def: 'wAnaemiaD' }]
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
