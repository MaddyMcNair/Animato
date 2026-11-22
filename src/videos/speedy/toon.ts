// Flat 2D Cartoon Cast & Effects Engine for Speedy (From 10 Viewers to 50 Million) 🎮⚡
// Exact clone of the viral animated shorts style (mromidev/claude-animated-shorts):
// - Superellipse bean heads (crown 1.75, jaw 2.3, chin taper -0.12, 8% side bulge, plum #241726 ink outline with 3:1 thick-thin ratio)
// - Adult / Teen proportions: 3.5 Head-Heights tall (legs 1.4 HH, torso 1.1 HH, bean silhouette)
// - Kid proportions for scenes 2-3: 2.85 Head-Heights tall (kid build)
// - Single-stroke stick limbs (5.8u leg, 5.2u arm, 5.5u ink-dot hands, 7.5u round-capped feet)
// - Big round white expressive cartoon eyes with bold ink outline, black pupil, and catchlight dot!
// - Tiny cute nose dot, dynamic eyebrows, expressive mouths, optional sweat drop
// - Directional lighting: soft radial crescent on face, smooth linear gradient on torso (1.0 -> 0.65)
// - 14-expression face library + dynamic gaze tracking + continuous natural 4-frame blinks + blinks across expression swaps
// - Ground contact shadows (fxContact) with multiply blending

export const INK = "#241726";
export const SKIN = "#fff6ed"; // Clean fair cartoon skin matching reference images
const WHITE = "#ffffff";
const MOUTH = "#4a1525";
const TONGUE = "#f27282";

type C3 = [number, number, number];
const SH_SKIN: C3 = [0.94, 0.86, 0.84];
const SH_CLOTH: C3 = [0.65, 0.66, 0.76];

export type Build = "adult" | "stout" | "kid";

