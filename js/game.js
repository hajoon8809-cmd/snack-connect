'use strict';
// UI, screens, ads, sound. Board rules live in board.js, text in i18n.js.
const SDK = window.PokiSDK || { // stub only when the SDK script could not load (offline)
  init: () => Promise.resolve(), gameLoadingFinished() {}, gameplayStart() {}, gameplayStop() {},
  commercialBreak: () => Promise.resolve(), rewardedBreak: () => Promise.resolve(location.hostname === 'localhost'),
};
const MAX_STAGE = 500, PER_CH = 25, N_ICONS = THEMES * ICONS_PER_THEME;
const $ = s => document.querySelector(s);
const boardEl = $('#board'), ov = $('#ov'), panel = $('#panel');
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'line';

const ICON = {
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.2" height="14" rx="1.6"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.6"/></svg>',
  hint: '<svg viewBox="0 0 24 24"><path d="M12 2.2a7 7 0 0 0-4.2 12.6V17a1 1 0 0 0 1 1h6.4a1 1 0 0 0 1-1v-2.2A7 7 0 0 0 12 2.2z"/><rect x="8.8" y="19.2" width="6.4" height="2.6" rx="1.3"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3c4 0 6.5 10 11 10h3.5M3 17h3c1.7 0 2.9-1.4 4-3.3M13.8 9.4C15 7.9 16.2 7 18 7h2.5M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.7 7.7 0 0 0-1.7-1L14.9 3h-4l-.4 2.9a7.7 7.7 0 0 0-1.7 1l-2.5-1-2 3.5L6.4 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.9h4l.4-2.9c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM12 15.4a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><path d="M7 10V8a5 5 0 0 1 10 0v2h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10zm2.5 0h5V8a2.5 2.5 0 0 0-5 0z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/></svg>',
  tv: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="3.5"/><path d="M10 9.2v5.6l4.8-2.8z" fill="#fff"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M3 9.5h4l5-4.2v13.4l-5-4.2H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M3 9.5h4l5-4.2v13.4l-5-4.2H3z"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M12 2.5l7.5 8.5h-4.7v10.5H9.2V11H4.5z"/></svg>',
  crown: '<svg viewBox="0 0 24 24"><path d="M3 8.5l4.6 4L12 5l4.4 7.5 4.6-4-2 10.5H5z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M9 17.5V5.2l11-2.2v12.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.3" cy="17.6" rx="3.3" ry="2.6"/><ellipse cx="17.3" cy="15.4" rx="3.3" ry="2.6"/></svg>',
  help: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 16.2a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8zm1.5-5.1v.6h-3v-1c0-1.4.9-2 1.7-2.5.6-.4 1-.7 1-1.3 0-.7-.5-1.1-1.3-1.1-.9 0-1.4.5-1.5 1.3l-3-.3C7.7 6.6 9.6 5 12.1 5c2.6 0 4.2 1.4 4.2 3.5 0 1.6-1 2.4-1.9 3-.6.4-.9.6-.9 1.6z"/></svg>',
};

$('[data-act=hint]').innerHTML = ICON.hint + '<b id="nh"></b>';
$('[data-act=shuffle]').innerHTML = ICON.shuffle + '<b id="ns"></b>';
$('[data-act=pause]').innerHTML = ICON.pause;
$('#grav').innerHTML = ICON.arrow;

// ---------- save (validated) ----------
let save = { stage: 1, stars: {}, muted: false, music: true, lang: '', seen: {}, done: false };
try {
  const d = JSON.parse(localStorage.getItem('snackconnect2') || '{}');
  if (Number.isInteger(d.stage) && d.stage >= 1) save.stage = Math.min(d.stage, MAX_STAGE);
  if (d.stars && typeof d.stars === 'object') for (const k in d.stars) if ([1, 2, 3].includes(d.stars[k])) save.stars[k] = d.stars[k];
  if (d.seen && typeof d.seen === 'object') for (const k in d.seen) save.seen[k] = d.seen[k] === true;
  save.muted = d.muted === true; save.music = d.music !== false; save.done = d.done === true;
  if (typeof d.lang === 'string') save.lang = d.lang;
} catch (e) {}
const persist = () => { try { localStorage.setItem('snackconnect2', JSON.stringify(save)); } catch (e) {} };

