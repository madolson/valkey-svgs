import { C, dot, mark, n } from '../lib/core.mjs';

// ------------------------------------------- a shared secret, without drawing a key
//
// Key exchange leaves the client and the server holding one secret built from both
// of their contributions, and the secret itself never crosses the wire. These draw
// that agreement with no key glyph, which is what separates them from `pq-kex-*`.

const TITLE = 'Secure your Valkey clients with Post Quantum Cryptography';

// The padlock the overlay reveals, one character per cell.
const LOCK = [
  '..XXXXX..',
  '.XX...XX.',
  '.X.....X.',
  '.X.....X.',
  'XXXXXXXXX',
  'XXXXXXXXX',
  'XXXX.XXXX',
  'XXXX.XXXX',
  'XXXXXXXXX',
];

// The client: an application window with a prompt in it, copied from
// `pq-key-exchange` so the client is the same glyph across this post's banners.
function client(cx, cy, color = C.cyanLt) {
  const w = 116;
  const h = 88;
  const x = -w / 2;
  const y = -h / 2;
  return (
    `<g transform="translate(${n(cx)} ${n(cy)})" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">` +
    `<rect x="${n(x)}" y="${n(y)}" width="${w}" height="${h}" rx="12"/>` +
    `<line x1="${n(x)}" y1="${n(y + 24)}" x2="${n(x + w)}" y2="${n(y + 24)}"/>` +
    `<path d="M ${n(x + 24)} ${n(y + 42)} L ${n(x + 42)} ${n(y + 56)} L ${n(x + 24)} ${n(y + 70)}"/>` +
    `<line x1="${n(x + 54)}" y1="${n(y + 70)}" x2="${n(x + 84)}" y2="${n(y + 70)}"/>` +
    `</g>`
  );
}

// A. Idea: the client and the server share one secret, and it exists only where their
// two contributions overlap.
// Focal: the padlock lit in the overlap of the two discs.
// Each disc is one side's contribution, noise on its own: hollow squares from the
// client, dots from the server, differing in shape and not in colour. The overlap
// holds only the padlock, each of its cells a square and a dot together. Drawn as two
// offset square sheets it blind-read as a lock in front of scrambled panels; as bare
// discs, as "data merged into a secure core" with nothing saying whose data.
function overlay(r) {
  const P = 30; // the one grid pitch both discs share
  const S = 21; // cell size
  const R = 300;
  const d = 260;
  const cx = 960;
  const cy = 540; // the frame's centre: the plain copy is the featured image
  const L = [cx - d / 2, cy];
  const Rt = [cx + d / 2, cy];
  const ends = [[cx - R + 0, cy], [cx + R, cy]];
  const dist = ([ox, oy], x, y) => Math.hypot(x - ox, y - oy);
  // Noise is kept off both outlines by a mark's reach plus a gap: a square's corner
  // with its stroke, a dot's radius.
  const offSq = (S / 2 + 1.5) * Math.SQRT2 + 8;
  const offDt = 6.5 + 8;
  const offLit = (S / 2 + 1.7) * Math.SQRT2 + 4; // the padlock fills the overlap, so a smaller gap
  const MARK_H = 176; // enlarged on review from 116, so the server reads at banner size
  const keep = [96, MARK_H * 0.73]; // noise kept clear of the client glyph and of the mark
  const clear = (x, y) => ends.every(([ex, ey], k) => Math.hypot(x - ex, y - ey) > keep[k]);

  // The figure, its box centred in the overlap. Lifted to put its body on the line the
  // client and the mark sit on, it read as sitting high in the overlap.
  const fw = LOCK[0].length;
  const fh = LOCK.length;
  const fig = (i, j) => LOCK[j + Math.floor(fh / 2)]?.[i + Math.floor(fw / 2)] === 'X';

  const squares = [];
  const dots = [];
  const lit = [];
  const litDots = [];
  let litOff = Infinity;
  const sq = (x, y, op) => `<rect x="${n(x - S / 2)}" y="${n(y - S / 2)}" width="${S}" height="${S}" rx="3"${op ? ` opacity="${n(op)}"` : ''}/>`;
  const dt = (x, y, op) => `<circle cx="${n(x)}" cy="${n(y)}" r="6.5"${op ? ` opacity="${n(op)}"` : ''}/>`;
  const span = Math.ceil((R + d) / P);
  for (let j = -span; j <= span; j++) {
    for (let i = -span; i <= span; i++) {
      const x = cx + i * P;
      const y = cy + j * P;
      const dA = dist(L, x, y);
      const dB = dist(Rt, x, y);
      const t = r();
      const op = 0.32 + r() * 0.24;
      if (fig(i, j)) {
        lit.push(sq(x, y)), litDots.push(dt(x, y));
        litOff = Math.min(litOff, R - offLit - dA, R - offLit - dB);
      } else if (t < 0.5 && clear(x, y)) {
        if (dA < R - offSq && dB > R + offSq) squares.push(sq(x, y, op));
        else if (dB < R - offDt && dA > R + offDt) dots.push(dt(x, y, op));
      }
    }
  }

  if (litOff < 0) throw new Error(`overlay: the padlock crosses an outline by ${n(-litOff)}`);

  return [
    `  <ellipse cx="${cx}" cy="${cy}" rx="220" ry="290" fill="url(#h-mint)" opacity="0.35"/>`,
    `  <g fill="${C.cyanLt}" fill-opacity="0.05" stroke="${C.cyanLt}" stroke-width="2.4" opacity="0.55"><circle cx="${L[0]}" cy="${cy}" r="${R}"/><circle cx="${Rt[0]}" cy="${cy}" r="${R}"/></g>`,
    `  <g fill="none" stroke="${C.cyanLt}" stroke-width="3">${squares.join('')}</g>`,
    `  <g fill="${C.cyanLt}">${dots.join('')}</g>`,
    `  <g fill="${C.mint}" stroke="${C.mint}" opacity="0.6" filter="url(#blur8)">${lit.join('')}</g>`,
    `  <g fill="${C.mint}" fill-opacity="0.12" stroke="${C.mint}" stroke-width="3.4">${lit.join('')}</g>`,
    `  <g fill="${C.mint}">${litDots.join('')}</g>`,
    `  <g>${client(ends[0][0], cy)}</g>`,
    `  <circle cx="${ends[1][0]}" cy="${cy}" r="${n(MARK_H * 0.72)}" fill="url(#scrim)"/>`,
    `  <g>${mark(ends[1][0], cy, MARK_H)}</g>`,
  ].join('\n');
}

