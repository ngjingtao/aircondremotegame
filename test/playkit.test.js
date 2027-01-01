/* test/playkit.test.js — press the shared experiment like a child would.
   No browser dependency: a tiny DOM records the actual button listeners. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let passed = 0, failed = 0;
function ok(label, cond, extra) {
  if (cond) { passed++; console.log('  ok   ' + label); }
  else { failed++; console.log('  FAIL ' + label + (extra ? ': ' + extra : '')); }
}
function eq(label, actual, want) { ok(label + ' (' + actual + ')', actual === want, 'want ' + want); }

function boot() {
  const byId = Object.create(null);
  const calls = { spoken: [], sounds: [], awards: [] };

  function element(tag, id) {
    const classes = new Set();
    const listeners = {};
    const el = {
      tagName: (tag || 'div').toUpperCase(), id: id || '', hidden: false,
      value: '', min: '', max: '', step: '', textContent: '', title: '', type: '',
      parentNode: null, children: [], style: {},
      classList: {
        add(...names) { names.forEach(n => classes.add(n)); },
        remove(...names) { names.forEach(n => classes.delete(n)); },
        toggle(name, on) { if (on) classes.add(name); else classes.delete(name); },
        contains(name) { return classes.has(name); }
      },
      dataset: {},
      setAttribute(k, v) { this['attr-' + k] = String(v); },
      getAttribute(k) { return this['attr-' + k] || null; },
      addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
      dispatch(type, extra) {
        const ev = Object.assign({ target: el, preventDefault() {}, stopPropagation() {} }, extra || {});
        (listeners[type] || []).forEach(fn => fn(ev));
      },
      click() { this.dispatch('click'); },
      focus() {},
      querySelector() { return null; },
      appendChild(c) { c.parentNode = this; this.children.push(c); if (c.id) byId[c.id] = c; return c; },
      insertBefore(c) { c.parentNode = this; this.children.unshift(c); if (c.id) byId[c.id] = c; return c; }
    };
    Object.defineProperty(el, 'innerHTML', {
      get() { return this._html || ''; },
      set(html) {
        this._html = html;
        /* The real browser turns the overlay markup into elements. For this
           test, registering the ids is enough because playkit looks them up. */
        const re = /<([a-z]+)[^>]*\bid="([^"]+)"[^>]*>/gi;
        let m;
        while ((m = re.exec(html))) {
          if (!byId[m[2]]) byId[m[2]] = element(m[1], m[2]);
          const attrs = m[0].match(/[\w-]+="[^"]*"/g) || [];
          attrs.forEach(a => {
            const split = a.indexOf('=');
            byId[m[2]].setAttribute(a.slice(0, split), a.slice(split + 1).replace(/^"|"$/g, ''));
          });
        }
      }
    });
    return el;
  }

  const body = element('body');
  body.dataset.page = 'aircond';
  const bar = element('div');
  const document = {
    body,
    activeElement: null,
    readyState: 'complete',
    createElement: tag => element(tag),
    getElementById: id => byId[id] || null,
    querySelector: sel => sel.indexOf('tb-buttons') >= 0 ? bar : null,
    addEventListener() {}
  };
  const ARG = {
    i18n: { lang: 'en' },
    playConfigs: {
      aircond: {
        title: { en: 'Thermostat lab', zh: '恒温实验' },
        intro: { en: 'Find a comfortable setting.', zh: '找到舒服的温度。' },
        label: { en: 'Temperature', zh: '温度' },
        min: 16, max: 30, step: 1, value: 28, goodMin: 22, goodMax: 26,
        tip: { en: 'Comfort saves energy.', zh: '舒服又省电。' }, sticker: 'air-0', unit: '°C'
      }
    },
    voice: {
      speakOnTap() {},
      speakIn(el, text) { calls.spoken.push(text); },
      stop() {}
    },
    audio: { blip() { calls.sounds.push('blip'); }, chime() { calls.sounds.push('chime'); } },
    progress: { award(id, stars) { calls.awards.push({ id, stars }); } }
  };
  const sandbox = {
    ARG, document, console, location: { pathname: '/aircond/' },
    navigator: {}, setTimeout: fn => { fn(); return 1; }, CustomEvent: class {},
    window: {}
  };
  vm.createContext(sandbox);
  ['shared/playconfig.js', 'shared/playkit.js'].forEach(file => {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'www', file), 'utf8'), sandbox, { filename: file });
  });
  return { byId, calls, ARG };
}

console.log('\n— Shared Play: buttons, feedback and narration —');
{
  const p = boot();
  const play = p.byId['pk-play'];
  ok('the activity gets a Play button', !!play);
  play.click();
  eq('Play starts on the configured setting', p.byId['pk-range'].value, '28');
  ok('the instructions are read when Play opens', p.calls.spoken.some(x => /Thermostat lab/.test(x)));
  ok('the first result explains what to try', /lower setting/.test(p.byId['pk-outcome'].innerHTML));

  p.byId['pk-minus'].click();
  eq('− moves exactly one step', p.byId['pk-range'].value, '27');
  p.byId['pk-minus'].click();
  eq('the next − reaches the good range', p.byId['pk-range'].value, '26');
  ok('  → and gives spoken success feedback', p.calls.spoken.some(x => /26°C/.test(x) && /That works/.test(x)));
  ok('  → and earns the sticker', p.calls.awards.length === 1 && p.calls.awards[0].stars === 3);
  ok('the consequence is announced to screen readers', p.byId['pk-outcome']['attr-aria-live'] === 'polite');
  ok('large raise/lower controls have accessible names', /Raise/.test(p.byId['pk-plus']['attr-aria-label']) && /Lower/.test(p.byId['pk-minus']['attr-aria-label']));

  p.byId['pk-plus'].click();
  eq('+ can move out of the good range again', p.byId['pk-range'].value, '27');
  ok('a wrong setting says what to try, not “you failed”', /lower setting/.test(p.byId['pk-outcome'].innerHTML));
  p.byId['pk-reset'].click();
  eq('reset restores the starting setting', p.byId['pk-range'].value, '28');
  ok('the theory has its own listen button', !!p.byId['pk-tip-listen']);
  p.byId['pk-tip-listen'].click();
  ok('  → and reads the explanation', p.calls.spoken.some(x => x.indexOf(p.ARG.playConfigs.aircond.tip.en) >= 0));
  p.byId['pk-done'].click();
  eq('Done closes the experiment', p.byId['pk-overlay'].hidden, true);
}

console.log('\n' + '─'.repeat(64));
console.log(passed + ' passed, ' + failed + ' failed');
if (failed) process.exit(1);