let lang = 'en';
const T = (k, n) => String((LANGS[lang] || LANGS.en)[k] ?? LANGS.en[k] ?? k).replace('{n}', n);

// ---------- sound (synthesised, suspended during ads / hidden tab) ----------
let ac = null, adOn = false, sfxBus = null, musBus = null;
function audio() { // created on the first user gesture (browsers block audio before that)
  if (!ac) {
    try { ac = new AudioContext(); } catch (e) { return null; }
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.connect(ac.destination); // takes the edge off
    sfxBus = ac.createGain(); sfxBus.connect(lp);
    musBus = ac.createGain(); musBus.gain.value = 0; musBus.connect(lp);
  }
  return ac;
}
function tone(f, d, type = 'sine', v = .12, when = 0, slide = 0, bus = sfxBus) {
  if (!ac || adOn || (bus === sfxBus && save.muted)) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(g).connect(bus); o.start(t); o.stop(t + d + .03);
}
const pluck = (f, v, when = 0) => { tone(f, .5, 'sine', v, when); tone(f * 2, .25, 'sine', v * .25, when); }; // soft bell
const SFX = {
  tap: () => tone(1250, .05, 'sine', .05, 0, 300),
  match: c => { const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(c - 1, 9)] / 12); pluck(f, .12); pluck(f * 1.5, .06, .06); tone(180, .12, 'sine', .08, 0, -90); },
  bad: () => tone(220, .15, 'triangle', .07, 0, -90),
  shuffle: () => { for (let i = 0; i < 7; i++) tone(500 + i * 110, .07, 'sine', .05, i * .03); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => pluck(f, .1, i * .09)),
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, .35, 'triangle', .07, i * .18)),
  star: i => pluck(880 * 2 ** (i * 4 / 12), .1),
  tick: s => tone(s <= 5 ? 1046 : 880, .08, 'sine', s <= 5 ? .07 : .045),
};

// Gentle music-box loop, transposed per theme. Lookahead scheduler keeps timing tight.
const Music = {
  step: 0, next: 0, timer: 0,
  CHORDS: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]], // Cmaj7 Am F G
  ARP: [0, 2, 1, 3, 2, 1, 3, 2],
  KEY: [0, 2, -3, 5, -1],
  on() { return save.music && !save.muted; },
  sync() { // call after any change of the music/sound setting or a gesture
    if (!this.on()) { if (musBus) musBus.gain.setTargetAtTime(0, ac.currentTime, .2); return; }
    if (!audio()) return;
    musBus.gain.setTargetAtTime(.55, ac.currentTime, .6);
    if (!this.timer) { this.next = ac.currentTime + .1; this.timer = setInterval(() => this.tick(), 90); }
  },
  tick() {
    if (!this.on() || ac.state !== 'running') return;
    const spb = 60 / 84 / 2; // eighth notes at 84 bpm
    while (this.next < ac.currentTime + .3) {
      const bar = (this.step >> 3) % 4, i = this.step & 7, key = this.KEY[+document.body.dataset.theme || 0];
      const ch = this.CHORDS[bar], f = n => 261.63 * 2 ** ((n + key) / 12), when = this.next - ac.currentTime;
      if (i !== 7 || bar !== 3) { tone(f(ch[this.ARP[i]] + 12), .9, 'sine', .028, when, 0, musBus); tone(f(ch[this.ARP[i]] + 24), .3, 'sine', .006, when, 0, musBus); }
      if (i === 0 || i === 4) tone(f(ch[0] - 12), 1.1, 'triangle', .04, when, 0, musBus);
      this.step++; this.next += spb;
    }
  },
};
document.addEventListener('pointerdown', () => { if (audio()?.state === 'suspended' && !adOn && !document.hidden) ac.resume(); Music.sync(); }, true);

