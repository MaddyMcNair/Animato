/**
 * toon.ts - 2D Canvas drawing helper and texture generator for 2.5D flat bean characters.
 *
 * Style specifications:
 * - Total height: ~3.5 head-heights.
 * - Head: Egg-shaped head (wider than tall H/W ~0.93-0.96, slight chin taper, subtle asymmetry, slightly pointed crown).
 * - Linework: Plum #241726 thick-thin contour outline (thicker at base ~4.5px, thinner at crown ~2.5px).
 * - Limbs: Thin noodle/stick limbs (~0.09 head width, ~8px stroke) with ink-dot hands and simple boots.
 * - Clothing detail: Collared shirt, buttoned vest/jacket with seams, trousers with cuffs.
 * - Held prop: Vintage magnifying glass or antique pocket watch.
 * - 14-Expression Face System.
 */

import * as THREE from "three";

// ---------------- Constants & Color Palette ----------------
export const INK = "#241726"; // Plum thick-thin contour outline
export const SKIN = "#ffe2c2"; // Warm storybook skin tone
export const WHITE = "#ffffff";
export const MOUTH_DARK = "#4a1822";
export const TONGUE = "#e86e78";
export const TEETH = "#fffef7";
export const SWEAT_BLUE = "#9fd8ff";
export const BRASS_GOLD = "#d4af37";
export const BRASS_HIGHLIGHT = "#f5e28e";
export const BRASS_SHADOW = "#8f6e18";
export const WOOD_BROWN = "#4a2c1b";

export const NOINK = 1; // Billboard layer (Layer 1) for NOINK 3D edge bypass

export type C3 = [number, number, number];
const SH_SKIN: C3 = [0.95, 0.85, 0.82]; // shadow multiplier for skin
const SH_CLOTH: C3 = [0.68, 0.68, 0.76]; // shadow multiplier for fabric

export type P2 = [number, number];

// ---------------- 14-Expression Face System ----------------
export const CHARACTER_EXPRESSIONS = [
  "neutral",
  "smirk",
  "shock",
  "panic",
  "angry",
  "smug",
  "scream",
  "deadpan",
  "thinking",
  "crying",
  "relieved",
  "dizzy",
  "suspicious",
  "exhausted",
] as const;

export type CharacterExpression = (typeof CHARACTER_EXPRESSIONS)[number];

export type PropType = "magnifying_glass" | "pocket_watch" | "none";

export interface CharacterOutfit {
  jacket: string;
  vest: string;
  shirt: string;
  tie: string;
  pants: string;
  boots: string;
  buttons: string;
  skin?: string;
  hair?: string;
}

export const DEFAULT_OUTFIT: CharacterOutfit = {
  jacket: "#a26a48", // Warm Victorian cognac tweed jacket
  vest: "#8a353d", // Crimson embroidered vest
  shirt: "#fffef8", // Crisp collared ivory shirt
  tie: "#1e1418", // Dark silk cravat
  pants: "#74626e", // Warm tailored tweed trousers
  boots: "#241726", // Plum dark leather boots
  buttons: "#e5c158", // Antique brass buttons
  skin: SKIN,
  hair: "#3d271d", // Dark mahogany hair/sideburns
};

export interface CharacterDrawOptions {
  outfit?: Partial<CharacterOutfit>;
  prop?: PropType;
  facing?: number; // -1 (left), 0 (center), 1 (right) - default: 0.2 (subtle 3/4 turn)
  look?: number; // eye gaze direction -1 to 1 - default: 0
  blink?: boolean | number; // 0 (open) to 1 (closed)
  lightAngle?: number; // canvas angle key light comes from (default: -120 deg)
  seed?: number; // deterministic seed for head asymmetry
  scale?: number; // canvas design scale factor (default 1)
  tickingSec?: number; // second hand for pocket watch (0-60)
}

// ---------------- Math & Geometry Helpers ----------------
export const rad = (d: number) => (d * Math.PI) / 180;
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mul = (c: string, m: C3): string => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) =>
    Math.min(255, Math.max(0, Math.round(v * k)))
      .toString(16)
      .padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};

export const shade = (c: string, k: number) => mul(c, [k, k, k]);

export const mix = (a: string, b: string, t: number): string => {
  const A = parseInt(a.slice(1), 16),
    B = parseInt(b.slice(1), 16);
  const ch = (s: number) =>
    Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};

/** Deterministic pseudo-random in [0, 1) */
export const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] => {
  const cos = Math.cos(a),
    sin = Math.sin(a);
  return pts.map(([x, y]) => [
    cx + (x - cx) * cos - (y - cy) * sin,
    cy + (x - cx) * sin + (y - cy) * cos,
  ]);
};

export const lerp2 = (a: P2, b: P2, t: number): P2 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Quadratic bezier smooth curve through control point */
export const curve = (a: P2, k: P2, b: P2, n = 12): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2];
  const out: P2[] = [];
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
  const r = rad(rot);
  const cosR = Math.cos(r),
    sinR = Math.sin(r);
  const pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    const x = rx * Math.cos(a);
    const y = ry * Math.sin(a);
    pts.push([cx + x * cosR - y * sinR, cy + x * sinR + y * cosR]);
  }
  return pts;
};

