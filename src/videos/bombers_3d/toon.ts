// 2.5D Stickman Character Engine for "Survivorship Bias" ✈️🛡️
// Matches reference style (/ref) with white bean heads, bold plum ink outlines,
// expressive eyes with catchlights, distinct outfits, and dynamic gestures.

import * as THREE from "three";

export const INK = "#241726";
export const SKIN = "#ffffff"; // Pure white heads matching ref/
const WHITE = "#ffffff";
const MOUTH = "#4a1525";
const TONGUE = "#f27282";

type C3 = [number, number, number];
const SH_SKIN: C3 = [0.92, 0.92, 0.94];
const SH_CLOTH: C3 = [0.70, 0.70, 0.78];

export type Outfit = {
  jacket: string;
  pants: string;
  boots: string;
  tie?: string;
  cap?: string;
  helmet?: string;
  spectacles?: boolean;
  epaulets?: boolean;
  medals?: boolean;
  hair?: string;
  hairStyle?: "parted" | "pilot" | "general" | "none";
  skin?: string;
  bandage?: "head" | "arm" | "none";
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

export class Pen {
  constructor(public g: CanvasRenderingContext2D) {}

  stroke(pts: P2[], w: number, c: string) {
    if (pts.length < 2) return;
    const g = this.g;
    g.lineWidth = w;
    g.strokeStyle = c;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }

  poly(pts: P2[], fill: string | null, strokeW = 0, strokeC = INK) {
    if (pts.length < 3) return;
    const g = this.g;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (strokeW > 0) {
      g.lineWidth = strokeW;
      g.strokeStyle = strokeC;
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
    strokeW = 0,
    rotDeg = 0
  ) {
    const g = this.g;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, rad(rotDeg), 0, Math.PI * 2);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (strokeW > 0) {
      g.lineWidth = strokeW;
      g.strokeStyle = INK;
      g.stroke();
    }
  }

  dot(cx: number, cy: number, r: number, c: string) {
    this.ell(cx, cy, r, r, c, 0);
  }

  arc(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    startDeg: number,
    endDeg: number,
    w: number,
    c: string
  ) {
    const g = this.g;
    g.lineWidth = w;
    g.strokeStyle = c;
    g.lineCap = "round";
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, rad(startDeg), rad(endDeg));
    g.stroke();
  }
}

// -------------------------------------------------------------
// CONSTANT CHARACTER OUTFITS
// -------------------------------------------------------------
export const WALD_OUTFIT: Outfit = {
  jacket: "#ffffff", // Crisp white collared shirt
  pants: "#3a404a", // Charcoal slacks
  boots: "#1a1a24",
  tie: "#1f2d3d", // Dark navy blue tie
  spectacles: true,
  hair: "#3d2b1f", // Brown neat hair
  hairStyle: "parted",
  skin: "#ffffff",
};

export const GENERAL_OUTFIT: Outfit = {
  jacket: "#43523d", // Military olive uniform coat
  pants: "#333f2e", // Olive riding trousers
  boots: "#161618", // Tall polished black boots
  cap: "#43523d", // Military peaked officer cap with gold star
  epaulets: true, // Gold shoulder boards
  medals: true, // Ribbons on chest
  hair: "#2b2b2b",
  hairStyle: "general",
  skin: "#ffffff",
};

export const MECHANIC_OUTFIT: Outfit = {
  jacket: "#2b4c7e", // Blue denim work shirt/overalls
  pants: "#223b63",
  boots: "#4a3525",
  helmet: "#303846", // Welding goggles/visor
  skin: "#ffffff",
};

export const PILOT_OUTFIT: Outfit = {
  jacket: "#5a3d28", // Brown leather aviator jacket
  pants: "#8a755d", // Khaki flight pants
  boots: "#241810",
  cap: "#4a3320", // Leather flight helmet with goggles
  skin: "#ffffff",
};

