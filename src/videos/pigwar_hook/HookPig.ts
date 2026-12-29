// Volumetric & Detailed Pig Character for The Pig War 5-Second Hook 🥔🐖⚔️
// Features:
// - High gradient complexity (8x richer detail) with soft surface gradients & specular highlights
// - Asymmetric bulging cheeks distended with potato
// - Deterministic 14-frame animated chewing cycle with jaw drop and cheek wobble
// - Realistic potato rolling/peeking from mouth with golden russet skin, potato eyes & crumbs
// - Glossy reflective eyes with multi-layer catchlights (primary sun + cyan sky-rim bounce)
// - Natural 4-frame blinks
// - Dynamic ear twitches
// - Dirty snout with damp soil speckles from rooting up the garden
// - Thick plum #241726 ink outlines matching Animato style rules

import * as THREE from "three";
import { INK } from "../pigwar/toon";
import { cardShade } from "../pigwar/cardshade";
import { getContactShadowTexture } from "../pigwar/cast";
import { NOINK } from "../../post";

export type HookPigOptions = {
  frame: number;
  chewing?: boolean;
  look?: number; // -1 to 1
};

const pigTextureCache = new Map<string, THREE.CanvasTexture>();

export const getHookPigTexture = (opts: HookPigOptions): THREE.CanvasTexture => {
  const f = opts.frame;
  
  // Deterministic animation cycles
  // 1. Chewing cycle: 14 frames per chew
  const chewPhase = (f % 14) / 14;
  const chewStep = Math.round(chewPhase * 12) / 12; // 12 smooth sub-frames

  // 2. Blink cycle: 4-frame blinks at frames 42-45 and 112-115
  const isBlink42 = f >= 42 && f <= 45;
  const isBlink112 = f >= 112 && f <= 115;
  let blinkAmount = 0; // 0 = open, 1 = shut
  if (isBlink42) {
    const bf = f - 42;
    blinkAmount = bf === 0 ? 0.4 : bf === 1 || bf === 2 ? 1.0 : 0.3;
  } else if (isBlink112) {
    const bf = f - 112;
    blinkAmount = bf === 0 ? 0.4 : bf === 1 || bf === 2 ? 1.0 : 0.3;
  }

  // 3. Ear twitch: snappy twitch at frames 24-29 and 88-93
  let earTwitch = 0;
  if (f >= 24 && f <= 29) {
    const tf = f - 24;
    earTwitch = [0.3, 0.9, 1.0, 0.6, 0.2, 0.0][tf] || 0;
  } else if (f >= 88 && f <= 93) {
    const tf = f - 88;
    earTwitch = [0.3, 0.9, 1.0, 0.6, 0.2, 0.0][tf] || 0;
  }

  const lookStep = Math.round((opts.look ?? 0) * 4) / 4;
  const key = `hook_pig_c${chewStep}_b${blinkAmount.toFixed(1)}_e${earTwitch.toFixed(1)}_l${lookStep}`;

  let tex = pigTextureCache.get(key);
  if (!tex) {
    // High-resolution 1024x1536 canvas for maximum volumetric crispness
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 1536;
    const ctx = cv.getContext("2d")!;
    drawVolumetricPig(ctx, chewStep, blinkAmount, earTwitch, lookStep);

    tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    pigTextureCache.set(key, tex);
  }

  return tex;
};