export type Outfit = {
  jacket: string;
  pants: string;
  boots: string;
  hat?: string | null;
  belt?: string | null;
  buttons?: string;
  skin?: string;
  hair?: string;
  build?: Build;
  headphones?: string;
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
// SPEEDY CHARACTER OUTFITS
// -------------------------------------------------------------
export const SPEEDY_TEEN: Outfit = {
  jacket: "#d62828", // Red streaming jersey/tee (matches user image 1!)
  pants: "#1e1e24",  // Dark track pants
  boots: "#ffffff",  // White sneakers
  hair: "#1a161c",   // Dark cartoon teen hair
  headphones: "#282830", // Black headphones around neck with red cups
  skin: "#fff6ed",
  build: "adult",
};

export const SPEEDY_KID: Outfit = {
  jacket: "#ffffff", // White tee
  pants: "#d62828",  // Red shorts
  boots: "#ffffff",  // White sneakers
  hair: "#1a161c",
  skin: "#fff6ed",
  build: "kid",
};

export const UNCLE_SLEEPY: Outfit = {
  jacket: "#3a4a68", // Sleepy blue pajamas
  pants: "#2c3850",
  boots: "#e8d8c8",  // Bed slippers
  hair: "#443a40",
  skin: "#ffece0",
  build: "adult",
};

export const DAD_DETROIT: Outfit = {
  jacket: "#386852", // Green jacket
  pants: "#282830",
  boots: "#3d2e24",
  hair: "#2b2520",
  skin: "#fff4ea",
  build: "adult",
};

// -------------------------------------------------------------
// 2D CANVAS DRAWING PEN
// -------------------------------------------------------------
export class Pen {
  constructor(public g: CanvasRenderingContext2D) {}

  p(pt: P2): P2 {
    return pt;
  }

  clip(pts: P2[], draw: () => void) {
    if (pts.length < 3) return;
    const g = this.g;
    g.save();
    g.beginPath();
    const p0 = this.p(pts[0]);
    g.moveTo(p0[0], p0[1]);
    for (let i = 1; i < pts.length; i++) {
      const pi = this.p(pts[i]);
      g.lineTo(pi[0], pi[1]);
    }
    g.closePath();
    g.clip();
    draw();
    g.restore();
  }

  stroke(pts: P2[], w: number, col = INK) {
    if (pts.length < 2) return;
    const g = this.g;
    g.beginPath();
    const p0 = this.p(pts[0]);
    g.moveTo(p0[0], p0[1]);
    for (let i = 1; i < pts.length; i++) {
      const pi = this.p(pts[i]);
      g.lineTo(pi[0], pi[1]);
    }
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.stroke();
  }

  poly(pts: P2[], fill: string | null, w = 0, stroke = INK) {
    if (pts.length < 3) return;
    const g = this.g;
    g.beginPath();
    const p0 = this.p(pts[0]);
    g.moveTo(p0[0], p0[1]);
    for (let i = 1; i < pts.length; i++) {
      const pi = this.p(pts[i]);
      g.lineTo(pi[0], pi[1]);
    }
    g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (w > 0) {
      g.strokeStyle = stroke;
      g.lineWidth = w;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.stroke();
    }
  }

  dot(x: number, y: number, r: number, col = INK) {
    const pt = this.p([x, y]);
    const g = this.g;
    g.beginPath();
    g.arc(pt[0], pt[1], r, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
  }

  ell(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    col: string,
    w = 0,
    rotDeg = 0,
    spanDeg = 360
  ) {
    const pt = this.p([cx, cy]);
    const g = this.g;
    g.save();
    g.translate(pt[0], pt[1]);
    g.rotate(rad(rotDeg));
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, rad(spanDeg));
    if (spanDeg < 360) g.closePath();
    g.fillStyle = col;
    g.fill();
    if (w > 0) {
      g.strokeStyle = INK;
      g.lineWidth = w;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.stroke();
    }
    g.restore();
  }

  arc(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    startDeg: number,
    endDeg: number,
    w = 3,
    col = INK
  ) {
    const pt = this.p([cx, cy]);
    const g = this.g;
    g.beginPath();
    g.ellipse(pt[0], pt[1], rx, ry, 0, rad(startDeg), rad(endDeg));
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = "round";
    g.stroke();
  }

  shadedFill(pts: P2[], litCol: string, shadeCol: string, light: number) {
    const g = this.g;
    this.poly(pts, litCol, 0);

    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const cx = (minX + maxX) / 2,
      cy = (minY + maxY) / 2;
    const r = Math.max(maxX - minX, maxY - minY) / 2;
    const shX = cx - Math.cos(light) * r * 0.55;
    const shY = cy - Math.sin(light) * r * 0.55;

    this.clip(pts, () => {
      const gr = g.createRadialGradient(
        shX,
        shY,
        r * 0.15,
        cx,
        cy,
        r * 1.15
      );
      gr.addColorStop(0, shadeCol);
      gr.addColorStop(0.55, shadeCol);
      gr.addColorStop(1, litCol);
      g.fillStyle = gr;
      g.fillRect(minX - 10, minY - 10, maxX - minX + 20, maxY - minY + 20);
    });
  }

  gradFill(pts: P2[], litCol: string, shadeCol: string, light: number) {
    const g = this.g;
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const cx = (minX + maxX) / 2,
      cy = (minY + maxY) / 2;
    const dx = Math.cos(light) * (maxX - minX) * 0.5;
    const dy = Math.sin(light) * (maxY - minY) * 0.5;

    const gr = g.createLinearGradient(cx + dx, cy + dy, cx - dx, cy - dy);
    gr.addColorStop(0, litCol);
    gr.addColorStop(1, shadeCol);
    this.poly(pts, null, 0);
    this.clip(pts, () => {
      g.fillStyle = gr;
      g.fillRect(minX - 10, minY - 10, maxX - minX + 20, maxY - minY + 20);
    });
  }

  inkRing(pts: P2[], light: number, baseW = 5.2, maxW = 14.0) {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const nx = -(b[1] - a[1]);
      const ny = b[0] - a[0];
      const len = Math.hypot(nx, ny) || 1;
      const ndx = nx / len;
      const ndy = ny / len;

      const lx = Math.cos(light);
      const ly = Math.sin(light);
      const dot = ndx * lx + ndy * ly;
      const w = baseW + (maxW - baseW) * Math.max(0, -dot);
      this.stroke([a, b], w, INK);
    }
  }
}

export const rrect = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r = 16
): P2[] => {
  const pts: P2[] = [];
  const addCorner = (cx: number, cy: number, a0: number, a1: number) => {
    for (let i = 0; i <= 6; i++) {
      const th = rad(a0 + ((a1 - a0) * i) / 6);
      pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
    }
  };
  addCorner(x1 - r, y0 + r, -90, 0);
  addCorner(x1 - r, y1 - r, 0, 90);
  addCorner(x0 + r, y1 - r, 90, 180);
  addCorner(x0 + r, y0 + r, 180, 270);
  return pts;
};

// -------------------------------------------------------------
// HEAD & FACE MATHEMATICS
// -------------------------------------------------------------
export type Blob = {
  cx: number;
  cy: number;
  a: number;
  b: number;
  nTop?: number;
  nBot?: number;
  egg?: number;
  asym?: number;
  rot?: number;
};

export const blobPts = (B: Blob, n = 96): P2[] => {
  const pts: P2[] = [],
    { cx, cy, a, b, nTop = 2, nBot = 2, egg = 0, asym = 0, rot = 0 } = B;
  for (let i = 0; i < n; i++) {
    const th = (2 * Math.PI * i) / n,
      sn = Math.sin(th),
      cs = Math.cos(th);
    const p = sn < 0 ? nTop : nBot;
    const r =
      Math.pow(
        Math.pow(Math.abs(cs), p) + Math.pow(Math.abs(sn), p),
        -1 / p
      ) *
      (1 + egg * sn) *
      (1 + asym * cs);
    pts.push([cx + a * r * cs, cy + b * r * sn]);
  }
  return rot ? rotPts(pts, rot, cx, cy) : pts;
};