export const SOLDIER_OUTFIT: Outfit = {
  jacket: "#d6e0ea", // Hospital gown / bed shirt
  pants: "#b8c8d8",
  boots: "#8ca0b4",
  bandage: "arm", // Bandage in sling
  skin: "#ffffff",
};

export type Expr =
  | "neutral"
  | "stern"
  | "explain"
  | "yell"
  | "shock"
  | "smirk"
  | "smile"
  | "laugh"
  | "pained"
  | "salute";

export type PropAction =
  | "stand"
  | "point_wing"
  | "explain_open"
  | "pinch_zero"
  | "hands_on_hips"
  | "scratch_chin"
  | "point_angry"
  | "weld_torch"
  | "cockpit_laugh"
  | "grab_lapel"
  | "chalk_reach"
  | "chalk_point"
  | "chalk_write"
  | "bed_rest"
  | "triumphant_salute";

export type FrontOpts = {
  phase?: number;
  expr?: Expr;
  look?: number;
  blink?: number;
  prop?: PropAction;
  facing?: -1 | 0 | 1;
  headTilt?: number;
  speaking?: boolean;
};

// -------------------------------------------------------------
// STICKMAN DRAWING LOGIC
// -------------------------------------------------------------
const drawFace = (
  p: Pen,
  cx: number,
  cy: number,
  expr: Expr,
  facing: number,
  look: number,
  blink: number,
  speaking: boolean,
  o: Outfit
) => {
  const ey = cy - 4;
  const my = cy + 28;
  const eyeSpan = 26;
  const eyeR = 15;
  const pupilR = expr === "shock" || expr === "yell" ? 4.5 : 6.5;

  // Eyebrows & Eyes
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeSpan + facing * 8;
    const bY = ey - 22;

    let browAngle = 0;
    let browOffY = 0;
    if (expr === "stern" || expr === "point_angry" as any) {
      browAngle = side * 16;
      browOffY = 4;
    } else if (expr === "yell") {
      browAngle = side * 20;
      browOffY = 6;
    } else if (expr === "shock") {
      browAngle = -side * 10;
      browOffY = -8;
    } else if (expr === "smirk" || expr === "smile") {
      browAngle = -side * 6;
      browOffY = -3;
    }

    // Bold eyebrow stroke
    p.stroke(
      [
        [ex - 14, bY + browOffY - rad(browAngle) * 14],
        [ex + 14, bY + browOffY + rad(browAngle) * 14],
      ],
      7.0,
      INK
    );

    // Eyeball base (White circle with dark ink border)
    p.ell(ex, ey, eyeR, eyeR, WHITE, 5.5);

    // Pupil with catchlight dot
    const px = ex + look * 4;
    const py = ey + (expr === "smirk" ? -1.5 : 0);
    p.dot(px, py, pupilR, INK);
    p.dot(px - 2.2, py - 2.2, pupilR * 0.4, WHITE);

    // Natural 4-frame blinks
    if (blink > 0.05) {
      const lidH = eyeR * 2 * clamp(blink, 0, 1);
      p.ell(ex, ey - eyeR + lidH / 2, eyeR * 1.05, lidH / 2, WHITE, 0);
      p.stroke(
        [
          [ex - eyeR, ey - eyeR + lidH],
          [ex + eyeR, ey - eyeR + lidH],
        ],
        5.5,
        INK
      );
    }
  }

  // Spectacles (round wire glasses for Wald)
  if (o.spectacles) {
    for (const side of [-1, 1]) {
      const ex = cx + side * eyeSpan + facing * 8;
      p.ell(ex, ey, eyeR * 1.3, eyeR * 1.3, "rgba(255,255,255,0.1)", 5.5);
    }
    // Bridge between glasses
    p.arc(cx + facing * 8, ey - 4, 7, 5, 200, 340, 5.0, INK);
  }

  // Cute tiny nose dot
  p.dot(cx + facing * 8, cy + 10, 3.5, INK);

  // Dynamic Mouth
  const mx = cx + facing * 8;
  if (speaking || expr === "yell") {
    // Open talking / yelling mouth
    const openH = expr === "yell" ? 22 : 14;
    p.ell(mx, my, 18, openH, MOUTH, 5.5);
    p.ell(mx, my + openH * 0.35, 12, openH * 0.45, TONGUE, 0);
  } else if (expr === "smirk") {
    // Knowing crooked smirk
    p.stroke(
      [
        [mx - 12, my + 3],
        [mx + 2, my + 4],
        [mx + 16, my - 6],
      ],
      6.0,
      INK
    );
  } else if (expr === "smile" || expr === "laugh") {
    p.arc(mx, my - 4, 16, 12, 20, 160, 6.0, INK);
  } else {
    // Neutral confident line
    p.stroke(
      [
        [mx - 12, my],
        [mx + 12, my],
      ],
      5.5,
      INK
    );
  }
};