// ---------- state ----------
let b = null, cfg = null, stage = 1, state = 'boot', screen = null, chapter = 0;
let time = 0, timeMax = 1, score = 0, combo = 0, lastMatch = 0, hints = 0, shuffles = 0, extraUsed = false, sel = null, freezeUntil = 0;
const els = new Map(); // cell key -> tile elements, bottom..top
let gpOn = false, lastAct = 0;
// Poki gameplayStart/Stop only on real transitions, so calls are always paired.
function gp(on) { if (on !== gpOn) { gpOn = on; on ? SDK.gameplayStart() : SDK.gameplayStop(); } }

// ---------- rendering ----------
function setPos(e, r, c, z) {
  e.style.setProperty('--r', r); e.style.setProperty('--c', c); e.style.setProperty('--z', z);
  e.style.zIndex = z * 100 + r + 10;
}
function tileEl(k, z, type, isTop) {
  const e = document.createElement('div');
  e.className = 'tile ' + (isTop ? 'top' : 'under');
  e.dataset.k = k;
  e.innerHTML = `<i class="face"><img src="assets/tiles/${type}.webp" alt="" draggable="false"></i>`;
  setPos(e, KR(k), KC(k), z);
  return e;
}
function render(deal) {
  els.clear(); sel = null;
  const parts = [svg], maxZ = Math.max(0, ...tileCells(b).map(([r, c]) => b.stk[r][c].length - 1));
  boardEl.dataset.maxz = maxZ;
  for (let r = 1; r <= b.R; r++) for (let c = 1; c <= b.C; c++) {
    if (!b.mask[r][c]) continue;
    const slot = document.createElement('div'); slot.className = 'slot'; setPos(slot, r, c, 0); slot.style.zIndex = 1; parts.push(slot);
    if (b.h[r][c] === STONE) { const s = document.createElement('div'); s.className = 'stone'; setPos(s, r, c, 0); parts.push(s); continue; }
    const st = b.stk[r][c], arr = st.map((t, z) => tileEl(K(r, c), z, t, z === st.length - 1));
    if (deal) arr.forEach((e, z) => { e.classList.add('deal'); e.style.animationDelay = ((r + c) * 22 + z * 60) + 'ms'; });
    if (arr.length) { els.set(K(r, c), arr); parts.push(...arr); }
  }
  boardEl.replaceChildren(...parts);
  $('#grav').hidden = !b.grav;
  if (b.grav) $('#grav').style.transform = `rotate(${Math.atan2(b.grav[1], -b.grav[0]) * 180 / Math.PI}deg)`;
  layout();
}
function layout() {
  if (!b) return;
  const w = $('#wrap'), maxZ = +boardEl.dataset.maxz || 0;
  const tw = Math.floor(Math.min(104, w.clientWidth / (b.C + 1.2), w.clientHeight / ((b.R + 1.2) * 1.18 + maxZ * .14)));
  const th = Math.round(tw * 1.18), dz = Math.max(2, Math.round(tw * .1)), oz = maxZ * Math.round(dz * 1.3);
  const s = boardEl.style;
  s.setProperty('--tw', tw + 'px'); s.setProperty('--th', th + 'px'); s.setProperty('--dz', dz + 'px'); s.setProperty('--oz', oz + 'px');
  s.width = (b.C + 1) * tw + 'px'; s.height = (b.R + 1) * th + oz + 'px';
  svg.setAttribute('viewBox', `0 0 ${b.C + 1} ${b.R + 1}`); svg.setAttribute('preserveAspectRatio', 'none');
  svg.style.top = oz + 'px'; svg.style.height = (b.R + 1) * th + 'px';
  layout.dz = dz / tw; layout.dzy = dz * 1.3 / th;
}
const portrait = () => innerHeight > innerWidth * 1.05;
addEventListener('resize', () => {
  if (b && b.portrait !== portrait()) { // phone rotated mid-stage: turn the board instead of shrinking it
    b = transpose(b); b.portrait = portrait(); render(false);
  }
  layout(); if (b) hud();
});

