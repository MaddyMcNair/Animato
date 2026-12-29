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

const pick = <T>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];

/** Cobblestone Street */
export const paintCobble = () =>
  ctex("moonhoax_cobble", 1024, 1024, (g, r) => {
    g.fillStyle = "#25272a";
    g.fillRect(0, 0, 1024, 1024);

    const stoneW = 48,
      stoneH = 32;
    const tones = ["#52545a", "#42444a", "#5a5d64", "#383a40", "#4a4c52"];
    let row = 0;
    for (let y = 0; y < 1024; y += stoneH) {
      const offset = (row % 2) * (stoneW / 2);
      for (let x = -stoneW; x < 1024 + stoneW; x += stoneW) {
        g.fillStyle = pick(r, tones);
        g.beginPath();
        g.roundRect(x + offset + 2, y + 2, stoneW - 4, stoneH - 4, 6);
        g.fill();
      }
      row++;
    }
  });

/** Hardwood Floor */
export const paintWood = () =>
  ctex("moonhoax_wood", 1024, 1024, (g, r) => {
    g.fillStyle = "#2d1a10";
    g.fillRect(0, 0, 1024, 1024);

    const plankH = 64;
    const numPlanks = 1024 / plankH;
    const woodTones = ["#6e4628", "#7a4e2e", "#643e22", "#56341a", "#72472a"];

    for (let i = 0; i < numPlanks; i++) {
      const y = i * plankH;
      g.fillStyle = pick(r, woodTones);
      g.fillRect(0, y + 2, 1024, plankH - 4);

      g.strokeStyle = "rgba(30, 15, 8, 0.4)";
      g.lineWidth = 1.5;
      for (let k = 0; k < 5; k++) {
        const gy = y + 8 + r() * (plankH - 16);
        g.beginPath();
        g.moveTo(0, gy);
        g.bezierCurveTo(256, gy + (r() - 0.5) * 8, 768, gy + (r() - 0.5) * 8, 1024, gy);
        g.stroke();
      }
    }
  });

/** Brick Wall */
export const paintBrick = () =>
  ctex("moonhoax_brick", 1024, 1024, (g, r) => {
    g.fillStyle = "#2e1a16";
    g.fillRect(0, 0, 1024, 1024);

    const bW = 64,
      bH = 28;
    const brickTones = ["#9a4432", "#ac4e3a", "#8c3c2b", "#b65540", "#7c3425"];
    let row = 0;
    for (let y = 0; y < 1024; y += bH) {
      const offset = (row % 2) * (bW / 2);
      for (let x = -bW; x < 1024 + bW; x += bW) {
        g.fillStyle = pick(r, brickTones);
        g.fillRect(x + offset + 2, y + 2, bW - 4, bH - 4);
      }
      row++;
    }
  });

/** Lunar Terrain Surface */
export const paintLunar = () =>
  ctex("moonhoax_lunar", 1024, 1024, (g, r) => {
    g.fillStyle = "#38182c";
    g.fillRect(0, 0, 1024, 1024);

    const tones = ["#5c2842", "#4a1e34", "#6e324e", "#3e1628", "#783856"];
    for (let i = 0; i < 300; i++) {
      g.fillStyle = pick(r, tones);
      const px = r() * 1024,
        py = r() * 1024;
      g.beginPath();
      g.ellipse(px, py, 15 + r() * 35, 12 + r() * 25, r() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  });