const drawStickman = (p: Pen, o: Outfit, opts: FrontOpts = {}) => {
  const {
    expr = "neutral",
    look = 0,
    blink = 0,
    prop = "stand",
    facing = 0,
    headTilt = 0,
    speaking = false,
  } = opts;

  const cx = 300;
  const headY = 240;
  const headR = 100;
  const neckY = headY + headR * 0.82;
  const pelvisY = neckY + 180;
  const footY = pelvisY + 230;

  // 1. LEGS (Bold stick limbs with round shoes)
  const legW = 14;
  if (prop === "bed_rest") {
    // Patient lying in bed: legs under blanket
    p.stroke([[cx - 25, pelvisY], [cx - 60, pelvisY + 140]], legW, o.pants);
    p.stroke([[cx + 25, pelvisY], [cx + 60, pelvisY + 140]], legW, o.pants);
  } else {
    // Standing legs
    p.stroke([[cx - 32, pelvisY], [cx - 38, footY]], legW, o.pants);
    p.stroke([[cx + 32, pelvisY], [cx + 38, footY]], legW, o.pants);
    // Shoes
    p.ell(cx - 44, footY + 4, 20, 10, o.boots, 4);
    p.ell(cx + 44, footY + 4, 20, 10, o.boots, 4);
  }

  // 2. TORSO / UNIFORM (Bean/cylinder shape with clean ink outline)
  p.poly(
    [
      [cx - 55, neckY],
      [cx + 55, neckY],
      [cx + 48, pelvisY],
      [cx - 48, pelvisY],
    ],
    o.jacket,
    6.0,
    INK
  );

  // Tie (for Wald)
  if (o.tie) {
    p.poly(
      [
        [cx - 10, neckY + 2],
        [cx + 10, neckY + 2],
        [cx + 14, neckY + 110],
        [cx, neckY + 130],
        [cx - 14, neckY + 110],
      ],
      o.tie,
      4.0,
      INK
    );
  }

  // Gold Epaulets & Medals (for General)
  if (o.epaulets) {
    // Shoulder boards
    p.ell(cx - 56, neckY + 8, 18, 8, "#d4af37", 3, -15);
    p.ell(cx + 56, neckY + 8, 18, 8, "#d4af37", 3, 15);
  }
  if (o.medals) {
    // Medal ribbon bar on chest
    p.poly(
      [
        [cx - 34, neckY + 36],
        [cx - 6, neckY + 36],
        [cx - 6, neckY + 54],
        [cx - 34, neckY + 54],
      ],
      "#b22222",
      2.5,
      INK
    );
    p.poly(
      [
        [cx - 6, neckY + 36],
        [cx + 22, neckY + 36],
        [cx + 22, neckY + 54],
        [cx - 6, neckY + 54],
      ],
      "#1e90ff",
      2.5,
      INK
    );
    // Brass buttons down center
    for (let by = neckY + 40; by <= pelvisY - 25; by += 35) {
      p.dot(cx, by, 5, "#d4af37");
    }
  }

  // 3. ARMS & DYNAMIC GESTURES
  const armW = 12;
  const shL: P2 = [cx - 52, neckY + 18];
  const shR: P2 = [cx + 52, neckY + 18];

  if (prop === "point_wing") {
    // Left hand on hip, right arm pointing forward towards plane wing
    p.stroke([shL, [cx - 80, neckY + 80], [cx - 45, neckY + 110]], armW, INK);
    p.stroke([shR, [cx + 110, neckY + 40], [cx + 175, neckY - 10]], armW, INK);
    p.dot(cx + 185, neckY - 15, 10, INK); // Pointing finger
  } else if (prop === "explain_open") {
    // Both arms open explaining calmly
    p.stroke([shL, [cx - 95, neckY + 70], [cx - 120, neckY + 50]], armW, INK);
    p.stroke([shR, [cx + 95, neckY + 70], [cx + 120, neckY + 50]], armW, INK);
    p.dot(cx - 125, neckY + 48, 10, INK);
    p.dot(cx + 125, neckY + 48, 10, INK);
  } else if (prop === "pinch_zero") {
    // Wald holding up fingers in a zero / holding chalk
    p.stroke([shL, [cx - 75, neckY + 70], [cx - 50, neckY + 105]], armW, INK);
    p.stroke([shR, [cx + 80, neckY + 50], [cx + 95, neckY - 5]], armW, INK);
    p.dot(cx + 98, neckY - 10, 12, INK);
    // White chalk piece in hand!
    p.stroke([[cx + 95, neckY - 22], [cx + 106, neckY + 2]], 7, "#ffffff");
  } else if (prop === "hands_on_hips") {
    // General hands firmly planted on hips
    p.stroke([shL, [cx - 88, neckY + 75], [cx - 50, neckY + 125]], armW, INK);
    p.stroke([shR, [cx + 88, neckY + 75], [cx + 50, neckY + 125]], armW, INK);
    p.dot(cx - 50, neckY + 125, 10, INK);
    p.dot(cx + 50, neckY + 125, 10, INK);
  } else if (prop === "scratch_chin") {
    // Confused hand scratching chin
    p.stroke([shL, [cx - 75, neckY + 75], [cx - 50, neckY + 115]], armW, INK);
    p.stroke([shR, [cx + 70, neckY + 60], [cx + 25, neckY + 10]], armW, INK);
    p.dot(cx + 25, neckY + 10, 10, INK);
  } else if (prop === "point_angry") {
    // General pointing aggressively forward/up
    p.stroke([shL, [cx - 80, neckY + 80], [cx - 50, neckY + 115]], armW, INK);
    p.stroke([shR, [cx + 90, neckY + 30], [cx + 160, neckY - 25]], armW, INK);
    p.dot(cx + 168, neckY - 30, 11, INK);
  } else if (prop === "weld_torch") {
    // Mechanic holding blowtorch with glowing spark tip
    p.stroke([shL, [cx - 60, neckY + 60], [cx - 20, neckY + 70]], armW, INK);
    p.stroke([shR, [cx + 60, neckY + 50], [cx + 105, neckY + 65]], armW, INK);
    // Blowtorch body
    p.stroke([[cx + 95, neckY + 75], [cx + 130, neckY + 55]], 8, "#708090");
    // Bright welding flame flare
    p.dot(cx + 138, neckY + 50, 14, "#00bfff");
    p.dot(cx + 138, neckY + 50, 8, "#ffffff");
  } else if (prop === "grab_lapel") {
    // Commander grabbing lapels
    p.stroke([shL, [cx - 70, neckY + 50], [cx - 15, neckY + 35]], armW, INK);
    p.stroke([shR, [cx + 70, neckY + 50], [cx + 15, neckY + 35]], armW, INK);
    p.dot(cx - 15, neckY + 35, 11, INK);
    p.dot(cx + 15, neckY + 35, 11, INK);
  } else if (prop === "chalk_write" || prop === "chalk_point") {
    // Wald holding chalk and drawing/tapping chalkboard
    p.stroke([shL, [cx - 70, neckY + 70], [cx - 45, neckY + 110]], armW, INK);
    p.stroke([shR, [cx + 80, neckY + 40], [cx + 115, neckY - 15]], armW, INK);
    p.dot(cx + 120, neckY - 20, 11, INK);
    // Chalk stick
    p.stroke([[cx + 115, neckY - 32], [cx + 128, neckY - 6]], 8, "#ffffff");
  } else if (prop === "triumphant_salute") {
    // Crisp proud military salute
    p.stroke([shL, [cx - 75, neckY + 80], [cx - 45, neckY + 115]], armW, INK);
    p.stroke([shR, [cx + 75, neckY + 40], [cx + 65, headY - 10]], armW, INK);
    p.dot(cx + 65, headY - 10, 10, INK);
  } else {
    // Default relaxed arms
    p.stroke([shL, [cx - 75, neckY + 75], [cx - 65, neckY + 130]], armW, INK);
    p.stroke([shR, [cx + 75, neckY + 75], [cx + 65, neckY + 130]], armW, INK);
    p.dot(cx - 65, neckY + 130, 9, INK);
    p.dot(cx + 65, neckY + 130, 9, INK);
  }

  // 4. HEAD (Smooth round cartoon bean head with thick plum outline)
  p.ell(cx, headY, headR, headR * 0.94, o.skin || SKIN, 6.5, headTilt);

  // Hair / Hats
  if (o.hairStyle === "parted" && o.hair) {
    // Neat combed hair
    p.arc(cx, headY - headR * 0.5, headR * 0.85, headR * 0.45, 175, 365, 12, o.hair);
  }
  if (o.cap) {
    // Military peaked officer cap
    const capY = headY - headR * 0.65;
    // Cap crown
    p.poly(
      [
        [cx - 70, capY],
        [cx + 70, capY],
        [cx + 60, capY - 45],
        [cx - 60, capY - 45],
      ],
      o.cap,
      6.0,
      INK
    );
    // Gold star emblem
    p.dot(cx, capY - 22, 9, "#d4af37");
    // Black shiny visor brim
    p.ell(cx + facing * 8, capY + 4, 75, 16, "#1a1a1a", 5.5);
  }
  if (o.helmet) {
    // Welding goggles / cap
    p.ell(cx, headY - headR * 0.6, 65, 20, o.helmet, 6.0);
    p.ell(cx - 24, headY - headR * 0.58, 16, 16, "#00e5ff", 4.0);
    p.ell(cx + 24, headY - headR * 0.58, 16, 16, "#00e5ff", 4.0);
  }

  // 5. FACE & EXPRESSION
  drawFace(p, cx, headY, expr, facing, look, blink, speaking, o);
};

// -------------------------------------------------------------
// TEXTURE CACHE & EXPORT
// -------------------------------------------------------------
const texCache = new Map<string, THREE.CanvasTexture>();

export function getStickmanTexture(
  o: Outfit,
  opts: FrontOpts = {}
): THREE.CanvasTexture {
  const expr = opts.expr || "neutral";
  const prop = opts.prop || "stand";
  const blink = (opts.blink || 0).toFixed(1);
  const look = (opts.look || 0).toFixed(1);
  const tilt = (opts.headTilt || 0).toFixed(0);
  const spk = opts.speaking ? "1" : "0";
  const key = `${o.jacket}_${o.pants}_${expr}_${prop}_b${blink}_l${look}_t${tilt}_s${spk}`;

  if (texCache.has(key)) return texCache.get(key)!;

  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 800;
  const ctx = canvas.getContext("2d")!;
  const pen = new Pen(ctx);

  drawStickman(pen, o, opts);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}
