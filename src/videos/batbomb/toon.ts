// Flat 2D Cartoon Cast & Effects Engine for Project X-Ray: The Bat Bomb 🦇💥
// True clone of the reference viral shorts channel (mromidev/claude-animated-shorts):
// - Superellipse bean heads (crown 1.75, jaw 2.3, chin taper -0.12, 8% side bulge, plum #241726 ink outline with 3:1 thick-thin ratio)
// - Adult proportions: 3.5 Head-Heights tall (legs 1.4 HH, torso 1.1 HH, bean silhouette)
// - Single-stroke stick limbs (5.8u leg, 5.2u arm, 5.5u ink-dot hands, 7.5u round-capped feet)
// - Directional lighting: soft radial crescent on face, smooth linear gradient on torso (1.0 -> 0.65)
// - 14-expression face library + dynamic gaze tracking + continuous natural 4-frame blinks + blinks across expression swaps
// - Breathing bob, weight-shift sway, and IK leg walk cycles

export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";

type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";

export type Outfit = {
  jacket: string;
  pants: string;
  boots: string;
  hat?: string | null;
  belt?: string | null;
  buttons?: string;
  sash?: string;
  moustache?: string;
  skin?: string;
  cap?: string;
  hair?: string;
  build?: Build;
  glasses?: boolean;
  tie?: string;
  collar?: string;
  epaulets?: boolean;
  medals?: boolean;
};

export type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) =>
    Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};

export const shade = (c: string, k: number) => mul(c, [k, k, k]);

export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16),
    B = parseInt(b.slice(1), 16);
  const ch = (s: number) =>
    Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};

/** Deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [
    cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
  ]);

const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];

const lerp2 = (a: P2, b: P2, t: number): P2 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2],
    out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      s = 1 - t;
    out.push([
      s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
      s * s * a[1] + 2 * s * t * c[1] + t * t * b[1],
    ]);
  }
  return out;
};

// -------------------------------------------------------------
// BATBOMB CHARACTER OUTFITS
// -------------------------------------------------------------
export const DENTIST_LAB: Outfit = {
  jacket: "#f2f4f8", // White lab coat
  pants: "#2d3238",  // Charcoal trousers
  boots: INK,
  hair: "#3a281c",   // Parted brown hair
  skin: SKIN,
  build: "adult",
  glasses: true,
  collar: "#ffffff",
};

export const DENTIST_TOURIST: Outfit = {
  jacket: "#c8b696", // Khaki safari jacket
  pants: "#9e8c6e",  // Khaki shorts/pants
  boots: INK,
  hat: "fedora",     // Safari fedora
  hair: "#3a281c",
  skin: SKIN,
  build: "adult",
  glasses: true,
};

export const PRESIDENT_FDR: Outfit = {
  jacket: "#20283a", // Navy Oval Office suit
  pants: "#18202e",
  boots: INK,
  tie: "#b82428",    // Silk red tie
  collar: "#ffffff",
  hair: "#d8dadf",   // Slicked grey hair
  skin: SKIN,
  build: "adult",
  glasses: true,
};

export const COLONEL: Outfit = {
  jacket: "#445034", // Olive-drab army tunic
  pants: "#2e3822",
  boots: INK,
  hat: "shako",      // Peaked officer cap with gold badge
  epaulets: true,
  medals: true,
  moustache: "#3c2a1c",
  skin: SKIN,
  build: "stout",
};

export const GENERAL: Outfit = {
  jacket: "#3a442b", // General's military coat
  pants: "#28301e",
  boots: INK,
  hat: "shako",
  epaulets: true,
  medals: true,
  moustache: "#281e14",
  skin: SKIN,
  build: "stout",
};

// -------------------------------------------------------------
// PEN 2D CANVAS DRAWING ENGINE
// -------------------------------------------------------------
export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;

  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
  }

  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot,
      a = r[0],
      cx = r[1],
      cy = r[2],
      dx = r.length > 3 ? r[3] : 0,
      dy = r.length > 4 ? r[4] : 0,
      c = Math.cos(a),
      s = Math.sin(a);
    return [
      cx + (x - cx) * c - (y - cy) * s + dx,
      cy + (x - cx) * s + (y - cy) * c + dy,
    ];
  }

  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => {
      const [x, y] = this.P(p[0], p[1]);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    if (close) g.closePath();
  }

  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g,
      w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (w) {
      g.lineWidth = w;
      g.strokeStyle = INK;
      g.lineJoin = "round";
      g.stroke();
    }
  }

  ell(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: string | null,
    ol?: number,
    a0 = 0,
    a1 = 360,
    rot = 0
  ) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }

  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round";
    g.lineJoin = "round";
    if (ink) {
      this.path(pts, false);
      g.strokeStyle = INK;
      g.lineWidth = w + 2 * this.ol * 0.9;
      g.stroke();
    }
    this.path(pts, false);
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.stroke();
  }

  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round";
    g.lineJoin = "round";
    this.path(pts, false);
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.stroke();
  }

  arc(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    a0: number,
    a1: number,
    w: number,
    fill = INK
  ) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) {
      pts.push([
        cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)),
        cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24)),
      ]);
    }
    this.stroke(pts, w, fill);
  }

  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath();
    this.g.arc(x, y, r, 0, Math.PI * 2);
    this.g.fillStyle = fill;
    this.g.fill();
  }

  clip(pts: P2[], fn: () => void) {
    const g = this.g;
    g.save();
    this.path(pts, true);
    g.clip();
    fn();
    g.restore();
  }

  /** Soft radial crescent shading on the side away from the light */
  shadedFill(
    pts: P2[],
    base: string,
    shadow: string,
    light: number,
    R: number,
    shift = 0.45,
    r0 = 1.05,
    r1 = 1.25
  ) {
    const g = this.g,
      n = pts.length;
    let cx = 0,
      cy = 0;
    for (const [x, y] of pts) {
      cx += x / n;
      cy += y / n;
    }
    const [gx, gy] = this.P(
      cx + Math.cos(light) * shift * R,
      cy + Math.sin(light) * shift * R
    );
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base);
    gr.addColorStop(r0 / r1, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    g.fillStyle = gr;
    g.fill();
  }

  /** Linear gradient across a shape along the light (torsos, coats) */
  gradFill(
    pts: P2[],
    base: string,
    shadow: string,
    light: number,
    flat = 0.22
  ) {
    const g = this.g,
      dx = Math.cos(light),
      dy = Math.sin(light),
      n = pts.length;
    let cx = 0,
      cy = 0,
      lo = Infinity,
      hi = -Infinity;
    for (const [x, y] of pts) {
      cx += x / n;
      cy += y / n;
      const d = x * dx + y * dy;
      lo = Math.min(lo, d);
      hi = Math.max(hi, d);
    }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)),
      [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base);
    gr.addColorStop(flat, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    g.fillStyle = gr;
    g.fill();
  }

  /** Thick-thin plum ink ring: w(θ) = w0 (1 + k cos(θ − thick)), weighted to shadow side */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0,
      cy = 0;
    for (const [x, y] of pts) {
      cx += x / n;
      cy += y / n;
    }
    const out: P2[] = [],
      inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n],
        b = pts[(i + 1) % n];
      let nx = b[1] - a[1],
        ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l;
      ny /= l;
      const h =
        0.5 *
        w0 *
        (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]);
      inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => {
      r.forEach(([x0, y0], i) => {
        const [x, y] = this.P(x0, y0);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      });
      g.closePath();
    };
    g.beginPath();
    trace(out);
    trace(inn.reverse());
    g.fillStyle = col;
    g.fill("evenodd");
  }

  band(
    pts: P2[],
    fill: string,
    w: number,
    rim: number,
    cap: CanvasLineCap = "butt"
  ) {
    const g = this.g;
    g.lineCap = cap;
    g.lineJoin = "round";
    this.path(pts, false);
    g.strokeStyle = INK;
    g.lineWidth = w + 2 * rim;
    g.stroke();
    this.path(pts, false);
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0 = 0,
  a1 = 360,
  rot = 0,
  n = 48
): P2[] => {
  const r = rad(rot),
    pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n),
      x = rx * Math.cos(a),
      y = ry * Math.sin(a);
    pts.push([
      cx + x * Math.cos(r) - y * Math.sin(r),
      cy + x * Math.sin(r) + y * Math.cos(r),
    ]);
  }
  return pts;
};