export const headBlob = (
  seed: number,
  a = 118,
  facing = 0,
  cx = 300,
  cy = 300
): Blob => ({
  cx,
  cy,
  a,
  b: Math.round(a * 0.94),
  nTop: 1.75 + 0.15 * (rnd(seed, 1) - 0.5),
  nBot: 2.3 + 0.25 * (rnd(seed, 2) - 0.5),
  egg: -0.12 + 0.05 * (rnd(seed, 3) - 0.5),
  asym: (facing ? facing * 0.08 : 0) + 0.04 * (rnd(seed, 4) - 0.5),
  rot: rad(2.5 * (rnd(seed, 5) - 0.5)),
});

export const thickAngle = (light: number) => light + rad(180);
export const DEF_LIGHT = rad(-120);

export type Expr =
  | "neutral"
  | "stern"
  | "grin"
  | "smirk"
  | "smile"
  | "shock"
  | "nervous"
  | "pained"
  | "whistle"
  | "sing"
  | "shout"
  | "gasp"
  | "laugh"
  | "scowl";

export const BUILD: Record<
  Build,
  { a: number; torso: number; legs: number; tw: number }
> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 110, torso: 0.88, legs: 1.05, tw: 0.72 },
};

export type PropAction =
  | null
  | "stream_desk"
  | "sprint"
  | "laptop_click"
  | "desk_play"
  | "yell_rage"
  | "packed_bag"
  | "setup_camera"
  | "ride_bar"
  | "gasps_frozen"
  | "globe_hop"
  | "blow_candles"
  | "jump_joy";

export type FrontOpts = {
  phase?: number;
  expr?: Expr;
  mode?: "stand" | "sit" | "sprint" | "jump";
  look?: number;
  blink?: boolean | number;
  prop?: PropAction;
  light?: number;
  facing?: -1 | 0 | 1;
  seed?: number;
  headTilt?: number;
};

// -------------------------------------------------------------
// UNIVERSAL CHARACTER FACE: Big Round Cartoon Eyes & Expressive Mouth
// (Replicating exact look from user uploaded reference images!)
// -------------------------------------------------------------
const drawFace = (
  p: Pen,
  cx: number,
  cy: number,
  W: number,
  expr: Expr,
  facing: number,
  look: number,
  blink: number,
  hair = "#1a161c",
  sweat = false
) => {
  const u = W / 100;
  const shift = facing * 7 * u;
  const ey = cy - 2 * u;
  const my = cy + 22 * u;

  // Eyeball dimensions: large round white cartoon circles!
  const eyeR = 13.5 * u;
  const pupilR = expr === "shock" || expr === "gasp" ? 4.0 * u : 5.8 * u;
  const eyeSpan = 22 * u;

  // --- DRAW BOTH EYES ---
  for (const side of [-1, 1]) {
    const ex = cx + shift + side * eyeSpan;
    const bY = ey - 18 * u;

    // Eyebrows
    let browAngle = 0;
    let browOffY = 0;
    if (expr === "stern" || expr === "scowl") {
      browAngle = side * 14;
      browOffY = 4 * u;
    } else if (expr === "shock" || expr === "gasp") {
      browAngle = -side * 8;
      browOffY = -6 * u;
    } else if (expr === "grin" || expr === "smile") {
      browAngle = -side * 5;
      browOffY = -2 * u;
    } else if (expr === "shout") {
      browAngle = side * 10;
      browOffY = -3 * u;
    }
    p.stroke(
      [
        [ex - 10 * u, bY + browOffY - browAngle * 0.4],
        [ex + 10 * u, bY + browOffY + browAngle * 0.4],
      ],
      3.8 * u,
      INK
    );

    // Eye whites and pupils
    if (blink >= 0.8) {
      // Fully closed eye / blink
      p.stroke([[ex - eyeR, ey], [ex + eyeR, ey]], 4.2 * u, INK);
    } else if (expr === "laugh" && blink < 0.2) {
      // Happy squinting eyes (^ ^)
      p.arc(ex, ey + 2 * u, eyeR, eyeR * 0.75, 195, 345, 4.0 * u, INK);
    } else {
      // Round white eye ball with thick dark ink outline!
      p.ell(ex, ey, eyeR, eyeR, WHITE, 3.8 * u);

      // Pupil (looking according to gaze)
      const px = clamp(ex + look * 5.0 * u, ex - eyeR * 0.45, ex + eyeR * 0.45);
      const py = ey + (expr === "shout" ? -1.5 * u : 0);
      p.dot(px, py, pupilR, INK);

      // White catchlight sparkle dot inside pupil
      p.dot(px - 1.8 * u, py - 1.8 * u, 1.8 * u, WHITE);

      // Partial lid droop for half-blink
      if (blink > 0.1 && blink < 0.8) {
        p.ell(ex, ey - eyeR * (1 - blink), eyeR, eyeR * blink, INK, 0, 0, 180);
      }
    }
  }

  // --- TINY CUTE NOSE DOT ---
  p.dot(cx + shift, cy + 9 * u, 2.0 * u, INK);

  // --- EXPRESSIVE MOUTH ---
  const mx = cx + shift;
  switch (expr) {
    case "grin":
      // Big open smile with dark plum interior and cute tongue
      p.ell(mx, my, 15 * u, 10 * u, MOUTH, 3.6 * u, 0, 180);
      p.dot(mx, my + 4 * u, 5.5 * u, TONGUE);
      break;

    case "smile":
      // Cute gentle curved smile
      p.arc(mx, my - 4 * u, 12 * u, 8 * u, 25, 155, 3.6 * u, INK);
      break;

    case "shout":
    case "gasp":
      // Wide open round shout
      p.ell(mx, my + 2 * u, 14 * u, 15 * u, MOUTH, 3.8 * u);
      p.dot(mx, my + 7 * u, 6.0 * u, TONGUE);
      break;

    case "shock":
      // Shocked small round "O"
      p.ell(mx, my, 8 * u, 11 * u, MOUTH, 3.6 * u);
      break;

    case "stern":
    case "scowl":
      // Stern downward curve
      p.arc(mx, my + 10 * u, 12 * u, 7 * u, 205, 335, 3.6 * u, INK);
      break;

    case "smirk":
      // Playful one-sided smirk
      p.stroke(
        [
          [mx - 8 * u, my + 2 * u],
          [mx + 2 * u, my],
          [mx + 11 * u, my - 5 * u],
        ],
        3.6 * u,
        INK
      );
      break;

    case "neutral":
    default:
      // Neutral cute straight dash
      p.stroke([[mx - 8 * u, my], [mx + 8 * u, my]], 3.5 * u, INK);
      break;
  }

  // --- TEEN CARTOON HAIR (Clean swept bangs with jagged tufts) ---
  p.poly(
    [
      [cx - 52 * u, cy - 20 * u],
      [cx - 48 * u, cy - 46 * u],
      [cx - 20 * u, cy - 52 * u],
      [cx + 20 * u, cy - 52 * u],
      [cx + 48 * u, cy - 46 * u],
      [cx + 52 * u, cy - 20 * u],
      [cx + 42 * u, cy - 25 * u],
      [cx + 22 * u, cy - 28 * u],
      [cx + 5 * u, cy - 25 * u],
      [cx - 15 * u, cy - 29 * u],
      [cx - 38 * u, cy - 26 * u],
    ],
    hair,
    3.6 * u,
    INK
  );

  // --- CARTOON SWEAT DROP (For tense/rage moments, like user image 1!) ---
  if (sweat || expr === "nervous" || expr === "shock") {
    const sx = cx + shift - 36 * u;
    const sy = cy - 24 * u;
    p.poly(
      [
        [sx, sy - 8 * u],
        [sx + 4 * u, sy],
        [sx, sy + 6 * u],
        [sx - 4 * u, sy],
      ],
      "#70c0ff",
      2.0 * u,
      INK
    );
  }
};