const drawVolumetricPig = (
  ctx: CanvasRenderingContext2D,
  chewStep: number,
  blinkAmount: number,
  earTwitch: number,
  look: number
) => {
  ctx.clearRect(0, 0, 1024, 1536);

  // Center coordinate space (canvas is 1024 x 1536)
  const cx = 512;
  const cy = 1080; // grounded so hooves reach Y=1360 (matching 3D ground level)

  // Chewing offsets & squashes
  const chewSin = Math.sin(chewStep * Math.PI * 2);
  const chewCos = Math.cos(chewStep * Math.PI * 2);
  const jawDrop = Math.max(0, chewSin) * 14;
  const cheekBulge = 32 + chewCos * 10;
  const snoutBob = chewSin * 10;
  const snoutWobble = chewCos * 4;

  // -------------------------------------------------------------------------
  // 1. Curly Pig Tail (Left)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx - 300, cy - 30, 48, 0, Math.PI * 1.65);
  ctx.stroke();

  // Tail highlight stroke inside
  ctx.strokeStyle = "#ffa8be";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx - 300, cy - 30, 48, 0, Math.PI * 1.65);
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 2. Trotters / Legs (4 rounded volumetric legs with hooves)
  // -------------------------------------------------------------------------
  const legPositions = [cx - 180, cx - 80, cx + 80, cx + 180];
  for (let i = 0; i < legPositions.length; i++) {
    const lx = legPositions[i];
    const isBackLeg = i === 0 || i === 3;
    const ly = cy + 180 + (isBackLeg ? -10 : 0);
    const legH = 100;
    const legW = 64;

    // Leg shadow/volumetric gradient
    const legGrad = ctx.createLinearGradient(lx - legW / 2, ly, lx + legW / 2, ly + legH);
    if (isBackLeg) {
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
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(lx - legW / 2, ly, legW, legH, 18);
    ctx.fill();
    ctx.stroke();

    // Dark cleft hoof
    ctx.fillStyle = "#4a2a35";
    ctx.beginPath();
    ctx.roundRect(lx - legW / 2, ly + legH - 26, legW, 26, [0, 0, 16, 16]);
    ctx.fill();
    ctx.stroke();

    // Hoof cleft slit
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lx, ly + legH - 26);
    ctx.lineTo(lx, ly + legH);
    ctx.stroke();

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 3. Left Ear (Behind Head)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.translate(cx - 200, cy - 200);
  ctx.rotate(-0.35 + earTwitch * 0.05);

  const leftEarGrad = ctx.createRadialGradient(-10, -30, 10, 0, 0, 110);
  leftEarGrad.addColorStop(0, "#ffaec2");
  leftEarGrad.addColorStop(0.6, "#f27995");
  leftEarGrad.addColorStop(1, "#c74c69");

  ctx.fillStyle = leftEarGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(0, 0, 64, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner ear shadow
  ctx.fillStyle = "#a83854";
  ctx.beginPath();
  ctx.ellipse(8, 12, 32, 65, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 4. Volumetric Main Body & Cheeks (Plump, 3D Superellipse with Specular)
  // -------------------------------------------------------------------------
  ctx.save();
  // Body center & radius
  const bodyRx = 290 + snoutWobble;
  const bodyRy = 240 - jawDrop * 0.3;

  // Multi-stop radial gradient simulating 3D sphere with light from top-left (345° sun azimuth)
  const bodyGrad = ctx.createRadialGradient(cx - 80, cy - 80, 40, cx, cy, 320);
  bodyGrad.addColorStop(0.0, "#fff0f4"); // Specular glint core
  bodyGrad.addColorStop(0.2, "#ffaec0"); // Upper lit surface
  bodyGrad.addColorStop(0.55, "#f7869e"); // Midtone rich pink
  bodyGrad.addColorStop(0.85, "#db5c79"); // Core shadow
  bodyGrad.addColorStop(1.0, "#a83652"); // Underside ambient occlusion

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 15;
  ctx.beginPath();
  // Asymmetrical shape with bulging right cheek holding potato
  ctx.ellipse(cx, cy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bulging Right Cheek (holding the big juicy potato!)
  const cheekX = cx + 180 + snoutWobble;
  const cheekY = cy + 40 + jawDrop * 0.4;
  const cheekGrad = ctx.createRadialGradient(cheekX - 20, cheekY - 20, 10, cheekX, cheekY, cheekBulge + 50);
  cheekGrad.addColorStop(0.0, "#ffdbe3");
  cheekGrad.addColorStop(0.4, "#fa9bb0");
  cheekGrad.addColorStop(0.8, "#e66a85");
  cheekGrad.addColorStop(1.0, "#be4b65");

  ctx.fillStyle = cheekGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.ellipse(cheekX, cheekY, cheekBulge + 40, cheekBulge + 28, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheerful rosy blush on cheek
  const blushGrad = ctx.createRadialGradient(cheekX, cheekY, 5, cheekX, cheekY, 45);
  blushGrad.addColorStop(0.0, "rgba(255, 60, 110, 0.45)");
  blushGrad.addColorStop(1.0, "rgba(255, 60, 110, 0.0)");
  ctx.fillStyle = blushGrad;
  ctx.beginPath();
  ctx.arc(cheekX, cheekY, 45, 0, Math.PI * 2);
  ctx.fill();

  // Left cheek blush
  const lCheekX = cx - 180;
  const lCheekY = cy + 30;
  const lBlushGrad = ctx.createRadialGradient(lCheekX, lCheekY, 5, lCheekX, lCheekY, 40);
  lBlushGrad.addColorStop(0.0, "rgba(255, 60, 110, 0.35)");
  lBlushGrad.addColorStop(1.0, "rgba(255, 60, 110, 0.0)");
  ctx.fillStyle = lBlushGrad;
  ctx.beginPath();
  ctx.arc(lCheekX, lCheekY, 40, 0, Math.PI * 2);
  ctx.fill();

  // Specular highlight crescent along top-left brow
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx - 60, cy - 70, 180, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 5. Chewed Potato Peeking Out of the Mouth (Right Jowl)
  // -------------------------------------------------------------------------
  ctx.save();
  const potX = cx + 85 + snoutWobble;
  const potY = cy + 65 + jawDrop + snoutBob * 0.4;
  const potAngle = 0.35 + chewSin * 0.12;

  ctx.translate(potX, potY);
  ctx.rotate(potAngle);

  // Volumetric Potato Body (organic bumpy contour)
  const potGrad = ctx.createRadialGradient(-15, -15, 10, 0, 0, 65);
  potGrad.addColorStop(0.0, "#eed092"); // Golden potato highlight
  potGrad.addColorStop(0.35, "#cf9e57"); // Golden tan skin
  potGrad.addColorStop(0.75, "#a66d31"); // Russet earthy potato skin
  potGrad.addColorStop(1.0, "#693f18"); // Shadow crease

  ctx.fillStyle = potGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.beginPath();
  // Irregular organic potato oval
  ctx.ellipse(0, 0, 62, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bite mark / pale creamy potato flesh exposed
  ctx.fillStyle = "#fff8dc";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(26, -6, 20, Math.PI * 0.7, Math.PI * 1.8);
  ctx.fill();
  ctx.stroke();

  // Potato dimples / "eyes"
  const potEyes: [number, number, number][] = [
    [-24, -10, 5],
    [-10, 16, 4],
    [12, 14, 4.5],
    [-35, 12, 3.5],
  ];
  for (const [px, py, pr] of potEyes) {
    ctx.fillStyle = "#5c3413";
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    // Dimple rim highlight
    ctx.strokeStyle = "rgba(255, 240, 200, 0.7)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px + 1, py + 1, pr, 0.2, Math.PI * 0.9);
    ctx.stroke();
  }

  // Floating potato crumbs/crumbs flying out during chew
  if (chewStep > 0.15 && chewStep < 0.85) {
    const crumbs = [
      { x: 42, y: -22, r: 4 },
      { x: 55, y: -4, r: 3 },
      { x: 38, y: 18, r: 3.5 },
      { x: 62, y: 12, r: 2.5 },
    ];
    for (const c of crumbs) {
      ctx.fillStyle = "#dfab60";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x + chewSin * 8, c.y + chewCos * 6, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  // -------------------------------------------------------------------------
  // 6. Right Ear (In Front, with Ear Twitch Animation)
  // -------------------------------------------------------------------------
  ctx.save();
  const twitchRot = earTwitch * 0.45; // Snappy up flick
  ctx.translate(cx + 200, cy - 200);
  ctx.rotate(0.35 - twitchRot);

  const rightEarGrad = ctx.createRadialGradient(-10, -30, 10, 0, 0, 110);
  rightEarGrad.addColorStop(0, "#ffd1dc");
  rightEarGrad.addColorStop(0.5, "#f78aa2");
  rightEarGrad.addColorStop(1, "#c94f6c");

  ctx.fillStyle = rightEarGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(0, 0, 64, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner ear deep pink fold
  ctx.fillStyle = "#ab3a57";
  ctx.beginPath();
  ctx.ellipse(-8, 12, 32, 65, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 7. Large Expressive Glossy Eyes (Multi-Layer Reflections + 4-Frame Blink)
  // -------------------------------------------------------------------------
  const eyeY = cy - 80;
  const eyeSpacing = 100;
  const eyeR = 52;

  for (const ex of [cx - eyeSpacing, cx + eyeSpacing]) {
    ctx.save();
    if (blinkAmount >= 0.85) {
      // Fully closed eye: happy curved ink slit
      ctx.strokeStyle = INK;
      ctx.lineWidth = 16;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, eyeY + 10, 36, 0.25, Math.PI - 0.25);
      ctx.stroke();

      // Lower cheek laugh crease
      ctx.strokeStyle = "rgba(180, 50, 80, 0.5)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(ex, eyeY + 28, 24, 0.3, Math.PI - 0.3);
      ctx.stroke();
    } else if (blinkAmount > 0.1) {
      // Partial blink (transitioning frame)
      const openRatio = 1.0 - blinkAmount;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeR, eyeR * openRatio, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupil partially covered
      const px = ex + look * 18;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(px, eyeY, 26, 26 * openRatio, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Fully open glossy reflective cartoon eye!
      // 1. Sclera with soft top-shadow gradient
      const scleraGrad = ctx.createLinearGradient(ex, eyeY - eyeR, ex, eyeY + eyeR);
      scleraGrad.addColorStop(0.0, "#d8d4e5"); // Soft cool lavender shadow under brow
      scleraGrad.addColorStop(0.3, "#ffffff");
      scleraGrad.addColorStop(1.0, "#ffffff");

      ctx.fillStyle = scleraGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 2. Large Dark Plum Iris / Pupil
      const px = ex + look * 18;
      const py = eyeY;
      const pupilR = 27;

      const pupilGrad = ctx.createRadialGradient(px - 4, py - 4, 3, px, py, pupilR);
      pupilGrad.addColorStop(0.0, "#2a1524");
      pupilGrad.addColorStop(0.8, "#1a0b16");
      pupilGrad.addColorStop(1.0, "#0e040c");

      ctx.fillStyle = pupilGrad;
      ctx.beginPath();
      ctx.arc(px, py, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // 3. Multi-Layer Glossy Specular Catchlights:
      // Primary Sun Specular: crisp white sun circle at top-left
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - 9, py - 10, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Secondary Rim Bounce: vibrant cyan/sky glow oval at bottom-right
      ctx.fillStyle = "rgba(112, 216, 255, 0.85)";
      ctx.beginPath();
      ctx.ellipse(px + 9, py + 10, 7.5, 4.5, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Tertiary Micro-Sparkle: pin-sharp specular glint
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - 14, py - 3, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 8. Volumetric Snout with Mud/Dirty Soil Smudges & Chewing Motion
  // -------------------------------------------------------------------------
  ctx.save();
  const snoutY = cy + 50 + snoutBob + jawDrop * 0.7;
  const snoutW = 105;
  const snoutH = 72;

  // Snout 3D volumetric radial gradient
  const snoutGrad = ctx.createRadialGradient(cx - 20, snoutY - 20, 15, cx, snoutY, 95);
  snoutGrad.addColorStop(0.0, "#ffc2ce"); // Upper snout bridge highlight
  snoutGrad.addColorStop(0.4, "#fa889f");
  snoutGrad.addColorStop(0.85, "#de5b77");
  snoutGrad.addColorStop(1.0, "#ab3650"); // Snout underside crease

  ctx.fillStyle = snoutGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.ellipse(cx, snoutY, snoutW, snoutH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout top highlight glint line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx - 15, snoutY - 12, 60, Math.PI * 1.15, Math.PI * 1.55);
  ctx.stroke();

  // Deep Nostrils with Rim Highlight
  const nostrilY = snoutY + 2;
  for (const nx of [cx - 36, cx + 36]) {
    // Nostril cavity
    const nGrad = ctx.createRadialGradient(nx, nostrilY - 3, 2, nx, nostrilY, 22);
    nGrad.addColorStop(0.0, "#300c16");
    nGrad.addColorStop(0.8, "#521625");
    nGrad.addColorStop(1.0, "#82263d");

    ctx.fillStyle = nGrad;
    ctx.beginPath();
    ctx.ellipse(nx, nostrilY, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nostril lower rim highlight
    ctx.strokeStyle = "rgba(255, 200, 215, 0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(nx, nostrilY + 4, 15, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Dirty Snout: Soil Speckles & Mud Smudges from Digging Potatoes!
  const dirtSpots: [number, number, number, string][] = [
    [cx - 50, snoutY + 24, 7, "#422818"],
    [cx - 32, snoutY + 36, 5, "#523320"],
    [cx - 10, snoutY + 42, 8, "#381f10"],
    [cx + 15, snoutY + 44, 6, "#4a2c17"],
    [cx + 42, snoutY + 30, 9, "#3a2214"],
    [cx + 62, snoutY + 18, 5, "#553522"],
    [cx - 65, snoutY + 10, 6, "#482b19"],
    [cx + 2, snoutY + 28, 4.5, "#301a0d"],
    [cx - 20, snoutY + 18, 4, "#5a3a24"],
    [cx + 25, snoutY + 20, 5, "#422615"],
  ];
  for (const [dx, dy, dr, col] of dirtSpots) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(dx, dy, dr, dr * 0.75, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
};

export class HookPigActor {
  public root = new THREE.Group();
  public card: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>;
  public shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  constructor() {
    this.root.name = "HookPigActor";
    this.root.layers.set(NOINK);

    // Feathered contact shadow on ground
    const shadowGeo = new THREE.PlaneGeometry(1.6, 1.0);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
    });
    this.shadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadow.position.set(0.05, 0.005, 0.0);
    this.shadow.layers.set(NOINK);
    this.root.add(this.shadow);

    // Character card plane geometry (aspect 1024x1536 = 1 : 1.5)
    // Width 1.4, Height 2.1
    const cardGeo = new THREE.PlaneGeometry(1.4, 2.1);
    cardGeo.translate(0, 1.05, 0); // pivot at base

    const cardMat = cardShade(
      new THREE.MeshLambertMaterial({
        transparent: true,
        alphaTest: 0.05,
        side: THREE.DoubleSide,
      })
    );
    this.card = new THREE.Mesh(cardGeo, cardMat);
    // Align hooves (Y=1360 in 1536px height) to touch Y=0 ground exactly
    // In card coordinates (height 2.1), 1360/1536 from top is 176px from bottom = 0.24 units
    this.card.position.set(0.05, -0.24, 0.0);
    this.card.castShadow = false;
    this.card.layers.set(NOINK);
    this.root.add(this.card);
  }

  public update(frame: number) {
    const tex = getHookPigTexture({ frame, chewing: true });
    this.card.material.map = tex;
    this.card.material.needsUpdate = true;

    // Organic breathing squash & stretch
    const breath = Math.sin((frame / 30) * Math.PI * 1.6) * 0.015;
    this.card.scale.set(1.0 - breath * 0.3, 1.0 + breath, 1.0);

    // Subtle comedic chewing bob & sway
    const chewSway = Math.sin(frame * 0.45) * 0.018;
    this.card.rotation.z = chewSway;
  }
}

