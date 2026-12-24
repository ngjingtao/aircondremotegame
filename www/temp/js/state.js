/* temp/js/state.js — what temperature is and reference temperatures */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'thermo', title: 's1t', fact: 's1f',
      words: [{ term: 'wTemperature', def: 'wTemperatureD' }, { term: 'wThermometer', def: 'wThermometerD' }]
    },
    {
      scene: 'ice', title: 's2t', fact: 's2f',
      words: [{ term: 'wFreezing', def: 'wFreezingD' }, { term: 'wCelsius', def: 'wCelsiusD' }]
    },
    {
      scene: 'room', title: 's3t', fact: 's3f',
      words: [{ term: 'wBodyTemp', def: 'wBodyTempD' }, { term: 'wRoom', def: 'wRoomD' }]
    },
    {
      scene: 'boil', title: 's4t', fact: 's4f',
      words: [{ term: 'wBoiling', def: 'wBoilingD' }, { term: 'wSteam', def: 'wSteamD' }]
    },
    {
      scene: 'hot', title: 's5t', fact: 's5f',
      words: [{ term: 'wLava', def: 'wLavaD' }, { term: 'wSun', def: 'wSunD' }]
    },
    {
      scene: 'cold', title: 's6t', fact: 's6f',
      words: [{ term: 'wAbsolute', def: 'wAbsoluteD' }, { term: 'wKelvin', def: 'wKelvinD' }]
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