export const rrect = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number,
  n = 8
): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [
    [x1 - r, y0 + r, -90],
    [x1 - r, y1 - r, 0],
    [x0 + r, y1 - r, 90],
    [x0 + r, y0 + r, 180],
  ]) {
    for (let i = 0; i <= n; i++) {
      pts.push([
        cx + r * Math.cos(rad(a + (90 * i) / n)),
        cy + r * Math.sin(rad(a + (90 * i) / n)),
      ]);
    }
  }
  return pts;
};

const taper = (
  p: Pen,
  a: P2,
  b: P2,
  wa: number,
  wb: number,
  col = INK
) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy) || 1,
    nx = -dy / l,
    ny = dx / l;
  p.poly(
    [
      [a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2],
      [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
      [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2],
      [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2],
    ],
    col,
    0
  );
  p.dot(a[0], a[1], wa / 2, col);
  p.dot(b[0], b[1], wb / 2, col);
};

// -------------------------------------------------------------
// HEAD & BEAN CONTOURS
// -------------------------------------------------------------
export type Blob = {
  a: number;
  b: number;
  nTop: number;
  nBot: number;
  egg: number;
  asym: number;
  rot: number;
  noise: number;
  seed: number;
};

/** Superellipse bean: pointed crown 1.75 / full jaw 2.3, chin taper, side bulge, soft noise */
export const blobPts = (
  cx: number,
  cy: number,
  B: Blob,
  n = 72
): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map(
    (v) => v * Math.PI * 2
  );
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2,
      c = Math.cos(t),
      s = Math.sin(t),
      e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r =
      1 +
      B.noise *
        (Math.cos(2 * t + ph[0]) +
          0.7 * Math.cos(3 * t + ph[1]) +
          0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r,
      y = B.b * Y * r;
    pts.push([
      cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
      cy + x * Math.sin(B.rot) + y * Math.cos(B.rot),
    ]);
  }
  return pts;
};

export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a,
  b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
  nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym:
    (0.06 + 0.04 * rnd(seed, 5)) *
    (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)),
  noise: 0.008,
  seed,
});

export const thickAngle = (light: number) =>
  Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
export const DEF_LIGHT = rad(-120);

// -------------------------------------------------------------
// 14-EXPRESSION FACE LIBRARY
// -------------------------------------------------------------
export type Expr =
  | "neutral"
  | "stern"
  | "grin"
  | "laugh"
  | "whistle"
  | "nervous"
  | "shock"
  | "relief"
  | "relief_open"
  | "dazed"
  | "pained"
  | "smile"
  | "smile_closed"
  | "lick";

type EyeK =
  | "dot"
  | "small"
  | "lid"
  | "slit"
  | "happy"
  | "dash"
  | "squeeze"
  | "shock"
  | "shockHalf"
  | "spiral";

type MouthK =
  | "dash"
  | "frown"
  | "smirk"
  | "smile"
  | "smileWide"
  | "grin"
  | "laugh"
  | "o"
  | "O"
  | "wave"
  | "teeth"
  | "lick";

const FACE: Record<
  Expr,
  { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }
> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};

const halfLid = (k: EyeK): EyeK =>
  k === "dot" || k === "small"
    ? "lid"
    : k === "lid"
      ? "slit"
      : k === "shock"
        ? "shockHalf"
        : k;

const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral"
    ? "dash"
    : lid > 0
      ? halfLid(k)
      : k;

const lidOf = (b: boolean | number | undefined) =>
  b === true ? 1 : Number(b) || 0;

const eye = (
  p: Pen,
  kind: EyeK,
  x: number,
  ey: number,
  u: number,
  side: number,
  look: number,
  skin: string
) => {
  const lx = x + look * 3 * u,
    lw = 3.8 * u;
  switch (kind) {
    case "dot":
      p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
      break;
    case "small":
      p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
      break;
    case "lid":
      p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
      p.stroke(
        [
          [x - 9 * u, ey - u],
          [x + 9 * u, ey - u],
        ],
        lw
      );
      break;
    case "slit":
      p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
      p.stroke(
        [
          [x - 9 * u, ey],
          [x + 9 * u, ey],
        ],
        lw
      );
      break;
    case "happy":
      p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
      break;
    case "dash":
      p.stroke(
        [
          [x - 8.5 * u, ey],
          [x + 8.5 * u, ey],
        ],
        lw
      );
      break;
    case "squeeze":
      p.stroke(
        [
          [x + 6 * u * side, ey - 5 * u],
          [x - 6 * u * side, ey],
          [x + 6 * u * side, ey + 5 * u],
        ],
        lw
      );
      break;
    case "shock":
    case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
      p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") {
        p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
        p.stroke(
          [
            [x - 11 * u, ey],
            [x + 11 * u, ey],
          ],
          2.6 * u
        );
      }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) {
        s.push([
          x + Math.cos(t * 0.9) * t * 0.55 * u,
          ey + Math.sin(t * 0.9) * t * 0.55 * u,
        ]);
      }
      p.stroke(s, 2.4 * u);
    }
  }
};