// B. Idea: the client and the server reach the same secret by different routes.
// Focal: the one lit point both routes arrive at.
// The routes start apart and both arrive at the point from below, so neither reads as
// running through it to the other side. They differ in shape, not colour: one climbs
// in right-angled steps, the other winds. With the client and the mark drawn at the
// starts it blind-read as one path from the client over the point down to the server;
// with two winding routes, as "a path routed through one central hub".
function converge() {
  const A = [960, 250];
  const sw = 9;
  const L0 = [560, 655];
  const steps = [[0, -45], [90, 0], [0, -90], [100, 0], [0, -80], [110, 0], [0, -90], [100, 0], [0, -100]];
  let [x, y] = L0;
  let stepped = `M ${x} ${y}`;
  for (const [dx, dy] of steps) {
    x += dx;
    y += dy;
    stepped += ` L ${x} ${y}`;
  }
  const R0 = [1360, 655];
  const winding =
    `M ${R0[0]} ${R0[1]} C ${R0[0]} ${R0[1] - 130} 1190 590 1190 480 ` +
    `S 1040 420 1040 335 S ${A[0]} ${A[1] + 60} ${A[0]} ${A[1]}`;
  const route = (d) =>
    `<path d="${d}" fill="none" stroke="${C.cyanLt}" stroke-width="${sw * 2.6}" opacity="0.22" filter="url(#blur8)" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${C.cyanLt}" stroke-width="${sw}" opacity="0.75" stroke-linejoin="round" stroke-linecap="round"/>`;
  const start = ([sx, sy]) =>
    `<circle cx="${sx}" cy="${sy}" r="20" fill="${C.ink}" stroke="${C.cyanLt}" stroke-width="${sw}" stroke-opacity="0.9"/>`;

  return [
    `  <circle cx="${A[0]}" cy="${A[1]}" r="230" fill="url(#h-mint)" opacity="0.5"/>`,
    `  ${route(stepped)}`,
    `  ${route(winding)}`,
    `  ${start(L0)}${start(R0)}`,
    `  ${dot(A[0], A[1], 30, C.mint, 'mint', 1, 4)}`,
    `  <circle cx="${A[0]}" cy="${A[1]}" r="52" fill="none" stroke="${C.mint}" stroke-width="6" opacity="0.8"/>`,
  ].join('\n');
}

export const themes = [
  { name: 'pq-d-overlay', order: 75, seed: 92401, zoom: 1.25, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'Two overlapping circles, the left holding an application window among scattered hollow blue squares and the right holding the white Valkey hexagon mark among scattered blue dots, with a bright green padlock filling the overlap, each of its cells a square and a dot together, representing a client and a server sharing one secret that exists only where their contributions overlap.', art: overlay, motif: 'Two noise discs, client and server, whose overlap holds a padlock', use: 'Post-quantum key exchange, shared secrets, client security' },
  { name: 'pq-d-converge', order: 76, seed: 92431, zoom: 1.3, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'Two glowing blue routes climbing from two small hollow start points at the lower left and the lower right to one bright green ringed point at the top centre, the left route in right-angled steps and the right one winding, representing a client and a server reaching the same secret by different routes.', art: converge, motif: 'Two different routes from two starts arriving at one point', use: 'Post-quantum key exchange, shared secrets, client security' },
];
