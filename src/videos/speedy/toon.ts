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

export type HairStyle = "speed_twists" | "uncle_messy" | "dad_short";

export type Outfit = {
  jacket: string;
  pants: string;
  boots: string;
  hat?: string | null;
  belt?: string | null;
  buttons?: string;
  skin?: string;
  hair?: string;
  hairStyle?: HairStyle;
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
// SPEEDY CHARACTER OUTFITS (Authentic Black teenager character style)
// -------------------------------------------------------------
export const SPEEDY_TEEN: Outfit = {
  jacket: "#e63946",     // Vibrant red streamer tee/jersey
  pants: "#1c1c24",      // Dark track pants
  boots: "#ffffff",      // Clean white sneakers
  hair: "#141018",       // Dark espresso black
  hairStyle: "speed_twists",
  headphones: "#222228", // Headphones resting around neck with red cups
  skin: "#9a6648",       // Warm golden caramel mocha skin (IShowSpeed's authentic tone)
  build: "adult",
};

export const SPEEDY_KID: Outfit = {
  jacket: "#ffffff",     // White tee
  pants: "#e63946",      // Red shorts
  boots: "#ffffff",      // White sneakers
  hair: "#141018",
  hairStyle: "speed_twists",
  skin: "#9a6648",       // Warm golden caramel mocha skin
  build: "kid",
};

export const UNCLE_SLEEPY: Outfit = {
  jacket: "#3b5998",     // Sleepy blue pajamas
  pants: "#2c3850",
  boots: "#e8d8c8",      // Bed slippers
  hair: "#201822",
  hairStyle: "uncle_messy",
  skin: "#8e5c42",       // Warm brown skin
  build: "adult",
};

export const DAD_DETROIT: Outfit = {
  jacket: "#2e7d32",     // Deep forest green jacket
  pants: "#282830",
  boots: "#3d2e24",
  hair: "#141016",
  hairStyle: "dad_short",
  skin: "#88543c",       // Warm brown skin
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
  hair = "#141018",
  sweat = false,
  hairStyle: HairStyle = "speed_twists",
  isTeen = true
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

  // --- SIGNATURE MUSTACHE & SOUL PATCH (IShowSpeed's iconic look!) ---
  if (hairStyle === "speed_twists" && isTeen) {
    // Thin neat pencil mustache curved above the mouth
    p.arc(mx, my - 6.5 * u, 9 * u, 3.2 * u, 25, 155, 2.4 * u, INK);
    // Subtle soul patch dot under lower lip
    p.dot(mx, my + 8 * u, 2.0 * u, INK);
  }

  // --- HAIRSTYLES ---
  if (hairStyle === "speed_twists") {
    // === ISHOWSPEED'S ICONIC SHORT SPONGE-TWIST TAPER FADE ===
    // 1. High-top crown volume base following head silhouette
    p.poly(
      [
        [cx - 36 * u, cy - 25 * u], // Left edge-up corner
        [cx - 38 * u, cy - 38 * u], // Left temple taper
        [cx - 32 * u, cy - 48 * u], // Left crown curve
        [cx - 18 * u, cy - 54 * u],
        [cx, cy - 55 * u],          // Center crown apex
        [cx + 18 * u, cy - 54 * u],
        [cx + 32 * u, cy - 48 * u], // Right crown curve
        [cx + 38 * u, cy - 38 * u], // Right temple taper
        [cx + 36 * u, cy - 25 * u], // Right edge-up corner
      ],
      hair,
      3.8 * u,
      INK
    );

    // 2. Crisp horizontal edge-up shape-up line across forehead
    p.stroke(
      [
        [cx - 36 * u, cy - 25 * u],
        [cx + 36 * u, cy - 25 * u],
      ],
      3.6 * u,
      INK
    );

    // 3. Textured sponge-twist coils / bumpy loc nodes across the crown
    const twistNodes: [number, number, number][] = [
      // Outer perimeter coils
      [-32, -34, 6.8],
      [-34, -42, 7.2],
      [-26, -50, 7.5],
      [-14, -54, 7.5],
      [0, -55, 7.8],
      [14, -54, 7.5],
      [26, -50, 7.5],
      [34, -42, 7.2],
      [32, -34, 6.8],
      // Interior texture coils
      [-20, -38, 6.5],
      [-8, -42, 7.0],
      [6, -42, 7.0],
      [18, -38, 6.5],
      [-12, -30, 6.0],
      [2, -30, 6.2],
      [14, -30, 6.0],
    ];

    for (const [tdx, tdy, tr] of twistNodes) {
      // Coiled twist node
      p.ell(cx + tdx * u, cy + tdy * u, tr * u, tr * 0.9 * u, hair, 3.0 * u);
      // Catchlight sheen defining coil depth
      p.arc(
        cx + tdx * u,
        cy + (tdy - 1) * u,
        tr * 0.55 * u,
        tr * 0.45 * u,
        210,
        330,
        1.8 * u,
        "#3c2c3e"
      );
    }
  } else if (hairStyle === "uncle_messy") {
    // Sleepy balding head with messy side tufts
    p.arc(cx - 48 * u, cy - 14 * u, 12 * u, 18 * u, 90, 270, 4.0 * u, INK);
    p.arc(cx + 48 * u, cy - 14 * u, 12 * u, 18 * u, 270, 90, 4.0 * u, INK);
  } else {
    // Dad short clean caesar cut
    p.poly(
      [
        [cx - 44 * u, cy - 22 * u],
        [cx - 42 * u, cy - 42 * u],
        [cx, cy - 50 * u],
        [cx + 42 * u, cy - 42 * u],
        [cx + 44 * u, cy - 22 * u],
        [cx + 36 * u, cy - 26 * u],
        [cx - 36 * u, cy - 26 * u],
      ],
      hair,
      3.6 * u,
      INK
    );
  }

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
    // Dynamic cartoon sprinting legs with high stride and back kick
    const ph = phase * two;
    const l1 = Math.sin(ph);
    const l2 = -l1;
    const hL: P2 = [300 - 12 * u, hipY];
    const kL: P2 = [300 + 16 * u + l1 * 32 * u, hipY + 0.45 * HH - Math.max(0, l1) * 22 * u];
    const fL: P2 = [300 + 28 * u + l1 * 44 * u, sole - 8 * u - Math.max(0, l1) * 32 * u];
    const hR: P2 = [300 + 12 * u, hipY];
    const kR: P2 = [300 - 16 * u + l2 * 32 * u, hipY + 0.45 * HH - Math.max(0, l2) * 22 * u];
    const fR: P2 = [300 - 28 * u + l2 * 44 * u, sole - 8 * u - Math.max(0, l2) * 32 * u];
    p.stroke(curve(hL, kL, fL), legW, legCol);
    p.stroke([[fL[0] - 2 * u, fL[1]], [fL[0] + 16 * u, fL[1] - 4 * u]], footW, footCol);
    p.stroke(curve(hR, kR, fR), legW, legCol);
    p.stroke([[fR[0] - 2 * u, fR[1]], [fR[0] + 16 * u, fR[1] - 4 * u]], footW, footCol);

    // Speed lines trailing behind the sprinting kid
    const slOff = (phase * 80) % 30;
    p.stroke([[140 - slOff, hipY - 15 * u], [210 - slOff, hipY - 15 * u]], 4 * u, WHITE);
    p.stroke([[110 - slOff, hipY + 12 * u], [190 - slOff, hipY + 12 * u]], 3.5 * u, WHITE);
    p.stroke([[150 - slOff, chin + 10 * u], [220 - slOff, chin + 10 * u]], 4 * u, WHITE);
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
    // Back arm (pumps high behind)
    arms.push({
      pts: [
        sh(-1),
        [tcx - 1.2 * T.a - sw * 20 * u, chin + 0.35 * HH],
        [tcx - 1.5 * T.a - sw * 32 * u, chin + 0.15 * HH + sw * 22 * u],
      ],
      front: false,
    });
    // Front arm (pumps forward and up)
    arms.push({
      pts: [
        sh(1),
        [tcx + 1.2 * T.a + sw * 20 * u, chin + 0.3 * HH],
        [tcx + 1.5 * T.a + sw * 32 * u, chin + 0.1 * HH - sw * 22 * u],
      ],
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
  const isTeen = (o.build === "adult" || o.build === undefined) && o.hairStyle === "speed_twists";
  drawFace(p, 300, hc, W, expr, facing, look, lid, o.hair, isSweating, o.hairStyle ?? "speed_twists", isTeen);
};

// -------------------------------------------------------------
// SILLY HIGH-DETAIL CARTOON DOGS (S2)
// -------------------------------------------------------------
export const drawDog = (
  p: Pen,
  f = 0,
  running = true,
  breed: "golden" | "shiba" = "golden"
) => {
  const g = p.g;
  g.save();
  g.translate(300, 300);
  g.scale(1.4, 1.4);

  const bob = running ? Math.sin(f * 2.8) * 12 : 0;
  const legSwing1 = running ? Math.sin(f * 2.8) * 32 : 0;
  const legSwing2 = running ? Math.cos(f * 2.8) * 32 : 0;
  const earFlap = running ? Math.sin(f * 3.8) * 18 : 0;
  const tongueBob = running ? Math.abs(Math.sin(f * 4.2)) * 7 : 0;
  const tailRot = running ? Math.sin(f * 5.0) * 28 : 0;

  const isGolden = breed === "golden";
  const coatCol = isGolden ? "#f4a261" : "#e09f58";
  const earCol = isGolden ? "#b06228" : "#944818";
  const collarCol = isGolden ? "#e63946" : "#2a9d8f";

  // --- CARTOON SKID DUST PUFFS ---
  if (running) {
    const puff1 = (f * 3.5) % 24;
    p.arc(-85 - puff1 * 1.8, 70 - puff1 * 0.4, 10 + puff1 * 0.5, 7 + puff1 * 0.3, 45, 230, 3.0, "#d8c4b0");
  }

  // --- BACK PAIR OF RUNNING LEGS ---
  p.stroke([[-52, 30 + bob], [-52 + legSwing2 * 0.8, 86]], 8, "#322018");
  p.stroke([[18, 30 + bob], [18 - legSwing2 * 0.8, 86]], 8, "#322018");
  p.ell(-52 + legSwing2 * 0.8, 86, 8, 5, "#fff6ed", 3, 0);
  p.ell(18 - legSwing2 * 0.8, 86, 8, 5, "#fff6ed", 3, 0);

  // --- WAGGING TAIL WITH FLUFFY TIP ---
  p.stroke([[-75, 0 + bob], [-125, -40 + bob + tailRot]], 9, coatCol);
  p.dot(-125, -40 + bob + tailRot, 11, "#ffffff"); // Fluffy white tail tip

  // --- CHUBBY DOG BODY ---
  p.poly(rrect(-78, -28 + bob, 52, 48 + bob, 26), coatCol, 6, INK);
  // Chest white fur patch
  p.ell(32, 12 + bob, 15, 20, "#fff8f0", 0);
  // Cute back spot
  if (isGolden) {
    p.ell(-25, -8 + bob, 18, 14, earCol, 0);
  }

  // --- FRONT PAIR OF RUNNING LEGS ---
  p.stroke([[-38, 32 + bob], [-38 - legSwing1, 88]], 9, INK);
  p.stroke([[32, 32 + bob], [32 + legSwing1, 88]], 9, INK);
  p.ell(-38 - legSwing1, 88, 9, 6, "#ffffff", 3, 0);
  p.ell(32 + legSwing1, 88, 9, 6, "#ffffff", 3, 0);

  // --- DOG COLLAR & JINGLING GOLDEN TAG ---
  p.poly(rrect(14, -14 + bob, 50, 0 + bob, 5), collarCol, 3, INK);
  p.dot(32, 6 + bob, 7, "#ffd700");
  p.dot(32, 6 + bob, 4, "#ffea75"); // Gold shine

  // --- DETAILED CARTOON DOG HEAD ---
  p.ell(64, -36 + bob, 46, 42, coatCol, 6);
  // White muzzle cheek patch
  p.ell(80, -22 + bob, 26, 20, "#fff8f0", 0);

  // Big happy open panting mouth
  p.ell(86, -14 + bob, 20, 14, "#4a1524", 4, 10);
  // Silly floppy pink tongue bouncing
  p.ell(90, -4 + bob + tongueBob, 12, 20, TONGUE, 3, 24);
  p.stroke([[90, -12 + bob + tongueBob], [90, 2 + bob + tongueBob]], 2, "#d6336c");

  // Shiny black button nose with highlight
  p.ell(106, -26 + bob, 13, 9, "#1a161c", 0);
  p.dot(104, -29 + bob, 3.5, WHITE); // Nose specular catchlight

  // Big round cartoon eyes looking excitedly forward at Speedy
  p.ell(52, -48 + bob, 17, 19, WHITE, 4.5);
  p.dot(58, -48 + bob, 8.5, INK);
  p.dot(55, -51 + bob, 3, WHITE); // Catchlight 1
  p.dot(60, -46 + bob, 1.8, WHITE); // Catchlight 2

  // Silly curved puppy eyebrows
  p.arc(50, -66 + bob, 13, 8, 210, 340, 3.8, INK);

  // Floppy / Perky Ears with flapping motion
  if (isGolden) {
    p.poly(
      [
        [28, -52 + bob],
        [6 - earFlap * 0.9, -88 + bob + earFlap * 1.2],
        [44 - earFlap * 0.5, -94 + bob + earFlap * 1.3],
        [62, -58 + bob],
      ],
      earCol,
      5.5,
      INK
    );
  } else {
    // Shiba / Terrier perky ear
    p.poly(
      [
        [34, -58 + bob],
        [22 - earFlap * 0.4, -96 + bob + earFlap * 0.6],
        [58, -68 + bob],
      ],
      earCol,
      5.5,
      INK
    );
  }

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

export const fxContact = (p: Pen, col = "rgba(36, 22, 46, 0.75)") => {
  // Smooth feathered ground contact shadow blob
  const g = p.g;
  g.save();
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 56);
  gr.addColorStop(0, "rgba(36, 22, 46, 0.75)");
  gr.addColorStop(0.55, "rgba(36, 22, 46, 0.45)");
  gr.addColorStop(1, "rgba(36, 22, 46, 0.0)");
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(64, 64, 56, 28, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
};
