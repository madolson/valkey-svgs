import { C, dot, frameBox, mark, n } from '../lib/core.mjs';

// ------------------------------------------------------ post-quantum key exchange
//
// Two readings of one post: a Valkey client and the server agreeing a session key
// that a quantum adversary cannot recover. What separates both from
// `dual-cert-tls` is that the subject is the key the two ends arrive at, not which
// certificate the server presents. Mint is the post-quantum colour there and here.

// The key glyph, drawn around its bow centre pointing along +x, teeth hanging below
// the shaft. One outline path: the bow, the shaft and the cut bit are a single shape
// with one stroke weight, and the bow's hole is an evenodd subpath so whatever sits
// behind it shows through. `teeth` are depths in [0, 1] across equal slots of the bit.
function keyPath({ R, hole, s, len, bit, teeth, depth }) {
  const xa = Math.sqrt(R * R - s * s);
  const slot = bit / teeth.length;
  let d = `M ${n(xa)} ${n(-s)} L ${n(len)} ${n(-s)} L ${n(len)} ${n(s)}`;
  for (let i = teeth.length - 1; i >= 0; i--) {
    if (!teeth[i]) continue;
    const x1 = len - bit + (i + 1) * slot;
    const x0 = len - bit + i * slot;
    const y = s + teeth[i] * depth;
    d += ` L ${n(x1)} ${n(s)} L ${n(x1)} ${n(y)} L ${n(x0)} ${n(y)} L ${n(x0)} ${n(s)}`;
  }
  d += ` L ${n(xa)} ${n(s)}`;
  d += ` A ${n(R)} ${n(R)} 0 1 1 ${n(xa)} ${n(-s)} Z`;
  d += ` M ${n(hole)} 0 A ${n(hole)} ${n(hole)} 0 1 0 ${n(-hole)} 0 A ${n(hole)} ${n(hole)} 0 1 0 ${n(hole)} 0 Z`;
  return d;
}

