import { C, arcPath, mark, n } from '../lib/core.mjs';

// ------------------------------------------------ before and after quantum
//
// The reason post-quantum key exchange exists: traffic sealed with classical key
// exchange today can be opened once a large quantum computer exists. Each banner
// here keeps both states in frame (DESIGN principle 13): violet is the classical
// seal, mint the post-quantum one, coral the quantum event that breaks the first.

const TITLE = 'Secure your Valkey clients with Post Quantum Cryptography';

// A. Idea: a quantum strike shatters the classical shell, and the post-quantum shell
// inside it still holds.
// Focal: the intact mint ring around the mark, where the beam stops.
// Closest existing theme is `security-shield-clean`, which says "Valkey is protected";
// this one says the old protection fails and the new one does not.
// Blind read: "A red projectile or beam strikes a teal-and-purple ringed hexagonal badge,
// shattering the outer purple ring into fragments, suggesting an attack or load being
// absorbed or deflected by a protected core." A second reader of the same crop got the
// strike and the fragments but did not say the inner ring held, so this is borderline.
// Thin rings with gaps read as a dashed ring; shards flung far read as debris unrelated
// to the ring; without the splash on the mint ring the beam read as breaking through.

// A piece of a thick ring between radii ri and ro, from angle a0 to a1, as a filled
// outline. `z0` and `z1` are angle offsets for points stepped across each end, which cut
// the end as a zigzag: a fracture, not the clean gap of a dashed line.
function piece(cx, cy, ri, ro, a0, a1, z0 = [], z1 = []) {
  const at = (rad, a) => `${n(cx + rad * Math.cos(a))} ${n(cy + rad * Math.sin(a))}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const step = (z, k) => ri + ((ro - ri) * (k + 1)) / (z.length + 1);
  let d = `M ${at(ri, a0)} A ${n(ri)} ${n(ri)} 0 ${large} 1 ${at(ri, a1)}`;
  z1.forEach((dz, k) => (d += ` L ${at(step(z1, k), a1 + dz)}`));
  d += ` L ${at(ro, a1)} A ${n(ro)} ${n(ro)} 0 ${large} 0 ${at(ro, a0)}`;
  for (let k = z0.length - 1; k >= 0; k--) d += ` L ${at(step(z0, k), a0 + z0[k])}`;
  return `${d} Z`;
}

function pqShell(r) {
  const cx = 1030;
  const cy = 380;
  const W = 40; // both shells, so they differ in state and not in weight
  const RIN = 152;
  const ROUT = 226;
  const deg = Math.PI / 180;
  const zig = () => [(r() - 0.5) * 0.05 + 0.05, -0.05 + (r() - 0.5) * 0.05, 0.04];
  const out = [];

  out.push(`  <circle cx="${cx}" cy="${cy}" r="300" fill="url(#h-mint)" opacity="0.3"/>`);

  // The classical shell: whole on the right, a hole blown through it on the left
  // where the beam comes in, and the pieces that filled the hole thrown back out.
  const ri = ROUT - W / 2;
  const ro = ROUT + W / 2;
  const open0 = 142 * deg;
  const open1 = 218 * deg;
  const shell = [];
  shell.push(`<path d="${piece(cx, cy, ri, ro, open1 - 2 * Math.PI, open0, zig(), zig())}" fill="${C.violet}" opacity="0.6"/>`);
  const cuts = [open0, open0 + (open1 - open0) * (0.3 + r() * 0.08), open0 + (open1 - open0) * (0.64 + r() * 0.08), open1];
  for (let i = 0; i < 3; i++) {
    const a0 = cuts[i] + 0.03;
    const a1 = cuts[i + 1] - 0.03;
    const mid = (a0 + a1) / 2;
    const f = 1 - Math.abs(mid - Math.PI) / ((open1 - open0) / 2);
    const push = 46 + 70 * f + r() * 16;
    const dir = mid + (mid - Math.PI) * 0.8 - (i === 1 ? 0.45 : 0); // the middle one clears the beam
    const turn = (i - 1 || (r() < 0.5 ? -1 : 1)) * (14 + r() * 14);
    const px = cx + Math.cos(mid) * ROUT;
    const py = cy + Math.sin(mid) * ROUT;
    shell.push(
      `<path d="${piece(cx, cy, ri, ro, a0, a1, zig(), zig())}" fill="${C.violet}" opacity="0.55" ` +
        `transform="translate(${n(Math.cos(dir) * push)} ${n(Math.sin(dir) * push)}) rotate(${n(turn)} ${n(px)} ${n(py)})"/>`
    );
  }
  // Smaller fragments of the same band, thrown furthest back along the beam.
  for (let i = 0; i < 4; i++) {
    const mid = Math.PI + (i - 1.5) * 0.17 + (r() - 0.5) * 0.06;
    const half = 0.05 + r() * 0.03;
    const push = 150 + r() * 90;
    const dir = mid + (mid - Math.PI) * 1.4;
    const px = cx + Math.cos(mid) * ROUT;
    const py = cy + Math.sin(mid) * ROUT;
    shell.push(
      `<path d="${piece(cx, cy, ri + 6, ro - 6, mid - half, mid + half, [(r() - 0.5) * 0.1], [(r() - 0.5) * 0.1])}" fill="${C.violet}" opacity="0.45" ` +
        `transform="translate(${n(Math.cos(dir) * push)} ${n(Math.sin(dir) * push)}) rotate(${n((r() - 0.5) * 90)} ${n(px)} ${n(py)})"/>`
    );
  }
  out.push(`  <g>${shell.join('')}</g>`);

  // The beam: one coral strike from the left, through the hole, stopped dead on the
  // mint shell.
  const hx = cx - RIN - W / 2;
  const tx = 250;
  const hw = 16;
  const beam = `M ${tx} ${cy - 2} L ${n(hx)} ${cy - hw} L ${n(hx)} ${cy + hw} L ${tx} ${cy + 2} Z`;
  out.push(
    `  <linearGradient id="pqa-beam" gradientUnits="userSpaceOnUse" x1="${tx}" y1="0" x2="${n(hx)}" y2="0">` +
      `<stop offset="0" stop-color="${C.coral}" stop-opacity="0"/><stop offset="0.7" stop-color="${C.coral}" stop-opacity="0.75"/>` +
      `<stop offset="1" stop-color="${C.coral}" stop-opacity="1"/></linearGradient>`
  );
  out.push(`  <path d="${beam}" fill="url(#pqa-beam)"/>`);

  // Where it stops: the beam flattens against the shell's face and glances off it in
  // two short streaks, the cue that it was turned away rather than let through.
  const glance = [-1, 1].map((sgn, i) => {
    const ang = Math.PI + sgn * 1.2;
    const x1 = hx + Math.cos(ang) * 110;
    const y1 = cy + Math.sin(ang) * 110;
    return (
      `<linearGradient id="pqa-glance-${i}" gradientUnits="userSpaceOnUse" x1="${n(hx)}" y1="${cy}" x2="${n(x1)}" y2="${n(y1)}">` +
      `<stop offset="0" stop-color="${C.coral}" stop-opacity="0.9"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></linearGradient>` +
      `<line x1="${n(hx - 6)}" y1="${n(cy + sgn * 14)}" x2="${n(x1)}" y2="${n(y1)}" stroke="url(#pqa-glance-${i})" stroke-width="10" stroke-linecap="round"/>`
    );
  });
  out.push(`  <g>${glance.join('')}</g>`);

  // The post-quantum shell: whole, and the only lit thing in the frame.
  out.push(`  <circle cx="${cx}" cy="${cy}" r="${RIN}" fill="none" stroke="${C.mint}" stroke-width="${W * 1.8}" opacity="0.35" filter="url(#blur8)"/>`);
  out.push(`  <circle cx="${cx}" cy="${cy}" r="${RIN}" fill="none" stroke="${C.mint}" stroke-width="${W}"/>`);
  out.push(`  <path d="${arcPath(cx, cy, RIN + W / 2 + 7, Math.PI - 0.3, Math.PI + 0.3)}" fill="none" stroke="${C.coral}" stroke-width="9" stroke-linecap="round"/>`);
  out.push(`  <circle cx="${cx}" cy="${cy}" r="${RIN - W / 2}" fill="url(#scrim)"/>`);
  out.push(`  <g>${mark(cx, cy, 150)}</g>`);
  return out.join('\n');
}

// B. Idea: the same quantum wave that breaks a classical connection open leaves the
// post-quantum one sealed, its data still inside.
// Focal: the mint tube, unbroken where it crosses the coral wave. Both blind reads
// landed on the wave first, as the only warm colour, and then followed it to the tubes.
// Blind read: "Two parallel data streams run left to right, and a red wavy line cutting
// across them leaves one stream intact while the other breaks into scattered, drifting
// fragments."
function pqTunnel(r) {
  const yPq = 272;
  const yCl = 500;
  const half = 38; // wall offset from the tube's axis
  const xf = 960; // the wave
  const pitch = 104;
  const pk = { w: 52, h: 24 };
  const out = [];

  const packet = (x, y, op, deg = 0) =>
    `<rect x="${n(x - pk.w / 2)}" y="${n(y - pk.h / 2)}" width="${pk.w}" height="${pk.h}" rx="${pk.h / 2}" ` +
    `fill="${C.cyanLt}" opacity="${n(op)}"${deg ? ` transform="rotate(${n(deg)} ${n(x)} ${n(y)})"` : ''}/>`;
  const walls = (y, x0, x1, color, sw, op) =>
    `<path d="M ${x0} ${y - half} L ${x1} ${y - half} M ${x0} ${y + half} L ${x1} ${y + half}" fill="none" stroke="${color}" stroke-width="${sw}" opacity="${op}"/>`;

  out.push(`  <ellipse cx="960" cy="${yPq}" rx="900" ry="150" fill="url(#h-mint)" opacity="0.28"/>`);

  // The classical tube: whole up to the wave, then its walls in pieces flung off the
  // axis and its packets spilling out of line, further the further past the wave.
  out.push(`  <g>${walls(yCl, 0, xf, C.violet, 9, 0.6)}</g>`);
  const shards = [];
  for (const side of [-1, 1]) {
    let x = xf + 6;
    while (x < 1720) {
      const len = 58 + r() * 50;
      const t = (x - xf) / 700;
      const dy = side * (8 + t * 150 * (0.6 + r() * 0.6));
      const turn = side * (6 + r() * 26) * Math.min(1, t * 2 + 0.3) * (r() < 0.5 ? -1 : 1);
      const op = Math.max(0.18, 0.6 - t * 0.38);
      const y = yCl + side * half + dy;
      shards.push(
        `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + len)}" y2="${n(y)}" stroke="${C.violet}" stroke-width="9" stroke-linecap="round" ` +
          `opacity="${n(op)}" transform="rotate(${n(turn)} ${n(x + len / 2)} ${n(y)})"/>`
      );
      x += len + 22 + r() * 30 + t * 40;
    }
  }
  out.push(`  <g>${shards.join('')}</g>`);
  const spill = [];
  for (let x = pitch / 2; x < 1920; x += pitch) {
    if (x < xf - pk.w) {
      spill.push(packet(x, yCl, 0.7));
    } else {
      const t = (x - xf) / 700;
      const dy = (r() - 0.5) * 2 * (30 + t * 200);
      spill.push(packet(x + (r() - 0.5) * 30, yCl + dy, Math.max(0.2, 0.7 - t * 0.4), (r() - 0.5) * 120));
    }
  }
  out.push(`  <g>${spill.join('')}</g>`);

  // The wave, drawn over the classical tube and under the post-quantum one.
  const pts = [];
  for (let y = 132; y <= 650; y += 6) pts.push(`${n(xf + 18 * Math.sin(((y - 132) / 84) * Math.PI * 2))} ${y}`);
  const wave = `M ${pts.join(' L ')}`;
  out.push(`  <path d="${wave}" fill="none" stroke="${C.coral}" stroke-width="18" opacity="0.2" filter="url(#blur8)"/>`);
  out.push(`  <path d="${wave}" fill="none" stroke="${C.coral}" stroke-width="8" stroke-linejoin="round" opacity="0.8"/>`);

  // The post-quantum tube: one piece end to end, packets in line.
  out.push(`  <g>${walls(yPq, 0, 1920, C.mint, 26, 0.5).replace('opacity', 'filter="url(#blur8)" opacity')}</g>`);
  out.push(`  <rect x="0" y="${yPq - half}" width="1920" height="${half * 2}" fill="${C.ink}" opacity="0.55"/>`);
  out.push(`  <g>${walls(yPq, 0, 1920, C.mint, 9, 1)}</g>`);
  const sealed = [];
  for (let x = pitch / 2; x < 1920; x += pitch) sealed.push(packet(x, yPq, 0.85));
  out.push(`  <g>${sealed.join('')}</g>`);
  return out.join('\n');
}

