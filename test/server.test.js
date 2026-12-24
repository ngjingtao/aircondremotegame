/* Hammers the server with the exact things that used to kill it. */
const http = require('http');

const tests = [
  ['/', 'normal page'],
  ['/%E0%A4%A', 'malformed percent-encoding'],
  ['/%', 'lone percent'],
  ['/%ZZ', 'invalid hex'],
  ['/..%2fpackage.json', 'encoded traversal'],
  ['/%2e%2e/package.json', 'encoded dotdot'],
  ['/train/../../package.json', 'plain traversal'],
  ['/_devicelab.html', 'dev-only page'],
  ['/../server.js', 'outside root'],
  ['/nope.html', 'missing file'],
  ['/train', 'dir without slash'],
  ['/icons/icon-180.png', 'cacheable asset'],
  ['/shared/ui.css', 'stylesheet'],
  ['/%00x', 'control character'],
  ['/train/%E0%A4%A', 'bad encoding deeper in'],
  ['/' + 'a'.repeat(3000), 'absurdly long path']
];

function req(path, method) {
  return new Promise(resolve => {
    const r = http.request({ host: 'localhost', port: 5173, path, method: method || 'GET' }, res => {
      let n = 0;
      res.on('data', c => { n += c.length; });
      res.on('end', () => resolve({
        status: res.statusCode,
        type: res.headers['content-type'],
        cache: res.headers['cache-control'],
        csp: res.headers['content-security-policy'] || '',
        cors: res.headers['access-control-allow-origin'] || '',
        bytes: n
      }));
    });
    r.on('error', e => resolve({ error: e.code || e.message }));
    r.end();
  });
}

function jsonReq(path, method, body, key) {
  return new Promise(resolve => {
    const text = body === undefined ? '' : JSON.stringify(body);
    const r = http.request({
      host: 'localhost', port: 5173, path, method: method || 'GET',
      headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(text) },
        key ? { 'X-Admin-Key': key } : {})
    }, res => {
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) {}
        resolve({ status: res.statusCode, json, raw: data });
      });
    });
    r.on('error', e => resolve({ error: e.code || e.message }));
    r.end(text);
  });
}