// A lit key: a blurred pass of the same outline for the glow, then the body with a
// faint fill. (cx, cy) places the bow centre, `deg` turns the whole glyph and `flip`
// mirrors it across its own shaft, putting the teeth on the other side.
function key(cx, cy, deg, spec, { color = C.mint, sw = 8, glow = 0.35, flip = false } = {}) {
  const d = keyPath(spec);
  return (
    `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(deg)})${flip ? ' scale(1 -1)' : ''}">` +
    (glow ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(sw * 2.6)}" opacity="${glow}" filter="url(#blur8)" fill-rule="evenodd"/>` : '') +
    `<path d="${d}" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round" fill-rule="evenodd"/>` +
    `</g>`
  );
}

// The bow's hole, the same in every key here. The client's holds an application
// window and the server's holds the mark, so the two keys differ in who holds them
// and not in size. An empty bow blind-read as "unfinished" and "unassigned".
const HOLE = 84;
const MARK_H = 116;

// The client: an application window with a prompt in it, one stroke weight, sized to
// sit inside a bow's hole the way the mark does.
function client(cx, cy, color = C.cyanLt) {
  const w = 116;
  const h = 88;
  const x = -w / 2;
  const y = -h / 2;
  const sw = 7;
  return (
    `<g transform="translate(${n(cx)} ${n(cy)})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">` +
    `<rect x="${n(x)}" y="${n(y)}" width="${w}" height="${h}" rx="12"/>` +
    `<line x1="${n(x)}" y1="${n(y + 24)}" x2="${n(x + w)}" y2="${n(y + 24)}"/>` +
    `<path d="M ${n(x + 24)} ${n(y + 42)} L ${n(x + 42)} ${n(y + 56)} L ${n(x + 24)} ${n(y + 70)}"/>` +
    `<line x1="${n(x + 54)}" y1="${n(y + 70)}" x2="${n(x + 84)}" y2="${n(y + 70)}"/>` +
    `</g>`
  );
}

// Motion trails behind a bow, the one direction device in the swap. Without them the
// two keys blind-read as "a pair of related keys" and nothing about which way.
function trails(x, y, dir) {
  return [-46, 0, 46]
    .map((dy, i) => {
      const len = [150, 230, 150][i];
      const op = [0.42, 0.58, 0.42][i];
      return (
        `<line x1="${n(x)}" y1="${n(y + dy)}" x2="${n(x + dir * len)}" y2="${n(y + dy)}" ` +
        `stroke="${C.mint}" stroke-width="7" stroke-linecap="round" opacity="${op}"/>`
      );
    })
    .join('');
}

// A. Idea: the client and the server trade keys, one each way.
// Focal: the two keys, passing each other in opposite directions.
// The teeth face outward. Facing inward, the bits blind-read as about to interlock.
// Borderline at the gate: readers name "two keys, client and server, opposite ways",
// and only some of them commit to "exchange" over "pair" or "rotation".
function pqKexSwap() {
  const R = 150;
  const spec = (teeth) => ({ R, hole: HOLE, s: 28, len: 560, bit: 240, teeth, depth: 72 });
  const top = { x: 700, y: 360 };
  const bot = { x: 1220, y: 610 };
  return [
    `  <ellipse cx="${top.x + 200}" cy="${top.y}" rx="420" ry="220" fill="url(#h-mint)" opacity="0.34"/>`,
    `  <ellipse cx="${bot.x - 200}" cy="${bot.y}" rx="420" ry="220" fill="url(#h-mint)" opacity="0.34"/>`,
    `  <g>${trails(top.x - R - 28, top.y, -1)}${trails(bot.x + R + 28, bot.y, 1)}</g>`,
    `  ${key(top.x, top.y, 0, spec([0.85, 0.4, 1, 0.55, 0.9]), { flip: true })}`,
    `  ${key(bot.x, bot.y, 180, spec([0.6, 1, 0.35, 0.8, 0.45]), { flip: true })}`,
    `  <g>${client(top.x, top.y)}</g>`,
    `  <circle cx="${bot.x}" cy="${bot.y}" r="${HOLE}" fill="url(#scrim)"/>`,
    `  <g>${mark(bot.x, bot.y, MARK_H)}</g>`,
  ].join('\n');
}

// B. Idea: the client and the server end up holding the same key.
// Focal: the matched pair of keys, hanging from the two ends of one wire.
function pqKexMirror() {
  const y = 240;
  const xL = 640;
  const xR = 1280;
  const R = 130;
  const teeth = [0.8, 0.35, 1, 0.55, 0.9, 0.3];
  const spec = { R, hole: HOLE, s: 26, len: 470, bit: 240, teeth, depth: 66 };
  const wire = `M ${xL + R} ${y} L ${xR - R} ${y}`;

  return [
    `  <ellipse cx="${xL}" cy="${y + 220}" rx="230" ry="360" fill="url(#h-mint)" opacity="0.36"/>`,
    `  <ellipse cx="${xR}" cy="${y + 220}" rx="230" ry="360" fill="url(#h-mint)" opacity="0.36"/>`,
    `  <path d="${wire}" stroke="${C.cyanLt}" stroke-width="16" opacity="0.2" filter="url(#blur8)"/>`,
    `  <path d="${wire}" stroke="${C.cyanLt}" stroke-width="6" opacity="0.6"/>`,
    `  ${key(xL, y, 90, spec)}`,
    `  ${key(xR, y, 90, spec)}`,
    `  <g>${client(xL, y)}</g>`,
    `  <circle cx="${xR}" cy="${y}" r="${HOLE}" fill="url(#scrim)"/>`,
    `  <g>${mark(xR, y, MARK_H)}</g>`,
  ].join('\n');
}

// ------------------------------------------------------------- the lattice key
//
// One key, the server's, cut from a lattice. ML-KEM, the post-quantum key exchange,
// is built on lattice problems, so the key's material is a lattice of lit points
// rather than a solid. Six treatments of the same figure, for choosing between.
//
// Idea: Valkey's key. Every blind read of all six said "a key with the logo in its
// bow: access, security", and every one called the lattice decorative fill, so the
// lattice is detail that says post-quantum only to readers who already know.
// Focal: the key, the largest and only haloed thing in the frame.
//
// Placement is shared by the horizontal ones: centred left to right, its axis a
// little above the middle so the enlarged title fits under the bit, and the bow on
// the right where the title's blocks never reach.

const LK = {
  bow: [1250, 462],
  // Teeth cut deep: at a third of the depth a tooth is one lattice row, and one row
  // of points vanishes at banner size.
  spec: { R: 240, hole: 132, s: 70, len: 856, bit: 360, teeth: [1, 0.45, 0.9, 0.35, 0.8], depth: 130 },
  pitch: 30,
};

// Points of a triangular lattice in the key's own coordinates, so its rows run
// along the shaft. `world` maps a local point to the frame, for culling the field
// to what is visible.
function latticeAround({ bow, deg, flip, spec, pitch }, reach) {
  const t = (deg * Math.PI) / 180;
  const f = flip ? -1 : 1;
  const world = ([x, y]) => [bow[0] + x * Math.cos(t) - f * y * Math.sin(t), bow[1] + x * Math.sin(t) + f * y * Math.cos(t)];
  const h = (pitch * Math.sqrt(3)) / 2;
  const pts = [];
  for (let j = -Math.ceil(reach / h); j <= Math.ceil(reach / h); j++) {
    for (let i = -Math.ceil(reach / pitch) - 1; i <= Math.ceil(reach / pitch) + 1; i++) {
      const x = i * pitch + (j & 1 ? pitch / 2 : 0);
      const y = j * h;
      pts.push({ x, y, i, j, w: world([x, y]) });
    }
  }
  return { pts, world, h };
}

// The lattice key in one of its treatments.
//   inside   outline, lattice points inside it
//   field    the same, over a faint lattice that fills the frame
//   points   no outline at all: the key is only where the lattice is lit
//   mesh     outline, the lattice drawn as its triangulation inside it
function latticeKey(r, { mode, deg = 180, flip = true, bow = LK.bow, spec = LK.spec, pitch = LK.pitch, rad: dotR, frame }) {
  const d = keyPath(spec);
  const tf = `translate(${n(bow[0])} ${n(bow[1])}) rotate(${n(deg)})${flip ? ' scale(1 -1)' : ''}`;
  const field = mode === 'field' || mode === 'points';
  const reach = field ? 1500 : spec.len + 40;
  const { pts, h } = latticeAround({ bow, deg, flip, spec, pitch }, reach);
  const inFrame = ([x, y]) => x > frame.vx - 20 && x < frame.vx + frame.vw + 20 && y > frame.vy - 20 && y < frame.vy + frame.vh + 20;
  const near = (p) => p.x > -spec.R - pitch && p.x < spec.len + pitch && Math.abs(p.y) < spec.R + spec.depth + pitch;

  const out = [];
  out.push(`  <defs><clipPath id="lk-clip"><path d="${d}" clip-rule="evenodd"/></clipPath></defs>`);
  out.push(`  <ellipse cx="960" cy="${bow[1]}" rx="760" ry="330" fill="url(#h-mint)" opacity="0.3"/>`);

  if (field) {
    // The lattice the key is cut from, in the quiet register: small, cyan, and
    // jittered per point so it breathes instead of reading as graph paper.
    const dim = pts
      .filter((p) => inFrame(p.w))
      .map((p) => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="2.6" fill="${C.cyanLt}" opacity="${n(0.12 + r() * 0.16)}"/>`)
      .join('');
    out.push(`  <g transform="${tf}">${dim}</g>`);
  }

  const lit = pts.filter(near);
  if (mode === 'mesh') {
    // Each point joins its right-hand and two lower neighbours: every edge once.
    const seg = [];
    for (const p of lit) {
      const dx = p.j & 1 ? pitch / 2 : -pitch / 2;
      seg.push(`M ${n(p.x)} ${n(p.y)} L ${n(p.x + pitch)} ${n(p.y)}`);
      seg.push(`M ${n(p.x)} ${n(p.y)} L ${n(p.x + dx)} ${n(p.y + h)}`);
      seg.push(`M ${n(p.x)} ${n(p.y)} L ${n(p.x + dx + pitch)} ${n(p.y + h)}`);
    }
    out.push(
      `  <g transform="${tf}"><g clip-path="url(#lk-clip)"><path d="${seg.join(' ')}" fill="none" stroke="${C.mint}" stroke-width="2.2" opacity="0.6"/></g></g>`
    );
  }
  const rad = dotR ?? (mode === 'points' ? 6.4 : 5);
  const dots = lit.map((p) => dot(p.x, p.y, rad, C.mint, 'mint', n(0.55 + r() * 0.45), 2.4)).join('');
  out.push(`  <g transform="${tf}"><g clip-path="url(#lk-clip)">${dots}</g></g>`);

  if (mode !== 'points') {
    out.push(
      `  <g transform="${tf}">` +
        `<path d="${d}" fill="none" stroke="${C.mint}" stroke-width="20" opacity="0.3" filter="url(#blur8)" fill-rule="evenodd"/>` +
        `<path d="${d}" fill="${C.mint}" fill-opacity="0.06" stroke="${C.mint}" stroke-width="7" stroke-linejoin="round" fill-rule="evenodd"/>` +
        `</g>`
    );
  }
  out.push(`  <circle cx="${n(bow[0])}" cy="${n(bow[1])}" r="${spec.hole}" fill="url(#scrim)"/>`);
  out.push(`  <g>${mark(bow[0], bow[1], 184)}</g>`);
  return out.join('\n');
}

const TITLE = 'Secure your Valkey clients with Post Quantum Cryptography';

export const themes = [
  { name: 'pq-kex-swap', order: 41, seed: 91201, zoom: 1.12, center: [960, 485], title: TITLE, desc: 'Two large glowing green keys passing each other in opposite directions with short light trails behind their bows, the upper one holding an application window in its bow and heading right, the lower one holding the white Valkey hexagon mark and heading left, representing a client and the server trading keys to set up a post-quantum session.', art: pqKexSwap, motif: 'Two keys passing each other, one each way', use: 'Post-quantum key exchange, TLS handshakes, client security' },
  { name: 'pq-kex-mirror', order: 42, seed: 91203, zoom: 1.15, center: [960, 500], title: TITLE, desc: 'Two identical green keys hanging bit-down from the two ends of one glowing wire, the left holding an application window in its bow and the right holding the white Valkey hexagon mark, representing a client and the server arriving at the same post-quantum session key.', art: pqKexMirror, motif: 'The same key at both ends of one wire', use: 'Post-quantum key exchange, shared secrets, client security' },
  { name: 'pq-lattice-key', order: 44, seed: 91210, zoom: 1.1, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'One large glowing green key lying across the frame, its bow on the right holding the white Valkey hexagon mark, its body filled with an even triangular lattice of lit points, representing a post-quantum key built on lattice cryptography.', art: (r, _o, t) => latticeKey(r, { mode: 'inside', frame: frameBox(t) }), motif: 'A key whose body is a lit lattice', use: 'Post-quantum cryptography, ML-KEM, TLS, client security' },
  { name: 'pq-lattice-key-field', order: 45, seed: 91211, zoom: 1.1, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'One large glowing green key lying across a faint even lattice of points that fills the frame, the key cut from that lattice with its own points lit bright, its bow on the right holding the white Valkey hexagon mark, representing a post-quantum key built on lattice cryptography.', art: (r, _o, t) => latticeKey(r, { mode: 'field', frame: frameBox(t) }), motif: 'A key cut from a lattice that fills the frame', use: 'Post-quantum cryptography, ML-KEM, TLS, client security' },
  { name: 'pq-lattice-key-points', order: 46, seed: 91212, zoom: 1.1, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'A faint even lattice of points filling the frame, with a large key shape picked out of it by lighting its points bright green and nothing else, no outline, the white Valkey hexagon mark sitting in the key\'s bow, representing a post-quantum key built on lattice cryptography.', art: (r, _o, t) => latticeKey(r, { mode: 'points', frame: frameBox(t) }), motif: 'A key that exists only as lit points in a lattice', use: 'Post-quantum cryptography, ML-KEM, TLS, client security' },
  { name: 'pq-lattice-key-mesh', order: 47, seed: 91213, zoom: 1.1, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'One large glowing green key lying across the frame, its body a triangulated lattice of lit points joined by fine lines, its bow on the right holding the white Valkey hexagon mark, representing a post-quantum key built on lattice cryptography.', art: (r, _o, t) => latticeKey(r, { mode: 'mesh', frame: frameBox(t) }), motif: 'A key whose body is a triangulated lattice', use: 'Post-quantum cryptography, ML-KEM, TLS, client security' },
  { name: 'pq-lattice-key-diagonal', order: 48, seed: 91214, zoom: 1.1, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'One large glowing green key on a falling diagonal, its bow at the upper left holding the white Valkey hexagon mark and its bit reaching down to the right with the teeth cut along its upper edge, its body filled with an even triangular lattice of lit points, representing a post-quantum key built on lattice cryptography.', art: (r, _o, t) => latticeKey(r, { mode: 'inside', deg: 18, flip: true, bow: [700, 360], spec: { ...LK.spec, R: 220, hole: 124, len: 800 }, frame: frameBox(t) }), motif: 'A key whose body is a lit lattice, on a diagonal', use: 'Post-quantum cryptography, ML-KEM, TLS, client security' },
  { name: 'pq-lattice-key-coarse', order: 49, seed: 91215, zoom: 1.1, center: [960, 540], captionScale: 1.35, title: TITLE, desc: 'One large glowing green key lying across the frame, its body filled with a coarse triangular lattice of large lit points, its bow on the right holding the white Valkey hexagon mark, representing a post-quantum key built on lattice cryptography.', art: (r, _o, t) => latticeKey(r, { mode: 'inside', pitch: 46, rad: 8, frame: frameBox(t) }), motif: 'A key whose body is a coarse lit lattice', use: 'Post-quantum cryptography, ML-KEM, TLS, client security' },
];
