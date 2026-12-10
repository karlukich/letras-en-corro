// node test.js: diccionario, crucigramas válidos, cada nivel muestreado se gana con submit() (la misma función que la interfaz)
// y cada regla de mundo cambia algo de verdad en el nivel generado.
const E = require('./engine.js'), { PALABRAS, EXTRA } = require('./palabras.js'), { WORLD_DATA } = require('./worlds.js');
let fails = 0, worst = 0, worstAt = ''; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };

// diccionario
const main = PALABRAS.split(' '), X = E.extraSet();
chk(main.length >= 6000, 'al menos 6.000 palabras comunes: ' + main.length);
chk(main.every(w => /^[a-zñ]{3,8}$/.test(w)), 'minúsculas sin tildes, de 3 a 8 letras');
chk(new Set(main).size === main.length, 'sin repetidas');
chk(main.every(w => X.has(w)) && X.size > 100000, 'la lista grande contiene todas las comunes: ' + X.size);
chk(['casa', 'perro', 'niño', 'camion', 'arbol', 'cantar', 'bonita', 'gordo', 'heroina', 'gatito', 'casitas', 'dijo', 'volvio'].every(w => E.isWord(w)) && !['xyzt', 'casá', 'qqq'].some(w => E.isWord(w)), 'isWord');
chk(!['puta', 'mierda', 'joder', 'gilipollas'].some(w => X.has(w)), 'sin palabras malsonantes');

// cada tramo de 2+ casillas seguidas (en fila o columna) es exactamente una palabra colocada; los cruces coinciden
function gridOk(lv) {
  const g = new Map(); for (const o of lv.words) for (let i = 0; i < o.w.length; i++) { const k = (o.r + o.d * i) + ',' + (o.c + (1 - o.d) * i);
    if (g.has(k) && g.get(k) !== o.w[i]) return 'cruce no coincide'; g.set(k, o.w[i]) }
  if (g.size !== lv.cells.length) return 'celdas';
  const runs = [];
  for (const d of [0, 1]) for (let a = -1; a <= (d ? lv.W : lv.H); a++) { let cur = '', start = null;
    for (let b = -1; b <= (d ? lv.H : lv.W) + 1; b++) { const k = d ? b + ',' + a : a + ',' + b, ch = g.get(k);
      if (ch) { if (!cur) start = b; cur += ch } else { if (cur.length >= 2) runs.push([d, a, start, cur]); cur = '' } } }
  const placed = lv.words.map(o => [o.d, o.d ? o.c : o.r, o.d ? o.r : o.c, o.w].join());
  if (runs.length !== placed.length || !runs.every(r => placed.includes(r.join()))) return 'tramo que no es palabra';
  for (const o of lv.words) if (o.r < 0 || o.c < 0 || o.r + o.d * (o.w.length - 1) >= lv.H || o.c + (1 - o.d) * (o.w.length - 1) >= lv.W) return 'fuera';
  return '';
}
const levels = [...Array.from({ length: 50 }, (_, i) => 1 + i * 6), 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 301, 302, 333, 450, 999];
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of levels) {
    const t = Date.now(), lv = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t, p = lv.spec, at = `${mode} ${l}`;
    if (ms > worst) { worst = ms; worstAt = at }
    const g = gridOk(lv); chk(!g, `crucigrama ${at}: ${g}`);
    chk(lv.W <= p.maxW && lv.H <= p.maxH, 'tamaño ' + at);
    chk(lv.words.length >= Math.min(p.words, 3) && lv.words.length >= p.words - 1, `palabras ${at}: ${lv.words.length}/${p.words}`);
    chk(lv.letters.length === p.letters, 'letras ' + at);
    chk(lv.words.every(o => main.includes(o.w) && o.w.length >= p.minLen), 'palabras comunes y largas ' + at);
    chk(new Set(lv.words.map(o => o.w)).size === lv.words.length, 'sin repetir ' + at);
    // el bot juega con submit() desde el estado inicial
    const st = E.newState(lv);
    for (const i of lv.solution) { const path = E.pathFor(st, lv.words[i].w); chk(path && E.submit(st, path).kind === 'found' || st.found.includes(i), `bot ${at}`) }
    chk(E.won(st), 'ganado ' + at);
    if (p.double) chk(new Set(lv.letters).size < lv.letters.length, 'letra doble ' + at);
    if (!p.double) chk(new Set(lv.letters).size === lv.letters.length, 'sin dobles ' + at);
    if (p.hidden) { const s = E.newState(lv), w = lv.words.find(o => !E.pathFor(s, o.w));
      chk(lv.hidden >= 0 && w, 'letra tapada necesaria ' + at);
      chk(E.submit(s, [lv.hidden, ...lv.letters.map((_, k) => k).filter(k => k !== lv.hidden).slice(0, 2)]).kind === 'short', 'la tapada no se usa ' + at) }
    if (p.given) chk(lv.given.length > 0 && !lv.words.some(o => o.cells.every(k => lv.given.includes(k))), 'casillas con pista ' + at);
    chk(!!lv.seconds === !!p.clock, 'reloj ' + at);
  }
