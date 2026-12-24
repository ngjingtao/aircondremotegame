/* quake/js/state.js — earthquakes */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'plates', title: 's1t', fact: 's1f',
      words: [{ term: 'wPlate', def: 'wPlateD' }, { term: 'wFault', def: 'wFaultD' }]
    },
    {
      scene: 'stress', title: 's2t', fact: 's2f',
      words: [{ term: 'wStress', def: 'wStressD' }, { term: 'wRupture', def: 'wRuptureD' }]
    },
    {
      scene: 'focus', title: 's3t', fact: 's3f',
      words: [{ term: 'wFocus', def: 'wFocusD' }, { term: 'wEpicenter', def: 'wEpicenterD' }]
    },
    {
      scene: 'waves', title: 's4t', fact: 's4f',
      words: [{ term: 'wPWave', def: 'wPWaveD' }, { term: 'wSWave', def: 'wSWaveD' }]
    },
    {
      scene: 'measure', title: 's5t', fact: 's5f',
      words: [{ term: 'wMagnitude', def: 'wMagnitudeD' }, { term: 'wSeismograph', def: 'wSeismographD' }]
    },
    {
      scene: 'safe', title: 's6t', fact: 's6f',
      words: [{ term: 'wAftershock', def: 'wAftershockD' }, { term: 'wDropCover', def: 'wDropCoverD' }]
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