export const themes = [
  {
    name: 'pq-a-shell',
    order: 60,
    seed: 92101,
    zoom: 1.2,
    center: [960, 470],
    captionScale: 1.35,
    title: TITLE,
    desc: 'The white Valkey hexagon mark inside two concentric rings: the inner green ring whole and glowing, the outer purple ring blown open on the left with its broken pieces thrown back out, where one pink beam comes in from the left, passes through the hole and splashes against the inner ring, representing a quantum attack breaking classical encryption while the post-quantum layer still holds.',
    motif: 'A beam that shatters the outer shell and stops on the inner one',
    use: 'Post-quantum cryptography, hybrid key exchange, TLS, client security',
    art: pqShell,
  },
  {
    name: 'pq-a-tunnel',
    order: 61,
    seed: 92111,
    zoom: 1.15,
    center: [960, 470],
    captionScale: 1.35,
    title: TITLE,
    desc: 'Two horizontal tubes carrying rows of blue packets across the frame, crossed by one vertical pink wave: the upper green tube runs unbroken through the wave with its packets in line, while the lower purple tube breaks apart where it meets the wave, its walls flung off in pieces and its packets spilling out of line, representing a quantum break opening classical connections while post-quantum ones stay sealed.',
    motif: 'Two sealed tubes through one wave: the old one breaks, the new one holds',
    use: 'Post-quantum cryptography, harvest now decrypt later, TLS, client security',
    art: pqTunnel,
  },
];
