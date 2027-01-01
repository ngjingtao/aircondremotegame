/* ═══════════════════════════════════════════════════════════
   test/render.test.js — every page must boot AND keep running

   sim.test.js checks the numbers the state models produce. It says
   nothing about the part that puts pixels on the screen — the
   scene is never called.

   That gap hid a real bug: a scene render() referenced an undefined
   helper (`clamp`), which threw on every frame. main.js calls
   render() *before* it schedules requestAnimationFrame, so the
   throw killed the animation loop at boot. The whole game sat
   frozen — no tick, no motion — while all 56 simulation
   assertions passed.

   So this boots each real page — the exact <script> list from its
   own HTML, in order — inside a small fake DOM, then drives the
   requestAnimationFrame loop the way a browser would. Any throw,
   on boot or on any later frame, fails the page.
   ═══════════════════════════════════════════════════════════ */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const WWW = path.join(__dirname, '..', 'www');

let passed = 0, failed = 0;
const failures = [];

function ok(label, extra) {
  passed++;
  console.log('  ok   ' + label.padEnd(54) + (extra === undefined ? '' : extra));
}
function bad(label, err) {
  failed++;
  const line = label + ': ' + err;
  failures.push(line);
  console.log('  FAIL ' + label.padEnd(54) + err);
}
function eq(label, actual, want) {
  if (actual === want) ok(label, String(actual));
  else bad(label, 'got ' + actual + ', expected ' + want);
}

/* ─────────── the smallest DOM the pages need ─────────── */

function makeStyle() {
  const s = {};
  s.setProperty = (k, v) => { s[k] = v; };
  s.removeProperty = k => { delete s[k]; };
  s.getPropertyValue = k => s[k] || '';
  return s;
}

function makeClassList(set) {
  return {
    add: (...c) => { c.forEach(x => set.add(x)); },
    remove: (...c) => { c.forEach(x => set.delete(x)); },
    toggle: (c, on) => {
      if (on === undefined) { if (set.has(c)) set.delete(c); else set.add(c); }
      else if (on) set.add(c);
      else set.delete(c);
      return set.has(c);
    },
    contains: c => set.has(c),
    item: i => Array.from(set)[i] || null,
    get length() { return set.size; }
  };
}

/* A very small selector matcher: tag names, .classes and [attributes], with no
   combinators and no pseudo-classes. That is all the activities ever query, and
   it means a test can build a few stub elements and check what the renderer
   actually applies its classes to. */
function matchesSel(el, sel) {
  const tag = (sel.match(/^[a-zA-Z][\w-]*/) || [])[0];
  if (tag && el.tagName !== tag.toUpperCase()) return false;
  const classes = (sel.match(/\.([\w-]+)/g) || []).map(c => c.slice(1));
  for (const c of classes) if (!el.classList.contains(c)) return false;
  const attrs = (sel.match(/\[([\w-]+)\]/g) || []).map(a => a.slice(1, -1));
  for (const a of attrs) if (!(a in el._attrs)) return false;
  return classes.length > 0 || attrs.length > 0 || !!tag;
}

function queryAll(root, sel) {
  const sels = String(sel).split(',').map(s => s.trim()).filter(Boolean);
  const out = [];
  (function walk(el) {
    for (const c of el.children) {
      if (sels.some(s => matchesSel(c, s))) out.push(c);
      walk(c);
    }
  })(root);
  return out;
}

function makeEl(tag) {
  const classSet = new Set();
  const el = {
    tagName: String(tag || 'div').toUpperCase(),
    nodeType: 1,
    id: '',
    hidden: false,
    disabled: false,
    checked: false,
    value: '',
    title: '',
    textContent: '',
    innerHTML: '',
    style: makeStyle(),
    children: [],
    childNodes: [],
    parentNode: null,
    firstChild: null,
    lastChild: null,
    clientWidth: 1200,
    clientHeight: 700,
    offsetWidth: 1200,
    offsetHeight: 700,
    scrollTop: 0,
    _attrs: {},
    _listeners: {},
    addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); },
    removeEventListener(type, fn) {
      const a = this._listeners[type];
      if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); }
    },
    dispatchEvent(ev) {
      (this._listeners[ev && ev.type] || []).forEach(fn => fn.call(this, ev));
      return true;
    },
    insertAdjacentHTML(pos, html) {
      if (pos === 'afterbegin' || pos === 'beforeend') this.innerHTML += html;
      else this.innerHTML = html + this.innerHTML;
    },
    insertAdjacentElement(pos, el) { return this.appendChild(el); },
    setAttribute(k, v) { this._attrs[k] = String(v); },
    getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; },
    removeAttribute(k) { delete this._attrs[k]; },
    hasAttribute(k) { return k in this._attrs; },
    appendChild(c) { this.children.push(c); this.childNodes.push(c); c.parentNode = this; return c; },
    insertBefore(c) { this.children.unshift(c); c.parentNode = this; return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); return c; },
    replaceChild(n, o) { this.removeChild(o); return this.appendChild(n); },
    contains() { return false; },
    closest() { return null; },
    matches() { return false; },
    focus() {}, blur() {}, click() {}, scrollIntoView() {},
    getBoundingClientRect() {
      return { x: 0, y: 0, top: 0, left: 0, right: 1200, bottom: 700, width: 1200, height: 700 };
    },
    getBBox() { return { x: 0, y: 0, width: 10, height: 10 }; },
    getScreenCTM() { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse() { return this; } }; },
    getCTM() { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; },
    querySelector(sel) { return queryAll(this, sel)[0] || bySelector(sel); },
    querySelectorAll(sel) { return queryAll(this, sel); },
    getElementsByTagName() { return []; },
    getElementsByClassName() { return []; }
  };
  el.classList = makeClassList(classSet);

  /* dataset writes the real data-* attribute, the way a browser does — the
     activities read parts back with `el.dataset.lab`, and a matcher that could
     not see [data-lab] would silently match nothing. */
  const camel = k => String(k).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
  el.dataset = new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : el._attrs['data-' + camel(k)]),
    set: (t, k, v) => { t[k] = String(v); el._attrs['data-' + camel(k)] = String(v); return true; },
    has: (t, k) => (k in t) || ('data-' + camel(k)) in el._attrs
  });

  Object.defineProperty(el, 'className', {
    get: () => Array.from(classSet).join(' '),
    set: v => {
      classSet.clear();
      String(v).split(/\s+/).filter(Boolean).forEach(c => classSet.add(c));
    }
  });
  return el;
}

/* same selector → same element, so a page that stores an element and looks
   it up again later is talking about the same node */
const selectorCache = new Map();
function bySelector(sel) {
  if (!selectorCache.has(sel)) selectorCache.set(sel, makeEl('div'));
  return selectorCache.get(sel);
}

/* ─────────── boot one page ─────────── */

function scriptsOf(pageDir) {
  const file = path.join(WWW, pageDir, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const out = [];
  const re = /<script\s+src="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const abs = path.resolve(path.join(WWW, pageDir), m[1]);
    out.push(path.relative(WWW, abs).split(path.sep).join('/'));
  }
  return out;
}

function boot(pageDir) {
  const errors = [];
  const byId = new Map();
  const rafQueue = [];
  const timers = [];
  let rafCount = 0;
  let nowMs = 0;
  let timerId = 0;

  const document = {
    readyState: 'complete',            // scripts sit at the end of <body>
    hidden: false,
    visibilityState: 'visible',
    documentElement: makeEl('html'),
    body: makeEl('body'),
    head: makeEl('head'),
    currentScript: makeEl('script'),
    createElement: t => makeEl(t),
    createElementNS: (ns, t) => makeEl(t),
    createDocumentFragment: () => makeEl('fragment'),
    createTextNode: t => ({ nodeType: 3, textContent: t }),
    getElementById(id) {
      if (!byId.has(id)) { const el = makeEl('div'); el.id = id; byId.set(id, el); }
      return byId.get(id);
    },
    querySelector: sel => bySelector(sel),
    querySelectorAll: sel => queryAll(document.documentElement, sel),
    getElementsByTagName: () => [],
    getElementsByClassName: () => [],
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }
  };

  const sandbox = {
    console: {
      log() {}, info() {}, warn() {}, debug() {},
      error(...a) { errors.push('console.error: ' + a.join(' ')); }
    },
    document,
    location: {
      protocol: 'file:', host: '', hostname: '', port: '',
      href: 'file:///' + pageDir, pathname: '/' + pageDir, search: '', hash: '',
      reload() {}, assign() {}, replace() {}
    },
    navigator: {
      language: 'en-US', languages: ['en-US'], userAgent: 'node-smoke-test',
      maxTouchPoints: 0, vibrate() {}, standalone: false
    },
    localStorage: (() => {
      const m = {};
      return {
        getItem: k => (k in m ? m[k] : null),
        setItem: (k, v) => { m[k] = String(v); },
        removeItem: k => { delete m[k]; },
        clear() { for (const k in m) delete m[k]; }
      };
    })(),
    performance: { now: () => nowMs },
    setTimeout(fn, ms) { timers.push({ id: ++timerId, fn }); return timerId; },
    clearTimeout(id) { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); },
    setInterval(fn) { timers.push({ id: ++timerId, fn, every: true }); return timerId; },
    clearInterval(id) { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); },
    requestAnimationFrame(cb) { rafCount++; rafQueue.push(cb); return rafCount; },
    cancelAnimationFrame() {},
    innerWidth: 1200, innerHeight: 700, devicePixelRatio: 1,
    matchMedia: () => ({ matches: false, media: '', addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => '', transform: 'none', transformOrigin: '0px 0px', transformBox: 'view-box' }),
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    scrollTo() {}, focus() {}, open() {},
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    PointerEvent: class { constructor(type, o) { Object.assign(this, o || {}); this.type = type; } },
    Event: class { constructor(type, o) { Object.assign(this, o || {}); this.type = type; } },
    CustomEvent: class { constructor(type, o) { Object.assign(this, o || {}); this.type = type; } },
    SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } },
    speechSynthesis: {
      getVoices: () => [], speak() {}, cancel() {}, pause() {}, resume() {},
      addEventListener() {}, removeEventListener() {}
    },
    AudioContext: class {
      constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; }
      resume() {}
      createOscillator() {
        return { type: '', frequency: { setValueAtTime() {}, value: 0 }, connect() {}, start() {}, stop() {} };
      }
      createGain() {
        return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, value: 0 }, connect() {} };
      }
      createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
      createBufferSource() { return { buffer: null, connect() {}, start() {} }; }
      createBiquadFilter() { return { type: '', frequency: { value: 0 }, Q: { value: 0 }, connect() {} }; }
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  /* load the page's scripts in exactly the order the HTML does */
  let bootError = null;
  for (const f of scriptsOf(pageDir)) {
    try {
      vm.runInContext(fs.readFileSync(path.join(WWW, f), 'utf8'), sandbox, { filename: f });
    } catch (e) {
      bootError = f + ' → ' + e.message;
      break;
    }
  }

  function flushTimers() {
    const due = timers.splice(0);
    for (const t of due) {
      try { t.fn(); } catch (e) { errors.push('timer → ' + e.message); }
    }
  }

  /* drive the animation loop the way a browser does */
  function pump(frames) {
    for (let i = 0; i < frames; i++) {
      nowMs += 16;
      const due = rafQueue.splice(0);
      for (const cb of due) {
        try { cb(nowMs); } catch (e) { errors.push('frame → ' + e.message); }
      }
      flushTimers();
    }
  }

  return { ARG: sandbox.ARG, document, errors, pump, get rafCount() { return rafCount; }, bootError };
}