// las reglas de cada mundo existen de verdad
const sp = (l, m = 'facil') => E.levelSpec(l, m);
chk(sp(1).letters === 4 && sp(31).letters === 5 && sp(121).letters === 6 && sp(211).letters === 7 && sp(271).letters === 8, 'letras por mundo');
chk(!sp(31).given && sp(61).given > 0, 'mundo 3: casillas con pista');
chk(!sp(62).double && sp(91).double && sp(92).double, 'mundo 4: letras dobles');
chk(sp(91).minLen === 3 && sp(121).minLen === 4, 'mundo 5: palabras de 4+');
chk(!sp(150).clock && sp(180).clock && !sp(179).clock && sp(210).clock, 'mundo 6: reloj en el jefe');
chk(!sp(151).hidden && sp(181).hidden && sp(182).hidden, 'mundo 7: letra tapada');
chk(sp(211).maxH > sp(181).maxH && sp(211).words > sp(181).words, 'mundo 8: crucigramas grandes');
chk(!sp(211).lives && sp(241).lives === 5 && sp(241, 'dificil').lives === 3, 'mundo 9: intentos contados');
chk(sp(5).words < sp(5, 'dificil').words && sp(5).hints > sp(5, 'medio').hints && sp(5, 'medio').hints > sp(5, 'dificil').hints && sp(50).words < sp(50, 'dificil').words && sp(61).given > sp(61, 'dificil').given && sp(241).lives > sp(241, 'dificil').lives, 'los modos cambian la dificultad');
chk(sp(30).letters > sp(29).letters, 'el jefe es mayor');
chk(WORLD_DATA.length === 11 && WORLD_DATA.slice(0, 10).every(w => w.news && w.intro && w.mid && w.outro), 'historia de 10 mundos');
// reglas de juego
{ const lv = E.makeLevel(241, 'facil', 5), st = E.newState(lv), ok = lv.letters.map((_, k) => k).filter(k => E.slotOk(st, k));
  let bad = null; for (const a of ok) for (const b of ok) for (const c of ok) if (!bad && new Set([a, b, c]).size === 3 && !E.isWord([a, b, c].map(k => lv.letters[k]).join(''))) bad = [a, b, c];
  chk(E.submit(st, bad).kind === 'bad' && st.lives === 4, 'palabra inventada cuesta un corazón');
  const o = lv.words[lv.solution[0]]; chk(E.submit(st, E.pathFor(st, o.w)).kind === 'found', 'encontrar'); chk(E.submit(st, E.pathFor(st, o.w)).kind === 'again', 'repetida');
  const h0 = st.hints, r = E.hint(st); chk(r && st.hints === h0 - 1 && st.open.has(r.cell), 'pista abre una casilla');
  while (E.hint(st)); chk(st.hints === 0, 'pistas se agotan');
  const st2 = E.newState(lv); for (let k = 0; k < 5; k++) E.submit(st2, bad); chk(st2.lives === 0 && E.submit(E.newState(lv), bad).dead === false, 'sin vidas') }
{ // extras: palabra real que no está en el crucigrama; cada EXTRA_GIFT, una pista
  let lv, ex = null; for (let s = 1; s < 50 && !ex; s++) { lv = E.makeLevel(50, 'facil', s); const st = E.newState(lv);
    const subs = E.subwords(E.dic().list.indexOf([...lv.words].sort((a, b) => b.w.length - a.w.length)[0].w), 3).filter(w => !lv.words.some(o => o.w === w) && E.pathFor(st, w));
    if (subs.length >= E.EXTRA_GIFT) ex = subs }
  const st = E.newState(lv), h0 = st.hints; ex.slice(0, E.EXTRA_GIFT).forEach(w => chk(E.submit(st, E.pathFor(st, w)).kind === 'extra', 'extra ' + w));
  chk(st.hints === h0 + 1, 'extras dan una pista'); chk(E.submit(st, E.pathFor(st, ex[0])).kind === 'extraAgain', 'extra repetida') }
{ const a = E.makeLevel(140, 'medio', 20261209, true), b = E.makeLevel(140, 'medio', 20261209, true), c = E.makeLevel(140, 'medio', 20261210, true);
  chk(JSON.stringify(a.words) === JSON.stringify(b.words), 'mismo día, mismo reto'); chk(a.letters.sort().join() !== c.letters.sort().join(), 'otro día, otro reto') }