const dmouth = (
  p: Pen,
  mx: number,
  y: number,
  rx: number,
  ry: number,
  u: number,
  tongue = false
) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip(
    [
      [mx - rx, y],
      [mx + rx, y],
      [mx + rx, y + 3 * u],
      [mx - rx, y + 3 * u],
    ],
    () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180)
  );
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (
  p: Pen,
  kind: MouthK,
  mx: number,
  my: number,
  u: number,
  k = 1
) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash":
      p.stroke(
        [
          [mx - 5.5 * u * k, my],
          [mx + 5.5 * u * k, my - 0.8 * u],
        ],
        mw
      );
      break;
    case "frown":
      p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
      break;
    case "smirk":
      p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
      break;
    case "smile":
      p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
      break;
    case "smileWide":
      p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
      break;
    case "grin":
      dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
      break;
    case "laugh":
      dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
      break;
    case "o":
      p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
      break;
    case "O":
      p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
      break;
    case "wave": {
      const s: P2[] = [];
      for (let i = 0; i <= 12; i++) {
        s.push([
          mx - 9 * u * k + i * 1.5 * u * k,
          my + 1.5 * u * Math.sin(i * 1.3),
        ]);
      }
      p.stroke(s, 3 * u);
      break;
    }
    case "teeth":
      p.poly(
        [
          [mx - 12 * u * k, my - 4 * u],
          [mx + 12 * u * k, my - 4 * u],
          [mx + 11 * u * k, my + 4 * u],
          [mx - 11 * u * k, my + 4 * u],
        ],
        WHITE,
        3 * u
      );
      for (const j of [-1, 0, 1]) {
        p.stroke(
          [
            [mx + j * 6 * u * k, my - 4 * u],
            [mx + j * 6 * u * k, my + 4 * u],
          ],
          1.5 * u
        );
      }
      break;
    case "lick":
      p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
      p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
      break;
  }
};

const faceFront = (
  p: Pen,
  cx: number,
  cy: number,
  W: number,
  expr: Expr,
  facing: number,
  look: number,
  lid: number,
  brim: boolean,
  skin: string,
  moustache?: string,
  glasses?: boolean,
  stout = false
) => {
  const u = W / 100,
    F = FACE[expr],
    fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u,
    ey = cy;

  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(
      F.eye[(facing ? side === facing : side > 0) ? 1 : 0],
      lid
    );
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow,
      by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") {
      p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    } else {
      taper(
        p,
        [x - side * 8.5 * u, by + dI * u],
        [x + side * 8.5 * u, by + dO * u],
        5 * u,
        2.5 * u
      );
    }
  }

  // Round wire spectacles (Dentist, President)
  if (glasses) {
    for (const side of [-1, 1]) {
      const x = fx + side * ex;
      p.ell(x, ey, 14 * u, 14 * u, null, 2.0 * u);
    }
    p.stroke(
      [
        [fx - 3 * u, ey],
        [fx + 3 * u, ey],
      ],
      2.0 * u
    );
  }

  const mx = cx + 8 * u * facing,
    my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);

  if (moustache) {
    for (const s of [-1, 1]) {
      taper(
        p,
        [mx + s * 1.5 * u, cy + 12.5 * u],
        [
          mx + s * (stout ? 19 : 15) * u,
          cy + (stout ? 10.5 : 15) * u,
        ],
        stout ? 5.5 * u : 4.5 * u,
        1.6 * u,
        moustache
      );
    }
  }

  if (expr === "nervous") {
    p.ell(
      cx + 40 * u * (facing || 1),
      cy - 22 * u,
      3 * u,
      5 * u,
      "#9fd4ff",
      2 * u
    );
  }
};

const faceSide = (
  p: Pen,
  hx: number,
  hy: number,
  W: number,
  expr: Expr,
  lid: number,
  brim: boolean,
  skin: string,
  moustache?: string,
  glasses?: boolean,
  stout = false
) => {
  const u = W / 100,
    F = FACE[expr],
    ex = hx + 27 * u,
    ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);

  if (glasses) {
    p.ell(ex, ey, 14 * u, 14 * u, null, 2.0 * u);
    p.stroke(
      [
        [ex - 14 * u, ey],
        [hx, ey],
      ],
      2.0 * u
    );
  }

  const by = ey - (brim ? 17 : 20) * u,
    [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") {
    p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  } else {
    taper(
      p,
      [ex + 8 * u, by + dI * u],
      [ex - 7 * u, by - u + dO * u],
      5 * u,
      2.5 * u
    );
  }

  p.stroke(
    [
      [hx + 44 * u, hy + 4 * u],
      [hx + 47.5 * u, hy + 9 * u],
      [hx + 43 * u, hy + 10 * u],
    ],
    3 * u
  );
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);

  if (moustache) {
    taper(
      p,
      [hx + 41 * u, hy + 13.5 * u],
      [hx + 25 * u, hy + (stout ? 11.5 : 16) * u],
      stout ? 5.5 * u : 4.5 * u,
      1.6 * u,
      moustache
    );
  }

  if (expr === "nervous") {
    p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
  }
};

// -------------------------------------------------------------
// HATS & HAIR
// -------------------------------------------------------------
const hatBehind = (
  p: Pen,
  o: Outfit,
  H: Blob,
  cx: number,
  hc: number,
  light: number,
  thick: number,
  ow: number,
  side: boolean
) => {
  // Empty behind pass for standard military/fedora hats
};