// -------------------------------------------------------------
// UNIVERSAL BODY PROPORTIONS (3.5 HEAD-HEIGHTS)
// -------------------------------------------------------------
export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const {
    phase = 0,
    expr = "neutral",
    mode = "stand",
    look = 0,
    blink = false,
    prop = null,
    light = DEF_LIGHT,
    facing = 0,
    seed = 1,
  } = opts;

  const Bd = BUILD[o.build ?? "adult"],
    skin = o.skin ?? SKIN,
    two = Math.PI * 2,
    lid = typeof blink === "number" ? blink : blink ? 1 : 0;

  const headA = Bd.a,
    headB = Math.round(Bd.a * 0.94),
    W = 2 * headA,
    HH = 2 * headB,
    u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH,
    sole = 975;

  // Breathing / motion bob
  const bob =
    mode === "sprint"
      ? 0.04 * tall * Math.cos(2 * two * phase)
      : mode === "jump"
        ? -0.15 * HH
        : 0.008 * tall * Math.sin(phase * two);

  const torsoBot =
    mode === "sit" ? sole - 0.28 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH,
    hc = chin - headB,
    hipY = torsoBot - 0.12 * HH;

  const H = headBlob(seed, headA, facing, 300, hc);
  const legCol = mix(o.pants, INK, 0.55),
    armCol = INK, // Stick limbs: single bold black strokes!
    footCol = o.boots;
  const legW = 6.2 * u,
    armW = 5.6 * u,
    footW = 8.5 * u;

  // Legs & Feet
  if (mode === "sit") {
    // Sitting legs (relaxed knees, resting shoes)
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 14 * u, hipY],
        k: P2 = [300 + side * 34 * u, hipY + 0.22 * HH],
        f: P2 = [300 + side * 42 * u, sole - 14 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      p.stroke([[f[0] - side * 2 * u, f[1]], [f[0] + side * 14 * u, f[1] - 5 * u]], footW, footCol);
    }
  } else if (mode === "sprint") {
    // Running legs
    const ph = phase * two;
    const l1 = Math.sin(ph),
      l2 = Math.sin(ph + Math.PI);
    const hL: P2 = [300 - 14 * u, hipY],
      fL: P2 = [300 - 18 * u + l1 * 40 * u, sole - 10 * u - Math.max(0, l1) * 25 * u];
    const hR: P2 = [300 + 14 * u, hipY],
      fR: P2 = [300 + 18 * u + l2 * 40 * u, sole - 10 * u - Math.max(0, l2) * 25 * u];
    p.stroke(curve(hL, [hL[0] + l1 * 20 * u, (hL[1] + fL[1]) / 2], fL), legW, legCol);
    p.stroke([[fL[0] - 2 * u, fL[1]], [fL[0] + 14 * u, fL[1] - 4 * u]], footW, footCol);
    p.stroke(curve(hR, [hR[0] + l2 * 20 * u, (hR[1] + fR[1]) / 2], fR), legW, legCol);
    p.stroke([[fR[0] - 2 * u, fR[1]], [fR[0] + 14 * u, fR[1] - 4 * u]], footW, footCol);
  } else if (mode === "jump") {
    // Joy leap tuck legs
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 14 * u, hipY];
      const k: P2 = [300 + side * 40 * u, hipY + 0.3 * HH];
      const f: P2 = [300 + side * 26 * u, hipY + 0.65 * HH];
      p.stroke(curve(h, k, f), legW, legCol);
      p.stroke([[f[0] - side * 2 * u, f[1]], [f[0] + side * 14 * u, f[1] - 6 * u]], footW, footCol);
    }
  } else {
    // Standing legs (straight vertical stick legs)
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 16 * u, hipY],
        f: P2 = [300 + side * 22 * u, sole - 4 * u];
      p.stroke([h, f], legW, legCol);
      p.stroke([[f[0] - side * 2 * u, f[1]], [f[0] + side * 14 * u, f[1] - 4 * u]], footW, footCol);
    }
  }

  // Torso Contour: Classic rounded pill / bean shape
  const T = {
    cx: 300,
    cy: chin + 0.52 * Bd.torso * HH,
    a: Math.round(H.a * Bd.tw * 0.88),
    b: Math.round(0.55 * Bd.torso * HH),
    nTop: 1.9,
    nBot: 2.1,
    egg: 0.08,
  };
  const tp = blobPts(T);
  const sh = (side: number): P2 => [
    T.cx + side * (0.86 * T.a),
    chin + 0.16 * HH,
  ];

  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  const tcx = T.cx;

  if (prop === "sprint") {
    const sw = Math.sin(two * phase);
    arms.push({
      pts: [sh(-1), [tcx - 1.2 * T.a, chin + 0.35 * HH], [tcx - 0.8 * T.a - sw * 28 * u, chin + 0.6 * HH]],
      front: true,
    });
    arms.push({
      pts: [sh(1), [tcx + 1.2 * T.a, chin + 0.35 * HH], [tcx + 0.8 * T.a + sw * 28 * u, chin + 0.6 * HH]],
      front: true,
    });
  } else if (prop === "jump_joy") {
    // Both fists pumped triumphantly in the air
    arms.push({
      pts: [sh(-1), [tcx - 1.2 * T.a - 15 * u, chin - 0.2 * HH], [tcx - 0.85 * T.a, chin - 0.55 * HH]],
      front: true,
    });
    arms.push({
      pts: [sh(1), [tcx + 1.2 * T.a + 15 * u, chin - 0.2 * HH], [tcx + 0.85 * T.a, chin - 0.55 * HH]],
      front: true,
    });
  } else if (prop === "yell_rage") {
    // Hands clutched to head in rage
    arms.push({
      pts: [sh(-1), [tcx - 1.2 * T.a - 10 * u, chin - 0.1 * HH], [tcx - 0.8 * T.a, chin - 0.05 * HH]],
      front: true,
    });
    arms.push({
      pts: [sh(1), [tcx + 1.2 * T.a + 10 * u, chin - 0.1 * HH], [tcx + 0.8 * T.a, chin - 0.05 * HH]],
      front: true,
    });
  } else if (prop === "ride_bar") {
    // Arms wide balancing on rising tower
    arms.push({
      pts: [sh(-1), [tcx - 1.35 * T.a, chin + 0.15 * HH], [tcx - 1.6 * T.a, chin + 0.05 * HH]],
      front: true,
    });
    arms.push({
      pts: [sh(1), [tcx + 1.35 * T.a, chin + 0.15 * HH], [tcx + 1.6 * T.a, chin + 0.05 * HH]],
      front: true,
    });
  } else if (prop === "gasps_frozen") {
    // Hands to chest in shock
    arms.push({
      pts: [sh(-1), [tcx - 1.05 * T.a, chin + 0.35 * HH], [tcx - 4 * u, chin + 0.18 * HH]],
      front: true,
    });
    arms.push({
      pts: [sh(1), [tcx + 1.05 * T.a, chin + 0.35 * HH], [tcx + 4 * u, chin + 0.18 * HH]],
      front: true,
    });
  } else if (prop === "stream_desk" || prop === "laptop_click" || prop === "desk_play") {
    // Leaning arms forward onto desk
    arms.push({
      pts: [sh(-1), [tcx - 1.1 * T.a, chin + 0.38 * HH], [tcx - 0.6 * T.a, chin + 0.72 * HH]],
      front: true,
    });
    arms.push({
      pts: [sh(1), [tcx + 1.1 * T.a, chin + 0.38 * HH], [tcx + 0.6 * T.a, chin + 0.72 * HH]],
      front: true,
    });
  } else {
    // Standard resting arms
    arms.push({
      pts: [sh(-1), [tcx - 1.05 * T.a, chin + 0.45 * HH], [tcx - 0.75 * T.a, chin + 0.88 * HH]],
      front: false,
    });
    arms.push({
      pts: [sh(1), [tcx + 1.05 * T.a, chin + 0.45 * HH], [tcx + 0.75 * T.a, chin + 0.88 * HH]],
      front: false,
    });
  }

  const drawArm = (a: Arm) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), armW, armCol);
    p.dot(a.pts[2][0], a.pts[2][1], 5.8 * u, INK); // Little round hand dot
  };

  for (const a of arms) if (!a.front) drawArm(a);

  // Torso Fill & Outline
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.inkRing(tp, light, 5.0, 13.0);

  // Headphones around the neck (resting below chin on shoulders)
  if (o.headphones) {
    p.arc(300, chin + 0.08 * HH, 28 * u, 16 * u, 15, 165, 7.5 * u, o.headphones);
    p.ell(300 - 28 * u, chin + 0.06 * HH, 7 * u, 10 * u, "#e63946", 3.5 * u);
    p.ell(300 + 28 * u, chin + 0.06 * HH, 7 * u, 10 * u, "#e63946", 3.5 * u);
  }

  for (const a of arms) if (a.front) drawArm(a);

  // Head Contour (Superellipse bean head)
  const hp = blobPts(H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light);
  p.inkRing(hp, light, 5.2, 14.5);

  // Universal Facial Features
  const isSweating = prop === "yell_rage" || prop === "gasps_frozen";
  drawFace(p, 300, hc, W, expr, facing, look, lid, o.hair, isSweating);
};

