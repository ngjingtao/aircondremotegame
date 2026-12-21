/* gps/js/state.js — how GPS works */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'sat', title: 's1t', fact: 's1f',
      words: [{ term: 'wSatellite', def: 'wSatelliteD' }, { term: 'wConstellation', def: 'wConstellationD' }]
    },
    {
      scene: 'signal', title: 's2t', fact: 's2f',
      words: [{ term: 'wRadioWave', def: 'wRadioWaveD' }, { term: 'wEphemeris', def: 'wEphemerisD' }]
    },
    {
      scene: 'time', title: 's3t', fact: 's3f',
      words: [{ term: 'wSpeedOfLight', def: 'wSpeedOfLightD' }, { term: 'wTravelTime', def: 'wTravelTimeD' }]
    },
    {
      scene: 'trilat', title: 's4t', fact: 's4f',
      words: [{ term: 'wTrilateration', def: 'wTrilaterationD' }, { term: 'wSphere', def: 'wSphereD' }]
    },
    {
      scene: 'clock', title: 's5t', fact: 's5f',
      words: [{ term: 'wAtomicClock', def: 'wAtomicClockD' }, { term: 'wClockError', def: 'wClockErrorD' }]
    },
    {
      scene: 'use', title: 's6t', fact: 's6f',
      words: [{ term: 'wReceiver', def: 'wReceiverD' }, { term: 'wAccuracy', def: 'wAccuracyD' }]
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
