/* cooler/js/state.js — evaporative air cooler control panel */
window.ARG = window.ARG || {};

ARG.sim = (function () {

  const TIMERS = [0, 1, 2, 4, 8];

  function fresh() {
    return {
      power: false,
      speed: 1,          // 1 low, 2 medium, 3 high
      cool: false,       // water pump / evaporation
      swing: false,      // louvre swing
      uv: false,         // UV steriliser
      auto: false,       // automatic speed + cool
      lock: false,       // child lock
      timerH: 0,
      timerMin: 0,
      water: 80,         // %
      room: 28,          // °C
      outlet: 28,        // °C
      achieved: false,
      feedback: '',
      feedbackOk: true
    };
  }

  let S = fresh();

  function ok(key, good) {
    S.feedback = key;
    S.feedbackOk = good !== false;
  }

  function requirePower() {
    if (!S.power) { ok('powerFirst', false); return false; }
    return true;
  }

  function autoSpeed() {
    return S.room >= 29 ? 3 : S.room >= 27 ? 2 : 1;
  }

  function updateOutlet() {
    if (S.power && S.cool && S.water > 0) {
      S.outlet = Math.round(S.room - (3.4 + S.speed * 0.4));
      S.achieved = true;
    } else {
      S.outlet = S.room;
    }
  }

  function power() {
    if (S.lock) { ok('locked', false); return { sound: 'deny' }; }
    S.power = !S.power;
    if (!S.power) {
      S.cool = false; S.swing = false; S.uv = false; S.auto = false;
      S.timerH = 0; S.timerMin = 0;
      ok('powerOff', true);
    } else {
      ok('powerOn', true);
    }
    updateOutlet();
    return { sound: 'chime' };
  }

  function speed() {
    if (S.lock) { ok('locked', false); return { sound: 'deny' }; }
    if (!requirePower()) return { sound: 'deny' };
    S.auto = false;
    S.speed = S.speed >= 3 ? 1 : S.speed + 1;
    ok('speedSet', true);
    updateOutlet();
    return { sound: 'blip' };
  }

  function cool() {
    if (S.lock) { ok('locked', false); return { sound: 'deny' }; }
    if (!requirePower()) return { sound: 'deny' };
    if (!S.cool && S.water <= 0) { ok('noWater', false); return { sound: 'warn', wrong: true }; }
    S.auto = false;
    S.cool = !S.cool;
    ok(S.cool ? 'coolOn' : 'coolOff', true);
    updateOutlet();
    return { sound: S.cool ? 'chime' : 'blip' };
  }

  function toggle(key, onKey, offKey, denials) {
    if (S.lock) { ok('locked', false); return { sound: 'deny' }; }
    if (!requirePower()) return { sound: 'deny' };
    if (denials) {
      for (const k in denials) if (S[k]) { ok(denials[k], false); return { sound: 'deny' }; }
    }
    S[key] = !S[key];
    ok(S[key] ? onKey : offKey, true);
    return { sound: 'blip' };
  }

  function swing() { return toggle('swing', 'swingOn', 'swingOff'); }
  function uv() { return toggle('uv', 'uvOn', 'uvOff'); }

  function auto() {
    if (S.lock) { ok('locked', false); return { sound: 'deny' }; }
    if (!requirePower()) return { sound: 'deny' };
    S.auto = !S.auto;
    if (S.auto) {
      S.speed = autoSpeed();
      S.cool = S.water > 0;
      ok('autoOn', true);
    } else {
      ok('autoOff', true);
    }
    updateOutlet();
    return { sound: 'chime' };
  }

  function timer() {
    if (S.lock) { ok('locked', false); return { sound: 'deny' }; }
    if (!requirePower()) return { sound: 'deny' };
    const i = TIMERS.indexOf(S.timerH || 0);
    S.timerH = TIMERS[(i + 1) % TIMERS.length];
    S.timerMin = S.timerH * 60;
    ok(S.timerH ? 'timerSet' : 'timerOff', true);
    return { sound: 'blip' };
  }

  function lock() {
    S.lock = !S.lock;
    ok(S.lock ? 'lockOn' : 'lockOff', true);
    return { sound: 'blip' };
  }

  function refill() {
    if (S.lock) { ok('locked', false); return { sound: 'deny' }; }
    S.water = 100;
    if (S.auto && S.power) { S.cool = true; updateOutlet(); }
    ok('refilled', true);
    return { sound: 'blip' };
  }

  function reset() {
    S = fresh();
    return { sound: 'chime' };
  }

  function tick(dt) {
    if (!S.power) { S.outlet = S.room; return S; }
    if (S.auto) {
      S.speed = autoSpeed();
      S.cool = S.water > 0;
    }
    if (S.cool && S.water > 0) {
      S.water = Math.max(0, S.water - 0.25 * dt);
      if (S.water === 0) {
        S.cool = false;
        ok('empty', false);
      }
    }
    if (S.timerMin > 0) {
      S.timerMin -= dt / 60;
      if (S.timerMin <= 0) {
        S.timerMin = 0;
        S.timerH = 0;
        S.power = false;
        S.cool = false;
        S.swing = false;
        S.uv = false;
        S.auto = false;
        ok('timerDone', true);
      }
    }
    updateOutlet();
    return S;
  }

  function factKey() {
    if (S.lock) return 'statusLocked';
    if (!S.power) return 'statusOff';
    if (S.auto) return 'statusAuto';
    if (S.cool && S.water > 0) return 'statusCool';
    if (S.cool && S.water <= 0) return 'statusDry';
    return 'statusFan';
  }

  const ACTIONS = { power, speed, cool, swing, timer, uv, auto, lock, refill, reset };

  function press(action, el) {
    const fn = ACTIONS[action];
    if (!fn) return null;
    return fn(el) || { sound: 'blip' };
  }

  return {
    get s() { return S; },
    press, tick, reset, factKey, TIMERS,
    fresh: () => { S = fresh(); return S; }
  };
})();