const hatOn = (
  p: Pen,
  o: Outfit,
  hp: P2[],
  H: Blob,
  cx: number,
  hc: number,
  light: number,
  seed: number,
  facing: number,
  side: boolean
) => {
  const W = 2 * H.a,
    HH = 2 * H.b,
    u = W / 100,
    crown = hc - H.b,
    ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      base.push([
        cx + wb * (2 * t - 1),
        yb + 3 * u * (1 - (2 * t - 1) ** 2),
      ]);
    }
    return base;
  };

  if (o.hat === "shako") {
    // Peaked military officer cap
    const yb = crown + 0.28 * HH,
      ht = 0.52 * HH,
      wb = 46 * u,
      wt = 52 * u;
    const body = R([
      ...sag(yb, wb).reverse(),
      [cx - wt, yb - ht],
      [cx + wt, yb - ht],
    ]);
    p.shadedFill(body, o.jacket, mul(o.jacket, SH_FELT), light, wt, 0.4);
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(
        R([
          [cx + 36 * u, yb - 1 * u],
          [cx + 60 * u, yb + 8 * u],
          [cx + 34 * u, yb + 6 * u],
        ]),
        "#16171b",
        2.5 * u
      );
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 6 * u, 6 * u, "#d4af37", 2.0 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 36 * u, 0.05 * HH, "#16171b", 2.5 * u, 0, 180, deg); // visor peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, "#d4af37", 2 * u, 0, 360, deg); // gold insignia
    }
  } else if (o.hat === "fedora") {
    // Tourist safari fedora
    const yb = crown + 0.22 * HH,
      ht = 0.5 * HH,
      wb = 44 * u,
      wt = 40 * u,
      col = "#d8c8a0";
    const body = R([
      ...sag(yb, wb).reverse(),
      [cx - wt, yb - ht + 4 * u],
      [cx, yb - ht + 8 * u],
      [cx + wt, yb - ht + 4 * u],
    ]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () =>
      p.band(
        R([
          [cx - wt - 5 * u, yb - 0.08 * HH],
          [cx + wt + 5 * u, yb - 0.08 * HH],
        ]),
        "#3d3222",
        0.08 * HH,
        1.2 * u
      )
    );
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 2 * u]])[0];
    p.ell(
      bx,
      by,
      54 * u,
      0.06 * HH,
      shade(col, 0.95),
      ow,
      0,
      360,
      (a * 180) / Math.PI
    );
  } else if (o.hair) {
    // Stylized slicked or parted hair
    const cut = crown + 0.38 * HH;
    const keep = (x: number, y: number) =>
      y < cut || (side && x < cx - 6 * u && y < hc + 0.42 * H.b);
    const n = hp.length,
      startIdx = Math.max(
        0,
        hp.findIndex(
          ([x, y], i) =>
            keep(x, y) &&
            !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])
        )
      );
    const arc = [
      ...hp.slice(startIdx),
      ...hp.slice(0, startIdx),
    ]
      .filter(([x, y]) => keep(x, y))
      .map(
        ([x, y]) =>
          [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2
      );
    if (arc.length >= 3) {
      const [x0, y0] = arc[arc.length - 1],
        [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) {
        arc.push([
          x0 + ((x1 - x0) * i) / 6,
          y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0),
        ]);
      }
      p.shadedFill(arc, o.hair, mul(o.hair, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      const s = side ? -1 : facing || 1;
      p.stroke(
        [
          [cx + s * 10 * u, cut - 26 * u],
          [cx + s * 2 * u, cut - 10 * u],
        ],
        1.6 * u,
        shade(o.hair, 0.7)
      );
    }
  }
};

// -------------------------------------------------------------
// ADULT / STOUT BODY BUILD (3.5 HEAD HEIGHTS)
// -------------------------------------------------------------
const BUILD: Record<
  Build,
  { a: number; torso: number; legs: number; tw: number }
> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type PropAction =
  | null
  | "hold_bat"
  | "knuckles"
  | "write_letter"
  | "stamp"
  | "howl_belly"
  | "hands_head"
  | "arms_folded"
  | "ice_tray"
  | "wave";

export type FrontOpts = {
  phase?: number;
  expr?: Expr;
  mode?: "march" | "stroll" | "stand" | "sit";
  look?: number;
  blink?: boolean | number;
  lift?: number;
  prop?: PropAction;
  tilt?: number;
  headTilt?: number;
  light?: number;
  facing?: -1 | 0 | 1;
  seed?: number;
};

