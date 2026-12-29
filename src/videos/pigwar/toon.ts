// 2.5D Flat Cartoon Cast & Face System for The Pig War of 1859 🥔🐖⚔️
// Strict adherence to UNIVERSAL VISUAL RULES:
// - Flat superellipse bean heads, 3.5 heads tall (thin limbs, long legs)
// - Thick plum #241726 ink outlines with 3:1 thick-thin dynamic ratio
// - Big circular expressive cartoon eyes with dark pupils and catchlight dots
// - 14-expression face system (neutral, smirk, grin, shocked, rage, suspicious, deadpan, scared, confident, laughing, nervous, scheming, focused, sleepy)
// - Dynamic word-synced mouth flap: mouthOpen > 0.05 renders open mouth cavity with upper teeth (#fbf6e8) & tongue (#d25a68)
// - Stylized archetypes: Farmer, Manager, Pig, Captain, Governor, British Captain, Admiral, Old General, Emperor, Soldiers, Angel Pig!

import * as THREE from "three";

export const INK = "#241726";
export const SKIN = "#ffe8d6";
export const WHITE = "#ffffff";
export const MOUTH_CAVITY = "#42121e";
export const TEETH = "#fbf6e8";
export const TONGUE = "#e86274";

export type CharacterType =
  | "farmer"
  | "manager"
  | "pig"
  | "us_captain"
  | "governor"
  | "british_captain"
  | "admiral"
  | "old_general"
  | "emperor"
  | "us_soldier"
  | "british_soldier"
  | "angel_pig";

export type CharacterExpression =
  | "neutral"
  | "smirk"
  | "grin"
  | "shocked"
  | "rage"
  | "suspicious"
  | "deadpan"
  | "scared"
  | "confident"
  | "laughing"
  | "nervous"
  | "scheming"
  | "focused"
  | "sleepy";

export type CharacterProp =
  | "none"
  | "potato"
  | "hoe"
  | "pipe"
  | "rifle"
  | "warrant"
  | "flag"
  | "teacup"
  | "quill"
  | "calipers";

export type CharacterGesture = "none" | "point" | "palm" | "chin" | "shrug" | "talk";

export type CharacterDrawOptions = {
  character: CharacterType;
  expression: CharacterExpression;
  facing?: number; // -1 to 1 (left to right)
  look?: number; // eye gaze direction
  blink?: boolean;
  mouthOpen?: number; // 0 to 1 (talking mouth opening)
  browLift?: number; // -1 to 1 (eyebrow expression accent)
  prop?: CharacterProp;
  gesture?: CharacterGesture;
  chewing?: number; // 0 to 1 for pig chewing animation
  seasick?: number; // 0 to 1 for green seasick tint
  marching?: boolean;
  marchPhase?: number;
};

const cache = new Map<string, THREE.CanvasTexture>();

export const getCharacterTexture = (options: CharacterDrawOptions): THREE.CanvasTexture => {
  const {
    character,
    expression = "neutral",
    facing = 0.2,
    look = 0,
    blink = false,
    mouthOpen = 0,
    browLift = 0,
    prop = "none",
    gesture = "none",
    chewing = 0,
    seasick = 0,
    marching = false,
    marchPhase = 0,
  } = options;

  // Quantize animated values to keep canvas texture cache bounded & super fast
  const fStep = Math.round(facing * 4) / 4;
  const lStep = Math.round(look * 4) / 4;
  const mStep = Math.round(mouthOpen * 5) / 5;
  const bStep = Math.round(browLift * 4) / 4;
  const cStep = Math.round(chewing * 4) / 4;
  const sStep = Math.round(seasick * 4) / 4;
  const mpStep = marching ? Math.floor(marchPhase % 4) : 0;

  const key = `${character}_${expression}_${fStep}_${lStep}_${blink ? 1 : 0}_${mStep}_${bStep}_${prop}_${gesture}_${cStep}_${sStep}_${marching ? 1 : 0}_${mpStep}`;
  let tex = cache.get(key);
  if (!tex) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 768; // 9:16 vertical proportion for character billboard
    const ctx = canvas.getContext("2d")!;
    drawCharacter(ctx, {
      character,
      expression,
      facing: fStep,
      look: lStep,
      blink,
      mouthOpen: mStep,
      browLift: bStep,
      prop,
      gesture,
      chewing: cStep,
      seasick: sStep,
      marching,
      marchPhase: mpStep,
    });
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    cache.set(key, tex);
  }
  return tex;
};

// ---------------------------------------------------------------------------
// MASTER CHARACTER DRAWING PIPELINE
// ---------------------------------------------------------------------------
const drawCharacter = (ctx: CanvasRenderingContext2D, opts: CharacterDrawOptions) => {
  ctx.clearRect(0, 0, 512, 768);

  if (opts.character === "pig" || opts.character === "angel_pig") {
    drawPigCharacter(ctx, opts);
    return;
  }

  // Humanoid characters: 3.5 Head-Heights tall
  // Total height: ~600px. Head: ~160px. Torso: ~160px. Legs: ~280px.
  const cx = 256;
  const headCY = 230;
  const torsoCY = 380;
  const feetY = 680;

  // 1. Draw Legs & Boots
  drawLegsAndFeet(ctx, cx, torsoCY + 80, feetY, opts);

  // 2. Draw Torso & Clothing
  drawTorsoAndCoat(ctx, cx, torsoCY, opts);

  // 3. Draw Arms & Hands (and held props)
  drawArmsAndProps(ctx, cx, torsoCY, opts);

  // 4. Draw Neck & Head
  drawBeanHead(ctx, cx, headCY, opts);

  // 5. Draw Hair, Facial Features (Eyes, Eyebrows, Mustache, Beard)
  drawFaceFeatures(ctx, cx, headCY, opts);

  // 6. Draw Hat / Headwear
  drawHeadwear(ctx, cx, headCY, opts);
};

