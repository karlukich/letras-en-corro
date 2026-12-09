// Motor de Letras en Corro: diccionario, reglas, bot y generador de crucigramas, sin DOM (se prueba con node test.js).
// Nivel: { letters: [letra por hueco del corro], words: [{ w, r, c, d (0 →, 1 ↓), cells: [índices] }], cells: [{ r, c, ch }],
//          W, H, given: [celdas ya abiertas], hidden (hueco tapado o -1), hiddenAfter, solution: [orden de palabras del bot] }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// ---- diccionario (palabras.js se carga aparte; se lee la primera vez que hace falta)
const ABC = 'abcdefghijklmnñopqrstuvwxyz';
const countOf = w => { const c = new Uint8Array(27); for (const ch of w) c[ABC.indexOf(ch)]++; return c };
const maskOf = w => { let m = 0; for (const ch of w) m |= 1 << ABC.indexOf(ch); return m };
let DIC = null, EXTRA_SET = null;
function dic() {
  if (DIC) return DIC;
  const list = (typeof PALABRAS !== 'undefined' ? PALABRAS : require('./palabras.js').PALABRAS).split(' ');
  return DIC = { list, set: new Set(list), cnt: list.map(countOf), mask: list.map(maskOf), bases: {} };
}
// la lista grande va comprimida (cifra = letras compartidas con la anterior); solo se descomprime al probar una palabra extra
function extraSet() {
  if (EXTRA_SET) return EXTRA_SET;
  const src = typeof EXTRA !== 'undefined' ? EXTRA : require('./palabras.js').EXTRA, s = new Set(); let prev = '';
  for (const m of src.matchAll(/(\d)([^\d]+)/g)) { prev = prev.slice(0, +m[1]) + m[2]; s.add(prev) }
  return EXTRA_SET = s;
}
// diminutivos (gatito, casita, ojitos): el diccionario grande casi no los trae; valen si existe la palabra de la que salen
const dimin = w => { const m = /^(.{2,})it[oa]s?$/.exec(w); return !!m && ['o', 'a', 'e'].some(v => extraSet().has(m[1] + v)) };
const isWord = w => dic().set.has(w) || extraSet().has(w) || dimin(w);
const repeated = w => new Set(w).size < w.length;

// bases de L letras: 'd' todas distintas, 'r' con alguna letra repetida
function bases(L, kind) {
  const D = dic(), k = L + kind;
  return D.bases[k] || (D.bases[k] = D.list.map((w, i) => i).filter(i => D.list[i].length === L && (kind === 'r') === repeated(D.list[i])));
}
// palabras comunes que se pueden formar con las letras de la base
function subwords(bi, minLen) {
  const D = dic(), bc = D.cnt[bi], bm = D.mask[bi], L = D.list[bi].length, out = [];
  for (let i = 0; i < D.list.length; i++) {
    const w = D.list[i]; if (w.length < minLen || w.length > L || (D.mask[i] & ~bm)) continue;
    const c = D.cnt[i]; let ok = true; for (let k = 0; k < 27 && ok; k++) ok = c[k] <= bc[k];
    if (ok) out.push(w);
  }
  return out;
}

// ---- crucigrama: coloca palabras cruzándose (sin tocarse de lado) dentro de maxW × maxH
const K = (r, c) => (r + 64) * 256 + c + 64;
function crossword(words, first, n, maxW, maxH, r) {
  let best = null;
  for (let a = 0; a < 14; a++) {
    const key = new Map(words.map(w => [w, w.length + r() * 2.5]));
    const order = words.filter(w => w !== first).sort((x, y) => key.get(y) - key.get(x));
    const G = new Map(), Dir = new Map(), placed = []; let b = null, cross = 0;
    const fits = (w, r0, c0, d) => {
      const dr = d, dc = 1 - d, L = w.length;
      if (G.has(K(r0 - dr, c0 - dc)) || G.has(K(r0 + dr * L, c0 + dc * L))) return -1;
      let x = 0;
      for (let i = 0; i < L; i++) { const rr = r0 + dr * i, cc = c0 + dc * i, k = K(rr, cc), ch = G.get(k);
        if (ch !== undefined) { if (ch !== w[i] || Dir.get(k) & (1 << d)) return -1; x++ }
        else if (G.has(K(rr + dc, cc + dr)) || G.has(K(rr - dc, cc - dr))) return -1 }
      const h = Math.max(b.r1, r0 + dr * (L - 1)) - Math.min(b.r0, r0) + 1, wd = Math.max(b.c1, c0 + dc * (L - 1)) - Math.min(b.c0, c0) + 1;
      return h > maxH || wd > maxW ? -1 : x || -1;
    };
    const put = (w, r0, c0, d) => {
      for (let i = 0; i < w.length; i++) { const k = K(r0 + d * i, c0 + (1 - d) * i); G.set(k, w[i]); Dir.set(k, (Dir.get(k) || 0) | (1 << d)) }
      const r1 = r0 + d * (w.length - 1), c1 = c0 + (1 - d) * (w.length - 1);
      b = b ? { r0: Math.min(b.r0, r0), r1: Math.max(b.r1, r1), c0: Math.min(b.c0, c0), c1: Math.max(b.c1, c1) } : { r0, r1, c0, c1 };
      placed.push({ w, r: r0, c: c0, d });
    };
    const f = first && first.length <= maxW ? first : order.shift();
    put(f, 0, 0, f.length <= maxW ? 0 : 1);
    for (const w of order) {
      if (placed.length >= n) break;
      let opt = null;
      for (const p of placed) for (let j = 0; j < p.w.length; j++) { const pr = p.r + p.d * j, pc = p.c + (1 - p.d) * j, d = 1 - p.d;
        for (let i = 0; i < w.length; i++) { if (w[i] !== p.w[j]) continue;
          const r0 = pr - d * i, c0 = pc - (1 - d) * i, x = fits(w, r0, c0, d);
          if (x > 0) { const s = x * 4 + r(); if (!opt || s > opt.s) opt = { s, r0, c0, d, x } } } }
      if (opt) { put(w, opt.r0, opt.c0, opt.d); cross += opt.x }
    }
    const area = (b.r1 - b.r0 + 1) * (b.c1 - b.c0 + 1), score = placed.length * 1000 + cross * 10 - area;
    if (!best || score > best.score) best = { score, placed, b };
    if (placed.length >= n && a >= 3) break;
  }
  return best;
}

