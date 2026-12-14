// Génère les SVG "fait main" du README avec Rough.js + texte converti en tracés (compatible GitHub)
import rough from 'roughjs';
import opentype from 'opentype.js';
import fs from 'fs';
import { execSync } from 'child_process';

const font = f => { const b = fs.readFileSync(`node_modules/@fontsource/${f}`); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const CAV = font('caveat/files/caveat-latin-700-normal.woff');
const CAV4 = font('caveat/files/caveat-latin-400-normal.woff');
const PH = font('patrick-hand/files/patrick-hand-latin-400-normal.woff');

const INK = '#1f1d1a', RED = '#d8343a', BLUE = '#3b7dd8', YEL = '#ffd84a';
let seed = 1;
const G = () => rough.generator();
const opt = o => ({ seed: seed++, roughness: 1.4, bowing: 1.2, stroke: INK, strokeWidth: 2, ...o });

function draw(d) {
  return G().toPaths(d).map(p =>
    `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
}
const rect = (x, y, w, h, o = {}) => draw(G().rectangle(x, y, w, h, opt(o)));
const line = (x1, y1, x2, y2, o = {}) => draw(G().line(x1, y1, x2, y2, opt(o)));
const circ = (x, y, d, o = {}) => draw(G().circle(x, y, d, opt(o)));
const ell = (x, y, w, h, o = {}) => draw(G().ellipse(x, y, w, h, opt(o)));
const curve = (pts, o = {}) => draw(G().curve(pts, opt(o)));
const poly = (pts, o = {}) => draw(G().polygon(pts, opt(o)));
const path = (d, o = {}) => draw(G().path(d, opt(o)));

// texte -> tracés ; align: 'start' | 'middle'
function txt(s, x, y, size, f = CAV, fill = INK, align = 'start') {
  if (align === 'middle') x -= f.getAdvanceWidth(s, size) / 2;
  return `<path d="${f.getPath(s, x, y, size).toPathData(2)}" fill="${fill}"/>`;
}
const width = (s, size, f = CAV) => f.getAdvanceWidth(s, size);

// flèche dessinée
function arrow(pts, o = {}) {
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 14;
  const h1 = [b[0] - L * Math.cos(ang - 0.5), b[1] - L * Math.sin(ang - 0.5)];
  const h2 = [b[0] - L * Math.cos(ang + 0.5), b[1] - L * Math.sin(ang + 0.5)];
  return curve(pts, o) + line(...b, ...h1, o) + line(...b, ...h2, o);
}
// surligneur
const hl = (x, y, w, h, c = YEL) => rect(x, y, w, h, { stroke: 'none', fill: c, fillStyle: 'zigzag', hachureGap: 4, fillWeight: 5, roughness: 2.2 });

// perso (PNG détouré, réduit)
execSync('python3 -c "from PIL import Image;im=Image.open(\'boss.png\');im.thumbnail((320,400));im.save(\'boss-s.png\')"');
const BOSS = 'data:image/png;base64,' + fs.readFileSync('boss-s.png').toString('base64');
const boss = (x, y, h) => `<image href="${BOSS}" x="${x}" y="${y}" height="${h}" width="${h * 0.8}"/>`;

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const out = {};
const save = (n, s) => { fs.mkdirSync('out', { recursive: true }); fs.writeFileSync(`out/${n}.svg`, s); out[n] = s; };

// ===================== CONCEPT 1 : CARNET DE BORD =====================
function seyes(w, h) {
  let s = `<rect width="${w}" height="${h}" fill="#fdfcf6"/>`;
  for (let y = 8; y < h; y += 8) s += `<line x1="0" x2="${w}" y1="${y}" y2="${y}" stroke="${y % 32 === 0 ? '#9fb7e6' : '#d7e2f5'}" stroke-width="${y % 32 === 0 ? 1 : .6}"/>`;
  for (let x = 32; x < w; x += 32) s += `<line y1="0" y2="${h}" x1="${x}" x2="${x}" stroke="#e3e9f6" stroke-width=".6"/>`;
  return s + line(78, -5, 78, h + 5, { stroke: RED, strokeWidth: 1.6, roughness: .6 });
}
save('carnet-header', svg(860, 320, seyes(860, 320)
  + hl(110 + width('Salut, moi c\'est ', 64) - 6, 68, width('Hérald', 64) + 12, 40)
  + txt('Salut, moi c\'est Hérald', 110, 100, 64)
  + txt('apprenti Business Data Architect @ Safran', 112, 150, 25, PH)
  + txt('élève ingé IA & Data Science à l\'UTC', 112, 182, 25, PH)
  + line(112, 200, 470, 204, { stroke: BLUE, strokeWidth: 1.5 })
  + txt('je transforme des tableaux Excel qui piquent', 112, 244, 30, CAV4, BLUE)
  + txt('en dashboards que les managers lisent vraiment.', 112, 276, 30, CAV4, BLUE)
  + boss(640, 34, 270)
  + txt('moi, un lundi matin', 545, 30, 24, CAV4, RED)
  + arrow([[600, 38], [640, 50], [668, 78]], { stroke: RED, strokeWidth: 1.6 })
));

function taped(x, y, w, h, rot, title, lines, doodle) {
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">`
    + rect(x + 4, y + 5, w, h, { stroke: 'none', fill: 'rgba(0,0,0,.08)', fillStyle: 'solid', roughness: .5 })
    + rect(x, y, w, h, { fill: '#fff', fillStyle: 'solid', strokeWidth: 1.4 })
    + rect(x + w / 2 - 38, y - 12, 76, 24, { stroke: 'none', fill: 'rgba(240,220,140,.75)', fillStyle: 'solid', roughness: .8 })
    + txt(title, x + 18, y + 48, 32)
    + line(x + 18, y + 58, x + 18 + width(title, 32), y + 60, { stroke: RED, strokeWidth: 2 })
    + lines.map((l, i) => txt(l, x + 18, y + 92 + i * 26, 21, PH)).join('')
    + doodle(x, y, w, h) + '</g>';
}
save('carnet-projets', svg(860, 360, seyes(860, 360)
  + txt('Mes projets', 110, 52, 44) + hl(108, 30, 180, 22, 'rgba(255,140,180,.5)')
  + taped(110, 90, 220, 210, -3, 'latex-template', ['mes modèles LaTeX :', 'CV, rapports UTC,', 'rapport Safran, slides'],
    (x, y, w, h) => rect(x + 150, y + 160, 40, 30, { strokeWidth: 1.4 }) + line(x + 156, y + 170, x + 184, y + 170, { strokeWidth: 1 }) + line(x + 156, y + 180, x + 176, y + 180, { strokeWidth: 1 }))
  + taped(355, 85, 220, 210, 2, 'second-herald', ['mon second brain :', 'mails, agenda, notes', 'récap de 20h'],
    (x, y, w, h) => circ(x + 170, y + 172, 40, { strokeWidth: 1.4 }) + curve([[x + 158, y + 172], [x + 168, y + 162], [x + 172, y + 180], [x + 182, y + 170]], { strokeWidth: 1.2 }))
  + taped(600, 92, 220, 210, -1.5, 'Power BI', ['reporting financier', 'et programmes @ Safran,', 'migration M3 vers SAP'],
    (x, y, w, h) => [10, 22, 16, 30].map((b, i) => rect(x + 140 + i * 14, y + 195 - b, 10, b, { fill: BLUE, fillStyle: 'hachure', hachureGap: 3, strokeWidth: 1 })).join(''))
  + txt('celui-là m\'a coûté 3 nuits', 330, 345, 24, CAV4, RED)
  + arrow([[325, 337], [270, 330], [240, 305]], { stroke: RED, strokeWidth: 1.6 })
));

function pencil(x, y, len, col, label) {
  return `<g transform="rotate(-8 ${x} ${y})">`
    + rect(x, y, len, 26, { fill: col, fillStyle: 'solid', strokeWidth: 1.6 })
    + poly([[x + len, y], [x + len + 30, y + 13], [x + len, y + 26]], { fill: '#f1d3a1', fillStyle: 'solid', strokeWidth: 1.6 })
    + poly([[x + len + 20, y + 8], [x + len + 30, y + 13], [x + len + 20, y + 18]], { fill: INK, fillStyle: 'solid', strokeWidth: 1 })
    + rect(x - 16, y, 16, 26, { fill: '#f3a0b0', fillStyle: 'solid', strokeWidth: 1.6 })
    + txt(label, x + 12, y + 20, 21, PH, '#111') + '</g>';
}
const stack = [['Python', '#ffd84a'], ['SQL', '#9fd3ff'], ['Power BI / DAX', '#ffc85c'], ['SAP', '#a8e6a1'], ['LaTeX', '#e9e9e9'], ['Vue.js', '#9ee6c5'], ['Node.js', '#cbe7a0'], ['Git', '#ffb199']];
save('carnet-trousse', svg(860, 300, seyes(860, 300)
  + txt('Ma trousse', 110, 52, 44)
  + path('M100 90 Q 430 60 800 95 L 795 270 Q 430 290 105 272 Z', { fill: '#2e3a59', fillStyle: 'cross-hatch', hachureGap: 7, strokeWidth: 2.2 })
  + line(110, 100, 790, 102, { stroke: '#c9ced9', strokeWidth: 3, roughness: 2 })
  + stack.map(([n, c], i) => pencil(140 + (i % 4) * 165, 140 + Math.floor(i / 4) * 66 + (i % 2) * 6, Math.max(95, width(n, 21, PH) + 28), c, n)).join('')
));

function sketchBars(x0, y0, data, col) {
  const max = Math.max(...data.map(d => d[1]));
  return data.map(([n, v], i) => {
    const y = y0 + i * 40, w = v / max * 420;
    return txt(n, x0, y + 22, 24, PH) + rect(x0 + 140, y + 4, w, 24, { fill: col, fillStyle: i % 2 ? 'cross-hatch' : 'hachure', hachureGap: 5, strokeWidth: 1.5 })
      + txt(v + ' %', x0 + 150 + w, y + 24, 24, CAV4, RED);
  }).join('');
}
const langs = [['Python', 38], ['DAX / SQL', 27], ['TeX', 18], ['JavaScript', 11], ['Autres', 6]];
save('carnet-stats', svg(860, 290, seyes(860, 290)
  + txt('Ce que je code (mis à jour tout seul)', 110, 52, 40)
  + sketchBars(115, 80, langs, BLUE)
));

// ===================== CONCEPT 2 : OUI BOSS =====================
const kraft = (w, h) => `<rect width="${w}" height="${h}" fill="#fbf6ec"/>`;
save('boss-header', svg(860, 340, kraft(860, 340)
  + rect(20, 20, 820, 300, { strokeWidth: 2.5, roughness: 1.8 })
  + txt('Le bureau du boss', 60, 100, 70)
  + hl(58, 118, 400, 14, 'rgba(216,52,58,.35)')
  + txt('Hérald N., Business Data Architect (apprenti)', 62, 165, 26, PH)
  + txt('Safran Electrical & Power  ·  UTC Génie Informatique', 62, 198, 22, PH, '#6b6458')
  // plaque nominative
  + poly([[70, 270], [100, 232], [380, 232], [410, 270]], { fill: '#c99a5e', fillStyle: 'solid', strokeWidth: 2 })
  + txt('HÉRALD · LE BOSS', 240, 262, 26, CAV, '#fff', 'middle')
  + line(30, 285, 830, 285, { strokeWidth: 3 })
  + boss(560, 20, 270)
  // bulle "Oui Boss"
  + ell(480, 236, 124, 56, { fill: '#fff', fillStyle: 'solid', strokeWidth: 1.8 })
  + curve([[538, 226], [565, 205], [585, 190]], { strokeWidth: 1.6 })
  + txt('Oui Boss !', 480, 246, 28, CAV, INK, 'middle')
));

function folder(x, y, n, name, lines, stamp, sc) {
  return rect(x + 4, y + 6, 240, 170, { stroke: 'none', fill: 'rgba(0,0,0,.1)', fillStyle: 'solid', roughness: .4 })
    + path(`M${x} ${y + 20} L${x + 20} ${y} L${x + 100} ${y} L${x + 115} ${y + 20} L${x + 240} ${y + 20} L${x + 240} ${y + 170} L${x} ${y + 170} Z`, { fill: '#f2cf7d', fillStyle: 'solid', strokeWidth: 1.8 })
    + txt('DOSSIER n°' + n, x + 18, y + 16, 18, PH, '#6b4d12')
    + txt(name, x + 16, y + 62, 32)
    + lines.map((l, i) => txt(l, x + 16, y + 92 + i * 24, 20, PH, '#3b2f1c')).join('')
    + `<g transform="rotate(-14 ${x + 175} ${y + 145})">` + ell(x + 175, y + 145, 116, 42, { stroke: sc, strokeWidth: 2.4 }) + txt(stamp, x + 175, y + 153, 24, CAV, sc, 'middle') + '</g>';
}
save('boss-dossiers', svg(860, 260, kraft(860, 260)
  + txt('Dossiers en cours', 30, 46, 42)
  + folder(30, 70, 1, 'latex-template', ['CV, rapports, slides', 'en LaTeX'], 'LIVRÉ', '#2c8a4b')
  + folder(310, 70, 2, 'second-herald', ['mon assistant perso', '(mails, agenda, récap)'], 'EN COURS', RED)
  + folder(590, 70, 3, 'Power BI', ['reporting Safran,', 'migration M3 vers SAP'], 'SECRET', '#5a4fd0')
));

function employee(cx, cy, name, col, i) {
  const say = ['Oui Boss', 'Oui Boss !', 'Tout de suite Boss', 'Oui Boss…'][i % 4];
  return circ(cx, cy, 86, { fill: col, fillStyle: 'hachure', hachureGap: 5, strokeWidth: 2 })
    + circ(cx - 14, cy - 8, 8, { fill: INK, fillStyle: 'solid', strokeWidth: 1 }) + circ(cx + 14, cy - 8, 8, { fill: INK, fillStyle: 'solid', strokeWidth: 1 })
    + curve([[cx - 16, cy + 14], [cx, cy + 24], [cx + 16, cy + 14]], { strokeWidth: 2 })
    + txt(name, cx, cy + 74, 26, CAV, INK, 'middle')
    + rect(cx - 70, cy - 108, 140, 38, { fill: '#fff', fillStyle: 'solid', strokeWidth: 1.4 })
    + txt(say, cx, cy - 82, 22, CAV4, INK, 'middle');
}
save('boss-equipe', svg(860, 290, kraft(860, 290)
  + txt('Mon équipe', 30, 46, 42) + txt('(ils ne disent jamais non)', 230, 46, 24, CAV4, '#6b6458')
  + [['Python', YEL], ['SQL', '#9fd3ff'], ['Power BI', '#ffc85c'], ['LaTeX', '#ddd'], ['Claude', '#f2a27c']]
    .map(([n, c], i) => employee(100 + i * 165, 175, n, c, i)).join('')
));

// ===================== CONCEPT 3 : TABLEAU DE POST-ITS =====================
function postit(x, y, rot, col, title, lines) {
  return `<g transform="rotate(${rot} ${x + 95} ${y + 90})">`
    + rect(x + 5, y + 6, 190, 175, { stroke: 'none', fill: 'rgba(0,0,0,.22)', fillStyle: 'solid', roughness: .4 })
    + rect(x, y, 190, 175, { fill: col, fillStyle: 'solid', strokeWidth: 1.2, stroke: '#5c4a2a' })
    + circ(x + 95, y + 12, 16, { fill: RED, fillStyle: 'solid', strokeWidth: 1.2 })
    + txt(title, x + 95, y + 58, 30, CAV, INK, 'middle')
    + lines.map((l, i) => txt(l, x + 95, y + 92 + i * 25, 21, PH, '#2a2620', 'middle')).join('') + '</g>';
}
save('postits-tableau', svg(860, 560,
  `<rect width="860" height="560" fill="#b9874d"/>`
  + rect(14, 14, 832, 532, { stroke: '#7a5427', strokeWidth: 8, fill: '#c99a5e', fillStyle: 'solid', roughness: 1 }) + Array.from({length:260},(_, i)=>`<circle cx="${30+((i*137)%800)}" cy="${30+((i*89+i*i*7)%500)}" r="${1+i%3}" fill="#a9773f" opacity=".6"/>`).join('')
  + `<rect x="30" y="30" width="420" height="80" fill="#fff" transform="rotate(-1.5 240 70)"/>`
  + txt('Hérald · le tableau', 50, 92, 56, CAV, INK)
  + postit(40, 140, -4, '#fff27a', 'Qui je suis', ['apprenti data architect', '@ Safran', 'ingé IA & Data, UTC'])
  + postit(290, 120, 3, '#ffb3cf', 'Projets', ['latex-template', 'second-herald', 'dashboards Power BI'])
  + postit(560, 150, -2, '#9fe0ff', 'Stack', ['Python · SQL · DAX', 'SAP · LaTeX', 'Vue.js · Node.js'])
  + postit(330, 345, -3, '#b8f29c', 'En ce moment', ['migration M3 vers SAP', 'rapport AE02', 'hackathon défense'])
  + postit(600, 360, 4, '#ffd59a', 'Me contacter', ['LinkedIn', 'herald45 sur GitHub', ''])
  + arrow([[230, 230], [262, 200], [292, 205]], { stroke: '#fff', strokeWidth: 3 })
  + arrow([[480, 230], [520, 250], [558, 240]], { stroke: '#fff', strokeWidth: 3 })
  + arrow([[420, 305], [430, 325], [425, 345]], { stroke: '#fff', strokeWidth: 3 })
  + boss(60, 330, 210)
  + txt('le boss', 150, 548, 26, CAV, '#fff', 'middle')
));

fs.writeFileSync('out/all.json', JSON.stringify(out));
console.log(Object.keys(out).map(k => k + ' ' + (out[k].length / 1024).toFixed(0) + 'k').join('\n'));

// ===================== VERSION FINALE =====================
// cadre de cahier : coins arrondis, ombre, spirale, bordure crayonnée
function notebook(name, w, h, inner) {
  const p = 14, W = w - 2 * p, H = h - 2 * p, r = 26, id = 'c' + name.replace(/\W/g, '');
  let rings = '';
  for (let y = p + 34; y < h - p - 20; y += 34)
    rings += `<circle cx="${p + 30}" cy="${y}" r="5.5" fill="#cfc9bb"/>`
      + curve([[p + 30, y], [p + 10, y - 6], [p - 6, y + 2], [p + 4, y + 9]], { stroke: '#6d6a64', strokeWidth: 2.6, roughness: .7 });
  const rr = `M${p + r} ${p} H${p + W - r} Q${p + W} ${p} ${p + W} ${p + r} V${p + H - r} Q${p + W} ${p + H} ${p + W - r} ${p + H} H${p + r} Q${p} ${p + H} ${p} ${p + H - r} V${p + r} Q${p} ${p} ${p + r} ${p} Z`;
  return svg(w, h, `<defs><clipPath id="${id}"><rect x="${p}" y="${p}" width="${W}" height="${H}" rx="${r}"/></clipPath>
<filter id="${id}s" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="3" dy="5" stdDeviation="5" flood-opacity=".18"/></filter></defs>
<rect x="${p}" y="${p}" width="${W}" height="${H}" rx="${r}" fill="#fdfcf6" filter="url(#${id}s)"/>
<g clip-path="url(#${id})">${seyes(w, h)}${inner}</g>`
    + path(rr, { strokeWidth: 2, roughness: .9 }) + rings);
}
// surligneur qui se dessine (animation SVG, fonctionne dans un README)
function hlAnim(id, x, y, w, h) {
  return `<defs><clipPath id="${id}"><rect x="${x - 4}" y="${y - 6}" width="0" height="${h + 12}"><animate attributeName="width" from="0" to="${w + 8}" begin="0.4s" dur="0.9s" fill="freeze"/></rect></clipPath></defs>`
    + `<g clip-path="url(#${id})">${hl(x, y, w, h)}</g>`;
}
const hx = 110 + width('Salut, moi c\'est ', 64) - 6;
save('final-header', notebook('fh', 860, 340,
  hlAnim('hla', hx, 68, width('Hérald', 64) + 12, 40)
  + txt('Salut, moi c\'est Hérald', 110, 100, 64)
  + txt('apprenti Business Data Architect @ Safran', 112, 150, 25, PH)
  + txt('élève ingé IA & Data Science à l\'UTC', 112, 182, 25, PH)
  + line(112, 200, 470, 204, { stroke: BLUE, strokeWidth: 1.5 })
  + txt('Je fais passer l\'industrie du papier au pixel.', 112, 262, 38, CAV, BLUE)
  + boss(630, 36, 262)
  + txt('moi, un lundi matin', 520, 46, 24, CAV4, RED)
  + arrow([[580, 54], [625, 62], [655, 88]], { stroke: RED, strokeWidth: 1.6 })
  + txt('dessin : @P3ssion', 735, 316, 21, CAV4, '#6b6458', 'middle')
));

function agent(cx, cy, i, name, job, say, up) {
  const O = '#e8875f';
  const bw = width(say, 21, CAV4) + 26, by = up ? cy - 132 : cy - 100;
  return rect(cx - bw / 2, by, bw, 34, { fill: '#fff', fillStyle: 'solid', strokeWidth: 1.3 })
    + line(cx - 6, by + 34, cx - 2, cy - 48, { strokeWidth: 1.3 })
    + txt(say, cx, by + 24, 21, CAV4, INK, 'middle')
    + circ(cx, cy, 82, { fill: O, fillStyle: 'hachure', hachureGap: 5, strokeWidth: 2 })
    // casque d'agent
    + curve([[cx - 42, cy + 2], [cx - 38, cy - 34], [cx, cy - 50], [cx + 38, cy - 34], [cx + 42, cy + 2]], { strokeWidth: 2.6 })
    + rect(cx - 50, cy - 8, 12, 22, { fill: INK, fillStyle: 'solid', strokeWidth: 1 })
    + rect(cx + 38, cy - 8, 12, 22, { fill: INK, fillStyle: 'solid', strokeWidth: 1 })
    + curve([[cx + 44, cy + 14], [cx + 34, cy + 32], [cx + 16, cy + 30]], { strokeWidth: 1.6 })
    + circ(cx + 13, cy + 30, 7, { fill: INK, fillStyle: 'solid', strokeWidth: 1 })
    + circ(cx - 13, cy - 6, 8, { fill: INK, fillStyle: 'solid', strokeWidth: 1 }) + circ(cx + 13, cy - 6, 8, { fill: INK, fillStyle: 'solid', strokeWidth: 1 })
    + curve([[cx - 14, cy + 12], [cx, cy + 21], [cx + 12, cy + 13]], { strokeWidth: 2 })
    + txt(name, cx, cy + 74, 28, CAV, INK, 'middle')
    + txt(job, cx, cy + 98, 19, PH, BLUE, 'middle');
}
const agents = [
  ['Claude Data', 'SQL · DAX · Power BI', 'Oui Boss'],
  ['Claude Rédac', 'LaTeX · rapports', 'Oui Boss !'],
  ['Claude Code', 'Python · Vue.js', 'Tout de suite Boss'],
  ['Claude Mails', 'second brain', 'En brouillon Boss'],
  ['Claude Récap', 'le récap de 20h', 'Oui Boss…'],
];
save('final-agents', notebook('fa', 860, 380,
  txt('Mon équipe d\'agents Claude', 110, 66, 44)
  + txt('(ils ne disent jamais non)', 110 + width('Mon équipe d\'agents Claude ', 44), 66, 24, CAV4, '#6b6458')
  + agents.map(([n, j, s], i) => agent(170 + i * 145, 230, i + 1, n, j, s, i % 2 === 1)).join('')
));
fs.writeFileSync('out/all.json', JSON.stringify(out));