function hud() {
  $('#sn').textContent = innerWidth < 480 ? '#' + stage : T('stage', stage); // phones: label won't fit
  $('#score').textContent = score;
  for (const [id, n] of [['#nh', hints], ['#ns', shuffles]]) {
    const x = $(id); x.classList.toggle('ad', !n); x.innerHTML = n ? n : ICON.tv;
  }
  $('[data-act=hint]').setAttribute('aria-label', 'Hint'); $('[data-act=shuffle]').setAttribute('aria-label', 'Shuffle');
}
function hudTime() {
  const f = time / timeMax, s = Math.ceil(time);
  $('#tbar').style.transform = `scaleX(${f})`; $('#tbar').classList.toggle('low', f < .2);
  $('#tt').textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0');
  $('#tt').classList.toggle('warn', s <= 10 && state === 'play');
  if (s !== hudTime.s) { if (s <= 10 && s > 0 && state === 'play' && hudTime.s !== undefined) SFX.tick(s); hudTime.s = s; }
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }

function drawPath(path, za, zb) {
  const pts = path.map(([r, c]) => [c, r]);
  const off = (p, z) => { p[0] -= z * layout.dz; p[1] -= z * layout.dzy; };
  off(pts[0], zb); off(pts[pts.length - 1], za);
  const str = pts.map(p => p.join(',')).join(' ');
  for (const cls of ['glow', 'core']) {
    const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    pl.setAttribute('points', str); pl.setAttribute('class', cls); pl.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(pl); setTimeout(() => pl.remove(), 520);
  }
}
function burst(e) {
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < 7; i++) {
    const p = document.createElement('i'), a = i / 7 * Math.PI * 2 + Math.random() * .5, d = 30 + Math.random() * 30;
    p.className = 'spark'; p.style.left = x + 'px'; p.style.top = y + 'px';
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
    $('#fx').append(p); setTimeout(() => p.remove(), 650);
  }
}
function floatText(e, text) {
  const r = e.getBoundingClientRect(), p = document.createElement('div');
  p.className = 'float'; p.textContent = text; p.style.left = r.left + r.width / 2 + 'px'; p.style.top = r.top + 'px';
  $('#fx').append(p); setTimeout(() => p.remove(), 900);
}
function confetti() {
  const box = document.createElement('div'), cols = ['#ff8a3d', '#34c38a', '#ffc83d', '#4aa3ff', '#e8434f', '#b36bff'];
  box.className = 'confetti';
  for (let i = 0; i < 46; i++) {
    const p = document.createElement('i'), st = p.style;
    st.left = Math.random() * 100 + '%'; st.background = cols[i % cols.length];
    st.setProperty('--x', (Math.random() - .5) * 240 + 'px'); st.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
    st.setProperty('--d', 1.6 + Math.random() * 1.4 + 's'); st.animationDelay = Math.random() * .35 + 's';
    box.append(p);
  }
  document.body.append(box); setTimeout(() => box.remove(), 3500);
}
const topEl = k => { const a = els.get(k); return a && a[a.length - 1]; };
function clearMarks() { boardEl.querySelectorAll('.hint').forEach(e => e.classList.remove('hint')); }

// ---------- input ----------
boardEl.addEventListener('pointerdown', e => {
  const t = e.target.closest('.tile.top');
  if (!t || state !== 'play') return;
  lastAct = performance.now();
  const k = +t.dataset.k, p = [KR(k), KC(k)];
  if (sel && sel[0] === p[0] && sel[1] === p[1]) { t.classList.remove('sel'); sel = null; return; }
  if (sel) {
    const a = sel, same = topOf(b, ...a) === topOf(b, ...p), path = same && findPath(b.h, a, p);
    topEl(K(...a))?.classList.remove('sel'); sel = null;
    if (path) return match(a, p, path);
    if (same) { t.classList.remove('bad'); void t.offsetWidth; t.classList.add('bad'); SFX.bad(); return; }
  }
  sel = p; t.classList.add('sel'); SFX.tap();
});

