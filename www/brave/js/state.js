/* brave/js/state.js — Brave Shot Quest cooperative clinic adventure */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const PATIENTS = [
    { id: 'fluffy', icon: '🧸' },
    { id: 'bunny', icon: '🐰' },
    { id: 'bear', icon: '🐻' }
  ];
  const COPING = [
    { id: 'breath', icon: '🌬️' },
    { id: 'squeeze', icon: '🧸' },
    { id: 'count', icon: '🖐️' },
    { id: 'ispy', icon: '👀' },
    { id: 'song', icon: '🎵' },
    { id: 'lookaway', icon: '🙈' },
    { id: 'hand', icon: '🤝' }
  ];
  const FEELINGS = [
    { id: 'scared', icon: '😟' },
    { id: 'worried', icon: '😕' },
    { id: 'okay', icon: '🙂' },
    { id: 'brave', icon: '😎' },
    { id: 'silly', icon: '🤪' }
  ];
  const COMFORT = [
    { id: 'blanket', icon: '🧣' },
    { id: 'toy', icon: '🚗' },
    { id: 'pillow', icon: '🛏️' },
    { id: 'hand', icon: '🤝' }
  ];
  const SILLY = ['findBlue', 'animalSound', 'countChairs', 'sillyFace', 'ispy', 'sillyWalk'];
  const BANDAGES = ['blue', 'red', 'yellow', 'green', 'purple'];

  function fresh() {
    return {
      stage: 'start',
      patient: 'fluffy',
      role: 'helper',
      kit: [],
      comfort: '',
      feeling: '',
      silly: '',
      usedCoping: [],
      clean: false,
      poke: false,
      bandage: '',
      tokens: 0,
      pauseUsed: false,
      feedback: '',
      feedbackOk: true
    };
  }

  let S = fresh();

  function ok(key, good) { S.feedback = key; S.feedbackOk = good !== false; }
  function stage() { return S.stage; }
  function patient() { return PATIENTS.filter(p => p.id === S.patient)[0] || PATIENTS[0]; }

  function pickPatient(id) {
    if (S.stage !== 'start') return { sound: 'deny' };
    if (!PATIENTS.some(p => p.id === id)) return { sound: 'deny' };
    S.patient = id;
    ok('patientSet', true);
    return { sound: 'blip' };
  }

  function pickRole(role) {
    if (S.stage !== 'start') return { sound: 'deny' };
    S.role = role === 'nurse' ? 'nurse' : 'helper';
    ok('roleSet', true);
    return { sound: 'blip' };
  }

  function next() {
    if (S.stage === 'start') {
      S.stage = 'kit'; S.feedback = ''; return { sound: 'chime' };
    }
    if (S.stage === 'kit') {
      if (S.kit.length !== 2) { ok('pickTwo', false); return { sound: 'deny' }; }
      if (!S.comfort) { ok('pickComfort', false); return { sound: 'deny' }; }
      S.stage = 'checkin'; S.feedback = ''; return { sound: 'chime' };
    }
    if (S.stage === 'checkin') {
      if (!S.feeling) { ok('pickFeeling', false); return { sound: 'deny' }; }
      S.stage = 'waiting'; S.feedback = ''; return { sound: 'chime' };
    }
    if (S.stage === 'waiting') {
      if (!S.silly) { ok('drawFirst', false); return { sound: 'deny' }; }
      S.stage = 'nurse'; S.feedback = ''; return { sound: 'chime' };
    }
    if (S.stage === 'nurse') {
      if (!S.clean) { ok('cleanFirst', false); return { sound: 'deny' }; }
      if (!S.usedCoping.length) { ok('calmFirst', false); return { sound: 'deny' }; }
      if (!S.poke) { ok('pokeFirst', false); return { sound: 'deny' }; }
      if (!S.bandage) { ok('bandageFirst', false); return { sound: 'deny' }; }
      S.stage = 'reward';
      savePlan();
      ok('finished', true);
      return { sound: 'chime', say: true };
    }
    return { sound: 'blip' };
  }

  function toggleCoping(id) {
    if (S.stage !== 'kit') return { sound: 'deny' };
    if (!COPING.some(c => c.id === id)) return { sound: 'deny' };
    const i = S.kit.indexOf(id);
    if (i >= 0) { S.kit.splice(i, 1); ok('cardRemoved', true); return { sound: 'blip' }; }
    if (S.kit.length >= 2) { ok('pickTwo', false); return { sound: 'deny' }; }
    S.kit.push(id);
    ok('cardAdded', true);
    return { sound: 'blip' };
  }

  function chooseComfort(id) {
    if (S.stage !== 'kit') return { sound: 'deny' };
    if (!COMFORT.some(c => c.id === id)) return { sound: 'deny' };
    S.comfort = id;
    ok('comfortSet', true);
    return { sound: 'blip' };
  }

  function chooseFeeling(id) {
    if (S.stage !== 'checkin') return { sound: 'deny' };
    if (!FEELINGS.some(f => f.id === id)) return { sound: 'deny' };
    S.feeling = id;
    ok('feelingSet', true);
    return { sound: 'blip' };
  }

  function drawSilly() {
    if (S.stage !== 'waiting') return { sound: 'deny' };
    const pool = SILLY.filter(x => x !== S.silly);
    S.silly = pool[Math.floor(Math.random() * pool.length)];
    ok('sillyDrawn', true);
    return { sound: 'chime' };
  }

  function cleanHands() {
    if (S.stage !== 'nurse') return { sound: 'deny' };
    S.clean = true;
    ok('cleaned', true);
    return { sound: 'blip' };
  }

  function useCoping(id) {
    if (S.stage !== 'nurse') return { sound: 'deny' };
    if (S.kit.indexOf(id) < 0) { ok('notInKit', false); return { sound: 'deny' }; }
    if (S.usedCoping.indexOf(id) >= 0) { ok('calmAgain', true); return { sound: 'blip' }; }
    S.usedCoping.push(id);
    S.tokens++;
    ok('calmUsed', true);
    return { sound: 'chime' };
  }

  function poke() {
    if (S.stage !== 'nurse') return { sound: 'deny' };
    if (!S.clean) { ok('cleanFirst', false); return { sound: 'deny' }; }
    S.poke = true;
    ok('pokeDone', true);
    return { sound: 'blip' };
  }

  function chooseBandage(color) {
    if (S.stage !== 'nurse') return { sound: 'deny' };
    if (BANDAGES.indexOf(color) < 0) return { sound: 'deny' };
    if (!S.poke) { ok('pokeFirst', false); return { sound: 'deny' }; }
    S.bandage = color;
    ok('bandageSet', true);
    return { sound: 'blip' };
  }

  function askPause() {
    if (!S.pauseUsed) {
      S.pauseUsed = true;
      S.tokens++;
      ok('pauseToken', true);
    }
    return { sound: 'blip' };
  }

  function plan() {
    return {
      patient: S.patient,
      role: S.role,
      kit: S.kit.slice(),
      comfort: S.comfort,
      feeling: S.feeling,
      bandage: S.bandage,
      tokens: S.tokens
    };
  }

  function savePlan() {
    try {
      if (ARG.store) ARG.store.set('arg.bravePlan', JSON.stringify(plan()));
    } catch (e) {}
  }

  function reset() {
    S = fresh();
    return { sound: 'chime' };
  }

  const ACTIONS = {
    patient: (el) => pickPatient(el.dataset.id),
    role: (el) => pickRole(el.dataset.id),
    next,
    coping: (el) => toggleCoping(el.dataset.id),
    comfort: (el) => chooseComfort(el.dataset.id),
    feeling: (el) => chooseFeeling(el.dataset.id),
    silly: () => drawSilly(),
    clean: () => cleanHands(),
    calm: (el) => useCoping(el.dataset.id),
    poke: () => poke(),
    bandage: (el) => chooseBandage(el.dataset.id),
    pause: () => askPause(),
    reset
  };

  function press(action, el) {
    const fn = ACTIONS[action];
    if (!fn) return null;
    return fn(el || {}) || { sound: 'blip' };
  }

  return {
    get s() { return S; },
    press, reset, stage, patient, plan, savePlan,
    PATIENTS, COPING, FEELINGS, COMFORT, SILLY, BANDAGES,
    fresh: () => { S = fresh(); return S; }
  };
})();