/* ─────────── run ─────────── */

const PAGES = [
  { dir: '.', name: 'home menu', loop: false },      // a static menu: no game loop
  { dir: 'aircond', name: 'Play Aircond' },
  { dir: 'food', name: 'Food Eating' },
  { dir: 'train', name: 'Train Driving' },
  { dir: 'breath', name: 'Breathing & Blood' },
  { dir: 'aircare', name: 'Inside the Aircon' },
  { dir: 'toilet', name: 'Toilet' },
  { dir: 'indah', name: 'Indah Water' },
  { dir: 'hood', name: 'Kitchen Hood' },
  { dir: 'laundry', name: 'Laundry Day' },
  { dir: 'tree', name: 'From Seed to Tree' },
  { dir: 'sandwich', name: 'Breakfast Sandwich' },
  { dir: 'waterhome', name: 'Water at Home' },
  { dir: 'cycle', name: 'Water Cycle' },
  { dir: 'weather', name: 'Weather Station' },
  { dir: 'engine', name: 'How a Car Engine Works' },
  { dir: 'electric', name: 'Electricity', loop: false },
  { dir: 'magnet', name: 'Magnets', loop: false },
  { dir: 'light', name: 'Light & Shadow', loop: false },
  { dir: 'sunbear', name: 'Sun Bear', loop: false },
  { dir: 'speaker', name: 'Speaker', loop: false },
  { dir: 'computer', name: 'Computer', loop: false },
  { dir: 'power', name: 'Power Journey', loop: false },
  { dir: 'safety', name: 'Electrical Safety', loop: false },
  { dir: 'motor', name: 'Electric Motor' },
  { dir: 'camera', name: 'Photo Camera', loop: false },
  { dir: 'testpanel', name: 'Test & Check Panel' },
  { dir: 'kitlab', name: 'Electromagnet Kit Lab', loop: false },
  { dir: 'ear', name: 'How the Ear Hears', loop: false },
  { dir: 'eye', name: 'How the Eye Sees', loop: false },
  { dir: 'rainbow', name: 'Rainbow & Light', loop: false },
  { dir: 'baggage', name: 'Airport Baggage' },
  { dir: 'restaurant', name: 'Bunny Restaurant', loop: false },
  { dir: 'teeth', name: 'Brush Your Teeth', loop: false },
  { dir: 'biomes', name: 'Earth\u2019s Biomes', loop: false },
  { dir: 'telegraph', name: 'Morse Telegraph', loop: false },
  { dir: 'blood', name: 'Blood Cells', loop: false },
  { dir: 'flow', name: 'Blood Flow & Breathing', loop: false },
  { dir: 'plant', name: 'How Plants Make Oxygen', loop: false },
  { dir: 'thunder', name: 'Why Thunder Happens', loop: false },
  { dir: 'gps', name: 'How GPS Works', loop: false },
  { dir: 'carwash', name: 'Car Wash & Pump', loop: false },
  { dir: 'temp', name: 'What is Temperature?', loop: false },
  { dir: 'season', name: 'Day, Night & Seasons', loop: false },
  { dir: 'eclipse', name: 'Eclipses & Moon Phases', loop: false },
  { dir: 'quake', name: 'Earthquakes', loop: false },
  { dir: 'cooler', name: 'Evaporative Air Cooler' },
  { dir: 'brave', name: 'Brave Shot Quest', loop: false }
];

console.log('\n— Every page boots —');

for (const page of PAGES) {
  const label = page.name;

  let p;
  try { p = boot(page.dir); }
  catch (e) { bad(label + ' — loads', e.message); continue; }

  if (p.bootError) { bad(label + ' — boots clean', p.bootError); continue; }
  ok(label + ' — boots clean');
  const gateHtml = fs.readFileSync(path.join(WWW, page.dir === '.' ? 'index.html' : path.join(page.dir, 'index.html')), 'utf8');
  eq('  → language gate loaded', /shared\/lang\.js/.test(gateHtml), true);

  if (page.loop === false) {
    /* no animation loop to drive, but it must still paint and stay quiet */
    p.pump(30);
    if (p.errors.length) { bad(label + ' — paints without throwing', p.errors[0]); continue; }
    ok(label + ' — paints without throwing');
    continue;
  }

  /* the loop must have been scheduled, or the page is frozen on frame one */
  if (p.rafCount < 1) { bad(label + ' — starts its animation loop', 'requestAnimationFrame was never called'); continue; }
  ok(label + ' — starts its animation loop', p.rafCount + ' scheduled');

  /* ... and it must survive a few seconds of real frames */
  const before = p.rafCount;
  p.pump(180);
  if (p.errors.length) { bad(label + ' — renders 180 frames', p.errors[0]); continue; }
  if (p.rafCount <= before) { bad(label + ' — keeps its loop alive', 'the loop did not reschedule'); continue; }
  ok(label + ' — renders 180 frames without throwing');
}

/* ─────────── the reported bug, as a behaviour ─────────── */
console.log('\n— Train: the throttle actually moves it —');
{
  const p = boot('train');
  if (p.bootError) { bad('train — boots', p.bootError); }
  else {
    const sim = p.ARG.sim;
    const startX = sim.s.x;

    /* this is what tapping ▲ on the throttle lever does */
    sim.press('throttleUp');
    if (sim.s.throttle !== 1 || sim.s.brake !== 0) {
      bad('throttle takes off the brake', 'throttle=' + sim.s.throttle + ' brake=' + sim.s.brake);
    } else {
      ok('throttle takes off the brake', 'notch 1');
    }

    /* the loop alone must drive it — no manual tick() */
    p.pump(400);            // ~6.4 s of frames

    const moved = sim.s.x - startX;
    if (moved <= 0.5) {
      bad('the train rolls under its own power', 'moved only ' + moved.toFixed(2) + ' m');
    } else {
      ok('the train rolls under its own power', moved.toFixed(2) + ' m, ' + sim.s.kmh.toFixed(1) + ' km/h');
    }

    if (p.errors.length) bad('train — no errors while driving', p.errors[0]);
    else ok('train — no errors while driving');
  }
}

/* ─────────── the toilet cutaway must be mechanically honest ─────────── */
console.log('\n— Toilet: a real gravity-flush mechanism —');
{
  const html = fs.readFileSync(path.join(WWW, 'toilet', 'index.html'), 'utf8');
  const attr = (id, name) => {
    const re = new RegExp('id="' + id + '"[^>]*?\\s' + name + '="([^"]+)"');
    const m = html.match(re);
    return m ? m[1] : null;
  };

  /* every part the drawing claims to have must actually be drawn */
  ['chain', 'float', 'flapper', 'rimJets', 'siphonJet', 'trapTube', 'trapWater', 'overflowTube']
    .forEach(id => eq('the diagram draws the ' + id, html.indexOf('id="' + id + '"') >= 0, true));

  /* The toilet is ONE piece of ceramic. Drawn as a bowl plus an overlapping
     pedestal it read as two vases stacked up — a real user reported exactly
     that. So: a single body path that spans rim to floor, and no second
     ceramic shape behind it. */
  const body = html.match(/id="toilet-body"[\s\S]*?<path d="([^"]+)"/);
  eq('the toilet body is a single path', !!body, true);
  if (body) {
    const d = body[1];
    eq('  → it reaches the rim', /M92,196/.test(d), true);
    eq('  → and the floor', /\b506\b/.test(d), true);
  }
  eq('there is no second ceramic shape behind it', html.indexOf('id="pedestal"') < 0, true);

  /* the trapway is ONE continuous pipe, not a cup under the bowl */
  const tube = attr('trapTube', 'd') || '';
  eq('the trapway is a single unbroken path', (tube.match(/M/g) || []).length, 1);
  const tubeEnd = (tube.trim().split(/\s+/).pop() || '0,0').split(',');
  eq('  → and it runs through the floor', Number(tubeEnd[1]) >= 500, true);

  /* the still water can only stand as high as the weir, so the two must be
     the same height. Moving one without the other breaks the physics. */
  const waterD = attr('trapWater', 'd') || '';
  const crest = (waterD.trim().split(/\s+/).pop() || '0,0').split(',');
  const crestY = Number(crest[1]);
  eq('the trapway water tops out at the weir', isFinite(crestY), true);

  const p = boot('toilet');
  if (p.bootError) { bad('toilet — boots', p.bootError); }
  else {
    const s = p.ARG.sim.s;
    s.bowl = 0.75;                       // the level it rests at when idle
    s.cistern = 1;
    p.ARG.scene.render(0.016);
    const waterY = Number(p.document.getElementById('bowlWater')._attrs.y);
    eq('the resting water seal is level with the weir', waterY, crestY);

    /* a step that points at a part which does not exist highlights nothing */
    const labels = new Set();
    let m2;
    const labRe = /data-lab="([^"]+)"/g;
    while ((m2 = labRe.exec(html))) labels.add(m2[1]);

    const lit = new Set();
    p.ARG.sim.FLUSH.forEach(st => String(st.lit).split(/\s+/).filter(Boolean).forEach(k => lit.add(k)));

    const missing = [...lit].filter(k => !labels.has(k));
    eq('every step points at a part that exists', missing.join(' ') || 'none', 'none');

    const unlit = [...labels].filter(k => !lit.has(k));
    eq('every labelled part is used by some step', unlit.join(' ') || 'none', 'none');
  }
}