function match(a, c, path) {
  const za = b.stk[a[0]][a[1]].length - 1, zc = b.stk[c[0]][c[1]].length - 1;
  drawPath(path, za, zc);
  const now = performance.now();
  combo = now - lastMatch < 3000 ? combo + 1 : 1; lastMatch = now;
  const pts = 10 * combo;
  score += pts * 2;
  for (const [r, cc] of [a, c]) {
    b.stk[r][cc].pop(); b.h[r][cc]--;
    const arr = els.get(K(r, cc)), e = arr.pop();
    burst(e); e.classList.add('gone'); setTimeout(() => e.remove(), 320);
    if (arr.length) { const n = arr[arr.length - 1]; n.classList.replace('under', 'top'); n.classList.add('reveal'); }
    else els.delete(K(r, cc));
  }
  floatText(topEl(K(...c)) || boardEl, '+' + pts * 2);
  clearMarks(); hud(); SFX.match(combo);
  if (combo > 1) toast(T('combo', combo));
  if (!tilesLeft(b)) return win();
  const moves = applyGravity(b);
  if (moves.length) {
    const moved = moves.map(([f, t]) => [t, els.get(f)]);
    for (const [f] of moves) els.delete(f);
    for (const [t, arr] of moved) { els.set(t, arr); arr.forEach((e, z) => { e.dataset.k = t; setPos(e, KR(t), KC(t), z); }); }
  }
  setTimeout(autoShuffle, moves.length ? 380 : 300);
}
// Re-checked when it fires and on every resume, so a manual shuffle or a pause in between can't break it.
function autoShuffle() {
  if (state !== 'play' || !tilesLeft(b) || findMove(b)) return;
  toast(T('noMoves')); doShuffle();
}
function doShuffle() { for (let i = 0; !reshuffle(b) && i < 3; i++); render(true); SFX.shuffle(); freezeUntil = performance.now() + 900; }

// ---------- ads ----------
const adStart = () => { adOn = true; ac?.suspend(); };
const adEnd = () => { adOn = false; if (!document.hidden) ac?.resume(); };
async function rewarded() {
  state = 'ad'; gp(false);
  const ok = await SDK.rewardedBreak(adStart).catch(() => false);
  adEnd();
  if (!ok) toast(T('noAd'));
  return ok;
}
async function breakThen(fn) {
  state = 'ad'; gp(false);
  await SDK.commercialBreak(adStart).catch(() => {});
  adEnd(); fn();
}
// Back to play; if the tab got hidden meanwhile, stay paused.
function resumePlay() {
  hideOv(); if (document.hidden) return pauseScreen();
  state = 'play'; screen = null; gp(true); lastAct = performance.now(); autoShuffle();
}

// ---------- items ----------
async function useItem(kind) {
  if (state !== 'play') return;
  if (!(kind === 'hint' ? hints : shuffles)) {
    const ok = await rewarded(); resumePlay();
    if (!ok) return;
    kind === 'hint' ? hints++ : shuffles++;
    if (state !== 'play') return hud(); // tab hidden during the ad: keep the reward for later
  }
  if (kind === 'hint') {
    const m = findMove(b); if (!m) return;
    hints--; clearMarks(); m.forEach(([r, c]) => topEl(K(r, c)).classList.add('hint'));
  } else { shuffles--; doShuffle(); }
  hud();
}

