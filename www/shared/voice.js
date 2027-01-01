/* ═══════════════════════════════════════════════════════════
   shared/voice.js — spoken narration

   Two engines, one voice button:

   1. ANDROID — window.AndroidTts, added by MainActivity/SystemTts.
      This is android.speech.tts.TextToSpeech, i.e. the phone's own TTS
      engine. It is used whenever it exists, because the WebView's
      speechSynthesis is unreliable on Android (often no voices, and
      sometimes it never starts). The native engine also reports word
      ranges, so the word-by-word highlight still works.

   2. EVERYWHERE ELSE — the browser's Web Speech API, exactly as before.
      Nothing to download, works offline, follows the interface language.

   iOS notes for the fallback:
   • voices arrive asynchronously — we listen for voiceschanged
   • the first utterance must come from a user gesture
   ═══════════════════════════════════════════════════════════ */
window.ARG = window.ARG || {};

ARG.voice = (function () {

  const synth = window.speechSynthesis || null;
  let enabled = ARG.store.get('arg.voice') !== 'off';     // on by default
  let lang = ARG.store.get('arg.lang') || 'zh';

  let voices = [];
  let current = null;
  let nativeId = null;
  let gen = 0;
  let nativeGen = 0;
  let unlocked = false;
  const watchers = [];

  /* a marker, so "is it speaking?" is true even before the TTS engine
     finishes starting */
  const NATIVE = { native: true };
  const CLOUD = { cloud: true };

  let cloudSeq = 0;
  let cloudAudio = null;
  let cloudUrl = null;
  let cloudTimers = [];
  let cloudGesture = null;
  let cloudResume = null;

  /* These are declared before refreshVoices(): the first voice refresh calls
     notify(), which also paints the caption controls. */
  let captionEl = null;
  let captionText = null;
  let captionReplay = null;
  let captionStop = null;
  let captionHideTimer = 0;
  let lastSpeech = null;

  function native() {
    try { return window.AndroidTts || null; } catch (e) { return null; }
  }

  function ttsConfig() { return (ARG.config && ARG.config.tts) || {}; }

  function isAppleDevice() {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return !!(typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' &&
      navigator.maxTouchPoints > 1);
  }

  /* auto = neural voice on desktop/Android; iPad keeps its excellent
     offline Apple voices */
  function cloudWanted() {
    const c = ttsConfig();
    if (c.enabled === false) return false;
    const mode = c.mode || 'auto';
    if (mode === 'system' || mode === 'off') return false;
    if (mode === 'cloud') return true;
    return !isAppleDevice();
  }

  function cloudUsable() {
    return cloudWanted() &&
      typeof fetch === 'function' &&
      typeof Audio !== 'undefined' &&
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function';
  }

  function hasSpeech() { return cloudUsable() || !!native() || !!synth; }

  function ttsBase() {
    const c = ttsConfig();
    return String(c.base || '').replace(/\/$/, '');
  }

  function langTag() { return lang === 'zh' ? 'zh-CN' : 'en-US'; }

  function refreshVoices() {
    try { voices = synth ? (synth.getVoices() || []) : []; }
    catch (e) { voices = []; }
    notify();
  }

  if (synth) {
    refreshVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshVoices);
    } else {
      synth.onvoiceschanged = refreshVoices;
    }
  }

  /* the first real tap unlocks audio on iOS */
  function unlock() {
    unlocked = true;
    refreshVoices();
    document.removeEventListener('pointerdown', unlock);
    document.removeEventListener('touchend', unlock);
  }
  document.addEventListener('pointerdown', unlock);
  document.addEventListener('touchend', unlock);

  /* Pure lookup — never refreshes or notifies, so state() cannot recurse.
     Rank the candidates instead of taking the first: Linux/Firefox often
     lists a robotic eSpeak voice before a good one. */
  const BAD_VOICE = /espeak|espeak-ng|festival|pico|flite|mbrola|robot|compact/i;

  function findVoice() {
    if (!voices.length) return null;
    const want = lang === 'zh' ? 'zh' : 'en';
    const candidates = voices.filter(x => {
      const l = (x.lang || '').toLowerCase().replace('_', '-');
      if (l.startsWith(want)) return true;
      if (want === 'zh') return /chinese|mandarin|中文|普通话/i.test(x.name || '');
      return /english/i.test(x.name || '');
    });
    if (!candidates.length) return null;

    let best = null;
    let bestScore = -1e9;
    candidates.forEach(v => {
      const name = v.name || '';
      const l = (v.lang || '').toLowerCase().replace('_', '-');
      let score = 0;

      if (want === 'zh') {
        if (l.startsWith('zh-cn') || l.startsWith('cmn')) score += 30;
        else if (l.startsWith('zh-tw')) score += 5;
        else if (l.startsWith('zh')) score += 15;
      } else {
        if (l.startsWith('en-us')) score += 30;
        else if (l.startsWith('en-gb')) score += 25;
        else if (l.startsWith('en')) score += 15;
      }

      if (v.localService === false) score += 25;
      if (/natural|neural/i.test(name)) score += 60;
      if (/online/i.test(name)) score += 35;
      if (/google/i.test(name)) score += 30;
      if (/xiaoxiao|yunxi|yunyang|xiaoyi|huihui|yaoyao|kangkang/i.test(name)) score += 40;
      if (/ting-?ting|mei-?jia|sin-?ji/i.test(name)) score += 35;
      if (/samantha|karen|moira|daniel|alex/i.test(name)) score += 20;
      if (BAD_VOICE.test(name)) score -= 100;

      if (score > bestScore) { bestScore = score; best = v; }
    });
    return best;
  }

  function pickVoice() {
    if (!voices.length) refreshVoices();
    return findVoice();
  }

  function clean(text) {
    return String(text == null ? '' : text)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* the element whose text is being read, so we can highlight word by word */
  let speakingEl = null;
  let wordMarks = null;
  let outlineEl = null;
  let lastSpokeAt = 0;

  /* ─────────── the read-along caption ───────────
     Every utterance gets a visible subtitle, even when the activity only
     calls speak(text) with no card of its own. The caption text is the
     highlight target, so cloud/native/Web Speech all mark words there. */
  function ensureCaption() {
    if (captionEl) return captionText;
    if (typeof document === 'undefined' || !document.body || !document.createElement) return null;
    captionEl = document.createElement('div');
    captionEl.id = 'tts-caption';
    captionEl.className = 'tts-caption';
    captionEl.hidden = true;
    captionEl.setAttribute('role', 'region');
    captionText = document.createElement('span');
    captionText.id = 'tts-caption-text';
    captionEl.appendChild(captionText);

    const actions = document.createElement('span');
    actions.className = 'tts-caption-actions';
    captionReplay = document.createElement('button');
    captionReplay.id = 'tts-replay';
    captionReplay.type = 'button';
    captionReplay.className = 'tts-caption-btn replay';
    captionReplay.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      replayCaption();
    });
    captionStop = document.createElement('button');
    captionStop.id = 'tts-stop';
    captionStop.type = 'button';
    captionStop.className = 'tts-caption-btn stop';
    captionStop.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      stop();
      hideCaption();
    });
    actions.appendChild(captionReplay);
    actions.appendChild(captionStop);
    captionEl.appendChild(actions);
    document.body.appendChild(captionEl);
    paintCaptionState();
    return captionText;
  }

  function paintCaptionState() {
    if (!captionReplay || !captionStop) return;
    const replayText = lang === 'zh' ? '再听一遍' : 'Listen again';
    const stopText = lang === 'zh' ? '停止朗读' : 'Stop reading';
    captionReplay.textContent = '🔊 ' + (lang === 'zh' ? '再听' : 'Again');
    captionReplay.title = replayText;
    captionReplay.setAttribute('aria-label', replayText);
    captionReplay.hidden = !!cloudResume;
    captionStop.textContent = '■';
    captionStop.title = stopText;
    captionStop.setAttribute('aria-label', stopText);
    captionEl.setAttribute('aria-label', lang === 'zh' ? '朗读字幕' : 'Read-aloud caption');
  }

  function replayCaption() {
    if (cloudResume) { cloudResume(); return; }
    if (!lastSpeech || !enabled) return;
    const previous = lastSpeech;
    if (previous.el && previous.el.isConnected !== false) speakIn(previous.el, previous.text, previous.opts);
    else speak(previous.text, previous.opts);
  }

  function rememberSpeech(el, text, opts) {
    lastSpeech = { el: el || null, text, opts: opts || null };
  }

  function captionOn(text) {
    const el = ensureCaption();
    if (!el) return null;
    if (captionHideTimer) { clearTimeout(captionHideTimer); captionHideTimer = 0; }
    el.textContent = text;
    if (captionEl) {
      captionEl.hidden = false;
      captionEl.classList.remove('tts-waiting');
    }
    paintCaptionState();
    return el;
  }

  function hideCaption() {
    if (captionHideTimer) { clearTimeout(captionHideTimer); captionHideTimer = 0; }
    if (!captionEl) return;
    captionEl.hidden = true;
    captionEl.classList.remove('tts-waiting');
  }

  function showTapHint() {
    const el = ensureCaption();
    if (!el || !captionEl) return;
    if (speakingEl !== el) {
      el.textContent = lang === 'zh' ? '🔊 点一下开始朗读' : '🔊 Tap to listen';
    }
    captionEl.hidden = false;
    captionEl.classList.add('tts-waiting');
    paintCaptionState();
  }

  function clearTapHint() {
    if (!captionEl) return;
    captionEl.classList.remove('tts-waiting');
    if (speakingEl !== captionText) captionEl.hidden = true;
  }

  function clearHighlight() {
    if (outlineEl) { outlineEl.classList.remove('tts-reading'); outlineEl = null; }
    if (speakingEl && wordMarks) {
      const now = speakingEl.innerHTML;
      /* Only put the original markup back if the card still holds this
         narration. The lesson engine may already have painted the next step;
         restoring the old sentence then would overwrite it. */
      if (now === wordMarks.html || now.indexOf('<mark class="tts-word">') >= 0) {
        speakingEl.innerHTML = wordMarks.html;
      }
    }
    speakingEl = null;
    wordMarks = null;
  }

  function escapeHTML(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* Chrome/Edge give us word boundaries; Android's native engine gives us
     onRangeStart; iOS gives nothing, so there the card is only outlined. */
  function showProgress(charIndex, charLength) {
    if (!speakingEl || !wordMarks || !wordMarks.plain) return;
    const plain = wordMarks.plain;
    const total = plain.length;
    if (charIndex >= total) return;
    const end = charLength ? charIndex + charLength : charIndex + 1;
    speakingEl.innerHTML =
      escapeHTML(plain.slice(0, charIndex)) +
      '<mark class="tts-word">' + escapeHTML(plain.slice(charIndex, end)) + '</mark>' +
      escapeHTML(plain.slice(end));
  }

  function beginHighlight(el, text) {
    clearHighlight();
    if (el && enabled) {
      speakingEl = el;
      wordMarks = { plain: clean(text), html: el.innerHTML };
      el.classList.add('tts-reading');
    }
  }

  function endHighlight() {
    if (speakingEl) speakingEl.classList.remove('tts-reading');
    clearHighlight();
    /* Leave the last sentence on screen: a child can replay it without having
       to find the card again. It never blocks the game controls. */
    if (captionEl && lastSpeech && !captionEl.hidden) {
      if (captionHideTimer) clearTimeout(captionHideTimer);
      captionHideTimer = setTimeout(() => {
        captionHideTimer = 0;
        if (!current && !cloudResume) hideCaption();
      }, 12000);
    } else {
      hideCaption();
    }
    paintCaptionState();
  }

  /* Begin a new narration. The generation makes every callback from the
     previous sentence a no-op, so a late onend cannot clear the new card. */
  function startSpeech() {
    gen++;
    halt();
    clearTapHint();
    lastSpokeAt = Date.now();
  }

  /* stop whatever is speaking, whichever engine owns it */
  function halt() {
    cloudSeq++;
    clearCloud();
    if (synth) { try { synth.cancel(); } catch (e) {} }
    const n = native();
    if (n) { try { n.stop(); } catch (e) {} }
    nativeId = null;
    current = null;
  }

  /* ─────────── the neural voice (server /tts) ─────────── */

  function clearCloudGesture() {
    if (cloudGesture) { try { cloudGesture(); } catch (e) {} cloudGesture = null; }
    cloudResume = null;
  }

  function clearCloud() {
    clearCloudGesture();
    cloudTimers.forEach(t => { try { clearTimeout(t); } catch (e) {} });
    cloudTimers = [];
    if (cloudAudio) {
      cloudAudio.onended = null;
      cloudAudio.onerror = null;
      try { cloudAudio.pause(); } catch (e) {}
      cloudAudio = null;
    }
    if (cloudUrl) {
      try { if (URL && URL.revokeObjectURL) URL.revokeObjectURL(cloudUrl); } catch (e) {}
      cloudUrl = null;
    }
  }

  /* Browsers block audio that starts without a gesture. Keep the fetched
     sentence ready and play it on the first tap, instead of dropping to the
     old device voice. */
  function isAutoplayBlocked(err) {
    return !!err && (err.name === 'NotAllowedError' ||
      /autoplay|user gesture|interact|not allowed/i.test(err.message || ''));
  }

  function armCloudGesture(audio, words, my, myGen, body, rate) {
    if (my !== cloudSeq) return;
    clearCloudGesture();
    showTapHint();
    const events = ['pointerdown', 'keydown'];
    const tryPlay = () => {
      clearCloudGesture();
      if (my !== cloudSeq) return;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (my === cloudSeq) { clearTapHint(); scheduleCloudWords(words, my); }
        }).catch(() => fallbackCloud(myGen, body, rate));
      } else {
        clearTapHint();
        scheduleCloudWords(words, my);
      }
    };
    events.forEach(ev => document.addEventListener(ev, tryPlay, false));
    cloudGesture = () => events.forEach(ev => document.removeEventListener(ev, tryPlay, false));
    cloudResume = tryPlay;
  }

  function base64Bytes(b64) {
    try {
      const bin = atob(b64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    } catch (e) {
      return null;
    }
  }

  /* Edge sends the start of each spoken word; use it for the same
     word-by-word highlight the browser voices give us. */
  function scheduleCloudWords(words, my) {
    if (!speakingEl || !wordMarks || !words || !words.length) return;
    words.forEach(w => {
      if (!w || typeof w.startChar !== 'number' || w.startChar < 0) return;
      const delay = Math.max(0, (w.start || 0) * 1000);
      const start = w.startChar;
      const len = Math.max(1, (w.endChar || start + 1) - start);
      cloudTimers.push(setTimeout(() => {
        if (my !== cloudSeq) return;
        showProgress(start, len);
      }, delay));
    });
  }

  function fallbackCloud(myGen, body, rate) {
    if (myGen !== gen) return;
    clearCloud();
    current = null;
    const n = native();
    if (n && speakNative(body, rate, myGen)) return;
    nativeGen = -1;
    if (speakWeb(body, rate, myGen)) return;
    endHighlight();
    notify();
  }

  function speakCloud(body, rate, myGen) {
    if (!cloudUsable()) return false;
    const my = ++cloudSeq;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 8000) : 0;
    const url = ttsBase() + '/tts?lang=' + (lang === 'zh' ? 'zh' : 'en') +
      '&rate=' + encodeURIComponent(rate) +
      '&text=' + encodeURIComponent(body);

    current = CLOUD;
    notify();

    fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(res => {
        if (!res || !res.ok) throw new Error('tts ' + (res ? res.status : 'network'));
        return res.json();
      })
      .then(data => {
        if (my !== cloudSeq || myGen !== gen) return;
        if (!data || !data.audio) throw new Error('tts empty');
        const bytes = base64Bytes(data.audio);
        if (!bytes) throw new Error('tts decode');

        const blob = new Blob([bytes], { type: 'audio/mpeg' });
        const audio = new Audio();
        audio.src = URL.createObjectURL(blob);
        cloudUrl = audio.src;
        cloudAudio = audio;
        current = audio;

        audio.onended = () => {
          if (my !== cloudSeq) return;
          clearCloud();
          current = null;
          endHighlight();
          notify();
        };
        audio.onerror = () => fallbackCloud(myGen, body, rate);

        const play = audio.play();
        if (play && typeof play.then === 'function') {
          play.then(() => {
            if (my !== cloudSeq) return;
            clearTapHint();
            scheduleCloudWords(data.words || [], my);
          }).catch(err => {
            if (isAutoplayBlocked(err)) {
              armCloudGesture(audio, data.words || [], my, myGen, body, rate);
            } else {
              fallbackCloud(myGen, body, rate);
            }
          });
        } else {
          scheduleCloudWords(data.words || [], my);
        }
      })
      .catch(() => fallbackCloud(myGen, body, rate))
      .finally(() => { if (timer) clearTimeout(timer); });

    return true;
  }

  /* ─────────── the Android system engine ─────────── */

  function speakNative(body, rate, myGen) {
    const n = native();
    if (!n) return false;
    try {
      const id = n.speak(body, langTag(), rate);
      if (!id) return false;             // no engine, or it refused
      nativeId = String(id);
      nativeGen = myGen;
      current = NATIVE;
      notify();
      return true;
    } catch (e) {
      return false;
    }
  }

  function nativeMatches(id) {
    if (!nativeId || !id) return true;
    return String(id) === nativeId;
  }

  function _nativeStart(id) {
    if (nativeGen !== gen || !nativeMatches(id)) return;
    current = NATIVE;
    if (speakingEl) speakingEl.classList.add('tts-reading');
    notify();
  }

  function _nativeRange(id, start, end) {
    if (nativeGen !== gen || !nativeMatches(id)) return;
    showProgress(start, end - start);
  }

  function _nativeDone(id) {
    if (nativeGen !== gen || !nativeMatches(id)) return;
    nativeId = null;
    current = null;
    endHighlight();
    notify();
  }

  function _nativeError(id) {
    _nativeDone(id);
  }

  /* ─────────── the Web Speech fallback ─────────── */

  function speakWeb(body, rate, myGen) {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
    const u = new SpeechSynthesisUtterance(body);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = langTag();
    u.rate = rate;
    u.pitch = 1;
    u.volume = 1;
    u.onstart = () => {
      if (myGen !== gen) return;
      current = u;
      if (speakingEl) speakingEl.classList.add('tts-reading');
      notify();
    };
    u.onboundary = (ev) => {
      if (myGen !== gen) return;
      showProgress(ev.charIndex, ev.charLength);
    };
    u.onend = () => {
      if (myGen !== gen) return;
      if (current === u) current = null;
      endHighlight();
      notify();
    };
    u.onerror = () => {
      if (myGen !== gen) return;
      if (current === u) current = null;
      endHighlight();
      notify();
    };
    try { synth.speak(u); } catch (e) { return false; }
    return true;
  }

  /* ─────────── public speaking ─────────── */

  function speakIn(el, text, opts) {
    startSpeech();
    const body = clean(text);
    rememberSpeech(el, body, opts);
    if (!enabled || !body) { endHighlight(); return false; }
    if (el) {
      beginHighlight(el, body);
    } else {
      const cap = captionOn(body);
      if (cap) beginHighlight(cap, body);
    }
    const ok = runSpeech(body, opts);
    if (!ok) endHighlight();
    return ok;
  }

  function speak(text, opts) {
    startSpeech();
    const body = clean(text);
    rememberSpeech(null, body, opts);
    if (!enabled || !body) return false;
    const cap = captionOn(body);
    if (cap) beginHighlight(cap, body);
    const ok = runSpeech(body, opts);
    if (!ok) endHighlight();
    return ok;
  }

  function runSpeech(text, opts) {
    if (!enabled) return false;
    const body = clean(text);
    if (!body) return false;
    const o = opts || {};
    const rate = o.rate || 0.95;
    const myGen = gen;

    if (speakCloud(body, rate, myGen)) return true;
    if (speakNative(body, rate, myGen)) return true;
    nativeGen = -1;                      // ignore any late native callback
    return speakWeb(body, rate, myGen);
  }

  function stop() {
    gen++;
    halt();
    endHighlight();
    notify();
  }

  function toggle() {
    enabled = !enabled;
    ARG.store.set('arg.voice', enabled ? 'on' : 'off');
    if (!enabled) stop();
    notify();
    return enabled;
  }

  function setLang(l) { lang = l === 'zh' ? 'zh' : 'en'; }

  function notify() {
    paintCaptionState();
    watchers.forEach(fn => { try { fn(state()); } catch (e) {} });
  }
  function watch(fn) { watchers.push(fn); fn(state()); }

  function state() {
    return {
      enabled,
      supported: hasSpeech(),
      native: !!native(),
      cloud: cloudUsable(),
      speaking: !!current,
      lang,
      voiceName: cloudUsable()
        ? 'Neural voice (online)'
        : (native() ? 'Android system TTS' : ((findVoice() || {}).name || ''))
    };
  }

  /* Every activity has the same theory guide. Give it a real, large
     Read / Stop button instead of relying on an invisible tap-to-read trick. */
  function attachGuideReader() {
    const body = document.getElementById('help-body');
    if (!body || !body.parentNode || document.getElementById('btn-read-guide')) return;
    const b = document.createElement('button');
    b.id = 'btn-read-guide';
    b.type = 'button';
    b.className = 'tts-guide-btn';
    b.setAttribute('aria-controls', 'help-body');
    function paint() {
      const text = current ? (lang === 'zh' ? '■ 停止朗读' : '■ Stop reading')
        : (lang === 'zh' ? '🔊 朗读指南' : '🔊 Read guide');
      b.textContent = text;
      b.title = current ? (lang === 'zh' ? '停止朗读' : 'Stop reading')
        : (lang === 'zh' ? '朗读这份指南' : 'Read this guide aloud');
      b.setAttribute('aria-label', b.title);
      b.classList.toggle('reading', !!current);
    }
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); });
    b.addEventListener('click', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      if (current) { stop(); return; }
      const text = clean(body.textContent);
      if (text) speakIn(body, text);
    });
    body.parentNode.insertBefore(b, body);
    watch(paint);
    const close = document.getElementById('help-close');
    if (close) close.addEventListener('click', () => { if (current) stop(); });
  }

  /* wires up the 🗣️ button in the top bar */
  function attach(btnId) {
    syncLang();
    const b = document.getElementById(btnId || 'btn-voice');
    if (!b) { attachGuideReader(); return; }
    const paint = () => {
      const ok = hasSpeech();
      b.hidden = !ok;
      if (!ok) return;
      b.textContent = enabled ? '🗣️' : '🔇';
      b.classList.toggle('on', enabled);
      b.title = enabled ? 'Voice on' : 'Voice off';
    };
    b.addEventListener('click', () => {
      const on = toggle();
      paint();
      if (on) speak(ARG.i18n && ARG.i18n.t ? ARG.i18n.t('title') : 'Voice on');
    });
    watch(paint);
    paint();
    attachGuideReader();

    /* on Android the native bridge can land just after the page boots; check
       again so the button does not stay hidden if the WebView has no voices */
    if (!hasSpeech() && typeof navigator !== 'undefined' &&
        /Android/i.test(navigator.userAgent || '')) {
      setTimeout(paint, 500);
      setTimeout(paint, 1500);
      setTimeout(paint, 3000);
    }
  }

  /* keep the button honest if the page is hidden mid-sentence */
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  /* a native utterance outlives the page if nobody stops it on navigation */
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', stop);
  }

  /* tap any element to hear it read out */
  function speakOnTap(el, getText) {
    if (!el) return;
    el.style.cursor = 'pointer';
    if (el.tagName !== 'BUTTON' && !(el.querySelector && el.querySelector('button, a, input, [role="button"]'))) {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
    }
    el.title = lang === 'zh' ? '点一下朗读；再点一下停止' : 'Tap to listen; tap again to stop';
    function activate(ev) {
      if (ev) { ev.preventDefault(); ev.stopPropagation(); }
      if (current) {
        /* the first tap is also what unlocks a blocked neural sentence */
        if (cloudResume) { cloudResume(); return; }
        stop(); return;
      }
      const txt = typeof getText === 'function' ? getText() : (el.textContent || '');
      speakIn(el, txt);
    }
    el.addEventListener('pointerdown', activate);
    el.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') activate(ev);
    });
  }

  /* like speakIn, but for narration whose words are not the card's words —
     it just outlines the card so the reader can see what is being talked about */
  function speakLinked(el, text, opts) {
    startSpeech();
    const body = clean(text);
    rememberSpeech(null, body, opts);
    if (!enabled || !body) return false;
    const cap = captionOn(body);
    if (cap) beginHighlight(cap, body);
    if (el) {
      outlineEl = el;
      el.classList.add('tts-reading');
    }
    const ok = runSpeech(body, opts);
    if (!ok) endHighlight();
    return ok;
  }

  /* keep the speech language in step with the interface */
  function syncLang() {
    setLang(ARG.i18n && ARG.i18n.lang ? ARG.i18n.lang : 'zh');
  }

  /* On entering a page, read the main visible passage once. Lesson pages
     already read step one, so they are skipped. A short delay lets the
     activity fill its note/fact card. */
  const AUTO_SELECTORS = ['#fact-text', '#pane-note', '#fact', '#speech'];
  let autoReadDone = false;

  function autoReadPage() {
    if (autoReadDone) return;
    autoReadDone = true;
    if (!enabled) return;
    if (document.hidden) return;
    /* inside the devicelab iframes, do not talk over each other */
    if (typeof window !== 'undefined' && window.top && window.top !== window.self) return;
    if (document.getElementById('ls-fact')) return;   // the lesson engine does this
    if (Date.now() - lastSpokeAt < 1500) return;       // the activity already spoke

    let tries = 0;
    function tick() {
      if (!enabled) return;
      if (Date.now() - lastSpokeAt < 1500) return;
      let el = null;
      for (let i = 0; i < AUTO_SELECTORS.length; i++) {
        const e = document.querySelector(AUTO_SELECTORS[i]);
        if (e && clean(e.textContent).length > 3) { el = e; break; }
      }
      if (el) {
        speakIn(el, clean(el.textContent));
        return;
      }
      if (++tries < 10) setTimeout(tick, 300);
    }
    setTimeout(tick, 700);
  }

  setTimeout(autoReadPage, 700);

  return {
    speak, say: speak, speakIn, speakLinked, stop, toggle, setLang, watch, attach, speakOnTap, syncLang,
    _nativeStart, _nativeRange, _nativeDone, _nativeError,
    get enabled() { return enabled; },
    get supported() { return hasSpeech(); },
    get speaking() { return !!current; }
  };
})();
