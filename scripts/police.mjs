// Fabrique « Craie Pixel », la police des titres de l'univers rétro, dessinée pour ce site :
// chaque lettre est une grille de carrés. Écrit public/polices/craie-pixel.woff.
// Lancer : node scripts/police.mjs (sans rien installer).
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// Majuscules, chiffres et montantes : 7 rangées au-dessus de la ligne, puis 2 en dessous.
// « lettre: rangées ». Un nombre devant : le nombre de rangées vides au-dessus.
const DESSINS = {
  A: '.###./#...#/#...#/#####/#...#/#...#/#...#', B: '####./#...#/#...#/####./#...#/#...#/####.', C: '.####/#..../#..../#..../#..../#..../.####', D: '####./#...#/#...#/#...#/#...#/#...#/####.',
  E: '####/#.../#.../###./#.../#.../####', F: '####/#.../#.../###./#.../#.../#...', G: '.####/#..../#..../#.###/#...#/#...#/.####', H: '#...#/#...#/#...#/#####/#...#/#...#/#...#', I: '###/.#./.#./.#./.#./.#./###',
  J: '..##/...#/...#/...#/...#/#..#/.##.', K: '#...#/#..#./#.#../##.../#.#../#..#./#...#', L: '#.../#.../#.../#.../#.../#.../####', M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', N: '#...#/##..#/##..#/#.#.#/#..##/#..##/#...#',
  O: '.###./#...#/#...#/#...#/#...#/#...#/.###.', P: '####./#...#/#...#/####./#..../#..../#....', Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#', R: '####./#...#/#...#/####./#.#../#..#./#...#', S: '.####/#..../#..../.###./....#/....#/####.',
  T: '#####/..#../..#../..#../..#../..#../..#..', U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.', V: '#...#/#...#/#...#/#...#/.#.#./.#.#./..#..', W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#', X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#', Y: '#...#/#...#/.#.#./..#../..#../..#../..#..', Z: '#####/....#/...#./..#../.#.../#..../#####',
  a: '2.##./...#/.###/#..#/.###', b: '#.../#.../###./#..#/#..#/#..#/###.', c: '2.###/#.../#.../#.../.###', d: '...#/...#/.###/#..#/#..#/#..#/.###', e: '2.##./#..#/####/#.../.###', f: '.##/#../###/#../#../#../#..', g: '2.###/#..#/#..#/#..#/.###/...#/###.',
  h: '#.../#.../###./#..#/#..#/#..#/#..#', i: '#/./#/#/#/#/#', j: '.#/../.#/.#/.#/.#/.#/.#/#.', k: '#.../#.../#..#/#.#./##../#.#./#..#', l: '#./#./#./#./#./#./.#', m: '2##.#./#.#.#/#.#.#/#.#.#/#.#.#', n: '2###./#..#/#..#/#..#/#..#', o: '2.##./#..#/#..#/#..#/.##.',
  p: '2###./#..#/#..#/#..#/###./#.../#...', q: '2.###/#..#/#..#/#..#/.###/...#/...#', r: '2#.#/##./#../#../#..', s: '2.###/#.../.##./...#/###.', t: '1#../###/#../#../#../.##', u: '2#..#/#..#/#..#/#..#/.###', v: '2#...#/#...#/.#.#./.#.#./..#..', w: '2#...#/#.#.#/#.#.#/#.#.#/.#.#.', x: '2#..#/#..#/.##./#..#/#..#',
  y: '2#..#/#..#/#..#/#..#/.###/...#/###.', z: '2####/...#/.##./#.../####', œ: '2.####./#..#.#/#..###/#..#../.##.##', Œ: '.#####/#..#../#..#../#..##./#..#../#..#../.#####', 'ı': '2#/#/#/#/#',
  0: '.##./#..#/#..#/#..#/#..#/#..#/.##.', 1: '.#./##./.#./.#./.#./.#./###', 2: '.##./#..#/...#/..#./.#../#.../####', 3: '###./...#/...#/.##./...#/...#/###.', 4: '#..#/#..#/#..#/####/...#/...#/...#', 5: '####/#.../#.../###./...#/...#/###.', 6: '.##./#.../#.../###./#..#/#..#/.##.', 7: '####/...#/...#/..#./.#../.#../.#..', 8: '.##./#..#/#..#/.##./#..#/#..#/.##.', 9: '.##./#..#/#..#/.###/...#/...#/.##.',
  '.': '6#', ',': '6.#/.#/#.', ':': '3#/./#', ';': '3.#/../.#/.#/#.', '!': '#/#/#/#/#/./#', '?': '###./...#/...#/.##./.#../..../.#..', "'": '#/#', '’': '.#/.#/#.', '"': '#.#/#.#', '-': '4###', '–': '4####', '—': '4######', '+': '2..#../..#../#####/..#../..#..', '−': '4#####', '=': '3####/..../####', '×': '2#...#/.#.#./..#../.#.#./#...#', '÷': '2..#../...../#####/...../..#..', '·': '4#', '…': '6#.#.#',
  '/': '...#/...#/..#./..#./.#../.#../#...', '(': '.#/#./#./#./#./#./.#', ')': '#./.#/.#/.#/.#/.#/#.', '%': '##..#/##..#/...#./..#../.#.../#..##/#..##', '°': '.#./#.#/.#.', '«': '2..#..#/.#..#./#..#../.#..#./..#..#', '»': '2#..#../.#..#./..#..#/.#..#./#..#..', '²': '##./..#/.#./###', '³': '###/.##/..#/##.', '√': '...###/...#../...#../...#../#..#../.#.#../..#...', 'π': '2#####/.#.#./.#.#./.#.#./.#.##', '<': '2..#/.#./#../.#./..#', '>': '2#../.#./..#/.#./#..', '≤': '1..#/.#./#../.#./..#/###', '≥': '1#../.#./..#/.#./#../###', '&': '.##../#..#./#.#../.#.../#.#.#/#..#./.##.#', '*': '1#.#/.#./#.#', ' ': '',
};
const ACCENTS = { aigu: ['.#', '#.'], grave: ['#.', '.#'], circ: ['.#.', '#.#'], trema: ['...', '#.#'], cedille: ['.#', '#.'] };
const COMPOSES = { é: 'e aigu', è: 'e grave', ê: 'e circ', ë: 'e trema', à: 'a grave', â: 'a circ', î: 'ı circ', ï: 'ı trema', ô: 'o circ', û: 'u circ', ù: 'u grave', ü: 'u trema', ç: 'c cedille', É: 'E aigu', È: 'E grave', Ê: 'E circ', À: 'A grave', Â: 'A circ', Ç: 'C cedille', Î: 'I circ', Ô: 'O circ' };

