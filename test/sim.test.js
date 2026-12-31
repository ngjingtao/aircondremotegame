/* ═══════════════════════════════════════════════════════════
   test/sim.test.js — checks the simulation numbers the README quotes

   The state models are pure logic, so they can be run headlessly in
   Node. Each one is loaded into a sandbox with a minimal window,
   then stepped and asserted. No test framework, no dependencies.
   ═══════════════════════════════════════════════════════════ */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const WWW = path.join(__dirname, '..', 'www');

let passed = 0, failed = 0;
const failures = [];

function check(label, actual, lo, hi, unit) {
  const ok = typeof actual === 'number' && actual >= lo && actual <= hi;
  if (ok) { passed++; console.log('  ok   ' + label.padEnd(52) + fmt(actual) + (unit || '')); }
  else {
    failed++;
    failures.push(label + ': got ' + fmt(actual) + ', expected ' + lo + '…' + hi);
    console.log('  FAIL ' + label.padEnd(52) + fmt(actual) + '  (want ' + lo + '…' + hi + ')');
  }
}
function eq(label, actual, want) {
  const ok = actual === want;
  if (ok) { passed++; console.log('  ok   ' + label.padEnd(52) + actual); }
  else { failed++; failures.push(label + ': got ' + actual + ', expected ' + want); console.log('  FAIL ' + label.padEnd(52) + actual + '  (want ' + want + ')'); }
}
function fmt(n) { return typeof n === 'number' ? (Math.round(n * 100) / 100) : String(n); }

/* load an activity's modules into a fake browser */
function load(app, files) {
  const sandbox = {
    console,
    performance: { now: () => Date.now() },
    setTimeout, clearTimeout, Math, Date, JSON, Number, String, Array, Object, isFinite, NaN, Infinity,
    navigator: { language: 'en' },
    localStorage: (() => {
      const m = {};
      return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
    })()
  };
  sandbox.window = sandbox;
  sandbox.document = {
    querySelectorAll: () => [],
    getElementById: () => null,
    addEventListener() {},
    removeEventListener() {},
    documentElement: {
      lang: '',
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false }
    }
  };
  vm.createContext(sandbox);

  const load = f => vm.runInContext(fs.readFileSync(path.join(WWW, f), 'utf8'), sandbox, { filename: f });
  load('shared/store.js');
  files.forEach(load);
  return sandbox.ARG;
}

