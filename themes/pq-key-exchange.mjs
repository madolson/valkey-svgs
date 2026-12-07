import { C, mark, n } from '../lib/core.mjs';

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

const TITLE = 'Secure your Valkey clients with Post Quantum Cryptography';

export const themes = [
  { name: 'pq-kex-swap', order: 41, seed: 91201, zoom: 1.12, center: [960, 485], title: TITLE, desc: 'Two large glowing green keys passing each other in opposite directions with short light trails behind their bows, the upper one holding an application window in its bow and heading right, the lower one holding the white Valkey hexagon mark and heading left, representing a client and the server trading keys to set up a post-quantum session.', art: pqKexSwap, motif: 'Two keys passing each other, one each way', use: 'Post-quantum key exchange, TLS handshakes, client security' },
  { name: 'pq-kex-mirror', order: 42, seed: 91203, zoom: 1.15, center: [960, 500], title: TITLE, desc: 'Two identical green keys hanging bit-down from the two ends of one glowing wire, the left holding an application window in its bow and the right holding the white Valkey hexagon mark, representing a client and the server arriving at the same post-quantum session key.', art: pqKexMirror, motif: 'The same key at both ends of one wire', use: 'Post-quantum key exchange, shared secrets, client security' },
];