// variedad (la queja «repite muchas veces las opciones»): en los niveles 1-600 de cada modo (historia y sin fin) ningún juego de letras se repite
// en 150 niveles y el reto diario no coincide con ninguno; en la historia (1-300) ninguna palabra del crucigrama sale en más de 2 niveles de cada 30
const juego = lv => [...lv.letters].sort().join(''), story = new Set();
for (const mode of ['facil', 'medio', 'dificil']) {
  const seen = {}, at = {}; let gap = Infinity, rep = 0, worse = '';
  for (let l = 1; l <= 600; l++) { const lv = E.makeLevel(l, mode), j = juego(lv); story.add(j);
    if (seen[j]) gap = Math.min(gap, l - seen[j]); seen[j] = l;
    if (l <= 300) for (const o of lv.words) (at[o.w] = at[o.w] || []).push(l) }
  for (const w in at) for (const x of at[w]) { const n = at[w].filter(y => y >= x && y < x + 30).length; if (n > rep) { rep = n; worse = `${w} ${at[w].join(',')}` } }
  chk(gap >= 150, `juego de letras repetido a ${gap} niveles (${mode})`);
  chk(rep <= 2, `palabra en ${rep} niveles de 30 (${mode}): ${worse}`);
  // generado en frío (sin los niveles anteriores en memoria) sale igual y rápido
  for (const l of [30, 150, 240, 300, 330]) { E.MEMO.delete(mode + l); const warm = JSON.stringify(E.makeLevel(l, mode).words);
    for (const k of [...E.MEMO.keys()]) if (k.startsWith(mode)) E.MEMO.delete(k);
    const t = Date.now(), cold = E.makeLevel(l, mode), ms = Date.now() - t; if (ms > worst) { worst = ms; worstAt = `${mode} ${l} en frío` }
    chk(JSON.stringify(cold.words) === warm, `mismo nivel en frío ${mode} ${l}`) }
}
{ let hit = 0; const days = new Set();
  for (let d = 0; d < 365; d++) { const t = new Date(Date.UTC(2026, 0, 1 + d)), key = t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate();
    const j = juego(E.makeLevel(140, 'medio', key, true)); days.add(j); hit += story.has(j) }
  chk(!hit, `el reto diario coincide ${hit} días con niveles de la historia`); chk(days.size >= 50, 'el reto diario varía: ' + days.size) }
chk(worst < 300, `generación lenta: ${worst}ms (${worstAt})`);
for (let w = 0; w < 10; w++) { const p = sp(w * 30 + 1); console.log(`mundo ${w + 1}: ${p.letters} letras, ${p.words} palabras, mín ${p.minLen}`, p.given ? 'pistas' : '', p.double ? 'dobles' : '', p.hidden ? 'tapada' : '', sp(w * 30 + 30).clock ? 'reloj jefe' : '', p.lives ? 'vidas' : '') }
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
