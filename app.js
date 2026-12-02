/* ============================================================
   Bảng Con — quiz flow, chalk audio, share link, Discord marks
   ============================================================ */
(() => {
  'use strict';

  /* ---------- tiny helpers ---------- */

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  const pad2 = (n) => String(n).padStart(2, '0');
  const todayLabel = () => {
    const d = new Date();
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
  };

  const STORAGE = {
    cfg: 'bangcon.cfg.v1',
    name: 'bangcon.name.v1',
    results: 'bangcon.results.v1',
    sound: 'bangcon.sound.v1'
  };

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
    }
  };

  /* ---------- config in the link ---------- */

  const DEFAULT_CFG = () => ({
    n: 10,
    m: 'r',
    p: [],
    w: '',
    t: `Lớp của cô · ${todayLabel()}`
  });

  function b64urlEncode(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64urlDecode(text) {
    const normal = text.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normal + '='.repeat((4 - (normal.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function normalizeCfg(raw) {
    const out = DEFAULT_CFG();
    if (!raw || typeof raw !== 'object') return out;

    if (Number.isFinite(raw.n)) out.n = clamp(Math.round(raw.n), 3, 40);
    if (raw.m === 'f' || raw.m === 'r') out.m = raw.m;

    if (Array.isArray(raw.p)) {
      out.p = raw.p
        .map((pair) => (Array.isArray(pair) ? [Number(pair[0]), Number(pair[1])] : null))
        .filter((pair) => pair && pair[0] >= 100 && pair[0] <= 999 && pair[1] >= 1 && pair[1] <= 9);
    }

    if (typeof raw.w === 'string' && /^https:\/\//i.test(raw.w)) out.w = raw.w.trim();
    if (typeof raw.t === 'string') out.t = raw.t.slice(0, 60).trim() || out.t;

    if (out.m === 'f' && out.p.length) out.n = out.p.length;
    return out;
  }

  function cfgFromHash() {
    const hash = location.hash || '';
    const match = hash.match(/(?:^#|&)de=([A-Za-z0-9\-_]+)/);
    if (!match) return null;
    try { return normalizeCfg(JSON.parse(b64urlDecode(match[1]))); }
    catch { return null; }
  }

  function cfgToHash(cfg) {
    const payload = { v: 1, n: cfg.n, m: cfg.m, t: cfg.t };
    if (cfg.m === 'f') payload.p = cfg.p;
    if (cfg.w) payload.w = cfg.w;
    return `de=${b64urlEncode(JSON.stringify(payload))}`;
  }

  /* ---------- sounds ---------- */

  const Sound = (() => {
    let ctx = null;
    let master, musicBus, sfxBus;
    let noiseBuffer = null;
    let musicTimer = null;
    let step = 0;
    let nextTime = 0;
    let musicOn = true;
    let sfxOn = true;
    let running = false;

    const TEMPO = 92;
    const STEP = 60 / TEMPO / 2;
    const STEPS = 32;
    const ROOTS = [48, 45, 41, 43];
    const MELODY = [
      [0, 76], [2, 79], [4, 81], [6, 79],
      [8, 74], [10, 79], [12, 76], [14, 79],
      [16, 72], [18, 76], [20, 81], [22, 79],
      [24, 74], [26, 72], [28, 76], [30, 74]
    ];

    const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);

      musicBus = ctx.createGain();
      musicBus.gain.value = 0;
      musicBus.connect(master);

      sfxBus = ctx.createGain();
      sfxBus.gain.value = sfxOn ? 0.8 : 0;
      sfxBus.connect(master);

      const len = Math.floor(ctx.sampleRate * 1.6);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;

      ctx.onstatechange = () => {
        if (ctx.state === 'suspended' && running) ctx.resume().catch(() => {});
      };
      return ctx;
    }

    function unlock() {
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
    }

    function noise(t, dur, gain, filterType, freq, q = 1) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(freq, t);
      flt.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + Math.min(0.012, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt).connect(g).connect(sfxBus);
      src.start(t);
      src.stop(t + dur + 0.02);
      return flt;
    }

    function pluck(t, midi, gain, dur, bus) {
      const f = midiHz(midi);
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      const h = ctx.createOscillator();
      h.type = 'sine';
      h.frequency.value = f * 2.004;
      const g = ctx.createGain();
      const gh = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      gh.gain.setValueAtTime(0.0001, t);
      gh.gain.linearRampToValueAtTime(gain * 0.22, t + 0.006);
      gh.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2800;
      o.connect(g).connect(lp);
      h.connect(gh).connect(lp);
      lp.connect(bus || musicBus);
      o.start(t); o.stop(t + dur + 0.05);
      h.start(t); h.stop(t + dur + 0.05);
    }

    function bass(t, midi, gain, dur) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(midiHz(midi), t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      o.connect(g).connect(lp).connect(musicBus);
      o.start(t); o.stop(t + dur + 0.05);
    }

    function schedule() {
      if (!ctx || ctx.state !== 'running') return;
      const horizon = ctx.currentTime + 0.2;
      while (nextTime < horizon) {
        const bar = Math.floor(step / 8);
        if (step % 8 === 0) bass(nextTime, ROOTS[bar], 0.16, 1.3);
        if (step % 8 === 4) bass(nextTime, ROOTS[bar] + 7, 0.09, 0.7);
        MELODY.forEach(([s, m]) => {
          if (s === step) pluck(nextTime, m, 0.14, 1.05);
        });
        if (step % 2 === 1) {
          const t = nextTime;
          const src = ctx.createBufferSource();
          src.buffer = noiseBuffer;
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 6200;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.018, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
          src.connect(hp).connect(g).connect(musicBus);
          src.start(t); src.stop(t + 0.07);
        }
        nextTime += STEP;
        step = (step + 1) % STEPS;
      }
    }

    function startMusic() {
      if (!musicOn || !ctx || running) return;
      running = true;
      step = 0;
      nextTime = ctx.currentTime + 0.12;
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setTargetAtTime(0.2, ctx.currentTime, 0.25);
      clearInterval(musicTimer);
      musicTimer = setInterval(schedule, 25);
      schedule();
    }

    function stopMusic() {
      running = false;
      clearInterval(musicTimer);
      musicTimer = null;
      if (ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      }
    }

    function setMusic(on) {
      musicOn = !!on;
      if (!ctx) return;
      if (musicOn) { if (state.run) startMusic(); }
      else stopMusic();
    }

    function setSfx(on) {
      sfxOn = !!on;
      if (ctx) sfxBus.gain.setTargetAtTime(sfxOn ? 0.8 : 0, ctx.currentTime, 0.05);
    }

    function play(name) {
      if (!sfxOn) return;
      const c = ensure();
      if (!c || c.state === 'suspended') return;
      const t = c.currentTime + 0.01;

      if (name === 'tick') {
        noise(t, 0.035, 0.09, 'bandpass', 3600, 1.4);
        return;
      }
      if (name === 'correct') {
        [84, 88, 91].forEach((m, i) => pluck(t + i * 0.075, m, 0.2, 0.5, sfxBus));
        noise(t + 0.02, 0.12, 0.05, 'highpass', 5200);
        return;
      }
      if (name === 'wrong') {
        [55, 50].forEach((m, i) => {
          const f = midiHz(m);
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(f, t + i * 0.14);
          o.frequency.exponentialRampToValueAtTime(f * 0.82, t + i * 0.14 + 0.2);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t + i * 0.14);
          g.gain.linearRampToValueAtTime(0.16, t + i * 0.14 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 0.24);
          o.connect(g).connect(sfxBus);
          o.start(t + i * 0.14); o.stop(t + i * 0.14 + 0.3);
        });
        noise(t, 0.16, 0.05, 'lowpass', 700);
        return;
      }
      if (name === 'finish') {
        [72, 76, 79, 84, 88].forEach((m, i) => pluck(t + i * 0.09, m, 0.19, 0.9, sfxBus));
        noise(t + 0.35, 0.3, 0.045, 'highpass', 4800);
        return;
      }
      if (name === 'erase') {
        const flt = noise(t, 0.24, 0.1, 'lowpass', 1400);
        flt.frequency.setValueAtTime(1800, t);
        flt.frequency.exponentialRampToValueAtTime(420, t + 0.22);
      }
    }

    function bindVisibility() {
      document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.hidden) {
          if (running) { clearInterval(musicTimer); musicTimer = null; }
          ctx.suspend().catch(() => {});
        } else if (musicOn && state.run) {
          ctx.resume().then(startMusic).catch(() => {});
        }
      });
    }

    return {
      unlock,
      play,
      startMusic,
      stopMusic,
      setMusic,
      setSfx,
      get musicOn() { return musicOn; },
      get sfxOn() { return sfxOn; },
      bindVisibility
    };
  })();

  /* ---------- app state ---------- */

  const state = {
    cfg: cfgFromHash() || normalizeCfg(store.get(STORAGE.cfg, null)),
    view: 'play',
    run: null
  };

  const el = {
    tabs: { play: $('#tab-play'), teacher: $('#tab-teacher') },
    views: { play: $('#view-play'), teacher: $('#view-teacher') },
    gate: $('#gate'),
    gateForm: $('#gate-form'),
    gateMeta: $('#gate-meta'),
    name: $('#name'),
    quiz: $('#quiz'),
    result: $('#result'),
    qIndex: $('#q-index'),
    qTotal: $('#q-total'),
    qScore: $('#q-score'),
    meter: $('#meter'),
    numA: $('#num-a'),
    numB: $('#num-b'),
    eqSr: $('#eq-sr'),
    answer: $('#answer'),
    mark: $('#mark'),
    markPath: $('#mark-path'),
    stamp: $('#stamp'),
    feedback: $('#feedback'),
    keypad: $('#keypad'),
    next: $('#next'),
    resultHead: $('#result-head'),
    resultName: $('#result-name'),
    resultSession: $('#result-session'),
    resultCorrect: $('#result-correct'),
    resultTotal: $('#result-total'),
    resultNote: $('#result-note'),
    resultTime: $('#result-time'),
    resultSent: $('#result-sent'),
    resultHint: $('#result-hint'),
    stars: $('#stars'),
    misses: $('#misses'),
    missesList: $('#misses-list'),
    again: $('#again'),
    sendAgain: $('#send-again'),
    setupForm: $('#setup-form'),
    countSeg: $('#count-seg'),
    countCustom: $('#count-custom'),
    countField: $('#count-seg').closest('fieldset'),
    manualWrap: $('#manual-wrap'),
    manual: $('#manual'),
    manualStatus: $('#manual-status'),
    session: $('#session'),
    webhook: $('#webhook'),
    testWebhook: $('#test-webhook'),
    testStatus: $('#test-status'),
    previewList: $('#preview-list'),
    previewCount: $('#preview-count'),
    rerollPreview: $('#reroll-preview'),
    setupStatus: $('#setup-status'),
    linkbox: $('#linkbox'),
    shareLink: $('#share-link'),
    copyLink: $('#copy-link'),
    openLink: $('#open-link'),
    resultsBody: $('#results-body'),
    resultsEmpty: $('#results-empty'),
    sendSummary: $('#send-summary'),
    clearResults: $('#clear-results'),
    toggleMusic: $('#toggle-music'),
    toggleSfx: $('#toggle-sfx')
  };

  /* ---------- problem sets ---------- */

  function randomProblems(count) {
    const seen = new Set();
    const out = [];
    let guard = 0;
    while (out.length < count && guard < count * 60) {
      guard += 1;
      const a = rand(102, 989);
      const b = rand(2, 9);
      const key = `${a}x${b}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push([a, b]);
    }
    while (out.length < count) out.push([rand(102, 989), rand(2, 9)]);
    return out;
  }

  function problemsFor(cfg) {
    if (cfg.m === 'f' && cfg.p.length) return cfg.p.slice(0, cfg.n || cfg.p.length);
    return randomProblems(cfg.n);
  }

  function parseManual(text) {
    const items = [];
    const bad = [];
    text.split(/[\n;]+/).forEach((raw) => {
      const line = raw.trim();
      if (!line) return;
      const head = line.split('=')[0].replace(/\s+/g, '');
      const m = head.match(/^(\d{3})[x×*](\d)$/i);
      if (m) {
        const a = Number(m[1]);
        const b = Number(m[2]);
        if (a >= 100 && a <= 999 && b >= 1 && b <= 9) { items.push([a, b]); return; }
      }
      bad.push(line);
    });
    return { items, bad };
  }

  /* ---------- view switching ---------- */

  function setView(view) {
    state.view = view;
    const isPlay = view === 'play';
    el.tabs.play.setAttribute('aria-selected', String(isPlay));
    el.tabs.teacher.setAttribute('aria-selected', String(!isPlay));
    el.tabs.play.tabIndex = isPlay ? 0 : -1;
    el.tabs.teacher.tabIndex = isPlay ? -1 : 0;
    el.views.play.hidden = !isPlay;
    el.views.teacher.hidden = isPlay;
    if (!isPlay) renderLedger();
  }

  /* ---------- gate ---------- */

  function gateMeta() {
    const cfg = state.cfg;
    const mode = cfg.m === 'f' ? 'đề của cô' : 'máy ra đề';
    el.gateMeta.textContent = `${cfg.n} phép tính · ${mode}`;
  }

  function showGate() {
    state.run = null;
    el.gate.hidden = false;
    el.quiz.hidden = true;
    el.result.hidden = true;
    gateMeta();
    el.name.value = '';
    Sound.stopMusic();
    el.name.focus({ preventScroll: true });
  }

  /* ---------- quiz ---------- */

  const TICK = 'M18 64 L47 93 L105 27';
  const CROSS = 'M28 28 L92 92 M92 28 L28 92';

  function currentProblem() {
    return state.run.problems[state.run.index];
  }

  function buildTally(total) {
    el.meter.innerHTML = '';
    for (let i = 0; i < total; i += 1) {
      const tick = document.createElement('span');
      tick.className = 'tally-tick';
      tick.setAttribute('aria-hidden', 'true');
      el.meter.appendChild(tick);
    }
    el.meter.setAttribute('aria-valuemax', String(total));
  }

  function paintProgress() {
    const run = state.run;
    el.qIndex.textContent = String(run.index + 1);
    el.qTotal.textContent = String(run.problems.length);
    el.qScore.textContent = String(run.correct);
    const ticks = el.meter.children;
    for (let i = 0; i < ticks.length; i += 1) {
      const answer = run.answers[i];
      let cls = 'tally-tick';
      if (answer) cls += answer.ok ? ' is-right' : ' is-wrong';
      else if (i === run.index) cls += ' is-current';
      if (ticks[i].className !== cls) ticks[i].className = cls;
    }
    el.meter.setAttribute('aria-valuenow', String(run.answers.length));
    el.meter.setAttribute('aria-valuetext', `Đã làm ${run.answers.length} trên ${run.problems.length}`);
  }

  function renderProblem() {
    const [a, b] = currentProblem();
    el.numA.textContent = String(a);
    el.numB.textContent = String(b);
    el.eqSr.textContent = `${a} nhân ${b}`;
    el.answer.value = '';
    el.answer.disabled = false;
    el.answer.classList.remove('is-wrong', 'is-right');
    el.mark.setAttribute('class', 'mark');
    el.markPath.setAttribute('d', '');
    el.markPath.style.animation = 'none';
    el.stamp.classList.remove('is-shown');
    el.feedback.textContent = '';
    el.feedback.className = 'feedback';
    el.keypad.classList.remove('is-hidden');
    el.next.hidden = true;
    el.next.textContent = '';
    el.next.insertAdjacentText('beforeend', state.run.index === state.run.problems.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo');
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-arrow');
    icon.appendChild(use);
    el.next.appendChild(icon);
    state.run.locked = false;
    paintProgress();
    el.answer.focus({ preventScroll: true });
  }

  function buildKeypad() {
    el.keypad.innerHTML = '';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    keys.forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'key';
      b.textContent = k;
      b.dataset.key = k;
      b.setAttribute('aria-label', `Số ${k}`);
      el.keypad.appendChild(b);
    });

    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'key';
    back.dataset.action = 'back';
    back.setAttribute('aria-label', 'Xoá một số');
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-eraser"/></svg>';
    el.keypad.appendChild(back);

    const zero = document.createElement('button');
    zero.type = 'button';
    zero.className = 'key';
    zero.textContent = '0';
    zero.dataset.key = '0';
    zero.setAttribute('aria-label', 'Số 0');
    el.keypad.appendChild(zero);

    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'key key--check';
    check.dataset.action = 'check';
    check.textContent = 'Kiểm tra';
    el.keypad.appendChild(check);
  }

  function appendDigit(digit) {
    if (!state.run || state.run.locked) return;
    const v = el.answer.value.replace(/\D/g, '');
    if (v.length >= 4) return;
    el.answer.value = v + digit;
    Sound.play('tick');
  }

  function backspace() {
    if (!state.run || state.run.locked) return;
    el.answer.value = el.answer.value.slice(0, -1);
    Sound.play('tick');
  }

  function submitAnswer() {
    const run = state.run;
    if (!run || run.locked) return;

    const raw = el.answer.value.replace(/\D/g, '');
    if (!raw) {
      el.feedback.textContent = 'Con viết kết quả trước đã.';
      el.feedback.className = 'feedback bad';
      el.answer.focus({ preventScroll: true });
      return;
    }

    run.locked = true;
    const [a, b] = currentProblem();
    const product = a * b;
    const isRight = Number(raw) === product;

    run.answers.push({ a, b, given: raw, product, ok: isRight });
    if (isRight) run.correct += 1;

    el.answer.disabled = true;
    el.answer.classList.add(isRight ? 'is-right' : 'is-wrong');
    el.markPath.setAttribute('d', isRight ? TICK : CROSS);
    el.markPath.style.animation = '';
    el.mark.setAttribute('class', `mark ${isRight ? 'is-correct' : 'is-wrong'}`);

    if (isRight) {
      el.feedback.textContent = 'Đúng rồi!';
      el.feedback.className = 'feedback good';
      el.stamp.classList.remove('is-shown');
      void el.stamp.offsetWidth;
      el.stamp.classList.add('is-shown');
      Sound.play('correct');
    } else {
      el.feedback.innerHTML = `Chưa đúng. <span class="answer-note">${a} × ${b} = ${product}</span>`;
      el.feedback.className = 'feedback bad';
      Sound.play('wrong');
    }

    el.keypad.classList.add('is-hidden');
    el.next.hidden = false;
    el.qScore.textContent = String(run.correct);
    paintProgress();
    el.next.focus({ preventScroll: true });
  }

  function nextStep() {
    const run = state.run;
    if (!run) return;

    if (run.index >= run.problems.length - 1) {
      finishRun();
      return;
    }

    el.quiz.classList.add('is-wiping');
    Sound.play('erase');
    window.setTimeout(() => {
      run.index += 1;
      renderProblem();
      el.quiz.classList.remove('is-wiping');
    }, 190);
  }

  function startRun(name) {
    const problems = problemsFor(state.cfg);
    if (!problems.length) return;
    state.run = {
      name,
      problems,
      index: 0,
      correct: 0,
      answers: [],
      locked: false,
      startedAt: Date.now()
    };
    store.set(STORAGE.name, name);
    el.gate.hidden = true;
    el.result.hidden = true;
    el.quiz.hidden = false;
    buildTally(problems.length);
    Sound.unlock();
    if (Sound.musicOn) Sound.startMusic();
    renderProblem();
  }

  function formatDuration(ms) {
    const total = Math.max(1, Math.round(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    if (!m) return `${s} giây`;
    return `${m} phút ${pad2(s)} giây`;
  }

  function starCount(wrong, total) {
    if (!total) return 1;
    return Math.max(1, 5 - Math.ceil((wrong / total) * 5));
  }

  function noteFor(wrong, total) {
    const ratio = wrong / total;
    if (wrong === 0) return 'Đúng hết, sạch bảng!';
    if (ratio <= 0.1) return 'Gần như hoàn hảo.';
    if (ratio <= 0.3) return 'Khá lắm, xem lại mấy câu cuối nhé.';
    if (ratio <= 0.5) return 'Được hơn nửa rồi, cố thêm chút.';
    return 'Luyện lại một lượt nữa nhé.';
  }

  function paintStars(count) {
    el.stars.innerHTML = '';
    for (let i = 0; i < 5; i += 1) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 120 120');
      svg.setAttribute('aria-hidden', 'true');
      if (i < count) {
        svg.setAttribute('class', 'star-on');
        svg.style.animationDelay = `${160 + i * 90}ms`;
      } else {
        svg.setAttribute('class', 'star-off');
      }
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M60 8 L73.2 44.6 L112 45.6 L81.2 68.4 L92.6 105.6 L60 83.2 L27.4 105.9 L38.9 68.6 L8 44.9 L46.7 44.6 Z');
      svg.appendChild(path);
      el.stars.appendChild(svg);
    }
  }

  function finishRun() {
    const run = state.run;
    if (!run) return;
    run.finishedAt = Date.now();
    const total = run.problems.length;
    const wrong = total - run.correct;
    const ms = run.finishedAt - run.startedAt;

    el.quiz.hidden = true;
    el.result.hidden = false;

    el.resultName.textContent = run.name;
    el.resultSession.textContent = state.cfg.t;
    el.resultCorrect.textContent = String(run.correct);
    el.resultTotal.textContent = String(total);
    el.resultNote.textContent = noteFor(wrong, total);
    el.resultTime.textContent = formatDuration(ms);
    el.resultHead.textContent = wrong === 0 ? 'Sạch bảng!' : 'Xong rồi!';
    paintStars(starCount(wrong, total));

    const missed = run.answers.filter((a) => !a.ok);
    el.misses.hidden = missed.length === 0;
    el.missesList.innerHTML = '';
    missed.forEach((a) => {
      const li = document.createElement('li');
      const q = document.createElement('span');
      q.textContent = `${a.a} × ${a.b} =`;
      const was = document.createElement('span');
      was.className = 'was';
      was.textContent = a.given;
      const right = document.createElement('span');
      right.className = 'right';
      right.textContent = String(a.product);
      li.append(q, was, right);
      el.missesList.appendChild(li);
    });

    if (wrong === 0) {
      const li = document.createElement('li');
      li.textContent = 'Không sai câu nào.';
      el.missesList.appendChild(li);
    }

    Sound.play('finish');

    const record = {
      name: run.name,
      correct: run.correct,
      total,
      ms,
      at: Date.now(),
      session: state.cfg.t
    };
    saveResult(record);
    reportResult(record, run);

    el.resultSent.textContent = state.cfg.w ? 'đang gửi…' : 'chưa có webhook';
    el.resultSent.className = state.cfg.w ? '' : 'is-bad';
    el.sendAgain.hidden = !state.cfg.w;
    el.resultHint.textContent = state.cfg.w ? '' : 'Cô giáo chưa gắn kênh Discord cho đề này, điểm chỉ nằm trên máy.';
  }

  /* ---------- storage of marks ---------- */

  function readResults() {
    const rows = store.get(STORAGE.results, []);
    return Array.isArray(rows) ? rows : [];
  }

  function saveResult(record) {
    const rows = readResults();
    rows.unshift(record);
    store.set(STORAGE.results, rows.slice(0, 80));
  }

  function renderLedger() {
    const rows = readResults();
    el.resultsBody.innerHTML = '';
    rows.forEach((r) => {
      const tr = document.createElement('tr');
      const name = document.createElement('td');
      name.textContent = r.name;
      const score = document.createElement('td');
      score.className = 'num';
      score.textContent = `${r.correct}/${r.total}`;
      const time = document.createElement('td');
      time.textContent = formatDuration(r.ms);
      const at = document.createElement('td');
      const d = new Date(r.at);
      at.textContent = `${pad2(d.getHours())}:${pad2(d.getMinutes())} · ${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
      tr.append(name, score, time, at);
      el.resultsBody.appendChild(tr);
    });
    el.resultsEmpty.hidden = rows.length > 0;
    el.sendSummary.disabled = rows.length === 0;
  }

  /* ---------- Discord ---------- */

  const WEBHOOK_RE = /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d{5,}\/[\w-]{20,}$/;

  function sanitizeName(name) {
    return String(name).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24) || 'Học sinh';
  }

  function resultMessage(record, answers) {
    const total = record.total;
    const wrong = total - record.correct;
    const rate = Math.round((record.correct / total) * 100);
    const color = wrong === 0 ? 0xf2c655 : rate >= 60 ? 0xa4d8f5 : 0xf2705f;
    const missed = (answers || []).filter((a) => !a.ok).slice(0, 6)
      .map((a) => `${a.a} × ${a.b} = ${a.product}`);

    const fields = [
      { name: 'Đúng', value: `**${record.correct}/${total}** · ${rate}%`, inline: true },
      { name: 'Thời gian', value: formatDuration(record.ms), inline: true }
    ];
    if (wrong > 0) {
      fields.push({
        name: `Cần xem lại (${wrong})`,
        value: missed.join('\n') || '—',
        inline: false
      });
    }

    return {
      username: 'Bảng Con',
      allowed_mentions: { parse: [] },
      embeds: [{
        title: `${state.cfg.t} — ${sanitizeName(record.name)}`,
        description: wrong === 0
          ? `Làm đúng cả **${total}** phép tính. Sạch bảng!`
          : `Làm xong **${total}** phép tính, đúng **${record.correct}**.`,
        color,
        fields,
        footer: { text: 'Bảng Con · luyện nhân lớp 3' },
        timestamp: new Date(record.at).toISOString()
      }]
    };
  }

  async function postWebhook(url, payload) {
    if (!url) return { ok: false, reason: 'missing' };
    if (!WEBHOOK_RE.test(url)) return { ok: false, reason: 'invalid' };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timer);
      if (res.ok) return { ok: true };
      return { ok: false, reason: `status ${res.status}` };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, reason: err.name === 'AbortError' ? 'timeout' : 'network' };
    }
  }

  async function reportResult(record, run) {
    if (!state.cfg.w || !run) return;
    const payload = resultMessage(record, run.answers);
    const res = await postWebhook(state.cfg.w, payload);
    if (state.run === run) {
      el.resultSent.textContent = res.ok ? 'đã gửi cho cô' : 'chưa gửi được';
      el.resultSent.className = res.ok ? 'is-ok' : 'is-bad';
      el.resultHint.textContent = res.ok
        ? ''
        : 'Bấm “Gửi lại điểm”. Nếu vẫn lỗi, cô giáo kiểm tra lại webhook.';
    }
  }

  function summaryMessage(rows) {
    const shown = rows.slice(0, 22);
    const avg = rows.reduce((sum, r) => sum + r.correct / r.total, 0) / rows.length * 10;
    const lines = shown.map((r) => `${sanitizeName(r.name).padEnd(14, ' ')} ${String(`${r.correct}/${r.total}`).padStart(5, ' ')}  ${formatDuration(r.ms)}`);
    const more = rows.length > shown.length ? `\n… và ${rows.length - shown.length} bạn khác` : '';
    return {
      username: 'Bảng Con',
      allowed_mentions: { parse: [] },
      embeds: [{
        title: `Tổng hợp — ${state.cfg.t}`,
        description: [
          `**${rows.length}** học sinh · trung bình **${avg.toFixed(1)}/10**`,
          '```',
          `Học sinh        Đúng  Thời gian`,
          ...lines,
          more.trim() ? more.trim() : '```'
        ].join('\n').replace(/\n```$/, '\n```'),
        color: 0xf2c655,
        footer: { text: 'Bảng Con · sổ điểm trên máy này' },
        timestamp: new Date().toISOString()
      }]
    };
  }

  async function sendSummary() {
    const rows = readResults();
    if (!rows.length) return;
    if (!state.cfg.w) {
      el.setupStatus.textContent = 'Chưa có webhook. Dán webhook Discord ở trên rồi thử lại.';
      el.setupStatus.className = 'hint is-bad';
      el.webhook.focus();
      return;
    }
    el.sendSummary.disabled = true;
    el.sendSummary.textContent = 'Đang gửi…';
    const res = await postWebhook(state.cfg.w, summaryMessage(rows));
    el.sendSummary.disabled = rows.length === 0;
    el.sendSummary.textContent = res.ok ? 'Đã gửi tổng hợp' : 'Gửi tổng hợp về Discord';
    el.setupStatus.textContent = res.ok
      ? `Đã gửi ${rows.length} kết quả vào kênh Discord.`
      : 'Không gửi được. Kiểm tra webhook rồi thử lại.';
    el.setupStatus.className = res.ok ? 'hint is-ok' : 'hint is-bad';
    if (res.ok) setTimeout(() => { el.sendSummary.textContent = 'Gửi tổng hợp về Discord'; }, 2600);
  }

  /* ---------- teacher form ---------- */

  let manualState = { items: [], bad: [] };

  function draftCfg() {
    const manual = $('input[name="mode"]:checked').value === 'f';
    const count = manual && manualState.items.length
      ? manualState.items.length
      : clamp(Number(el.countCustom.value) || 10, 3, 40);
    return normalizeCfg({
      n: count,
      m: manual ? 'f' : 'r',
      p: manual ? manualState.items : [],
      t: el.session.value,
      w: el.webhook.value.trim()
    });
  }

  function syncCountSeg(value) {
    $$('.seg-item', el.countSeg).forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.count) === value));
    });
  }

  function renderPreview() {
    const cfg = draftCfg();
    el.previewCount.textContent = String(cfg.n);
    const sample = problemsFor({ ...cfg, n: Math.min(cfg.n, 6) });
    el.previewList.innerHTML = '';
    sample.forEach(([a, b]) => {
      const li = document.createElement('li');
      li.textContent = `${a} × ${b}`;
      el.previewList.appendChild(li);
    });
  }

  function updateManual() {
    manualState = parseManual(el.manual.value);
    const manualOn = $('input[name="mode"]:checked').value === 'f';
    el.manualWrap.hidden = !manualOn;
    el.countField.disabled = manualOn;
    el.countField.style.opacity = manualOn ? '0.45' : '1';

    if (!manualOn) { renderPreview(); return; }

    const ok = manualState.items.length;
    const bad = manualState.bad.length;
    if (!el.manual.value.trim()) {
      el.manualStatus.textContent = 'Chưa có phép tính nào.';
    } else if (ok === 0) {
      el.manualStatus.textContent = 'Chưa đọc được phép tính nào. Viết theo dạng 214 × 3.';
    } else {
      el.manualStatus.textContent = `${ok} phép tính hợp lệ${bad ? ` · bỏ qua ${bad} dòng không đọc được` : ''}.`;
    }
    el.manualStatus.className = bad && !ok ? 'hint is-bad' : 'hint';
    renderPreview();
  }

  function fillTeacherForm() {
    const cfg = state.cfg;
    el.session.value = cfg.t || DEFAULT_CFG().t;
    el.webhook.value = cfg.w || '';
    el.countCustom.value = String(cfg.n);
    syncCountSeg(cfg.n);
    const mode = cfg.m === 'f' ? 'f' : 'r';
    $$('input[name="mode"]').forEach((r) => { r.checked = r.value === mode; });
    el.manual.value = cfg.m === 'f' && cfg.p.length
      ? cfg.p.map(([a, b]) => `${a} × ${b}`).join('\n')
      : '';
    updateManual();
  }

  function makeLink() {
    const mode = $('input[name="mode"]:checked').value;
    if (mode === 'f' && manualState.items.length === 0) {
      el.setupStatus.textContent = 'Cô nhập ít nhất một phép tính rồi mới tạo link được.';
      el.setupStatus.className = 'hint is-bad';
      el.manual.focus();
      return;
    }
    const cfg = draftCfg();
    if (cfg.w && !WEBHOOK_RE.test(cfg.w)) {
      el.setupStatus.textContent = 'Webhook chưa đúng dạng. Nó phải bắt đầu bằng https://discord.com/api/webhooks/…';
      el.setupStatus.className = 'hint is-bad';
      el.webhook.focus();
      return;
    }
    state.cfg = cfg;
    store.set(STORAGE.cfg, cfg);

    const base = `${location.origin === 'null' ? 'file://' + location.pathname : location.origin + location.pathname}`;
    const link = `${base}#${cfgToHash(cfg)}`;
    el.shareLink.value = link;
    el.openLink.href = link;
    el.linkbox.hidden = false;

    const notes = [`${cfg.n} phép tính`];
    notes.push(cfg.w ? 'điểm về Discord' : 'chưa gắn Discord');
    el.setupStatus.textContent = `Đã tạo link · ${notes.join(' · ')}`;
    el.setupStatus.className = 'hint is-ok';
    gateMeta();

    if (location.protocol === 'file:') {
      el.setupStatus.textContent = 'Link đang trỏ tới tệp trên máy này. Đưa trang lên mạng (hoặc mở bằng máy chủ) thì học sinh mới mở được.';
      el.setupStatus.className = 'hint is-bad';
    }

    el.linkbox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => el.shareLink.select(), 220);
  }

  async function copyLink() {
    const text = el.shareLink.value;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      el.shareLink.select();
      document.execCommand('copy');
    }
    const label = $('span', el.copyLink);
    const old = label.textContent;
    label.textContent = 'Đã chép';
    setTimeout(() => { label.textContent = old; }, 1800);
  }

  async function testWebhook() {
    const url = el.webhook.value.trim();
    if (!WEBHOOK_RE.test(url)) {
      el.testStatus.textContent = 'Webhook chưa đúng dạng. Dán lại URL đầy đủ từ Discord.';
      el.testStatus.className = 'hint is-bad';
      return;
    }
    el.testWebhook.disabled = true;
    el.testStatus.textContent = 'Đang gửi…';
    el.testStatus.className = 'hint';
    const res = await postWebhook(url, {
      username: 'Bảng Con',
      allowed_mentions: { parse: [] },
      embeds: [{
        title: 'Kết nối thành công',
        description: 'Kênh này sẽ nhận điểm của học sinh. Cô có thể đóng tin này lại.',
        color: 0xf2c655,
        footer: { text: 'Bảng Con · gửi thử' }
      }]
    });
    el.testWebhook.disabled = false;
    el.testStatus.textContent = res.ok
      ? 'Đã vào kênh. Cô mở Discord xem thử.'
      : res.reason === 'status 404'
        ? 'Discord không thấy webhook này (404). Có thể nó đã bị xoá.'
        : 'Không gửi được. Kiểm tra lại URL hoặc mạng.';
    el.testStatus.className = res.ok ? 'hint is-ok' : 'hint is-bad';
  }

  /* ---------- wiring ---------- */

  function bindTabs() {
    el.tabs.play.addEventListener('click', () => setView('play'));
    el.tabs.teacher.addEventListener('click', () => setView('teacher'));

    $$('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => setView(btn.dataset.goto));
    });

    $('.tabs').addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const next = state.view === 'play' ? 'teacher' : 'play';
      setView(next);
      el.tabs[next].focus();
    });
  }

  function bindSounds() {
    const prefs = store.get(STORAGE.sound, { music: true, sfx: true });
    Sound.setMusic(prefs.music !== false);
    Sound.setSfx(prefs.sfx !== false);

    const paint = () => {
      el.toggleMusic.setAttribute('aria-pressed', String(Sound.musicOn));
      el.toggleSfx.setAttribute('aria-pressed', String(Sound.sfxOn));
      el.toggleMusic.setAttribute('aria-label', Sound.musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền');
      el.toggleSfx.setAttribute('aria-label', Sound.sfxOn ? 'Tắt tiếng đúng sai' : 'Bật tiếng đúng sai');
      $('#toggle-music use').setAttribute('href', Sound.musicOn ? '#i-music' : '#i-muted');
      $('#toggle-sfx use').setAttribute('href', Sound.sfxOn ? '#i-speaker' : '#i-muted');
    };
    paint();

    el.toggleMusic.addEventListener('click', () => {
      Sound.unlock();
      Sound.setMusic(!Sound.musicOn);
      store.set(STORAGE.sound, { music: Sound.musicOn, sfx: Sound.sfxOn });
      paint();
    });

    el.toggleSfx.addEventListener('click', () => {
      Sound.unlock();
      Sound.setSfx(!Sound.sfxOn);
      store.set(STORAGE.sound, { music: Sound.musicOn, sfx: Sound.sfxOn });
      paint();
      Sound.play('tick');
    });
  }

  function bindGate() {
    el.gateForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = el.name.value.trim();
      if (!name) {
        el.name.reportValidity();
        el.name.focus();
        return;
      }
      Sound.unlock();
      startRun(name.slice(0, 24));
    });
  }

  function bindQuiz() {
    el.keypad.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.dataset.key) appendDigit(btn.dataset.key);
      else if (btn.dataset.action === 'back') backspace();
      else if (btn.dataset.action === 'check') submitAnswer();
      if (!state.run?.locked) el.answer.focus({ preventScroll: true });
    });

    el.answer.addEventListener('input', () => {
      el.answer.value = el.answer.value.replace(/\D/g, '').slice(0, 4);
    });

    el.answer.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        submitAnswer();
      }
    });

    el.next.addEventListener('click', nextStep);

    el.again.addEventListener('click', () => {
      state.run = null;
      el.result.hidden = true;
      el.gate.hidden = false;
      gateMeta();
      el.name.value = store.get(STORAGE.name, '') || '';
      Sound.stopMusic();
      el.name.focus({ preventScroll: true });
    });

    el.sendAgain.addEventListener('click', () => {
      if (!state.run) return;
      const total = state.run.problems.length;
      reportResult({
        name: state.run.name,
        correct: state.run.correct,
        total,
        ms: (state.run.finishedAt || Date.now()) - state.run.startedAt,
        at: state.run.finishedAt || Date.now()
      }, state.run);
      el.resultSent.textContent = 'đang gửi lại…';
      el.resultSent.className = '';
    });
  }

  function bindTeacher() {
    el.countSeg.addEventListener('click', (event) => {
      const btn = event.target.closest('.seg-item');
      if (!btn) return;
      const value = Number(btn.dataset.count);
      el.countCustom.value = String(value);
      syncCountSeg(value);
      renderPreview();
    });

    el.countCustom.addEventListener('input', () => {
      const v = clamp(Number(el.countCustom.value) || 10, 3, 40);
      syncCountSeg(v);
      renderPreview();
    });

    $$('input[name="mode"]').forEach((r) => r.addEventListener('change', updateManual));

    el.manual.addEventListener('input', updateManual);
    el.session.addEventListener('input', renderPreview);
    el.webhook.addEventListener('input', () => {
      el.testStatus.textContent = '';
      el.testStatus.className = 'hint';
    });

    el.testWebhook.addEventListener('click', testWebhook);
    el.setupForm.addEventListener('submit', (event) => {
      event.preventDefault();
      makeLink();
    });
    el.copyLink.addEventListener('click', copyLink);
    el.rerollPreview.addEventListener('click', renderPreview);
    el.sendSummary.addEventListener('click', sendSummary);

    el.clearResults.addEventListener('click', () => {
      if (!readResults().length) return;
      if (!window.confirm('Xoá toàn bộ sổ điểm trên máy này?')) return;
      store.set(STORAGE.results, []);
      renderLedger();
      el.setupStatus.textContent = 'Đã xoá sổ điểm trên máy này.';
      el.setupStatus.className = 'hint';
    });
  }

  function bindHashChange() {
    window.addEventListener('hashchange', () => {
      const cfg = cfgFromHash();
      if (cfg) {
        state.cfg = cfg;
        gateMeta();
        fillTeacherForm();
        showGate();
      }
    });
  }

  /* ---------- boot ---------- */

  function boot() {
    buildKeypad();
    bindTabs();
    bindSounds();
    bindGate();
    bindQuiz();
    bindTeacher();
    bindHashChange();
    Sound.bindVisibility();

    fillTeacherForm();
    renderLedger();
    gateMeta();
    showGate();
    setView('play');
  }

  boot();
})();
