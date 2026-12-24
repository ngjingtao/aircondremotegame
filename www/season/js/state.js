/* season/js/state.js — day, night and the seasons */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'daynight', title: 's1t', fact: 's1f',
      words: [{ term: 'wRotation', def: 'wRotationD' }, { term: 'wDayNight', def: 'wDayNightD' }]
    },
    {
      scene: 'morning', title: 's2t', fact: 's2f',
      words: [{ term: 'wSunrise', def: 'wSunriseD' }, { term: 'wSunset', def: 'wSunsetD' }]
    },
    {
      scene: 'tilt', title: 's3t', fact: 's3f',
      words: [{ term: 'wAxis', def: 'wAxisD' }, { term: 'wRevolution', def: 'wRevolutionD' }]
    },
    {
      scene: 'equinox', title: 's4t', fact: 's4f',
      words: [{ term: 'wEquinox', def: 'wEquinoxD' }, { term: 'wEquator', def: 'wEquatorD' }]
    },
    {
      scene: 'summer', title: 's5t', fact: 's5f',
      words: [{ term: 'wSolstice', def: 'wSolsticeD' }, { term: 'wTropicCancer', def: 'wTropicCancerD' }]
    },
    {
      scene: 'winter', title: 's6t', fact: 's6f',
      words: [{ term: 'wTropicCapricorn', def: 'wTropicCapricornD' }, { term: 'wPolarDay', def: 'wPolarDayD' }]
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
