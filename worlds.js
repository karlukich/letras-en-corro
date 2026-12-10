// Historia de La Ventolera de Letras: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (existe en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const TILE = (ch, c) => `<rect x="-10" y="-10" width="20" height="20" rx="5" fill="${c}"/><text y="6" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="sans-serif">${ch}</text>`;
const RING = c => range(6, i => `<circle cx="${(Math.cos(i * 1.047) * 11).toFixed(1)}" cy="${(Math.sin(i * 1.047) * 11).toFixed(1)}" r="4" fill="${c}"/>`);
const FLAG = c => `<path d="M-2 14 V-14" stroke="#8B5A2B" stroke-width="2.5"/><path d="M-1 -14 L14 -9 L-1 -4z" fill="${c}"/>`;
const TREE = c => `<rect x="-2" y="2" width="4" height="12" fill="#8B5A2B"/><circle cy="-4" r="10" fill="${c}"/>`;
const HOUSE = (w, r) => `<rect x="-${w}" y="-6" width="${2 * w}" height="22" fill="${r}"/><path d="M-${w + 4} -4 L0 -${w + 14} L${w + 4} -4z" fill="var(--t2)"/><rect x="-3" y="6" width="6" height="10" fill="#8B5A2B"/>`;
const hills = (a, b) => `<path d="M0 118 Q100 82 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const letters = (s, y, c) => range(s.length, i => `<g transform="translate(${40 + i * (320 / Math.max(1, s.length - 1))} ${y + (i % 2) * 8}) rotate(${(i % 3 - 1) * 8})">${TILE(s[i], c)}</g>`);

const WORLD_DATA = [
  { name: 'La Plaza del Corro', c: '#F76707', theme: ['#FFA94D', '#F06595', '#FFF3BF'], news: 'lo básico',
    intro: 'Cada verano, las letras del pueblo bailan en corro en la plaza. Pero anoche sopló la Ventolera y se llevó las palabras de los carteles. Virgulilla, la rayita que lleva la eñe en la cabeza, te pide ayuda: desliza el dedo por las letras del corro para formar las palabras del crucigrama.',
    mid: 'Los carteles de la plaza vuelven a decir cosas: «pan», «sal», «risa». Virgulilla da volteretas de alegría.',
    outro: 'La plaza está lista para la fiesta, pero la Ventolera sigue soplando hacia el huerto…',
    tip: 'Si no ves ninguna palabra, el botón de las flechas cambia de sitio las letras del corro.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #7a3b00)') + range(4, i => `<g transform="translate(${60 + i * 95} ${96 - (i % 2) * 6}) scale(1.5)">${HOUSE(10, ['#FFD8A8', '#FFC9C9', '#D0EBFF', '#D3F9D8'][i])}</g>`) + letters('CORRO', 30, 'var(--t2)'),
    decos: [TILE('A', '#F06595'), TILE('Ñ', '#7048E8'), RING('var(--t2)'), FLAG('#F06595')],
    landmark: ['La fuente', `<ellipse cy="10" rx="20" ry="6" fill="#74C0FC"/><rect x="-4" y="-14" width="8" height="24" fill="#fff"/><path d="M0 -16 q-10 -6 -14 6 M0 -16 q10 -6 14 6" stroke="#74C0FC" stroke-width="3" fill="none"/>`] },
  { name: 'El Huerto de las Vocales', c: '#2F9E44', theme: ['#69DB7C', '#FFD43B', '#8B5A2B'], news: 'cinco letras',
    intro: 'En el huerto crecen las letras como lechugas. Aquí el corro tiene cinco letras: más palabras por descubrir.',
    mid: 'Un espantapájaros con gafas te saluda: «La Ventolera pasó por aquí y se llevó los nombres de mis tomates».',
    outro: 'Con el huerto en orden, ves a lo lejos un faro que parpadea letras en la noche.',
    tip: 'Ahora el corro tiene cinco letras.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #5c3a1a)') + range(8, i => `<g transform="translate(${30 + i * 48} 128)"><circle r="9" fill="${i % 2 ? '#FF6B6B' : '#51CF66'}"/><path d="M0 -9 v-6" stroke="#2F9E44" stroke-width="2"/></g>`),
    decos: [TILE('E', '#2F9E44'), TILE('O', '#F08C00'), `<circle r="9" fill="#FF6B6B"/><path d="M0 -9 l-3 -5 M0 -9 l3 -5" stroke="#2F9E44" stroke-width="2"/>`, TREE('#69DB7C')],
    landmark: ['El espantapájaros', `<path d="M0 18 V-6 M-14 -2 H14" stroke="#8B5A2B" stroke-width="3"/><circle cy="-12" r="7" fill="#FFE8CC"/><path d="M-10 -16 h20 l-4 -6 h-12z" fill="#E8B96A"/>`] },
  { name: 'El Faro de las Letras', c: '#1C7ED6', theme: ['#74C0FC', '#FFD43B', '#FFFFFF'], news: 'letras ya puestas',
    intro: 'La luz del faro ilumina algunas casillas del crucigrama: ya llevan su letra puesta desde el principio. Aprovéchalas para adivinar las palabras.',
    mid: 'La farera te ofrece una galleta: «La Ventolera no soporta la luz. Por eso apaga las palabras».',
    outro: 'Desde lo alto del faro ves un puente con dos torres iguales, como gemelas.',
    tip: 'Algunas casillas ya traen su letra puesta: úsalas para adivinar las palabras.',
    scene: () => `<path d="M0 130 Q100 118 200 130 T400 126 V160 H0Z" fill="var(--t1)"/><g transform="translate(300 0)"><path d="M-14 130 L-9 40 H9 L14 130z" fill="#fff"/><rect x="-9" y="60" width="18" height="10" fill="#FF6B6B"/><rect x="-9" y="90" width="18" height="10" fill="#FF6B6B"/><rect x="-11" y="26" width="22" height="14" fill="var(--t2)"/><path d="M11 33 L80 10 V56z" fill="var(--t2)" opacity=".35"/></g>` + range(4, i => `<path d="M${20 + i * 60} ${140 + (i % 2) * 6} q10 -6 20 0" stroke="#fff" stroke-width="2" fill="none"/>`),
    decos: [TILE('L', '#1C7ED6'), `<circle r="8" fill="#FFD43B"/><circle r="13" fill="#FFD43B" opacity=".3"/>`, `<path d="M-12 4 q6 -8 12 0 t12 0" stroke="#74C0FC" stroke-width="3" fill="none"/>`, TILE('U', '#F08C00')],
    landmark: ['El faro', `<path d="M-7 18 L-4 -14 H4 L7 18z" fill="#fff"/><rect x="-4" y="-4" width="8" height="5" fill="#FF6B6B"/><rect x="-6" y="-20" width="12" height="7" fill="var(--t2)"/>`] },
  { name: 'El Puente de las Gemelas', c: '#7048E8', theme: ['#B197FC', '#FFA8A8', '#FFFFFF'], news: 'letras dobles',
    intro: 'En el puente todo va por parejas: el corro trae letras repetidas. Cada una es una pieza distinta, así que una palabra como «carro» necesita las dos erres.',
    mid: 'Dos hermanas gemelas, Erre y Erre, cuidan el puente: «Si una letra sale dos veces, úsalas las dos».',
    outro: 'Al otro lado del puente empieza un bosque con una biblioteca escondida entre los árboles.',
    tip: 'Hay letras repetidas en el corro: cada una se usa por separado.',
    scene: () => `<path d="M0 140 H400 V160 H0z" fill="#74C0FC"/><path d="M20 120 Q200 40 380 120" stroke="var(--t1)" stroke-width="10" fill="none"/><rect x="60" y="50" width="20" height="90" fill="var(--t1)"/><rect x="320" y="50" width="20" height="90" fill="var(--t1)"/><path d="M0 120 H400" stroke="color-mix(in srgb, var(--t1) 60%, #2b1a55)" stroke-width="8"/>` + range(9, i => `<path d="M${70 + i * 32} 120 V${120 - Math.sin(i / 8 * Math.PI) * 52 - 8}" stroke="var(--t1)" stroke-width="2"/>`),
    decos: [`<g transform="translate(-7 0)">${TILE('R', '#7048E8')}</g>`, `<g transform="translate(7 0)">${TILE('R', '#F06595')}</g>`, RING('var(--t1)'), TILE('L', '#7048E8')],
    landmark: ['Las torres', `<rect x="-16" y="-16" width="9" height="34" fill="var(--t1)"/><rect x="7" y="-16" width="9" height="34" fill="var(--t1)"/><path d="M-18 -16 L-11 -24 L-5 -16z M5 -16 L11 -24 L18 -16z" fill="var(--t2)"/>`] },
  { name: 'La Biblioteca del Bosque', c: '#5C940D', theme: ['#94D82D', '#A0522D', '#FFF3BF'], news: 'palabras más largas',
    intro: 'Los libros del bosque no tienen palabras cortas: aquí cada palabra del crucigrama tiene al menos cuatro letras, y el corro trae seis.',
    mid: 'Una ardilla bibliotecaria te pide silencio: «Shhh… la Ventolera arrancó páginas enteras. ¡Ayúdame a rellenarlas!».',
    outro: 'Entre las páginas encuentras una entrada para la feria del reloj. ¿Será una pista?',
    tip: 'Palabras de cuatro letras o más. Las de tres cuentan como extra.',
    scene: () => `<path d="M0 128 Q200 110 400 128 V160 H0Z" fill="color-mix(in srgb, var(--t1) 60%, #10301a)"/>` + range(7, i => `<g transform="translate(${30 + i * 58} ${112 - (i % 3) * 8}) scale(2.2)">${TREE(i % 2 ? 'var(--t1)' : 'color-mix(in srgb, var(--t1) 70%, #0b2a14)')}</g>`) + `<g transform="translate(200 108)"><rect x="-34" y="-30" width="68" height="40" fill="#FFF3E0"/><path d="M-40 -28 L0 -52 L40 -28z" fill="var(--t2)"/><rect x="-6" y="-8" width="12" height="18" fill="#8B5A2B"/></g>`,
    decos: [`<rect x="-12" y="-9" width="11" height="18" rx="2" fill="#A0522D"/><rect x="1" y="-9" width="11" height="18" rx="2" fill="#E8590C"/>`, TREE('var(--t1)'), TILE('B', '#5C940D'), `<path d="M-8 6 q-4 -14 8 -14 q12 0 8 14z" fill="#A0522D"/><circle cy="-10" r="4" fill="#A0522D"/>`],
    landmark: ['La biblioteca', `<rect x="-18" y="-4" width="36" height="22" fill="#FFF3E0"/><path d="M-22 -4 L0 -20 L22 -4z" fill="var(--t2)"/><rect x="-12" y="2" width="5" height="16" fill="#A0522D"/><rect x="7" y="2" width="5" height="16" fill="#A0522D"/>`] },
  { name: 'La Feria del Reloj', c: '#E8590C', theme: ['#FFA94D', '#FFD43B', '#F06595'], news: 'reloj en el nivel final',
    intro: 'En la feria todo va con prisa. Los niveles normales se juegan con calma, pero desde ahora el último nivel de cada mundo tiene cuenta atrás: llena el crucigrama antes de que se acabe el tiempo.',
    mid: 'El relojero te guiña un ojo: «La Ventolera se coló en la noria. Si vas rápida en el nivel final, la alcanzarás».',
    outro: 'La Ventolera se escapa por una cueva donde todo retumba.',
    tip: 'A partir de aquí, el nivel final de cada mundo tiene reloj. Los demás, no.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #7a3b00)') + `<g transform="translate(120 70)"><circle r="44" fill="none" stroke="#fff" stroke-width="4"/>${range(8, i => `<path d="M0 0 L${(Math.cos(i * .785) * 44).toFixed(1)} ${(Math.sin(i * .785) * 44).toFixed(1)}" stroke="#fff" stroke-width="2"/><circle cx="${(Math.cos(i * .785) * 44).toFixed(1)}" cy="${(Math.sin(i * .785) * 44).toFixed(1)}" r="6" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66'][i % 4]}"/>`)}</g><g transform="translate(300 60)"><circle r="26" fill="#fff"/><path d="M0 0 V-18 M0 0 L12 6" stroke="#333" stroke-width="3" stroke-linecap="round"/></g>`,
    decos: [`<circle r="11" fill="#fff"/><path d="M0 0 V-8 M0 0 L6 3" stroke="#333" stroke-width="2" stroke-linecap="round"/>`, `<circle r="9" fill="#FF6B6B"/><path d="M0 9 v10" stroke="#333"/>`, TILE('T', '#E8590C'), FLAG('#FFD43B')],
    landmark: ['La noria', `<circle r="16" fill="none" stroke="var(--t1)" stroke-width="3"/><path d="M-16 0 H16 M0 -16 V16" stroke="var(--t1)" stroke-width="2"/><path d="M-8 18 L0 0 L8 18" stroke="#8B5A2B" stroke-width="3" fill="none"/>`] },
  { name: 'La Cueva del Eco', c: '#495057', theme: ['#868E96', '#FCC419', '#E9ECEF'], news: 'letra tapada',
    intro: 'Dentro de la cueva hay poca luz: una letra del corro está tapada con un interrogante y no se puede usar. Se destapa en cuanto encuentras dos palabras.',
    mid: 'El eco repite tus palabras: «¡Casa… asa… sa…!». Virgulilla se ríe y el eco también.',
    outro: 'Sales de la cueva a un mercado enorme, lleno de puestos y de letras.',
    tip: 'La letra con interrogante se destapa al encontrar dos palabras.',
    scene: () => `<path d="M0 160 V60 Q60 10 200 20 T400 60 V160z" fill="color-mix(in srgb, var(--t1) 70%, #111)"/><path d="M110 160 Q110 70 200 66 T290 160z" fill="#1b1b22"/>` + range(6, i => `<path d="M${130 + i * 28} 64 l6 16 l6 -16z" fill="var(--t1)"/>`) + `<text x="200" y="128" text-anchor="middle" font-size="40" font-weight="800" fill="var(--t2)" font-family="sans-serif">?</text>`,
    decos: [`<text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="var(--t2)" font-family="sans-serif">?</text>`, `<path d="M-10 -10 l10 24 l10 -24z" fill="var(--t1)"/>`, `<path d="M-12 0 q-8 -8 0 -12 M-6 0 q-4 -4 0 -6 M12 0 q8 -8 0 -12" stroke="#FCC419" stroke-width="2" fill="none"/>`, TILE('?', '#495057')],
    landmark: ['La boca de la cueva', `<path d="M-22 18 Q-22 -18 0 -18 Q22 -18 22 18z" fill="#495057"/><path d="M-10 18 Q-10 -4 0 -4 Q10 -4 10 18z" fill="#1b1b22"/>`] },
  { name: 'El Mercado Grande', c: '#D6336C', theme: ['#F783AC', '#FFD43B', '#69DB7C'], news: 'crucigramas grandes',
    intro: 'En el mercado hay de todo y en abundancia: el corro trae siete letras y los crucigramas son más grandes que nunca.',
    mid: 'La frutera te regala una mandarina: «La Ventolera se llevó mis carteles de precios. ¿Me los escribes?».',
    outro: 'Siguiendo los carteles volados llegas a un cielo cubierto de nubes de tinta.',
    tip: 'Ahora el corro tiene siete letras y los crucigramas son más grandes.',
    scene: () => `<path d="M0 132 H400 V160 H0z" fill="color-mix(in srgb, var(--t1) 40%, #8B5A2B)"/>` + range(4, i => `<g transform="translate(${55 + i * 96} 96)"><rect x="-38" y="0" width="76" height="36" fill="#FFF3E0"/><path d="M-42 0 h84 l-8 -22 h-68z" fill="${i % 2 ? 'var(--t1)' : 'var(--t3)'}"/>${range(4, k => `<circle cx="${-24 + k * 16}" cy="12" r="6" fill="${['#FF6B6B', '#FFA94D', '#51CF66', '#FFD43B'][k]}"/>`)}</g>`),
    decos: [`<circle r="9" fill="#FFA94D"/><path d="M0 -9 l3 -4" stroke="#2F9E44" stroke-width="2"/>`, TILE('M', '#D6336C'), `<path d="M-12 -6 h24 l-4 16 h-16z" fill="#E8B96A"/>`, FLAG('#69DB7C')],
    landmark: ['El puesto', `<rect x="-18" y="0" width="36" height="18" fill="#FFF3E0"/><path d="M-22 0 h44 l-5 -14 h-34z" fill="var(--t1)"/>`] },
  { name: 'Las Nubes de Tinta', c: '#364FC7', theme: ['#748FFC', '#212529', '#FFFFFF'], news: 'corazones',
    intro: 'Entre nubes de tinta, cada palabra inventada mancha el cielo. Arriba ves tus corazones: si formas algo que no es una palabra, pierdes uno. Las palabras de verdad, aunque no estén en el crucigrama, no cuestan nada.',
    mid: 'Por fin ves a la Ventolera: es un remolino pequeño y despeinado. «Solo quería jugar con las letras», susurra.',
    outro: 'La Ventolera promete devolverlo todo si la invitas a la fiesta de las letras. Virgulilla dice que sí.',
    tip: 'Las palabras que no existen cuestan un corazón. Si dudas, usa una pista.',
    scene: () => range(7, i => `<g fill="${i % 2 ? '#fff' : 'var(--t1)'}" opacity=".9"><circle cx="${i * 66 - 10}" cy="${120 - (i % 2) * 14}" r="28"/><circle cx="${i * 66 + 22}" cy="${128 - (i % 2) * 8}" r="22"/></g>`) + range(6, i => `<circle cx="${40 + i * 64}" cy="${30 + (i % 3) * 14}" r="${3 + i % 2}" fill="var(--t2)"/>`) + `<rect x="0" y="138" width="400" height="30" fill="#fff"/>`,
    decos: [`<g fill="#fff"><circle cx="-8" r="8"/><circle cx="4" cy="-4" r="10"/><circle cx="12" cy="2" r="7"/></g>`, `<path d="M0 -10 C6 -2 8 2 8 5 a8 8 0 0 1 -16 0 C-8 2 -6 -2 0 -10z" fill="#212529"/>`, TILE('N', '#364FC7'), `<path d="M-10 6 q10 -24 20 0" stroke="#748FFC" stroke-width="3" fill="none"/>`],
    landmark: ['El tintero', `<rect x="-12" y="-6" width="24" height="22" rx="4" fill="#212529"/><rect x="-6" y="-12" width="12" height="7" fill="#495057"/><path d="M4 -12 L16 -26" stroke="#fff" stroke-width="2"/>`] },
  { name: 'El Festival de las Letras', c: '#F59F00', theme: ['#FFD43B', '#F06595', '#4C8DFF'], news: 'ocho letras',
    intro: 'Todo el pueblo prepara el gran festival. El corro está completo: ocho letras bailando a la vez y crucigramas enormes. ¡El gran final!',
    mid: 'La Ventolera ayuda a colgar guirnaldas de letras. Virgulilla se sube a una «n» y se convierte en eñe.',
    outro: 'Las letras bailan en corro en la plaza, las palabras vuelven a los carteles y la Ventolera sopla confeti. ¡Fin de la historia!',
    tip: 'Ahora el corro tiene ocho letras. Si te atascas, baraja con el botón de las flechas.',
    scene: () => hills('var(--t1)', 'var(--t3)') + `<path d="M0 40 Q100 70 200 40 T400 40" stroke="#fff" stroke-width="2" fill="none"/>` + range(9, i => `<path d="M${20 + i * 44} ${46 + Math.sin(i * .7) * 10} l8 14 l8 -14z" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66'][i % 4]}"/>`) + letters('FIESTA', 92, 'var(--t2)'),
    decos: [`<circle r="9" fill="var(--t2)"/><path d="M0 9 v10" stroke="#333"/>`, TILE('Ñ', '#F59F00'), RING('var(--t3)'), FLAG('#4C8DFF')],
    landmark: ['El escenario', `<rect x="-22" y="4" width="44" height="14" fill="#8B5A2B"/><path d="M-22 4 V-16 H22 V4" fill="none" stroke="var(--t1)" stroke-width="4"/><circle cx="0" cy="-6" r="6" fill="var(--t2)"/>`] },
  { name: 'Corro sin Fin', c: '#AE3EC9', theme: ['#DA77F2', '#FFD43B', '#FFF0F6'],
    intro: 'Las letras siguen bailando para quien quiera más. Niveles sin fin con todas las reglas mezcladas: letras repetidas, letra tapada, corazones y, de vez en cuando, reloj.',
    scene: () => range(30, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 110 + 6}" r="${1.5 + i % 3}" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66', '#fff'][i % 5]}"/>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [TILE('A', '#AE3EC9'), TILE('E', '#F06595'), TILE('I', '#4C8DFF'), TILE('O', '#51CF66')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Virgulilla: la rayita ondulada de la eñe (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g><path d="M-20 6 C-16 -12 -6 -12 0 -2 S16 8 20 -10" stroke="#fff" stroke-width="15" fill="none" stroke-linecap="round"/>` +
  `<path d="M-20 6 C-16 -12 -6 -12 0 -2 S16 8 20 -10" stroke="#7048E8" stroke-width="10" fill="none" stroke-linecap="round"/>` +
  `<circle cx="-14" cy="-3" r="2.2" fill="#fff"/><circle cx="-8" cy="-5" r="2.2" fill="#fff"/><circle cx="-13.6" cy="-2.6" r="1.1" fill="#1B1F3B"/><circle cx="-7.6" cy="-4.6" r="1.1" fill="#1B1F3B"/>` +
  `<circle cx="-17" cy="2" r="1.6" fill="#FF8FAB"/><path d="M-12 1 q1.5 1.6 3 0" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
