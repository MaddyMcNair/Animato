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

/** Victorian Oak / Mahogany Hardwood Floorboards */
export const parliamentWoodFloor = () =>
  ctex("parliamentWoodFloor", 1024, 1024, (g, r) => {
    g.fillStyle = "#2d1a10";
    g.fillRect(0, 0, 1024, 1024);

    const plankH = 64;
    const numPlanks = 1024 / plankH;
    const woodTones = ["#5c3a21", "#684227", "#52341d", "#482b16", "#5f3d23"];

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

/** Victorian Gothic Parliament Wallpaper / Wainscot */
export const parliamentWallHD = () =>
  ctex("parliamentWallHD", 1024, 1024, (g, r) => {
    g.fillStyle = "#3d1418"; // Deep Victorian burgundy
    g.fillRect(0, 0, 1024, 1024);

    // Subtle fleur-de-lis / diamond damask pattern
    g.strokeStyle = "rgba(212, 175, 55, 0.25)"; // Dull gold
    g.lineWidth = 2;
    const sz = 64;
    for (let x = 0; x < 1024; x += sz) {
      for (let y = 0; y < 1024; y += sz) {
        g.beginPath();
        g.moveTo(x + sz / 2, y);
        g.lineTo(x + sz, y + sz / 2);
        g.lineTo(x + sz / 2, y + sz);
        g.lineTo(x, y + sz / 2);
        g.closePath();
        g.stroke();
        g.fillStyle = "rgba(212, 175, 55, 0.15)";
        g.beginPath();
        g.arc(x + sz / 2, y + sz / 2, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
  });

/** Cracked Thames Mud Flats with green scum puddles */
export const thamesMudHD = () =>
  ctex("thamesMudHD", 1024, 1024, (g, r) => {
    g.fillStyle = "#3a2c1e"; // Mud base
    g.fillRect(0, 0, 1024, 1024);

    // Mud tone variations
    const tones = ["#473826", "#322518", "#4e3d2a", "#3b3022"];
    for (let i = 0; i < 200; i++) {
      g.fillStyle = pick(r, tones);
      const px = r() * 1024, py = r() * 1024;
      g.beginPath();
      g.ellipse(px, py, 20 + r() * 40, 15 + r() * 30, r() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }

    // Cracks
    g.strokeStyle = "#1b140d";
    g.lineWidth = 2.5;
    for (let i = 0; i < 60; i++) {
      let cx = r() * 1024, cy = r() * 1024;
      g.beginPath();
      g.moveTo(cx, cy);
      for (let step = 0; step < 5; step++) {
        cx += (r() - 0.5) * 60;
        cy += (r() - 0.5) * 60;
        g.lineTo(cx, cy);
      }
      g.stroke();
    }

    // Sickly green scum patches
    for (let i = 0; i < 25; i++) {
      g.fillStyle = "rgba(95, 128, 48, 0.35)";
      g.beginPath();
      g.arc(r() * 1024, r() * 1024, 25 + r() * 40, 0, Math.PI * 2);
      g.fill();
    }
  });

/** London Victorian Cobblestone Street */
export const londonCobbleHD = () =>
  ctex("londonCobbleHD", 1024, 1024, (g, r) => {
    g.fillStyle = "#25272a";
    g.fillRect(0, 0, 1024, 1024);

    const stoneW = 48, stoneH = 32;
    const tones = ["#484a50", "#3c3e44", "#52555c", "#34363c", "#44464c"];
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

/** Victorian Sewer Tunnel Bricks */
export const sewerBrickHD = () =>
  ctex("sewerBrickHD", 1024, 1024, (g, r) => {
    g.fillStyle = "#2b1814"; // Mortar dark reddish-brown
    g.fillRect(0, 0, 1024, 1024);

    const bW = 64, bH = 28;
    const brickTones = ["#8a3e2d", "#9c4633", "#7e3728", "#aa4d38", "#6e3022"];
    let row = 0;
    for (let y = 0; y < 1024; y += bH) {
      const offset = (row % 2) * (bW / 2);
      for (let x = -bW; x < 1024 + bW; x += bW) {
        g.fillStyle = pick(r, brickTones);
        g.fillRect(x + offset + 2, y + 2, bW - 4, bH - 4);
      }
      row++;
    }

    // Moisture streaks / slimy green condensation
    for (let i = 0; i < 20; i++) {
      const sx = r() * 1024;
      g.fillStyle = "rgba(75, 110, 45, 0.35)";
      g.fillRect(sx, 0, 16 + r() * 24, 1024);
    }
  });
