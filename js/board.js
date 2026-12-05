'use strict';
// Pure board logic (no DOM): paths, stage layouts, solvable generation, gravity.
// Grid is (R+2) x (C+2): a free ring around the playfield lets lines run outside the board.

const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const K = (r, c) => r * 100 + c;
const KR = k => k / 100 | 0, KC = k => k % 100;
const STONE = 99;

function mulberry32(a) {
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const shuffleArr = (a, rnd = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- paths: at most 2 turns through cells with height 0 ----------
// h[r][c] = tiles in that cell (STONE for stones). onCell(r,c,state) true = stop.
function rays(h, a, onCell) {
  const H = h.length, W = h[0].length, seen = new Set(), q = [];
  for (let d = 0; d < 4; d++) q.push({ r: a[0], c: a[1], d, t: 0, p: null });
  for (let i = 0; i < q.length; i++) {
    const s = q[i], [dr, dc] = DIRS[s.d];
    for (let r = s.r + dr, c = s.c + dc; r >= 0 && r < H && c >= 0 && c < W; r += dr, c += dc) {
      if (onCell(r, c, s)) return true;
      if (h[r][c]) break;
      if (s.t < 2) for (const nd of [(s.d + 1) % 4, (s.d + 3) % 4]) {
        const k = (r * W + c) * 4 + nd;
        if (!seen.has(k)) { seen.add(k); q.push({ r, c, d: nd, t: s.t + 1, p: s }); }
      }
    }
  }
  return false;
}
function findPath(h, a, b) {
  let path = null;
  rays(h, a, (r, c, s) => {
    if (r !== b[0] || c !== b[1]) return false;
    path = [[r, c]];
    for (let x = s; x; x = x.p) path.push([x.r, x.c]);
    return true;
  });
  return path;
}

// ---------- board object ----------
// b = { R, C, mask[][], stk[][] (arrays bottom->top), h[][], grav: null | [dr,dc] }
function newBoard(R, C) {
  const g = v => Array.from({ length: R + 2 }, () => Array.from({ length: C + 2 }, v));
  return { R, C, mask: g(() => false), stk: g(() => []), h: g(() => 0), grav: null };
}
const topOf = (b, r, c) => { const s = b.stk[r][c]; return s.length ? s[s.length - 1] : -1; };
function tileCells(b) { const a = []; for (let r = 1; r <= b.R; r++) for (let c = 1; c <= b.C; c++) if (b.stk[r][c].length) a.push([r, c]); return a; }
function tilesLeft(b) { let n = 0; for (const [r, c] of tileCells(b)) n += b.stk[r][c].length; return n; }

function findMove(b) {
  const by = {};
  for (const [r, c] of tileCells(b)) (by[topOf(b, r, c)] ??= []).push([r, c]);
  for (const t in by) { const l = by[t];
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++)
      if (findPath(b.h, l[i], l[j])) return [l[i], l[j]];
  }
  return null;
}

// Forward simulation: play the board "blind" (snack types not decided yet) by repeatedly removing
// two different top tiles that the real rule can link at that moment, then give each removed pair
// one snack type. That removal order (b.order) is a guaranteed solution, stacks and stones included.
// cap: Map(key -> tiles that cell gets). Stones (h = STONE) are never touched.
function fill(b, cap, types, rnd = Math.random) {
  for (let tries = 0; tries < 80; tries++) {
    for (const [k, n] of cap) b.h[KR(k)][KC(k)] = n;
    const live = new Set(cap.keys()), order = [];
    while (live.size) {
      let found = false;
      for (const ka of shuffleArr([...live], rnd)) {
        const near = [], far = [];
        rays(b.h, [KR(ka), KC(ka)], (r, c) => {
          const k = K(r, c);
          if (k !== ka && live.has(k)) (Math.abs(r - KR(ka)) + Math.abs(c - KC(ka)) === 1 ? near : far).push(k);
          return false;
        });
        // mostly non-adjacent partners, so the dealt board doesn't show obvious side-by-side pairs
        const pool = far.length && (rnd() < .85 || !near.length) ? far : near;
        if (!pool.length) continue;
        const kb = pool[rnd() * pool.length | 0];
        order.push([ka, kb]);
        for (const k of [ka, kb]) if (--b.h[KR(k)][KC(k)] === 0) live.delete(k);
        found = true; break;
      }
      if (!found) break;
    }
    if (live.size) continue;
    const ts = shuffleArr(types.slice(), rnd);
    for (const k of cap.keys()) b.stk[KR(k)][KC(k)] = [];
    order.forEach(([ka, kb], i) => { b.stk[KR(ka)][KC(ka)].unshift(ts[i]); b.stk[KR(kb)][KC(kb)].unshift(ts[i]); });
    for (const [k, n] of cap) b.h[KR(k)][KC(k)] = n;
    b.order = order;
    return true;
  }
  // ponytail: random fallback (never hit in tests); the game's free auto-shuffle covers a dead board.
  const flat = shuffleArr(types.flatMap(t => [t, t]), rnd);
  for (const [k, n] of cap) { const st = flat.splice(0, n); b.stk[KR(k)][KC(k)] = st; b.h[KR(k)][KC(k)] = st.length; }
  b.order = null;
  return false;
}

// Re-deal every remaining tile (hidden lower layers too) onto the same cells/heights, solvably.
// Leftover piles can't always be solved where they stand (e.g. the last pair in one cell), so if that
// fails the tiles are spread over every open cell of the board as evenly as possible and dealt again.
function reshuffle(b) {
  const cap = new Map(), cnt = {};
  for (const [r, c] of tileCells(b)) { cap.set(K(r, c), b.stk[r][c].length); for (const t of b.stk[r][c]) cnt[t] = (cnt[t] || 0) + 1; }
  const types = [];
  for (const t in cnt) for (let i = 0; i < cnt[t] / 2; i++) types.push(+t);
  if (fill(b, cap, types) || b.grav) return true; // gravity boards have no piles; moving tiles would fight gravity
  const open = [];
  for (let r = 1; r <= b.R; r++) for (let c = 1; c <= b.C; c++) if (b.mask[r][c] && b.h[r][c] !== STONE) { open.push(K(r, c)); b.stk[r][c] = []; b.h[r][c] = 0; }
  const spread = new Map();
  shuffleArr(open).forEach((k, i) => { const n = Math.floor((types.length * 2 + open.length - 1 - i) / open.length); if (n) spread.set(k, n); });
  return fill(b, spread, types);
}

// Gravity: in each line along b.grav, tiles slide to the far end of their run of open cells
// (holes and stones split runs). Returns [[fromKey, toKey], ...] for animation.
function applyGravity(b) {
  if (!b.grav) return [];
  const [dr, dc] = b.grav, moves = [];
  const vertical = dr !== 0, lines = vertical ? b.C : b.R, len = vertical ? b.R : b.C;
  for (let L = 1; L <= lines; L++) {
    const cell = i => vertical ? [dr > 0 ? len + 1 - i : i, L] : [L, dc > 0 ? len + 1 - i : i]; // i=1 is the gravity end
    let run = [];
    const flush = () => {
      const tiles = run.filter(([r, c]) => b.stk[r][c].length).map(([r, c]) => [r, c, b.stk[r][c]]);
      for (const [r, c] of run) { b.stk[r][c] = []; b.h[r][c] = 0; }
      tiles.forEach(([fr, fc, s], i) => {
        const [r, c] = run[i];
        b.stk[r][c] = s; b.h[r][c] = s.length;
        if (fr !== r || fc !== c) moves.push([K(fr, fc), K(r, c)]);
      });
      run = [];
    };
    for (let i = 1; i <= len; i++) {
      const [r, c] = cell(i);
      if (b.mask[r][c] && b.h[r][c] !== STONE) run.push([r, c]); else flush();
    }
    flush();
  }
  return moves;
}

// Same board turned on its side (phone rotated mid-stage). Links are symmetric, so it plays the same.
function transpose(b) {
  const t = newBoard(b.C, b.R);
  for (let r = 0; r < b.R + 2; r++) for (let c = 0; c < b.C + 2; c++) { t.mask[c][r] = b.mask[r][c]; t.stk[c][r] = b.stk[r][c]; t.h[c][r] = b.h[r][c]; }
  t.grav = b.grav && [b.grav[1], b.grav[0]]; t.time = b.time; t.order = null;
  return t;
}

// ---------- 500 stages ----------
const FEATURES = [ // first stage, key
  [6, 'shape'], [11, 'split'], [21, 'stone'], [36, 'stack'], [61, 'gravity'], [101, 'stack3'],
];
const SHAPES = {
  diamond: (r, c, R, C) => Math.abs(r - (R - 1) / 2) / (R / 2) + Math.abs(c - (C - 1) / 2) / (C / 2) <= 1.08,
  ellipse: (r, c, R, C) => ((r - (R - 1) / 2) / (R / 2)) ** 2 + ((c - (C - 1) / 2) / (C / 2)) ** 2 <= 1.15,
  frame: (r, c, R, C) => r < 2 || r >= R - 2 || c < 2 || c >= C - 2,
  plus: (r, c, R, C) => Math.abs(r - (R - 1) / 2) < R / 4 + .6 || Math.abs(c - (C - 1) / 2) < C / 4 + .6,
  holes: (r, c) => !(r % 3 === 1 && c % 3 === 1),
  pyramid: (r, c, R, C) => Math.abs(c - (C - 1) / 2) <= (r + 1) * C / (2 * R) + .2,
  hourglass: (r, c, R, C) => Math.abs(c - (C - 1) / 2) + .6 >= Math.abs(r - (R - 1) / 2) * C / R,
  heart: (r, c, R, C) => { const x = (c - (C - 1) / 2) / (C / 2) * 1.25, y = -((r - (R - 1) / 2) / (R / 2)) * 1.25 + .25; return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= .05; },
  zigzag: (r, c, R, C) => ((c + (r % 4 < 2 ? 0 : 2)) % 4) < 3,
  islands: (r, c) => ((r >> 1) + (c >> 1)) % 2 === 0 || (r % 2 === 0 && c % 2 === 0),
};
const SPLITS = {
  halves: (r, c, R, C) => c !== Math.floor(C / 2),
  quads: (r, c, R, C) => c !== Math.floor(C / 2) && r !== Math.floor(R / 2),
  bands: (r) => r % 3 !== 2,
  pillars: (r, c) => c % 4 !== 3,
};
const THEMES = 5, ICONS_PER_THEME = 18;
const SIZES = [[4, 6], [4, 8], [6, 8], [6, 10], [8, 10], [8, 12]];

// Deterministic per stage number: same stage = same layout recipe (tile deal is fresh each try).
function stageCfg(n) {
  const rnd = mulberry32(n * 7919 + 17);
  const pick = a => a[rnd() * a.length | 0];
  const has = f => FEATURES.some(([s, k]) => k === f && n >= s);
  const intro = (FEATURES.find(([s]) => s === n) || [])[1] || null;
  const boss = n % 25 === 0, rest = !boss && n % 10 === 0;
  const maxIdx = Math.min(5, n < 3 ? 0 : n < 5 ? 1 : n < 10 ? 2 : n < 20 ? 3 : n < 30 ? 4 : 5);
  let si = boss ? maxIdx : Math.max(0, maxIdx - (rnd() * 3 | 0));
  if (rest) si = Math.max(0, maxIdx - 2);
  const cfg = { n, R: SIZES[si][0], C: SIZES[si][1], shape: null, split: null, stones: 0, stack: 0, grav: null, boss, rest, intro };
  // A new feature appears alone on its intro stage, is practised for the next 4, then mixes in.
  // Practice wins over a rest stage (it keeps the smaller rest board), so 10 and 40 still practise.
  const recent = FEATURES.filter(([s]) => n >= s && n < s + 5).map(f => f[1]);
  if (!rest || recent.length) {
    const want = f => intro ? intro === f : recent.length ? recent.includes(f) : has(f) && rnd() < (boss ? .7 : .35);
    if (want('shape') && has('shape')) cfg.shape = pick(Object.keys(SHAPES));
    if (want('split') && has('split')) cfg.split = pick(Object.keys(SPLITS));
    if (want('stone') && has('stone')) cfg.stones = .05 + rnd() * .05;
    if (want('gravity') && has('gravity')) cfg.grav = pick(DIRS);
    if (!cfg.grav && (want('stack') || want('stack3')) && has('stack')) cfg.stack = has('stack3') && (recent.includes('stack3') || rnd() < .4) ? 3 : 2;
    if (cfg.shape && cfg.split && rnd() < .5) cfg.split = null; // keep boards readable
  }
  // difficulty: more kinds of snacks and less time per pair as stages go on (gentler on rest stages)
  const prog = Math.min(1, (n - 1) / 400);
  // 5 art themes x 100 stages, 18 icons each: icons 0-8 (sheet A) all have different colours,
  // 9-17 (sheet B) reuse those colours with other silhouettes, so B only shows up past 9 kinds.
  cfg.theme = Math.min(THEMES - 1, (n - 1) / 100 | 0);
  cfg.kinds = Math.min(ICONS_PER_THEME, Math.round(6 + 12 * Math.min(1, (n - 1) / 300) * (rest ? .5 : 1)));
  cfg.secPerPair = (rest ? 9 : 8.5 - prog * 4.2) + (cfg.stack ? 1.2 : 0) + (cfg.grav ? .8 : 0) + (cfg.stones ? .5 : 0) + (boss ? .6 : 0);
  return cfg;
}

// Build a fresh, solvable board for a stage. portrait = swap rows/cols.
function buildStage(cfg, portrait) {
  const rnd = mulberry32(cfg.n * 104729 + 3);           // layout: fixed per stage
  const [R, C] = portrait ? [cfg.C, cfg.R] : [cfg.R, cfg.C];
  const b = newBoard(R, C);
  const L = (r, c) => portrait ? [c, r] : [r, c];       // shape functions are written for landscape
  const inShape = (r, c) => {
    const [lr, lc] = L(r, c);
    return (!cfg.shape || SHAPES[cfg.shape](lr, lc, cfg.R, cfg.C)) && (!cfg.split || SPLITS[cfg.split](lr, lc, cfg.R, cfg.C));
  };
  let cells = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (inShape(r, c)) cells.push([r + 1, c + 1]);
  if (cells.length < R * C * .45) { cells = []; for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) cells.push([r, c]); }
  for (const [r, c] of cells) b.mask[r][c] = true;
  // stones
  const stoneN = Math.round(cells.length * cfg.stones);
  for (const [r, c] of shuffleArr(cells.slice(), rnd).slice(0, stoneN)) b.h[r][c] = STONE;
  const open = cells.filter(([r, c]) => b.h[r][c] !== STONE);
  // stack heights: deeper toward the centre
  const cap = new Map(), cy = (R + 1) / 2, cx = (C + 1) / 2;
  for (const [r, c] of open) {
    const d = Math.max(Math.abs(r - cy) / (R / 2), Math.abs(c - cx) / (C / 2));
    cap.set(K(r, c), cfg.stack >= 3 && d < .4 ? 3 : cfg.stack >= 2 && d < .7 ? 2 : 1);
  }
  let total = [...cap.values()].reduce((a, v) => a + v, 0);
  if (total % 2) { // make it even: drop one height from the outermost open cell
    const k = [...cap.keys()].sort((x, y) => (Math.abs(KR(y) - cy) + Math.abs(KC(y) - cx)) - (Math.abs(KR(x) - cy) + Math.abs(KC(x) - cx)))[0];
    cap.get(k) > 1 ? cap.set(k, cap.get(k) - 1) : (cap.delete(k), b.mask[KR(k)][KC(k)] = false);
    total--;
  }
  const pairs = total / 2, kinds = Math.max(2, Math.min(cfg.kinds, pairs));
  const base = cfg.theme * ICONS_PER_THEME, half = ICONS_PER_THEME / 2, ids = [...Array(half).keys()];
  const icons = shuffleArr(ids.slice()).map(i => base + i).concat(shuffleArr(ids.slice()).map(i => base + half + i)).slice(0, kinds);
  fill(b, cap, Array.from({ length: pairs }, (_, i) => icons[i % kinds]));
  if (cfg.grav) b.grav = portrait ? [cfg.grav[1], cfg.grav[0]] : cfg.grav;
  b.time = Math.round(pairs * cfg.secPerPair);
  return b;
}

if (typeof module !== 'undefined') module.exports = { transpose, rays, findPath, findMove, fill, reshuffle, applyGravity, stageCfg, buildStage, newBoard, tileCells, tilesLeft, topOf, K, KR, KC, STONE, SHAPES, SPLITS, THEMES, ICONS_PER_THEME };
