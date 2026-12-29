// Canvas2D Hand-painted HD Textures for The Pig War of 1859 🥔🐖⚔️
// Rich organic textures with warm highlights, cool shadow accents, and tactile details.

import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const cache = new Map<string, THREE.CanvasTexture>();

export const ctex = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, r: () => number) => void
) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 137 + key.charCodeAt(0)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};

/** S1, S3, S4, S5, S20: Potato Garden Soil & Plant Texture */
export const potatoGardenTexture = () =>
  ctex("potatoGardenHD", 1024, 1024, (g, r) => {
    // Rich warm loam soil
    g.fillStyle = "#8a6644";
    g.fillRect(0, 0, 1024, 1024);

    // Furrows and dirt mounds
    for (let y = 0; y < 1024; y += 64) {
      g.fillStyle = "rgba(100, 70, 46, 0.4)";
      g.fillRect(0, y, 1024, 24);
      g.fillStyle = "rgba(156, 118, 80, 0.35)";
      g.fillRect(0, y + 24, 1024, 40);
    }

    // Dirt pebbles and clods
    for (let i = 0; i < 400; i++) {
      const x = r() * 1024,
        y = r() * 1024,
        sz = 3 + r() * 8;
      g.fillStyle = r() > 0.5 ? "rgba(110, 78, 52, 0.5)" : "rgba(175, 138, 98, 0.5)";
      g.beginPath();
      g.arc(x, y, sz, 0, Math.PI * 2);
      g.fill();
    }

    // Sprouting green leafy potato plant tops
    for (let i = 0; i < 35; i++) {
      const cx = (i % 6) * 160 + 80 + (r() - 0.5) * 40;
      const cy = Math.floor(i / 6) * 170 + 85 + (r() - 0.5) * 40;

      g.fillStyle = "#3a7a28";
      for (let leaf = 0; leaf < 5; leaf++) {
        const ang = (leaf / 5) * Math.PI * 2 + r() * 0.4;
        const lx = cx + Math.cos(ang) * 28;
        const ly = cy + Math.sin(ang) * 28;
        g.beginPath();
        g.ellipse(lx, ly, 16, 9, ang, 0, Math.PI * 2);
        g.fill();
      }
      // Bright lime leaf vein accents
      g.strokeStyle = "#5cb836";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, 14, 0, Math.PI * 2);
      g.stroke();
    }
  });

/** S1, S3, S7: Rolling Green Grassy Hillside */
export const hillsideGrassTexture = () =>
  ctex("hillsideGrassHD", 1024, 1024, (g, r) => {
    // Warm lush meadow green
    g.fillStyle = "#4a8528";
    g.fillRect(0, 0, 1024, 1024);

    // Grass blades & brushstrokes
    for (let i = 0; i < 1200; i++) {
      const x = r() * 1024,
        y = r() * 1024,
        h = 10 + r() * 20;
      g.strokeStyle = r() > 0.4 ? "rgba(98, 172, 54, 0.45)" : "rgba(50, 92, 28, 0.45)";
      g.lineWidth = 2 + r() * 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 8, y - h);
      g.stroke();
    }

    // Tiny white daisies / buttercups
    for (let i = 0; i < 80; i++) {
      const x = r() * 1024,
        y = r() * 1024;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(x, y, 3.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffd230";
      g.beginPath();
      g.arc(x, y, 1.5, 0, Math.PI * 2);
      g.fill();
    }
  });

/** S1, S3, S5: Cedar Log Cabin & Rail Fence Wood Grain */
export const cedarWoodTexture = () =>
  ctex("cedarWoodHD", 1024, 1024, (g, r) => {
    // Warm golden cedar base
    g.fillStyle = "#8a5832";
    g.fillRect(0, 0, 1024, 1024);

    // Plank seams
    for (let y = 0; y < 1024; y += 128) {
      g.fillStyle = "#5a3622";
      g.fillRect(0, y, 1024, 6);
    }

    // Flowing wood grain waves
    for (let i = 0; i < 60; i++) {
      const y = i * 17 + r() * 10;
      g.strokeStyle = "rgba(74, 38, 18, 0.45)";
      g.lineWidth = 2 + r() * 3;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(256, y + (r() - 0.5) * 20, 768, y + (r() - 0.5) * 20, 1024, y);
      g.stroke();
    }

    // Knots in wood
    for (let k = 0; k < 6; k++) {
      const kx = r() * 1024,
        ky = r() * 1024;
      g.fillStyle = "rgba(48, 22, 10, 0.7)";
      g.beginPath();
      g.ellipse(kx, ky, 18 + r() * 10, 10 + r() * 6, r() * 0.5, 0, Math.PI * 2);
      g.fill();
    }
  });