/* ─────────── the sewer journey and the works ─────────── */
console.log('\n— Indah Water: the journey and the works —');
{
  const html = fs.readFileSync(path.join(WWW, 'indah', 'index.html'), 'utf8');

  /* the two halves must really swap. `hidden` is an HTML property and is NOT
     reflected on SVG elements, so `svgGroup.hidden = x` is a silent no-op —
     which once left the second tab permanently invisible. */
  const p = boot('indah');
  if (p.bootError) { bad('indah — boots', p.bootError); }
  else {
    const sd = p.document;
    const isHidden = id => 'hidden' in sd.getElementById(id)._attrs;

    eq('the journey tab shows the journey scene', isHidden('networkScene'), false);
    eq('  → and hides the works', isHidden('plantScene'), true);

    p.ARG.sim.press('tab', { dataset: { tab: 'plant' } });
    p.ARG.scene.render(0.016);
    eq('switching to the works hides the journey', isHidden('networkScene'), true);
    eq('  → and reveals the works', isHidden('plantScene'), false);

    p.ARG.sim.press('tab', { dataset: { tab: 'network' } });
    p.ARG.scene.render(0.016);
    eq('  → and switching back restores the journey', isHidden('networkScene'), false);

    /* six stages, in the order the diagram labels them */
    eq('the works has six stages', p.ARG.scene.STAGES.length, 6);
    eq('  → the first is the pumping station', p.ARG.scene.STAGES[0].tag, 'pump');
    eq('  → the last is the outfall', p.ARG.scene.STAGES[5].tag, 'effluent');

    /* every stage has a step pointing at it, and every step names a stage */
    const stageTags = p.ARG.scene.STAGES.map(s => s.tag);
    const litTags = p.ARG.sim.PLANT.map(s => s.lit);
    eq('every stage is pointed at by a step', stageTags.filter(t => litTags.indexOf(t) < 0).join(' ') || 'none', 'none');
    eq('every plant step names a real stage', litTags.filter(t => stageTags.indexOf(t) < 0).join(' ') || 'none', 'none');

    /* and the same for the journey */
    const parts = new Set();
    let m;
    const labRe = /data-lab="([^"]+)"/g;
    while ((m = labRe.exec(html))) parts.add(m[1]);
    const netLit = new Set();
    p.ARG.sim.NETWORK.forEach(s => String(s.lit).split(/\s+/).filter(Boolean).forEach(k => netLit.add(k)));
    eq('every journey step points at a part that exists', [...netLit].filter(k => !parts.has(k)).join(' ') || 'none', 'none');
    eq('every labelled part is used by some step', [...parts].filter(k => !netLit.has(k)).join(' ') || 'none', 'none');

    /* the blowers are the whole teaching point of the aeration stage */
    const s2 = p.ARG.sim.s;
    s2.tab = 'plant';
    eq('the blowers start on', s2.air, true);
    p.pump(120);
    const spun = s2.blower;
    p.ARG.sim.press('air');
    p.pump(120);
    eq('switching them off does spin them down', s2.blower < spun, true);

    /* every single step, on both tabs, must light something up on screen.
       A `lit` key with a typo — or a part that never got a data-lab — silently
       highlights nothing, and no screenshot of any other step would show it.
       The fake DOM has no HTML parser, so hand the renderer the same parts the
       real markup has, read straight out of it. */
    const labs = new Set();
    let lm; const labRe2 = /data-lab="([^"]+)"/g;
    while ((lm = labRe2.exec(html))) labs.add(lm[1]);

    const mk = (cls, lab) => {
      const e = p.document.createElement('g');
      e.className = cls;
      e.dataset.lab = lab;
      return e;
    };
    const netHost = p.document.getElementById('networkScene');
    const labHost = p.document.getElementById('labels-network');
    labs.forEach(l => { netHost.appendChild(mk('part', l)); labHost.appendChild(mk('lab', l)); });
    const stageHost = p.document.getElementById('stages');
    p.ARG.scene.STAGES.forEach(s => stageHost.appendChild(mk('stage', s.tag)));

    const misses = [];
    ['network', 'plant'].forEach(tab => {
      p.ARG.sim.press('tab', { dataset: { tab } });
      const list = tab === 'network' ? p.ARG.sim.NETWORK : p.ARG.sim.PLANT;
      const host = tab === 'network' ? netHost : stageHost;
      for (let i = 0; i < list.length; i++) {
        p.ARG.sim.s.step = i;
        p.ARG.scene.render(0.016);
        if (!host.querySelectorAll('.on').length) misses.push(tab + '#' + (i + 1) + ' ' + list[i].key);
      }
    });
    eq('every step lights something up on screen', misses.join(', ') || 'none', 'none');
  }
}

/* ─────────── the washer and the dryer actually run ─────────── */
console.log('\n— Laundry Day: both machines run —');
{
  const p = boot('laundry');
  if (p.bootError) bad('laundry — boots', p.bootError);
  else {
    const sim = p.ARG.sim;
    eq('it opens on the wash tab', sim.s.tab, 'wash');

    /* the loop alone must take a whole wash cycle to the end */
    sim.press('set', { dataset: { key: 'temp', value: '40' } });
    sim.press('start');
    p.pump(2100);                       // ~34 s of frames
    eq('the wash cycle finishes', sim.s.washDone, true);
    eq('  → and it is clean', sim.s.clean >= 0.85, true);
    eq('  → with a rating to show', sim.s.washStars >= 1, true);

    sim.press('tab', { dataset: { tab: 'dry' } });
    sim.press('start');
    p.pump(1800);                       // ~29 s of frames
    eq('the dryer cycle finishes', sim.s.dryDone, true);
    eq('  → dry enough to put away', sim.s.moisture <= 0.08, true);

    if (p.errors.length) bad('laundry — no errors while running', p.errors[0]);
    else ok('laundry — no errors while running');
  }
}

/* ─────────── the seed grows all the way to a tree ─────────── */
console.log('\n— From Seed to Tree: the whole life cycle —');
{
  const p = boot('tree');
  if (p.bootError) bad('tree — boots', p.bootError);
  else {
    const sim = p.ARG.sim;

    const grow = (frames, care) => {
      sim.fresh();
      sim.press('start');
      for (let i = 0; i < frames; i++) {
        const st = sim.STAGES[sim.s.stage];
        if (sim.s.phase === 'growing') {
          if (sim.s.sun !== st.sun) {
            sim.press('set', { dataset: { key: 'sun', value: String(st.sun) } });
          }
          if (care && sim.s.water < st.water[0] + 0.04) sim.press('water');
          if (!care && i % 4 === 0) sim.press('water');
        }
        p.pump(1);
        if (sim.s.phase === 'done' || sim.s.phase === 'wilted') break;
      }
      return sim.s;
    };

    const good = grow(8000, true);
    eq('the tree reaches seed dispersal', good.phase, 'done');
    eq('  → having been through every phase', good.stage, 7);
    eq('  → with all three stars', good.stars, 3);
    eq('  → and never lost health', good.minHealth, 1);

    const drowned = grow(3000, false);
    eq('overwatering kills the tree', drowned.phase, 'wilted');
    eq('  → and it says the roots drowned', drowned.reason, 'treeDrowned');

    if (p.errors.length) bad('tree — no errors while growing', p.errors[0]);
    else ok('tree — no errors while growing');
  }
}

/* ─────────── the sandwich: choose, cook, build ─────────── */
console.log('\n— Breakfast Sandwich: cook it just right —');
{
  const p = boot('sandwich');
  if (p.bootError) bad('sandwich — boots', p.bootError);
  else {
    const sim = p.ARG.sim;

    const make = (choices, cookSeconds) => {
      sim.fresh();
      Object.keys(choices).forEach(key => {
        sim.press('set', { dataset: { key: key, value: choices[key] } });
      });
      sim.press('action');          // to the pan
      sim.press('action');          // start cooking
      for (let t = 0; t < cookSeconds; t += 0.016) sim.tick(0.016);
      if (sim.s.phase === 'cook') sim.press('action');   // stop (unless it auto-stopped)
      if (sim.s.phase === 'ready') sim.press('action');  // build
      return sim.s;
    };

    const plain = make({}, 5);
    eq('the default sandwich is built', plain.phase, 'done');
    eq('  → with a perfect egg', plain.cookQuality >= 0.9, true);
    eq('  → but it is not balanced', plain.stars, 2);

    const balanced = make({ bread: 'wholemeal', spread: 'avocado', filling: 'eggcheese', veg: 'spinach' }, 5);
    eq('a balanced sandwich earns three stars', balanced.stars, 3);

    const runny = make({}, 2.5);
    eq('stopping early leaves the egg runny', runny.reason, 'sandwichRunny');
    eq('  → and loses a star', runny.stars, 1);

    const burnt = make({}, 9);
    eq('leaving it on the pan burns it', burnt.reason, 'sandwichBurnt');

    const soggy = make({ spread: 'none', veg: 'tomato' }, 5);
    eq('tomato with no spread makes the bread soggy', soggy.reason, 'sandwichSoggy');

    if (p.errors.length) bad('sandwich — no errors while cooking', p.errors[0]);
    else ok('sandwich — no errors while cooking');
  }
}

