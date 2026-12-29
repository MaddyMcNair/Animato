// Stickman Cartoon Cast & Effects Engine for "The Great Moon Hoax of 1835" 🌙🦇📰
// Strict Character Continuity: Stickmen with bean heads, stick limbs, and 100% constant outfits across all scenes!
import * as THREE from "three";

export const INK = "#241726";
export const SKIN = "#fff6ed";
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
  cap?: string | null;
  apron?: string | null;
  cravat?: string | null;
  spectacles?: boolean;
  moustache?: string | null;
  beard?: string | null;
  hair?: string;
  hairStyle?: "parted" | "white_wispy" | "curly_side" | "none";
  skin?: string;
  build?: Build;
  wings?: string | null;
};

type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) =>
    Math.min(255, Math.round(v * k))
      .toString(16)
      .padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};

export const shade = (c: string, k: number) => mul(c, [k, k, k]);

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
// CONSTANT CHARACTER OUTFITS (Never change across scenes)
// -------------------------------------------------------------
export const EDITOR_OUTFIT: Outfit = {
  jacket: "#3a2e24", // Tailored dark brown waistcoat over white rolled shirt
  pants: "#22242c",  // Charcoal trousers
  boots: "#141416",  // Black leather shoes
  hair: "#261a14",
  hairStyle: "parted",
  moustache: "#261a14",
  spectacles: true,
  skin: "#fff4ea",
  build: "adult",
};

export const PUBLISHER_OUTFIT: Outfit = {
  jacket: "#781826", // Burgundy waistcoat with gold buttons
  pants: "#262934",  // Charcoal trousers
  boots: "#16161a",  // Black boots
  hat: "#18181e",    // Tall black top hat with gold buckle
  hair: "#423226",
  hairStyle: "curly_side",
  skin: "#ffe8d6",
  build: "stout",
};

export const NEWSBOY_OUTFIT: Outfit = {
  jacket: "#7a4e2e", // Brown work vest over off-white shirt
  pants: "#42444e",  // Rolled trousers
  boots: "#34261c",  // Scuffed brown boots
  cap: "#403830",    // Tweed flat newsboy cap
  hair: "#241a14",
  skin: "#ffe8d6",
  build: "kid",
};

export const ASTRONOMER_OUTFIT: Outfit = {
  jacket: "#1e2a44", // Long navy blue frock coat
  cravat: "#f2efe8", // White silk cravat
  pants: "#28303e",  // Slate trousers
  boots: "#16161a",  // Dark boots
  hair: "#e6e4e0",   // Wispy white hair
  hairStyle: "white_wispy",
  skin: "#fff0e4",
  build: "adult",
};

export const SCHOLAR_OUTFIT: Outfit = {
  jacket: "#1a1a22", // Long black Victorian frock coat
  pants: "#282c36",  // Dark pinstripe trousers
  boots: "#121214",  // Black boots
  hat: "#141418",    // Tall black silk top hat
  beard: "#58524a",  // Bushy Victorian beard
  hair: "#58524a",
  skin: "#ffe8d6",
  build: "adult",
};

export const PRINTER_OUTFIT: Outfit = {
  jacket: "#463c34", // Rolled brown work shirt
  apron: "#6e4628",  // Heavy leather apron
  pants: "#323036",  // Dark trousers
  boots: "#1a181a",  // Work boots
  cap: "#36322e",    // Cloth work cap
  hair: "#2a221c",
  skin: "#ffe4ce",
  build: "adult",
};

export const BAT_PERSON_OUTFIT: Outfit = {
  jacket: "#8a5238", // Minimalist copper-brown tone
  pants: "#8a5238",
  boots: "#6e3e26",
  skin: "#a66848",   // Warm copper-brown bat skin
  wings: "#643c26",  // Fuzzy bat wings
  hair: "none",
  build: "kid",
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

// -------------------------------------------------------------
// STICKMAN BEAN HEAD & BODY MATHEMATICS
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
  | "gasp"
  | "laugh"
  | "deadpan"
  | "sleeping"
  | "shout";

export const BUILD: Record<
  Build,
  { a: number; torso: number; legs: number; tw: number }
> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.94 },
  kid: { a: 108, torso: 0.88, legs: 1.05, tw: 0.72 },
};

export type PropAction =
  | null
  | "stand"
  | "quill_write"
  | "coin_count"
  | "wave_paper"
  | "shout_crate"
  | "sip_tea"
  | "open_cupboard"
  | "laugh_slap"
  | "bat_wave"
  | "snore_stool"
  | "steepled_fingers"
  | "holding_umbrella";