export type SideOpts = {
  phase?: number;
  expr?: Expr;
  mode?: "march" | "stroll" | "stand";
  blink?: boolean | number;
  stride?: number;
  light?: number;
  seed?: number;
  headTilt?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

// -------------------------------------------------------------
// FRONT VIEW: Universal 3.5 Head-Height Body
// -------------------------------------------------------------
export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const {
    phase = 0,
    expr = "neutral",
    mode = "stand",
    look = 0,
    blink = false,
    lift = 60,
    prop = null,
    tilt = 0,
    headTilt = 0,
    light = DEF_LIGHT,
    facing = 0,
    seed = 1,
  } = opts;

  const Bd = BUILD[o.build ?? "adult"],
    skin = o.skin ?? SKIN,
    two = Math.PI * 2,
    lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing),
    W = 2 * H.a,
    HH = 2 * H.b,
    u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH,
    sole = 975;

  // Body breathing / walking bob
  const bob =
    mode === "march"
      ? 0.025 * tall * Math.cos(2 * two * phase)
      : mode === "stroll"
        ? 0.015 * tall * Math.cos(2 * two * phase)
        : 0.008 * tall * Math.sin(phase * two); // subtle breathing

  const torsoBot =
    mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH,
    hc = chin - H.b,
    hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light),
    ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55),
    armCol = mix(o.jacket, INK, 0.5),
    footCol = o.boots;
  const legW = 5.8 * u,
    footW = 7.5 * u;

  // Legs & Feet
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY],
        k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH],
        f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(
        p,
        [f[0] - side * 2 * u, f[1]],
        [f[0] + side * 12 * u, f[1] - 5 * u],
        footW,
        footCol
      );
    }
  } else {
    const L =
      mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [
      [-1, 0],
      [1, 0.5],
    ] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u,
        fx = 300 + side * 22 * u,
        fy = sole - 4 * u - up;
      const k: P2 = [
        (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
        (hipY + fy) / 2 - up * 0.08,
      ];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(
        p,
        [fx - side * 3 * u, fy],
        [fx + side * 13 * u, fy + 0.5 * u],
        footW,
        footCol
      );
    }
  }

  // Upper body rotation (lean + sway)
  const sway =
    mode === "march"
      ? 1.6 * Math.sin(two * phase)
      : mode === "stroll"
        ? 1.0 * Math.sin(two * phase)
        : 0.6 * Math.sin(two * phase);
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;

  const T: Blob = {
    a: ((Bd.tw / 2) * W) / 1.06,
    b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
    nTop: 2.2,
    nBot: 2.6,
    egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing,
    rot: 0,
    noise: 0.006,
    seed: seed + 7,
  };
  const tcx = 300 + 3 * u * facing,
    tcy = torsoBot - T.b,
    tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];

  // Arm & Prop Posing
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];

  if (prop === "hold_bat") {
    // Left hand holding bat out on palm
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 1.15 * T.a - 6 * u, S1[1] + 0.35 * HH],
        [tcx - 0.6 * T.a, chin + 0.6 * HH],
      ],
      front: true,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 1.15 * T.a + 4 * u, S2[1] + 0.45 * HH],
        [tcx + 1.05 * T.a, torsoBot - 0.05 * HH],
      ],
      front: false,
    });
  } else if (prop === "knuckles") {
    // Hands clasped together cracking knuckles
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 0.95 * T.a - 6 * u, S1[1] + 0.4 * HH],
        [tcx - 2 * u, chin + 0.55 * HH],
      ],
      front: true,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 0.95 * T.a + 6 * u, S2[1] + 0.4 * HH],
        [tcx + 2 * u, chin + 0.55 * HH],
      ],
      front: true,
    });
  } else if (prop === "write_letter") {
    // Right hand holding pen, left hand steadying paper
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 1.05 * T.a, S1[1] + 0.4 * HH],
        [tcx - 0.3 * T.a, chin + 0.75 * HH],
      ],
      front: true,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 1.05 * T.a, S2[1] + 0.4 * HH],
        [tcx + 0.4 * T.a, chin + 0.72 * HH],
      ],
      front: true,
    });
  } else if (prop === "stamp") {
    // Right arm slamming stamp downward
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 1.05 * T.a, S1[1] + 0.45 * HH],
        [tcx - 0.8 * T.a, torsoBot - 0.05 * HH],
      ],
      front: false,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 1.25 * T.a + 8 * u, S2[1] + 0.25 * HH],
        [tcx + 0.5 * T.a, chin + 0.78 * HH],
      ],
      front: true,
    });
  } else if (prop === "howl_belly") {
    // Hands clutching bouncing belly in laughter
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 1.15 * T.a - 8 * u, S1[1] + 0.38 * HH],
        [tcx - 0.3 * T.a, torsoBot - 0.22 * HH],
      ],
      front: true,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 1.15 * T.a + 8 * u, S2[1] + 0.38 * HH],
        [tcx + 0.3 * T.a, torsoBot - 0.22 * HH],
      ],
      front: true,
    });
  } else if (prop === "hands_head") {
    // Hands gripping temples in shock
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 1.25 * T.a - 12 * u, S1[1] - 0.1 * HH],
        [tcx - 0.85 * T.a, chin - 0.05 * HH],
      ],
      front: true,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 1.25 * T.a + 12 * u, S2[1] - 0.1 * HH],
        [tcx + 0.85 * T.a, chin - 0.05 * HH],
      ],
      front: true,
    });
  } else if (prop === "arms_folded") {
    // Arms crossed across chest
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 1.15 * T.a, S1[1] + 0.35 * HH],
        [tcx + 0.4 * T.a, chin + 0.5 * HH],
      ],
      front: true,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 1.15 * T.a, S2[1] + 0.35 * HH],
        [tcx - 0.4 * T.a, chin + 0.54 * HH],
      ],
      front: true,
    });
  } else if (prop === "ice_tray") {
    // Holding ice tray
    const S1 = sh(-1),
      S2 = sh(1);
    arms.push({
      pts: [
        S1,
        [tcx - 1.1 * T.a, S1[1] + 0.4 * HH],
        [tcx - 0.45 * T.a, chin + 0.65 * HH],
      ],
      front: true,
    });
    arms.push({
      pts: [
        S2,
        [tcx + 1.1 * T.a, S2[1] + 0.4 * HH],
        [tcx + 0.45 * T.a, chin + 0.65 * HH],
      ],
      front: true,
    });
  } else {
    // Natural hanging / swinging arms
    const sw =
      mode === "march" || mode === "stroll"
        ? Math.sin(two * phase)
        : 0;
    const hang = (side: number, fwd: number): [P2, P2, P2] => {
      const S = sh(side),
        ex = tcx + side * (1.12 * T.a + 4 * u);
      const hx =
        ex +
        side * 3 * u -
        side * 6 * u * Math.max(0, fwd) +
        side * 4 * u * Math.max(0, -fwd);
      return [
        S,
        [ex, S[1] + 0.48 * HH],
        [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u],
      ];
    };
    arms.push({ pts: hang(-1, -sw), front: false });
    arms.push({ pts: hang(1, sw), front: false });
  }

  const drawArm = (a: Arm) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u, INK);
  };

  // Arms behind body
  for (const a of arms) if (!a.front) drawArm(a);

  // Torso gradient fill + clothing details
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    // Collar
    if (o.collar) {
      p.poly(
        [
          [tcx - 12 * u, chin + 0.04 * HH],
          [tcx - 2 * u, chin + 0.16 * HH],
          [tcx - 16 * u, chin + 0.16 * HH],
        ],
        o.collar,
        1.4 * u
      );
      p.poly(
        [
          [tcx + 12 * u, chin + 0.04 * HH],
          [tcx + 2 * u, chin + 0.16 * HH],
          [tcx + 16 * u, chin + 0.16 * HH],
        ],
        o.collar,
        1.4 * u
      );
    }
    // Tie
    if (o.tie) {
      p.poly(
        [
          [tcx - 4 * u, chin + 0.14 * HH],
          [tcx + 4 * u, chin + 0.14 * HH],
          [tcx + 6 * u, chin + 0.46 * HH],
          [tcx, chin + 0.54 * HH],
          [tcx - 6 * u, chin + 0.46 * HH],
        ],
        o.tie,
        1.6 * u
      );
    }
    // Buttons
    for (let i = 0; i < 4; i++) {
      const y = chin + 0.16 * HH + i * 0.2 * HH;
      p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
      p.dot(
        tcx + 2 * u * facing,
        y,
        2.2 * u,
        o.buttons ?? shade(o.jacket, 0.7)
      );
    }
    // Military Medals
    if (o.medals) {
      const ribbonCols = [
        "#d42626",
        "#2a62b8",
        "#f4b426",
        "#269248",
        "#8c2db8",
        "#e87a26",
      ];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const rx = tcx - 15 * u + c * 10 * u;
          const ry = chin + 0.24 * HH + r * 8 * u;
          p.poly(
            [
              [rx, ry],
              [rx + 9 * u, ry],
              [rx + 9 * u, ry + 7 * u],
              [rx, ry + 7 * u],
            ],
            ribbonCols[(r * 3 + c) % ribbonCols.length],
            0.8 * u
          );
        }
      }
    }
  });

  // Epaulets
  if (o.epaulets) {
    for (const side of [-1, 1]) {
      p.ell(
        tcx + side * 0.88 * T.a,
        chin + 0.12 * HH,
        16 * u,
        8 * u,
        "#d4af37",
        2.0 * u
      );
    }
  }

  p.inkRing(tp, ow, thick);

  // Arms in front of body
  for (const a of arms) if (a.front) drawArm(a);

  // Held Prop Graphics
  if (prop === "hold_bat") {
    // Cute bat perched on hand
    const [hx, hy] = arms[0].pts[2];
    drawBat(p, "perch_firepack", phase, [hx, hy - 14 * u], 0.75);
  } else if (prop === "knuckles") {
    // Comic spark burst radiating from hands
    fxBurst(p, (phase * 3) % 1, "#ffd84a", 8, 20, 60, [300, chin + 0.55 * HH]);
  } else if (prop === "write_letter") {
    // Candle & Letter sheet
    const [hx, hy] = arms[1].pts[2];
    p.poly(
      [
        [hx - 16 * u, hy - 4 * u],
        [hx + 24 * u, hy - 4 * u],
        [hx + 24 * u, hy + 36 * u],
        [hx - 16 * u, hy + 36 * u],
      ],
      "#fff8e7",
      1.5 * u
    );
  } else if (prop === "stamp") {
    // Rubber stamp in hand
    const [hx, hy] = arms[1].pts[2];
    p.poly(
      [
        [hx - 8 * u, hy - 18 * u],
        [hx + 8 * u, hy - 18 * u],
        [hx + 14 * u, hy],
        [hx - 14 * u, hy],
      ],
      "#3a2818",
      1.8 * u
    );
  } else if (prop === "ice_tray") {
    // Metal ice tray with 3 sleeping bats
    p.poly(
      [
        [300 - 32 * u, chin + 0.62 * HH],
        [300 + 32 * u, chin + 0.62 * HH],
        [300 + 34 * u, chin + 0.75 * HH],
        [300 - 34 * u, chin + 0.75 * HH],
      ],
      "#d8e4ea",
      2.0 * u
    );
    for (let i = -1; i <= 1; i++) {
      drawBat(p, "sleep", 0, [300 + i * 18 * u, chin + 0.64 * HH], 0.42);
    }
  }

  // Head (rotates with body + headTilt)
  const Ah = A + headTilt,
    [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;

  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);

  const brim =
    !!o.hat && o.hat !== "hair" && o.hat !== "cap";
  faceFront(
    p,
    300,
    hc,
    W,
    expr,
    facing,
    look,
    lid,
    brim,
    skin,
    o.moustache,
    o.glasses,
    o.build === "stout"
  );
  p.rot = null;
};