// ---------- stage flow ----------
function startStage(n) {
  stage = n; cfg = stageCfg(n);
  b = buildStage(cfg, portrait()); b.portrait = portrait(); hudTime.s = undefined;
  setTheme(cfg.theme);
  timeMax = time = b.time; hints = 3; shuffles = 2; combo = 0; score = 0; extraUsed = false;
  document.body.classList.add('ingame');
  render(true); hud(); hudTime();
  const info = pendingInfo();
  if (info) return infoScreen(info);
  if (cfg.boss) toast(T('boss')); else if (cfg.rest) toast(T('rest'));
  resumePlay();
}
function pendingInfo() {
  const th = 'theme' + cfg.theme;
  return !save.seen.how ? 'how' : cfg.theme && stage === cfg.theme * 100 + 1 && !save.seen[th] ? th
    : cfg.intro && !save.seen[cfg.intro] ? cfg.intro : null;
}
function win() {
  state = 'win'; gp(false); sel = null;
  const f = time / timeMax, stars = f > .5 ? 3 : f > .25 ? 2 : 1, bonus = Math.floor(time) * 5;
  score += bonus; hud();
  save.stars[stage] = Math.max(save.stars[stage] || 0, stars);
  if (stage === MAX_STAGE) save.done = true; else save.stage = Math.max(save.stage, stage + 1);
  persist();
  // state is already 'win' (no pause/timer); the panel waits for the last tiles to fly away
  setTimeout(() => state === 'win' && showWin(stars, bonus), 400);
}
function showWin(stars, bonus) {
  SFX.win(); confetti();
  showOv(() => `<h2>${T('clear')}</h2>
    <div class="stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${.25 + i * .22}s">${ICON.star}</span>`).join('')}</div>
    <p class="big">${T('score', score)}</p><p>${T('bonus', bonus)}</p>
    ${stage === MAX_STAGE ? `<p class="big">${T('allDone')}</p>` : `<button class="btn" data-act="next">${T('next')} ${ICON.next}</button>`}
    <button class="btn alt" data-act="stages">${T('stages')}</button>`);
  [0, 1, 2].slice(0, stars).forEach(i => setTimeout(() => SFX.star(i), 250 + i * 220));
}
function lose() {
  state = 'lose'; gp(false); sel = null; SFX.lose();
  showOv(() => `<h2>${T('timeup')}</h2><p>${T('left', tilesLeft(b))}</p>
    <button class="btn" data-act="restart">${T('retry')}</button>
    ${extraUsed ? '' : `<button class="btn rw" data-act="extra">${ICON.tv} ${T('watch30')}</button>`}
    <button class="btn ghost" data-act="stages">${T('stages')}</button>`);
}

// ---------- screens ----------
function showOv(fn) { $('#deco').innerHTML = fn.deco || ''; screen = fn; panel.className = 'panel' + (fn.wide ? ' wide' : ''); panel.innerHTML = fn(); ov.classList.remove('hide'); }
function hideOv() { ov.classList.add('hide'); }
const soundLabel = () => (save.muted ? ICON.mute : ICON.sound) + ' ' + T(save.muted ? 'soundOff' : 'soundOn');

const themeOf = n => Math.min(THEMES - 1, (n - 1) / 100 | 0);
function setTheme(t) { document.body.dataset.theme = t; }
// Leaving a stage for the menus: drop the board so only the menu shows.
function leaveGame() { state = 'menu'; gp(false); document.body.classList.remove('ingame'); boardEl.replaceChildren(); b = null; sel = null; }
const DECO = [[5, 9, -14], [84, 7, 12], [12, 72, 10], [80, 70, -10], [2, 41, 8], [91, 39, -8], [27, 87, -6], [64, 88, 14], [47, 3, 6]];
function menu() {
  leaveGame(); const th = themeOf(save.stage); setTheme(th);
  const fn = () => `<div class="logo"><span>Snack</span><span>Connect</span></div><p class="tag">${T('tagline')}</p>
    <button class="btn huge" data-act="play">${T('play')} · ${T('stage', save.stage)}</button>
    <button class="btn alt" data-act="stages">${T('stages')}</button>
    <div class="row"><button class="ib" data-act="settings" aria-label="${T('settings')}">${ICON.gear}</button>
    <button class="ib" data-act="sound" aria-label="Sound">${save.muted ? ICON.mute : ICON.sound}</button></div>`;
  fn.deco = DECO.map(([x, y, r], i) => `<img src="assets/tiles/${th * ICONS_PER_THEME + i}.webp" alt="" style="left:${x}%;top:${y}%;--r:${r}deg;animation-delay:${-i * .7}s">`).join('');
  showOv(fn);
}
function stagesScreen() {
  leaveGame();
  const fn = () => {
    const first = chapter * PER_CH;
    let cells = '';
    for (let n = first + 1; n <= first + PER_CH; n++) {
      const st = save.stars[n] || 0, locked = n > save.stage, c = stageCfg(n);
      cells += `<button class="lv${locked ? ' locked' : ''}${n === save.stage ? ' cur' : ''}${c.boss ? ' boss' : c.rest ? ' rest' : ''}" data-act="go" data-n="${n}" ${locked ? 'disabled' : ''}>
        ${locked ? ICON.lock : `<b>${n}</b>`}${c.boss ? `<em>${ICON.crown}</em>` : ''}
        <small>${[0, 1, 2].map(i => `<span class="${i < st ? 'on' : ''}">${ICON.star}</span>`).join('')}</small></button>`;
    }
    return `<div class="chap"><button class="ib" data-act="chap" data-d="-1" ${chapter ? '' : 'disabled'} aria-label="prev">${ICON.back}</button>
      <h2>${T('chapter', chapter + 1)} <small>${(LANGS[lang] || LANGS.en).themes[themeOf(first + 1)]} · ${first + 1}–${first + PER_CH}</small></h2>
      <button class="ib" data-act="chap" data-d="1" ${chapter < MAX_STAGE / PER_CH - 1 ? '' : 'disabled'} aria-label="next">${ICON.next}</button></div>
      <div class="grid">${cells}</div><button class="btn ghost" data-act="menu">${ICON.back} ${T('back')}</button>`;
  };
  fn.wide = true; showOv(fn);
}
function settingsScreen() {
  const from = screen;
  const fn = () => `<h2>${T('settings')}</h2><p class="lbl">${T('language')}</p>
    <div class="langs">${Object.keys(LANGS).map(k => `<button class="lang${k === lang ? ' on' : ''}" data-act="lang" data-l="${k}">${LANGS[k].name}</button>`).join('')}</div>
    <button class="btn alt" data-act="sound">${soundLabel()}</button>
    <button class="btn alt" data-act="music">${ICON.note} ${T(save.music ? 'musicOn' : 'musicOff')}</button>
    <button class="btn ghost" data-act="back">${ICON.back} ${T('back')}</button>`;
  fn.from = from; showOv(fn);
}
function pauseScreen() {
  state = 'pause'; gp(false);
  showOv(() => `<h2>${T('paused')}</h2><button class="btn" data-act="resume">${T('resume')}</button>
    <button class="btn alt" data-act="restart">${T('restart')}</button>
    <button class="btn alt" data-act="stages">${T('stages')}</button>
    <div class="row"><button class="ib" data-act="settings" aria-label="${T('settings')}">${ICON.gear}</button>
    <button class="ib" data-act="sound" aria-label="Sound">${save.muted ? ICON.mute : ICON.sound}</button>
    <button class="ib" data-act="how" aria-label="${T('howTitle')}">${ICON.help}</button></div>`);
}
function pause() { if (state === 'play') pauseScreen(); }
// Little boards made of real tiles for the info screens.
const mt = i => `<i class="mt"><img src="assets/tiles/${i}.webp" alt=""></i>`, ME = '<i class="mt e"></i>', MS = '<i class="mt s"></i>';
function demo(key) {
  const o = cfg.theme * ICONS_PER_THEME, t = n => mt(o + n), grid = (n, cells, cls = '') => `<div class="mini ${cls}" style="--n:${n}">${cells.join('')}</div>`;
  const pile = n => `<div class="pile">${[...Array(n)].map((_, z) => `<i class="mt${z < n - 1 ? ' u' : ''}" style="--z:${z};--n:${n}">${z === n - 1 ? `<img src="assets/tiles/${o}.webp" alt="">` : ''}</i>`).join('')}</div>`;
  if (key === 'how') return `${mt(0)}<span class="dl2"></span>${mt(0)}`;
  if (key.startsWith('theme')) return grid(5, [0, 1, 2, 3, 4].map(t), 'pop');
  return {
    shape: () => grid(5, [ME, ME, t(0), ME, ME, ME, t(1), t(2), t(3), ME, t(4), t(5), t(6), t(7), t(8), ME, t(2), t(1), t(0), ME]),
    split: () => grid(5, [t(0), t(1), ME, t(2), t(3), t(4), t(5), ME, t(6), t(7)]),
    stone: () => grid(4, [t(0), MS, t(1), t(2), t(3), t(4), MS, t(0)]),
    stack: () => pile(2), stack3: () => pile(3),
    gravity: () => `${grid(3, [t(0), t(1), t(2), t(3), ME, t(4), ME, ME, ME], 'grav')}<span class="garrow">${ICON.arrow}</span>`,
  }[key]();
}
function infoScreen(key) {
  state = 'info'; gp(false);
  const th = key.startsWith('theme'), names = (LANGS[lang] || LANGS.en).themes;
  const title = key === 'how' ? T('howTitle') : th ? names[cfg.theme] : T('f_' + key);
  const body = key === 'how' ? T('how') : th ? T('themeDesc') : T('f_' + key + '_d');
  showOv(() => `${key === 'how' ? '' : `<div class="new">${T(th ? 'newTheme' : 'newTitle')}</div>`}<h2>${title}</h2>
    <div class="demo-wrap">${demo(key)}</div>
    <p>${body}</p><button class="btn" data-act="ok" data-k="${key}">${T('ok')}</button>`);
}

const ACTS = {
  play: () => { hideOv(); breakThen(() => startStage(save.stage)); },
  stages: () => { chapter = Math.floor((Math.min(save.stage, MAX_STAGE) - 1) / PER_CH); setTheme(themeOf(chapter * PER_CH + 1)); stagesScreen(); },
  menu,
  go: e => { const n = +e.dataset.n; if (n <= save.stage) { hideOv(); breakThen(() => startStage(n)); } },
  chap: e => { chapter = Math.max(0, Math.min(MAX_STAGE / PER_CH - 1, chapter + +e.dataset.d)); setTheme(themeOf(chapter * PER_CH + 1)); stagesScreen(); },
  settings: settingsScreen,
  back: () => { const f = screen.from; f ? showOv(f) : menu(); },
  lang: e => { lang = e.dataset.l; save.lang = lang; persist(); document.documentElement.lang = lang; showOv(screen); hud(); },
  sound: () => { save.muted = !save.muted; persist(); Music.sync(); showOv(screen); },
  music: () => { save.music = !save.music; persist(); Music.sync(); showOv(screen); },
  pause, hint: () => useItem('hint'), shuffle: () => useItem('shuffle'),
  resume: resumePlay,
  restart: () => { hideOv(); breakThen(() => startStage(stage)); },
  next: () => { hideOv(); breakThen(() => startStage(Math.min(MAX_STAGE, stage + 1))); },
  how: () => infoScreen('how'),
  ok: e => { save.seen[e.dataset.k] = true; persist(); const nx = pendingInfo(); nx ? infoScreen(nx) : resumePlay(); },
  extra: async () => {
    const ok = await rewarded();
    if (!ok) return lose();
    extraUsed = true; time += 30; timeMax = Math.max(timeMax, time); hudTime(); resumePlay();
  },
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el && !el.disabled && state !== 'ad' && state !== 'boot') ACTS[el.dataset.act](el); });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pause(); ac?.suspend(); } else if (!adOn) ac?.resume();
});
addEventListener('keydown', e => { // PC shortcuts: Esc/P pause, H hint, S shuffle
  const k = e.key.toLowerCase();
  if (k === 'escape' || k === 'p') pause(); else if (k === 'h') useItem('hint'); else if (k === 's') useItem('shuffle');
});

// ---------- loop ----------
let last = performance.now();
(function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(1, (now - last) / 1000); last = now; // hidden tab pauses, so only cap freak gaps
  if (state !== 'play' || now < freezeUntil) return;
  if (stage <= 5 && now - lastAct > 9000) { // new players: point at a pair for free when they seem stuck
    lastAct = now; if (!boardEl.querySelector('.hint')) findMove(b)?.forEach(([r, c]) => topEl(K(r, c))?.classList.add('hint'));
  }
  time -= dt; if (time <= 0) { time = 0; hudTime(); return lose(); }
  hudTime();
})(last);

// ---------- boot: SDK, language, preload art ----------
SDK.init().catch(() => {}).then(async () => {
  lang = pickLang(save.lang, SDK); document.documentElement.lang = lang;
  const load = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src; });
  let done = 0;
  const srcs = [...Array(N_ICONS).keys()].map(i => `assets/tiles/${i}.webp`).concat([...Array(THEMES).keys()].map(t => `assets/bg${t}.webp`));
  await Promise.all(srcs.map(s => load(s).then(() => { $('#loadbar').style.transform = `scaleX(${++done / srcs.length})`; })));
  $('#loading').remove();
  SDK.gameLoadingFinished();
  state = 'menu'; menu();
});