/* ─────────── water supply and the hot cylinder ─────────── */
console.log('\n— Water at Home: river to tap, then hot water —');
{
  const p = boot('waterhome');
  if (p.bootError) bad('waterhome — boots', p.bootError);
  else {
    const sim = p.ARG.sim;

    eq('the supply journey has eight steps', sim.SUPPLY.length, 8);
    eq('it opens on the supply tab', sim.s.tab, 'supply');

    for (let i = 0; i < 7; i++) sim.press('stepUp');
    eq('the tour reaches the tap', sim.s.step, 7);
    eq('  → and is marked complete', sim.s.supplyDone, true);

    sim.press('tab', { dataset: { tab: 'heater' } });
    eq('switching to the heater tab', sim.s.tab, 'heater');
    eq('cold water cannot be drawn yet', sim.press('draw').sound, 'deny');

    let t = 0;
    while (sim.s.temp < 60 && t < 60) { sim.tick(0.05); t += 0.05; }
    eq('the tank heats to 60 °C', sim.s.temp >= 59 && sim.s.temp <= 61, true);
    eq('  → the upper thermostat has switched off', sim.s.upperOn, false);
    eq('  → and the lower element takes over', sim.s.lowerOn, true);

    sim.press('draw');
    eq('a hot draw is recorded', sim.s.drawn, 1);
    eq('  → and completes the activity', sim.s.used, true);
    eq('  → the rating is three stars', sim.rating().stars, 3);

    if (p.errors.length) bad('waterhome — no errors while heating', p.errors[0]);
    else ok('waterhome — no errors while heating');
  }
}

/* ─────────── the water cycle tour ─────────── */
console.log('\n— Water Cycle: one drop, all the way round —');
{
  const p = boot('cycle');
  if (p.bootError) bad('cycle — boots', p.bootError);
  else {
    const sim = p.ARG.sim;
    eq('the cycle has eight stages', sim.STEPS.length, 8);

    for (let i = 0; i < 7; i++) sim.press('next');
    eq('the drop reaches the end of the cycle', sim.s.step, 7);
    eq('  → the whole cycle has been seen', sim.s.seenAll, true);

    sim.press('restart');
    eq('restarting returns to the sea', sim.s.step, 0);
    eq('  → and clears the completion', sim.s.seenAll, false);

    sim.press('watch');
    eq('watch mode turns on', sim.s.auto, true);
    for (let t = 0; t < 4.2; t += 0.05) sim.tick(0.05);
    eq('  → the clock advances the stage', sim.s.step, 1);

    if (p.errors.length) bad('cycle — no errors while watching', p.errors[0]);
    else ok('cycle — no errors while watching');
  }
}