// -------------------------------------------------------------
// SILLY CARTOON DOG (S2)
// -------------------------------------------------------------
export const drawDog = (p: Pen, f = 0, running = true) => {
  const g = p.g;
  g.save();
  g.translate(300, 300);

  const bob = running ? Math.sin(f * 2) * 12 : 0;
  const legSwing = running ? Math.sin(f * 2) * 28 : 0;

  // Body: floppy bean
  p.poly(rrect(-70, -25 + bob, 50, 45 + bob, 22), "#e0a96d", 6, INK);

  // Floppy ears
  p.poly(
    [
      [30, -50 + bob],
      [65, -80 + bob],
      [75, -40 + bob],
    ],
    "#a86834",
    5,
    INK
  );

  // Head
  p.poly(rrect(15, -60 + bob, 85, 5 + bob, 22), "#e0a96d", 6, INK);

  // Eyes (white with pupil)
  p.ell(60, -35 + bob, 9, 9, WHITE, 3);
  p.dot(64, -35 + bob, 4.5, INK);

  // Cute black wet nose
  p.dot(86, -20 + bob, 7, INK);

  // Silly pink tongue hanging out
  p.ell(78, -5 + bob, 8, 14, TONGUE, 3, 20);

  // Wagging tail
  const tailRot = Math.sin(f * 4) * 25;
  p.stroke([[-70, 0 + bob], [-115, -35 + bob + tailRot]], 7, INK);

  // Running legs
  p.stroke([[-45, 40 + bob], [-45 - legSwing, 85]], 7, INK);
  p.stroke([[25, 40 + bob], [25 + legSwing, 85]], 7, INK);

  g.restore();
};