export type FrontOpts = {
  phase?: number;
  expr?: Expr;
  mode?: "stand" | "sit" | "walk";
  look?: number;
  blink?: boolean | number;
  prop?: PropAction;
  light?: number;
  facing?: -1 | 0 | 1;
  seed?: number;
  headTilt?: number;
};

// -------------------------------------------------------------
// UNIVERSAL STICKMAN FACE: Expressive Round Eyes & Mouth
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
  o: Outfit
) => {
  const u = W / 100;
  const shift = facing * 7 * u;
  const ey = cy - 2 * u;
  const my = cy + 22 * u;

  // Eyeball dimensions: large round white cartoon circles with ink outline!
  const eyeR = 13.5 * u;
  const pupilR = expr === "shock" || expr === "gasp" ? 4.0 * u : 5.8 * u;
  const eyeSpan = 22 * u;

  if (expr === "sleeping") {
    // Closed peaceful arcs for sleeping printer
    for (const side of [-1, 1]) {
      const ex = cx + shift + side * eyeSpan;
      p.arc(ex, ey + 4 * u, 12 * u, 8 * u, 20, 160, 6 * u, INK);
    }
    p.arc(cx + shift, my - 4 * u, 8 * u, 6 * u, 20, 160, 5 * u, INK);
    return;
  }

  // --- DRAW BOTH EYES ---
  for (const side of [-1, 1]) {
    const ex = cx + shift + side * eyeSpan;
    const bY = ey - 18 * u;

    // Eyebrows
    let browAngle = 0;
    let browOffY = 0;
    if (expr === "stern") {
      browAngle = side * 14;
      browOffY = 4 * u;
    } else if (expr === "shock" || expr === "gasp") {
      browAngle = -side * 8;
      browOffY = -6 * u;
    } else if (expr === "grin" || expr === "smile") {
      browAngle = -side * 5;
      browOffY = -2 * u;
    } else if (expr === "smirk") {
      browAngle = side === 1 ? -12 : 4;
      browOffY = side === 1 ? -4 * u : 0;
    } else if (expr === "deadpan") {
      browAngle = 0;
      browOffY = 2 * u;
    }

    p.stroke(
      [
        [ex - 12 * u, bY + browOffY - rad(browAngle) * 12 * u],
        [ex + 12 * u, bY + browOffY + rad(browAngle) * 12 * u],
      ],
      6.0 * u,
      INK
    );

    // Eyeball base (white circle with plum outline)
    p.ell(ex, ey, eyeR, eyeR, WHITE, 5.2 * u);

    // Pupils with white catchlight dot!
    const px = ex + look * 4 * u;
    const py = ey + (expr === "smirk" ? -1.5 * u : 0);
    p.dot(px, py, pupilR, INK);
    p.dot(px - 2.0 * u, py - 2.0 * u, pupilR * 0.38, WHITE);

    // Dynamic Blinks (lidAt)
    if (blink > 0.1) {
      const lidH = eyeR * 2 * clamp(blink, 0, 1);
      p.ell(ex, ey - eyeR + lidH / 2, eyeR * 1.05, lidH / 2, o.skin || SKIN, 0);
      p.stroke(
        [
          [ex - eyeR, ey - eyeR + lidH],
          [ex + eyeR, ey - eyeR + lidH],
        ],
        5.2 * u,
        INK
      );
    }
  }

  // Spectacles (round wire glasses on nose for Editor)
  if (o.spectacles) {
    for (const side of [-1, 1]) {
      const ex = cx + shift + side * eyeSpan;
      p.ell(ex, ey, eyeR * 1.25, eyeR * 1.25, "rgba(255,255,255,0.15)", 5.0 * u);
    }
    // Bridge between glasses
    p.arc(cx + shift, ey - 3 * u, 6 * u, 4 * u, 200, 340, 4.5 * u, INK);
  }

  // Tiny cute nose dot
  p.dot(cx + shift, cy + 9 * u, 3.2 * u, INK);

  // Moustache for Editor
  if (o.moustache) {
    p.ell(cx + shift - 8 * u, my - 6 * u, 10 * u, 5 * u, o.moustache, 0, -12);
    p.ell(cx + shift + 8 * u, my - 6 * u, 10 * u, 5 * u, o.moustache, 0, 12);
  }

  // Beard for Scholars
  if (o.beard) {
    p.ell(cx + shift, my + 14 * u, 24 * u, 18 * u, o.beard, 6 * u);
  }

  // Expressive Mouth
  if (expr === "smirk") {
    // Knowing crooked smirk
    p.stroke(
      [
        [cx + shift - 10 * u, my + 2 * u],
        [cx + shift + 2 * u, my + 3 * u],
        [cx + shift + 14 * u, my - 5 * u],
      ],
      5.5 * u,
      INK
    );
  } else if (expr === "laugh" || expr === "grin") {
    // Wide open laughing cartoon mouth
    p.ell(cx + shift, my + 4 * u, 15 * u, 10 * u, MOUTH, 5.0 * u, 0, 180);
    p.dot(cx + shift, my + 8 * u, 6 * u, TONGUE);
  } else if (expr === "shock" || expr === "gasp") {
    // Open shocked O-mouth
    p.ell(cx + shift, my + 4 * u, 8 * u, 12 * u, MOUTH, 5.0 * u);
  } else if (expr === "deadpan") {
    // Flat deadpan line
    p.stroke(
      [
        [cx + shift - 12 * u, my],
        [cx + shift + 12 * u, my],
      ],
      5.5 * u,
      INK
    );
  } else {
    // Gentle confident smile curve
    p.arc(cx + shift, my - 2 * u, 12 * u, 7 * u, 25, 155, 5.2 * u, INK);
  }
};

