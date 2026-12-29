// 2D Stylized Characters & Graphic Overlays for "The Great Stink of 1858"
// Built on deterministic Canvas2D rendering: 3.5 heads tall, thick plum outlines, internal gradient shading,
// specular highlights, dynamic blinks (lidAt), dynamic gestures, and high-contrast facial expressions.
import * as THREE from "three";

export const INK = "#241726";
export const SKIN = "#ffe4cc";
export const STINK_GREEN = "#a6e372";
export const STINK_SHADE = "#68a838";
export const STINK_EYE = "#fff890";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
  }

  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    if (close) g.closePath();
  }

  poly(pts: P2[], fill: string | CanvasGradient | null, ol?: number) {
    const g = this.g;
    const w = ol ?? this.ol;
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

  circle(cx: number, cy: number, r: number, fill: string | CanvasGradient | null, ol?: number) {
    const g = this.g;
    const w = ol ?? this.ol;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (w > 0) {
      g.lineWidth = w;
      g.strokeStyle = INK;
      g.stroke();
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, fill: string | CanvasGradient | null, ol?: number, rot = 0) {
    const g = this.g;
    const w = ol ?? this.ol;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (w > 0) {
      g.lineWidth = w;
      g.strokeStyle = INK;
      g.stroke();
    }
  }

  line(p1: P2, p2: P2, w: number, color = INK) {
    const g = this.g;
    g.lineWidth = w;
    g.strokeStyle = color;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(p1[0], p1[1]);
    g.lineTo(p2[0], p2[1]);
    g.stroke();
  }

  curve(p1: P2, cp: P2, p2: P2, w: number, color = INK) {
    const g = this.g;
    g.lineWidth = w;
    g.strokeStyle = color;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(p1[0], p1[1]);
    g.quadraticCurveTo(cp[0], cp[1], p2[0], p2[1]);
    g.stroke();
  }
}

// Cache textures by key
const texCache = new Map<string, THREE.CanvasTexture>();

function makeTexture(key: string, w: number, h: number, render: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  if (texCache.has(key)) return texCache.get(key)!;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  render(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

// -------------------------------------------------------------
// 1. THE STINK: Recurring pale-green cloud with wavy tendrils & smug face
// -------------------------------------------------------------
export type StinkPose = "smug" | "boxer" | "squished" | "skull" | "deflated";

export function drawStink(pose: StinkPose = "smug", lidAt = 0, puffPhase = 0): THREE.CanvasTexture {
  const key = `stink_${pose}_${lidAt.toFixed(2)}_${(puffPhase % 1).toFixed(2)}`;
  return makeTexture(key, 512, 512, (g) => {
    const p = new Pen(g);
    const cx = 256;
    const cy = 260;

    // Dynamic puff offsets based on puffPhase
    const w1 = Math.sin(puffPhase * Math.PI * 2) * 6;
    const w2 = Math.cos(puffPhase * Math.PI * 2) * 6;

    g.save();
    if (pose === "deflated") {
      g.scale(0.85, 0.45);
      g.translate(45, 260);
    }

    // Outer cloud puffs: 6 perimeter lobes with seamless outer arcs (NO interior lines)
    // Lobes: center offsets [dx, dy] and radii [r]
    const lobes: { x: number; y: number; r: number; a0: number; a1: number }[] = [
      { x: cx, y: cy - 90 + w2, r: 85, a0: rad(200), a1: rad(340) }, // Top
      { x: cx + 85 + w1, y: cy - 45, r: 75, a0: rad(260), a1: rad(25) }, // Top-Right
      { x: cx + 105 - w2, y: cy + 40, r: 75, a0: rad(330), a1: rad(85) }, // Bottom-Right
      { x: cx + 30 + w1, y: cy + 95, r: 80, a0: rad(20), a1: rad(150) }, // Bottom-Center-R
      { x: cx - 60 - w1, y: cy + 85, r: 80, a0: rad(60), a1: rad(200) }, // Bottom-Center-L
      { x: cx - 110 + w2, y: cy + 20, r: 75, a0: rad(120), a1: rad(250) }, // Bottom-Left
      { x: cx - 85 - w1, y: cy - 50, r: 75, a0: rad(175), a1: rad(290) }, // Top-Left
    ];

    // Build single seamless outer contour
    g.beginPath();
    lobes.forEach((l, i) => {
      g.arc(l.x, l.y, l.r, l.a0, l.a1, false);
    });
    g.closePath();

    // Fill with rich two-tone gradient
    const grad = g.createRadialGradient(cx - 30, cy - 40, 30, cx, cy, 220);
    grad.addColorStop(0, "#cffca0");
    grad.addColorStop(0.55, STINK_GREEN);
    grad.addColorStop(1, STINK_SHADE);
    g.fillStyle = grad;
    g.fill();

    // Thick dark plum outline on outer perimeter ONLY
    g.strokeStyle = INK;
    g.lineWidth = 14;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.stroke();

    // Subtle internal soft shade crescent at bottom
    g.save();
    g.beginPath();
    lobes.forEach((l) => g.arc(l.x, l.y, l.r, l.a0, l.a1, false));
    g.closePath();
    g.clip();
    const innerShade = g.createRadialGradient(cx, cy + 90, 40, cx, cy + 60, 160);
    innerShade.addColorStop(0, "rgba(80, 130, 40, 0.45)");
    innerShade.addColorStop(1, "rgba(80, 130, 40, 0)");
    g.fillStyle = innerShade;
    g.fillRect(0, 0, 512, 512);
    g.restore();

    // Wispy vapor tendrils rising from top
    p.curve([cx - 40, cy - 165], [cx - 65 + w1, cy - 215], [cx - 35, cy - 250], 8, STINK_SHADE);
    p.curve([cx + 35, cy - 165], [cx + 60 - w2, cy - 215], [cx + 30, cy - 255], 8, STINK_SHADE);

    // Facial expressions
    if (pose === "skull") {
      // Skull face for bad air / death scene
      p.circle(cx - 45, cy - 15, 32, INK, 0);
      p.circle(cx + 45, cy - 15, 32, INK, 0);
      p.circle(cx - 45, cy - 15, 9, STINK_EYE, 0);
      p.circle(cx + 45, cy - 15, 9, STINK_EYE, 0);
      p.poly([[cx, cy + 18], [cx - 12, cy + 34], [cx + 12, cy + 34]], INK, 0);
      p.line([cx - 50, cy + 58], [cx + 50, cy + 58], 8, INK);
      for (let tx = -35; tx <= 35; tx += 18) {
        p.line([cx + tx, cy + 48], [cx + tx, cy + 68], 6, INK);
      }
    } else if (pose === "squished") {
      // Squished against window glass
      p.ellipse(cx - 45, cy - 5, 36, 18, STINK_EYE, 10, -0.1);
      p.ellipse(cx + 45, cy - 5, 36, 18, STINK_EYE, 10, 0.1);
      p.circle(cx - 45, cy - 5, 10, INK, 0);
      p.circle(cx + 45, cy - 5, 10, INK, 0);
      p.curve([cx - 65, cy + 50], [cx, cy + 72], [cx + 65, cy + 50], 12, INK);
      p.line([cx - 20, cy + 85], [cx - 20, cy + 125], 6, "rgba(255,255,255,0.7)");
      p.line([cx + 35, cy + 80], [cx + 35, cy + 135], 6, "rgba(255,255,255,0.7)");
    } else {
      // Smug or Boxer Face
      const eyeH = 28 * (1 - lidAt * 0.9);
      p.ellipse(cx - 45, cy - 15, 26, eyeH, STINK_EYE, 10, -0.15);
      p.ellipse(cx + 45, cy - 15, 26, eyeH, STINK_EYE, 10, 0.15);
      if (lidAt < 0.8) {
        p.circle(cx - 40, cy - 15, 9, INK, 0);
        p.circle(cx + 40, cy - 15, 9, INK, 0);
        p.circle(cx - 43, cy - 19, 3.5, "#ffffff", 0);
        p.circle(cx + 37, cy - 19, 3.5, "#ffffff", 0);
      }
      p.curve([cx - 75, cy - 50], [cx - 45, cy - 60], [cx - 15, cy - 40], 10, INK);
      p.curve([cx + 15, cy - 40], [cx + 45, cy - 60], [cx + 75, cy - 50], 10, INK);
      p.curve([cx - 55, cy + 35], [cx, cy + 72], [cx + 55, cy + 30], 10, INK);
      p.poly([[cx - 15, cy + 48], [cx + 15, cy + 48], [cx, cy + 62]], "#ffffff", 6);
    }

    if (pose === "boxer") {
      p.circle(cx - 160, cy + 15, 48, "#e63946", 12);
      p.ellipse(cx - 130, cy + 35, 22, 14, "#c1121f", 8, -0.4);
      p.circle(cx + 160, cy - 25, 56, "#e63946", 12);
      p.ellipse(cx + 130, cy - 5, 24, 16, "#c1121f", 8, 0.4);
    }

    g.restore();
  });
}

// -------------------------------------------------------------
// 2. THE MP (Victorian Member of Parliament)
// -------------------------------------------------------------
export type MPPose = "fan" | "handkerchief" | "faint" | "deadpan" | "vote";

export function drawMP(pose: MPPose = "handkerchief", lidAt = 0): THREE.CanvasTexture {
  const key = `mp_${pose}_${lidAt.toFixed(2)}`;
  return makeTexture(key, 600, 1000, (g) => {
    const p = new Pen(g);
    const cx = 300;

    // Head position
    let hy = 320;
    let hTilt = 0;
    if (pose === "faint") {
      hy = 360;
      hTilt = 0.35;
    }

    g.save();
    g.translate(cx, hy);
    g.rotate(hTilt);
    g.translate(-cx, -hy);

    // 1. Torso / Formal Frock Coat
    const coatGrad = g.createLinearGradient(cx - 100, 450, cx + 100, 750);
    coatGrad.addColorStop(0, "#2c3340");
    coatGrad.addColorStop(1, "#181e26");
    p.poly([
      [cx - 75, 450],
      [cx + 75, 450],
      [cx + 95, 750],
      [cx - 95, 750],
    ], coatGrad, 12);

    // Crisp white winged collar & cravat
    p.poly([[cx - 40, 450], [cx, 490], [cx + 40, 450]], "#ffffff", 8);
    p.poly([[cx - 20, 490], [cx, 550], [cx + 20, 490]], "#b82432", 6); // Burgundy cravat

    // Striped Trousers & Boots
    p.poly([[cx - 75, 750], [cx - 15, 750], [cx - 25, 930], [cx - 75, 930]], "#404856", 10);
    p.poly([[cx + 15, 750], [cx + 75, 750], [cx + 75, 930], [cx + 25, 930]], "#404856", 10);
    p.poly([[cx - 85, 930], [cx - 15, 930], [cx - 20, 965], [cx - 90, 965]], INK, 8);
    p.poly([[cx + 15, 930], [cx + 85, 930], [cx + 90, 965], [cx + 20, 965]], INK, 8);

    // 2. Head (Large Stylized Round/Oval)
    const skinGrad = g.createRadialGradient(cx - 25, hy - 25, 10, cx, hy, 120);
    skinGrad.addColorStop(0, "#fff0e2");
    skinGrad.addColorStop(0.7, SKIN);
    skinGrad.addColorStop(1, "#e6bca0");
    p.circle(cx, hy, 105, skinGrad, 14);

    // Bushy Victorian Mutton Chops (Sideburns)
    p.poly([[cx - 100, hy - 40], [cx - 65, hy + 40], [cx - 105, hy + 60]], "#523928", 8);
    p.poly([[cx + 100, hy - 40], [cx + 65, hy + 40], [cx + 105, hy + 60]], "#523928", 8);

    // Tall Victorian Top Hat
    p.poly([[cx - 130, hy - 90], [cx + 130, hy - 90], [cx + 120, hy - 75], [cx - 120, hy - 75]], INK, 12); // Brim
    p.poly([[cx - 85, hy - 90], [cx + 85, hy - 90], [cx + 95, hy - 280], [cx - 95, hy - 280]], "#1e2229", 12); // Crown
    p.poly([[cx - 88, hy - 90], [cx + 88, hy - 90], [cx + 90, hy - 115], [cx - 90, hy - 115]], "#9b2226", 0); // Red silk band

    // Eyes
    if (pose === "faint") {
      // Spinning spiral / dizzy X eyes
      p.line([cx - 45, hy - 15], [cx - 15, hy + 15], 8, INK);
      p.line([cx - 15, hy - 15], [cx - 45, hy + 15], 8, INK);
      p.line([cx + 15, hy - 15], [cx + 45, hy + 15], 8, INK);
      p.line([cx + 45, hy - 15], [cx + 15, hy + 15], 8, INK);
      // Sweat drop
      p.poly([[cx + 70, hy - 40], [cx + 85, hy - 10], [cx + 55, hy - 10]], "#5ec2f2", 4);
    } else if (pose === "deadpan") {
      // Deadpan half-lidded gaze
      p.ellipse(cx - 35, hy, 24, 18, "#ffffff", 8);
      p.ellipse(cx + 35, hy, 24, 18, "#ffffff", 8);
      p.circle(cx - 35, hy, 8, INK, 0);
      p.circle(cx + 35, hy, 8, INK, 0);
      // Heavy eyelids
      p.poly([[cx - 60, hy - 10], [cx - 10, hy - 10], [cx - 10, hy - 20], [cx - 60, hy - 20]], SKIN, 6);
      p.poly([[cx + 10, hy - 10], [cx + 60, hy - 10], [cx + 60, hy - 20], [cx + 10, hy - 20]], SKIN, 6);
      p.line([cx - 25, hy + 50], [cx + 25, hy + 50], 8, INK); // Flat mouth
    } else {
      // Gagging / Disgusted / Normal
      const eyeH = 26 * (1 - lidAt * 0.9);
      p.ellipse(cx - 35, hy - 5, 22, eyeH, "#ffffff", 8);
      p.ellipse(cx + 35, hy - 5, 22, eyeH, "#ffffff", 8);
      if (lidAt < 0.8) {
        p.circle(cx - 35, hy - 5, 8, INK, 0);
        p.circle(cx + 35, hy - 5, 8, INK, 0);
      }
      p.curve([cx - 55, hy - 35], [cx - 35, hy - 45], [cx - 15, hy - 35], 8, INK);
      p.curve([cx + 15, hy - 35], [cx + 35, hy - 45], [cx + 55, hy - 35], 8, INK);
    }

    // Handkerchief held over nose/mouth
    if (pose === "handkerchief") {
      // Handkerchief bundle covering lower face
      p.poly([
        [cx - 50, hy + 20],
        [cx + 50, hy + 20],
        [cx + 65, hy + 85],
        [cx, hy + 115],
        [cx - 65, hy + 85],
      ], "#f4f6fa", 10);
      // Hand holding it
      p.circle(cx + 45, hy + 65, 24, SKIN, 8);
    } else if (pose === "vote") {
      // Arm raised high holding order paper
      p.line([cx + 70, 480], [cx + 140, 320], 18, "#2c3340");
      p.circle(cx + 140, 320, 20, SKIN, 8);
      p.poly([[cx + 130, 250], [cx + 180, 260], [cx + 170, 340], [cx + 120, 330]], "#ffffff", 6);
    }

    g.restore();
  });
}

// -------------------------------------------------------------
// 3. THE ENGINEER (Joseph Bazalgette)
// -------------------------------------------------------------
export function drawEngineer(lidAt = 0, pointing = false): THREE.CanvasTexture {
  const key = `engineer_${lidAt.toFixed(2)}_${pointing}`;
  return makeTexture(key, 600, 1000, (g) => {
    const p = new Pen(g);
    const cx = 300;
    const hy = 340;

    // Torso: Rolled white sleeves, brown waistcoat/vest
    p.poly([[cx - 70, 460], [cx + 70, 460], [cx + 85, 750], [cx - 85, 750]], "#4a3525", 12); // Waistcoat
    // White shirt chest & tie
    p.poly([[cx - 30, 460], [cx, 510], [cx + 30, 460]], "#ffffff", 8);
    p.line([cx, 500], [cx, 620], 8, "#8b263e"); // Maroon necktie
    // Suspenders
    p.line([cx - 45, 460], [cx - 55, 750], 8, "#2b221a");
    p.line([cx + 45, 460], [cx + 55, 750], 8, "#2b221a");

    // Arms: Rolled up sleeves
    p.line([cx - 70, 480], [cx - 120, 580], 20, "#e8ecf0");
    p.line([cx - 120, 580], [cx - 90, 660], 16, SKIN); // Forearm

    if (pointing) {
      // Pointing eastward
      p.line([cx + 70, 480], [cx + 160, 480], 20, "#e8ecf0");
      p.line([cx + 160, 480], [cx + 220, 480], 16, SKIN);
      p.circle(cx + 220, 480, 18, SKIN, 8);
    } else {
      // Holding rolled blueprints under right arm
      p.line([cx + 70, 480], [cx + 110, 590], 20, "#e8ecf0");
      p.circle(cx + 90, 640, 18, SKIN, 8);
      // Rolled blueprint cylinder
      p.poly([[cx + 40, 590], [cx + 150, 650], [cx + 140, 680], [cx + 30, 620]], "#6ba4d8", 8);
    }

    // Trousers & Work Boots
    p.poly([[cx - 70, 750], [cx - 15, 750], [cx - 20, 930], [cx - 75, 930]], "#343c48", 10);
    p.poly([[cx + 15, 750], [cx + 70, 750], [cx + 75, 930], [cx + 20, 930]], "#343c48", 10);
    p.poly([[cx - 85, 930], [cx - 15, 930], [cx - 20, 965], [cx - 90, 965]], "#2b1e16", 8);
    p.poly([[cx + 15, 930], [cx + 85, 930], [cx + 90, 965], [cx + 20, 965]], "#2b1e16", 8);

    // Head
    const skinGrad = g.createRadialGradient(cx - 20, hy - 20, 10, cx, hy, 105);
    skinGrad.addColorStop(0, "#fff2e6");
    skinGrad.addColorStop(1, SKIN);
    p.circle(cx, hy, 95, skinGrad, 12);

    // Victorian side-parted hair
    p.poly([
      [cx - 95, hy - 20],
      [cx - 80, hy - 90],
      [cx + 80, hy - 90],
      [cx + 95, hy - 20],
      [cx + 50, hy - 70],
      [cx - 40, hy - 70],
    ], "#382418", 10);

    // Calm deadpan half-lidded eyes
    const eyeH = 18 * (1 - lidAt * 0.9);
    p.ellipse(cx - 30, hy - 5, 20, eyeH, "#ffffff", 7);
    p.ellipse(cx + 30, hy - 5, 20, eyeH, "#ffffff", 7);
    if (lidAt < 0.8) {
      p.circle(cx - 28, hy - 5, 7, INK, 0);
      p.circle(cx + 32, hy - 5, 7, INK, 0);
    }
    // Handlebar Mustache
    p.poly([
      [cx, hy + 35],
      [cx - 45, hy + 42],
      [cx - 65, hy + 28],
      [cx - 40, hy + 28],
      [cx, hy + 30],
      [cx + 40, hy + 28],
      [cx + 65, hy + 28],
      [cx + 45, hy + 42],
    ], "#382418", 6);
  });
}

// -------------------------------------------------------------
// 4. THE CHANCELLOR (Benjamin Disraeli)
// -------------------------------------------------------------
export function drawChancellor(lidAt = 0): THREE.CanvasTexture {
  const key = `chancellor_${lidAt.toFixed(2)}`;
  return makeTexture(key, 600, 1000, (g) => {
    const p = new Pen(g);
    const cx = 300;
    const hy = 320;

    // Frock Coat with Velvet Lapels
    p.poly([[cx - 85, 450], [cx + 85, 450], [cx + 105, 770], [cx - 105, 770]], "#1b1e23", 12);
    // Silk Cravat with decorative gold pin
    p.poly([[cx - 35, 450], [cx, 510], [cx + 35, 450]], "#ffffff", 8);
    p.circle(cx, 520, 6, "#d4af37", 4);

    // Left arm dramatically across chest, clutching lapel / heart
    p.line([cx - 80, 470], [cx - 10, 540], 22, "#1b1e23");
    p.circle(cx - 10, 540, 20, SKIN, 8); // Hand on heart

    // Right arm raised in grand oratory
    p.line([cx + 80, 470], [cx + 150, 420], 22, "#1b1e23");
    p.line([cx + 150, 420], [cx + 190, 360], 18, SKIN);
    p.circle(cx + 190, 360, 18, SKIN, 8);

    // Trousers
    p.poly([[cx - 85, 770], [cx - 15, 770], [cx - 20, 935], [cx - 80, 935]], "#2b303a", 10);
    p.poly([[cx + 15, 770], [cx + 85, 770], [cx + 80, 935], [cx + 20, 935]], "#2b303a", 10);
    p.poly([[cx - 90, 935], [cx - 15, 935], [cx - 20, 970], [cx - 95, 970]], INK, 8);
    p.poly([[cx + 15, 935], [cx + 90, 935], [cx + 95, 970], [cx + 20, 970]], INK, 8);

    // Head
    p.circle(cx, hy, 100, SKIN, 14);

    // Dramatic black curls + iconic forehead curl
    p.poly([[cx - 100, hy - 40], [cx - 80, hy - 110], [cx + 80, hy - 110], [cx + 100, hy - 40]], "#141416", 10);
    // The iconic Disraeli curl spiraling down over forehead
    p.curve([cx + 10, hy - 90], [cx - 25, hy - 30], [cx - 10, hy - 10], 12, "#141416");

    // Passionate, dramatic eyes
    const eyeH = 26 * (1 - lidAt * 0.9);
    p.ellipse(cx - 35, hy, 22, eyeH, "#ffffff", 8);
    p.ellipse(cx + 35, hy, 22, eyeH, "#ffffff", 8);
    if (lidAt < 0.8) {
      p.circle(cx - 35, hy, 9, INK, 0);
      p.circle(cx + 35, hy, 9, INK, 0);
    }
    // High arched dramatic brows
    p.curve([cx - 55, hy - 30], [cx - 35, hy - 45], [cx - 15, hy - 25], 8, INK);
    p.curve([cx + 15, hy - 25], [cx + 35, hy - 45], [cx + 55, hy - 30], 8, INK);

    // Open orator mouth
    p.poly([[cx - 25, hy + 40], [cx + 25, hy + 40], [cx + 20, hy + 65], [cx - 20, hy + 65]], "#6e1a24", 8);
  });
}

// -------------------------------------------------------------
// 5. THE DOCTOR (John Snow)
// -------------------------------------------------------------
export function drawDoctor(lidAt = 0): THREE.CanvasTexture {
  const key = `doctor_${lidAt.toFixed(2)}`;
  return makeTexture(key, 600, 1000, (g) => {
    const p = new Pen(g);
    const cx = 300;
    const hy = 330;

    // Doctor Coat
    p.poly([[cx - 80, 460], [cx + 80, 460], [cx + 95, 760], [cx - 95, 760]], "#242930", 12);
    p.poly([[cx - 30, 460], [cx, 510], [cx + 30, 460]], "#ffffff", 8);

    // Black physician bag in left hand
    p.line([cx - 75, 480], [cx - 110, 620], 20, "#242930");
    p.circle(cx - 110, 620, 18, SKIN, 8);
    p.poly([[cx - 150, 630], [cx - 70, 630], [cx - 75, 710], [cx - 145, 710]], "#16181c", 10); // Doctor bag
    p.line([cx - 120, 620], [cx - 100, 620], 6, "#c0a060"); // Brass handle

    // Right arm holding glass tumbler of water & pointing
    p.line([cx + 75, 480], [cx + 130, 520], 20, "#242930");
    p.circle(cx + 130, 520, 18, SKIN, 8);
    // Glass of water held up
    p.poly([[cx + 130, 440], [cx + 175, 440], [cx + 170, 510], [cx + 135, 510]], "rgba(180, 225, 245, 0.6)", 6);
    // Water meniscus
    p.line([cx + 135, 455], [cx + 170, 455], 4, "#5cb8d8");

    // Trousers
    p.poly([[cx - 75, 760], [cx - 15, 760], [cx - 20, 930], [cx - 75, 930]], "#343942", 10);
    p.poly([[cx + 15, 760], [cx + 75, 760], [cx + 75, 930], [cx + 20, 930]], "#343942", 10);
    p.poly([[cx - 85, 930], [cx - 15, 930], [cx - 20, 965], [cx - 90, 965]], INK, 8);
    p.poly([[cx + 15, 930], [cx + 85, 930], [cx + 90, 965], [cx + 20, 965]], INK, 8);

    // Head
    p.circle(cx, hy, 100, SKIN, 12);

    // Round gold-rimmed spectacles
    p.circle(cx - 35, hy - 5, 26, "rgba(230,245,255,0.4)", 6);
    p.circle(cx + 35, hy - 5, 26, "rgba(230,245,255,0.4)", 6);
    p.line([cx - 9, hy - 5], [cx + 9, hy - 5], 5, "#d4af37"); // Bridge
    p.line([cx - 61, hy - 5], [cx - 85, hy - 15], 4, "#d4af37"); // Temple
    p.line([cx + 61, hy - 5], [cx + 85, hy - 15], 4, "#d4af37");

    // Calm, observant eyes behind lenses
    const eyeH = 18 * (1 - lidAt * 0.9);
    p.ellipse(cx - 35, hy - 5, 16, eyeH, "#ffffff", 0);
    p.ellipse(cx + 35, hy - 5, 16, eyeH, "#ffffff", 0);
    if (lidAt < 0.8) {
      p.circle(cx - 33, hy - 5, 7, INK, 0);
      p.circle(cx + 37, hy - 5, 7, INK, 0);
    }

    // Exasperated gentle frown ("hardly anyone listened")
    p.curve([cx - 25, hy + 50], [cx, hy + 40], [cx + 25, hy + 50], 7, INK);
  });
}

// -------------------------------------------------------------
// 6. THE MICROBE (Vibrio cholerae)
// -------------------------------------------------------------
export function drawMicrobe(wavingFlag = false): THREE.CanvasTexture {
  const key = `microbe_${wavingFlag}`;
  return makeTexture(key, 512, 512, (g) => {
    const p = new Pen(g);
    const cx = 256;
    const cy = 270;

    // Comma-shaped glowing lime bean body
    const grad = g.createRadialGradient(cx - 20, cy - 20, 10, cx, cy, 140);
    grad.addColorStop(0, "#c6f96e");
    grad.addColorStop(0.6, "#7cd325");
    grad.addColorStop(1, "#4f9810");

    g.fillStyle = grad;
    g.strokeStyle = INK;
    g.lineWidth = 12;

    // Curved bean blob path
    g.beginPath();
    g.moveTo(cx - 70, cy - 60);
    g.bezierCurveTo(cx - 90, cy - 140, cx + 50, cy - 140, cx + 70, cy - 60);
    g.bezierCurveTo(cx + 90, cy + 20, cx + 70, cy + 90, cx, cy + 120);
    g.bezierCurveTo(cx - 40, cy + 130, cx - 60, cy + 80, cx - 40, cy + 30);
    g.bezierCurveTo(cx - 30, cy - 10, cx - 60, cy - 10, cx - 70, cy - 60);
    g.closePath();
    g.fill();
    g.stroke();

    // Tiny Victorian Top Hat perched at an angle
    p.poly([[cx - 50, cy - 120], [cx + 20, cy - 140], [cx + 15, cy - 130], [cx - 55, cy - 110]], INK, 8);
    p.poly([[cx - 40, cy - 125], [cx + 10, cy - 142], [cx + 25, cy - 200], [cx - 25, cy - 185]], "#18181c", 8);

    // Cheeky round eyes
    p.circle(cx - 20, cy - 40, 20, "#ffffff", 8);
    p.circle(cx + 30, cy - 35, 20, "#ffffff", 8);
    p.circle(cx - 18, cy - 40, 8, INK, 0);
    p.circle(cx + 32, cy - 35, 8, INK, 0);
    p.circle(cx - 21, cy - 43, 3, "#ffffff", 0);
    p.circle(cx + 29, cy - 38, 3, "#ffffff", 0);

    // Cheerful wide open grin
    p.poly([[cx - 25, cy + 5], [cx + 35, cy + 5], [cx + 5, cy + 40]], "#52141c", 8);
    p.circle(cx + 5, cy + 35, 12, "#ea6e7e", 0); // Pink tongue

    // Flag or Waving Hand
    if (wavingFlag) {
      // Tiny stick flag
      p.line([cx + 70, cy + 10], [cx + 120, cy - 60], 8, INK);
      p.poly([[cx + 120, cy - 60], [cx + 190, cy - 40], [cx + 120, cy - 20]], "#e63946", 6);
    } else {
      // Waving hand
      p.line([cx + 65, cy], [cx + 110, cy - 35], 10, "#7cd325");
      p.circle(cx + 110, cy - 35, 14, "#7cd325", 8);
    }
  });
}

// -------------------------------------------------------------
// 7. LONDONER (with wooden clothespin on nose)
// -------------------------------------------------------------
export function drawLondoner(lidAt = 0): THREE.CanvasTexture {
  const key = `londoner_${lidAt.toFixed(2)}`;
  return makeTexture(key, 500, 800, (g) => {
    const p = new Pen(g);
    const cx = 250;
    const hy = 280;

    // Wool jacket
    p.poly([[cx - 65, 400], [cx + 65, 400], [cx + 75, 650], [cx - 75, 650]], "#465262", 10);

    // Head
    p.circle(cx, hy, 85, SKIN, 12);

    // Flat cap / Bowler
    p.poly([[cx - 95, hy - 40], [cx + 95, hy - 40], [cx + 70, hy - 90], [cx - 70, hy - 90]], "#2e343b", 10);

    // Eyes tearing up / squinting from the smell
    p.line([cx - 40, hy - 10], [cx - 15, hy], 7, INK);
    p.line([cx - 40, hy + 10], [cx - 15, hy], 7, INK);
    p.line([cx + 40, hy - 10], [cx + 15, hy], 7, INK);
    p.line([cx + 40, hy + 10], [cx + 15, hy], 7, INK);

    // Puffed red cheeks holding breath
    p.circle(cx - 50, hy + 30, 22, "rgba(235, 95, 95, 0.45)", 0);
    p.circle(cx + 50, hy + 30, 22, "rgba(235, 95, 95, 0.45)", 0);

    // Wooden clothespin clamped firmly on nose
    p.poly([[cx - 12, hy - 25], [cx + 12, hy - 25], [cx + 8, hy + 35], [cx - 8, hy + 35]], "#cca268", 8);
    p.line([cx - 14, hy + 5], [cx + 14, hy + 5], 4, "#7a6240"); // Metal spring clip
  });
}

// -------------------------------------------------------------
// 8. ON-SCREEN GRAPHIC CARDS ("1858", "18", "1,100", "318M")
// -------------------------------------------------------------
export function drawNumberCard(text: string, sub: string = ""): THREE.CanvasTexture {
  const key = `card_${text}_${sub}`;
  return makeTexture(key, 600, 360, (g) => {
    const p = new Pen(g);
    // Cream vintage card background
    p.poly([[20, 20], [580, 20], [580, 340], [20, 340]], "#f9f6ee", 12);
    // Dark inner border
    p.poly([[35, 35], [565, 35], [565, 325], [35, 325]], null, 4);

    // Large Bold Typography
    g.fillStyle = INK;
    g.font = "bold 110px 'Impact', 'Arial Black', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 300, 160);

    if (sub) {
      g.fillStyle = "#8a3e2d";
      g.font = "bold 34px sans-serif";
      g.fillText(sub.toUpperCase(), 300, 260);
    }
  });
}