// ---- reglas (las usan la interfaz y el bot por igual)
function newState(lv) {
  const st = { lv, open: new Set(lv.given), found: [], extras: [], hiddenOn: lv.hidden >= 0, lives: lv.spec.lives, hints: lv.spec.hints, hintsUsed: 0, bad: 0 };
  settle(st); return st;
}
const slotOk = (st, j) => !(st.hiddenOn && j === st.lv.hidden);
// tras abrir casillas: las palabras con todas sus casillas abiertas quedan encontradas; la letra tapada se destapa
function settle(st) {
  const auto = [];
  st.lv.words.forEach((o, i) => { if (!st.found.includes(i) && o.cells.every(k => st.open.has(k))) { st.found.push(i); auto.push(i) } });
  if (st.hiddenOn && st.found.length >= st.lv.hiddenAfter) { st.hiddenOn = false; st.unhid = true }
  return auto;
}
const won = st => st.found.length === st.lv.words.length;
// path = huecos del corro en el orden en que pasa el dedo. Devuelve { kind: short|found|again|extra|extraAgain|bad, … }
const EXTRA_GIFT = 4; // cada 4 palabras extra, una pista más
function submit(st, path) {
  if (path.length < 3 || new Set(path).size !== path.length || path.some(j => j < 0 || j >= st.lv.letters.length || !slotOk(st, j))) return { kind: 'short' };
  const w = path.map(j => st.lv.letters[j]).join(''), i = st.lv.words.findIndex(o => o.w === w);
  if (i >= 0) {
    if (st.found.includes(i)) return { kind: 'again', w, i };
    st.unhid = false; st.found.push(i); st.lv.words[i].cells.forEach(k => st.open.add(k));
    const auto = settle(st); return { kind: 'found', w, i, auto, unhid: st.unhid };
  }
  if (st.extras.includes(w)) return { kind: 'extraAgain', w };
  if (isWord(w)) { st.extras.push(w); const gift = st.extras.length % EXTRA_GIFT === 0; if (gift) st.hints++; return { kind: 'extra', w, gift } }
  st.bad++; if (st.lives) st.lives--;
  return { kind: 'bad', w, dead: !!st.lv.spec.lives && st.lives <= 0 };
}
// Pista: abre la primera casilla vacía de la primera palabra sin encontrar
function hint(st) {
  if (st.hints <= 0 || won(st)) return null;
  const i = st.lv.words.findIndex((o, k) => !st.found.includes(k)), cell = st.lv.words[i].cells.find(k => !st.open.has(k));
  st.hints--; st.hintsUsed++; st.unhid = false; st.open.add(cell);
  const auto = settle(st); return { cell, auto, unhid: st.unhid };
}
// huecos del corro para trazar w ahora mismo (o null si no se puede)
function pathFor(st, w) {
  const used = new Set(), path = [];
  for (const ch of w) { const j = st.lv.letters.findIndex((l, k) => l === ch && !used.has(k) && slotOk(st, k)); if (j < 0) return null; used.add(j); path.push(j) }
  return path;
}
// bot: va trazando palabras del crucigrama que se puedan formar con lo que hay a la vista
function solve(lv) {
  const st = newState(lv), order = [];
  while (!won(st)) {
    const i = lv.words.findIndex((o, k) => !st.found.includes(k) && pathFor(st, o.w)); if (i < 0) return null;
    if (submit(st, pathFor(st, lv.words[i].w)).kind !== 'found') return null; order.push(i);
  }
  return order;
}