(async () => {
  let bad = 0;
  for (const [p, label] of tests) {
    const r = await req(p);
    const ok = r.status && r.status < 500;
    if (!ok) bad++;
    console.log(
      (ok ? 'ok  ' : 'FAIL') + ' ' +
      String(r.status || r.error).padEnd(7) +
      (r.type || '').padEnd(34) +
      label.padEnd(30) + p.slice(0, 34)
    );
  }

  /* the whole point: is it still alive afterwards? */
  const alive = await req('/');
  console.log('\nafter everything, GET / -> ' + (alive.status || alive.error));

  /* ── the CSP must not need 'unsafe-inline' ──
     It only did because of the pre-paint language script in every <head> and
     two stray style="..." attributes. Both are gone, so if this ever comes back
     an inline script or style has crept in again. */
  console.log('\n— Content-Security-Policy —');
  const csp = alive.csp || '';
  const inline = /unsafe-inline/.test(csp);
  console.log((inline ? 'FAIL' : 'ok  ') + ' no unsafe-inline in the CSP');
  if (inline) bad++;
  const hasBoth = /script-src 'self'(;|$)/.test(csp) && /style-src 'self'(;|$)/.test(csp);
  console.log((hasBoth ? 'ok  ' : 'FAIL') + " script-src and style-src both 'self' only");
  if (!hasBoth) bad++;
  console.log('     ' + csp);

  /* ── the neural voice route validates before it touches the network ── */
  console.log('\n— TTS route —');
  const ttsNoText = await req('/tts');
  console.log((ttsNoText.status === 400 ? 'ok  ' : 'FAIL') + ' missing text -> ' + ttsNoText.status + ' json=' + ttsNoText.cors);
  if (ttsNoText.status !== 400 || ttsNoText.cors !== '*') bad++;

  const ttsLong = await req('/tts?text=' + 'a'.repeat(401));
  console.log((ttsLong.status === 400 ? 'ok  ' : 'FAIL') + ' 401 chars -> ' + ttsLong.status);
  if (ttsLong.status !== 400) bad++;

  const ttsPost = await req('/tts', 'POST');
  console.log((ttsPost.status === 405 ? 'ok  ' : 'FAIL') + ' POST -> ' + ttsPost.status);
  if (ttsPost.status !== 405) bad++;

  /* and a HEAD, which health checks use */
  const head = await req('/', 'HEAD');
  console.log('HEAD / -> ' + (head.status || head.error));

  /* security headers present? */
  console.log('CSP header present: ' + head.csp);
  console.log('asset cache-control: ' + head.cache);

  const asset = await req('/icons/icon-180.png');
  console.log('png cache-control: ' + asset.cache);

  /* ── analytics API ── */
  console.log('\n— Analytics API —');
  const KEY = 'play-learn-admin';
  const cfg0 = await jsonReq('/api/analytics/config', 'GET');
  console.log((cfg0.status === 200 && cfg0.json && typeof cfg0.json.enabled === 'boolean' ? 'ok  ' : 'FAIL') + ' config -> ' + cfg0.status);
  if (cfg0.status !== 200) bad++;

  const ev = await jsonReq('/api/analytics/event', 'POST', {
    activity: 'test-activity', section: 'lesson-1', label: 'Test step', durationMs: 2500
  });
  console.log((ev.status === 200 && ev.json && ev.json.ok ? 'ok  ' : 'FAIL') + ' event -> ' + ev.status);
  if (ev.status !== 200) bad++;

  const noKey = await jsonReq('/api/analytics/summary', 'GET');
  console.log((noKey.status === 401 ? 'ok  ' : 'FAIL') + ' summary without key -> ' + noKey.status);
  if (noKey.status !== 401) bad++;

  const sum = await jsonReq('/api/analytics/summary', 'GET', undefined, KEY);
  const row = sum.json && sum.json.rows ? sum.json.rows.find(r => r.activity === 'test-activity') : null;
  console.log((sum.status === 200 && row && row.totalMs >= 2500 ? 'ok  ' : 'FAIL') + ' summary with key -> ' + sum.status + ' row=' + (row ? row.totalMs : 'none'));
  if (sum.status !== 200 || !row) bad++;

  const off = await jsonReq('/api/analytics/toggle', 'POST', { enabled: false }, KEY);
  const cfg1 = await jsonReq('/api/analytics/config', 'GET');
  console.log((off.status === 200 && cfg1.json.enabled === false ? 'ok  ' : 'FAIL') + ' disable -> ' + off.status + ' enabled=' + cfg1.json.enabled);
  if (off.status !== 200 || cfg1.json.enabled !== false) bad++;

  const skip = await jsonReq('/api/analytics/event', 'POST', {
    activity: 'test-activity', section: 'lesson-1', label: 'Off step', durationMs: 9000
  });
  const sum2 = await jsonReq('/api/analytics/summary', 'GET', undefined, KEY);
  const row2 = sum2.json.rows.find(r => r.activity === 'test-activity');
  console.log((skip.status === 202 && row2.totalMs === row.totalMs ? 'ok  ' : 'FAIL') + ' event while off skipped -> ' + skip.status);
  if (skip.status !== 202 || row2.totalMs !== row.totalMs) bad++;

  await jsonReq('/api/analytics/toggle', 'POST', { enabled: true }, KEY);
  const reset = await jsonReq('/api/analytics/reset', 'POST', {}, KEY);
  console.log((reset.status === 200 ? 'ok  ' : 'FAIL') + ' cleanup reset -> ' + reset.status);
  if (reset.status !== 200) bad++;

  /* ── per-game module switches ── */
  console.log('\n— Module switches —');
  const cfgMods = await jsonReq('/api/analytics/config', 'GET');
  console.log((cfgMods.status === 200 && cfgMods.json && cfgMods.json.modules && typeof cfgMods.json.modules.aircond === 'boolean' ? 'ok  ' : 'FAIL') + ' config lists game modules -> ' + Object.keys((cfgMods.json && cfgMods.json.modules) || {}).length);
  if (cfgMods.status !== 200 || !cfgMods.json.modules || typeof cfgMods.json.modules.aircond !== 'boolean') bad++;

  const modNoKey = await jsonReq('/api/modules/toggle', 'POST', { key: 'aircond', enabled: false });
  console.log((modNoKey.status === 401 ? 'ok  ' : 'FAIL') + ' module toggle without key -> ' + modNoKey.status);
  if (modNoKey.status !== 401) bad++;

  const offMod = await jsonReq('/api/modules/toggle', 'POST', { key: 'aircond', enabled: false }, KEY);
  const cfgOff = await jsonReq('/api/analytics/config', 'GET');
  console.log((offMod.status === 200 && cfgOff.json.modules.aircond === false ? 'ok  ' : 'FAIL') + ' disable aircond -> ' + offMod.status + ' aircond=' + cfgOff.json.modules.aircond);
  if (offMod.status !== 200 || cfgOff.json.modules.aircond !== false) bad++;

  const onMod = await jsonReq('/api/modules/toggle', 'POST', { key: 'aircond', enabled: true }, KEY);
  const cfgOn = await jsonReq('/api/analytics/config', 'GET');
  console.log((onMod.status === 200 && cfgOn.json.modules.aircond === true ? 'ok  ' : 'FAIL') + ' re-enable aircond -> ' + onMod.status + ' aircond=' + cfgOn.json.modules.aircond);
  if (onMod.status !== 200 || cfgOn.json.modules.aircond !== true) bad++;

  process.exit(bad || !alive.status ? 1 : 0);
})();
