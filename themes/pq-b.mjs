import { C, mark, n } from '../lib/core.mjs';

// ------------------------------------------- post-quantum clients, sealed in transit
//
// Two readings of "Secure your Valkey clients with Post Quantum Cryptography" about what
// ML-KEM does for a connection rather than the key it produces: every client is
// protected, and the secret the server sends each one arrives sealed. The keys of
// `pq-kex-*` and the lattice of `pq-lattice-key-*` are deliberately absent. Closest
// existing theme is `client-ports`, six callers around the mark; that one says "many
// libraries, one protocol", these say "protected".
//
// Dropped on the way, at the blind read: each connection in its own mint sleeve read as
// "clients connect to one server" three times over, bare, with coral strikes on the
// walls ("inserts, blockers or rate limits"), and through a coral field the sleeves kept
// clear ("noise, traffic, load or decoration"). A tube is a pipe, not protection. Clients
// in glossy bubbles read as a hub with clients and the bubbles as decoration; a pill
// capsule read as a toggle; an orb in a cleared field read as an eye.

const TITLE = 'Secure your Valkey clients with Post Quantum Cryptography';

// The client: an application window with a prompt in it, copied from pq-key-exchange so
// the client reads the same in every banner for this post.
const CW = 116;
const CH = 88;
function client(cx, cy, color = C.cyanLt) {
  const x = -CW / 2;
  const y = -CH / 2;
  return (
    `<g transform="translate(${n(cx)} ${n(cy)})" fill="none" stroke="${color}" stroke-width="7" ` +
    `stroke-linecap="round" stroke-linejoin="round">` +
    `<rect x="${n(x)}" y="${n(y)}" width="${CW}" height="${CH}" rx="12" fill="${C.ink}" fill-opacity="0.35"/>` +
    `<line x1="${n(x)}" y1="${n(y + 24)}" x2="${n(x + CW)}" y2="${n(y + 24)}"/>` +
    `<path d="M ${n(x + 24)} ${n(y + 42)} L ${n(x + 42)} ${n(y + 56)} L ${n(x + 24)} ${n(y + 70)}"/>` +
    `<line x1="${n(x + 54)}" y1="${n(y + 70)}" x2="${n(x + 84)}" y2="${n(y + 70)}"/>` +
    `</g>`
  );
}

// A. Idea: every client of the server is locked.
// Focal: the six locked clients, each window the body of its own padlock.
// The shackle is mint, the post-quantum colour, and the same 7px weight as the window,
// so window and shackle read as one glyph. The six sit at equal angles on one ellipse
// around the mark; the lanes are cyan and quiet, saying only that each is connected.
function pqBLocked() {
  const mx = 960;
  const my = 405;
  const RX = 450;
  const RY = 215;
  const SR = 30; // shackle radius
  const lanes = [];
  const locks = [];
  for (let k = 0; k < 6; k++) {
    const a = (k * 60 * Math.PI) / 180;
    const bx = mx + RX * Math.cos(a);
    const by = my + RY * Math.sin(a) + 14;
    const d = Math.hypot(bx - mx, by - my);
    const ux = (bx - mx) / d;
    const uy = (by - my) / d;
    // Stop each lane the same distance short of its window's edge.
    const t = Math.min((CW / 2 + 14) / Math.abs(ux || 1e-9), (CH / 2 + 14) / Math.abs(uy || 1e-9));
    lanes.push(
      `<line x1="${n(mx + ux * 112)}" y1="${n(my + uy * 112)}" x2="${n(bx - ux * t)}" y2="${n(by - uy * t)}" ` +
        `stroke="${C.cyanLt}" stroke-width="6" opacity="0.6"/>`
    );
    const top = by - CH / 2;
    const shackle =
      `M ${n(bx - SR)} ${n(top + 2)} L ${n(bx - SR)} ${n(top - 22)} ` +
      `A ${SR} ${SR} 0 0 1 ${n(bx + SR)} ${n(top - 22)} L ${n(bx + SR)} ${n(top + 2)}`;
    locks.push(
      `<path d="${shackle}" fill="none" stroke="${C.mint}" stroke-width="22" opacity="0.3" filter="url(#blur8)"/>` +
        `<path d="${shackle}" fill="none" stroke="${C.mint}" stroke-width="7" stroke-linecap="round"/>` +
        client(bx, by)
    );
  }
  return [
    `  <ellipse cx="${mx}" cy="${my}" rx="640" ry="340" fill="url(#h-mint)" opacity="0.16"/>`,
    `  <g>${lanes.join('')}</g>`,
    `  <g>${locks.join('')}</g>`,
    `  <circle cx="${mx}" cy="${my}" r="120" fill="url(#scrim)"/>`,
    `  <g>${mark(mx, my, 170)}</g>`,
  ].join('\n');
}