/** S2, S18, S19: Vintage Nautical Map Table */
export const vintageMapTexture = () =>
  ctex("vintageMapHD", 1024, 1024, (g, r) => {
    // Parchment paper base
    g.fillStyle = "#e8d5b5";
    g.fillRect(0, 0, 1024, 1024);

    // Aged parchment vignetting and stains
    for (let i = 0; i < 40; i++) {
      const x = r() * 1024,
        y = r() * 1024,
        rad = 60 + r() * 120;
      g.fillStyle = "rgba(168, 134, 94, 0.12)";
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }

    // Latitude & longitude grid lines
    g.strokeStyle = "rgba(120, 92, 60, 0.3)";
    g.lineWidth = 1.5;
    for (let x = 0; x <= 1024; x += 128) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 1024);
      g.stroke();
    }
    for (let y = 0; y <= 1024; y += 128) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();
    }

    // Elegant 16-point Compass Rose in center
    const cx = 512,
      cy = 512;
    g.strokeStyle = "#6a4a2c";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy, 140, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, 120, 0, Math.PI * 2);
    g.stroke();

    for (let p = 0; p < 8; p++) {
      const a = (p * Math.PI) / 4;
      const rOuter = 160;
      const rInner = 40;
      const tipX = cx + Math.sin(a) * rOuter;
      const tipY = cy - Math.cos(a) * rOuter;
      const aL = a - Math.PI / 8;
      const aR = a + Math.PI / 8;

      g.fillStyle = p % 2 === 0 ? "#8b2626" : "#2a4268";
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(tipX, tipY);
      g.lineTo(cx + Math.sin(aL) * rInner, cy - Math.cos(aL) * rInner);
      g.fill();
    }
  });

/** S14: Admiral's Polished Mahogany Stateroom Deck & Walls */
export const polishedMahoganyTexture = () =>
  ctex("polishedMahoganyHD", 1024, 1024, (g, r) => {
    // Warm golden-oak hardwood planks matching Universal Visual Rule 3 (#cca06e)
    g.fillStyle = "#cca06e";
    g.fillRect(0, 0, 1024, 1024);

    for (let y = 0; y < 1024; y += 80) {
      g.fillStyle = "#a87848";
      g.fillRect(0, y, 1024, 4);
    }
    for (let i = 0; i < 40; i++) {
      const y = i * 26 + r() * 10;
      g.strokeStyle = "rgba(164, 120, 72, 0.4)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(256, y + (r() - 0.5) * 15, 768, y + (r() - 0.5) * 15, 1024, y);
      g.stroke();
    }
  });

/** S17: Military Canvas Tent Fabric */
export const canvasTentTexture = () =>
  ctex("canvasTentHD", 512, 512, (g, r) => {
    g.fillStyle = "#d6caa8";
    g.fillRect(0, 0, 512, 512);

    g.strokeStyle = "rgba(150, 136, 108, 0.35)";
    g.lineWidth = 1;
    for (let x = 0; x < 512; x += 4) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
    for (let y = 0; y < 512; y += 4) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
  });

/** Drifting Procedural Cumulus Cloud Sprite (1024x512) */
export const CLOUD_DAY = { lit: "#f0f4fa", mid: "#dce6f2", shade: "#b8cce6" };
export const CLOUD_GOLD = { lit: "#ffdcb8", mid: "#f5a892", shade: "#b498cc" };

