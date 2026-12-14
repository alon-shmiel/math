/* kids.js – shared helpers for Tommy's games
 * Voice (story teller), sound effects, confetti, "tap to start" gate, small utils.
 */
(function () {
  const synth = window.speechSynthesis;
  let voicesCache = [];
  let audioCtx = null;

  function loadVoices() {
    if (!synth) return [];
    voicesCache = synth.getVoices() || [];
    return voicesCache;
  }
  if (synth) {
    loadVoices();
    if ('onvoiceschanged' in synth) synth.addEventListener('voiceschanged', loadVoices);
  }

  // Nice, friendly voices first (Apple / Microsoft / Google)
  const PREFERRED_EN = ['Samantha', 'Ava', 'Allison', 'Susan', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Zira', 'Karen', 'Moira', 'Tessa', 'Daniel', 'Alex', 'Google US English', 'Google UK English Female'];

  function langOf(v) { return (v.lang || '').replace('_', '-').toLowerCase(); }

  function pickVoice(lang) {
    const voices = voicesCache.length ? voicesCache : loadVoices();
    if (!voices.length) return null;
    const base = lang.split('-')[0].toLowerCase();
    const alt = base === 'he' ? 'iw' : base; // some Android devices still use "iw" for Hebrew
    let matches = voices.filter(v => langOf(v).startsWith(base) || langOf(v).startsWith(alt));
    if (!matches.length) return null;
    // A voice chosen by a grown-up on the sound-check page wins
    let saved = null;
    try { saved = localStorage.getItem('kids.voice.' + base); } catch (e) {}
    if (saved) { const v = matches.find(m => m.name === saved); if (v) return v; }
    // Voices installed on the device work offline and from file:// pages; online ("Google …") voices
    // sometimes fail silently, so try local ones first.
    const local = matches.filter(v => v.localService !== false);
    if (local.length) matches = local;
    if (base === 'en') {
      for (const name of PREFERRED_EN) {
        const v = matches.find(m => m.name.indexOf(name) === 0);
        if (v) return v;
      }
      const us = matches.find(m => /en-us/i.test(langOf(m)));
      if (us) return us;
    }
    return matches.find(v => v.default) || matches[0];
  }

  const live = new Set();   // keep utterances referenced (Chrome can garbage-collect them mid-sentence)
  let attemptSeq = 0;

  /**
   * Speak text. Returns a Promise that resolves when done.
   * Works around common browser bugs:
   *  - speak() right after cancel() is silently dropped (Chrome / Safari) → wait a moment after cancelling
   *  - "onend" never fires → a timer finishes the promise, but only counts once speech really started
   *  - an online voice fails or nothing starts → retry once with the device's default voice
   * opts: { lang, rate, pitch, onWord(charIndex), cancel (default true) }
   */
  function speak(text, opts = {}) {
    text = String(text).trim();
    return new Promise(resolve => {
      const rate = opts.rate || 0.9;
      const words = Math.max(1, text.split(/\s+/).length);
      const est = (700 + words * 480) / rate;
      let finished = false, started = false, retried = false, timer = null, current = 0;

      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        resolve();
      };
      const arm = ms => { clearTimeout(timer); timer = setTimeout(onTimeout, ms); };
      const retry = () => {
        retried = true;
        try { synth.cancel(); } catch (e) {}
        setTimeout(() => { if (!finished) go(false); }, 150);
        arm(2500);
      };
      function onTimeout() {
        if (!started && !retried) { Kids.lastSpeech = 'did not start – retrying'; retry(); return; }
        if (!started) {
          // The browser accepted the sentence but never spoke (Chrome's voice can get stuck until Chrome is restarted)
          Kids.lastSpeech = 'the browser voice is stuck';
          markBroken();
        }
        done();
      }

      if (!text || !synth || Kids.muted) { setTimeout(done, Kids.muted || !text ? 200 : 600); return; }

      function go(useVoice) {
        const my = ++attemptSeq;
        current = my;
        try {
          const u = new SpeechSynthesisUtterance(text);
          u.lang = opts.lang || 'en-US';
          const v = useVoice ? pickVoice(u.lang) : null;
          if (v) u.voice = v;
          u.rate = rate;
          u.pitch = opts.pitch || 1.1;
          u.volume = 1;
          u.onstart = () => {
            Kids.speechBroken = false;
            hideBanner();
            if (my !== current) return;
            started = true;
            Kids.lastSpeech = 'speaking with ' + (v ? v.name : 'default voice');
            arm(est * 1.8 + 2000);
            // some browsers never send "end" – notice when the engine went quiet
            const poll = setInterval(() => {
              if (finished || my !== current) return clearInterval(poll);
              if (!synth.speaking && !synth.pending) { clearInterval(poll); done(); }
            }, 300);
          };
          u.onend = () => { live.delete(u); if (my === current) done(); };
          u.onerror = e => {
            live.delete(u);
            if (my !== current) return;
            Kids.lastSpeech = 'error: ' + e.error;
            if (e.error === 'interrupted' || e.error === 'canceled') return done();
            if (!retried) retry(); else done();
          };
          if (opts.onWord) u.onboundary = e => { if (my === current && (e.name === undefined || e.name === 'word')) opts.onWord(e.charIndex); };
          live.add(u);
          synth.speak(u);
          if (synth.paused) synth.resume();
        } catch (e) { Kids.lastSpeech = 'exception: ' + e.message; done(); }
      }

      // Voice known to be stuck: still try (it may have recovered) but don't make Tommy wait for it
      if (Kids.speechBroken) {
        try {
          synth.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = opts.lang || 'en-US';
          const v = pickVoice(u.lang); if (v) u.voice = v;
          u.rate = rate;
          u.onstart = () => { Kids.speechBroken = false; hideBanner(); };
          live.add(u); u.onend = u.onerror = () => live.delete(u);
          setTimeout(() => synth.speak(u), 60);
        } catch (e) {}
        setTimeout(done, 500 + words * 300);
        return;
      }

      // If nothing has started after a while, retry once (then give up so the game never gets stuck)
      arm(2500);
      const busy = synth.speaking || synth.pending;
      if (busy && opts.cancel !== false) {
        synth.cancel();
        setTimeout(() => { if (!finished) go(true); }, 90);
      } else {
        go(true); // called right away, so it still counts as part of the tap (needed on iPhone/iPad/Safari)
      }
    });
  }

  // ---------- "voice is stuck" banner (for the grown-up) ----------
  let banner = null;
  function markBroken() {
    Kids.speechBroken = true;
    if (banner || !document.body) return;
    banner = document.createElement('div');
    banner.className = 'kids-voice-banner';
    const mac = /Mac/.test(navigator.platform || navigator.userAgent);
    banner.innerHTML = `🔇 The story teller voice isn't working in this browser. ` +
      (/Chrome/.test(navigator.userAgent) ? `Quit Chrome completely (${mac ? '⌘Q' : 'close all windows'}) and open it again.` : `Close the browser and open it again.`) +
      ` <a href="sound-check.html">Sound check</a> <b>✕</b>`;
    banner.querySelector('b').onclick = hideBanner;
    document.body.appendChild(banner);
  }
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }

  function stopSpeaking() { try { synth && synth.cancel(); } catch (e) {} }

  // ---------- Sound effects (no files needed) ----------
  function ctx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, start, dur, type = 'sine', vol = 0.2, slideTo) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime + start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + start + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime + start);
    g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + start);
    o.stop(c.currentTime + start + dur + 0.05);
  }

  function noise(start, dur, vol = 0.15, filterFreq = 1500) {
    const c = ctx(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = filterFreq;
    const g = c.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start(c.currentTime + start);
  }

  const SFX = {
    pop:    () => tone(600, 0, 0.12, 'sine', 0.25, 1200),
    tap:    () => tone(880, 0, 0.08, 'triangle', 0.15),
    ding:   () => { tone(1046, 0, 0.35, 'sine', 0.2); tone(1568, 0.08, 0.4, 'sine', 0.12); },
    wrong:  () => tone(300, 0, 0.3, 'triangle', 0.15, 180),
    tada:   () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.4, 'triangle', 0.18)); },
    beep:   () => { tone(440, 0, 0.18, 'square', 0.08); tone(440, 0.25, 0.25, 'square', 0.08); },
    whoosh: () => noise(0, 0.4, 0.25, 800),
    splash: () => noise(0, 0.25, 0.12, 2500),
    squeak: () => tone(1400, 0, 0.1, 'sine', 0.08, 1900),
    sparkle:() => { [1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.06, 0.2, 'sine', 0.08)); },
    step:   () => tone(200, 0, 0.08, 'triangle', 0.12, 150),
  };
  function sfx(name) { try { SFX[name] && SFX[name](); } catch (e) {} }

  // ---------- Confetti ----------
  function confetti(emojis) {
    const list = emojis || ['🎉', '⭐', '🎈', '✨', '🌟', '🎊'];
    const layer = document.createElement('div');
    layer.className = 'kids-confetti';
    document.body.appendChild(layer);
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('span');
      s.textContent = list[i % list.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDelay = Math.random() * 0.6 + 's';
      s.style.fontSize = 24 + Math.random() * 30 + 'px';
      layer.appendChild(s);
    }
    setTimeout(() => layer.remove(), 3200);
  }

  // ---------- Big "tap to start" screen (also unlocks audio on iPhone/iPad) ----------
  function startGate({ title, emoji, color, onStart }) {
    const gate = document.createElement('div');
    gate.className = 'kids-gate';
    if (color) gate.style.background = color;
    gate.innerHTML = `
      <div class="kids-gate-emoji">${emoji || '▶️'}</div>
      <div class="kids-gate-title">${title || ''}</div>
      <button class="kids-gate-play" aria-label="Play">▶</button>`;
    document.body.appendChild(gate);
    const go = (e) => {
      e && e.preventDefault();
      ctx(); // unlock web-audio
      sfx('pop');
      gate.classList.add('kids-gate-hide');
      setTimeout(() => gate.remove(), 400);
      // Speaking inside the tap unlocks the voice for the rest of the game
      const intro = title ? speak(title + '!', { rate: 0.95 }) : Promise.resolve();
      intro.then(() => onStart && onStart());
    };
    gate.addEventListener('click', go, { once: true });
  }

  // ---------- utils ----------
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // Number words help the voice say "seven" clearly instead of "7th" etc.
  const Kids = { speak, stopSpeaking, sfx, confetti, startGate, rand, pick, shuffle, wait, pickVoice, loadVoices, muted: false, lastSpeech: '', speechBroken: false };
  window.Kids = Kids;
})();