const U = 100;
/** Un carré déborde un peu à droite : les traits verticaux prennent du corps. */
const GRAS = 22;
function cases(nom) {
  const d = DESSINS[nom];
  const haut = /^\d(?=[.#])/.test(d) && d.length > 1 ? Number(d[0]) : 0;
  const rangees = (haut ? d.slice(1) : d).split('/');
  const pris = [];
  rangees.forEach((r, j) => [...r].forEach((c, i) => c === '#' && pris.push([i, haut + j])));
  return { pris, largeur: Math.max(0, ...rangees.map((r) => r.length)) };
}
function glyphe(car) {
  if (car === ' ') return { pris: [], largeur: 3 };
  const compose = COMPOSES[car];
  if (!compose) return cases(car);
  const [base, accent] = compose.split(' ');
  const { pris, largeur } = cases(base);
  const a = ACCENTS[accent];
  const la = a[0].length;
  const majuscule = base !== base.toLowerCase();
  const x0 = Math.max(0, Math.floor((largeur - la) / 2)) + (accent === 'aigu' && largeur > 3 ? 1 : 0);
  const y0 = accent === 'cedille' ? 7 : majuscule ? -3 : -1;
  const decale = la > largeur ? Math.floor((la - largeur) / 2) : 0;
  return { pris: [...pris.map(([x, y]) => [x + decale, y]), ...a.flatMap((r, j) => [...r].flatMap((c, i) => (c === '#' ? [[x0 + i, y0 + j]] : [])))], largeur: Math.max(largeur, la) };
}

// Rectangles d'un glyphe : suites horizontales, réunies quand elles se superposent.
function rectangles(pris) {
  const la = new Set(pris.map(String));
  const suites = [];
  for (const [x, y] of pris) {
    if (la.has(`${x - 1},${y}`)) continue;
    let w = 1;
    while (la.has(`${x + w},${y}`)) w++;
    suites.push({ x, y, w, h: 1 });
  }
  suites.sort((a, b) => a.x - b.x || a.w - b.w || a.y - b.y);
  return suites.reduce((r, s) => {
    const d = r.at(-1);
    if (d && d.x === s.x && d.w === s.w && d.y + d.h === s.y) d.h++;
    else r.push(s);
    return r;
  }, []);
}

const caracteres = [...new Set([' ', ...Object.keys(DESSINS), ...Object.keys(COMPOSES)])].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
const codes = caracteres.map((c) => [c.codePointAt(0), c]);
// Espaces insécables, large et fine.
codes.push([0xa0, ' '], [0x202f, ' ']);
codes.sort((a, b) => a[0] - b[0]);
// Glyphe 0 : le carré vide des caractères inconnus.
const glyphes = [{ pris: [], largeur: 4 }, ...codes.map(([code, c]) => (code === 0x202f ? { pris: [], largeur: 1 } : glyphe(c)))];

const i16 = (v) => [(v >> 8) & 255, v & 255];
const i32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
const tag = (s) => [...s].map((c) => c.charCodeAt(0));

const glyf = [];
const loca = [0];
const hmtx = [];
let pointsMax = 0;
let contoursMax = 0;
for (const { pris, largeur } of glyphes) {
  const r = rectangles(pris);
  const carres = r.map(({ x, y, w, h }) => [x * U, (7 - y - h) * U, (x + w) * U + GRAS, (7 - y) * U]);
  let g = [];
  if (carres.length) {
    const [xs, ys] = [carres.flatMap((c) => [c[0], c[2]]), carres.flatMap((c) => [c[1], c[3]])];
    const points = carres.flatMap(([x1, y1, x2, y2]) => [[x1, y1], [x1, y2], [x2, y2], [x2, y1]]);
    g = [...i16(carres.length), ...i16(Math.min(...xs)), ...i16(Math.min(...ys)), ...i16(Math.max(...xs)), ...i16(Math.max(...ys)), ...carres.flatMap((_, i) => i16(i * 4 + 3)), ...i16(0), ...points.map(() => 1)];
    for (const k of [0, 1]) points.forEach((p, i) => g.push(...i16(p[k] - (i ? points[i - 1][k] : 0))));
    while (g.length % 4) g.push(0);
    pointsMax = Math.max(pointsMax, points.length);
    contoursMax = Math.max(contoursMax, carres.length);
  }
  for (const o of g) glyf.push(o);
  loca.push(glyf.length);
  hmtx.push(...i16(largeur * U + 120), ...i16(pris.length ? Math.min(...pris.map((p) => p[0])) * U : 0));
}

// cmap, format 4 : une plage par caractère (simple, et il y en a peu).
const plages = [...codes.map(([c], i) => [c, i + 1]), [0xffff, 0]];
const n = plages.length;
const p2 = 2 ** Math.floor(Math.log2(n));
const sous = [...i16(4), ...i16(16 + n * 8), ...i16(0), ...i16(n * 2), ...i16(p2 * 2), ...i16(Math.log2(p2)), ...i16(n * 2 - p2 * 2), ...plages.flatMap(([c]) => i16(c)), ...i16(0), ...plages.flatMap(([c]) => i16(c)), ...plages.flatMap(([c, g]) => i16((g - c) & 0xffff)), ...plages.flatMap(() => i16(0))];
const cmap = [...i16(0), ...i16(1), ...i16(3), ...i16(1), ...i32(12), ...sous];

const noms = [[1, 'Craie Pixel'], [2, 'Regular'], [4, 'Craie Pixel'], [6, 'CraiePixel']];
const textes = noms.map(([, t]) => [...t].flatMap((c) => i16(c.charCodeAt(0))));
let place = 0;
const name = [...i16(0), ...i16(noms.length), ...i16(6 + noms.length * 12), ...noms.flatMap(([id], i) => { const e = [...i16(3), ...i16(1), ...i16(0x409), ...i16(id), ...i16(textes[i].length), ...i16(place)]; place += textes[i].length; return e; }), ...textes.flat()];

const HAUT = 1000;
const BAS = 220;
const head = [...i32(0x10000), ...i32(0x10000), ...i32(0), ...i32(0x5f0f3cf5), ...i16(0x000b), ...i16(1000), ...i32(0), ...i32(0xe0000000), ...i32(0), ...i32(0xe0000000), ...i16(0), ...i16(-200), ...i16(800), ...i16(1000), ...i16(0), ...i16(8), ...i16(2), ...i16(1), ...i16(0)];
const hhea = [...i32(0x10000), ...i16(HAUT), ...i16(-BAS), ...i16(0), ...i16(800), ...i16(0), ...i16(0), ...i16(800), ...i16(1), ...new Array(14).fill(0), ...i16(glyphes.length)];
const maxp = [...i32(0x10000), ...i16(glyphes.length), ...i16(pointsMax), ...i16(contoursMax), ...i16(0), ...i16(0), ...i16(1), ...new Array(16).fill(0)];
const os2 = [...i16(4), ...i16(500), ...i16(400), ...i16(5), ...i16(0), ...new Array(20).fill(0), ...i16(0), ...new Array(10).fill(0), ...i32(3), ...i32(0), ...i32(0), ...i32(0), ...tag('CRAI'), ...i16(0x40), ...i16(codes[0][0]), ...i16(codes.at(-1)[0]), ...i16(HAUT), ...i16(-BAS), ...i16(0), ...i16(HAUT), ...i16(BAS), ...i32(1), ...i32(0), ...i16(500), ...i16(700), ...i16(0), ...i16(32), ...i16(1)];
const post = [...i32(0x30000), ...i32(0), ...i16(-150), ...i16(100), ...i32(1), ...i32(0), ...i32(0), ...i32(0), ...i32(0)];

const tables = { 'OS/2': os2, cmap, glyf, head, hhea, hmtx, loca: loca.flatMap(i32), maxp, name, post };
const somme = (o) => { let s = 0; for (let i = 0; i < o.length; i += 4) s = (s + (((o[i] ?? 0) << 24) | ((o[i + 1] ?? 0) << 16) | ((o[i + 2] ?? 0) << 8) | (o[i + 3] ?? 0))) >>> 0; return s; };
const tags = Object.keys(tables);
const nt = tags.length;
// La somme de contrôle de la police entière (dans « head »).
const t2 = 2 ** Math.floor(Math.log2(nt));
let decalage = 12 + nt * 16;
const entete = [...i32(0x10000), ...i16(nt), ...i16(t2 * 16), ...i16(Math.log2(t2)), ...i16(nt * 16 - t2 * 16), ...tags.flatMap((k) => { const e = [...tag(k), ...i32(somme(tables[k])), ...i32(decalage), ...i32(tables[k].length)]; decalage += Math.ceil(tables[k].length / 4) * 4; return e; })];
const totale = tags.reduce((s, k) => (s + somme(tables[k])) >>> 0, somme(entete));
const sommes = Object.fromEntries(tags.map((k) => [k, somme(tables[k])]));
head.splice(8, 4, ...i32((0xb1b0afba - totale) >>> 0));

// WOFF : les mêmes tables, compressées une par une.
const morceaux = tags.map((k) => { const brut = Buffer.from(tables[k]); const z = deflateSync(brut, { level: 9 }); return { k, brut, z: z.length < brut.length ? z : brut }; });
let ici = 44 + nt * 20;
const index = morceaux.flatMap(({ k, brut, z }) => { const e = [...tag(k), ...i32(ici), ...i32(z.length), ...i32(brut.length), ...i32(sommes[k])]; ici += Math.ceil(z.length / 4) * 4; return e; });
const corps = Buffer.concat(morceaux.map(({ z }) => Buffer.concat([z, Buffer.alloc((4 - (z.length % 4)) % 4)])));
const woff = Buffer.concat([Buffer.from([...tag('wOFF'), ...i32(0x10000), ...i32(ici), ...i16(nt), ...i16(0), ...i32(decalage), ...i16(1), ...i16(0), ...new Array(20).fill(0), ...index]), corps]);
writeFileSync('public/polices/craie-pixel.woff', woff);
console.log(`craie-pixel.woff : ${codes.length} caractères, ${woff.length} octets`);