/* ─────────── the weather forecast challenge ─────────── */
console.log('\n— Weather Station: read, forecast, reveal —');
{
  const p = boot('weather');
  if (p.bootError) bad('weather — boots', p.bootError);
  else {
    const sim = p.ARG.sim;
    eq('there are three forecast rounds', sim.ROUNDS.length, 3);
    eq('it opens on round 1', sim.s.round, 0);
    eq('the browser title is localized', p.document.title, '气象站 · 边玩边学');

    /* every reading and every instrument in the picture opens its explainer */
    const weatherHtml = fs.readFileSync(path.join(WWW, 'weather', 'index.html'), 'utf8');
    const weatherPanelJs = fs.readFileSync(path.join(WWW, 'weather', 'js', 'panel.js'), 'utf8');
    eq('six readings are instrument buttons',
       (weatherPanelJs.match(/instrument: '/g) || []).length, 6);
    eq('  → each names its instrument',
       /data-action="instrument" data-instrument=/.test(weatherPanelJs), true);
    eq('  → the panel has an instrument index button',
       /id="inst-open"/.test(weatherHtml) && /data-action="instruments"/.test(weatherHtml), true);
    const instrumentIds = ['anemometer', 'vane', 'rainGauge', 'thermometer',
      'hygrometer', 'barometer', 'sunshine', 'riverGauge'];
    eq('  → all eight instruments are tappable in the picture',
       instrumentIds.every(id => weatherHtml.includes('data-instrument="' + id + '"')), true);

    p.ARG.panel.showInstrumentIndex();
    eq('the instrument index opens',
       p.document.getElementById('instrument-overlay').hidden, false);
    eq('  → with eight instruments',
       (p.document.getElementById('inst-body').innerHTML.match(/class="inst-row"/g) || []).length, 8);
    p.ARG.panel.showInstrument('barometer');
    eq('  → the barometer explains itself',
       p.document.getElementById('inst-title').textContent, '气压计');
    eq('  → with what, how and how to read',
       /空盒气压计/.test(p.document.getElementById('inst-body').innerHTML), true);
    p.ARG.panel.showInstrument('hygrometer');
    eq('  → the same card in Chinese',
       p.document.getElementById('inst-title').textContent, '湿度计');
    p.ARG.panel.hideInstrument();
    eq('  → and it closes',
       p.document.getElementById('instrument-overlay').hidden, true);

    /* both wind instruments must turn about their own poles, not a point beside them */
    p.ARG.scene.render(0.016);
    eq('the anemometer turns on the mast top',
       / 79 150\)$/.test(p.document.getElementById('anemometer').getAttribute('transform') || ''), true);
    eq('the wind vane turns on its pole',
       / 109\.5 160\)$/.test(p.document.getElementById('vane').getAttribute('transform') || ''), true);

    /* the rotate() attribute already carries its centre; a CSS transform-origin
       would apply the centre a second time and send the cups into a wide orbit */
    const weatherCss = fs.readFileSync(path.join(WWW, 'weather', 'weather.css'), 'utf8');
    eq('  → with no CSS transform-origin on the anemometer',
       /#anemometer\s*\{[^}]*transform-origin/.test(weatherCss), false);

    const forecast = (f) => {
      sim.press('guess', { dataset: { forecast: f } });
      sim.press('submit');
      sim.press('next');
    };

    forecast('fair');
    eq('the first forecast is revealed', sim.s.round, 1);
    forecast('rain');
    eq('the second forecast is revealed', sim.s.round, 2);
    forecast('storm');
    eq('the three rounds are complete', sim.s.phase, 'done');
    eq('  → all three forecasts were right', sim.s.correct, 3);
    eq('  → and it pays three stars', sim.rate().stars, 3);
    eq('  → with the perfect card', sim.s.reason, 'weatherPerfect');

    sim.press('again');
    eq('trying again resets the rounds', sim.s.round, 0);
    eq('  → and the score', sim.s.correct, 0);

    if (p.errors.length) bad('weather — no errors while forecasting', p.errors[0]);
    else ok('weather — no errors while forecasting');
  }
}

/* ─────────── the four-stroke engine ─────────── */
console.log('\n— How a Car Engine Works: four strokes —');
{
  const p = boot('engine');
  if (p.bootError) bad('engine — boots', p.bootError);
  else {
    const sim = p.ARG.sim;
    eq('the engine has four strokes', sim.STROKES.length, 4);
    eq('it opens stopped', sim.s.running, false);
    eq('  → on the intake stroke', sim.current(), 0);

    sim.press('start');
    eq('START starts it', sim.s.running, true);
    p.pump(800);                    // 12.8 s at idle, three cycles
    eq('the four strokes have all been seen', sim.s.seen.join(''), 'truetruetruetrue');
    eq('  → and the sticker is earned', sim.s.done, true);
    eq('  → with one star', sim.s.stars, 1);

    sim.press('mode', { dataset: { mode: 'step' } });
    eq('STEP freezes the engine', sim.s.mode, 'step');
    eq('  → and stops it', sim.s.running, false);

    sim.press('again');
    sim.press('mode', { dataset: { mode: 'step' } });
    for (let i = 0; i < 4; i++) sim.press('next');
    eq('stepping through all four also completes it', sim.s.done, true);

    if (p.errors.length) bad('engine — no errors while running', p.errors[0]);
    else ok('engine — no errors while running');
  }
}

/* ─────────── the train's sky tiles must not clip their own clouds ─────────── */
console.log('\n— Train: sky layers —');
{
  const css = fs.readFileSync(path.join(WWW, 'train', 'train.css'), 'utf8');

  /* pull one rule body out of the stylesheet */
  const rule = name => {
    const i = css.indexOf(name + '{');
    if (i < 0) return null;
    return css.slice(i + name.length + 1, css.indexOf('}', i));
  };

  ['clouds', 'clouds2'].forEach(name => {
    const body = rule('.' + name);
    if (!body) { bad('.' + name + ' exists', 'rule not found'); return; }

    const size = body.match(/background-size:\s*([\d.]+)px\s+([\d.]+)px/);
    if (!size) { bad('.' + name + ' has a tile', 'no background-size'); return; }
    const tileH = Number(size[2]);

    /* the element must be at least as tall as the tile, or the bottom of the
       tile — and anything drawn in it — gets sliced off flat */
    const h = body.match(/height:\s*([\d.]+)px/);
    const elH = h ? Number(h[1]) : null;
    eq('.' + name + ' is tall enough for its tile', elH !== null && elH >= tileH, true);

    /* and no single puff may overhang the tile */
    const puffs = body.match(/circle\s+([\d.]+)px\s+at\s+[\d.]+px\s+([\d.]+)px/g) || [];
    eq('.' + name + ' has puffs to check', puffs.length > 0, true);

    let worst = 0;
    puffs.forEach(p => {
      const m = p.match(/circle\s+([\d.]+)px\s+at\s+[\d.]+px\s+([\d.]+)px/);
      worst = Math.max(worst, Number(m[2]) + Number(m[1]));
    });
    /* a truncated puff is what drew the seam, so this must never come back */
    eq('.' + name + ' puffs all fit inside the tile', worst <= tileH, true);
  });
}

/* ─────────── nothing inline: the CSP has no 'unsafe-inline' ─────────── */
console.log('\n— Nothing inline —');
{
  const pages = ['index.html', 'aircond/index.html', 'food/index.html', 'train/index.html',
    'breath/index.html', 'aircare/index.html', 'toilet/index.html', 'indah/index.html', 'hood/index.html',
    'laundry/index.html', 'tree/index.html', 'sandwich/index.html', 'waterhome/index.html',
    'cycle/index.html', 'weather/index.html', 'engine/index.html'];

  const inlineScript = [], inlineStyle = [];
  for (const rel of pages) {
    const s = fs.readFileSync(path.join(WWW, rel), 'utf8');
    if (/<script(?![^>]*\bsrc=)[^>]*>/.test(s)) inlineScript.push(rel);
    if (/\sstyle="/.test(s)) inlineStyle.push(rel);
  }

  /* the same thing built in script is just as blocked — that is how the train
     lost its vehicle widths: an innerHTML string with style="width:calc(...)" */
  const jsFiles = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.js')) jsFiles.push(p);
    }
  })(WWW);

  const jsStyle = [];
  for (const f of jsFiles) {
    /* strip comments first — this file's own explanation of the rule would
       otherwise trip it */
    const src = fs.readFileSync(f, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^[ \t]*\/\/.*$/gm, '');
    if (/style\s*=\s*["']/.test(src) || /setAttribute\(\s*['"]style['"]/.test(src)) {
      jsStyle.push(path.relative(WWW, f).split(path.sep).join('/'));
    }
  }

  eq('no page has an inline <script>', inlineScript.join(' ') || 'none', 'none');
  eq('no page has a style="..." attribute', inlineStyle.join(' ') || 'none', 'none');
  eq('no script builds a style="..." string', jsStyle.join(' ') || 'none', 'none');
}

/* ─────────── the home tiles are illustrations ─────────── */
console.log('\n— Home tiles —');
{
  const html = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');

  const tiles = html.match(/class="tile tile-[a-z]+(?: [^"]*)?"/g) || [];
  eq('the home screen has forty-seven tiles', tiles.length, 47);

  /* level-1 groups make the larger collection navigable */
  const groupBlocks = html.match(/<section class="group"[\s\S]*?<\/section>/g) || [];
  eq('the home screen has seven groups', groupBlocks.length, 7);
  const groupCounts = groupBlocks.map(b => (b.match(/class="tile tile-/g) || []).length);
  eq('  → grouped 4 / 4 / 3 / 9 / 10 / 6 / 11', groupCounts.join(','), '4,4,3,9,10,6,11');
  const groupKeys = groupBlocks.map(b => (b.match(/data-group="([^"]+)"/) || [])[1]);
  eq('  → home, kitchen, water, nature, body, science, machines',
     groupKeys.join(','), 'home,kitchen,water,nature,body,science,machines');
  eq('  → every group has a heading', (html.match(/class="group-title"/g) || []).length, 7);

  const svgs = html.match(/class="tile-svg"[^>]*viewBox="([^"]+)"/g) || [];
  eq('every tile is an illustration, not a stack of spans', svgs.length, 47);
  eq('  → all on one 96×96 canvas', svgs.every(s => /viewBox="0 0 96 96"/.test(s)), true);

  /* three depth layers — the parallax and the idle drift both count on them */
  const layer = n => (html.match(new RegExp('class="tl ' + n + '"', 'g')) || []).length;
  eq('every scene has a back, mid and front layer',
     layer('back') === 47 && layer('mid') === 47 && layer('front') === 47, true);

  /* the tile illustrations use one shared palette. Every paint a shape asks for
     has to exist, or the shape silently renders black — and a paint nobody uses
     is dead weight. Tile-owned ids are all `t` + a capital. */
  const ids = new Set();
  let m; const idRe = /\bid="(t[A-Z][\w]*)"/g;
  while ((m = idRe.exec(html))) ids.add(m[1]);

  const used = new Set();
  const uRe = /url\(#(t[A-Z][\w]*)\)/g;
  while ((m = uRe.exec(html))) used.add(m[1]);

  eq('the shared palette is defined', ids.size >= 6, true);
  eq('  → nothing references a paint that does not exist',
     [...used].filter(id => !ids.has(id)).sort().join(' ') || 'none', 'none');
  eq('  → and nothing is defined but never used',
     [...ids].filter(id => !used.has(id)).sort().join(' ') || 'none', 'none');

  /* the character bible's own values, so a tile cannot drift off-palette */
  [['skin', '#ffd7b0'], ['hair', '#2f2a35'], ['shirt', '#67e8f9']].forEach(([what, c]) =>
    eq('the palette keeps Kai\u2019s ' + what + ' at ' + c, html.indexOf('"' + c + '"') >= 0, true));
}

/* ─────────── phone and iPad layouts ─────────── */
/* ─────────── the two-level menu ─────────── */
console.log('\n— The two-level menu —');
{
  const html = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  const homeJs = fs.readFileSync(path.join(WWW, 'home.js'), 'utf8');
  const homeCss = fs.readFileSync(path.join(WWW, 'home.css'), 'utf8');

  eq('the home has a topic grid', /id="cat-grid"/.test(html), true);
  eq('  → and a back button', /id="cat-back"/.test(html), true);
  eq('  → the activity groups are in the page',
     /<div class="groups" id="groups">/.test(html), true);
  eq('the topics are built from the groups', /function buildCategories/.test(homeJs), true);
  eq('  → with a route for deep links',
     /function renderRoute/.test(homeJs) && /history\.pushState/.test(homeJs), true);
  eq('  → and a description for every topic',
     (homeJs.match(/cat[A-Z][a-zA-Z]+Desc:/g) || []).length >= 14, true);
  eq('the group headings are not repeated',
     /#groups \.group-title\{display:none;\}/.test(homeCss), true);
  eq('the newest topic spans the full row',
     /\.cat-card\[data-cat="machines"\]\{grid-column:1\/-1;\}/.test(homeCss), true);

  /* every activity's Menu button must land on its own topic */
  const topicOf = {
    aircond: 'home', aircare: 'home', laundry: 'home',
    food: 'kitchen', sandwich: 'kitchen', hood: 'kitchen',
    waterhome: 'water', toilet: 'water', indah: 'water',
    tree: 'nature', cycle: 'nature', weather: 'nature',
    breath: 'body', train: 'body', engine: 'body',
    electric: 'science', magnet: 'science', light: 'science', sunbear: 'science',
    speaker: 'machines', computer: 'machines', power: 'machines', safety: 'machines',
    motor: 'machines', camera: 'machines', testpanel: 'machines', kitlab: 'machines',
    ear: 'body', eye: 'body', rainbow: 'science', baggage: 'body', restaurant: 'kitchen',
    teeth: 'body', biomes: 'nature', telegraph: 'machines', blood: 'body', flow: 'body', plant: 'nature', thunder: 'nature', gps: 'machines', carwash: 'machines', temp: 'science', season: 'nature', eclipse: 'nature', quake: 'nature', cooler: 'home', brave: 'body'
  };
  const wrong = Object.keys(topicOf).filter(function (dir) {
    const page = fs.readFileSync(path.join(WWW, dir, 'index.html'), 'utf8');
    return page.indexOf('href="../index.html#' + topicOf[dir] + '"') < 0;
  });
  eq('every activity Menu button returns to its topic', wrong.join(' ') || 'none', 'none');
}

console.log('\n— Phone and iPad layouts —');
{
  const ui = fs.readFileSync(path.join(WWW, 'shared', 'ui.css'), 'utf8');
  const shell = fs.readFileSync(path.join(WWW, 'shared', 'shell.js'), 'utf8');
  const homeCss = fs.readFileSync(path.join(WWW, 'home.css'), 'utf8');

  /* a portrait phone stacks the scene above a full-width control sheet */
  eq('a phone stacks the scene above the controls',
     /main\.has-panel\s*\{\s*flex-direction:column/.test(ui), true);
  eq('  → the control sheet is full width and content-sized',
     /main\.has-panel > #ctl-panel[\s\S]*?width:100% !important[\s\S]*?height:var\(--sheet-h, 50%\) !important/.test(ui), true);
  eq('  → and scrolls instead of shrinking the controls',
     /main\.has-panel > #ctl-panel[\s\S]*?overflow-y:auto !important/.test(ui), true);
  eq('  → note cards hug their text',
     /\.fact-card,\s*\.fact\{\s*flex:0 0 auto !important/.test(ui), true);
  eq('  → meter cards hug their gauges',
     /main\.has-panel \.meters[\s\S]*?flex:0 0 auto !important/.test(ui), true);
  eq('  → and the card itself is fitted to its controls',
     /\.ctl\.fit-card[\s\S]*?height:var\(--card-h\) !important/.test(ui), true);
  const trainHtml = fs.readFileSync(path.join(WWW, 'train', 'index.html'), 'utf8');
  eq('  → the train keeps its bottom cab bar',
     /id="(?:ctl|remote|deck|panel)-panel"/.test(trainHtml), false);

  eq('the shell marks pages that have a control panel',
     /classList\.add\('has-panel'\)/.test(shell), true);
  eq('  → and scales it by the screen width on a phone',
     /function stackPanel/.test(shell), true);
  eq('  → fitting the card to its controls',
     /function fitCard/.test(shell) && /function fitRow/.test(shell), true);
  eq('  → and refitting when a pane or its text changes',
     /MutationObserver\(queueFit\)/.test(shell), true);

  const panelPages = ['aircond', 'aircare', 'breath', 'cycle', 'engine', 'food', 'hood',
    'indah', 'laundry', 'sandwich', 'toilet', 'tree', 'waterhome', 'weather',
    'electric', 'magnet', 'light', 'sunbear', 'speaker', 'computer', 'power', 'safety',
    'motor', 'camera', 'testpanel', 'kitlab', 'ear', 'eye', 'rainbow', 'baggage', 'restaurant', 'teeth', 'biomes', 'telegraph', 'blood', 'flow', 'plant', 'thunder', 'gps', 'carwash', 'temp', 'season', 'eclipse', 'quake', 'cooler', 'brave'];
  const missing = panelPages.filter(p => {
    const js = fs.readFileSync(path.join(WWW, p, 'js', 'main.js'), 'utf8');
    return !/ARG\.shell\.isStacked\(\)/.test(js) || !/ARG\.shell\.stackPanel\(/.test(js);
  });
  eq('every panel activity uses the stacked phone layout', missing.join(' ') || 'none', 'none');

  /* the menu is three balanced columns, and the old odd-tile exception is gone */
  eq('the home tiles are a three-column grid',
     /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/.test(homeCss), true);
  eq('  → with no odd-tile exception left',
     /:last-child:nth-child\(odd\)/.test(homeCss), false);
  eq('  → and the sticker book fits four across on a phone',
     /minmax\(70px,1fr\)/.test(homeCss), true);

  /* the two four-lesson groups are 2 × 2 on a phone, 4 across on a tablet */
  eq('the four-lesson groups are 2 × 2 on a phone',
     /\.group\[data-group="science"\] \.tiles,[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(homeCss), true);
  eq('  → and four across on a tablet',
     /\.group\[data-group="science"\] \.tiles,[\s\S]*?grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/.test(homeCss), true);
}

/* ─────────── metadata, safety notes and accessible names ─────────── */
console.log('\n— Metadata, safety and accessible names —');
{
  const pages = ['.', 'aircond', 'aircare', 'breath', 'cycle', 'engine', 'food', 'hood',
    'indah', 'laundry', 'sandwich', 'toilet', 'tree', 'waterhome', 'weather', 'train',
    'electric', 'magnet', 'light', 'sunbear', 'speaker', 'computer', 'power', 'safety'];
  const htmlOf = p => fs.readFileSync(path.join(WWW, p, 'index.html'), 'utf8');

  const noDesc = pages.filter(p => !/name="description"\s+content="[^"]+"/.test(htmlOf(p)));
  eq('every page has a meta description', noDesc.join(' ') || 'none', 'none');
  const noZh = pages.filter(p => !/<html lang="zh-CN">/.test(htmlOf(p)));
  eq('  → and declares Chinese', noZh.join(' ') || 'none', 'none');
  const badTitle = pages.filter(p => !/<title>[^<]*边玩边学<\/title>/.test(htmlOf(p)));
  eq('  → and a localized Chinese title', badTitle.join(' ') || 'none', 'none');

  const aircareState = fs.readFileSync(path.join(WWW, 'aircare', 'js', 'state.js'), 'utf8');
  eq('the aircon wash marks the three dangerous steps',
     (aircareState.match(/adult: true/g) || []).length, 3);
  eq('  → and shows a grown-up warning',
     /id="adult-note"/.test(htmlOf('aircare')), true);
  eq('the sandwich warns about the stove',
     /data-i18n="cookSafety"/.test(htmlOf('sandwich')), true);
  eq('the hot-water panel warns about scalding',
     /data-i18n="hotSafety"/.test(htmlOf('waterhome')), true);
  eq('the breathing panel warns about forcing it',
     /data-i18n="breathSafety"/.test(htmlOf('breath')), true);
  eq('  → and the safety strings are translated',
     /cookSafety:/.test(fs.readFileSync(path.join(WWW, 'sandwich', 'js', 'i18n.js'), 'utf8')) &&
     /hotSafety:/.test(fs.readFileSync(path.join(WWW, 'waterhome', 'js', 'i18n.js'), 'utf8')) &&
     /breathSafety:/.test(fs.readFileSync(path.join(WWW, 'breath', 'js', 'i18n.js'), 'utf8')) &&
     /adultNote:/.test(fs.readFileSync(path.join(WWW, 'aircare', 'js', 'i18n.js'), 'utf8')), true);

  const sandwichI18n = fs.readFileSync(path.join(WWW, 'sandwich', 'js', 'i18n.js'), 'utf8');
  eq('the sandwich scene labels are translated',
     /lPan:/.test(sandwichI18n) && /lEgg:/.test(sandwichI18n) && /lBread:/.test(sandwichI18n), true);
  eq('  → and the pre-render speech bubbles are Chinese',
     /id="speech">我饿了！/.test(htmlOf('food')) &&
     /id="speech">很平静。/.test(htmlOf('breath')), true);

  const air = htmlOf('aircond');
  const labelled = ['power', 'fan', 'lock', 'light', 'reset'].every(k =>
    new RegExp('data-action="' + k + '"[^>]*aria-label=').test(air));
  eq('the aircon remote names its icon-only keys', labelled, true);
  eq('  → and the shared icon buttons are named in both languages',
     /Sound effects \/ 音效/.test(fs.readFileSync(path.join(WWW, 'shared', 'a11y.js'), 'utf8')), true);
}

/* ─────────── the sticker book draws on the home screen ─────────── */
console.log('\n— Sticker book on the home screen —');
{
  const html = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  eq('the home page has a book', /id="book-grid"/.test(html), true);
  eq('  → with a counter', /id="book-count"/.test(html), true);

  const p = boot('.');
  if (p.bootError) bad('home — boots', p.bootError);
  else eq('the book draws itself on boot', p.document.getElementById('book-count').textContent, '0 / 52');
}

/* ─────────── the science lab: steps, words and reading ─────────── */
console.log('\n— Science and machines: eight step-by-step lessons —');
{
  const lessons = [
    { dir: 'electric', sticker: 'electric',
      labs: ['battery', 'loop', 'switch', 'bulb', 'conductors', 'safe'] },
    { dir: 'magnet', sticker: 'magnet',
      labs: ['attract', 'poles', 'pairs', 'field', 'chain', 'compass'] },
    { dir: 'light', sticker: 'light',
      labs: ['sources', 'straight', 'shadow', 'near', 'mirror', 'refract'] },
    { dir: 'sunbear', sticker: 'sunbear',
      labs: ['size', 'patch', 'tongue', 'food', 'climb', 'protect'] },
    { dir: 'speaker', sticker: 'speaker',
      labs: ['speaker', 'motor', 'signal', 'cone', 'pitch', 'volume'] },
    { dir: 'computer', sticker: 'computer',
      labs: ['input', 'cpu', 'ram', 'storage', 'output', 'program'] },
    { dir: 'power', sticker: 'power',
      labs: ['plant', 'stepup', 'grid', 'sub', 'meter', 'socket'] },
    { dir: 'safety', sticker: 'safety',
      labs: ['socket', 'water', 'overload', 'cord', 'earth', 'storm'] },
    { dir: 'ear', sticker: 'ear',
      labs: ['sound', 'pinna', 'eardrum', 'ossicles', 'cochlea', 'brain'] },
    { dir: 'eye', sticker: 'eye',
      labs: ['light', 'cornea', 'pupil', 'lens', 'retina', 'brain'] },
    { dir: 'rainbow', sticker: 'rainbow',
      labs: ['white', 'refract', 'prism', 'drop', 'colours', 'make'] },
    { dir: 'teeth', sticker: 'teeth',
      labs: ['ready', 'outer', 'inner', 'chew', 'tongue', 'finish'] },
    { dir: 'biomes', sticker: 'biomes',
      labs: ['intro', 'desert', 'forest', 'grassland', 'tundra', 'aquatic'] },
    { dir: 'blood', sticker: 'blood',
      labs: ['intro', 'red', 'white', 'platelet', 'plasma', 'marrow'] },
    { dir: 'flow', sticker: 'flow',
      labs: ['flow', 'vessels', 'breathe', 'airway', 'diaphragm', 'alveoli'] },
    { dir: 'plant', sticker: 'plant',
      labs: ['sun', 'leaf', 'inputs', 'split', 'glucose', 'ocean'] },
    { dir: 'thunder', sticker: 'thunder',
      labs: ['sound', 'charge', 'bolt', 'heat', 'speed', 'safe'] },
    { dir: 'gps', sticker: 'gps',
      labs: ['sat', 'signal', 'time', 'trilat', 'clock', 'use'] },
    { dir: 'carwash', sticker: 'carwash',
      labs: ['dirt', 'pump', 'rinse', 'soap', 'dry', 'auto'] },
    { dir: 'temp', sticker: 'temp',
      labs: ['thermo', 'ice', 'room', 'boil', 'hot', 'cold'] },
    { dir: 'season', sticker: 'season',
      labs: ['daynight', 'morning', 'tilt', 'equinox', 'summer', 'winter'] },
    { dir: 'eclipse', sticker: 'eclipse',
      labs: ['shadows', 'phases', 'solar', 'lunar', 'tilt', 'safe'] },
    { dir: 'quake', sticker: 'quake',
      labs: ['plates', 'stress', 'focus', 'waves', 'measure', 'safe'] }
  ];

  const lessonJs = fs.readFileSync(path.join(WWW, 'shared', 'lesson.js'), 'utf8');
  eq('the lesson engine reads the sentence aloud with the word highlight',
     /speakIn\(els\.fact/.test(lessonJs), true);
  eq('  → and a key word can be tapped to hear it',
     /data-action="word"/.test(lessonJs) && /function sayWord/.test(lessonJs), true);
  eq('  → a step is read as soon as it opens',
     /if \(!opts\.silent\) speakStep\(\)/.test(lessonJs), true);

  for (const L of lessons) {
    const p = boot(L.dir);
    if (p.bootError) { bad(L.dir + ' — boots', p.bootError); continue; }

    eq(L.dir + ' has six lesson steps', p.ARG.lesson.total, 6);

    /* every step must be teachable: a title, a sentence and key words */
    const thin = p.ARG.sim.STEPS.filter(s => !s.title || !s.fact || !(s.words || []).length);
    eq('  → every step has a title, a sentence and words', thin.length, 0);

    /* the part the step points at must exist in the page */
    const html = fs.readFileSync(path.join(WWW, L.dir, 'index.html'), 'utf8');
    const labSet = new Set();
    let mm;
    const labRe = /data-lab="([^"]+)"/g;
    while ((mm = labRe.exec(html))) String(mm[1]).split(/\s+/).forEach(k => labSet.add(k));
    const missing = L.labs.filter(k => !labSet.has(k));
    eq('  → every step has a part to light up', missing.join(' ') || 'none', 'none');

    /* an AI illustration can replace the hand-drawn SVG per step */
    eq('  → an art plate slot exists', /id="art-plate"/.test(html), true);
    eq('  → the plate loader is included', /shared\/art\.js/.test(html), true);
    const sceneJs = fs.readFileSync(path.join(WWW, L.dir, 'js', 'scene.js'), 'utf8');
    eq('  → each step asks for its plate',
       new RegExp("ARG\\.art\\.show\\('" + L.dir + "'").test(sceneJs), true);

    /* tapping NEXT through all six steps completes the lesson and pays the sticker */
    for (let i = 0; i < 5; i++) p.ARG.lesson.press('next');
    eq('  → the last step marks the lesson complete', p.ARG.sim.s.seenAll, true);
    eq('  → and pays its sticker', p.ARG.progress.starsOf(L.sticker), 1);

    /* restarting must return to step one and clear the completion */
    p.ARG.lesson.restart();
    eq('  → start again returns to the first step', p.ARG.sim.s.step, 0);
    eq('  → and clears the completion', p.ARG.sim.s.seenAll, false);

    if (p.errors.length) bad(L.dir + ' — no errors while stepping', p.errors[0]);
    else ok(L.dir + ' — no errors while stepping');
  }
}

/* ─────────── the after-meal lesson is inside the eating game ─────────── */
console.log('\n— After a meal: rest or run? —');
{
  const html = fs.readFileSync(path.join(WWW, 'food', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(WWW, 'food', 'js', 'aftermeal.js'), 'utf8');
  const i18n = fs.readFileSync(path.join(WWW, 'food', 'js', 'i18n.js'), 'utf8');

  eq('the eating game has an after-meal button', /id="btn-after"/.test(html), true);
  eq('  → and a dialog for it', /id="after-overlay"/.test(html) && /id="after-body"/.test(html), true);
  eq('  → loaded beside the main script', /js\/aftermeal\.js/.test(html), true);
  eq('  → it branches between resting and running',
     /data-choice/.test(js) && /afterRestSay/.test(js) && /afterRunSay/.test(js), true);
  eq('  → and warns about pain',
     /afterKeepSay/.test(js) && /afterPain/.test(html), true);
  eq('  → every string exists in Chinese',
     /afterIntro/.test(i18n) && /饭后/.test(i18n) && /afterRule/.test(i18n), true);
}

/* ─────────── the language gate ─────────── */
console.log('\n— Language gate —');
{
  const gate = fs.readFileSync(path.join(WWW, 'shared', 'lang.js'), 'utf8');
  eq('five one-digit sums are required', /NEED\s*=\s*5/.test(gate), true);
  eq('  → and unlock five minutes', /SECONDS\s*=\s*300/.test(gate), true);
  eq('  → Chinese is the default', /set\('arg\.lang', 'zh'\)/.test(gate), true);
  eq('  → a countdown is shown', /lang-timer/.test(gate) && /tick/.test(gate), true);
  eq('  → the questions are a + b', /a \+ b/.test(gate) && /Math\.random/.test(gate), true);
  eq('  → eight number options', /OPTIONS\s*=\s*8/.test(gate) && /lang-quiz-options/.test(gate), true);
  eq('  → no OS number input', /lang-quiz-input/.test(gate), false);
  eq('  → a wrong choice moves to the next question',
     /wrong\+\+/.test(gate) && /setTimeout\(newQuestion/.test(gate), true);
  eq('  → more than 20 wrong restarts the quiz',
     /MAX_WRONG\s*=\s*20/.test(gate) && /wrong > MAX_WRONG/.test(gate), true);
  eq('  → the timeout returns to Chinese', /switchToChinese/.test(gate), true);
}

/* ─────────── Play layer across every activity ─────────── */
console.log('\n— Play layer across every activity —');
{
  const config = fs.readFileSync(path.join(WWW, 'shared', 'playconfig.js'), 'utf8');
  const dirs = ['aircond','food','train','breath','aircare','toilet','indah','hood','laundry','tree','sandwich','waterhome','cycle','weather','engine','electric','magnet','light','sunbear','speaker','computer','power','safety','motor','camera','testpanel','kitlab','ear','eye','rainbow','baggage','restaurant','biomes'];
  eq('every non-teeth activity has a Play config', (config.match(/^\s+\w+: C\(/gm) || []).length, dirs.length);
  const missing = dirs.filter(d => {
    const h = fs.readFileSync(path.join(WWW, d, 'index.html'), 'utf8');
    return !/shared\/playkit\.js/.test(h) || !new RegExp('data-page="' + d + '"').test(h);
  });
  eq('  → every page loads it and names its activity', missing.join(',') || 'none', 'none');
  eq('  → reaching the good range awards mastery stars', /award\(cfg\.sticker, 3\)/.test(fs.readFileSync(path.join(WWW, 'shared', 'playkit.js'), 'utf8')), true);
}

/* ─────────── Phase 1 bespoke games ─────────── */
console.log('\n— Phase 1 bespoke games —');
{
  const dirs = ['electric','magnet','light','eye','rainbow'];
  const missing = dirs.filter(d => {
    const h = fs.readFileSync(path.join(WWW, d, 'index.html'), 'utf8');
    return !/id="btn-play"/.test(h) || !/playlab\.css/.test(h) || !/js\/play\.js/.test(h);
  });
  eq('all five Phase 1 pages have a bespoke Play hook', missing.join(',') || 'none', 'none');
  eq('  → Electricity builds and closes a circuit',
     /slot-battery/.test(fs.readFileSync(path.join(WWW, 'electric', 'js', 'play.js'), 'utf8')), true);
  eq('  → Magnets drag and collect iron',
     /pointerdown/.test(fs.readFileSync(path.join(WWW, 'magnet', 'js', 'play.js'), 'utf8')), true);
  eq('  → Light and Eye use live controls',
     /shadowWidth/.test(fs.readFileSync(path.join(WWW, 'light', 'js', 'play.js'), 'utf8')) &&
     /required/.test(fs.readFileSync(path.join(WWW, 'eye', 'js', 'play.js'), 'utf8')), true);
  eq('  → Rainbow appears at the target angle',
     /pl-arcs/.test(fs.readFileSync(path.join(WWW, 'rainbow', 'js', 'play.js'), 'utf8')), true);
}

/* ─────────── Phase 2 and 3 bespoke games ─────────── */
console.log('\n— Phase 2 and 3 bespoke games —');
{
  const dirs = ['cycle','toilet','indah','waterhome','engine','ear','safety','aircond','train','laundry','breath','motor','camera','testpanel'];
  const missing = dirs.filter(d => {
    const h = fs.readFileSync(path.join(WWW, d, 'index.html'), 'utf8');
    return !/id="btn-play"/.test(h) || !/shared\/playlab\.css/.test(h) || !/js\/play\.js/.test(h);
  });
  eq('all fourteen Phase 2/3 pages have a bespoke Play hook', missing.join(',') || 'none', 'none');
  eq('  → Phase 2 mechanics exist',
     /STAGES/.test(fs.readFileSync(path.join(WWW, 'cycle', 'js', 'play.js'), 'utf8')) &&
     /CASES/.test(fs.readFileSync(path.join(WWW, 'toilet', 'js', 'play.js'), 'utf8')) &&
     /oxygen/.test(fs.readFileSync(path.join(WWW, 'indah', 'js', 'play.js'), 'utf8')) &&
     /data-valve/.test(fs.readFileSync(path.join(WWW, 'waterhome', 'js', 'play.js'), 'utf8')) &&
     /crank/.test(fs.readFileSync(path.join(WWW, 'engine', 'js', 'play.js'), 'utf8')) &&
     /pl-freq/.test(fs.readFileSync(path.join(WWW, 'ear', 'js', 'play.js'), 'utf8')) &&
     /HAZARDS/.test(fs.readFileSync(path.join(WWW, 'safety', 'js', 'play.js'), 'utf8')), true);
  eq('  → Phase 3 mechanics exist',
     /pl-win/.test(fs.readFileSync(path.join(WWW, 'aircond', 'js', 'play.js'), 'utf8')) &&
     /pl-signal/.test(fs.readFileSync(path.join(WWW, 'train', 'js', 'play.js'), 'utf8')) &&
     /data-bin/.test(fs.readFileSync(path.join(WWW, 'laundry', 'js', 'play.js'), 'utf8')) &&
     /pl-add-o2/.test(fs.readFileSync(path.join(WWW, 'breath', 'js', 'play.js'), 'utf8')) &&
     /pl-fan/.test(fs.readFileSync(path.join(WWW, 'motor', 'js', 'play.js'), 'utf8')) &&
     /pl-ap/.test(fs.readFileSync(path.join(WWW, 'camera', 'js', 'play.js'), 'utf8')) &&
     /data-test/.test(fs.readFileSync(path.join(WWW, 'testpanel', 'js', 'play.js'), 'utf8')), true);
}

/* ─────────── Morse Telegraph ─────────── */
console.log('\n— Morse Telegraph —');
{
  const html = fs.readFileSync(path.join(WWW, 'telegraph', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(WWW, 'telegraph', 'js', 'state.js'), 'utf8');
  eq('the telegraph has a key and sounder', /tg-key/.test(html) && /tg-sounder/.test(html), true);
  eq('  → five different words in the set', (js.match(/w: '/g) || []).length, 5);
  eq('  → the timing threshold is defined', /DOT\s*=\s*220/.test(js), true);
  eq('  → there are no dot/dash shortcut buttons', /dot-btn/.test(html), false);
}

/* ─────────── Play mode: direct brushing ─────────── */
console.log('\n— Play mode: Brush Your Teeth —');
{
  const html = fs.readFileSync(path.join(WWW, 'teeth', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(WWW, 'teeth', 'js', 'play.js'), 'utf8');
  eq('the teeth lesson has a Play button', /id="btn-play"/.test(html), true);
  eq('  → and a brushing overlay', /id="play-overlay"/.test(html) && /id="plaque-layer"/.test(html), true);
  eq('  → the play logic is loaded', /js\/play\.js/.test(html), true);
  eq('  → dragging the brush removes plaque',
     /pointerdown/.test(js) && /removeAt/.test(js) && /SPOTS/.test(js), true);
  eq('  → clearing it awards mastery stars', /award\('teeth', 3\)/.test(js), true);
}

/* ─────────── Admin analytics dashboard ─────────── */
console.log('\n— Admin analytics dashboard —');
{
  const dirs = PAGES.map(p => p.dir);
  const missing = dirs.filter(d => {
    const h = fs.readFileSync(path.join(WWW, d, 'index.html'), 'utf8');
    return !/shared\/telemetry\.js/.test(h);
  });
  const homeHas = /shared\/telemetry\.js/.test(fs.readFileSync(path.join(WWW, 'index.html'), 'utf8'));
  eq('every activity page loads telemetry', missing.join(',') || 'none', 'none');
  eq('the home page loads telemetry too', homeHas, true);
  const tel = fs.readFileSync(path.join(WWW, 'shared', 'telemetry.js'), 'utf8');
  eq('  → it sends section durations to the analytics API',
     /api\/analytics\/event/.test(tel) && /arg:section/.test(tel), true);
  const admin = fs.readFileSync(path.join(WWW, 'admin', 'admin.js'), 'utf8');
  eq('the admin dashboard has a tracking toggle',
     /api\/analytics\/toggle/.test(admin) && /Disable tracking/.test(admin), true);
  const modMissing = dirs.filter(d => {
    const h = fs.readFileSync(path.join(WWW, d, 'index.html'), 'utf8');
    return !/shared\/modules\.js/.test(h);
  });
  eq('every activity page loads the module gate', modMissing.join(',') || 'none', 'none');
  eq('the admin dashboard can toggle a single game module',
     /api\/modules\/toggle/.test(admin) && /data-mod/.test(admin), true);
}

/* ─────────── Static audit ─────────── */
console.log('\n— Static audit —');
{
  const sw = fs.readFileSync(path.join(WWW, 'sw.js'), 'utf8');
  const assets = (sw.match(/const ASSETS = \[([\s\S]*?)\];/) || ['', ''])[1]
    .match(/'([^']+)'/g) || [];
  const missing = assets.map(x => x.slice(1, -1)).filter(a => !fs.existsSync(path.join(WWW, a)));
  eq('every service-worker asset exists', missing.join(',') || 'none', 'none');
  const htmls = [];
  (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
      const full = path.join(dir, d.name);
      if (d.isDirectory()) { if (d.name !== 'art') walk(full); }
      else if (d.name.endsWith('.html')) htmls.push(full);
    });
  })(WWW);
  const dupes = [];
  htmls.forEach(f => {
    const s = fs.readFileSync(f, 'utf8');
    const ids = s.match(/\sid="([^"]+)"/g) || [];
    const seen = new Set();
    ids.forEach(x => {
      const id = x.slice(5, -1);
      if (seen.has(id)) dupes.push(path.relative(WWW, f) + '#' + id);
      seen.add(id);
    });
  });
  eq('no page has duplicate element ids', dupes.join(',') || 'none', 'none');
  eq('every page has a viewport, title and description',
     htmls.every(f => {
       const s = fs.readFileSync(f, 'utf8');
       return /name="viewport"/.test(s) && /<title>/.test(s) && /name="description"/.test(s);
     }), true);
}

/* ─────────── Delight layer ─────────── */
console.log('\n— Delight layer —');
{
  const dirs = PAGES.map(p => p.dir);
  const missing = dirs.filter(d => {
    const h = fs.readFileSync(path.join(WWW, d, 'index.html'), 'utf8');
    return !/shared\/delight\.js/.test(h);
  });
  const homeHas = /shared\/delight\.js/.test(fs.readFileSync(path.join(WWW, 'index.html'), 'utf8'));
  eq('every activity and home load the delight layer', missing.join(',') || (homeHas ? 'none' : 'home'), 'none');
  const d = fs.readFileSync(path.join(WWW, 'shared', 'delight.js'), 'utf8');
  eq('  → confetti + random play + reduced-motion handling',
     /dl-random/.test(d) && /burst/.test(d) && /prefers-reduced-motion/.test(fs.readFileSync(path.join(WWW, 'shared', 'ui.css'), 'utf8')), true);
}

/* ─────────── 3D depth layer ─────────── */
console.log('\n— 3D depth layer —');
{
  const dirs = PAGES.map(p => p.dir);
  const missing = dirs.filter(d => {
    const h = fs.readFileSync(path.join(WWW, d, 'index.html'), 'utf8');
    return !/shared\/depth\.css/.test(h) || !/shared\/depth\.js/.test(h);
  });
  const home = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  if (!/shared\/depth\.css/.test(home) || !/shared\/depth\.js/.test(home)) missing.push('home');
  eq('every page loads the 3D depth stage', missing.join(',') || 'none', 'none');
  const css = fs.readFileSync(path.join(WWW, 'shared', 'depth.css'), 'utf8');
  const js = fs.readFileSync(path.join(WWW, 'shared', 'depth.js'), 'utf8');
  eq('  → perspective tile tilt, floor grid and stage lighting exist',
     /perspective\(/.test(css) && /--rx/.test(css) && /rotateX/.test(css) && /--sx/.test(js), true);
}

/* ─────────── Brave Shot Quest safety & design ─────────── */
console.log('\n— Brave Shot Quest —');
{
  const h = fs.readFileSync(path.join(WWW, 'brave', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(WWW, 'brave', 'js', 'i18n.js'), 'utf8');
  const st = fs.readFileSync(path.join(WWW, 'brave', 'js', 'state.js'), 'utf8');
  eq('clinic adventure has pause, guide and a no-failure rule',
     /btn-pause/.test(h) && /help-overlay/.test(h) && /pause-overlay/.test(h) && /Crying is okay/.test(js), true);
  eq('  → it never promises “won’t hurt”, and tokens come from calm cards/pause',
     !/Shots (won’t|won't) hurt/i.test(js) && /S\.tokens\+\+/.test(st) && /askPause/.test(st), true);
  eq('  → no needle imagery: gentle poke sticker and bandage only',
     /pokeDone/.test(st) && /br-bandage/.test(h) && !/syringe/i.test(h), true);
}

/* ─────────── Child feedback and reading ─────────── */
console.log('\n— Child feedback and reading —');
{
  const kit = fs.readFileSync(path.join(WWW, 'shared', 'playkit.js'), 'utf8');
  const lab = fs.readFileSync(path.join(WWW, 'shared', 'playlab.js'), 'utf8');
  const voice = fs.readFileSync(path.join(WWW, 'shared', 'voice.js'), 'utf8');
  eq('shared experiments have large −/+ buttons and spoken outcomes',
     /pk-minus/.test(kit) && /pk-plus/.test(kit) && /update\(\{ speak: true \}\)/.test(kit), true);
  eq('bespoke Play reads instructions and announces slider feedback',
     /opts\.narration/.test(lab) && /announceNote/.test(lab) && /e\.target\.type === 'range'/.test(lab), true);
  eq('theory guides have explicit Read/Stop and caption Replay controls',
     /btn-read-guide/.test(voice) && /tts-replay/.test(voice) && /replayCaption/.test(voice), true);
}

/* ─────────── Train scene geometry ─────────── */
console.log('\n— Train scene geometry —');
{
  const depth = fs.readFileSync(path.join(WWW, 'shared', 'depth.css'), 'utf8');
  const trainCss = fs.readFileSync(path.join(WWW, 'train', 'train.css'), 'utf8');
  eq('shared 3D styling never overrides custom scene-child positioning',
     !/#scene\s*>\s*\*/.test(depth), true);
  eq('the train keeps its absolute position and own z-index',
     /\.train\{[^}]*position:absolute[^}]*z-index:8/.test(trainCss.replace(/\s+/g, ' ')), true);
}

/* ─────────── report ─────────── */
console.log('\n' + '─'.repeat(72));
console.log(passed + ' passed, ' + failed + ' failed');
if (failed) {
  console.log('\nFailures:');
  failures.forEach(f => console.log('  • ' + f));
  process.exit(1);
}