// ---------------------------------------------------------------------------
// PIG & ANGEL PIG DRAWING (Volumetric, Bulging Potato Cheeks, Glossy Eyes)
// ---------------------------------------------------------------------------
const drawPigCharacter = (ctx: CanvasRenderingContext2D, opts: CharacterDrawOptions) => {
  const cx = 256;
  const cy = 540; // Grounded: hooves bottom reaches exactly Y = 680
  const chewing = opts.chewing || 0;

  // Chewing sine/cosine articulation
  const chewSin = Math.sin(chewing * Math.PI * 2);
  const chewCos = Math.cos(chewing * Math.PI * 2);
  const jawDrop = Math.max(0, chewSin) * 8;
  const cheekBulge = 18 + chewCos * 6;
  const snoutBob = chewSin * 6;
  const snoutWobble = chewCos * 3;

  // Angel Pig Wings & Halo
  if (opts.character === "angel_pig") {
    // Golden glowing halo with radial gradient
    ctx.save();
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 130, 48, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright halo ring
    ctx.strokeStyle = "#fff2a8";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 130, 48, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cute fluttering feathery angel wings with gradient
    for (const [wx, sign] of [[cx - 85, -1], [cx + 85, 1]] as const) {
      const wingGrad = ctx.createLinearGradient(wx, cy - 50, wx + sign * 35, cy - 75);
      wingGrad.addColorStop(0, "#ffffff");
      wingGrad.addColorStop(1, "#dce8f8");
      ctx.fillStyle = wingGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(wx, cy - 50, 36, 20, sign * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 1. Curly Pig Tail (Left)
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx - 150, cy - 15, 26, 0, Math.PI * 1.65);
  ctx.stroke();
  ctx.strokeStyle = "#ffa8be";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx - 150, cy - 15, 26, 0, Math.PI * 1.65);
  ctx.stroke();
  ctx.restore();

  // 2. Trotters / Legs (4 volumetric legs with hooves)
  const legX = [cx - 90, cx - 40, cx + 40, cx + 90];
  for (let i = 0; i < legX.length; i++) {
    const lx = legX[i];
    const isBack = i === 0 || i === 3;
    const ly = cy + 90 + (isBack ? -5 : 0);
    const legH = 50;
    const legW = 32;

    const legGrad = ctx.createLinearGradient(lx - legW / 2, ly, lx + legW / 2, ly + legH);
    if (isBack) {
      legGrad.addColorStop(0, "#e0728c");
      legGrad.addColorStop(1, "#ba4c68");
    } else {
      legGrad.addColorStop(0, "#ffb0c2");
      legGrad.addColorStop(0.4, "#f78aa2");
      legGrad.addColorStop(1, "#d95f7d");
    }

    ctx.save();
    ctx.fillStyle = legGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(lx - legW / 2, ly, legW, legH, 10);
    ctx.fill();
    ctx.stroke();

    // Dark cleft hoof
    ctx.fillStyle = "#4a2a35";
    ctx.beginPath();
    ctx.roundRect(lx - legW / 2, ly + legH - 14, legW, 14, [0, 0, 8, 8]);
    ctx.fill();
    ctx.stroke();

    // Cleft slit
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lx, ly + legH - 14);
    ctx.lineTo(lx, ly + legH);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Left Ear (Behind Head)
  ctx.save();
  ctx.translate(cx - 100, cy - 100);
  ctx.rotate(-0.35);
  const leftEarGrad = ctx.createRadialGradient(-5, -15, 5, 0, 0, 55);
  leftEarGrad.addColorStop(0, "#ffaec2");
  leftEarGrad.addColorStop(0.6, "#f27995");
  leftEarGrad.addColorStop(1, "#c74c69");
  ctx.fillStyle = leftEarGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#a83854";
  ctx.beginPath();
  ctx.ellipse(4, 6, 16, 32, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Volumetric Main Body (3D Spherical Radial Gradient with Specular)
  ctx.save();
  const bodyRx = 145 + snoutWobble;
  const bodyRy = 120 - jawDrop * 0.3;

  const bodyGrad = ctx.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, 160);
  bodyGrad.addColorStop(0.0, "#fff0f4"); // Specular glint
  bodyGrad.addColorStop(0.2, "#ffaec0"); // Upper lit
  bodyGrad.addColorStop(0.55, "#f7869e"); // Midtone pink
  bodyGrad.addColorStop(0.85, "#db5c79"); // Core shadow
  bodyGrad.addColorStop(1.0, "#a83652"); // Ambient occlusion underside

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bulging Right Cheek (holding chewed potato!)
  const cheekX = cx + 90 + snoutWobble;
  const cheekY = cy + 20 + jawDrop * 0.4;
  const cheekGrad = ctx.createRadialGradient(cheekX - 10, cheekY - 10, 5, cheekX, cheekY, cheekBulge + 25);
  cheekGrad.addColorStop(0.0, "#ffdbe3");
  cheekGrad.addColorStop(0.4, "#fa9bb0");
  cheekGrad.addColorStop(0.8, "#e66a85");
  cheekGrad.addColorStop(1.0, "#be4b65");

  ctx.fillStyle = cheekGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(cheekX, cheekY, cheekBulge + 20, cheekBulge + 14, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheerful rosy blush on cheeks
  const blushGrad = ctx.createRadialGradient(cheekX, cheekY, 3, cheekX, cheekY, 24);
  blushGrad.addColorStop(0.0, "rgba(255, 60, 110, 0.45)");
  blushGrad.addColorStop(1.0, "rgba(255, 60, 110, 0.0)");
  ctx.fillStyle = blushGrad;
  ctx.beginPath();
  ctx.arc(cheekX, cheekY, 24, 0, Math.PI * 2);
  ctx.fill();

  const lBlushGrad = ctx.createRadialGradient(cx - 90, cy + 15, 3, cx - 90, cy + 15, 22);
  lBlushGrad.addColorStop(0.0, "rgba(255, 60, 110, 0.35)");
  lBlushGrad.addColorStop(1.0, "rgba(255, 60, 110, 0.0)");
  ctx.fillStyle = lBlushGrad;
  ctx.beginPath();
  ctx.arc(cx - 90, cy + 15, 22, 0, Math.PI * 2);
  ctx.fill();

  // Specular crescent along top-left brow
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx - 30, cy - 35, 90, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  // 5. Chewed Potato Peeking Out of Mouth
  if (opts.prop === "potato" || opts.character === "angel_pig" || opts.character === "pig") {
    ctx.save();
    const potX = cx + 44 + snoutWobble;
    const potY = cy + 34 + jawDrop + snoutBob * 0.4;
    const potAngle = 0.35 + chewSin * 0.12;
    ctx.translate(potX, potY);
    ctx.rotate(potAngle);

    const potGrad = ctx.createRadialGradient(-8, -8, 5, 0, 0, 34);
    potGrad.addColorStop(0.0, "#eed092");
    potGrad.addColorStop(0.35, "#cf9e57");
    potGrad.addColorStop(0.75, "#a66d31");
    potGrad.addColorStop(1.0, "#693f18");

    ctx.fillStyle = potGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bite mark exposed creamy flesh
    ctx.fillStyle = "#fff8dc";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(13, -3, 10, Math.PI * 0.7, Math.PI * 1.8);
    ctx.fill();
    ctx.stroke();

    // Potato eyes
    for (const [px, py, pr] of [[-12, -5, 2.5], [-5, 8, 2], [6, 7, 2.2]]) {
      ctx.fillStyle = "#5c3413";
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flying crumbs when chewing
    if (chewing > 0.15 && chewing < 0.85) {
      for (const [cpx, cpy, cpr] of [[22, -10, 2], [28, -2, 1.6], [20, 8, 1.8]]) {
        ctx.fillStyle = "#dfab60";
        ctx.beginPath();
        ctx.arc(cpx + chewSin * 4, cpy + chewCos * 3, cpr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 6. Right Ear (In Front)
  ctx.save();
  ctx.translate(cx + 100, cy - 100);
  ctx.rotate(0.35);
  const rightEarGrad = ctx.createRadialGradient(-5, -15, 5, 0, 0, 55);
  rightEarGrad.addColorStop(0, "#ffd1dc");
  rightEarGrad.addColorStop(0.5, "#f78aa2");
  rightEarGrad.addColorStop(1, "#c94f6c");
  ctx.fillStyle = rightEarGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ab3a57";
  ctx.beginPath();
  ctx.ellipse(-4, 6, 16, 32, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Large Glossy Reflective Eyes
  const eyeY = cy - 40;
  const eyeSpacing = 50;
  const eyeR = 26;

  for (const ex of [cx - eyeSpacing, cx + eyeSpacing]) {
    ctx.save();
    if (opts.blink) {
      // 4-frame blink slit
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, eyeY + 5, 18, 0.25, Math.PI - 0.25);
      ctx.stroke();
    } else {
      // Sclera with soft top-shadow
      const scleraGrad = ctx.createLinearGradient(ex, eyeY - eyeR, ex, eyeY + eyeR);
      scleraGrad.addColorStop(0.0, "#d8d4e5");
      scleraGrad.addColorStop(0.3, "#ffffff");
      scleraGrad.addColorStop(1.0, "#ffffff");
      ctx.fillStyle = scleraGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dark plum pupil
      const px = ex + (opts.look || 0) * 8;
      const py = eyeY;
      const pupilR = 14;
      const pupilGrad = ctx.createRadialGradient(px - 2, py - 2, 2, px, py, pupilR);
      pupilGrad.addColorStop(0.0, "#2a1524");
      pupilGrad.addColorStop(0.8, "#1a0b16");
      pupilGrad.addColorStop(1.0, "#0e040c");
      ctx.fillStyle = pupilGrad;
      ctx.beginPath();
      ctx.arc(px, py, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // Multi-layer glossy catchlights
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - 5, py - 5, 5, 0, Math.PI * 2);
      ctx.fill();

      // Cyan sky-rim bounce
      ctx.fillStyle = "rgba(112, 216, 255, 0.85)";
      ctx.beginPath();
      ctx.ellipse(px + 4.5, py + 5, 4, 2.3, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Micro-sparkle
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - 7, py - 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 8. Volumetric Snout with Dirty Soil Speckles
  ctx.save();
  const snoutY = cy + 25 + snoutBob + jawDrop * 0.7;
  const snoutW = 54;
  const snoutH = 37;

  const snoutGrad = ctx.createRadialGradient(cx - 10, snoutY - 10, 8, cx, snoutY, 50);
  snoutGrad.addColorStop(0.0, "#ffc2ce");
  snoutGrad.addColorStop(0.4, "#fa889f");
  snoutGrad.addColorStop(0.85, "#de5b77");
  snoutGrad.addColorStop(1.0, "#ab3650");

  ctx.fillStyle = snoutGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.ellipse(cx, snoutY, snoutW, snoutH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout top highlight glint
  ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx - 8, snoutY - 6, 30, Math.PI * 1.15, Math.PI * 1.55);
  ctx.stroke();

  // Nostrils
  const nostrilY = snoutY + 1;
  for (const nx of [cx - 18, cx + 18]) {
    const nGrad = ctx.createRadialGradient(nx, nostrilY - 2, 1, nx, nostrilY, 11);
    nGrad.addColorStop(0.0, "#300c16");
    nGrad.addColorStop(0.8, "#521625");
    nGrad.addColorStop(1.0, "#82263d");
    ctx.fillStyle = nGrad;
    ctx.beginPath();
    ctx.ellipse(nx, nostrilY, 7.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soil speckles from rooting up garden
  for (const [dx, dy, dr] of [
    [-25, 12, 3.5], [-16, 18, 2.5], [-5, 21, 4], [8, 22, 3],
    [21, 15, 4.5], [31, 9, 2.5], [-32, 5, 3], [1, 14, 2.2]
  ]) {
    ctx.fillStyle = "#422818";
    ctx.beginPath();
    ctx.ellipse(cx + dx, snoutY + dy, dr, dr * 0.75, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

// ---------------------------------------------------------------------------
// HUMANOID HEAD & FACE
// ---------------------------------------------------------------------------
const makeSuperellipseHeadPts = (
  cx: number,
  cy: number,
  a = 82,
  b = 76.4, // H/W ~ 0.932
  facing = 0.2,
  n = 72
): [number, number][] => {
  const nTop = 1.72; // Pointed crown
  const nBot = 2.28; // Rounded jaw
  const egg = -0.10; // Chin taper
  const asym = 0.05 * (facing || 1); // Cheek asymmetry toward facing side
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const e = 2 / (s < 0 ? nTop : nBot);
    let X = Math.sign(c) * Math.pow(Math.abs(c), e);
    const Y = Math.sign(s) * Math.pow(Math.abs(s), e);
    X *= (1 + egg * Y) * (1 + asym * Math.sign(X));
    pts.push([cx + a * X, cy + b * Y]);
  }
  return pts;
};

const drawBeanHead = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: CharacterDrawOptions
) => {
  // Superellipse Bean Head (calibrated wider-than-tall bean H/W ~0.932, nTop: 1.72, nBot: 2.28)
  const headPts = makeSuperellipseHeadPts(cx, cy, 82, 76.4, opts.facing ?? 0.2);

  // Volumetric radial gradient simulating 3D lighting from top-left (345° sun azimuth)
  const headGrad = ctx.createRadialGradient(cx - 24, cy - 24, 15, cx, cy, 95);
  if (opts.seasick && opts.seasick > 0.2) {
    headGrad.addColorStop(0.0, "#e8f8dc");
    headGrad.addColorStop(0.4, "#c5e6aa");
    headGrad.addColorStop(0.85, "#96bf76");
    headGrad.addColorStop(1.0, "#688e4c");
  } else if (opts.expression === "rage") {
    headGrad.addColorStop(0.0, "#ffcdc8");
    headGrad.addColorStop(0.4, "#f69a94");
    headGrad.addColorStop(0.85, "#db645c");
    headGrad.addColorStop(1.0, "#a8342e");
  } else {
    headGrad.addColorStop(0.0, "#fff5eb"); // Highlight
    headGrad.addColorStop(0.35, "#ffe8d6"); // Base skin tone
    headGrad.addColorStop(0.75, "#f0caa8"); // Midtone
    headGrad.addColorStop(1.0, "#d49f78");  // Shadow
  }

  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(headPts[0][0], headPts[0][1]);
  for (let i = 1; i < headPts.length; i++) {
    ctx.lineTo(headPts[i][0], headPts[i][1]);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Forehead specular highlight glint arc
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx - 24, cy - 30, 42, Math.PI * 1.15, Math.PI * 1.48);
  ctx.stroke();

  // Soft rosy cheek accents with radial gradient
  const facingOffset = (opts.facing || 0) * 8;
  for (const cheekX of [cx - 48 + facingOffset, cx + 48 + facingOffset]) {
    const cGrad = ctx.createRadialGradient(cheekX, cy + 24, 2, cheekX, cy + 24, 20);
    cGrad.addColorStop(0.0, "rgba(235, 110, 100, 0.35)");
    cGrad.addColorStop(1.0, "rgba(235, 110, 100, 0.0)");
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(cheekX, cy + 24, 20, 0, Math.PI * 2);
    ctx.fill();
  }
};

const drawFaceFeatures = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: CharacterDrawOptions
) => {
  const facingOffset = (opts.facing || 0) * 16;
  const lookOffset = (opts.look || 0) * 10;
  const browOffset = (opts.browLift || 0) * 12;

  // 1. EYES
  const eyeY = cy - 6;
  const eyeSpacing = 28;
  const eyeLeft = cx - eyeSpacing + facingOffset;
  const eyeRight = cx + eyeSpacing + facingOffset;

  if (opts.blink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(eyeLeft, eyeY, 15, 0.2, Math.PI - 0.2);
    ctx.arc(eyeRight, eyeY, 15, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (opts.expression === "deadpan") {
    // Half-lidded deadpan eyes
    for (const ex of [eyeLeft, eyeRight]) {
      const scleraGrad = ctx.createLinearGradient(ex, eyeY - 19, ex, eyeY + 19);
      scleraGrad.addColorStop(0.0, "#d8d4e5");
      scleraGrad.addColorStop(0.35, "#ffffff");
      scleraGrad.addColorStop(1.0, "#ffffff");

      ctx.fillStyle = scleraGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex, eyeY, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupil
      const px = ex + lookOffset;
      const py = eyeY + 2;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();

      // Catchlights
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - 3, py - 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(112, 216, 255, 0.85)";
      ctx.beginPath();
      ctx.arc(px + 3, py + 3, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Heavy upper eyelid
      ctx.fillStyle = opts.seasick ? "#b2d694" : SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.rect(ex - 22, eyeY - 22, 44, 20);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ex - 21, eyeY - 2);
      ctx.lineTo(ex + 21, eyeY - 2);
      ctx.stroke();
    }
  } else {
    // Normal cartoon circular eyes
    const eyeRadius = opts.expression === "shocked" || opts.expression === "scared" ? 24 : 19;
    for (const ex of [eyeLeft, eyeRight]) {
      const scleraGrad = ctx.createLinearGradient(ex, eyeY - eyeRadius, ex, eyeY + eyeRadius);
      scleraGrad.addColorStop(0.0, "#d8d4e5"); // Cool lavender shadow under upper lid
      scleraGrad.addColorStop(0.3, "#ffffff");
      scleraGrad.addColorStop(1.0, "#ffffff");

      ctx.fillStyle = scleraGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupil
      ctx.fillStyle = INK;
      const px = ex + lookOffset;
      const py = eyeY;
      const pr = eyeRadius * 0.52;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      // Multi-layer glossy catchlights
      // Primary Sun catchlight (top-left)
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - pr * 0.35, py - pr * 0.35, pr * 0.38, 0, Math.PI * 2);
      ctx.fill();

      // Secondary Cyan Sky Rim bounce (bottom-right)
      ctx.fillStyle = "rgba(112, 216, 255, 0.85)";
      ctx.beginPath();
      ctx.ellipse(px + pr * 0.35, py + pr * 0.35, pr * 0.3, pr * 0.18, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Tertiary micro-sparkle
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - pr * 0.55, py - pr * 0.1, pr * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. EYEBROWS
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  const browY = eyeY - 26 - browOffset;

  if (opts.expression === "rage") {
    // Angled inward sharp rage brows
    ctx.beginPath();
    ctx.moveTo(eyeLeft - 16, browY - 6);
    ctx.lineTo(eyeLeft + 16, browY + 8);
    ctx.moveTo(eyeRight - 16, browY + 8);
    ctx.lineTo(eyeRight + 16, browY - 6);
    ctx.stroke();
  } else if (opts.expression === "shocked" || opts.expression === "scared") {
    // High arched raised brows
    ctx.beginPath();
    ctx.arc(eyeLeft, browY - 8, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(eyeRight, browY - 8, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    // Neutral / expressive arched brows
    ctx.beginPath();
    ctx.arc(eyeLeft, browY, 15, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(eyeRight, browY, 15, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // 3. NOSE DOT
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx + facingOffset, cy + 18, 4, 0, Math.PI * 2);
  ctx.fill();

  // 4. MUSTACHE & BEARDS (Archetype Specific)
  drawFacialHair(ctx, cx + facingOffset, cy + 32, opts);

  // 5. MOUTH (Talking Lip-Sync & Expression Cavity)
  drawDynamicMouth(ctx, cx + facingOffset, cy + 48, opts);
};

const drawFacialHair = (
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  opts: CharacterDrawOptions
) => {
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;

  if (opts.character === "farmer") {
    // Droopy horseshoe farmer mustache
    ctx.fillStyle = "#6a4e38";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(mx - 18, my + 4, 18, 9, 0.4, 0, Math.PI * 2);
    ctx.ellipse(mx + 18, my + 4, 18, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.character === "manager") {
    // Ginger bushy sideburns
    ctx.fillStyle = "#b45228";
    ctx.beginPath();
    ctx.ellipse(mx - 68, my - 20, 16, 36, 0.2, 0, Math.PI * 2);
    ctx.ellipse(mx + 68, my - 20, 16, 36, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.character === "us_captain") {
    // Thick military walrus mustache
    ctx.fillStyle = "#2e241e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(mx - 22, my + 4, 24, 12, 0.25, 0, Math.PI * 2);
    ctx.ellipse(mx + 22, my + 4, 24, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.character === "governor") {
    // Enormous Victorian mutton chop sideburns
    ctx.fillStyle = "#4a3c32";
    ctx.beginPath();
    ctx.ellipse(mx - 66, my - 10, 22, 48, 0.2, 0, Math.PI * 2);
    ctx.ellipse(mx + 66, my - 10, 22, 48, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.character === "admiral") {
    // Imperial bushy white side-whiskers & naval beard
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(mx - 54, my + 6, 26, 38, 0.3, 0, Math.PI * 2);
    ctx.ellipse(mx + 54, my + 6, 26, 38, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.character === "emperor") {
    // Kaiser Wilhelm colossal white upturned mustache & mutton chops
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(mx - 48, my - 4);
    ctx.quadraticCurveTo(mx, my + 14, mx + 48, my - 4);
    ctx.quadraticCurveTo(mx, my + 28, mx - 48, my - 4);
    ctx.fill();
    ctx.stroke();
  }
};

const drawDynamicMouth = (
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  opts: CharacterDrawOptions
) => {
  const mouthOpen = opts.mouthOpen || 0;

  if (mouthOpen > 0.08) {
    // Talking Mouth Cavity with teeth and tongue
    const openH = 14 + mouthOpen * 24;
    const openW = 28 + mouthOpen * 14;

    ctx.fillStyle = MOUTH_CAVITY;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(mx, my, openW, openH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Upper white teeth bar
    ctx.fillStyle = TEETH;
    ctx.beginPath();
    ctx.rect(mx - openW * 0.65, my - openH + 2, openW * 1.3, openH * 0.45);
    ctx.fill();

    // Pink tongue at bottom
    ctx.fillStyle = TONGUE;
    ctx.beginPath();
    ctx.ellipse(mx, my + openH * 0.45, openW * 0.55, openH * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clean outline stroke on mouth rim
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
  } else {
    // Closed expressive mouth line
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();

    if (opts.expression === "grin" || opts.expression === "confident") {
      ctx.arc(mx, my - 8, 18, 0.2, Math.PI - 0.2);
    } else if (opts.expression === "rage" || opts.expression === "scared") {
      ctx.arc(mx, my + 14, 18, Math.PI + 0.2, Math.PI * 2 - 0.2);
    } else if (opts.expression === "smirk") {
      ctx.moveTo(mx - 14, my);
      ctx.quadraticCurveTo(mx, my + 4, mx + 16, my - 6);
    } else {
      // Neutral deadpan straight line
      ctx.moveTo(mx - 15, my);
      ctx.lineTo(mx + 15, my);
    }
    ctx.stroke();
  }
};

// ---------------------------------------------------------------------------
// HEADWEAR / HATS
// ---------------------------------------------------------------------------
const drawHeadwear = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: CharacterDrawOptions
) => {
  const hatY = cy - 80;

  if (opts.character === "farmer") {
    // Rustic woven straw hat
    ctx.fillStyle = "#d8b264";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Wide brim
    ctx.beginPath();
    ctx.ellipse(cx, hatY + 12, 115, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Round crown
    ctx.beginPath();
    ctx.ellipse(cx, hatY - 24, 62, 45, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Red cloth hatband
    ctx.strokeStyle = "#b23428";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, hatY - 5, 58, Math.PI + 0.2, Math.PI * 2 - 0.2);
    ctx.stroke();
  } else if (opts.character === "manager") {
    // Brown Victorian bowler hat
    ctx.fillStyle = "#5c3c26";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Curved brim
    ctx.beginPath();
    ctx.ellipse(cx, hatY + 10, 85, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Dome crown
    ctx.beginPath();
    ctx.arc(cx, hatY - 14, 52, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.character === "governor") {
    // Tall charcoal Victorian top hat
    ctx.fillStyle = "#423e4a";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    // Brim
    ctx.beginPath();
    ctx.ellipse(cx, hatY + 10, 88, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tall cylinder
    ctx.beginPath();
    ctx.rect(cx - 50, hatY - 95, 100, 105);
    ctx.fill();
    ctx.stroke();
    // Silk red band
    ctx.fillStyle = "#8a242c";
    ctx.fillRect(cx - 50, hatY - 5, 100, 15);
  } else if (opts.character === "british_captain" || opts.character === "us_captain") {
    // Naval Bicorn hat
    ctx.fillStyle = opts.character === "us_captain" ? "#324668" : "#3c3848";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 100, hatY + 10);
    ctx.quadraticCurveTo(cx - 50, hatY - 60, cx, hatY - 45);
    ctx.quadraticCurveTo(cx + 50, hatY - 60, cx + 100, hatY + 10);
    ctx.quadraticCurveTo(cx, hatY + 20, cx - 100, hatY + 10);
    ctx.fill();
    ctx.stroke();
    // Gold bullion cockade rosette
    ctx.fillStyle = "#e5b432";
    ctx.beginPath();
    ctx.arc(cx, hatY - 20, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.character === "emperor") {
    // Prussian Pickelhaube spiked helmet
    ctx.fillStyle = "#384558"; // Prussian imperial steel/navy
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, hatY - 10, 60, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Gold spike on top
    ctx.fillStyle = "#d4af37";
    ctx.beginPath();
    ctx.moveTo(cx - 12, hatY - 65);
    ctx.lineTo(cx + 12, hatY - 65);
    ctx.lineTo(cx, hatY - 120);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
};

// ---------------------------------------------------------------------------
// TORSO & CLOTHING
// ---------------------------------------------------------------------------
const drawTorsoAndCoat = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: CharacterDrawOptions
) => {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;

  let coatCol = "#385888"; // American blue coat
  let pantCol = "#e6ded0"; // Off-white canvas pants

  if (opts.character === "farmer") {
    coatCol = "#4d6b88"; // Faded denim overalls
    pantCol = "#3a536e";
  } else if (opts.character === "manager") {
    coatCol = "#8a5832"; // Brown tweed waistcoat
    pantCol = "#55443a";
  } else if (opts.character === "british_soldier") {
    coatCol = "#ba2626"; // British scarlet red tunic!
    pantCol = "#40404c";
  } else if (opts.character === "governor") {
    coatCol = "#304d7c"; // Victorian dark blue frock coat
    pantCol = "#3c3848";
  } else if (opts.character === "old_general") {
    coatCol = "#3c5272"; // Dusty American general greatcoat
    pantCol = "#425674";
  } else if (opts.character === "emperor") {
    coatCol = "#4e6584"; // Prussian imperial coat
    pantCol = "#3c4e68";
  }

  // Torso Bean
  ctx.fillStyle = coatCol;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 62, 85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Overalls straps for Farmer
  if (opts.character === "farmer") {
    ctx.strokeStyle = "#32475e";
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 70);
    ctx.lineTo(cx - 30, cy + 60);
    ctx.moveTo(cx + 32, cy - 70);
    ctx.lineTo(cx + 30, cy + 60);
    ctx.stroke();
    // Brass buckles
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(cx - 38, cy - 20, 14, 12);
    ctx.fillRect(cx + 24, cy - 20, 14, 12);
  }

  // Gold Epaulettes for British Captain / Admiral / Emperor
  if (
    opts.character === "british_captain" ||
    opts.character === "admiral" ||
    opts.character === "emperor"
  ) {
    ctx.fillStyle = "#e5b432";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx - 62, cy - 55, 24, 14, 0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 62, cy - 55, 24, 14, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Medals on chest for Emperor
  if (opts.character === "emperor") {
    const medalCols = ["#d42626", "#2a62b8", "#f4b428"];
    for (let m = 0; m < 3; m++) {
      ctx.fillStyle = medalCols[m];
      ctx.beginPath();
      ctx.arc(cx - 24 + m * 24, cy - 10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
};

// ---------------------------------------------------------------------------
// LEGS & BOOTS
// ---------------------------------------------------------------------------
const drawLegsAndFeet = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  bottomY: number,
  opts: CharacterDrawOptions
) => {
  ctx.lineCap = "round";

  let pantCol = "#2b3d5b";
  if (opts.character === "farmer") pantCol = "#3a536e";
  else if (opts.character === "british_soldier") pantCol = "#30303a";
  else if (opts.character === "manager") pantCol = "#4a382c";

  // Dynamic marching stride
  let leftStride = 0;
  let rightStride = 0;
  if (opts.marching) {
    const stride = 16;
    const p = opts.marchPhase || 0;
    if (p === 0) {
      leftStride = -stride;
      rightStride = stride * 0.7;
    } else if (p === 2) {
      leftStride = stride * 0.7;
      rightStride = -stride;
    }
  }

  // Single-stroke stick legs: Leg stroke width 7px (matching STYLE.md 0.055 head-W)
  // Left Leg
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 28, topY);
  ctx.lineTo(cx - 32 + leftStride, bottomY - 30);
  ctx.stroke();

  // Right Leg
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx + 28, topY);
  ctx.lineTo(cx + 32 + rightStride, bottomY - 30);
  ctx.stroke();

  // Boots
  ctx.fillStyle = "#4a3832";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  // Left boot
  ctx.beginPath();
  ctx.roundRect(cx - 50 + leftStride, bottomY - 32, 38, 26, 6);
  ctx.fill();
  ctx.stroke();
  // Right boot
  ctx.beginPath();
  ctx.roundRect(cx + 12 + rightStride, bottomY - 32, 38, 26, 6);
  ctx.fill();
  ctx.stroke();
};

// ---------------------------------------------------------------------------
// ARMS, HANDS & PROPS
// ---------------------------------------------------------------------------
const drawArmsAndProps = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: CharacterDrawOptions
) => {
  ctx.lineCap = "round";

  // 1. Dynamic Hand Gestures (talking, pointing, open palm, chin hold, shrug)
  if (opts.gesture === "point") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    // Left arm on hip
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 75, cy + 10, cx - 48, cy + 28);
    ctx.stroke();
    // Right arm pointing forward/up
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 72, cy - 10, cx + 96, cy - 32);
    ctx.stroke();
    // Index finger stroke
    ctx.beginPath();
    ctx.moveTo(cx + 96, cy - 32);
    ctx.lineTo(cx + 116, cy - 40);
    ctx.stroke();
    // Solid circular ink-dot hands
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 48, cy + 28, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 96, cy - 32, 5.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  } else if (opts.gesture === "palm" || opts.gesture === "talk") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    // Left arm at side / relaxed
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 70, cy + 20, cx - 62, cy + 65);
    ctx.stroke();
    // Right arm gesturing open palm
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 72, cy + 8, cx + 80, cy - 12);
    ctx.stroke();
    // Open palm fingers
    ctx.beginPath();
    ctx.moveTo(cx + 80, cy - 12);
    ctx.quadraticCurveTo(cx + 90, cy - 24, cx + 94, cy - 18);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 62, cy + 65, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 80, cy - 12, 5.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  } else if (opts.gesture === "chin") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    // Left arm folded across waist supporting right elbow
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 20);
    ctx.quadraticCurveTo(cx, cy + 25, cx + 45, cy + 32);
    ctx.stroke();
    // Right arm bent up to chin
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 66, cy + 28, cx + 22, cy - 10);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + 45, cy + 32, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 10, 5.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  } else if (opts.gesture === "shrug") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    // Both arms bent outward with raised open palms
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 82, cy + 10, cx - 74, cy + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 82, cy + 10, cx + 74, cy + 2);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 74, cy + 2, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 74, cy + 2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // 2. Character-Specific Props & Poses
  if (opts.prop === "none" && opts.character === "us_captain") {
    // Folded arms across chest
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.lineTo(cx + 35, cy + 15);
    ctx.moveTo(cx + 55, cy - 25);
    ctx.lineTo(cx - 35, cy + 15);
    ctx.stroke();

    // Solid circular ink-dot hands tucked
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + 35, cy + 15, 5.5, 0, Math.PI * 2);
    ctx.arc(cx - 35, cy + 15, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.prop === "hoe") {
    // Farmer holding garden hoe
    // Garden hoe handle
    ctx.strokeStyle = "#8a5832"; // Wooden handle
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 38, cy - 80);
    ctx.lineTo(cx + 68, cy + 220);
    ctx.stroke();

    // Metal blade
    ctx.fillStyle = "#8a94a0";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.rect(cx + 23, cy - 90, 45, 16);
    ctx.fill();
    ctx.stroke();

    // Single-stroke arms holding hoe
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Left arm across to hoe handle
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 10, cy + 10, cx + 46, cy + 40);
    ctx.stroke();

    // Right arm to hoe handle
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 70, cy + 30, cx + 52, cy + 80);
    ctx.stroke();

    // Hands (solid circular ink dots, radius ~7px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + 46, cy + 40, 7, 0, Math.PI * 2);
    ctx.arc(cx + 52, cy + 80, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.prop === "teacup") {
    // Admiral holding teacup with single-stroke arm & ink-dot hands
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Left arm relaxed at side
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 72, cy + 25, cx - 65, cy + 80);
    ctx.stroke();

    // Right arm raised holding teacup
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 70, cy + 10, cx + 45, cy + 26);
    ctx.stroke();

    // Solid circular ink-dot hands (radius ~7px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 65, cy + 80, 7, 0, Math.PI * 2);
    ctx.arc(cx + 45, cy + 26, 7, 0, Math.PI * 2);
    ctx.fill();

    // Delicate teacup
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#c89f46"; // Gold trim
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + 45, cy + 20, 16, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // Tiny steam puff
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 42, cy + 2);
    ctx.quadraticCurveTo(cx + 46, cy - 10, cx + 43, cy - 22);
    ctx.stroke();
  } else if (opts.prop === "pipe") {
    // Manager smoking pipe
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Left arm relaxed at side
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 72, cy + 25, cx - 65, cy + 80);
    ctx.stroke();

    // Right arm raised holding pipe to mouth
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 68, cy - 10, cx + 36, cy - 20);
    ctx.stroke();

    // Solid circular ink-dot hands (radius ~7px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 65, cy + 80, 7, 0, Math.PI * 2);
    ctx.arc(cx + 36, cy - 20, 7, 0, Math.PI * 2);
    ctx.fill();

    // Pipe
    ctx.fillStyle = "#4a2414";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + 36, cy - 30, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Smoke puffs
    ctx.fillStyle = "rgba(230, 230, 240, 0.5)";
    ctx.beginPath();
    ctx.arc(cx + 48, cy - 50, 12, 0, Math.PI * 2);
    ctx.arc(cx + 58, cy - 70, 18, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.prop === "quill") {
    // Kaiser holding feather quill
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Left arm on hip
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 75, cy + 15, cx - 45, cy + 35);
    ctx.stroke();

    // Right arm writing with quill
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 68, cy - 5, cx + 45, cy - 10);
    ctx.stroke();

    // Solid circular ink-dot hands (radius ~7px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 45, cy + 35, 7, 0, Math.PI * 2);
    ctx.arc(cx + 45, cy - 10, 7, 0, Math.PI * 2);
    ctx.fill();

    // Feather quill
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx + 48, cy - 30, 8, 38, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.prop === "warrant") {
    // Furious manager holding warrant scroll
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Left arm shaken in fist
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 75, cy - 10, cx - 60, cy - 35);
    ctx.stroke();

    // Right arm raised holding warrant paper
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 72, cy - 10, cx + 55, cy - 30);
    ctx.stroke();

    // Solid circular ink-dot hands (radius ~7px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 60, cy - 35, 7, 0, Math.PI * 2);
    ctx.arc(cx + 55, cy - 30, 7, 0, Math.PI * 2);
    ctx.fill();

    // Caricature Warrant Paper
    ctx.fillStyle = "#faf4e4";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx + 45, cy - 75, 42, 55, 4);
    ctx.fill();
    ctx.stroke();
    // Red seal stamp on warrant
    ctx.fillStyle = "#ba2626";
    ctx.beginPath();
    ctx.arc(cx + 66, cy - 40, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.prop === "calipers") {
    // German expert holding drafting calipers
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    // Left arm relaxed at side
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 72, cy + 25, cx - 65, cy + 80);
    ctx.stroke();

    // Right arm holding calipers over map
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 68, cy + 10, cx + 45, cy + 30);
    ctx.stroke();

    // Solid circular ink-dot hands (radius ~7px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 65, cy + 80, 7, 0, Math.PI * 2);
    ctx.arc(cx + 45, cy + 30, 7, 0, Math.PI * 2);
    ctx.fill();

    // Brass calipers
    ctx.strokeStyle = "#c89438";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 45, cy + 30);
    ctx.lineTo(cx + 35, cy + 70);
    ctx.moveTo(cx + 45, cy + 30);
    ctx.lineTo(cx + 58, cy + 70);
    ctx.stroke();
  } else if (opts.prop === "rifle") {
    // Soldier holding upright rifle
    ctx.strokeStyle = "#5a3a24"; // Wooden stock
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 50, cy - 80);
    ctx.lineTo(cx + 52, cy + 160);
    ctx.stroke();

    // Gun barrel
    ctx.strokeStyle = "#4a5260";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 50, cy - 110);
    ctx.lineTo(cx + 50, cy - 75);
    ctx.stroke();

    // Single-stroke arms gripping rifle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 10, cy + 10, cx + 45, cy + 20);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 65, cy + 30, cx + 52, cy + 70);
    ctx.stroke();

    // Solid circular ink-dot hands (radius ~5.5px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + 45, cy + 20, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 52, cy + 70, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Default humanoid arms: single-stroke arms (width 6.5px) terminating in solid circular ink-dot hands (radius ~5.5px)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";

    // Left arm
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy - 25);
    ctx.quadraticCurveTo(cx - 72, cy + 30, cx - 65, cy + 85);
    ctx.stroke();

    // Right arm
    ctx.beginPath();
    ctx.moveTo(cx + 55, cy - 25);
    ctx.quadraticCurveTo(cx + 72, cy + 30, cx + 65, cy + 85);
    ctx.stroke();

    // Solid circular ink-dot hands (radius ~5.5px)
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - 65, cy + 85, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 65, cy + 85, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
};