// B. Idea: the server sends the client a secret sealed so only the client can open it.
// Focal: the sealed envelope in flight between them.
// Server to client is the ML-KEM direction: the client publishes the encapsulation key,
// the server seals a fresh secret against it. The run falls from the mark at upper left
// to the client at lower right, which is reading order and stays clear of the title. A
// gold seal blind-read as "signed or authenticated", a badge; a mint one reads as sealed.
function pqBSealed() {
  const M = [560, 300];
  const K = [1392, 636];
  const deg = (Math.atan2(K[1] - M[1], K[0] - M[0]) * 180) / Math.PI;
  const ux = Math.cos((deg * Math.PI) / 180);
  const uy = Math.sin((deg * Math.PI) / 180);
  const E = [(M[0] + K[0]) / 2, (M[1] + K[1]) / 2];
  const ew = 360;
  const eh = 236;
  const x0 = -ew / 2;
  const y0 = -eh / 2;
  const tipY = y0 + eh * 0.56;
  const body = `<rect x="${x0}" y="${y0}" width="${ew}" height="${eh}" rx="18"`;
  const flap = `M ${x0 + 9} ${y0 + 11} L 0 ${n(tipY)} L ${-x0 - 9} ${y0 + 11}`;
  // A wax seal: a softly scalloped disc with a ring pressed into it.
  const bumps = 8;
  const sr = 44;
  let seal = '';
  for (let i = 0; i <= bumps * 6; i++) {
    const a = (i / (bumps * 6)) * Math.PI * 2;
    const rr = sr + 3.4 * Math.cos(a * bumps);
    seal += `${i ? 'L' : 'M'} ${n(rr * Math.cos(a))} ${n(tipY + rr * Math.sin(a))} `;
  }
  seal += 'Z';
  // Motion trails behind it, on the server's side: the one direction device.
  const trail = [-62, 0, 62]
    .map((off, i) => {
      const back = ew / 2 + 40;
      const len = [120, 200, 120][i];
      const sx = E[0] - ux * back - uy * off;
      const sy = E[1] - uy * back + ux * off;
      return (
        `<line x1="${n(sx)}" y1="${n(sy)}" x2="${n(sx - ux * len)}" y2="${n(sy - uy * len)}" stroke="${C.mint}" ` +
        `stroke-width="7" stroke-linecap="round" opacity="${[0.4, 0.55, 0.4][i]}"/>`
      );
    })
    .join('');
  return [
    `  <ellipse cx="${n(E[0])}" cy="${n(E[1])}" rx="440" ry="290" fill="url(#h-mint)" opacity="0.26" transform="rotate(${n(deg)} ${n(E[0])} ${n(E[1])})"/>`,
    `  <line x1="${n(M[0] + ux * 100)}" y1="${n(M[1] + uy * 100)}" x2="${n(K[0] - ux * 72)}" y2="${n(K[1] - uy * 72)}" stroke="${C.cyanLt}" stroke-width="6" opacity="0.45"/>`,
    `  <g>${trail}</g>`,
    `  <g transform="translate(${n(E[0])} ${n(E[1])}) rotate(${n(deg)})">` +
      `${body} fill="none" stroke="${C.mint}" stroke-width="24" opacity="0.32" filter="url(#blur8)"/>` +
      `${body} fill="${C.ink}" fill-opacity="0.94" stroke="${C.mint}" stroke-width="8" stroke-linejoin="round"/>` +
      `<path d="${flap}" fill="none" stroke="${C.mint}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="${seal}" fill="${C.mint}"/>` +
      `<circle cx="0" cy="${n(tipY)}" r="${sr - 16}" fill="none" stroke="${C.ink}" stroke-width="6" opacity="0.55"/>` +
      `</g>`,
    `  <g>${client(K[0], K[1])}</g>`,
    `  <circle cx="${M[0]}" cy="${M[1]}" r="110" fill="url(#scrim)"/>`,
    `  <g>${mark(M[0], M[1], 160)}</g>`,
  ].join('\n');
}

export const themes = [
  {
    name: 'pq-b-locked',
    order: 65,
    seed: 92201,
    zoom: 1.15,
    center: [960, 520],
    captionScale: 1.35,
    title: TITLE,
    desc: 'The white Valkey hexagon mark at the centre with six application windows evenly spaced around it, each joined to it by a thin blue line, and each window wearing a glowing green padlock shackle on its top edge so that the window is the body of a padlock, representing every client of the server being locked with post-quantum protection.',
    motif: 'Every client a padlock: each window wears a shackle',
    use: 'Post-quantum TLS, client security, encrypted connections',
    art: pqBLocked,
  },
  {
    name: 'pq-b-sealed',
    order: 66,
    seed: 92202,
    zoom: 1.15,
    center: [960, 520],
    captionScale: 1.35,
    title: TITLE,
    desc: 'A large glowing green envelope closed with a green wax seal, tilted in flight along a line that falls from the white Valkey hexagon mark at the upper left to an application window at the lower right, short light trails behind it on the server side, representing the server sending a client a secret sealed so only that client can open it.',
    motif: 'A sealed envelope in flight from the server to a client',
    use: 'Post-quantum key encapsulation, ML-KEM, TLS handshakes, encryption in transit',
    art: pqBSealed,
  },
];