// ---- generador
function finish(g, base, p, r) {
  const { placed, b } = g, cells = [], at = new Map();
  const words = placed.map(o => { const w = { w: o.w, r: o.r - b.r0, c: o.c - b.c0, d: o.d, cells: [] };
    for (let i = 0; i < o.w.length; i++) { const rr = w.r + o.d * i, cc = w.c + (1 - o.d) * i, k = rr * 100 + cc;
      if (!at.has(k)) { at.set(k, cells.length); cells.push({ r: rr, c: cc, ch: o.w[i] }) } w.cells.push(at.get(k)) }
    return w });
  const letters = base.split(''); for (let i = letters.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [letters[i], letters[j]] = [letters[j], letters[i]] }
  const lv = { letters, words, cells, W: b.c1 - b.c0 + 1, H: b.r1 - b.r0 + 1, given: [], hidden: -1, hiddenAfter: 0, spec: p };
  if (p.hidden) { // letra tapada: hace falta para alguna palabra y sin ella se pueden formar al menos hiddenAfter
    const st = { lv, hiddenOn: true }, ok = letters.map((_, j) => j).filter(j => { lv.hidden = j;
      const can = words.filter(o => pathFor(st, o.w)).length; return can >= p.hidden && can < words.length });
    if (!ok.length) return null;
    lv.hidden = ok[Math.floor(r() * ok.length)]; lv.hiddenAfter = p.hidden;
  }
  if (p.given) { // casillas con pista: nunca dejan una palabra entera a la vista
    const open = new Set(), idx = cells.map((_, i) => i).sort(() => r() - .5);
    for (const k of idx) { if (open.size >= p.given) break; open.add(k);
      if (words.some(o => o.cells.every(c => open.has(c)))) open.delete(k) }
    lv.given = [...open];
  }
  lv.solution = solve(lv); return lv.solution ? lv : null;
}
function generate(p, seed) {
  const r = rng(seed), pool = bases(p.letters, p.double ? 'r' : 'd'); let best = null;
  for (let t = 0, tries = 0; t < 400 && tries < 12; t++) {
    const bi = pool[Math.floor(r() * pool.length)], base = dic().list[bi], subs = subwords(bi, p.minLen);
    if (subs.length < Math.min(p.words, 3 + (p.letters > 4))) continue;
    tries++;
    const g = crossword(subs, base, p.words, p.maxW, p.maxH, r), lv = g && finish(g, base, p, r);
    if (lv && (!best || lv.words.length > best.words.length)) best = lv;
    if (best && best.words.length >= p.words) break;
  }
  return best;
}

// ---- curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija ayudas y márgenes
const WORLD_LEN = 30;
const MECH_AT = { five: 1, given: 2, double: 3, long: 4, clock: 5, hidden: 6, big: 7, lives: 8, eight: 9 };
const MODE_TUNE = { facil: { off: 0, hints: 4, given: 3, sec: 7, lives: 5 }, medio: { off: 20, hints: 2, given: 2, sec: 5, lives: 4 }, dificil: { off: 45, hints: 1, given: 1, sec: 4, lives: 3, more: 1 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.min(10, Math.floor((l - 1) / WORLD_LEN)), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1 && w < 10;
  const d = l + M.off, has = m => w >= MECH_AT[m], endless = w >= 10;
  let letters = endless ? 6 + l % 3 : has('eight') ? 8 : has('big') ? 7 : has('long') ? 6 : has('five') ? 5 : 4;
  if (boss && letters < 8) letters++;
  const big = has('big'), cap = { 4: 4, 5: 6, 6: 8, 7: 10, 8: 12 }[letters];
  const words = Math.min(cap, { 4: 3, 5: 4, 6: 5, 7: 6, 8: 7 }[letters] + Math.floor(Math.min(d, 330) / 75) + (boss ? 1 : 0) + (big ? 1 : 0) + (M.more || 0));
  return { letters, words, minLen: has('long') ? 4 : 3, maxW: letters >= 7 || big ? 10 : 8, maxH: big ? 8 : 7,
    double: has('double') && (w === MECH_AT.double || boss || l % 2 === 0), given: has('given') ? M.given + Math.floor(words / 4) : 0,
    hidden: has('hidden') && (w === MECH_AT.hidden || boss || l % 2 === 1) ? 2 : 0, clock: has('clock') && (boss || (endless && l % 5 === 0)),
    lives: has('lives') ? M.lives : 0, hints: M.hints + (boss ? 1 : 0), sec: M.sec, world: w, boss };
}
function makeLevel(l, mode, seed) {
  const p = levelSpec(l, mode); let lv = generate(p, seed);
  for (let k = 1; !lv; k++) lv = generate({ ...p, words: Math.max(3, p.words - k), hidden: 0 }, seed + k); // red de seguridad: casi nunca hace falta
  lv.seconds = p.clock ? Math.ceil(lv.cells.length * p.sec) + 20 : 0;
  return lv;
}
if (typeof module !== 'undefined') module.exports = { rng, dic, extraSet, isWord, subwords, bases, crossword, newState, slotOk, submit, hint, pathFor, solve, won, generate, levelSpec, makeLevel, WORLD_LEN, MECH_AT, MODE_TUNE, EXTRA_GIFT };
