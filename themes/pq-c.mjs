import { C, dot, mark, n } from '../lib/core.mjs';

// ------------------------------------------------ the quantum eavesdropper gets nothing
//
// Readings of one post from the adversary's side: someone recording the client's
// connection to Valkey, with a quantum computer to hand, and recovering nothing. What
// separates these from `pq-kex-*` is that the subject is what the listener gets, not
// the key the two ends agree.

const TITLE = 'Secure your Valkey clients with Post Quantum Cryptography';

// The client: an application window with a prompt in it, the same glyph as in
// `pq-key-exchange`, so a reader who has seen one sees the same client here.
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

// The connection both candidates share: the client on the left, the mark on the
// right, one lane between them carrying an even row of packets.
function connection(y, xC, xS, { pitch = 60, cw = 30, ch = 18 } = {}) {
  const wire = `M ${xC + 70} ${y} L ${xS - 75} ${y}`;
  const packets = [];
  for (let x = xC + 110; x + cw / 2 < xS - 84; x += pitch) {
    packets.push(`<rect x="${n(x - cw / 2)}" y="${n(y - ch / 2)}" width="${cw}" height="${ch}" rx="5"/>`);
  }
  return [
    `  <path d="${wire}" stroke="${C.cyanLt}" stroke-width="14" opacity="0.2" filter="url(#blur8)"/>`,
    `  <path d="${wire}" stroke="${C.cyanLt}" stroke-width="5" opacity="0.6"/>`,
    `  <g fill="${C.mint}" fill-opacity="0.85" stroke="${C.mint}" stroke-width="2">${packets.join('')}</g>`,
    `  <g>${client(xC, y)}</g>`,
    `  <circle cx="${xS}" cy="${y}" r="90" fill="url(#scrim)"/>`,
    `  <g>${mark(xS, y, 130)}</g>`,
  ];
}

// A. Idea: a probe driven at the client's connection to Valkey cannot get through.
// Focal: the ricochet, the probe's path turning back where it strikes the sleeve.
// The probe comes in along one leg of a V, strikes the sleeve, and leaves along the
// other, tumbling. Left touching the sleeve, a probe read as "injecting or
// extracting"; fanned from a quantum atom, the probes read as its legs; bent over
// flat, a hockey stick.
function pqcBounce() {
  const y = 580;
  const T = { x0: 640, x1: 1280, h: 124 };
  const top = y - T.h / 2;
  const hit = { x: 900, y: top - 6 };
  const from = { x: 660, y: 190 };
  const to = { x: 1110, y: 290 };
  // The probe: a tapered spike, point first, its point back toward the hit.
  const ax = hit.x - to.x;
  const ay = hit.y - to.y;
  const L = Math.hypot(ax, ay);
  const ux = ax / L;
  const uy = ay / L;
  const px = -uy;
  const py = ux;
  const len = 230;
  const W = 40;
  const tip = { x: to.x, y: to.y };
  const back = { x: tip.x - ux * len, y: tip.y - uy * len };
  const spike =
    `M ${n(tip.x)} ${n(tip.y)} L ${n(back.x + px * W / 2)} ${n(back.y + py * W / 2)} ` +
    `L ${n(back.x - px * W / 2)} ${n(back.y - py * W / 2)} Z`;
  const tilt = `rotate(-30 ${n(tip.x)} ${n(tip.y)})`;
  const path = `M ${from.x} ${from.y} L ${hit.x} ${hit.y} L ${n(to.x + ux * 30)} ${n(to.y + uy * 30)}`;
  const tube = `<rect x="${T.x0}" y="${top}" width="${T.x1 - T.x0}" height="${T.h}" rx="${T.h / 2}"`;
  return [
    `  ${tube} fill="${C.mint}" fill-opacity="0.07" stroke="${C.mint}" stroke-width="12" opacity="0.25" filter="url(#blur8)"/>`,
    `  ${tube} fill="none" stroke="${C.mint}" stroke-width="5" opacity="0.8"/>`,
    ...connection(y, 520, 1400),
    `  <path d="${path}" fill="none" stroke="${C.coral}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>`,
    `  <ellipse cx="${hit.x}" cy="${top}" rx="90" ry="14" fill="url(#h-ice)" opacity="0.9"/>`,
    `  ${dot(hit.x, top, 8, C.ice, 'ice', 1, 4)}`,
    `  <g transform="${tilt}">` +
      `<path d="${spike}" fill="${C.coral}" opacity="0.35" filter="url(#blur8)"/>` +
      `<path d="${spike}" fill="${C.coral}" fill-opacity="0.3" stroke="${C.coral}" stroke-width="6" stroke-linejoin="round"/>` +
      `</g>`,
  ].join('\n');
}