// ---------------- Canvas2D Pen Drawing Helper ----------------
export class Pen {
  g: CanvasRenderingContext2D;
  ol = 8; // base outline width in design units
  rot: number[] | null = null;

  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
  }

  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const a = this.rot[0],
      cx = this.rot[1],
      cy = this.rot[2];
    const dx = this.rot.length > 3 ? this.rot[3] : 0;
    const dy = this.rot.length > 4 ? this.rot[4] : 0;
    const c = Math.cos(a),
      s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }

  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => {
      const [x, y] = this.P(p[0], p[1]);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    if (close) g.closePath();
  }

  poly(pts: P2[], fill: string | null | undefined, ol?: number) {
    const g = this.g,
      w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (w > 0) {
      g.lineWidth = w;
      g.strokeStyle = INK;
      g.lineJoin = "round";
      g.lineCap = "round";
      g.stroke();
    }
  }

  ell(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: string | null | undefined,
    ol?: number,
    a0 = 0,
    a1 = 360,
    rot = 0
  ) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }

  stroke(pts: P2[], w: number, col = INK) {
    const g = this.g;
    g.lineCap = "round";
    g.lineJoin = "round";
    this.path(pts, false);
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  }

  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, col = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = rad(a0 + ((a1 - a0) * i) / 24);
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    this.stroke(pts, w, col);
  }

  dot(cx: number, cy: number, r: number, col = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath();
    this.g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
    this.g.fillStyle = col;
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

  /** Shaded fill with soft crescent away from key light */
  shadedFill(
    pts: P2[],
    base: string,
    shadow: string,
    light: number,
    R: number,
    shift = 0.45,
    r0 = 0.95,
    r1 = 1.3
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
    gr.addColorStop(clamp(r0 / r1, 0, 1), base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    g.fillStyle = gr;
    g.fill();
  }

  /** Linear gradient fill across a shape along light direction */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.25) {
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
    gr.addColorStop(clamp(flat, 0, 1), base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    g.fillStyle = gr;
    g.fill();
  }

  /**
   * Thick-thin plum contour outline:
   * w(theta) = w0 * (1 + k * cos(theta - thickAngle))
   * Thicker at base (~4.5px ratio), thinner at crown (~2.5px ratio)
   */
  inkRing(pts: P2[], w0: number, thickAngle: number, k = 0.45, col = INK) {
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
      const angle = Math.atan2(q[1] - cy, q[0] - cx);
      const h = 0.5 * w0 * (1 + k * Math.cos(angle - thickAngle));
      out.push([q[0] + nx * h, q[1] + ny * h]);
      inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => {
      r.forEach(([x0, y0], i) => {
        const [x, y] = this.P(x0, y0);
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      });
      g.closePath();
    };
    g.beginPath();
    trace(out);
    trace(inn.reverse());
    g.fillStyle = col;
    g.fill("evenodd");
  }

  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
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

// ---------------- Blob Contours & Anatomy ----------------
export interface BlobDef {
  a: number; // half width
  b: number; // half height
  nTop: number; // top superellipse exponent
  nBot: number; // bottom superellipse exponent
  egg: number; // vertical taper (negative = narrower chin)
  asym: number; // horizontal asymmetry/bulge
  rot: number; // subtle tilt angle in radians
  noise: number; // organic edge perturbation
  seed: number;
}

export const blobPts = (cx: number, cy: number, B: BlobDef, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t),
      s = Math.sin(t);
    const e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r =
      1 +
      B.noise *
        (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r,
      y = B.b * Y * r;
    pts.push([
      cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
      cy + x * Math.sin(B.rot) + y * Math.cos(B.rot),
    ]);
  }
  return pts;
};

/**
 * Head Blob Construction:
 * - Wider than tall (H/W ~0.93 - 0.96)
 * - Slightly pointed crown (nTop ~ 1.75)
 * - Fuller jaw (nBot ~ 2.3)
 * - Chin taper -0.12
 * - Subtle asymmetry (~0.06)
 */
export const makeHeadBlob = (seed: number, a = 110, facing = 0): BlobDef => ({
  a,
  b: a * (0.94 + 0.02 * (rnd(seed, 1) - 0.5)), // H/W ~0.94
  nTop: 1.75 + 0.1 * (rnd(seed, 2) - 0.5), // Pointed crown
  nBot: 2.3 + 0.1 * (rnd(seed, 3) - 0.5), // Fuller jaw
  egg: -0.12 + 0.02 * (rnd(seed, 4) - 0.5), // Slight chin taper
  asym: 0.06 * (facing || 1), // Subtle 6% asymmetry toward facing side
  rot: rad(3 * (rnd(seed, 7) - 0.5)),
  noise: 0.007,
  seed,
});

/** Direction of thickest ink outline: opposite key light, pulled toward floor */
export const getThickAngle = (lightAngle: number) =>
  Math.atan2(-Math.sin(lightAngle) + 0.75, -Math.cos(lightAngle));

// ---------------- 14 Face Expressions Implementation ----------------
function drawEyesAndBrows(
  p: Pen,
  cx: number,
  cy: number,
  u: number,
  expr: CharacterExpression,
  facing: number,
  look: number,
  blink: number,
  skinCol: string
) {
  const exDist = 13.5 * u;
  const ey = cy - 2 * u;

  // Eye centers
  const leftX = cx + (facing * 7 - exDist) * u;
  const rightX = cx + (facing * 7 + exDist) * u;

  const isBlinking = blink > 0.5;

  if (isBlinking) {
    // Closed blink dashes
    p.stroke([[leftX - 7 * u, ey], [leftX + 7 * u, ey]], 3.5 * u);
    p.stroke([[rightX - 7 * u, ey], [rightX + 7 * u, ey]], 3.5 * u);
    p.stroke([[leftX - 8 * u, ey - 16 * u], [leftX + 7 * u, ey - 18 * u]], 4 * u);
    p.stroke([[rightX - 7 * u, ey - 18 * u], [rightX + 8 * u, ey - 16 * u]], 4 * u);
    return;
  }

  switch (expr) {
    case "neutral": {
      // Semi-lidded resting eyes
      for (const x of [leftX, rightX]) {
        p.ell(x + look * 3 * u, ey, 4.2 * u, 5.8 * u, INK, 0);
        // Soft eyelid hood
        p.stroke([[x - 8 * u, ey - 3 * u], [x + 8 * u, ey - 3 * u]], 3.2 * u);
      }
      // Calm horizontal brows
      p.stroke([[leftX - 8 * u, ey - 18 * u], [leftX + 7 * u, ey - 19 * u]], 4 * u);
      p.stroke([[rightX - 7 * u, ey - 19 * u], [rightX + 8 * u, ey - 18 * u]], 4 * u);
      break;
    }

    case "smirk": {
      // Confident half-lids
      p.ell(leftX + look * 2 * u, ey, 3.8 * u, 4.5 * u, INK, 0);
      p.stroke([[leftX - 8 * u, ey - 2 * u], [leftX + 8 * u, ey - 1 * u]], 3.4 * u);

      p.ell(rightX + look * 2 * u, ey, 3.6 * u, 4.2 * u, INK, 0);
      p.stroke([[rightX - 8 * u, ey - 1 * u], [rightX + 8 * u, ey - 2 * u]], 3.4 * u);

      // Left brow raised high, right brow relaxed
      p.stroke([[leftX - 8 * u, ey - 25 * u], [leftX + 7 * u, ey - 22 * u]], 4.2 * u);
      p.stroke([[rightX - 7 * u, ey - 18 * u], [rightX + 8 * u, ey - 17 * u]], 4 * u);
      break;
    }

    case "shock": {
      // Wide white scleras with pinpoint pupils
      for (const x of [leftX, rightX]) {
        p.ell(x, ey, 14 * u, 14 * u, WHITE, 3.2 * u);
        p.dot(x + look * 2 * u, ey + 1 * u, 3.5 * u, INK);
      }
      // Vaulted high arched brows
      p.arc(leftX, ey - 24 * u, 12 * u, 5 * u, 190, 350, 4.2 * u);
      p.arc(rightX, ey - 24 * u, 12 * u, 5 * u, 190, 350, 4.2 * u);
      break;
    }

    case "panic": {
      // Dilated pupils, trembling brows, forehead sweat beads
      for (const x of [leftX, rightX]) {
        p.ell(x, ey, 12 * u, 12 * u, WHITE, 3 * u);
        p.dot(x + look * 2 * u, ey, 4.8 * u, INK);
      }
      // Anxious steep slant brows (/ \)
      p.stroke([[leftX - 8 * u, ey - 17 * u], [leftX + 7 * u, ey - 26 * u]], 4 * u);
      p.stroke([[rightX - 7 * u, ey - 26 * u], [rightX + 8 * u, ey - 17 * u]], 4 * u);

      // Glistening blue sweat beads on temple/forehead
      p.ell(leftX - 16 * u, ey - 28 * u, 4 * u, 6.5 * u, SWEAT_BLUE, 1.8 * u);
      p.dot(leftX - 17 * u, ey - 29 * u, 1.2 * u, WHITE);
      p.ell(rightX + 18 * u, ey - 24 * u, 3.5 * u, 5.5 * u, SWEAT_BLUE, 1.8 * u);
      p.dot(rightX + 17 * u, ey - 25 * u, 1 * u, WHITE);
      break;
    }

    case "angry": {
      // Narrowed fierce glare slits
      for (const x of [leftX, rightX]) {
        p.ell(x + look * 2 * u, ey, 6 * u, 2.8 * u, INK, 0, 0, 180);
        p.stroke([[x - 8 * u, ey], [x + 8 * u, ey]], 3.5 * u);
      }
      // Steep inward V-brows (\ /)
      p.stroke([[leftX - 9 * u, ey - 25 * u], [leftX + 8 * u, ey - 16 * u]], 5 * u);
      p.stroke([[rightX - 8 * u, ey - 16 * u], [rightX + 9 * u, ey - 25 * u]], 5 * u);
      // Forehead furrow wrinkle
      p.stroke([[cx - 2 * u, ey - 22 * u], [cx + 2 * u, ey - 22 * u]], 2.5 * u);
      break;
    }

    case "smug": {
      // Confident half-lids
      p.ell(leftX, ey - 1 * u, 7 * u, 5 * u, INK, 0, 0, 180);
      p.stroke([[leftX - 8 * u, ey - 1 * u], [leftX + 8 * u, ey - 1 * u]], 3.6 * u);

      p.ell(rightX, ey - 1 * u, 7 * u, 5 * u, INK, 0, 0, 180);
      p.stroke([[rightX - 8 * u, ey - 1 * u], [rightX + 8 * u, ey - 1 * u]], 3.6 * u);

      // Smug angled brows
      p.stroke([[leftX - 7 * u, ey - 22 * u], [leftX + 8 * u, ey - 25 * u]], 4.2 * u);
      p.stroke([[rightX - 8 * u, ey - 20 * u], [rightX + 7 * u, ey - 21 * u]], 4 * u);
      break;
    }

    case "scream": {
      // Staring terror shock eyes
      for (const x of [leftX, rightX]) {
        p.ell(x, ey - 2 * u, 13 * u, 13 * u, WHITE, 3.2 * u);
        p.dot(x, ey - 2 * u, 3.2 * u, INK);
      }
      // Vaulted terror brows
      p.arc(leftX, ey - 26 * u, 11 * u, 6 * u, 190, 350, 4.2 * u);
      p.arc(rightX, ey - 26 * u, 11 * u, 6 * u, 190, 350, 4.2 * u);
      break;
    }

    case "deadpan": {
      // Completely flat horizontal slit dashes
      p.stroke([[leftX - 8 * u, ey], [leftX + 8 * u, ey]], 4.2 * u);
      p.stroke([[rightX - 8 * u, ey], [rightX + 8 * u, ey]], 4.2 * u);
      // Flat low bar brows
      p.stroke([[leftX - 8 * u, ey - 16 * u], [leftX + 8 * u, ey - 16 * u]], 4.5 * u);
      p.stroke([[rightX - 8 * u, ey - 16 * u], [rightX + 8 * u, ey - 16 * u]], 4.5 * u);
      break;
    }

    case "thinking": {
      // Pupils rolled upward and to the side
      for (const x of [leftX, rightX]) {
        p.ell(x, ey, 8 * u, 8 * u, WHITE, 2.5 * u);
        p.dot(x + 3 * u, ey - 3 * u, 3.2 * u, INK);
      }
      // Left brow scrunched low, right brow arched high
      p.stroke([[leftX - 7 * u, ey - 17 * u], [leftX + 7 * u, ey - 16 * u]], 4.2 * u);
      p.arc(rightX, ey - 24 * u, 10 * u, 5 * u, 190, 350, 4.2 * u);
      break;
    }

    case "crying": {
      // Squeezed shut tearful eyes (> <)
      p.stroke([[leftX - 6 * u, ey - 4 * u], [leftX + 6 * u, ey], [leftX - 6 * u, ey + 4 * u]], 3.6 * u);
      p.stroke([[rightX + 6 * u, ey - 4 * u], [rightX - 6 * u, ey], [rightX + 6 * u, ey + 4 * u]], 3.6 * u);

      // Angled distress brows (/ \)
      p.stroke([[leftX - 8 * u, ey - 18 * u], [leftX + 7 * u, ey - 25 * u]], 4 * u);
      p.stroke([[rightX - 7 * u, ey - 25 * u], [rightX + 8 * u, ey - 18 * u]], 4 * u);

      // Streaming teardrops down cheeks
      for (const s of [-1, 1]) {
        const tx = cx + (facing * 7 + s * exDist) * u;
        p.stroke([[tx, ey + 6 * u], [tx + s * 2 * u, ey + 24 * u]], 2.8 * u, SWEAT_BLUE);
        p.ell(tx + s * 2.5 * u, ey + 26 * u, 3.5 * u, 5.5 * u, SWEAT_BLUE, 1.8 * u);
        p.dot(tx + s * 2 * u, ey + 25 * u, 1 * u, WHITE);
      }
      break;
    }

    case "relieved": {
      // Happy closed inverted curved arcs (^ ^)
      p.arc(leftX, ey + 2 * u, 8 * u, 6 * u, 200, 340, 4 * u);
      p.arc(rightX, ey + 2 * u, 8 * u, 6 * u, 200, 340, 4 * u);
      // Soft gentle arched brows
      p.arc(leftX, ey - 18 * u, 9 * u, 3.5 * u, 200, 340, 3.6 * u);
      p.arc(rightX, ey - 18 * u, 9 * u, 3.5 * u, 200, 340, 3.6 * u);
      break;
    }

    case "dizzy": {
      // Hypnotic spiral pupils
      for (const x of [leftX, rightX]) {
        const spiralPts: P2[] = [];
        for (let t = 0.5; t < 16; t += 0.4) {
          spiralPts.push([
            x + Math.cos(t * 1.1) * t * 0.65 * u,
            ey + Math.sin(t * 1.1) * t * 0.65 * u,
          ]);
        }
        p.stroke(spiralPts, 2.6 * u);
      }
      // Wavy tilted dizzy brows
      p.stroke([[leftX - 8 * u, ey - 22 * u], [leftX + 7 * u, ey - 17 * u]], 4 * u);
      p.stroke([[rightX - 7 * u, ey - 17 * u], [rightX + 8 * u, ey - 23 * u]], 4 * u);
      break;
    }

    case "suspicious": {
      // Narrow squinting side-glance
      p.ell(leftX + look * 3 * u, ey, 5 * u, 2.5 * u, INK, 0);
      p.stroke([[leftX - 8 * u, ey], [leftX + 8 * u, ey]], 3.5 * u);

      p.ell(rightX + look * 3 * u, ey, 6 * u, 3.2 * u, INK, 0);
      p.stroke([[rightX - 8 * u, ey], [rightX + 8 * u, ey]], 3.5 * u);

      // Skeptical cocked brow: left low glare, right high arch
      p.stroke([[leftX - 8 * u, ey - 16 * u], [leftX + 7 * u, ey - 14 * u]], 4.5 * u);
      p.arc(rightX, ey - 25 * u, 10 * u, 5 * u, 190, 350, 4.2 * u);
      break;
    }

    case "exhausted": {
      // Droopy heavy eyelids
      for (const x of [leftX, rightX]) {
        p.ell(x, ey + 1 * u, 4.5 * u, 3 * u, INK, 0, 0, 180);
        p.stroke([[x - 8 * u, ey + 1 * u], [x + 8 * u, ey + 1 * u]], 3.5 * u);
        // Under-eye fatigue bags
        p.arc(x, ey + 7 * u, 7 * u, 3 * u, 10, 170, 2.2 * u, mix(INK, skinCol, 0.4));
      }
      // Flat low tired drooping brows
      p.stroke([[leftX - 8 * u, ey - 15 * u], [leftX + 7 * u, ey - 13 * u]], 3.8 * u);
      p.stroke([[rightX - 7 * u, ey - 13 * u], [rightX + 8 * u, ey - 15 * u]], 3.8 * u);
      break;
    }
  }
}

function drawMouth(
  p: Pen,
  mx: number,
  my: number,
  u: number,
  expr: CharacterExpression
) {
  const mw = 4 * u;

  switch (expr) {
    case "neutral":
      // Straight subtle mouth line
      p.stroke([[mx - 6 * u, my], [mx + 6 * u, my - 0.5 * u]], mw);
      break;

    case "smirk":
      // Confident smirk curling upward to the right
      p.arc(mx + 2 * u, my - 3 * u, 8 * u, 5 * u, 15, 150, mw);
      p.stroke([[mx + 8 * u, my - 1 * u], [mx + 10 * u, my - 4 * u]], 3 * u);
      break;

    case "shock":
      // Dropped-jaw wide oval O
      p.ell(mx, my + 4 * u, 8 * u, 12 * u, MOUTH_DARK, 3.4 * u);
      // Top white teeth band
      p.clip(ellPts(mx, my + 4 * u, 8 * u, 12 * u), () => {
        p.poly([[mx - 8 * u, my - 8 * u], [mx + 8 * u, my - 8 * u], [mx + 8 * u, my], [mx - 8 * u, my]], TEETH, 0);
        p.ell(mx, my + 11 * u, 6 * u, 4 * u, TONGUE, 0);
      });
      break;

    case "panic": {
      // Trembling squiggly wavy mouth
      const pts: P2[] = [];
      for (let i = 0; i <= 10; i++) {
        pts.push([mx - 7 * u + i * 1.4 * u, my + 2 * u * Math.sin(i * 1.6)]);
      }
      p.stroke(pts, 3.4 * u);
      break;
    }

    case "angry":
      // Clenched teeth grimace with vertical tooth dividers
      p.poly([[mx - 10 * u, my - 4 * u], [mx + 10 * u, my - 4 * u], [mx + 9 * u, my + 5 * u], [mx - 9 * u, my + 5 * u]], TEETH, 3.2 * u);
      p.stroke([[mx - 10 * u, my], [mx + 10 * u, my]], 2 * u);
      for (const dx of [-6, -2, 2, 6]) {
        p.stroke([[mx + dx * u, my - 4 * u], [mx + dx * u, my + 5 * u]], 1.8 * u);
      }
      break;

    case "smug":
      // Wide confident smirk
      p.arc(mx + 1 * u, my - 4 * u, 9 * u, 5 * u, 15, 160, mw);
      break;

    case "scream":
      // Wide open screaming mouth
      p.ell(mx, my + 7 * u, 11 * u, 16 * u, MOUTH_DARK, 3.6 * u);
      p.clip(ellPts(mx, my + 7 * u, 11 * u, 16 * u), () => {
        p.poly([[mx - 10 * u, my - 8 * u], [mx + 10 * u, my - 8 * u], [mx + 10 * u, my + 2 * u], [mx - 10 * u, my + 2 * u]], TEETH, 0);
        p.ell(mx, my + 17 * u, 8 * u, 6 * u, TONGUE, 0);
      });
      break;

    case "deadpan":
      // Perfectly flat straight line
      p.stroke([[mx - 7 * u, my], [mx + 7 * u, my]], mw);
      break;

    case "thinking":
      // Pursed sideways mouth
      p.ell(mx + 3 * u, my + 1 * u, 3.5 * u, 4 * u, MOUTH_DARK, 2.8 * u);
      break;

    case "crying":
      // Downturned curved frown
      p.arc(mx, my + 5 * u, 8 * u, 4.5 * u, 200, 340, mw);
      break;

    case "relieved":
      // Gentle warm smile
      p.arc(mx, my - 3 * u, 8 * u, 4.5 * u, 20, 160, mw);
      break;

    case "dizzy": {
      // Loose wavy noodle mouth
      const pts: P2[] = [];
      for (let i = 0; i <= 10; i++) {
        pts.push([mx - 8 * u + i * 1.6 * u, my + 2.5 * u * Math.sin(i * 1.2)]);
      }
      p.stroke(pts, 3.2 * u);
      break;
    }

    case "suspicious":
      // Skeptical pursed crooked mouth
      p.stroke([[mx - 6 * u, my + 1 * u], [mx + 2 * u, my], [mx + 7 * u, my - 3 * u]], mw);
      break;

    case "exhausted":
      // Slack sigh mouth
      p.ell(mx, my + 2 * u, 4.5 * u, 5.5 * u, MOUTH_DARK, 2.8 * u);
      break;
  }
}

// ---------------- Props: Magnifying Glass & Pocket Watch ----------------
export function drawMagnifyingGlass(
  p: Pen,
  x: number,
  y: number,
  angleRad: number,
  scale = 1
) {
  const g = p.g;
  g.save();
  const [px, py] = p.P(x, y);
  g.translate(px, py);
  g.rotate(angleRad);
  g.scale(scale, scale);

  // Wooden handle
  g.fillStyle = WOOD_BROWN;
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.lineJoin = "round";
  g.beginPath();
  g.roundRect(-4, 25, 8, 48, [3, 3, 5, 5]);
  g.fill();
  g.stroke();

  // Brass ferrule ring connecting handle to rim
  g.fillStyle = BRASS_GOLD;
  g.beginPath();
  g.rect(-5, 18, 10, 8);
  g.fill();
  g.stroke();

  // Outer brass lens bezel
  g.beginPath();
  g.arc(0, 0, 24, 0, Math.PI * 2);
  g.fillStyle = BRASS_GOLD;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.stroke();

  // Inner brass highlight
  g.beginPath();
  g.arc(0, 0, 21, 0, Math.PI * 2);
  g.strokeStyle = BRASS_HIGHLIGHT;
  g.lineWidth = 2;
  g.stroke();

  // Glass lens interior
  g.beginPath();
  g.arc(0, 0, 19, 0, Math.PI * 2);
  g.fillStyle = "rgba(225, 248, 255, 0.45)";
  g.fill();

  // White specular reflection crescent arc
  g.beginPath();
  g.arc(0, 0, 15, -Math.PI * 0.75, -Math.PI * 0.25);
  g.strokeStyle = "rgba(255, 255, 255, 0.85)";
  g.lineWidth = 3.5;
  g.lineCap = "round";
  g.stroke();

  g.restore();
}

export function drawPocketWatch(
  p: Pen,
  x: number,
  y: number,
  angleRad: number,
  sec = 25,
  scale = 1
) {
  const g = p.g;
  g.save();
  const [px, py] = p.P(x, y);
  g.translate(px, py);
  g.rotate(angleRad);
  g.scale(scale, scale);

  // Top winding stem and bow loop
  g.strokeStyle = BRASS_GOLD;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(0, -28, 8, Math.PI, Math.PI * 2);
  g.stroke();
  g.fillStyle = BRASS_GOLD;
  g.fillRect(-4, -26, 8, 7);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.strokeRect(-4, -26, 8, 7);

  // Gold outer casing
  g.beginPath();
  g.arc(0, 0, 22, 0, Math.PI * 2);
  g.fillStyle = BRASS_GOLD;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.stroke();

  // Enamel watch face dial
  g.beginPath();
  g.arc(0, 0, 17, 0, Math.PI * 2);
  g.fillStyle = "#fffdf5";
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();

  // Roman tick marks
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    const r1 = i % 3 === 0 ? 12 : 13.5;
    g.beginPath();
    g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    g.lineTo(Math.cos(a) * 15.5, Math.sin(a) * 15.5);
    g.stroke();
  }

  // Spade hands (Hour & Minute)
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(6, -6);
  g.stroke();

  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-3, -10);
  g.stroke();

  // Ticking red seconds sweep hand
  const secAngle = ((sec % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  g.strokeStyle = "#c8242e";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(Math.cos(secAngle) * 13, Math.sin(secAngle) * 13);
  g.stroke();

  // Center gold pin
  g.fillStyle = BRASS_GOLD;
  g.beginPath();
  g.arc(0, 0, 2, 0, Math.PI * 2);
  g.fill();

  g.restore();
}

// ---------------- Main Character Drawing Function ----------------
/**
 * Draws the 2.5D flat bean character with 14-expression face system,
 * collared shirt, buttoned vest/jacket, trousers with cuffs, thin noodle limbs,
 * and vintage held prop.
 *
 * Design space: 600 x 1000 units (scaled to target canvas width & height).
 * Total height: ~3.5 head-heights.
 */
export function drawCharacter(
  canvas: HTMLCanvasElement,
  expression: CharacterExpression = "neutral",
  frame = 0,
  options: CharacterDrawOptions = {}
): void {
  const g = canvas.getContext("2d");
  if (!g) return;

  const w = canvas.width;
  const h = canvas.height;

  // Clear canvas
  g.clearRect(0, 0, w, h);

  // Setup scaling from 600 x 1000 design space
  const designW = 600;
  const designH = 1000;
  const scale = Math.min(w / designW, h / designH) * (options.scale ?? 1);
  const offsetX = (w - designW * scale) / 2;
  const offsetY = (h - designH * scale) / 2;

  g.save();
  g.translate(offsetX, offsetY);
  g.scale(scale, scale);

  const p = new Pen(g);

  // Outfit configuration
  const outfit: CharacterOutfit = {
    ...DEFAULT_OUTFIT,
    ...(options.outfit ?? {}),
  };

  const prop: PropType = options.prop ?? "magnifying_glass";
  const facing = options.facing ?? 0.2; // slight 3/4 turn
  const look = options.look ?? 0;
  const seed = options.seed ?? 42;
  const light = options.lightAngle ?? rad(-120);
  const thickAngle = getThickAngle(light);

  // Deterministic eye blink: blink every ~120 frames for 4 frames, or manual override
  let blink = 0;
  if (options.blink !== undefined) {
    blink = typeof options.blink === "boolean" ? (options.blink ? 1 : 0) : options.blink;
  } else {
    const cycle = frame % 130;
    if (cycle >= 120 && cycle <= 124) blink = 1;
  }

  // Anatomy layout in 600 x 1000 design space:
  // Head width = 2 * a = 210, Head height = 2 * b ~ 198
  // Total character height ~ 3.5 heads ~ 700 units (y from ~240 to 940)
  const headHalfW = 105;
  const H = makeHeadBlob(seed, headHalfW, facing);
  const W = 2 * H.a;
  const HH = 2 * H.b;
  const u = W / 100; // design unit: 1% of head width ~ 2.1 units

  const soleY = 940;
  const legLength = 1.3 * HH; // ~257 units
  const torsoLength = 1.2 * HH; // ~237 units
  const hipY = soleY - legLength; // ~683
  const neckY = hipY - torsoLength; // ~446
  const headCenterY = neckY - H.b; // ~347

  // Limb dimensions:
  // Thin noodle limbs (~0.09 head width, ~8px stroke in design space)
  const limbStrokeW = Math.max(7, 0.09 * W); // ~18.9 design units
  const armStrokeW = limbStrokeW * 0.9;
  const legStrokeW = limbStrokeW;

  const legCol = mix(outfit.pants, INK, 0.35);
  const armCol = mix(outfit.jacket, INK, 0.3);

  // ---- 1. Legs and Boots (Behind Body) ----
  for (const side of [-1, 1] as const) {
    const legX = 300 + side * 22 * u;
    const footX = legX + side * 6 * u;
    const footY = soleY - 6 * u;

    // Curved noodle leg
    const knee: P2 = [legX + side * 4 * u, (hipY + footY) / 2];
    p.stroke(curve([legX, hipY], knee, [footX, footY]), legStrokeW, legCol);

    // Trousers cuff fold
    p.stroke(
      [
        [footX - 10 * u, footY - 8 * u],
        [footX + 10 * u, footY - 8 * u],
      ],
      3 * u,
      INK
    );

    // Boot sole and upper
    p.poly(
      [
        [footX - 12 * u, footY - 14 * u],
        [footX + 16 * u * side, footY - 14 * u],
        [footX + 22 * u * side, footY],
        [footX - 14 * u, footY],
      ],
      outfit.boots,
      3.5 * u
    );
    // Boot heel & sole line
    p.stroke(
      [
        [footX - 14 * u, footY],
        [footX + 22 * u * side, footY],
      ],
      3 * u,
      INK
    );
  }

  // ---- 2. Torso (Vest, Jacket, Collared Shirt) ----
  const torsoBlobDef: BlobDef = {
    a: 0.52 * W,
    b: 0.5 * torsoLength,
    nTop: 2.1,
    nBot: 2.5,
    egg: 0.12,
    asym: 0.04 * facing,
    rot: 0,
    noise: 0.005,
    seed: seed + 5,
  };
  const torsoCenterY = neckY + torsoBlobDef.b;
  const torsoPts = blobPts(300 + 4 * u * facing, torsoCenterY, torsoBlobDef);

  // Base jacket fill with linear gradient shading
  p.gradFill(torsoPts, outfit.jacket, mul(outfit.jacket, SH_CLOTH), light);

  // Clothing details clipped inside torso:
  p.clip(torsoPts, () => {
    // Vest interior (center panel)
    const vestPts: P2[] = [
      [300 - 32 * u, neckY - 5 * u],
      [300 + 32 * u, neckY - 5 * u],
      [300 + 38 * u, hipY + 10 * u],
      [300 - 38 * u, hipY + 10 * u],
    ];
    p.gradFill(vestPts, outfit.vest, mul(outfit.vest, SH_CLOTH), light);
    p.stroke([[300 - 32 * u, neckY - 5 * u], [300 - 38 * u, hipY + 10 * u]], 3 * u, INK);
    p.stroke([[300 + 32 * u, neckY - 5 * u], [300 + 38 * u, hipY + 10 * u]], 3 * u, INK);

    // Collared white shirt V-neck opening
    const shirtV: P2[] = [
      [300 - 18 * u, neckY - 5 * u],
      [300 + 18 * u, neckY - 5 * u],
      [300, neckY + 45 * u],
    ];
    p.poly(shirtV, outfit.shirt, 2.5 * u);

    // Dark silk cravat / tie inside collar
    p.poly(
      [
        [300 - 6 * u, neckY + 5 * u],
        [300 + 6 * u, neckY + 5 * u],
        [300 + 4 * u, neckY + 38 * u],
        [300 - 4 * u, neckY + 38 * u],
      ],
      outfit.tie,
      2 * u
    );

    // Vest center seam and 4 antique brass buttons
    p.stroke([[300 + 2 * u * facing, neckY + 45 * u], [300 + 2 * u * facing, hipY - 5 * u]], 2.5 * u, INK);
    for (let i = 0; i < 4; i++) {
      const by = neckY + (55 + i * 22) * u;
      p.dot(300 + 2 * u * facing, by, 3.8 * u, INK);
      p.dot(300 + 2 * u * facing, by, 2.8 * u, outfit.buttons);
    }

    // Vest pocket welt
    p.stroke([[300 + 16 * u, hipY - 26 * u], [300 + 30 * u, hipY - 26 * u]], 3 * u, INK);

    // Gold pocket watch chain draping from vest pocket if watch prop is selected
    if (prop === "pocket_watch") {
      const chainCurve = curve([300 + 23 * u, hipY - 26 * u], [300 + 14 * u, hipY - 10 * u], [300 + 2 * u * facing, hipY - 33 * u]);
      p.stroke(chainCurve, 2.2 * u, BRASS_GOLD);
    }
  });

  // Torso thick-thin plum contour outline
  p.inkRing(torsoPts, 6 * u, thickAngle);

  // Crisp shirt collar flaps over torso neckline
  p.poly(
    [
      [300 - 24 * u, neckY - 4 * u],
      [300 - 5 * u, neckY + 16 * u],
      [300 - 2 * u, neckY - 4 * u],
    ],
    outfit.shirt,
    3 * u
  );
  p.poly(
    [
      [300 + 24 * u, neckY - 4 * u],
      [300 + 5 * u, neckY + 16 * u],
      [300 + 2 * u, neckY - 4 * u],
    ],
    outfit.shirt,
    3 * u
  );

  // ---- 3. Head & 14-Expression Face ----
  const headPts = blobPts(300 + 5 * u * facing, headCenterY, H);

  // Head shaded skin fill
  p.shadedFill(
    headPts,
    outfit.skin ?? SKIN,
    mul(outfit.skin ?? SKIN, SH_SKIN),
    light,
    H.a,
    0.45
  );

  // Tailored sideburns / hairline behind face
  if (outfit.hair) {
    p.clip(headPts, () => {
      // Sideburn on facing edge
      const s = facing >= 0 ? 1 : -1;
      p.poly(
        [
          [300 + s * 45 * u, headCenterY - 40 * u],
          [300 + s * 46 * u, headCenterY + 15 * u],
          [300 + s * 38 * u, headCenterY + 12 * u],
          [300 + s * 35 * u, headCenterY - 35 * u],
        ],
        outfit.hair,
        2 * u
      );
    });
  }

  // Thick-thin plum contour outline around head
  // Thicker at base (~4.5px ratio), thinner at crown (~2.5px ratio)
  p.inkRing(headPts, 6.5 * u, thickAngle, 0.42);

  // Facial features
  const faceCX = 300 + 6 * u * facing;
  const faceCY = headCenterY + 2 * u;

  drawEyesAndBrows(p, faceCX, faceCY, u, expression, facing, look, blink, outfit.skin ?? SKIN);
  drawMouth(p, faceCX + 3 * u * facing, faceCY + 23 * u, u, expression);

  // ---- 4. Arms & Held Prop ----
  // Left arm (relaxed at side or raised if thinking)
  const leftShoulder: P2 = [300 - 45 * u, neckY + 18 * u];
  if (expression === "thinking") {
    // Thinking pose: left hand raised touching chin
    const elbow: P2 = [leftShoulder[0] - 22 * u, neckY + 55 * u];
    const hand: P2 = [faceCX - 12 * u, faceCY + 25 * u];
    p.stroke(curve(leftShoulder, elbow, hand), armStrokeW, armCol);
    p.dot(hand[0], hand[1], 6 * u, INK); // Ink-dot hand
  } else {
    // Resting arm
    const elbow: P2 = [leftShoulder[0] - 18 * u, neckY + 70 * u];
    const hand: P2 = [leftShoulder[0] - 8 * u, hipY + 15 * u];
    p.stroke(curve(leftShoulder, elbow, hand), armStrokeW, armCol);
    p.dot(hand[0], hand[1], 6 * u, INK); // Ink-dot hand
  }

  // Right arm (holding the vintage prop)
  const rightShoulder: P2 = [300 + 45 * u, neckY + 18 * u];
  if (prop !== "none") {
    // Right arm bent forward holding prop
    const elbow: P2 = [rightShoulder[0] + 28 * u, neckY + 58 * u];
    const hand: P2 = [rightShoulder[0] + 34 * u, neckY + 25 * u];

    p.stroke(curve(rightShoulder, elbow, hand), armStrokeW, armCol);

    // Draw the held prop
    if (prop === "magnifying_glass") {
      drawMagnifyingGlass(p, hand[0] + 5 * u, hand[1] - 8 * u, rad(-25), 1.25);
    } else if (prop === "pocket_watch") {
      const secVal = options.tickingSec ?? Math.floor((frame % 1800) / 30);
      drawPocketWatch(p, hand[0] + 8 * u, hand[1] + 12 * u, rad(10), secVal, 1.2);
    }

    // Ink-dot hand gripping the prop
    p.dot(hand[0], hand[1], 6.5 * u, INK);
  } else {
    // Resting right arm
    const elbow: P2 = [rightShoulder[0] + 18 * u, neckY + 70 * u];
    const hand: P2 = [rightShoulder[0] + 8 * u, hipY + 15 * u];
    p.stroke(curve(rightShoulder, elbow, hand), armStrokeW, armCol);
    p.dot(hand[0], hand[1], 6 * u, INK);
  }

  g.restore();
}

// ---------------- CanvasTexture Caching System ----------------
interface CachedTextureEntry {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  key: string;
  lastUsedFrame: number;
}

const textureCache = new Map<string, CachedTextureEntry>();

/** Generates deterministic cache key */
export function getCharacterCacheKey(
  expression: CharacterExpression,
  prop: PropType,
  facing: number,
  look: number,
  blink: boolean | number,
  frame: number,
  outfit?: Partial<CharacterOutfit>
): string {
  // Quantize subtle continuous values for cache hit rate
  const f = Math.round(facing * 10) / 10;
  const l = Math.round(look * 10) / 10;
  const b = typeof blink === "number" ? Math.round(blink * 10) / 10 : blink ? 1 : 0;
  // If pocket watch, quantize ticking second
  const sec = prop === "pocket_watch" ? Math.floor((frame % 1800) / 30) : 0;
  const outfitKey = outfit ? JSON.stringify(outfit) : "";
  return `${expression}_${prop}_f${f}_l${l}_b${b}_s${sec}_${outfitKey}`;
}

/**
 * Creates or retrieves a cached THREE.CanvasTexture for a given expression and options.
 * Eliminates redundant canvas creations and GPU texture uploads.
 */
export function getCharacterTexture(
  expression: CharacterExpression = "neutral",
  frame = 0,
  options: CharacterDrawOptions = {},
  canvasWidth = 1024,
  canvasHeight = 1024
): THREE.CanvasTexture {
  const prop = options.prop ?? "magnifying_glass";
  const facing = options.facing ?? 0.2;
  const look = options.look ?? 0;
  const blink = options.blink ?? false;

  const key = `${canvasWidth}x${canvasHeight}_${getCharacterCacheKey(
    expression,
    prop,
    facing,
    look,
    blink,
    frame,
    options.outfit
  )}`;

  let entry = textureCache.get(key);
  if (!entry) {
    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    drawCharacter(canvas, expression, frame, options);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;

    entry = { canvas, texture, key, lastUsedFrame: frame };
    textureCache.set(key, entry);
  } else {
    // If dynamic parameters (like pocket watch second tick) changed on existing entry:
    drawCharacter(entry.canvas, expression, frame, options);
    entry.texture.needsUpdate = true;
    entry.lastUsedFrame = frame;
  }

  return entry.texture;
}

/** Utility to flush texture cache if needed */
export function clearCharacterTextureCache(): void {
  for (const entry of textureCache.values()) {
    entry.texture.dispose();
  }
  textureCache.clear();
}

// ---------------- Shadow Textures ----------------
let contactShadowTex: THREE.CanvasTexture | null = null;
let wallShadowTex: THREE.CanvasTexture | null = null;

/** Soft contact shadow radial gradient oval on the floor beneath feet */
export function createContactShadowTexture(size = 256): THREE.CanvasTexture {
  if (contactShadowTex) return contactShadowTex;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext("2d")!;
  const cx = size / 2,
    cy = size / 2;

  // Soft plum-dark radial gradient with smooth storybook falloff
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, size / 2);
  gr.addColorStop(0, "rgba(45, 32, 54, 0.50)");
  gr.addColorStop(0.3, "rgba(45, 32, 54, 0.35)");
  gr.addColorStop(0.6, "rgba(45, 32, 54, 0.18)");
  gr.addColorStop(0.85, "rgba(45, 32, 54, 0.05)");
  gr.addColorStop(1, "rgba(45, 32, 54, 0)");

  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);

  contactShadowTex = new THREE.CanvasTexture(canvas);
  contactShadowTex.colorSpace = THREE.SRGBColorSpace;
  return contactShadowTex;
}

/** Soft vertical cast shadow capsule on the back wall */
export function createWallShadowTexture(w = 256, h = 512): THREE.CanvasTexture {
  if (wallShadowTex) return wallShadowTex;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  const cx = w / 2,
    cy = h / 2;

  // Soft vertical diffused silhouette shadow
  g.save();
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, h / 2);
  gr.addColorStop(0, "rgba(24, 15, 26, 0.65)");
  gr.addColorStop(0.35, "rgba(24, 15, 26, 0.42)");
  gr.addColorStop(0.65, "rgba(24, 15, 26, 0.16)");
  gr.addColorStop(0.85, "rgba(24, 15, 26, 0.04)");
  gr.addColorStop(1, "rgba(24, 15, 26, 0)");

  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(cx, cy, w * 0.44, h * 0.46, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  wallShadowTex = new THREE.CanvasTexture(canvas);
  wallShadowTex.colorSpace = THREE.SRGBColorSpace;
  return wallShadowTex;
}
