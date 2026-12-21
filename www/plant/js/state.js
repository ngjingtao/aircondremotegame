/* plant/js/state.js — how plants make oxygen */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'sun', title: 's1t', fact: 's1f',
      words: [{ term: 'wPhotosynthesis', def: 'wPhotosynthesisD' }, { term: 'wOxygen', def: 'wOxygenD' }]
    },
    {
      scene: 'leaf', title: 's2t', fact: 's2f',
      words: [{ term: 'wChlorophyll', def: 'wChlorophyllD' }, { term: 'wChloroplast', def: 'wChloroplastD' }]
    },
    {
      scene: 'inputs', title: 's3t', fact: 's3f',
      words: [{ term: 'wStomata', def: 'wStomataD' }, { term: 'wXylem', def: 'wXylemD' }]
    },
    {
      scene: 'split', title: 's4t', fact: 's4f',
      words: [{ term: 'wWater', def: 'wWaterD' }, { term: 'wLight', def: 'wLightD' }]
    },
    {
      scene: 'glucose', title: 's5t', fact: 's5f',
      words: [{ term: 'wGlucose', def: 'wGlucoseD' }, { term: 'wCalvin', def: 'wCalvinD' }]
    },
    {
      scene: 'ocean', title: 's6t', fact: 's6f',
      words: [{ term: 'wRespiration', def: 'wRespirationD' }, { term: 'wPhytoplankton', def: 'wPhytoplanktonD' }]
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