// B. Idea: an eavesdropper tapping the client's connection gets no signal.
// Focal: the eavesdropper's screen, filled with static.
// The tap bites the line with a clip, the way a wiretap is drawn, and its wire is a
// noise trace. Joined by a bare dot and a smooth cable, readers could not tell
// "corrupted, tapped, or debugging". Static inside an eye or a lens read as
// "encrypted data, noise, or a scan" and the eye or lens as a monitor or a filter.
function pqcNoSignal(r) {
  const y = 580;
  const S = { x: 1060, y: 262, w: 320, h: 210 };
  const J = { x: 680, y };
  const sx0 = S.x - S.w / 2;
  const sy0 = S.y - S.h / 2;
  const foot = S.y + S.h / 2 + 40;
  const snow = [];
  for (let i = 0; i < 1600; i++) {
    const x = sx0 + 16 + r() * (S.w - 32);
    const yy = sy0 + 16 + r() * (S.h - 32);
    const rad = 1.8 + r() * 2.6;
    const op = 0.25 + r() * 0.75;
    snow.push(`<circle cx="${n(x)}" cy="${n(yy)}" r="${n(rad)}" opacity="${n(op)}"/>`);
  }
  // The clip: two serrated jaws closing on the line from above and below, hinged at
  // the back, where the tap's wire leaves for the screen.
  const t = (-58 * Math.PI) / 180;
  const u = { x: Math.cos(t), y: Math.sin(t) };
  const pv = { x: -u.y, y: u.x };
  const len = 130;
  const B = { x: J.x + u.x * len, y: J.y + u.y * len };
  const pt = (d, w) => `${n(J.x + u.x * d + pv.x * w)} ${n(J.y + u.y * d + pv.y * w)}`;
  const jaw = (side) => {
    const teeth = [];
    for (let k = 0; k < 4; k++) {
      const d = 6 + k * 14;
      teeth.push(`L ${pt(d, side * 10)} L ${pt(d + 7, side * 4)}`);
    }
    return `M ${pt(0, side * 8)} ${teeth.join(' ')} L ${pt(62, side * 10)} L ${pt(len, side * 24)} L ${pt(len + 26, side * 24)}`;
  };
  const clip = `${jaw(1)} ${jaw(-1)} M ${pt(len, 24)} L ${pt(len, -24)}`;
  // The tap's wire is a noise trace, not a smooth cable: what comes up it is noise,
  // against the even row of packets the line itself carries.
  const c0 = { x: B.x + u.x * 26, y: B.y + u.y * 26 };
  const c1 = { x: B.x + u.x * 90, y: B.y + u.y * 90 };
  const c2 = { x: S.x - 160, y: foot + 30 };
  const c3 = { x: S.x, y: foot };
  const bez = (k, q) => (1 - q) ** 3 * c0[k] + 3 * (1 - q) ** 2 * q * c1[k] + 3 * (1 - q) * q * q * c2[k] + q ** 3 * c3[k];
  // Sampled at even arc length, so the trace's teeth are evenly spaced along it.
  const fine = [];
  for (let i = 0; i <= 400; i++) fine.push({ x: bez('x', i / 400), y: bez('y', i / 400) });
  const acc = [0];
  for (let i = 1; i < fine.length; i++) acc.push(acc[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y));
  const total = acc[acc.length - 1];
  const N = 48;
  const pts = [];
  let j = 0;
  for (let i = 0; i <= N; i++) {
    const want = (i / N) * total;
    while (j < fine.length - 2 && acc[j + 1] < want) j++;
    const a0 = fine[j];
    const a1 = fine[j + 1];
    const dl = Math.hypot(a1.x - a0.x, a1.y - a0.y) || 1;
    const amp = i === 0 || i === N ? 0 : (i % 2 ? 1 : -1) * (4 + r() * 20);
    pts.push(`${n(a0.x - ((a1.y - a0.y) / dl) * amp)} ${n(a0.y + ((a1.x - a0.x) / dl) * amp)}`);
  }
  const tap = `M ${pts.join(' L ')}`;
  return [
    `  <path d="${tap}" fill="none" stroke="${C.coral}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`,
    ...connection(y, 520, 1400),
    `  <path d="${clip}" fill="none" stroke="${C.coral}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`,
    `  <rect x="${sx0 - 40}" y="${sy0 - 40}" width="${S.w + 80}" height="${S.h + 80}" rx="50" fill="url(#h-ice)" opacity="0.35"/>`,
    `  <rect x="${sx0}" y="${sy0}" width="${S.w}" height="${S.h}" rx="18" fill="${C.ink}"/>`,
    `  <g fill="${C.ice}" filter="url(#blur3)" opacity="0.5">${snow.join('')}</g>`,
    `  <g fill="${C.ice}">${snow.join('')}</g>`,
    `  <rect x="${sx0}" y="${sy0}" width="${S.w}" height="${S.h}" rx="18" fill="none" stroke="${C.coral}" stroke-width="7" opacity="0.85"/>`,
    `  <path d="M ${S.x} ${S.y + S.h / 2} L ${S.x} ${foot} M ${S.x - 60} ${foot} L ${S.x + 60} ${foot}" stroke="${C.coral}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`,
  ].join('\n');
}

export const themes = [
  {
    name: 'pq-c-bounce',
    order: 70,
    seed: 92390,
    zoom: 1.2,
    center: [960, 480],
    captionScale: 1.35,
    title: TITLE,
    desc: 'A client application window on the left joined to the white Valkey hexagon mark on the right by one line carrying green packets inside a thin glowing green sleeve, and a coral spike that has come in along a dashed path from the upper left, struck the top of the sleeve in a small pale flash, and been thrown back up to the right, representing an attacker unable to get through to the client\'s connection.',
    motif: 'A probe thrown back off the sleeve around the connection',
    use: 'Post-quantum TLS, quantum-safe connections, client security',
    art: pqcBounce,
  },
  {
    name: 'pq-c-no-signal',
    order: 71,
    seed: 92380,
    zoom: 1.2,
    center: [960, 480],
    captionScale: 1.35,
    title: TITLE,
    desc: 'A client application window joined to the white Valkey hexagon mark by one line carrying an even row of green packets, and a coral clip biting into that line from above, its wire a jagged noise trace rising to a coral outlined screen whose picture is nothing but white static, representing an eavesdropper tapping the connection and getting no signal.',
    motif: 'A wiretap on the connection feeding a screen of static',
    use: 'Post-quantum TLS, eavesdropping, encrypted client connections',
    art: pqcNoSignal,
  },
];
