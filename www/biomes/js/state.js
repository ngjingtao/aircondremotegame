/* biomes/js/state.js — six steps: what a biome is, then five biomes */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const STEPS = [
    {
      scene: 'intro', title: 's1t', fact: 's1f',
      words: [{ term: 'wBiome', def: 'wBiomeD' }, { term: 'wClimate', def: 'wClimateD' }]
    },
    {
      scene: 'desert', title: 's2t', fact: 's2f',
      words: [{ term: 'wDesert', def: 'wDesertD' }, { term: 'wAdaptation', def: 'wAdaptationD' }]
    },
    {
      scene: 'forest', title: 's3t', fact: 's3f',
      words: [{ term: 'wForest', def: 'wForestD' }, { term: 'wCanopy', def: 'wCanopyD' }]
    },
    {
      scene: 'grassland', title: 's4t', fact: 's4f',
      words: [{ term: 'wGrassland', def: 'wGrasslandD' }, { term: 'wSavanna', def: 'wSavannaD' }]
    },
    {
      scene: 'tundra', title: 's5t', fact: 's5f',
      words: [{ term: 'wTundra', def: 'wTundraD' }, { term: 'wPermafrost', def: 'wPermafrostD' }]
    },
    {
      scene: 'aquatic', title: 's6t', fact: 's6f',
      words: [{ term: 'wAquatic', def: 'wAquaticD' }, { term: 'wCoral', def: 'wCoralD' }]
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
