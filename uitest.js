// node uitest.js: el juego completo (armazón + juego) en el simulador de página, deslizando el dedo por el corro:
// ganar en todos los mundos, volver atrás en el trazo, extras, pista, barajar, letra tapada, perder corazones y tiempo, reto diario, medallas.
const fs = require('fs'), path = require('path'), load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('corro'));
H.eval(fs.readFileSync(path.join(__dirname, 'palabras.js'), 'utf8')); // el simulador carga cuatro archivos; el diccionario va aparte
const st = () => H.GAME.dbg(), svg = () => H.$('board').firstChild;
const ev = (type, p) => svg().dispatch(type, { clientX: p.x, clientY: p.y, pointerId: 1 });
// desliza por los huecos indicados (índices de letra), como un dedo: bajar, pasar por cada uno, levantar
function swipe(slots, extra = []) { const P = H.GAME.nodes(); ev('pointerdown', P[slots[0]]); for (const j of [...slots.slice(1), ...extra]) ev('pointermove', P[j]); ev('pointerup', P[slots[slots.length - 1]]) }
const pathFor = w => JSON.parse(H.eval(`JSON.stringify(pathFor(GAME.dbg(), ${JSON.stringify(w)}))`));
const trace = w => swipe(pathFor(w));
function playAll() { for (let k = 0; k < 40 && !H.ended(); k++) { const s = st(), i = s.lv.words.findIndex((o, n) => !s.found.includes(n) && pathFor(o.w)); if (i < 0) break; trace(s.lv.words[i].w) } }
function win(level) { H.play(level); playAll(); return H.ended() && H.endTitle() }

for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301]) { const t = win(l); chk(t && !/Casi|Sin|tiempo/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['corro.p.Ana.max']) === 302, 'max avanza');
chk(Object.keys(JSON.parse(H.store['corro.p.Ana.stars'])).length === 12, 'estrellas guardadas');

// el trazo vuelve atrás al regresar a la letra anterior
H.play(40); { const s = st(), oi = s.lv.words.findIndex(o => o.w.length < s.lv.letters.length && pathFor(o.w)), o = s.lv.words[oi], p = pathFor(o.w), other = s.lv.letters.map((_, j) => j).find(j => !p.includes(j));
  const P = H.GAME.nodes(); ev('pointerdown', P[p[0]]); ev('pointermove', P[p[1]]); ev('pointermove', P[other]); ev('pointermove', P[p[1]]);
  for (const j of p.slice(2)) ev('pointermove', P[j]); ev('pointerup', P[p[p.length - 1]]);
  chk(s.found.includes(oi) && s.bad === 0, 'volver atrás en el trazo');
  // tocar una sola letra no cuenta
  const f1 = s.found.length; ev('pointerdown', P[0]); ev('pointerup', P[0]); chk(s.found.length === f1 && s.bad === 0 && !s.extras.length, 'un toque no cuenta') }
// palabra extra: suma al contador de la barra
{ const s = st(), big = [...s.lv.words].sort((a, b) => b.w.length - a.w.length)[0].w;
  const ex = H.eval(`subwords(dic().list.indexOf(${JSON.stringify(big)}), 3)`).find(w => !s.lv.words.some(o => o.w === w) && pathFor(w));
  if (ex) { trace(ex); chk(s.extras.includes(ex) && H.$('meter').innerHTML.includes('</svg>1<'), 'palabra extra ' + ex) } else console.log('(sin extra en este nivel)') }
// pista: gasta una y abre una casilla
{ const s = st(), h0 = s.hints, o0 = s.open.size; H.click('bAction');
  chk(s.hints === h0 - 1 && s.open.size === o0 + 1 && String(H.$('hints').textContent) === String(h0 - 1), 'pista abre una letra') }
// barajar: cambian las posiciones, no las letras, y se sigue jugando igual
{ const before = JSON.stringify(H.GAME.nodes()), letters = st().lv.letters.join(''); ev('pointerdown', H.GAME.shufAt()); ev('pointerup', H.GAME.shufAt());
  chk(JSON.stringify(H.GAME.nodes()) !== before && st().lv.letters.join('') === letters, 'barajar mueve las letras'); playAll(); chk(H.ended() && /Superado|Conseguido|Hecho|Lo lograste|bien|Bien|Genial|Perfecto|Impecable|De diez|Bordado|Fantástico/.test(H.endTitle()), 'ganar tras barajar y pista: ' + H.endTitle()) }
// letra tapada (mundo 7): no se puede coger hasta encontrar dos palabras
H.play(181); { const s = st(), hid = s.lv.hidden, P = H.GAME.nodes(); chk(hid >= 0, 'nivel con letra tapada');
  const others = s.lv.letters.map((_, j) => j).filter(j => j !== hid); ev('pointerdown', P[hid]); for (const j of others.slice(0, 2)) ev('pointermove', P[j]); ev('pointerup', P[others[1]]);
  chk(s.bad === 0 && !s.extras.length && s.found.length === 0, 'la tapada no arranca un trazo');
  for (let k = 0; k < 2; k++) { const i = s.lv.words.findIndex((o, n) => !s.found.includes(n) && pathFor(o.w)); trace(s.lv.words[i].w) }
  chk(!s.hiddenOn && H.eval(`slotOk(GAME.dbg(), ${hid})`), 'se destapa tras dos palabras'); playAll(); chk(H.ended() && !/Sin/.test(H.endTitle()), 'nivel con tapada ganado') }
// intentos contados (mundo 9): las palabras inventadas cuestan corazones
H.play(241); { const s = st(), ok = s.lv.letters.map((_, k) => k).filter(k => H.eval(`slotOk(GAME.dbg(), ${k})`)); let bad = null;
  for (const a of ok) for (const b of ok) for (const c of ok) if (!bad && new Set([a, b, c]).size === 3 && !H.eval(`isWord(${JSON.stringify([a, b, c].map(k => s.lv.letters[k]).join(''))})`)) bad = [a, b, c];
  swipe(bad); chk(s.lives === s.lv.spec.lives - 1 && H.$('lives').innerHTML.includes('lost'), 'un corazón menos');
  for (let k = 0; k < 10 && !H.ended(); k++) swipe(bad); chk(H.endTitle() === '¡Sin corazones!', 'perder sin corazones: ' + H.endTitle()) }
// el jefe con reloj (mundo 6)
H.play(180); chk(st().lv.seconds > 0, 'el jefe lleva reloj'); H.tick(st().lv.seconds + 5); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
H.play(179); chk(!st().lv.seconds && !H.$('meter').innerHTML.includes('Segundos'), 'nivel normal sin reloj');
// reto diario (nivel 140 en Medio) y medallas
H.store['corro.p.Ana.stats'] = JSON.stringify({ words: 499 });
H.play(10, true); chk(st().lv.spec.letters === H.eval("levelSpec(140, 'medio').letters") && st().lv.spec.minLen === 4, 'el diario usa el nivel 140'); playAll();
chk(JSON.parse(H.store['corro.p.Ana.days']).length === 1, 'racha diaria');
const medals = JSON.parse(H.store['corro.p.Ana.medals']); chk(medals.includes('first') && medals.includes('w500'), 'medallas: ' + medals);
chk(Object.keys(H.store).every(k => (k.startsWith('corro.') || k === 'juegos.current')), 'solo claves corro.*');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