function settle(sim, seconds, step) {
  const dt = step || 0.05;
  for (let i = 0; i < seconds / dt; i++) sim.tick(dt);
}
console.log('\n— Play Aircond —');
{
  const ARG = load('aircond', ['shared/progress.js', 'aircond/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;                    // fresh() swaps the object, so always re-read
  const settle = (s) => { for (let i = 0; i < s / 0.05; i++) sim.tick(0.05); };
  const set = (o) => { Object.assign(cur(), o); return cur(); };

  set({ setTemp: 25, fan: 'HIGH', roomTemp: 30, humidity: 62, outdoorTemp: 33 });
  settle(300);
  check('set 25 °C settles in the comfort band', sim.feelsLike(), 21, 27, ' °C');
  eq('  → mood is ok', sim.moodFor(sim.feelsLike()), 'ok');

  sim.fresh();
  set({ setTemp: 30, fan: 'HIGH', roomTemp: 30, humidity: 62, outdoorTemp: 33 });
  settle(300);
  eq('set 30 °C leaves him very hot', sim.moodFor(sim.feelsLike()), 'veryhot');

  sim.fresh();
  set({ setTemp: 16, fan: 'HIGH', roomTemp: 30, humidity: 62, outdoorTemp: 33 });
  settle(300);
  eq('set 16 °C leaves him cold', sim.moodFor(sim.feelsLike()), 'cold');

  sim.fresh();
  set({ setTemp: 24, fan: 'HIGH', roomTemp: 26, humidity: 70, outdoorTemp: 33, doorOpen: true });
  settle(300);
  check('open door defeats the aircon', cur().roomTemp, 27.5, 30, ' °C');

  /* the door must be closable by the player */
  sim.fresh();
  set({ doorOpen: true });
  sim.press('closedoor');
  eq('an open door can be closed by the player', !cur().doorOpen, true);

  /* the COOL key must reach every mode */
  sim.fresh();
  const seen = {};
  for (let i = 0; i < 6; i++) { sim.press('mode', { dataset: { mode: 'COOL' } }); seen[cur().mode] = true; }
  sim.press('mode', { dataset: { mode: 'DRY' } });
  seen[cur().mode] = true;
  eq('the mode key reaches COOL', !!seen.COOL, true);
  eq('  → and DRY', !!seen.DRY, true);
  eq('  → and HEAT', !!seen.HEAT, true);
  eq('  → and FAN', !!seen.FAN, true);

  /* challenge mode must reward rescuing him, not standing still */
  sim.fresh();
  set({ challenge: true, eventTimer: 9999, setTemp: 25, fan: 'HIGH', roomTemp: 25, humidity: 62, outdoorTemp: 33, mood: 'ok' });
  settle(45);
  check('idling in the comfort zone scores nothing', cur().score, 0, 0);

  sim.fresh();
  set({ challenge: true, eventTimer: 9999, setTemp: 25, fan: 'HIGH', roomTemp: 29, humidity: 62, outdoorTemp: 33, mood: 'hot' });
  settle(40);
  check('rescuing him scores', cur().score, 100, 1000);
  eq('  → and a rescue is recorded', cur().rescues >= 1, true);
  eq('  → and he ends up comfortable', cur().mood, 'ok');
}

console.log('\n— Play Aircond: missions —');
{
  const ARG = load('aircond', ['shared/progress.js', 'aircond/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  /* play a whole mission with one strategy and report how it ended */
  function play(n, strat, watchful) {
    sim.startMission(n);
    let t = 0;
    strat(cur(), t);
    while (!cur().result && t < 400) {
      sim.tick(0.05); t += 0.05;
      strat(cur(), t);
      if (watchful && cur().doorOpen) sim.press('closedoor');
    }
    return cur();
  }

  eq('there are three missions', ARG.sim.MISSIONS.length, 3);
  eq('the first one has no weather events', ARG.sim.MISSIONS[0].events.length, 0);
  /* every event a mission schedules must be a real event, at a real time */
  const badSched = [];
  ARG.sim.MISSIONS.forEach((m, i) => m.events.forEach(e => {
    if (typeof e.at !== 'number' || e.at <= 0 || e.at >= m.len) badSched.push(i + ':' + e.at);
    if (!ARG.sim.EVENTS.some(ev => ev.id === e.id)) badSched.push(i + ':' + e.id);
  }));
  eq('every scheduled event is real and inside the clock', badSched.join(' ') || 'none', 'none');

  /* a mission hands you an uncomfortable room and a running clock */
  sim.startMission(0);
  eq('a mission takes over the model', cur().mission, 0);
  eq('  → the clock is set to its length', cur().missionT, ARG.sim.MISSIONS[0].len);
  eq('  → and he does not start comfortable', cur().mood === 'ok', false);
  eq('  → and the power is already on', cur().power, true);
  settle(sim, 5);
  eq('  → the clock counts down', cur().missionT < ARG.sim.MISSIONS[0].len, true);
  check('  → and the meter is running', cur().energyWh, 0.01, 200, ' Wh');

  /* the goal: comfortable when the clock stops */
  const good = play(0, S => { S.mode = 'COOL'; S.setTemp = 25; S.fan = 'AUTO'; });
  eq('a sensible setting wins the mission', good.result, 'win');
  eq('  → and it pays at least one star', good.stars >= 1, true);

  const lazy = play(0, S => { S.mode = 'COOL'; S.setTemp = 30; });
  eq('an unreasonable setting loses it', lazy.result, 'lose');
  eq('  → with no stars', lazy.stars, 0);
  eq('  → and a reason it can name', lazy.failReason, 'failSetHigh');

  const off = play(0, S => { S.power = false; });
  eq('so does never switching it on', off.failReason, 'failPower');
  const fan = play(0, S => { S.mode = 'FAN'; });
  eq('and so does fan-only', fan.failReason, 'failFan');

  /* ── the trade-off ──
     blasting it cold gets the room right but costs the energy star, while the
     thrifty setting keeps the star — that is the whole design */
  const blast = play(0, S => { S.mode = 'COOL'; S.setTemp = 20; S.fan = 'HIGH'; S.turbo = 'TURBO'; });
  const thrift = play(0, S => { S.mode = 'COOL'; S.setTemp = 26; S.fan = 'LOW'; S.eco = true; });
  eq('blasting it cold burns more power', blast.energyWh > thrift.energyWh * 2, true);
  eq('  → so it loses the energy star', blast.stars < 3, true);
  eq('the thrifty setting keeps the energy star', thrift.stars, 3);

  /* ── the second star: the steady hand ──
     Tested on the mechanic itself rather than on a strategy, because a strategy
     is a moving target. Put him in the band, shove the room out, and the
     counter has to notice. */
  sim.startMission(0);
  cur().roomTemp = 24; cur().outdoorTemp = 24; cur().humidity = 55; cur().power = false;
  settle(sim, 1);
  eq('he can be comfortable mid-mission', cur().mood, 'ok');
  eq('  → and the moment is recorded', cur().missionFirstOk >= 0, true);
  const slipsBefore = cur().missionSlips;
  cur().roomTemp = 40;
  settle(sim, 2);
  eq('letting the room drift out is counted', cur().missionSlips, slipsBefore + 1);
  eq('  → and it costs the steady-hand star', ARG.sim.rateNow() < 3, true);

  /* ── a weather event must give the mission's own weather back ──
     They used to restore hard-coded defaults, so the winter mission's cold snap
     "ended" by turning it into a 33 °C summer afternoon. */
  sim.startMission(2);
  const winterOut = ARG.sim.MISSIONS[2].outdoor;
  eq('winter starts at its own outdoor temperature', cur().outdoorTemp, winterOut);
  settle(sim, 36);                                  // the cold snap fires at 34 s
  eq('  → the cold snap is running', cur().outdoorTemp, 18);
  settle(sim, 20);                                  // and lasts 16 s
  eq('  → and it hands the winter weather back', cur().outdoorTemp, winterOut);
  eq('  → not the default', cur().outdoorTemp !== 33, true);

  /* ── winter: heating to below the band is a real, nameable failure ── */
  const tooCold = play(2, S => { S.mode = 'HEAT'; S.setTemp = 20; S.fan = 'AUTO'; });
  eq('heating to below the comfort band loses winter', tooCold.result, 'lose');
  eq('  → and it says he ended up too cold', tooCold.failReason, 'failTooMuch');

  /* ── summer is winnable, but not by every strategy ── */
  const summerGood = play(1, S => { S.mode = 'COOL'; S.setTemp = 24; S.fan = 'AUTO'; }, true);
  eq('summer can be won', summerGood.result, 'win');
  const summerSlow = play(1, S => { S.mode = 'COOL'; S.setTemp = 26; S.fan = 'LOW'; S.eco = true; }, true);
  eq('  → but not by being too gentle', summerSlow.result, 'lose');

  /* ── stars are remembered, and unlock the next mission ── */
  eq('a finished mission remembers its stars', ARG.sim.bestStars(0) >= 1, true);
  eq('and the first unfinished one is unlocked', ARG.sim.unlocked() >= 0, true);

  /* ── and it lands in the sticker book ──
     The book is the single record now, so finishing a mission has to write it. */
  ARG.progress.reset();
  const stamped = play(0, S => { S.mode = 'COOL'; S.setTemp = 25; S.fan = 'AUTO'; });
  eq('finishing a mission earns its sticker', ARG.progress.starsOf('air-0'), stamped.stars);
  eq('  → and the activity agrees', ARG.sim.bestStars(0), stamped.stars);
  play(0, S => { S.power = false; });
  eq('a worse run cannot take the sticker back', ARG.progress.starsOf('air-0'), stamped.stars);

  /* leaving a mission puts everything back */
  sim.leaveMission();
  eq('leaving the mission clears it', cur().mission, -1);
  eq('  → and the clock with it', cur().missionT, 0);
}

console.log('\n— Food Eating —');
{
  const ARG = load('food', ['food/js/state.js']);
  const sim = ARG.sim;
  sim.fresh();
  settle(sim, 1);
  /* the oesophagus has to finish before the stomach will churn */
  function eat(food, chews) {
    sim.fresh();
    sim.press('pick', { dataset: { food } });
    for (let i = 0; i < chews; i++) sim.press('chew');
    sim.press('swallow');
    settle(sim, 4);                       // oesophagus: ~3 s
    for (let i = 0; i < 12; i++) sim.press('churn');
    settle(sim, 9);                       // small intestine: ~7 s
  }
  // well chewed food absorbs well
  eat('rice', 8);
  check('well-chewed rice absorbs well', sim.s.nutrient, 0.9, 1);
  eq('  → no tummy ache', sim.s.ache, false);
  // swallowed as a lump, it does not
  eat('rice', 2);
  check('a lump absorbs poorly', sim.s.nutrient, 0, 0.8);
  eq('  → and gives a tummy ache', sim.s.ache, true);
}

console.log('\n— Train Driving —');
{
  const ARG = load('train', ['shared/progress.js', 'train/js/state.js']);
  const sim = ARG.sim;
  // acceleration from rest
  sim.fresh();
  for (let i = 0; i < 4; i++) sim.press('throttleUp');
  settle(sim, 10);
  check('10 s at full power', sim.s.kmh, 30, 45, ' km/h');
  settle(sim, 50);
  /* top speed is 120 km/h and it sits exactly on the clamp, so allow the float slop */
  check('60 s at full power', sim.s.kmh, 100, 121, ' km/h');
  // braking distance: this is the number the game is built around
  sim.fresh();
  const S = sim.s;
  S.x = 0; S.speed = 60 / 3.6; S.brake = 3;
  let dist = 0, t = 0;
  while (Math.abs(S.speed) > 0.05 && t < 60) { sim.tick(0.05); dist += Math.abs(S.speed) * 0.05; t += 0.05; }
  check('stopping distance from 60 km/h', dist, 130, 200, ' m');
  // the station index must not skip the station you are on
  sim.fresh(); sim.s.x = 290;
  settle(sim, 1);
  eq('standing on the platform counts as this station', sim.s.nextIdx, 0);
  eq('  → atPlatform', sim.s.atPlatform, true);

  /* ── a crossing now has consequences ── */
  const cross = (speedKmh) => {
    sim.fresh();
    const S = sim.s;
    S.x = 628;                        // just past the first crossing, at 620
    S.speed = speedKmh / 3.6;
    S.brake = 0;
    S.crossed = {};
    S.score = 500;                    // start with a score so a penalty is visible
    S.servedStations.st0 = true;      // pretend we stopped at station 0 already
    S.servedStations.st1 = true;
    for (let i = 0; i < 12; i++) sim.tick(0.05);
    return { after: S.score, good: S.goodCrossings, rough: S.roughCrossings };
  };
  const fast = cross(110);
  const slow = cross(50);
  eq('blasting a crossing costs 60 points', fast.after, 440);
  eq('  → and is counted as rough', fast.rough, 1);
  eq('easing off earns 40 points', slow.after, 540);
  eq('  → and is counted as good', slow.good, 1);

  /* ── missing a platform is a real miss ── */
  sim.fresh();
  sim.s.x = 340; sim.s.speed = 8;
  settle(sim, 4);
  eq('overshooting counts as a miss', sim.s.missed, 1);
  check('  → and costs more than it used to', sim.s.score, 0, 0);
}

console.log('\n— Train Driving: missions —');
{
  const ARG = load('train', ['shared/progress.js', 'train/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  /* a simple driver: ease off in time to stop on the mark, and slow down for a
     crossing when told to */
  function drive(opts) {
    const S = cur();
    let i = S.nextIdx;
    while (S.servedStations['st' + i]) i++;          // the next station that needs serving
    const canStop = Math.sqrt(Math.max(0, (sim.stationX(i) + 40) - S.x) * 1.05) * (opts.margin || 0.92);

    let cap = opts.limit;
    if (opts.careCrossings) {
      const base = Math.floor(S.x / sim.CYCLE);
      for (let k = base; k < base + 4; k++) {
        const d = sim.crossingX(k) - S.x;
        if (d > 0 && d < 170) cap = Math.min(cap, 21.5);   // just under the 80 km/h limit
      }
    }

    const want = Math.min(cap, canStop);
    if (S.speed > want + 0.4) { if (S.throttle > 0) sim.press('throttleDown'); else sim.press('brakeUp'); }
    else if (S.speed < want - 0.6) { if (S.brake > 0) sim.press('brakeDown'); else if (S.throttle < 4) sim.press('throttleUp'); }
    else if (S.throttle > 2) sim.press('throttleDown');
  }

  function run(n, opts) {
    sim.startMission(n);
    let t = 0;
    while (!cur().result && t < 600) { drive(opts); sim.tick(0.05); t += 0.05; }
    return cur();
  }

  eq('there are three missions', ARG.sim.MISSIONS.length, 3);
  eq('each asks for at least as much as the last',
     ARG.sim.MISSIONS[1].stops >= ARG.sim.MISSIONS[0].stops &&
     ARG.sim.MISSIONS[2].stops >= ARG.sim.MISSIONS[1].stops, true);
  eq('and the night run is tighter than the rush',
     ARG.sim.MISSIONS[2].len < ARG.sim.MISSIONS[1].len, true);

  sim.startMission(0);
  eq('a mission takes over the model', cur().mission, 0);
  eq('  → the clock is set to its length', cur().misT, ARG.sim.MISSIONS[0].len);
  eq('  → the train is at a standstill', cur().kmh, 0);
  eq('  → and the brake is on, as it always starts', cur().brake > 0, true);
  eq('  → with nothing served yet', cur().served, 0);

  const careful = run(0, { limit: 22, careCrossings: true });
  eq('a careful run delivers everyone', careful.result, 'win');
  eq('  → with all three stars', careful.stars, 3);
  eq('  → having served every station asked for', careful.served, 2);

  const rough = run(0, { limit: 25, careCrossings: false });
  eq('ignoring the crossings still gets there', rough.result, 'win');
  eq('  → but it really did take one too fast', rough.roughCrossings > 0, true);
  eq('  → and that costs the crossing star', rough.stars < 3, true);

  /* the rush is tight enough that crawling does not make it */
  const rush = run(1, { limit: 22, careCrossings: true });
  eq('the second mission is winnable', rush.result, 'win');
  const crawl = run(1, { limit: 12, careCrossings: true, margin: 0.98 });
  eq('  → but crawling does not make it', crawl.result, 'lose');
  eq('  → and it says the clock ran out', crawl.failReason, 'failLate');
  eq('  → with no stars', crawl.stars, 0);

  /* running past a platform is the other way to fail, and it is named */
  sim.startMission(0);
  cur().served = 1;            // pretend the first stop happened
  cur().missed = 1;            // and that we ran past the second
  cur().misT = 0.01;           // with the clock about to stop
  settle(sim, 0.2);
  eq('running past a platform is named as the reason', cur().failReason, 'failOverrun');
  eq('  → and that is a loss', cur().result, 'lose');

  eq('a finished mission remembers its stars', ARG.sim.bestStars(0) >= 1, true);
  eq('and has a next one to unlock', ARG.sim.unlocked() >= 0, true);

  /* ── and it lands in the sticker book ── */
  ARG.progress.reset();
  const stamped = run(0, { limit: 22, careCrossings: true });
  eq('finishing a run earns its sticker', ARG.progress.starsOf('train-0'), stamped.stars);
  eq('  → and the activity agrees', ARG.sim.bestStars(0), stamped.stars);
  run(0, { limit: 12, careCrossings: true, margin: 0.98 });
  eq('a worse run cannot take the sticker back', ARG.progress.starsOf('train-0'), stamped.stars);

  sim.leaveMission();
  eq('leaving the mission clears it', cur().mission, -1);
  eq('  → and the train goes back to the start', cur().x, 150);
}

console.log('\n— Breathing & Blood —');
{
  const ARG = load('breath', ['breath/js/state.js']);
  const sim = ARG.sim;
  const row = (scenario, pattern) => {
    sim.fresh();
    if (scenario) sim.press('scenario', { dataset: { scenario } });
    if (pattern) sim.press('pattern', { dataset: { pattern } });
    settle(sim, 120);
    return sim.s;
  };
  check('rest: heart rate', row('rest').heartRate, 68, 82, ' bpm');
  check('run: heart rate', row('run').heartRate, 150, 180, ' bpm');
  check('high altitude: oxygen', row('alt').spo2, 84, 92, ' %');
  check('box breathing calms the heart', row('rest', 'box').heartRate, 62, 74, ' bpm');
  check('4-7-8 calms it most', row('rest', 'relax').heartRate, 60, 72, ' bpm');
  check('fast breathing blows off CO2', row('rest', 'fast').co2, 34, 40);
  // holding your breath must eventually force a gasp
  sim.fresh(); sim.press('scenario', { dataset: { scenario: 'rest' } });
  settle(sim, 20);
  sim.press('hold');
  let held = 0;
  while (sim.s.holding && held < 90) { sim.tick(0.05); held += 0.05; }
  check('the body forces a gasp', held, 8, 60, ' s');
  eq('  → and it recovers', sim.s.holding, false);
}

console.log('\n— Inside the Aircon —');
{
  const ARG = load('aircare', ['aircare/js/state.js']);
  const sim = ARG.sim;
  sim.fresh();
  settle(sim, 60);
  check('evaporator runs cold', sim.s.evapTemp, 2, 12, ' °C');
  check('condenser runs hot', sim.s.condTemp, 40, 60, ' °C');
  sim.fresh(); sim.press('power');
  settle(sim, 30);
  check('switched off, the coil warms up', sim.s.evapTemp, 20, 34, ' °C');
}

console.log('\n— Toilet —');
{
  const ARG = load('toilet', ['toilet/js/state.js']);
  const sim = ARG.sim;
  sim.fresh();
  sim.press('flush');
  eq('flush starts', sim.s.flushing, true);
  /* it must actually siphon part way through */
  let sawSiphon = false, t = 0;
  while (sim.s.flushing && t < 20) { sim.tick(0.05); t += 0.05; if (sim.s.siphoning) sawSiphon = true; }
  eq('the siphon engages', sawSiphon, true);
  check('a full flush takes', t, 5, 8, ' s');
  eq('the cistern refills', sim.s.cistern > 0.95, true);
  check('the water seal is restored', sim.s.bowl, 0.7, 0.8);
}

console.log('\n— Indah Water —');
{
  const ARG = load('indah', ['indah/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  /* the two halves of the connected-sewerage diagram */
  eq('the journey has six steps', ARG.sim.NETWORK.length, 6);
  eq('the works has six stages', ARG.sim.PLANT.length, 6);

  sim.fresh();
  eq('it opens on the journey', cur().tab, 'network');
  eq('  → at step 0', cur().step, 0);

  /* each step must name a part, and no step may be left pointing at nothing */
  const noLit = ARG.sim.NETWORK.concat(ARG.sim.PLANT).filter(s => !s.lit || !s.lit.trim());
  eq('every step highlights something', noLit.length, 0);

  /* the water creeps towards the stage you are reading about */
  sim.fresh();
  const f0 = cur().flow;
  settle(sim, 3);
  eq('the wastewater moves along', cur().flow > f0, true);

  /* raw all the way to the plant; clean only once the works has done its job */
  sim.fresh();
  for (let i = 0; i < 5; i++) { sim.press('stepUp'); settle(sim, 3); }
  check('it is still raw sewage on the journey', cur().clean, 0, 0.1);

  sim.press('tab', { dataset: { tab: 'plant' } });
  eq('switching to the works resets to stage 0', cur().step, 0);
  eq('  → and to the start of the pipe', cur().flow < 0.2, true);
  for (let i = 0; i < 5; i++) { sim.press('stepUp'); settle(sim, 4); }
  check('by the outfall it is clean', cur().clean, 0.85, 1);

  /* the blowers are the teaching point of the aeration stage */
  sim.fresh();
  sim.press('tab', { dataset: { tab: 'plant' } });
  settle(sim, 3);
  eq('the blowers run', cur().blower > 0.8, true);
  eq('  → and the return sludge is pumping', cur().sludge > 0.8, true);
  sim.press('air');
  settle(sim, 5);
  eq('switching the blowers off spins them down', cur().blower < 0.1, true);
  eq('  → and the sludge pump stops with them', cur().sludge < 0.1, true);
  sim.press('air');
  settle(sim, 5);
  eq('  → and switching them back on restarts them', cur().blower > 0.8, true);
}

console.log('\n— Kitchen Hood —');
{
  const ARG = load('hood', ['hood/js/state.js']);
  const sim = ARG.sim;
  sim.fresh(); sim.s.fan = 3; settle(sim, 20);
  check('fan 3 airflow', sim.s.air, 800, 870, ' m³/h');
  check('fan 3 catches the smoke', sim.s.capture, 0.9, 1);
  sim.fresh(); sim.s.fan = 0; settle(sim, 20);
  eq('fan off catches nothing', sim.s.capture < 0.05, true);
  // the whole teaching point: a dirty filter chokes it
  sim.fresh(); sim.s.fan = 3; sim.s.dirty = true; settle(sim, 20);
  check('a dirty filter halves the airflow', sim.s.air, 400, 500, ' m³/h');
  check('  → and it is louder too', sim.s.noise, 64, 72, ' dB');
  check('  → and it catches less', sim.s.capture, 0.6, 0.85);
}

console.log('\n— Laundry Day —');
{
  const ARG = load('laundry', ['laundry/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  function choose(key, value) {
    sim.press('set', { dataset: { key: key, value: String(value) } });
  }

  function wash(opts) {
    sim.fresh();
    choose('load', opts.load || 'mixed');
    choose('program', opts.program || 'cotton');
    choose('temp', opts.temp == null ? 40 : opts.temp);
    choose('spin', opts.spin == null ? 1000 : opts.spin);
    choose('detergent', opts.detergent || 'normal');
    sim.press('start');
    let t = 0;
    while (cur().phase !== 'done' && t < 120) { sim.tick(0.05); t += 0.05; }
    return cur();
  }

  function dry(opts) {
    sim.fresh();
    choose('load', opts.load || 'mixed');
    if (opts.wetness != null) { cur().wetness = opts.wetness; cur().moisture = opts.wetness; }
    sim.press('tab', { dataset: { tab: 'dry' } });
    choose('dryProgram', opts.dryProgram || 'sensor');
    choose('dryness', opts.dryness || 'cupboard');
    choose('heat', opts.heat || 'high');
    sim.press('start');
    let t = 0;
    while (cur().phase !== 'done' && t < 120) { sim.tick(0.05); t += 0.05; }
    return cur();
  }

  eq('there are three loads', ARG.sim.LOADS.length, 3);
  eq('and four wash programmes', ARG.sim.PROG_ORDER.length, 4);

  const mixed = wash({});
  eq('a sensible cotton wash finishes', mixed.phase, 'done');
  check('  → the clothes come out clean', mixed.clean, 0.85, 1);
  eq('  → and it earns all three stars', mixed.washStars, 3);
  check('  → with some water left for the dryer', mixed.wetness, 0.25, 0.6);

  const cold = wash({ program: 'quick', temp: 20, spin: 600, detergent: 'low' });
  eq('a cold quick wash leaves them dirty', cold.washStars, 0);
  eq('  → and says exactly that', cold.washReason, 'washDirty');

  const woolGood = wash({ load: 'wool', program: 'wool', temp: 30, spin: 600 });
  check('a wool programme cleans wool', woolGood.clean, 0.85, 1);
  eq('  → without damaging it', woolGood.care, 1);
  eq('  → and earns three stars', woolGood.washStars, 3);

  const gym = wash({ load: 'gym', program: 'heavy', temp: 40, spin: 1000 });
  check('sweaty gym kit needs the heavy programme', gym.clean, 0.85, 1);
  eq('  → and can still earn three stars', gym.washStars, 3);

  const woolHot = wash({ load: 'wool', program: 'cotton', temp: 60, spin: 1400, detergent: 'high' });
  check('hot water and a fast spin damage wool', woolHot.care, 0, 0.5);
  eq('  → so it cannot earn a star', woolHot.washStars, 0);
  eq('  → and the card explains why', woolHot.washReason, 'washDamage');

  const slow = wash({ spin: 600 });
  const fast = wash({ spin: 1400 });
  eq('a faster spin leaves less water in the clothes', fast.wetness < slow.wetness, true);

  const sensor = dry({ wetness: 0.52, dryProgram: 'sensor', heat: 'high' });
  eq('the sensor dry finishes', sensor.phase, 'done');
  check('  → dry enough to put away', sensor.moisture, 0.02, 0.08);
  eq('  → and earns three stars', sensor.dryStars, 3);
  check('  → using only a little energy', sensor.dryEnergy, 0, 24);

  const timed = dry({ wetness: 0.32, dryProgram: 'timed', heat: 'high' });
  eq('a timed cycle keeps going after the clothes are dry', timed.dryReason, 'dryOver');
  eq('  → so it loses the over-dry star', timed.dryStars, 1);
  eq('  → and ends drier than the sensor cycle', timed.moisture < sensor.moisture, true);

  const woolAir = dry({ load: 'wool', wetness: 0.75, dryProgram: 'sensor', heat: 'low' });
  eq('wool likes a low, gentle dry', woolAir.dryStars, 3);
  const woolHotAir = dry({ load: 'wool', wetness: 0.75, dryProgram: 'sensor', heat: 'high' });
  check('high heat damages wool in the dryer', woolHotAir.care, 0, 0.75);
  eq('  → so it cannot earn more than one star', woolHotAir.dryStars <= 1, true);
}

console.log('\n— From Seed to Tree —');
{
  const ARG = load('tree', ['tree/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  function care(S, st) {
    if (S.sun !== st.sun) {
      sim.press('set', { dataset: { key: 'sun', value: String(st.sun) } });
    }
    if (S.water < st.water[0] + 0.03) sim.press('water');
  }

  function grow(strategy, max) {
    sim.fresh();
    sim.press('start');
    let t = 0;
    while (cur().phase === 'growing' && t < (max || 200)) {
      const st = ARG.sim.STAGES[cur().stage];
      strategy(cur(), st, t);
      sim.tick(0.05);
      t += 0.05;
    }
    return cur();
  }

  eq('the life cycle has eight phases', ARG.sim.STAGES.length, 8);
  eq('it starts with a seed', ARG.sim.stage().key, 's0');

  sim.fresh();
  sim.press('start');
  eq('starting puts it in the growing state', cur().phase, 'growing');
  eq('  → with full health', cur().health, 1);
  eq('  → and a damp seed', cur().water, 0.6);

  const good = grow(care);
  eq('a careful gardener reaches seed dispersal', good.phase, 'done');
  eq('  → all the way through the last phase', good.stage, 7);
  eq('  → with all three stars', good.stars, 3);
  eq('  → and never lost health', good.minHealth, 1);
  eq('  → without wilting', good.health > 0.85, true);

  /* one rough patch is survivable, but it costs the calm-hand star */
  let lastStage = -1, stageT = 0;
  const stressed = grow((S, st) => {
    if (S.stage !== lastStage) { lastStage = S.stage; stageT = 0; }
    stageT += 0.05;
    const wantSun = (S.stage === 2 && stageT < 3) ? 0 : st.sun;
    if (S.sun !== wantSun) {
      sim.press('set', { dataset: { key: 'sun', value: String(wantSun) } });
    }
    if (S.water < st.water[0] + 0.03) sim.press('water');
  });
  eq('a short rough patch still reaches the end', stressed.phase, 'done');
  check('  → but health dipped', stressed.minHealth, 0.75, 0.95);
  eq('  → and that costs a star', stressed.stars, 2);
  eq('  → with the careful card', stressed.reason, 'treeCareful');

  const wrongLight = grow((S) => {
    if (S.sun !== 2) sim.press('set', { dataset: { key: 'sun', value: '2' } });
    if (S.water < 0.65) sim.press('water');
  }, 60);
  eq('full sun on a seed is the wrong light', wrongLight.phase, 'wilted');
  eq('  → and it names the light as the cause', wrongLight.reason, 'treeSunburn');

  const drowned = grow(() => { sim.press('water'); }, 60);
  eq('watering without stopping drowns it', drowned.phase, 'wilted');
  eq('  → and it names the wet soil', drowned.reason, 'treeDrowned');

  const dry = grow(() => {}, 60);
  eq('never watering dries it out', dry.phase, 'wilted');
  eq('  → and it names the thirst', dry.reason, 'treeThirsty');
}

console.log('\n— Breakfast Sandwich —');
{
  const ARG = load('sandwich', ['sandwich/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  function make(choices, cookSeconds) {
    sim.fresh();
    Object.keys(choices || {}).forEach(key => {
      sim.press('set', { dataset: { key: key, value: choices[key] } });
    });
    sim.press('action');
    sim.press('action');
    for (let t = 0; t < cookSeconds; t += 0.05) sim.tick(0.05);
    if (cur().phase === 'cook') sim.press('action');
    if (cur().phase === 'ready') sim.press('action');
    return cur();
  }

  const plain = make({}, 5);
  eq('a sandwich is built', plain.phase, 'done');
  eq('  → the egg is cooked in the green band', plain.cookQuality >= 0.9, true);
  eq('  → but white bread and butter are not balanced', plain.stars, 2);

  const balanced = make({ bread: 'wholemeal', spread: 'avocado', filling: 'eggcheese', veg: 'spinach' }, 5);
  eq('wholemeal, avocado, egg and spinach earn three stars', balanced.stars, 3);
  eq('  → with the perfect card', balanced.reason, 'sandwichPerfect');

  const runny = make({}, 2.5);
  eq('stopping early leaves the egg runny', runny.reason, 'sandwichRunny');
  eq('  → and costs a star', runny.stars, 1);

  const burnt = make({}, 9);
  eq('leaving it on the pan burns it', burnt.reason, 'sandwichBurnt');

  const soggy = make({ spread: 'none', veg: 'tomato' }, 5);
  eq('tomato with no spread makes the bread soggy', soggy.reason, 'sandwichSoggy');
}

console.log('\n— Water at Home —');
{
  const ARG = load('waterhome', ['waterhome/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  eq('the supply journey has eight steps', ARG.sim.SUPPLY.length, 8);
  for (let i = 0; i < 7; i++) sim.press('stepUp');
  eq('the tour reaches the tap', cur().step, 7);
  eq('  → and is marked done', cur().supplyDone, true);

  sim.press('tab', { dataset: { tab: 'heater' } });
  eq('cold water cannot be drawn', sim.press('draw').sound, 'deny');
  let t = 0;
  while (cur().temp < 60 && t < 60) { sim.tick(0.05); t += 0.05; }
  check('the tank heats to 60 °C', cur().temp, 59, 61, ' °C');
  eq('  → the upper thermostat switches off', cur().upperOn, false);
  eq('  → and the lower element takes over', cur().lowerOn, true);
  check('  → with the bottom still cooler', cur().bottom, 20, 59, ' °C');
  sim.press('draw');
  eq('  → and a hot draw completes it', cur().used, true);
  eq('  → with three stars', sim.rating().stars, 3);

  /* storing at 40 °C is comfortable but lets Legionella survive */
  sim.fresh();
  for (let i = 0; i < 7; i++) sim.press('stepUp');
  sim.press('tab', { dataset: { tab: 'heater' } });
  sim.press('set', { dataset: { key: 'setTemp', value: '40' } });
  t = 0;
  while (cur().temp < 40 && t < 40) { sim.tick(0.05); t += 0.05; }
  sim.press('draw');
  eq('storing at 40 °C only earns two stars', sim.rating().stars, 2);
  eq('  → and says why', sim.rating().reason, 'waterGood');
}

console.log('\n— Water Cycle —');
{
  const ARG = load('cycle', ['cycle/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  eq('the cycle has eight stages', ARG.sim.STEPS.length, 8);
  for (let i = 0; i < 7; i++) sim.press('next');
  eq('the drop reaches the last stage', cur().step, 7);
  eq('  → and the cycle is seen', cur().seenAll, true);

  sim.press('restart');
  eq('restart returns to the sea', cur().step, 0);
  eq('  → and clears completion', cur().seenAll, false);

  sim.press('watch');
  eq('watch mode turns on', cur().auto, true);
  for (let t = 0; t < 4.2; t += 0.05) sim.tick(0.05);
  eq('  → the clock advances the drop', cur().step, 1);
  sim.press('watch');
  eq('watch mode turns off', cur().auto, false);
}

console.log('\n— Weather Station —');
{
  const ARG = load('weather', ['weather/js/state.js']);
  const sim = ARG.sim;
  const forecast = (f) => {
    sim.press('guess', { dataset: { forecast: f } });
    sim.press('submit');
    sim.press('next');
  };

  eq('there are three rounds', ARG.sim.ROUNDS.length, 3);
  eq('the first round is fair', ARG.sim.ROUNDS[0].forecast, 'fair');
  eq('the second is rain', ARG.sim.ROUNDS[1].forecast, 'rain');
  eq('the third is a storm', ARG.sim.ROUNDS[2].forecast, 'storm');

  forecast('fair');
  forecast('rain');
  forecast('storm');
  eq('three correct forecasts finish the game', sim.s.phase, 'done');
  eq('  → with three stars', sim.rate().stars, 3);
  eq('  → and the perfect card', sim.s.reason, 'weatherPerfect');

  sim.press('again');
  forecast('fair');
  forecast('fair');
  forecast('fair');
  eq('guessing fair every time gets one right', sim.s.correct, 1);
  eq('  → and one star', sim.rate().stars, 1);
  eq('  → with the try-again card', sim.s.reason, 'weatherTry');
}

console.log('\n— How a Car Engine Works —');
{
  const ARG = load('engine', ['engine/js/state.js']);
  const sim = ARG.sim;
  const cur = () => sim.s;

  eq('there are four strokes', ARG.sim.STROKES.length, 4);
  eq('the engine starts stopped', cur().running, false);
  eq('  → on intake', sim.current(), 0);
  eq('idle runs at 800 rpm', sim.throttle().rpm, 800);

  sim.press('start');
  eq('starting turns it over', cur().running, true);
  let t = 0;
  while (!cur().done && t < 8) { sim.tick(0.05); t += 0.05; }
  eq('one idle cycle shows all four strokes', cur().seen.join(''), 'truetruetruetrue');
  eq('  → and completes the sticker', cur().done, true);
  eq('  → with one star', cur().stars, 1);

  sim.press('mode', { dataset: { mode: 'step' } });
  eq('step mode pauses the engine', cur().mode, 'step');
  eq('  → and stops it', cur().running, false);

  sim.press('again');
  sim.press('mode', { dataset: { mode: 'step' } });
  for (let i = 0; i < 4; i++) sim.press('next');
  eq('stepping through all four completes it too', cur().done, true);

  sim.press('again');
  sim.press('throttle', { dataset: { throttle: 'rev' } });
  eq('rev selects 5000 rpm', sim.throttle().rpm, 5000);
  sim.press('start');
  check('the crank turns at the rev speed', (() => { const a = cur().angle; sim.tick(0.1); return cur().angle - a; })(), 50, 80, '°');
}

console.log('\n— Science and machines: the lessons —');
{
  const lessons = [
    { dir: 'electric', first: 'battery', last: 'safe' },
    { dir: 'magnet', first: 'attract', last: 'compass' },
    { dir: 'light', first: 'sources', last: 'refract' },
    { dir: 'sunbear', first: 'size', last: 'protect' },
    { dir: 'speaker', first: 'speaker', last: 'volume' },
    { dir: 'computer', first: 'input', last: 'program' },
    { dir: 'power', first: 'plant', last: 'socket' },
    { dir: 'safety', first: 'socket', last: 'storm' }
  ];

  for (const L of lessons) {
    const ARG = load(L.dir, [L.dir + '/js/state.js']);
    const sim = ARG.sim;

    eq(L.dir + ' is a six-step lesson', sim.STEPS.length, 6);
    eq('  → it opens on ' + L.first, sim.STEPS[0].scene, L.first);
    eq('  → and ends on ' + L.last, sim.STEPS[5].scene, L.last);

    eq('  → every step carries key words', sim.STEPS.every(st => (st.words || []).length > 0), true);
    eq('  → each step has a sentence to read', sim.STEPS.every(st => !!st.fact && !!st.title), true);
    eq('  → no step shares a scene with another',
       new Set(sim.STEPS.map(st => st.scene)).size, 6);
    eq('  → it starts on step one, unseen', sim.s.step === 0 && sim.s.seenAll === false, true);
  }
}

console.log('\n— The sticker book —');
{
  const ARG = load('shared', ['shared/progress.js']);
  const p = ARG.progress;

  p.reset();
  eq('the book has fifty-two stickers', p.count, 52);
  eq('and starts empty', p.earned(), 0);
  eq('  → with no stars', p.total(), 0);

  eq('earning one gives back its stars', p.award('toilet'), 1);
  eq('  → it is remembered', p.starsOf('toilet'), 1);
  eq('  → and it shows in the book', p.earned(), 1);

  p.award('air-0', 3);
  eq('a rated sticker keeps its rating', p.starsOf('air-0'), 3);
  p.award('air-0', 1);
  eq('and can never be lowered', p.starsOf('air-0'), 3);
  eq('  → not even by a silly value', p.award('air-0', 99), 3);

  eq('a sticker that does not exist is ignored', p.award('not-a-sticker', 3), 0);
  eq('  → and never enters the book', p.earned(), 2);
  eq('the total adds the stars up', p.total(), 4);

  const book = p.book();
  eq('every catalogue sticker is in the book', book.length, 52);
  eq('  → each knows its activity', book[0].activity, 'aircond');
  eq('  → and has a label to explain it', typeof book[0].label, 'string');
  const acts = {};
  book.forEach(c => { acts[c.activity] = (acts[c.activity] || 0) + 1; });
  eq('every activity in the app contributes', Object.keys(acts).length, 47);
  eq('  → the two with missions contribute three each, the laundry two, the rest one',
     acts.aircond === 3 && acts.train === 3 && acts.laundry === 2 &&
     acts.tree === 1 && acts.sandwich === 1 && acts.waterhome === 1 &&
     acts.cycle === 1 && acts.weather === 1 && acts.engine === 1 &&
     acts.electric === 1 && acts.magnet === 1 && acts.light === 1 &&
     acts.sunbear === 1 && acts.speaker === 1 && acts.computer === 1 &&
     acts.power === 1 && acts.safety === 1 &&
     acts.motor === 1 && acts.camera === 1 && acts.testpanel === 1 &&
     acts.kitlab === 1 && acts.ear === 1 && acts.eye === 1 && acts.rainbow === 1 &&
     acts.baggage === 1 && acts.restaurant === 1 && acts.teeth === 1 &&
     acts.biomes === 1 && acts.telegraph === 1 && acts.blood === 1 && acts.flow === 1 &&
     acts.plant === 1 && acts.thunder === 1 && acts.gps === 1 && acts.carwash === 1 &&
     acts.temp === 1 && acts.season === 1 && acts.eclipse === 1 && acts.quake === 1 &&
     acts.cooler === 1 && acts.brave === 1, true);

  /* a corrupt store must not take the home screen down with it */
  const ARG2 = load('shared', ['shared/progress.js']);
  ARG2.store.set('arg.progress', '{{{ not json at all');
  eq('a corrupt book reads as empty rather than throwing', ARG2.progress.earned(), 0);
  ARG2.store.set('arg.progress', '[1,2,3]');
  eq('  → and so does one of the wrong shape', ARG2.progress.earned(), 0);
}

console.log('\n— Electric Motor —');
{
  const ARG = load('motor', ['motor/js/state.js']);
  const sim = ARG.sim;
  const S = () => sim.s;

  sim.press('power');
  settle(sim, 2);
  check('power makes the motor spin', S().speed, 600, 2000, ' rpm');
  eq('  → it reports spinning', sim.statusKey(), 'statusRun');

  sim.press('load', { dataset: { load: '100' } });
  settle(sim, 2);
  check('a heavy load raises the current', S().current, 3, 8, ' A');
  check('  → and slows it down', S().speed, 0, 900, ' rpm');

  sim.press('hold');
  settle(sim, 5);
  eq('holding the shaft burns the coil', S().burnt, true);
  eq('  → and the panel says so', sim.factKey(), 'factBurnt');

  sim.press('reset');
  eq('reset clears the damage', S().burnt, false);

  sim.press('hand');
  settle(sim, 2);
  eq('turning a disconnected motor generates', S().gen, true);
  check('  → with only a small current', S().current, 0, 1, ' A');
}

console.log('\n— Photo Camera —');
{
  const ARG = load('camera', ['camera/js/state.js']);
  const sim = ARG.sim;
  const set = (sh, iso, ap, sc) => {
    sim.press('shutter', { dataset: { i: sh } });
    sim.press('iso', { dataset: { i: iso } });
    sim.press('aperture', { dataset: { i: ap } });
    sim.press('scene', { dataset: { i: sc } });
  };

  set(0, 0, 3, 0);                 // 1/1000 · ISO100 · f/5.6 · runner
  let r = sim.press('shoot').result;
  eq('a fast shutter freezes the runner', r.pass, true);
  eq('  → and the exposure is right', r.exposure, 'good');

  set(5, 0, 5, 1);                 // 1/30 · ISO100 · f/11 · waterfall
  r = sim.press('shoot').result;
  eq('a slow shutter silks the waterfall', r.pass, true);
  check('  → with motion blur', r.motion, 6, 16, ' px');

  set(0, 0, 0, 2);                 // 1/1000 · ISO100 · f/1.8 · portrait
  r = sim.press('shoot').result;
  eq('a wide aperture blurs the background', r.pass, true);
  check('  → by a visible amount', r.bg, 2.5, 8, ' px');
  eq('  → all three challenges complete the badge', sim.s.done, true);

  sim.press('reset');
  set(3, 0, 0, 0);                 // 1/125 · ISO100 · f/1.8 · runner
  r = sim.press('shoot').result;
  eq('too slow for the runner, the shot is soft', r.pass, false);
  eq('  → the exposure is still readable', r.exposure, 'over');
}

console.log('\n— Test & Check Panel —');
{
  const ARG = load('testpanel', ['testpanel/js/state.js']);
  const sim = ARG.sim;
  const S = () => sim.s;

  settle(sim, 3);
  eq('with no load the power is zero', sim.power(), 0);
  eq('  → and no energy is used', S().energy, 0);
  eq('  → the panel says so', sim.factKey(), 'factNoLoad');
  eq('  → and the no-load task is done', S().seen.none, true);

  sim.press('load', { dataset: { load: 'led' } });
  settle(sim, 3);
  eq('an LED load draws its 18 W', sim.power(), 18);
  check('  → and the meter counts energy', S().energy, 0.000001, 0.1, ' kWh');
  eq('  → the load task is done', S().seen.load, true);

  sim.press('load', { dataset: { load: 'charger' } });
  settle(sim, 1);
  check('a charger with no phone draws standby power', sim.power(), 0.1, 1, ' W');
  eq('  → the standby task is done', S().seen.standby, true);

  sim.press('test');
  settle(sim, 0.5);
  eq('the RCD test trips the safety switch', S().tripped, true);
  eq('  → the power is cut', sim.power(), 0);
  eq('  → that task is recorded', S().seen.test, true);
  eq('  → but the short-circuit task is still open', S().done, false);

  sim.press('reset');
  eq('reset restores the RCD', S().tripped, false);

  sim.press('load', { dataset: { load: 'e27' } });
  eq('an E27 holder offers four bulb models', sim.modelList().length, 4);
  sim.press('model', { dataset: { i: 0 } });
  eq('a 5 W LED draws 5 W', sim.power(), 5);
  sim.press('model', { dataset: { i: 3 } });
  eq('a 60 W incandescent draws 60 W', sim.power(), 60);

  sim.press('short');
  settle(sim, 0.2);
  eq('a short circuit trips the RCD', S().tripped, true);
  eq('  → the short task is recorded', S().seen.short, true);
  eq('  → all five tasks earn the badge', S().done, true);

  sim.press('reset');
  sim.press('rcd');
  eq('the safety switch can be turned off', S().rcd, false);
  sim.press('short');
  eq('a short with the RCD off does not trip yet', S().tripped, false);
  sim.press('rcd');
  eq('  → turning the RCD on trips immediately', S().tripped, true);
  eq('  → and no power flows', sim.power(), 0);
}

console.log('\n— Electromagnet Kit Lab —');
{
  const ARG = load('kitlab', ['kitlab/js/state.js']);
  const sim = ARG.sim;
  const place = id => sim.press('place', { dataset: { part: id } });

  const wrong = sim.press('place', { dataset: { part: 'resistor' } });
  eq('a part the experiment does not need is refused', wrong.wrong, true);
  eq('  → and nothing is built', sim.s.built.length, 0);

  for (const id of sim.required()) place(id);
  eq('the bulb experiment needs four parts', sim.ready(), true);
  sim.press('run');
  eq('running the closed loop lights the bulb', sim.s.run, true);
  eq('  → and records the experiment', sim.s.runs.length, 1);
  eq('  → the fact explains the loop', sim.factKey(), 'factBulb');

  for (let i = 1; i < sim.EXPERIMENTS.length; i++) {
    sim.press('exp', { dataset: { i: i } });
    for (const id of sim.required()) place(id);
    sim.press('run');
  }
  eq('all eight experiments complete the badge', sim.s.done, true);
  eq('  → eight runs recorded', sim.s.runs.length, 8);
}

console.log('\n— Airport Baggage —');
{
  const ARG = load('baggage', ['baggage/js/state.js']);
  const sim = ARG.sim;
  const chuteFor = () => sim.DESTS.findIndex(d => d.code === sim.bag().code);

  sim.press('start');
  eq('the belt starts on the first bag', sim.s.running, true);
  sim.press('sort', { dataset: { chute: chuteFor() } });
  eq('a matching chute sorts the bag', sim.s.score, 1);
  eq('  → and the next bag is up', sim.s.i, 1);

  const wrong = (chuteFor() + 1) % sim.DESTS.length;
  sim.press('sort', { dataset: { chute: wrong } });
  eq('a wrong chute mishandles the bag', sim.s.mistakes, 1);

  for (let i = 0; i < 400; i++) sim.tick(0.05);
  eq('a bag that passes the diverter is mishandled', sim.s.mistakes > 1, true);

  sim.press('reset');
  eq('a new shift clears the score', sim.s.score, 0);
  sim.press('start');
  let guard = 0;
  while (!sim.s.done && guard++ < 20) {
    sim.press('sort', { dataset: { chute: chuteFor() } });
  }
  eq('eight correct bags finish the shift', sim.s.done, true);
  eq('  → with all eight sorted', sim.s.score, 8);
  eq('  → and three stars', sim.stars(), 3);
}

console.log('\n— Bunny Restaurant —');
{
  const ARG = load('restaurant', ['restaurant/js/state.js']);
  const sim = ARG.sim;
  const serveOrder = () => sim.order().items.forEach(id => sim.press('serve', { dataset: { item: id } }));
  const payAndChange = (note) => {
    sim.press('pay', { dataset: { value: note } });
    const change = Math.round((note - sim.total()) * 100) / 100;
    sim.press('change', { dataset: { value: change } });
  };

  eq('the first order has two dishes', sim.order().items.length, 2);
  const wrong = sim.press('serve', { dataset: { item: 'cake' } });
  eq('a dish not on the order is refused', wrong.wrong, true);
  eq('  → and nothing is served', sim.s.served.length, 0);

  serveOrder();
  eq('serving the order moves to the total', sim.s.phase, 'total');
  sim.press('total', { dataset: { value: 6.5 } });
  eq('a wrong total is a mistake', sim.s.mistakes, 1);
  sim.press('total', { dataset: { value: sim.total() } });
  eq('the right total moves to payment', sim.s.phase, 'pay');

  sim.press('pay', { dataset: { value: 5 } });
  eq('a note that is too small is refused', sim.s.phase, 'pay');
  sim.press('pay', { dataset: { value: 10 } });
  eq('a big enough note moves to change', sim.s.phase, 'change');

  sim.press('change', { dataset: { value: 3.5 } });
  eq('wrong change is a mistake', sim.s.mistakes, 2);
  payAndChange(10);
  eq('right change pays the customer', sim.s.score, 1);
  eq('  → and starts the next order', sim.s.round, 1);

  sim.press('reset');
  for (let r = 0; r < sim.ORDERS.length; r++) {
    serveOrder();
    sim.press('total', { dataset: { value: sim.total() } });
    sim.press('pay', { dataset: { value: 50 } });
    sim.press('change', { dataset: { value: Math.round((50 - sim.total()) * 100) / 100 } });
  }
  eq('five correct customers finish the shift', sim.s.done, true);
  eq('  → with all five paid', sim.s.score, 5);
  eq('  → and three stars for no mistakes', sim.stars(), 3);
}

console.log('\n— Morse Telegraph —');
{
  const ARG = load('telegraph', ['telegraph/js/state.js']);
  const sim = ARG.sim;
  sim.reset();
  eq('the game sends five words', sim.s.words.length, 5);
  eq('  → all five are different', new Set(sim.s.words.map(w => w.w)).size, 5);
  eq('the timing threshold is a dot under 220 ms', sim.DOT, 220);

  const firstLetter = sim.letter();
  const firstCode = sim.code();
  firstCode.split('').forEach(c => sim.pressCode(c));
  eq('sending a full letter advances the letter', sim.s.li, 1);
  eq('  → but the word score waits for the whole word', sim.s.score, 0);

  sim.reset();
  const wrong = sim.code()[0] === '.' ? '-' : '.';
  sim.pressCode(wrong);
  eq('the wrong code is a mistake', sim.s.mistakes, 1);
  eq('  → and stays on the same letter', sim.s.li, 0);

  sim.reset();
  sim.press('hint');
  eq('the hint reveals the code', sim.s.hint, true);

  sim.reset();
  eq('a word has a meaning for 中文', sim.word().zh.length > 0, true);
}

console.log('\n— Evaporative Air Cooler —');
{
  const ARG = load('cooler', ['cooler/js/state.js']);
  const sim = ARG.sim;
  sim.reset();
  sim.press('power');
  eq('power starts the fan', sim.s.power, true);
  sim.press('cool');
  eq('cool starts the water pump', sim.s.cool, true);
  sim.tick(2);
  eq('  → outlet air drops below room temperature', sim.s.outlet < sim.s.room, true);
  eq('  → water is used', sim.s.water < 80, true);
  eq('  → badge condition is reached', sim.s.achieved, true);
  sim.press('speed');
  eq('speed cycles low to medium', sim.s.speed, 2);
  sim.press('swing');
  eq('swing toggles', sim.s.swing, true);
  sim.press('uv');
  eq('UV toggles', sim.s.uv, true);
  sim.press('lock');
  eq('child lock turns on', sim.s.lock, true);
  sim.press('speed');
  eq('  → locked buttons are refused', sim.s.speed, 2);
  sim.press('lock');
  eq('  → lock can be released', sim.s.lock, false);

  sim.reset();
  sim.press('power');
  sim.press('auto');
  eq('Auto picks medium speed at 28°C', sim.s.speed, 2);
  eq('  → and enables cooling', sim.s.cool, true);

  sim.reset();
  sim.press('power');
  sim.s.water = 0;
  sim.press('cool');
  eq('Cool refuses to start with an empty tank', sim.s.cool, false);
  sim.press('refill');
  eq('Refill fills the tank', sim.s.water, 100);

  sim.reset();
  sim.press('power');
  sim.press('timer');
  eq('timer starts at one hour', sim.s.timerH, 1);
  sim.tick(3600);
  eq('the timer switches the power off', sim.s.power, false);
  eq('  → and clears the timer', sim.s.timerMin, 0);
}

console.log('\n— Brave Shot Quest —');
{
  const ARG = load('brave', ['brave/js/state.js']);
  const sim = ARG.sim;
  sim.reset();
  sim.press('patient', { dataset: { id: 'bunny' } });
  eq('choosing a patient sets the plush', sim.s.patient, 'bunny');
  sim.press('role', { dataset: { id: 'nurse' } });
  eq('role reverse: child is the nurse', sim.s.role, 'nurse');
  sim.press('next');
  eq('start advances to pack the calm kit', sim.s.stage, 'kit');

  sim.press('next');
  eq('empty kit is gently refused', sim.s.feedback, 'pickTwo');
  sim.press('coping', { dataset: { id: 'breath' } });
  sim.press('coping', { dataset: { id: 'count' } });
  sim.press('coping', { dataset: { id: 'song' } });
  eq('only two calm cards fit', sim.s.kit.length, 2);
  sim.press('comfort', { dataset: { id: 'blanket' } });
  sim.press('next');
  eq('kit advances to check-in', sim.s.stage, 'checkin');

  sim.press('next');
  eq('feelings check-in requires a feeling card', sim.s.feedback, 'pickFeeling');
  sim.press('feeling', { dataset: { id: 'worried' } });
  eq('worried is accepted without judgement', sim.s.feeling, 'worried');
  sim.press('next');
  eq('check-in advances to waiting room', sim.s.stage, 'waiting');

  sim.press('next');
  eq('waiting room needs a silly card', sim.s.feedback, 'drawFirst');
  sim.press('silly');
  eq('drawing a silly card works', !!sim.s.silly, true);
  sim.press('next');
  eq('waiting room advances to nurse room', sim.s.stage, 'nurse');

  sim.press('next');
  eq('nurse room needs cleaning first', sim.s.feedback, 'cleanFirst');
  sim.press('bandage', { dataset: { id: 'blue' } });
  eq('bandage waits for the gentle poke', sim.s.feedback, 'pokeFirst');
  sim.press('calm', { dataset: { id: 'breath' } });
  eq('trying a calm card earns one token', sim.s.tokens, 1);
  sim.press('clean');
  sim.press('poke');
  eq('gentle poke works only on the plush', sim.s.poke, true);
  sim.press('bandage', { dataset: { id: 'blue' } });
  eq('blue bandage chosen', sim.s.bandage, 'blue');
  sim.press('next');
  eq('adventure completes at the reward', sim.s.stage, 'reward');
  eq('  → plan is saved to the device', !!ARG.store.get('arg.bravePlan'), true);
  sim.press('pause');
  sim.press('pause');
  eq('asking for a pause earns exactly one token', sim.s.tokens, 2);
  eq('  → plan records both calm cards', sim.plan().kit.join(','), 'breath,count');
  eq('  → plan records the comfort item', sim.plan().comfort, 'blanket');
  sim.reset();
  eq('play again resets the adventure', sim.s.stage, 'start');
}

console.log('\n— Language gate —');
{
  const ARG = load('aircond', ['shared/config.js', 'shared/lang.js', 'aircond/js/i18n.js']);
  eq('the hard language lock is off', ARG.config.lockLang, null);
  eq('the interface starts in Chinese', ARG.i18n.lang, 'zh');
  eq('  → and the strings are the Chinese ones',
     ARG.i18n.t('title') !== 'Play Aircond', true);

  eq('the gate needs five correct sums', ARG.langGate.need, 5);
  eq('  → with eight number options each', ARG.langGate.options, 8);
  eq('  → and restarts after 20 wrong', ARG.langGate.maxWrong, 20);
  eq('  → and grants five minutes', ARG.langGate.seconds, 300);

  ARG.i18n.setLang('en');
  eq('English can still be selected by the gate', ARG.i18n.lang, 'en');
  ARG.i18n.setLang('zh');
  eq('  → and Chinese comes back', ARG.i18n.lang, 'zh');
}

console.log('\n' + '─'.repeat(72));
console.log(passed + ' passed, ' + failed + ' failed');
if (failed) {
  console.log('\nfailures:');
  failures.forEach(f => console.log('  • ' + f));
}
process.exit(failed ? 1 : 0);