// -------------------------------------------------------------
// SIDE / 3-4 VIEW: Fluid IK Leg Walk Cycle
// -------------------------------------------------------------
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0],
    dy = ank[1] - hip[1],
    d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)),
    k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const {
    phase = 0,
    expr = "neutral",
    mode = "march",
    blink = false,
    stride = 1,
    light = DEF_LIGHT,
    seed = 1,
    headTilt = 0,
  } = opts;

  const Bd = BUILD[o.build ?? "adult"],
    skin = o.skin ?? SKIN,
    two = Math.PI * 2,
    lid = lidOf(blink);
  const H: Blob = {
    ...headBlob(seed, Bd.a, 1),
    asym: 0.12,
    rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)),
  };
  const W = 2 * H.a,
    HH = 2 * H.b,
    u = W / 100,
    sole = 975,
    ankY = sole - 4 * u;
  const thick = thickAngle(light),
    ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u,
    l1 = legLen / 2,
    l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55),
    farCol = mix(o.pants, INK, 0.75),
    footCol = o.boots;

  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995,
    lean = 0,
    nearFwd = 0;

  if (mode === "march" || mode === "stroll") {
    const S = 370 * stride,
      liftH = mode === "march" ? 45 : 25;
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) {
        const s = c / 0.5;
        return { x: S / 2 - S * s, h: 0, stance: true, s };
      }
      const s = (c - 0.5) / 0.5;
      return {
        x:
          -S / 2 +
          S * s -
          (S / Math.PI) * Math.sin(2 * Math.PI * s),
        h: liftH * Math.sin(Math.PI * s),
        stance: false,
        s,
      };
    };
    const nL = st(0),
      fL = st(0.5),
      stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [
      [fL, false],
      [nL, true],
    ] as const) {
      legs.push({
        ank: [300 + L.x, ankY - L.h],
        pitch: L.stance
          ? 0
          : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
        near,
      });
    }
    lean = 4 + 3 * Math.cos(2 * two * phase);
    nearFwd = nL.x / (S / 2);
  } else {
    legs.push(
      { ank: [300 - 4 * u, ankY], pitch: 0, near: false },
      { ank: [300 + 4 * u, ankY], pitch: 0, near: true }
    );
  }

  const torsoBot = hipY + 0.12 * HH,
    chin = torsoBot - Bd.torso * HH,
    hc = chin - H.b,
    hip: P2 = [300, hipY];
  p.rot = null;

  for (const L of legs) {
    const knee = ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch),
      s = Math.sin(L.pitch);
    footStroke(
      p,
      [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s],
      [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u,
      L.near ? footCol : shade(footCol, 0.82)
    );
  }

  // Upper body leans about hip
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = {
    a: (o.build === "stout" ? 0.36 : 0.31) * W,
    b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
    nTop: 2.2,
    nBot: 2.5,
    egg: 0.1,
    asym: 0.06,
    rot: 0,
    noise: 0.006,
    seed: seed + 7,
  };
  const tcx = 300 + 2 * u,
    tcy = torsoBot - T.b,
    tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5),
    farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH],
    aLen = 0.95 * HH;

  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [
        S[0] + Math.sin(ang) * aLen * 0.5,
        S[1] + Math.cos(ang) * aLen * 0.5,
      ],
      a2 = ang + rad(16) * Math.sign(ang || 1);
    return [
      S,
      e,
      [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5],
    ];
  };

  const near = swingArm(rad(-30) * nearFwd);
  const far = swingArm(rad(30) * nearFwd);

  p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
  p.dot(far[2][0], far[2][1], 5.5 * u);

  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.inkRing(tp, ow, thick);

  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
  p.dot(near[2][0], near[2][1], 5.5 * u);

  // Head
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "cap";
  faceSide(
    p,
    hx,
    hc,
    W,
    expr,
    lid,
    brim,
    skin,
    o.moustache,
    o.glasses,
    o.build === "stout"
  );
  p.rot = null;
};

// -------------------------------------------------------------
// BAT & CAT ACTORS
// -------------------------------------------------------------
export type BatPose = "fly" | "sleep" | "perch_firepack" | "shake_off";

