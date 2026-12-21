/* carwash/js/state.js — pump, pressure and the automatic car wash */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'dirt', title: 's1t', fact: 's1f',
      words: [{ term: 'wDirt', def: 'wDirtD' }, { term: 'wPaint', def: 'wPaintD' }]
    },
    {
      scene: 'pump', title: 's2t', fact: 's2f',
      words: [{ term: 'wPump', def: 'wPumpD' }, { term: 'wPressure', def: 'wPressureD' }]
    },
    {
      scene: 'rinse', title: 's3t', fact: 's3f',
      words: [{ term: 'wPreRinse', def: 'wPreRinseD' }, { term: 'wNozzle', def: 'wNozzleD' }]
    },
    {
      scene: 'soap', title: 's4t', fact: 's4f',
      words: [{ term: 'wDetergent', def: 'wDetergentD' }, { term: 'wBrush', def: 'wBrushD' }]
    },
    {
      scene: 'dry', title: 's5t', fact: 's5f',
      words: [{ term: 'wRinse', def: 'wRinseD' }, { term: 'wDry', def: 'wDryD' }]
    },
    {
      scene: 'auto', title: 's6t', fact: 's6f',
      words: [{ term: 'wSensor', def: 'wSensorD' }, { term: 'wRecycle', def: 'wRecycleD' }]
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