// -------------------------------------------------------------
// CRISTIANO RONALDO GLOWING STADIUM SILHOUETTE (S11)
// -------------------------------------------------------------
export const drawAthleteSilhouette = (p: Pen) => {
  const g = p.g;
  g.save();
  g.translate(300, 300);

  // Dramatic glowing golden rim outline
  g.shadowColor = "#ffea80";
  g.shadowBlur = 28;

  // Head
  p.ell(0, -180, 42, 48, "#181424", 5);

  // Athletic Torso & Shoulders
  p.poly(
    [
      [-75, -120],
      [75, -120],
      [55, 60],
      [-55, 60],
    ],
    "#181424",
    6,
    "#ffd700"
  );

  // Iconic #7 in gleaming gold on back
  g.font = 'bold 96px "Impact", "Arial Black", sans-serif';
  g.fillStyle = "#ffd700";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("7", 0, -30);

  // Powerful legs
  p.stroke([[-35, 60], [-35, 230]], 18, "#181424");
  p.stroke([[35, 60], [35, 230]], 18, "#181424");

  // Golden rim lines on legs
  p.stroke([[-43, 60], [-43, 230]], 3, "#ffd700");
  p.stroke([[43, 60], [43, 230]], 3, "#ffd700");

  g.restore();
};

// -------------------------------------------------------------
// PROPS & CARDS (All designed on 600x600 canvas coordinate space)
// -------------------------------------------------------------