export const drawBat = (
  p: Pen,
  pose: BatPose,
  f = 0,
  pos: P2 = [300, 300],
  scale = 1.0
) => {
  const [bx, by] = pos;
  const g = p.g;
  g.save();
  g.translate(bx, by);
  g.scale(scale, scale);

  const flapPhase = (f * 0.25) % 1;
  const wingY = Math.sin(flapPhase * Math.PI * 2) * 25;

  if (pose === "sleep") {
    // Sleeping wrapped up upside-down
    p.poly(
      [
        [0, -40],
        [22, -25],
        [20, 35],
        [0, 50],
        [-20, 35],
        [-22, -25],
      ],
      "#261c28",
      5
    );
    // Ears
    p.poly([[-12, -40], [-18, -62], [-4, -45]], "#1d141e", 4);
    p.poly([[12, -40], [18, -62], [4, -45]], "#1d141e", 4);
    // Sleeping eye slits
    p.stroke([[-10, -15], [-2, -15]], 3, INK);
    p.stroke([[2, -15], [10, -15]], 3, INK);
  } else if (pose === "shake_off") {
    // Wet dog shake vibration
    const vib = Math.sin(f * 1.5) * 8;
    p.ell(vib, 0, 26, 28, "#2d2030", 6);
    // Vigorously shaking wings
    p.poly([[-20 + vib, -10], [-55 - vib, -25], [-45, 15], [-20 + vib, 10]], "#261a28", 5);
    p.poly([[20 + vib, -10], [55 + vib, -25], [45, 15], [20 + vib, 10]], "#261a28", 5);
    // Annoyed squint eyes
    p.stroke([[-14 + vib, -6], [-4 + vib, -4]], 4, INK);
    p.stroke([[4 + vib, -4], [14 + vib, -6]], 4, INK);
    // Tiny napalm bomb capsule falling off
    const bombY = 20 + ((f % 15) / 15) * 35;
    p.poly([[-8, bombY], [8, bombY], [6, bombY + 18], [-6, bombY + 18]], "#c02828", 3);
    p.dot(0, bombY + 22, 3, "#f4b426");
  } else if (pose === "perch_firepack") {
    // Roosting bat with red incendiary bomb pack strapped on back/chest
    // Body & belly
    p.ell(0, 8, 30, 36, "#2d2030", 5);
    // Pointy bat ears with inner plum
    p.poly([[-14, -22], [-22, -58], [-4, -28]], "#1d141e", 4);
    p.poly([[14, -22], [22, -58], [4, -28]], "#1d141e", 4);
    p.poly([[-12, -26], [-18, -48], [-6, -28]], "#3e243a", 0);
    p.poly([[12, -26], [18, -48], [6, -28]], "#3e243a", 0);
    // Folded wings wrapped around body
    p.poly([[-26, -6], [-52, 14], [-38, 36], [-22, 28]], "#201624", 4);
    p.poly([[26, -6], [52, 14], [38, 36], [22, 28]], "#201624", 4);
    // Face: expressive eyes
    p.ell(-10, -8, 8, 8, WHITE, 2);
    p.dot(-10, -9, 3.5, INK);
    p.ell(10, -8, 8, 8, WHITE, 2);
    p.dot(10, -9, 3.5, INK);
    // Cute bat snout & fangs
    p.stroke([[-5, 4], [0, 6], [5, 4]], 2.5, INK);
    p.poly([[-4, 6], [-2, 10], [0, 6]], WHITE, 1);
    p.poly([[0, 6], [2, 10], [4, 6]], WHITE, 1);
    // Leather harness straps across chest
    p.stroke([[-24, 18], [24, 28]], 3.5, "#8b5a2b");
    p.stroke([[24, 18], [-24, 28]], 3.5, "#8b5a2b");
    // Red cylindrical napalm canister pack strapped below
    p.poly(rrect(-16, 26, 32, 22, 4), "#c82828", 3);
    p.stroke([[-16, 37], [16, 37]], 3, "#f4c442"); // gold band
    p.dot(18, 37, 3, "#333333"); // tiny fuse cap
    // Bouncy cartoon yellow question mark "?"
    const qBounce = Math.sin(f * 0.4) * 4;
    p.arc(0, -74 + qBounce, 13, 13, 160, 380, 5, "#ffd84a");
    p.stroke([[6, -65 + qBounce], [0, -56 + qBounce]], 5, "#ffd84a");
    p.dot(0, -45 + qBounce, 4, "#ffd84a");
  } else {
    // Flying pose
    p.ell(0, 0, 24, 26, "#2d2030", 6);
    // Ears
    p.poly([[-12, -24], [-18, -48], [-4, -30]], "#1d141e", 4);
    p.poly([[12, -24], [18, -48], [4, -30]], "#1d141e", 4);
    // Eyes
    p.dot(-8, -6, 3, WHITE);
    p.dot(8, -6, 3, WHITE);
    // Flapping Wings
    p.poly([[-18, -4], [-75, wingY], [-50, wingY + 30], [-18, 12]], "#261a28", 5);
    p.poly([[18, -4], [75, wingY], [50, wingY + 30], [18, 12]], "#261a28", 5);
  }

  g.restore();
};

export const drawCat = (p: Pen, prog: number) => {
  const cx = 300,
    cy = 300;
  // Orange cartoon cat frantic dive under bed
  const diveX = cx - 180 + prog * 360;
  const diveY = cy + Math.sin(prog * Math.PI) * 15;

  p.ell(diveX - 10, diveY, 44, 22, "#e67828", 6); // stretched torso
  p.ell(diveX + 32, diveY - 6, 26, 26, "#e67828", 6); // head
  p.poly([[diveX + 26, diveY - 26], [diveX + 34, diveY - 44], [diveX + 42, diveY - 26]], "#e67828", 4); // ears
  // Huge terrified cartoon eyes
  p.ell(diveX + 28, diveY - 8, 9, 9, WHITE, 2);
  p.dot(diveX + 28, diveY - 8, 3, INK);
  p.ell(diveX + 42, diveY - 8, 9, 9, WHITE, 2);
  p.dot(diveX + 42, diveY - 8, 3, INK);
  // Splayed legs in sprint dive
  p.stroke([[diveX - 35, diveY + 4], [diveX - 65, diveY + 16]], 6, "#e67828");
  p.stroke([[diveX - 25, diveY + 8], [diveX - 52, diveY + 22]], 6, "#e67828");
  p.stroke([[diveX + 15, diveY + 10], [diveX + 45, diveY + 24]], 6, "#e67828");
};