// -------------------------------------------------------------
// MAIN STICKMAN CANVAS RENDERER
// -------------------------------------------------------------
export const drawStickman = (
  p: Pen,
  o: Outfit,
  opts: FrontOpts = {}
) => {
  const {
    phase = 0,
    expr = "neutral",
    mode = "stand",
    look = 0,
    blink = 0,
    prop = null,
    light = DEF_LIGHT,
    facing = 0,
    seed = 42,
    headTilt = 0,
  } = opts;

  const build = o.build || "adult";
  const B = BUILD[build];
  const HH = 200; // Head height unit
  const W = 300;
  const u = W / 100;

  const bFac = typeof blink === "number" ? blink : blink ? 1 : 0;
  const H = headBlob(seed, B.a, facing, 300, 260);

  // Proportions: Torso & Limbs
  const chin = H.cy + B.a * 0.85;
  const torsoH = HH * B.torso;
  const legLen = HH * B.legs;
  const crotchY = chin + torsoH;
  const groundY = crotchY + legLen;

  // Single-stroke stick limb widths
  const legW = 6.2 * u;
  const armW = 5.5 * u;
  const skin = o.skin || SKIN;

  // 1. Fuzzy Bat Wings (for Lunar Bat-Person)
  if (o.wings) {
    for (const side of [-1, 1]) {
      const wx = 300 + side * 45 * u;
      const wy = chin + 20 * u;
      p.poly(
        [
          [300, wy + 15 * u],
          [wx + side * 60 * u, wy - 35 * u],
          [wx + side * 45 * u, wy + 25 * u],
          [wx + side * 15 * u, wy + 40 * u],
        ],
        o.wings,
        6 * u
      );
    }
  }

  // 2. Legs (Single-stroke sticks with capped shoes)
  const lWalk = mode === "walk" ? Math.sin(phase * Math.PI * 2) * 16 * u : 0;
  const rWalk = mode === "walk" ? -Math.sin(phase * Math.PI * 2) * 16 * u : 0;

  // Left Leg
  p.stroke(
    [
      [300 - 18 * u, crotchY],
      [300 - 20 * u + lWalk, groundY],
    ],
    legW,
    o.pants
  );
  // Left Shoe Cap
  p.ell(300 - 22 * u + lWalk, groundY, 12 * u, 6 * u, o.boots, 4.5 * u);

  // Right Leg
  p.stroke(
    [
      [300 + 18 * u, crotchY],
      [300 + 20 * u + rWalk, groundY],
    ],
    legW,
    o.pants
  );
  // Right Shoe Cap
  p.ell(300 + 22 * u + rWalk, groundY, 12 * u, 6 * u, o.boots, 4.5 * u);

  // 3. Torso (Bean contour with constant outfit waistcoat/jacket)
  const tw = B.tw * 75 * u;
  const tp: P2[] = [
    [300 - tw * 0.75, chin + 5 * u],
    [300 + tw * 0.75, chin + 5 * u],
    [300 + tw, chin + torsoH * 0.6],
    [300 + tw * 0.85, crotchY],
    [300 - tw * 0.85, crotchY],
    [300 - tw, chin + torsoH * 0.6],
  ];

  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.inkRing(tp, light, 5.0, 13.0);

  // Leather Apron (for Printer)
  if (o.apron) {
    p.poly(
      [
        [300 - tw * 0.5, chin + 10 * u],
        [300 + tw * 0.5, chin + 10 * u],
        [300 + tw * 0.7, crotchY + 10 * u],
        [300 - tw * 0.7, crotchY + 10 * u],
      ],
      o.apron,
      5 * u
    );
  }

  // Cravat (for Astronomer)
  if (o.cravat) {
    p.poly(
      [
        [290, chin + 5 * u],
        [310, chin + 5 * u],
        [300, chin + 25 * u],
      ],
      o.cravat,
      4 * u
    );
  }

  // Gold Buttons (for Publisher)
  if (o.build === "stout") {
    for (let by = chin + 20 * u; by <= crotchY - 15 * u; by += 22 * u) {
      p.dot(300, by, 3.5 * u, "#d4af37");
    }
  }

  // 4. Arms (Single-stroke sticks with round ink-dot hands)
  const drawArm = (pts: P2[], front: boolean) => {
    p.stroke(pts, armW, o.jacket);
    p.dot(pts[pts.length - 1][0], pts[pts.length - 1][1], 6.0 * u, skin);
  };

  const shL: P2 = [300 - tw * 0.7, chin + 12 * u];
  const shR: P2 = [300 + tw * 0.7, chin + 12 * u];

  if (prop === "quill_write") {
    // Editor writing: left arm rests, right arm extends with quill
    drawArm([shL, [300 - tw * 0.9, chin + 45 * u], [300 - 15 * u, chin + 55 * u]], true);
    drawArm([shR, [300 + tw * 0.8, chin + 35 * u], [300 + 25 * u, chin + 50 * u]], true);
    // Feather Quill
    p.stroke([[300 + 25 * u, chin + 50 * u], [300 + 55 * u, chin + 20 * u]], 4 * u, "#f0ede4");
    p.ell(300 + 45 * u, chin + 26 * u, 12 * u, 5 * u, "#f0ede4", 3 * u, -40);
  } else if (prop === "coin_count") {
    // Publisher counting coin
    drawArm([shL, [300 - tw * 0.8, chin + 40 * u], [300 - 10 * u, chin + 45 * u]], true);
    drawArm([shR, [300 + tw * 0.8, chin + 40 * u], [300 + 10 * u, chin + 45 * u]], true);
    p.dot(300, chin + 44 * u, 5 * u, "#d4af37"); // Golden coin
  } else if (prop === "wave_paper") {
    // Newsboy waving broadsheet high
    drawArm([shL, [300 - tw * 0.9, chin + 45 * u], [300 - tw * 0.7, chin + 65 * u]], false);
    drawArm([shR, [300 + tw * 1.1, chin + 10 * u], [300 + tw * 1.3, chin - 25 * u]], true);
    // Flapping broadsheet paper with sun icon
    p.poly(
      [
        [300 + tw * 1.1, chin - 45 * u],
        [300 + tw * 1.7, chin - 40 * u],
        [300 + tw * 1.6, chin - 5 * u],
        [300 + tw * 1.0, chin - 10 * u],
      ],
      "#fffdf8",
      4 * u
    );
    p.dot(300 + tw * 1.35, chin - 25 * u, 5 * u, "#f5a623"); // Sun icon
  } else if (prop === "sip_tea") {
    // Astronomer sipping tea
    drawArm([shL, [300 - tw * 0.9, chin + 40 * u], [300 - tw * 0.4, chin + 55 * u]], true);
    drawArm([shR, [300 + tw * 0.9, chin + 30 * u], [300 + 12 * u, chin + 22 * u]], true);
    // Tea cup
    p.ell(300 + 14 * u, chin + 22 * u, 6 * u, 5 * u, "#ffffff", 3 * u);
  } else if (prop === "laugh_slap") {
    // Publisher laughing, slapping knee
    drawArm([shL, [300 - tw * 1.1, chin + 30 * u], [300 - tw * 0.8, chin + 65 * u]], true);
    drawArm([shR, [300 + tw * 1.1, chin + 25 * u], [300 + tw * 1.3, chin + 55 * u]], true);
  } else if (prop === "bat_wave") {
    // Bat-person waving cheerfully
    drawArm([shL, [300 - tw * 0.9, chin + 40 * u], [300 - tw * 0.6, chin + 55 * u]], true);
    drawArm([shR, [300 + tw * 1.0, chin + 15 * u], [300 + tw * 1.3, chin - 15 * u]], true);
  } else {
    // Standard natural arms
    drawArm([shL, [300 - tw * 0.95, chin + 45 * u], [300 - tw * 0.8, chin + 70 * u]], true);
    drawArm([shR, [300 + tw * 0.95, chin + 45 * u], [300 + tw * 0.8, chin + 70 * u]], true);
  }

  // Canvas Newspaper Bag (for Newsboy)
  if (o.cap === NEWSBOY_OUTFIT.cap) {
    p.poly(
      [
        [shL[0], shL[1]],
        [300 + tw * 0.8, crotchY + 5 * u],
        [300 + tw * 0.5, crotchY + 5 * u],
        [shL[0] - 6 * u, shL[1]],
      ],
      "#a48054",
      0
    );
    p.poly(
      [
        [300 + tw * 0.3, crotchY - 10 * u],
        [300 + tw * 1.0, crotchY - 5 * u],
        [300 + tw * 0.95, crotchY + 25 * u],
        [300 + tw * 0.25, crotchY + 20 * u],
      ],
      "#c29a68",
      5 * u
    );
  }

  // 5. Head (Superellipse bean head)
  const hp = blobPts(H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light);
  p.inkRing(hp, light, 5.2, 14.5);

  // Hair styles
  if (o.hairStyle === "parted" && o.hair) {
    p.arc(300, H.cy - B.a * 0.5, B.a * 0.85, B.a * 0.45, 175, 365, 8 * u, o.hair);
  } else if (o.hairStyle === "white_wispy" && o.hair) {
    p.arc(300, H.cy - B.a * 0.5, B.a * 0.95, B.a * 0.55, 170, 370, 10 * u, o.hair);
  } else if (o.hairStyle === "curly_side" && o.hair) {
    p.dot(300 - B.a * 0.85, H.cy, 12 * u, o.hair);
    p.dot(300 + B.a * 0.85, H.cy, 12 * u, o.hair);
  }

  // Hats
  if (o.hat) {
    // Tall Victorian Top Hat
    const hy = H.cy - B.a * 0.7;
    p.poly(
      [
        [300 - 45 * u, hy],
        [300 + 45 * u, hy],
        [300 + 42 * u, hy - 45 * u],
        [300 - 42 * u, hy - 45 * u],
      ],
      o.hat,
      6 * u
    );
    // Top hat brim
    p.ell(300, hy, 55 * u, 10 * u, o.hat, 6 * u);
    // Gold buckle band
    p.poly(
      [
        [300 - 43 * u, hy],
        [300 + 43 * u, hy],
        [300 + 43 * u, hy - 10 * u],
        [300 - 43 * u, hy - 10 * u],
      ],
      "#d4af37",
      0
    );
  } else if (o.cap) {
    // Flat Newsboy Cap
    const hy = H.cy - B.a * 0.65;
    p.ell(300, hy - 6 * u, 42 * u, 18 * u, o.cap, 6 * u);
    p.ell(300 + facing * 8 * u, hy, 46 * u, 8 * u, o.cap, 5 * u);
  }

  // Universal Face
  drawFace(p, 300, H.cy, W, expr, facing, look, bFac, o);
};

// -------------------------------------------------------------
// TEXTURE CACHE & CANVASTEXTURE GENERATOR
// -------------------------------------------------------------
const texCache = new Map<string, THREE.CanvasTexture>();

export function getStickmanTexture(
  o: Outfit,
  opts: FrontOpts = {}
): THREE.CanvasTexture {
  const expr = opts.expr || "neutral";
  const prop = opts.prop || "stand";
  const blink = (typeof opts.blink === "number" ? opts.blink : opts.blink ? 1 : 0).toFixed(1);
  const phase = ((opts.phase || 0) % 1).toFixed(2);
  const look = (opts.look || 0).toFixed(1);
  const key = `${o.jacket}_${o.pants}_${o.build}_${expr}_${prop}_b${blink}_p${phase}_l${look}`;

  if (texCache.has(key)) return texCache.get(key)!;

  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  const pen = new Pen(ctx);

  drawStickman(pen, o, opts);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}