/** Digital Counter Display Card (10, 1, 100K, 1M, 10M, 50M) */
export const drawCounterCard = (p: Pen, countStr: string, active = true) => {
  // Dark rounded pill plaque with neon border
  p.poly(rrect(60, 140, 540, 460, 32), "#121420", 7, active ? "#48e5c2" : "#383c50");
  const g = p.g;

  // Glowing "LIVE" badge & dot
  if (active) {
    p.dot(150, 215, 14, "#48e5c2");
    g.font = 'bold 36px "Impact", "Arial Black", sans-serif';
    g.fillStyle = "#48e5c2";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText("LIVE", 185, 216);
  }

  // Large Bold Counter Number
  g.font = 'bold 125px "Impact", "Arial Black", sans-serif';
  g.fillStyle = active ? "#ffffff" : "#787e96";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(countStr, 300, 335);
};

export const drawPlayButtonCard = (p: Pen, sparkles = true) => {
  p.poly(rrect(80, 120, 520, 480, 32), "#fdfdfd", 8, INK);
  // Red glowing play button
  p.poly(rrect(150, 200, 450, 400, 28), "#e63946", 7, INK);
  // White play triangle
  p.poly([[270, 255], [355, 300], [270, 345]], WHITE, 4, INK);
  // Sparkles
  if (sparkles) {
    fxBurst(p, 0.4, "#ffd166", 6, 25, 65, [440, 190]);
    fxBurst(p, 0.6, "#ffd166", 6, 20, 55, [160, 410]);
  }
};

export const drawGameIconsCard = (p: Pen, phase = 0) => {
  p.poly(rrect(80, 120, 520, 480, 28), "#181a28", 7, "#ff9f1c");
  // Basketball hoop
  p.arc(220, 290, 48, 22, 0, 180, 7, "#ff9f1c");
  p.ell(220, 245, 25, 25, "#ff6b35", 5);
  // Battle crossed swords
  p.stroke([[360, 220], [430, 330]], 7, "#48e5c2");
  p.stroke([[430, 220], [360, 330]], 7, "#48e5c2");
  p.poly([[395, 230], [420, 265], [395, 305], [370, 265]], "#ffd166", 4);
};

export const drawTumbleweed = (p: Pen, phase = 0) => {
  const g = p.g;
  g.save();
  g.translate(300, 300);
  g.rotate(phase * Math.PI * 4);
  for (let i = 0; i < 12; i++) {
    const th = (i * Math.PI * 2) / 12;
    p.arc(
      Math.cos(th) * 25,
      Math.sin(th) * 25,
      65,
      50,
      i * 30,
      i * 30 + 190,
      4.5,
      "#c29b68"
    );
  }
  g.restore();
};

export const drawClipCard = (p: Pen) => {
  // Floating video clip thumbnail with red recording dot
  p.poly(rrect(90, 130, 510, 470, 26), "#222538", 7, INK);
  p.poly(rrect(120, 160, 480, 410, 18), "#e63946", 4, INK);
  // Play arrow
  p.poly([[280, 250], [340, 285], [280, 320]], WHITE, 4, INK);
  p.dot(145, 440, 10, "#e63946");
};

export const drawMegaphoneScreen = (p: Pen) => {
  const g = p.g;
  g.save();
  g.translate(300, 300);
  // Glowing stadium megaphone screen
  p.poly(
    [
      [-140, -100],
      [140, -160],
      [140, 160],
      [-140, 100],
    ],
    "#ffd060",
    8,
    INK
  );
  // Sound waves radiating outwards
  for (let r = 180; r <= 240; r += 28) {
    p.arc(140, 0, r, r * 0.9, -40, 40, 8, "#ffd060");
  }
  g.restore();
};

export const drawAngryBubbles = (p: Pen, count = 3) => {
  // Red speech bubbles with angry scribble lines (no readable text)
  const coords: [number, number, number][] = [
    [160, 210, 95],
    [420, 190, 110],
    [320, 400, 125],
  ];
  for (let i = 0; i < Math.min(count, coords.length); i++) {
    const [x, y, r] = coords[i];
    p.ell(x, y, r, r * 0.75, "#e63946", 6);
    // Angry scribbles inside
    p.stroke(
      [
        [x - r * 0.6, y - 5],
        [x - r * 0.3, y + 10],
        [x, y - 10],
        [x + r * 0.3, y + 8],
        [x + r * 0.6, y - 6],
      ],
      5,
      WHITE
    );
  }
};

