// La Ventolera de Letras: crucigrama arriba, corro de letras abajo y trazo con el dedo. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const VW = 100;
let st = null, svgEl = null, G = null, order = [], path = [], finger = null, refs = {}, pop = new Set();

// medidas en unidades del viewBox (100 de ancho; el alto sigue la forma del tablero)
function measure() {
  const box = svgEl.getBoundingClientRect(), A = Math.max(1, Math.min(2.2, (box.height || 520) / (box.width || 360))), VH = VW * A;
  const lv = st.lv, n = lv.letters.length, R = Math.min(VH * .25, 36), cx = VW / 2, cy = VH - R - 1.5, gridBot = cy - R - 9;
  // letras lo más grandes posible sin tocarse (≥ 44 px con ocho letras en un iPhone pequeño)
  const k = Math.PI / n * .8, nr = Math.min(R * .27, k * (R - 1.2) / (1 + k)), ring = R - nr - 1.2;
  const cs = Math.min((VW - 4) / lv.W, (gridBot - 2) / lv.H, 14);
  G = { VH, R, cx, cy, cs, gx: (VW - cs * lv.W) / 2, gy: 1 + Math.max(0, (gridBot - 1 - cs * lv.H) / 2), ring, nr,
    py: gridBot + 4.5, shuf: [Math.max(7.5, cx - R - 5), VH - 7.5], sr: 6.5 };
  svgEl.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
}
// centro del hueco j del corro (order = qué hueco ocupa cada posición; barajar solo cambia order)
const slotXY = j => { const a = -Math.PI / 2 + order.indexOf(j) * 2 * Math.PI / st.lv.letters.length; return [G.cx + Math.cos(a) * G.ring, G.cy + Math.sin(a) * G.ring] };
const up = ch => ch.toUpperCase();

