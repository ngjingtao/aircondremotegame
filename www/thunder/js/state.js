/* thunder/js/state.js — why thunder happens */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'sound', title: 's1t', fact: 's1f',
      words: [{ term: 'wLightning', def: 'wLightningD' }, { term: 'wThunder', def: 'wThunderD' }]
    },
    {
      scene: 'charge', title: 's2t', fact: 's2f',
      words: [{ term: 'wCharge', def: 'wChargeD' }, { term: 'wStormCloud', def: 'wStormCloudD' }]
    },
    {
      scene: 'bolt', title: 's3t', fact: 's3f',
      words: [{ term: 'wLeader', def: 'wLeaderD' }, { term: 'wReturnStroke', def: 'wReturnStrokeD' }]
    },
    {
      scene: 'heat', title: 's4t', fact: 's4f',
      words: [{ term: 'wHeat', def: 'wHeatD' }, { term: 'wShockwave', def: 'wShockwaveD' }]
    },
    {
      scene: 'speed', title: 's5t', fact: 's5f',
      words: [{ term: 'wLightSpeed', def: 'wLightSpeedD' }, { term: 'wSoundSpeed', def: 'wSoundSpeedD' }]
    },
    {
      scene: 'safe', title: 's6t', fact: 's6f',
      words: [{ term: 'wSafety', def: 'wSafetyD' }, { term: 'wThunderRule', def: 'wThunderRuleD' }]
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