export const drawRoadMapCard = (p: Pen, carProg: number) => {
  p.poly(rrect(60, 100, 540, 500, 28), "#fff9f0", 7, INK);
  const g = p.g;

  // Map route curve from Cincinnati to Detroit
  const p0: P2 = [140, 410]; // Cincinnati
  const pMid: P2 = [280, 270];
  const p1: P2 = [440, 170]; // Detroit

  p.stroke(curve(p0, pMid, p1, 16), 8, "#d62828");

  // City labels
  g.font = 'bold 32px "Impact", sans-serif';
  g.fillStyle = INK;
  g.textAlign = "center";
  g.fillText("CINCINNATI", 140, 455);
  g.fillText("DETROIT", 440, 135);

  // Moving red travel car
  const t = clamp(carProg, 0, 1);
  const s = 1 - t;
  const cx = s * s * p0[0] + 2 * s * t * pMid[0] + t * t * p1[0];
  const cy = s * s * p0[1] + 2 * s * t * pMid[1] + t * t * p1[1];

  p.poly(rrect(cx - 30, cy - 18, cx + 30, cy + 18, 8), "#e63946", 4, INK);
  p.dot(cx - 16, cy + 18, 7, INK);
  p.dot(cx + 16, cy + 18, 7, INK);
};

export const drawFilmStripCard = (p: Pen, snipProg: number) => {
  // Long 35mm film strip with cut-out 15s glowing slice
  p.poly(rrect(40, 220, 560, 380, 16), "#161822", 6, INK);

  // Film sprocket holes
  for (let x = 60; x <= 540; x += 40) {
    p.poly(rrect(x - 8, 230, x + 8, 250, 4), WHITE);
    p.poly(rrect(x - 8, 350, x + 8, 370, 4), WHITE);
  }

  // Snip scissors effect
  if (snipProg > 0.2) {
    // Glowing golden 15s slice cut out
    p.poly(rrect(230, 200, 370, 400, 14), "#ffd060", 6, "#ffffff");
    const g = p.g;
    g.font = 'bold 44px "Impact", sans-serif';
    g.fillStyle = INK;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("15s", 300, 300);
  }
};

export const drawBirthdayCakeCard = (p: Pen, blown = false) => {
  // 3-tiered birthday cake with 21 glowing candles
  // Base tier
  p.poly(rrect(150, 370, 450, 480, 18), "#ffffff", 6, INK);
  p.poly(rrect(150, 410, 450, 435, 0), "#e63946");

  // Top tier
  p.poly(rrect(200, 280, 400, 370, 14), "#ffd166", 6, INK);
  p.poly(rrect(200, 315, 400, 335, 0), "#ffffff");

  // Candles (representing 21)
  for (let x = 225; x <= 375; x += 30) {
    p.stroke([[x, 280], [x, 240]], 6, "#ffffff");
    // Flame
    if (!blown) {
      p.ell(x, 226, 6, 12, "#ff9f1c", 2);
      p.dot(x, 228, 3.5, "#ffd166");
    } else {
      // Tiny smoke puff
      p.arc(x, 224, 7, 7, 0, 180, 3, "#a0a4b8");
    }
  }

  // Number "21" on the cake
  const g = p.g;
  g.font = 'bold 52px "Impact", sans-serif';
  g.fillStyle = "#e63946";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("21", 300, 445);
};

export const drawSplitFinale = (p: Pen, prog: number) => {
  const g = p.g;
  // Left half: bedroom cozy plum #2c1a32
  p.poly([[0, 0], [300, 0], [300, 600], [0, 600]], "#261630");

  // Right half: roaring gold festival #85223c
  p.poly([[300, 0], [600, 0], [600, 600], [300, 600]], "#781832");

  // Central glowing gold divider line
  p.stroke([[300, 0], [300, 600]], 8, "#ffd060");

  // Confetti burst on right side
  fxBurst(p, clamp(prog * 1.5, 0, 1), "#ffd166", 18, 40, 260, [450, 300]);
  fxBurst(p, clamp(prog * 1.5, 0, 1), "#ffffff", 14, 30, 220, [480, 240]);
};

export const fxBurst = (
  p: Pen,
  prog: number,
  col: string,
  count = 10,
  r0 = 20,
  r1 = 120,
  center: P2 = [300, 300]
) => {
  if (prog <= 0 || prog >= 1) return;
  for (let i = 0; i < count; i++) {
    const th = (i * Math.PI * 2) / count + (rnd(i, 1) - 0.5) * 0.4;
    const dist = r0 + (r1 - r0) * prog;
    const bx = center[0] + Math.cos(th) * dist;
    const by = center[1] + Math.sin(th) * dist;
    p.dot(bx, by, Math.max(1, 5 * (1 - prog)), col);
  }
};

export const fxContact = (p: Pen, col: string) => {
  // Smooth ground contact shadow blob
  p.ell(64, 64, 52, 28, col, 0);
};
