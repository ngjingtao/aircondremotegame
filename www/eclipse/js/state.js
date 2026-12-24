/* eclipse/js/state.js — eclipses and moon phases */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'shadows', title: 's1t', fact: 's1f',
      words: [{ term: 'wEclipse', def: 'wEclipseD' }, { term: 'wShadow', def: 'wShadowD' }]
    },
    {
      scene: 'phases', title: 's2t', fact: 's2f',
      words: [{ term: 'wPhase', def: 'wPhaseD' }, { term: 'wOrbit', def: 'wOrbitD' }]
    },
    {
      scene: 'solar', title: 's3t', fact: 's3f',
      words: [{ term: 'wSolarEclipse', def: 'wSolarEclipseD' }, { term: 'wPenumbra', def: 'wPenumbraD' }]
    },
    {
      scene: 'lunar', title: 's4t', fact: 's4f',
      words: [{ term: 'wLunarEclipse', def: 'wLunarEclipseD' }, { term: 'wBloodMoon', def: 'wBloodMoonD' }]
    },
    {
      scene: 'tilt', title: 's5t', fact: 's5f',
      words: [{ term: 'wTilt', def: 'wTiltD' }, { term: 'wNode', def: 'wNodeD' }]
    },
    {
      scene: 'safe', title: 's6t', fact: 's6f',
      words: [{ term: 'wEclipseGlasses', def: 'wEclipseGlassesD' }, { term: 'wPinhole', def: 'wPinholeD' }]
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