// -------------------------------------------------------------
// 2D EFFECTS & CARTOON FLAMES
// -------------------------------------------------------------
export const fxBurst = (
  p: Pen,
  t: number,
  col = "#fff3b0",
  rays = 10,
  r0 = 40,
  r1 = 230,
  center: P2 = [250, 250]
) => {
  const [c, cy] = center,
    e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)),
      ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly(
      [
        [c + r0 * 0.5 * Math.cos(a + 0.18), cy + r0 * 0.5 * Math.sin(a + 0.18)],
        [c + ra * Math.cos(a), cy + ra * Math.sin(a)],
        [c + r0 * 0.5 * Math.cos(a - 0.18), cy + r0 * 0.5 * Math.sin(a - 0.18)],
      ],
      col,
      Math.max(2, 6 * (1 - t))
    );
  }
};

export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE;
  g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [
    [0, 0],
    [0.5, 0.04],
    [0.64, 0.18],
    [0.76, 0.42],
    [0.87, 0.72],
    [0.95, 0.92],
    [1, 1],
  ] as const) {
    gr.addColorStop(r, mix(col, WHITE, k));
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
};

export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE;
  g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [
    [0, 0],
    [0.32, 0.02],
    [0.5, 0.22],
    [0.66, 0.58],
    [0.82, 0.88],
    [1, 1],
  ] as const) {
    gr.addColorStop(r, mix(col, WHITE, k));
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
};

export const drawCartoonFlames = (p: Pen, phase = 0) => {
  const cx = 300,
    cy = 400;
  const fProg = (phase * Math.PI * 2);
  const h1 = 120 + Math.sin(fProg * 2) * 25;
  const h2 = 140 + Math.cos(fProg * 2.5) * 30;
  const h3 = 110 + Math.sin(fProg * 3) * 20;

  // Outer red-orange flame
  p.poly(
    [
      [cx - 110, cy],
      [cx - 80, cy - h1],
      [cx - 40, cy - h1 * 0.6],
      [cx, cy - h2],
      [cx + 40, cy - h3 * 0.6],
      [cx + 80, cy - h3],
      [cx + 110, cy],
    ],
    "#d83818",
    8
  );

  // Inner bright yellow-orange core
  p.poly(
    [
      [cx - 75, cy],
      [cx - 50, cy - h1 * 0.7],
      [cx - 20, cy - h1 * 0.4],
      [cx, cy - h2 * 0.8],
      [cx + 20, cy - h3 * 0.4],
      [cx + 50, cy - h3 * 0.7],
      [cx + 75, cy],
    ],
    "#ffd830",
    5
  );

  // Floating embers
  for (let i = 0; i < 6; i++) {
    const emPhase = ((phase + i * 0.16) % 1);
    const ex = cx - 80 + i * 32 + Math.sin(emPhase * 4) * 12;
    const ey = cy - h2 * 0.7 - emPhase * 90;
    p.dot(ex, ey, 4 * (1 - emPhase), "#ffe870");
  }
};

export const drawDustPuff = (p: Pen, phase = 0) => {
  const cx = 300,
    cy = 300;
  const r = 35 + phase * 40;
  const alpha = Math.max(0, 1 - phase);
  p.ell(cx - 25 * phase, cy, r * 0.9, r * 0.7, `rgba(235, 225, 210, ${alpha})`, 0);
  p.ell(cx + 25 * phase, cy - 10, r * 0.8, r * 0.6, `rgba(235, 225, 210, ${alpha})`, 0);
};

export const drawCoinsCard = (p: Pen) => {
  p.poly(rrect(150, 150, 450, 450, 24), "#fbf9f2", 8);
  p.ell(300, 300, 110, 110, "#d8a834", 8);
  p.ell(300, 300, 85, 85, "#f4c442", 5);
  const g = p.g;
  g.font = 'bold 54px Impact, "Arial Black"';
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("15 GRAMS", 300, 300);
};

export const drawLetterCandleCard = (p: Pen) => {
  p.poly(rrect(100, 160, 500, 520, 16), "#fff9ea", 8);
  // Lines on stationery
  for (let i = 0; i < 6; i++) {
    p.stroke([[140, 260 + i * 36], [460, 260 + i * 36]], 3, "#ded0b6");
  }
  const g = p.g;
  g.font = 'italic bold 32px Georgia, serif';
  g.fillStyle = "#1e1e24";
  g.textAlign = "left";
  g.fillText("Dear Mr. President,", 140, 215);

  // Candlestick
  p.poly([[420, 100], [440, 100], [445, 160], [415, 160]], "#e4d8a8", 4);
  p.stroke([[430, 100], [430, 80]], 3, INK);
  p.ell(430, 68, 8, 14, "#f4b426", 2);
  p.dot(430, 72, 4, "#ffffff");
};

export const drawStampCard = (p: Pen, stamped: boolean) => {
  p.poly(rrect(80, 120, 520, 480, 18), "#fff9ec", 8);
  for (let i = 0; i < 5; i++) {
    p.stroke([[120, 180 + i * 42], [480, 180 + i * 42]], 4, "#ddd2bc");
  }
  if (stamped) {
    const g = p.g;
    g.save();
    g.translate(300, 340);
    g.rotate(-0.14);
    p.poly(rrect(-170, -42, 170, 42, 8), null, 8);
    g.font = 'bold 52px Impact, "Arial Black"';
    g.fillStyle = "#d42424";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("WORTH A LOOK", 0, 0);
    g.restore();
  }
};

export const drawWarHeadlineCard = (p: Pen) => {
  p.poly(rrect(80, 100, 520, 500, 12), "#f6efe0", 8);
  const g = p.g;
  g.font = 'bold 24px "Times New Roman", serif';
  g.fillStyle = INK;
  g.textAlign = "center";
  g.fillText("THE DAILY CHRONICLE", 300, 150);
  p.stroke([[100, 165], [500, 165]], 3, INK);

  g.font = 'bold 56px Impact, "Arial Black"';
  g.fillStyle = "#a81e1e";
  g.fillText("WAR!", 300, 230);

  g.font = 'bold 30px "Arial Black", sans-serif';
  g.fillStyle = INK;
  g.fillText("AMERICA ATTACKED", 300, 275);

  p.stroke([[100, 295], [500, 295]], 2, INK);
  // Newspaper column lines
  for (let col = 0; col < 2; col++) {
    const x0 = 120 + col * 200;
    for (let i = 0; i < 5; i++) {
      p.stroke([[x0, 325 + i * 26], [x0 + 160, 325 + i * 26]], 3, "#c8bc9e");
    }
  }
};