function render() {
  const shuf = `<g class="shuf" aria-label="Barajar"><circle cx="${G.shuf[0]}" cy="${G.shuf[1]}" r="${G.sr}"/><path transform="translate(${G.shuf[0] - 3.6} ${G.shuf[1] - 3.6}) scale(.3)" d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></g>`;
  svgEl.innerHTML = `<g id="cGrid"></g><g class="prev"><rect id="cPrevBg" rx="3.5" y="${G.py - 4.5}" height="9"/><text id="cPrev" x="${G.cx}" y="${G.py + .2}"></text></g>` +
    `<circle class="wheel" cx="${G.cx}" cy="${G.cy}" r="${G.R}"/><polyline id="cTrail" class="trail" points=""/>` +
    st.lv.letters.map((ch, j) => `<g class="node" id="cn${j}"><circle r="${G.nr}"/><text class="ch" y=".2" font-size="${G.nr * 1.25}">${up(ch)}</text><text class="q" y=".2" font-size="${G.nr * 1.25}">?</text></g>`).join('') + shuf;
  refs = { grid: svgEl.querySelector('#cGrid'), prev: svgEl.querySelector('#cPrev'), prevBg: svgEl.querySelector('#cPrevBg'), trail: svgEl.querySelector('#cTrail'),
    nodes: st.lv.letters.map((_, j) => svgEl.querySelector('#cn' + j)) };
  drawGrid(); drawNodes(); drawTrail();
}
function drawGrid() {
  const { cs, gx, gy } = G;
  refs.grid.innerHTML = st.lv.cells.map((c, k) => { const x = gx + c.c * cs, y = gy + c.r * cs, on = st.open.has(k), found = on && st.lv.words.some((o, i) => st.found.includes(i) && o.cells.includes(k));
    return `<g class="cell${on ? ' on' : ''}${found ? ' ok' : ''}${pop.has(k) ? ' pop' : ''}"><rect x="${x + cs * .06}" y="${y + cs * .06}" width="${cs * .88}" height="${cs * .88}" rx="${cs * .2}"/>` +
      (on ? `<text x="${x + cs / 2}" y="${y + cs / 2 + cs * .03}" font-size="${cs * .58}">${up(c.ch)}</text>` : '') + '</g>' }).join('');
  pop = new Set();
}
function drawNodes() {
  st.lv.letters.forEach((_, j) => { const el = refs.nodes[j], [x, y] = slotXY(j);
    el.setAttribute('class', `node${path.includes(j) ? ' sel' : ''}${slotOk(st, j) ? '' : ' hid'}`); el.style.transform = `translate(${x}px, ${y}px)` });
}
function drawTrail(word = path.map(j => st.lv.letters[j]).join(''), kind = '') {
  const pts = path.map(slotXY); if (finger && pts.length) pts.push(finger);
  refs.trail.setAttribute('points', pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '));
  refs.prev.textContent = up(word); const w = word.length * 5.4 + 8;
  refs.prevBg.setAttribute('x', G.cx - w / 2); refs.prevBg.setAttribute('width', w);
  refs.prevBg.setAttribute('class', word ? kind || 'on' : '');
}
let flashT = 0;
function flash(word, kind) { drawTrail(word, kind); clearTimeout(flashT); flashT = setTimeout(() => { if (!path.length) drawTrail() }, 700) }

function hud(lost) {
  const n = st.lv.words.length, f = st.found.length;
  S.hud({ progress: f / n, count: `${f}/${n}`, badge: st.hints, actionOff: !st.hints || won(st),
    meter: `<span aria-label="Palabras extra"><svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>${st.extras.length}</span>`,
    ...(st.lv.spec.lives ? { lives: st.lives, maxLives: st.lv.spec.lives, lost } : { maxLives: null }) });
}
function checkWin() {
  if (!won(st)) return;
  const x = st.extras.length;
  S.end(true, { stars: 3 - Math.min(2, st.hintsUsed), sub: `${st.lv.words.length} palabras${x ? ` y ${x} extra${x > 1 ? 's' : ''}` : ''}${st.hintsUsed ? `, ${st.hintsUsed} pista${st.hintsUsed > 1 ? 's' : ''}` : ''}.` });
}
const cellsOf = list => list.flatMap(i => st.lv.words[i].cells);
function play(p) {
  const res = submit(st, p), W = up(res.w || '');
  if (res.kind === 'found') {
    pop = new Set(cellsOf([res.i, ...res.auto])); S.sfx('clear'); S.buzz(12); S.stat('words'); flash(res.w, 'ok');
    if (res.unhid) { S.sfx('crack'); S.tip('¡La letra tapada se ha destapado!') } else S.tip('');
    drawGrid(); drawNodes(); hud(); return checkWin();
  }
  if (res.kind === 'again') { S.sfx('soft'); flash(res.w, 'again'); return S.tip(`${W} ya está en el crucigrama.`) }
  if (res.kind === 'extra') { S.sfx('pop'); S.stat('extras'); flash(res.w, 'extra'); hud();
    return S.tip(res.gift ? `¡${W} es una palabra extra! Ganas una pista.` : `${W}: palabra extra. Cada ${EXTRA_GIFT} extras, una pista.`) }
  if (res.kind === 'extraAgain') { S.sfx('soft'); flash(res.w, 'again'); return S.tip(`${W} ya la tenías como extra.`) }
  if (res.kind === 'bad') { S.sfx('bump'); S.buzz([20, 30, 20]); S.shake(); flash(res.w, 'bad'); hud(!!st.lv.spec.lives);
    if (res.dead) return S.end(false, { why: 'lives', title: '¡Sin corazones!', sub: 'Solo restan corazón las palabras que no existen. Si dudas, usa una pista o baraja las letras.' });
    S.tip(st.lv.spec.lives ? `${W} no es una palabra: pierdes un corazón.` : `${W} no está en el diccionario. Prueba otra.`) }
}

// ---- dedo: se busca la letra por geometría (en el móvil el puntero se queda en el elemento donde empezó el toque)
function at(e) {
  const b = svgEl.getBoundingClientRect(), s = Math.min(b.width / VW, b.height / G.VH);
  return [(e.clientX - b.left - (b.width - VW * s) / 2) / s, (e.clientY - b.top - (b.height - G.VH * s) / 2) / s];
}
function nodeAt(x, y, k) { for (let j = 0; j < st.lv.letters.length; j++) { const [nx, ny] = slotXY(j); if ((x - nx) ** 2 + (y - ny) ** 2 <= (G.nr * k) ** 2) return j } return -1 }
function down(e) {
  if (S.done || !st) return;
  const [x, y] = at(e);
  if ((x - G.shuf[0]) ** 2 + (y - G.shuf[1]) ** 2 <= (G.sr + 1.5) ** 2) return shuffle();
  const j = nodeAt(x, y, 1.15); if (j < 0) return;
  if (!slotOk(st, j)) { S.sfx('bump'); S.buzz(20); return S.tip(`Esta letra se destapa al encontrar ${st.lv.hiddenAfter} palabras.`) }
  e.preventDefault && e.preventDefault(); try { svgEl.setPointerCapture && svgEl.setPointerCapture(e.pointerId) } catch {}
  path = [j]; finger = [x, y]; S.sfx('tap'); S.buzz(5); drawNodes(); drawTrail();
}
function move(e) {
  if (!path.length) return;
  const [x, y] = at(e), j = nodeAt(x, y, .95); finger = [x, y];
  if (j >= 0 && j === path[path.length - 2]) { path.pop(); S.sfx('soft'); drawNodes() }
  else if (j >= 0 && !path.includes(j) && slotOk(st, j)) { path.push(j); S.sfx('tap'); S.buzz(5); drawNodes() }
  drawTrail();
}
function lift() {
  if (!path.length) return;
  const p = path; path = []; finger = null; drawNodes(); drawTrail();
  if (p.length >= 3 && !S.done) play(p); else if (p.length === 2) S.tip('Las palabras tienen al menos tres letras.');
}
function shuffle() {
  const n = order.length, prev = order.join();
  for (let k = 0; k < 6 && order.join() === prev; k++) for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  S.sfx('spin'); S.buzz(6); drawNodes();
}
function useHint() {
  if (!st || S.done) return;
  const res = hint(st); if (!res) return;
  pop = new Set([res.cell, ...cellsOf(res.auto)]); S.sfx('drop'); S.buzz(8);
  S.tip(res.unhid ? '¡La letra tapada se ha destapado!' : st.hintsUsed === 1 ? 'Cada pista usada resta una estrella al ganar (siempre te queda una).' : ''); if (res.unhid) S.sfx('crack');
  drawGrid(); drawNodes(); hud(); checkWin();
}

return {
  key: 'corro', title: 'La Ventolera de Letras', logo: 'La Ventolera<br>de Letras', tagline: 'Une las letras del corro y llena el crucigrama',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Desliza el dedo de letra en letra, sin levantarlo, para formar las palabras del crucigrama.',
  modeInfo: { facil: '4 pistas', medio: '2 pistas', dificil: '1 pista' },
  actionLabel: 'Pista', actionIcon: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  stats: [{ key: 'words', label: 'palabras del crucigrama' }, { key: 'extras', label: 'palabras extra' }],
  medals: [
    { id: 'w500', name: 'Buena lectora', desc: 'Encuentra 500 palabras del crucigrama', ok: s => s.words >= 500 },
    { id: 'w5k', name: 'Diccionario andante', desc: 'Encuentra 5.000 palabras del crucigrama', ok: s => s.words >= 5000 },
    { id: 'x100', name: 'Buscadora de extras', desc: 'Encuentra 100 palabras extra', ok: s => s.extras >= 100 },
    { id: 'x1k', name: 'Mil extras', desc: 'Encuentra 1.000 palabras extra', ok: s => s.extras >= 1000 },
  ],
  skins: [
    { id: 'caramelo', name: 'Caramelo', colors: ['#F76707', '#F06595', '#F06595', '#E8590C'], need: null },
    { id: 'mar', name: 'Mar', colors: ['#1C7ED6', '#1098AD', '#22B8CF', '#1971C2'], need: { stars: 30 } },
    { id: 'bosque', name: 'Bosque', colors: ['#2F9E44', '#5C940D', '#82C91E', '#2B8A3E'], need: { stars: 100 } },
    { id: 'lavanda', name: 'Lavanda', colors: ['#7048E8', '#9C36B5', '#B197FC', '#6741D9'], need: { medal: 'd7' } },
    { id: 'tinta', name: 'Tinta', colors: ['#495057', '#343A40', '#868E96', '#343A40'], need: { medal: 'w5' } },
    { id: 'fiesta', name: 'Fiesta', colors: ['#E64980', '#F59F00', '#FCC419', '#D6336C'], need: { medal: 'w10' } },
  ],
  introSprite: (c, i) => `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="9" fill="${c}"/><text x="20" y="28" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="sans-serif">${'CORROÑ'[i % 6]}</text></svg>`,
  build(ctx) {
    const lv = makeLevel(ctx.level, ctx.mode, ctx.seed, !!ctx.daily); st = newState(lv); if (ctx.daily) st.hints = 2;
    order = lv.letters.map((_, j) => j); path = []; finger = null; pop = new Set();
    ctx.el.innerHTML = '<svg id="corro" role="img" aria-label="Crucigrama y corro de letras"></svg>'; svgEl = ctx.el.firstChild;
    svgEl.addEventListener('pointerdown', down); svgEl.addEventListener('pointermove', move);
    svgEl.addEventListener('pointerup', lift); svgEl.addEventListener('pointercancel', lift);
    measure(); render(); this.skin(S.skin()); hud();
    // en los tres primeros niveles de cada mundo manda la ayuda del mundo (el armazón la pone si aquí no hay otra)
    const p = lv.spec, early = !ctx.daily && p.world < 10 && (ctx.level - 1) % WORLD_LEN < 3, tip = early ? '' : [lv.seconds ? (lv.hidden >= 0 || p.lives ? 'Con reloj.' : 'Con reloj: llena el crucigrama antes de que se acabe el tiempo.') : '',
      lv.hidden >= 0 ? `Una letra está tapada: se destapa al encontrar ${lv.hiddenAfter} palabras.` : p.lives ? 'Cuidado: las palabras que no existen cuestan un corazón.' : ''].filter(Boolean).join(' ');
    return { seconds: lv.seconds, tip };
  },
  action: useHint,
  skin(k) { if (!svgEl) return; k.colors.forEach((c, i) => svgEl.style.setProperty('--k' + i, c)) },
  leave() { path = []; finger = null; clearTimeout(flashT) },
  nodes: () => st.lv.letters.map((_, j) => { const [x, y] = slotXY(j), b = svgEl.getBoundingClientRect(), s = Math.min(b.width / VW, b.height / G.VH);
    return { x: b.left + (b.width - VW * s) / 2 + x * s, y: b.top + (b.height - G.VH * s) / 2 + y * s } }),
  shufAt: () => { const b = svgEl.getBoundingClientRect(), s = Math.min(b.width / VW, b.height / G.VH); return { x: b.left + (b.width - VW * s) / 2 + G.shuf[0] * s, y: b.top + (b.height - G.VH * s) / 2 + G.shuf[1] * s } },
  dbg: () => st,
};
})();
