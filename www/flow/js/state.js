/* flow/js/state.js — why blood flows and why we breathe */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'flow', title: 's1t', fact: 's1f',
      words: [{ term: 'wTransport', def: 'wTransportD' }, { term: 'wWaste', def: 'wWasteD' }]
    },
    {
      scene: 'vessels', title: 's2t', fact: 's2f',
      words: [{ term: 'wArtery', def: 'wArteryD' }, { term: 'wVein', def: 'wVeinD' }]
    },
    {
      scene: 'breathe', title: 's3t', fact: 's3f',
      words: [{ term: 'wOxygen', def: 'wOxygenD' }, { term: 'wCarbonDioxide', def: 'wCarbonDioxideD' }]
    },
    {
      scene: 'airway', title: 's4t', fact: 's4f',
      words: [{ term: 'wTrachea', def: 'wTracheaD' }, { term: 'wBronchi', def: 'wBronchiD' }]
    },
    {
      scene: 'diaphragm', title: 's5t', fact: 's5f',
      words: [{ term: 'wDiaphragm', def: 'wDiaphragmD' }, { term: 'wInhale', def: 'wInhaleD' }]
    },
    {
      scene: 'alveoli', title: 's6t', fact: 's6f',
      words: [{ term: 'wAlveoli', def: 'wAlveoliD' }, { term: 'wCapacity', def: 'wCapacityD' }]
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