export const cloudHD = (seed: number, pal = CLOUD_DAY) =>
  ctex(`cloudHD_${pal.lit}_${seed}`, 1024, 512, (g) => {
    const r = rng(seed * 7919 + 17);
    const W = 1024, H = 512, base = 400;
    const n = 6 + Math.floor(r() * 4);
    const lobes: { x: number; y: number; r: number }[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const rad = (65 + 115 * Math.sin(Math.PI * t) ** 0.8) * (0.8 + r() * 0.4);
      lobes.push({ x: 150 + t * 724 + (r() - 0.5) * 60, y: base - rad * (0.35 + r() * 0.3), r: rad });
    }
    for (let i = 0; i < Math.floor(n / 2); i++) {
      const t = 0.25 + r() * 0.5;
      const rad = 65 + r() * 55;
      lobes.push({ x: 150 + t * 724, y: base - 150 - rad * (0.3 + r() * 0.4), r: rad });
    }
    const layer = (dx: number, dy: number, k: number, col: string) => {
      g.save();
      g.fillStyle = col;
      g.beginPath();
      for (const l of lobes) {
        const x = l.x + dx * l.r;
        const y = l.y + dy * l.r;
        g.moveTo(x + l.r * k, y);
        g.arc(x, y, l.r * k, 0, Math.PI * 2);
      }
      g.fill();
      g.restore();
    };
    layer(0, 0, 1.0, pal.shade);
    layer(-0.04, -0.12, 0.9, pal.mid);
    layer(-0.1, -0.26, 0.72, pal.lit);
    // Soft flat bottom
    g.globalCompositeOperation = "destination-in";
    const m = g.createLinearGradient(0, base - 25, 0, base + 10);
    m.addColorStop(0, "rgba(0,0,0,1)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = m;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
  });

/** Animated Seagull Sprite with 4 Flapping Poses (256x128) */
export const seagullFlapTexture = (phase: number) =>
  ctex(`seagull_phase_${phase % 4}`, 256, 128, (g) => {
    const cx = 128;
    const cy = 64;
    const INK = "#241726";
    const p = phase % 4;

    g.lineCap = "round";
    g.lineJoin = "round";

    // Tail feathers
    g.fillStyle = "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx - 24, cy - 2);
    g.lineTo(cx - 46, cy + 2);
    g.lineTo(cx - 24, cy + 6);
    g.closePath();
    g.fill();
    g.stroke();

    // Wings based on flap phase
    let leftWingY = cy - 35;
    let rightWingY = cy - 35;
    let tipY = cy - 45;

    if (p === 0) {
      // Wings high up (V flap)
      leftWingY = cy - 30;
      rightWingY = cy - 30;
      tipY = cy - 48;
    } else if (p === 1) {
      // Wings gliding flat
      leftWingY = cy - 10;
      rightWingY = cy - 10;
      tipY = cy - 8;
    } else if (p === 2) {
      // Wings down stroke
      leftWingY = cy + 20;
      rightWingY = cy + 20;
      tipY = cy + 38;
    } else {
      // Recovery mid
      leftWingY = cy + 4;
      rightWingY = cy + 4;
      tipY = cy + 12;
    }

    // Left Wing (back wing)
    g.fillStyle = "#f0f2f6";
    g.beginPath();
    g.moveTo(cx - 8, cy - 4);
    g.quadraticCurveTo(cx - 40, leftWingY - 6, cx - 80, tipY);
    g.quadraticCurveTo(cx - 40, leftWingY + 12, cx - 4, cy + 4);
    g.closePath();
    g.fill();
    g.stroke();

    // Wingtip black feathers
    g.fillStyle = "#333842";
    g.beginPath();
    g.moveTo(cx - 58, leftWingY - 2);
    g.lineTo(cx - 80, tipY);
    g.quadraticCurveTo(cx - 65, leftWingY + 8, cx - 50, leftWingY + 4);
    g.closePath();
    g.fill();

    // Body
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(cx, cy, 22, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Right Wing (front wing)
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(cx + 8, cy - 4);
    g.quadraticCurveTo(cx + 40, rightWingY - 6, cx + 80, tipY);
    g.quadraticCurveTo(cx + 40, rightWingY + 12, cx + 4, cy + 4);
    g.closePath();
    g.fill();
    g.stroke();

    // Front Wingtip black feathers
    g.fillStyle = "#333842";
    g.beginPath();
    g.moveTo(cx + 58, rightWingY - 2);
    g.lineTo(cx + 80, tipY);
    g.quadraticCurveTo(cx + 65, rightWingY + 8, cx + 50, rightWingY + 4);
    g.closePath();
    g.fill();

    // Golden Yellow Beak
    g.fillStyle = "#fab228";
    g.beginPath();
    g.moveTo(cx + 20, cy - 3);
    g.lineTo(cx + 36, cy + 1);
    g.lineTo(cx + 20, cy + 4);
    g.closePath();
    g.fill();
    g.stroke();

    // Eye dot
    g.fillStyle = INK;
    g.beginPath();
    g.arc(cx + 14, cy - 2, 2.5, 0, Math.PI * 2);
    g.fill();
  });

/** Feathered Chimney & Muzzle Smoke Puff (256x256) */
export const smokePuffTexture = () =>
  ctex("smokePuffHD", 256, 256, (g) => {
    const cx = 128, cy = 128;
    const grad = g.createRadialGradient(cx, cy, 10, cx, cy, 110);
    grad.addColorStop(0, "rgba(245, 248, 252, 0.9)");
    grad.addColorStop(0.45, "rgba(225, 232, 244, 0.65)");
    grad.addColorStop(0.8, "rgba(210, 220, 235, 0.25)");
    grad.addColorStop(1, "rgba(200, 215, 230, 0.0)");

    g.fillStyle = grad;
    // Overlapping soft circular lobes for organic cartoon smoke
    const puffs = [
      { x: cx, y: cy, r: 85 },
      { x: cx - 28, y: cy - 20, r: 58 },
      { x: cx + 26, y: cy - 24, r: 54 },
      { x: cx + 32, y: cy + 18, r: 52 },
      { x: cx - 24, y: cy + 22, r: 50 },
    ];
    for (const p of puffs) {
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
  });

/** Bright Cartoon Gunshot Muzzle Flash Starburst (256x256) */
export const muzzleFlashTexture = () =>
  ctex("muzzleFlashHD", 256, 256, (g) => {
    const cx = 128, cy = 128;

    // Soft outer glow
    const glow = g.createRadialGradient(cx, cy, 10, cx, cy, 115);
    glow.addColorStop(0, "rgba(255, 235, 120, 0.95)");
    glow.addColorStop(0.35, "rgba(255, 180, 40, 0.65)");
    glow.addColorStop(0.7, "rgba(255, 120, 20, 0.25)");
    glow.addColorStop(1, "rgba(255, 80, 0, 0.0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, 115, 0, Math.PI * 2);
    g.fill();

    // 8-point sharp starburst rays
    g.fillStyle = "#fff8d0";
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? 110 : 75; // cardinal vs diagonal rays
      const thick = i % 2 === 0 ? 20 : 14;
      const p1x = cx + Math.cos(ang) * len;
      const p1y = cy + Math.sin(ang) * len;
      const p2x = cx + Math.cos(ang + Math.PI / 2) * (thick / 2);
      const p2y = cy + Math.sin(ang + Math.PI / 2) * (thick / 2);
      const p3x = cx - Math.cos(ang + Math.PI / 2) * (thick / 2);
      const p3y = cy - Math.sin(ang + Math.PI / 2) * (thick / 2);

      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(p2x, p2y);
      g.lineTo(p1x, p1y);
      g.lineTo(p3x, p3y);
      g.closePath();
      g.fill();
    }

    // Bright intense white-hot core
    const core = g.createRadialGradient(cx, cy, 0, cx, cy, 32);
    core.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    core.addColorStop(0.6, "rgba(255, 248, 200, 0.9)");
    core.addColorStop(1, "rgba(255, 220, 100, 0.0)");
    g.fillStyle = core;
    g.beginPath();
    g.arc(cx, cy, 32, 0, Math.PI * 2);
    g.fill();
  });

/** Historic 33-Star American Flag (1859) (512x320) */
export const americanFlagTexture = () =>
  ctex("usFlagHD", 512, 320, (g) => {
    // 13 Red & White stripes
    const h = 320 / 13;
    for (let i = 0; i < 13; i++) {
      g.fillStyle = i % 2 === 0 ? "#ba2626" : "#f6f6f8";
      g.fillRect(0, i * h, 512, h + 0.5);
    }
    // Blue canton
    const cw = 205;
    const ch = h * 7;
    g.fillStyle = "#1e3870";
    g.fillRect(0, 0, cw, ch);

    // Stars grid in canton
    g.fillStyle = "#ffffff";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const sx = 18 + c * 28 + (r % 2 === 1 ? 14 : 0);
        const sy = 16 + r * 30;
        if (sx < cw - 12 && sy < ch - 10) {
          g.beginPath();
          g.arc(sx, sy, 4.5, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  });

/** British Royal Marine / White Ensign & Union Jack (512x320) */
export const britishFlagTexture = () =>
  ctex("ukFlagHD", 512, 320, (g) => {
    // Deep royal navy background
    g.fillStyle = "#142852";
    g.fillRect(0, 0, 512, 320);

    // White Saltire Diagonals
    g.strokeStyle = "#ffffff";
    g.lineWidth = 48;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(512, 320);
    g.moveTo(512, 0);
    g.lineTo(0, 320);
    g.stroke();

    // Red Saltire Diagonals
    g.strokeStyle = "#ba2626";
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(512, 320);
    g.moveTo(512, 0);
    g.lineTo(0, 320);
    g.stroke();

    // White St. George Cross border
    g.fillStyle = "#ffffff";
    g.fillRect(512 / 2 - 40, 0, 80, 320);
    g.fillRect(0, 320 / 2 - 40, 512, 80);

    // Red St. George Cross
    g.fillStyle = "#ba2626";
    g.fillRect(512 / 2 - 24, 0, 48, 320);
    g.fillRect(0, 320 / 2 - 24, 512, 48);
  });
