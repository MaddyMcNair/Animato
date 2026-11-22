// Canvas2D Hand-painted HD Textures for Project X-Ray: The Bat Bomb 🦇💥
// All textures rendered dynamically at high resolution with warm highlights,
// rich purple-indigo shadow depth, and tactile hand-painted details.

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

/** S1, S5: Giant Executive Mahogany Desk Surface with Leather Inlay */
export const ovalOfficeDeskHD = () =>
  ctex("ovalOfficeDeskHD", 1024, 1024, (g, r) => {
    // Deep warm mahogany wood
    g.fillStyle = "#3c1816";
    g.fillRect(0, 0, 1024, 1024);

    // Flowing wood grain
    for (let i = 0; i < 40; i++) {
      const y = i * 26 + r() * 10;
      g.strokeStyle = "rgba(42, 14, 12, 0.4)";
      g.lineWidth = 2 + r() * 3;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(256, y + (r() - 0.5) * 20, 768, y + (r() - 0.5) * 20, 1024, y);
      g.stroke();
    }

    // Green leather desktop inlay blotter
    g.fillStyle = "#1e2c22";
    g.fillRect(128, 128, 768, 768);

    // Gold tooling border around leather blotter
    g.strokeStyle = "#c89f46";
    g.lineWidth = 4;
    g.strokeRect(144, 144, 736, 736);
    g.strokeStyle = "rgba(200, 159, 70, 0.5)";
    g.lineWidth = 1.5;
    g.strokeRect(154, 154, 716, 716);

    // Subtle corner cornerpieces
    for (const [cx, cy] of [
      [144, 144],
      [880, 144],
      [144, 880],
      [880, 880],
    ]) {
      g.fillStyle = "#c89f46";
      g.beginPath();
      g.arc(cx, cy, 10, 0, Math.PI * 2);
      g.fill();
    }
  });

/** S1: Oval Office Parquet Wood Flooring */
export const ovalOfficeFloorHD = () =>
  ctex("ovalOfficeFloorHD", 1024, 1024, (g) => {
    g.fillStyle = "#2c1a16";
    g.fillRect(0, 0, 1024, 1024);

    const tileSize = 128;
    for (let y = 0; y < 1024; y += tileSize) {
      for (let x = 0; x < 1024; x += tileSize) {
        const alt = ((x / tileSize) + (y / tileSize)) % 2 === 0;
        g.fillStyle = alt ? "#42281e" : "#382017";
        g.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

        g.strokeStyle = "rgba(20, 10, 8, 0.5)";
        g.lineWidth = 2;
        g.strokeRect(x, y, tileSize, tileSize);
      }
    }
  });

/** S1: 48-Star American Flag Texture */
export const americanFlagHD = () =>
  ctex("americanFlagHD", 512, 512, (g) => {
    const stripeH = 512 / 13;
    for (let i = 0; i < 13; i++) {
      g.fillStyle = i % 2 === 0 ? "#b22234" : "#f4f0ea";
      g.fillRect(0, i * stripeH, 512, stripeH);
    }
    // Blue canton
    const cantonW = 512 * 0.45;
    const cantonH = stripeH * 7;
    g.fillStyle = "#1c2b4c";
    g.fillRect(0, 0, cantonW, cantonH);

    // White stars grid
    g.fillStyle = "#ffffff";
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 8; c++) {
        const sx = 20 + c * 25;
        const sy = 20 + r * 38;
        g.beginPath();
        g.arc(sx, sy, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
  });

/** S2: Carlsbad Caverns Sandstone Red-Purple Cliffs */
export const sandstoneCliffHD = () =>
  ctex("sandstoneCliffHD", 1024, 1024, (g, r) => {
    // Red-purple desert sandstone gradient base
    g.fillStyle = "#5c2a38";
    g.fillRect(0, 0, 1024, 1024);

    const strata = ["#8a3a46", "#732c42", "#9c484a", "#61223e", "#ab5854", "#4e1b34"];
    for (let y = 0; y < 1024; y += 32) {
      g.fillStyle = pick(r, strata);
      g.fillRect(0, y, 1024, 32);

      // Jagged geological strata lines
      g.strokeStyle = "rgba(40, 14, 28, 0.5)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 128) {
        g.lineTo(x, y + (r() - 0.5) * 16);
      }
      g.stroke();

      // Golden desert sun rim on top edges
      g.strokeStyle = "rgba(255, 170, 120, 0.25)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, y + 2);
      for (let x = 0; x <= 1024; x += 128) {
        g.lineTo(x, y + 2 + (r() - 0.5) * 8);
      }
      g.stroke();
    }
  });

/** S2, S6, S10-S12: Arid New Mexico Desert Ground */
export const desertGroundHD = () =>
  ctex("desertGroundHD", 1024, 1024, (g, r) => {
    // Warm ochre ground with purple undertones
    g.fillStyle = "#6e3f3b";
    g.fillRect(0, 0, 1024, 1024);

    const pebbles = ["#8c554e", "#562c32", "#a66858", "#431e28"];
    for (let i = 0; i < 200; i++) {
      const px = r() * 1024, py = r() * 1024, sz = 4 + r() * 14;
      g.fillStyle = pick(r, pebbles);
      g.beginPath();
      g.ellipse(px, py, sz, sz * 0.6, r() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    // Fine desert wind ripples
    g.strokeStyle = "rgba(50, 20, 30, 0.25)";
    g.lineWidth = 2;
    for (let y = 0; y < 1024; y += 48) {
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(340, y + 16, 680, y - 16, 1024, y);
      g.stroke();
    }
  });

/** S3: Cozy Attic Wooden Rafters & Floorboards */
export const atticWoodHD = () =>
  ctex("atticWoodHD", 1024, 1024, (g, r) => {
    g.fillStyle = "#2a1c22";
    g.fillRect(0, 0, 1024, 1024);

    const plankH = 64;
    const planks = ["#442a32", "#3a222a", "#50323c", "#321a22"];
    for (let y = 0; y < 1024; y += plankH) {
      g.fillStyle = pick(r, planks);
      g.fillRect(0, y + 2, 1024, plankH - 4);

      // Deep dark seams
      g.fillStyle = "#180c12";
      g.fillRect(0, y, 1024, 3);

      // Wood grain
      g.strokeStyle = "rgba(20, 10, 16, 0.4)";
      g.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) {
        const gy = y + 10 + r() * (plankH - 20);
        g.beginPath();
        g.moveTo(0, gy);
        g.lineTo(1024, gy + (r() - 0.5) * 6);
        g.stroke();
      }
    }
  });

/** S4: Wooden Writing Desk Surface with Candle Wax Drips */
export const letterDeskHD = () =>
  ctex("letterDeskHD", 512, 512, (g, r) => {
    g.fillStyle = "#3e2420";
    g.fillRect(0, 0, 512, 512);

    // Warm wood grain
    g.strokeStyle = "rgba(30, 12, 10, 0.4)";
    g.lineWidth = 2;
    for (let y = 0; y < 512; y += 18) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y + (r() - 0.5) * 4);
      g.stroke();
    }

    // Candle wax drip puddle on one corner
    g.fillStyle = "rgba(245, 235, 205, 0.85)";
    g.beginPath();
    g.ellipse(400, 140, 45, 30, 0.2, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(380, 160, 18, 0, Math.PI * 2);
    g.fill();
  });

/** S6: Vintage 1940s Truck Slatted Wood Bed & Metal Cab */
export const vintageTruckHD = () =>
  ctex("vintageTruckHD", 512, 512, (g) => {
    // 1940s Military olive drab / desert tan cab metal
    g.fillStyle = "#4a4536";
    g.fillRect(0, 0, 512, 256);

    // Weathered metal rivets
    for (let x = 16; x < 512; x += 32) {
      g.fillStyle = "#2a261c";
      g.beginPath();
      g.arc(x, 16, 3, 0, Math.PI * 2);
      g.fill();
    }

    // Lower half: wooden truck bed slats
    g.fillStyle = "#38231c";
    g.fillRect(0, 256, 512, 256);
    for (let y = 256; y < 512; y += 32) {
      g.fillStyle = "#523429";
      g.fillRect(0, y + 2, 512, 28);
      g.fillStyle = "#1e100c";
      g.fillRect(0, y, 512, 3);
    }
  });

/** S7: 1940s Retro Rounded Refrigerator Cream Enamel & Frosty Ice Trays */
export const retroFridgeHD = () =>
  ctex("retroFridgeHD", 1024, 1024, (g) => {
    // Vintage curved refrigerator cream body
    g.fillStyle = "#f2ede2";
    g.fillRect(0, 0, 1024, 1024);

    // Chrome door outline
    g.strokeStyle = "#a0a8b4";
    g.lineWidth = 12;
    g.strokeRect(40, 40, 944, 944);

    // Vintage chrome handle with latch
    g.fillStyle = "#7c8492";
    g.fillRect(80, 480, 40, 160);
    g.fillStyle = "#cdd4de";
    g.fillRect(86, 486, 28, 148);

    // Freezer compartment section (frosty blue ice interior)
    g.fillStyle = "#d4e6f4";
    g.fillRect(160, 160, 704, 300);
    g.strokeStyle = "#86a8c4";
    g.lineWidth = 6;
    g.strokeRect(160, 160, 704, 300);

    // Frost patterns inside freezer
    g.strokeStyle = "rgba(255, 255, 255, 0.7)";
    g.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const fx = 180 + (i % 6) * 110;
      const fy = 190 + Math.floor(i / 6) * 120;
      g.beginPath();
      g.moveTo(fx, fy - 15);
      g.lineTo(fx, fy + 15);
      g.moveTo(fx - 15, fy);
      g.lineTo(fx + 15, fy);
      g.stroke();
    }
  });

/** S7, S8: Frosty Ice Cube Style Metal Tray with Bat Sleeping Slots */
export const frostyTrayHD = () =>
  ctex("frostyTrayHD", 512, 512, (g) => {
    // Aluminum tray base
    g.fillStyle = "#9cb0c0";
    g.fillRect(0, 0, 512, 512);

    // 2x6 grid of ice cube compartments
    const cw = 512 / 2 - 16;
    const ch = 512 / 6 - 12;
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 6; r++) {
        const x = 12 + c * (cw + 12);
        const y = 8 + r * (ch + 8);
        g.fillStyle = "#bdd2e2";
        g.fillRect(x, y, cw, ch);
        g.strokeStyle = "#5a7082";
        g.lineWidth = 4;
        g.strokeRect(x, y, cw, ch);

        // Frost glaze
        g.fillStyle = "rgba(255, 255, 255, 0.4)";
        g.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      }
    }
  });

/** S8, S9: Bomb Casing with Parachute Rigging & Stencil Markings */
export const bombCasingHD = () =>
  ctex("bombCasingHD", 1024, 512, (g) => {
    // Military Olive Drab casing
    g.fillStyle = "#4a4c38";
    g.fillRect(0, 0, 1024, 512);

    // Yellow warning band
    g.fillStyle = "#e2b836";
    g.fillRect(180, 0, 60, 512);

    // Metal rivet lines
    g.fillStyle = "#2a2c1e";
    for (let y = 16; y < 512; y += 32) {
      g.beginPath();
      g.arc(160, y, 4, 0, Math.PI * 2);
      g.arc(260, y, 4, 0, Math.PI * 2);
      g.arc(700, y, 4, 0, Math.PI * 2);
      g.fill();
    }

    // Bold Stencil Markings
    g.fillStyle = "#f4f0db";
    g.font = "bold 44px sans-serif";
    g.fillText("USAAF BOMB CASING", 320, 180);
    g.font = "bold 56px sans-serif";
    g.fillStyle = "#f4e04d";
    g.fillText("PROJECT X-RAY", 320, 260);
    g.font = "bold 32px sans-serif";
    g.fillStyle = "#f4f0db";
    g.fillText("DISPENSER MODEL B-17 / LIVE PAYLOAD", 320, 330);
  });

/** S8, S9: White Silk Parachute Fabric */
export const parachuteSilkHD = () =>
  ctex("parachuteSilkHD", 512, 512, (g) => {
    g.fillStyle = "#f6f4f0";
    g.fillRect(0, 0, 512, 512);

    // Radial canopy seam cords
    g.strokeStyle = "#c8c4bc";
    g.lineWidth = 3;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      g.beginPath();
      g.moveTo(256, 256);
      g.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256);
      g.stroke();
    }
  });

/** S10-S12: New Mexico Army Base Quonset Hangar Corrugated Steel Metal */
export const hangarCorrugatedHD = () =>
  ctex("hangarCorrugatedHD", 1024, 1024, (g) => {
    g.fillStyle = "#5c626c";
    g.fillRect(0, 0, 1024, 1024);

    const stripeW = 32;
    for (let x = 0; x < 1024; x += stripeW) {
      g.fillStyle = x % (stripeW * 2) === 0 ? "#747c8a" : "#4a4f58";
      g.fillRect(x, 0, stripeW, 1024);
      g.strokeStyle = "rgba(25, 28, 34, 0.4)";
      g.lineWidth = 2;
      g.strokeRect(x, 0, stripeW, 1024);
    }
  });

/** S10-S12: Cylindrical Fuel Storage Tank with Hazard Stripes & Text */
export const fuelTankHD = () =>
  ctex("fuelTankHD", 1024, 512, (g) => {
    // Industrial off-white cylindrical metal
    g.fillStyle = "#c2c8d2";
    g.fillRect(0, 0, 1024, 512);

    // Diagonal yellow and black hazard stripe band
    const bandY = 320;
    const bandH = 80;
    g.fillStyle = "#e2b836";
    g.fillRect(0, bandY, 1024, bandH);

    g.fillStyle = "#222226";
    for (let x = -80; x < 1024; x += 60) {
      g.beginPath();
      g.moveTo(x, bandY + bandH);
      g.lineTo(x + 40, bandY + bandH);
      g.lineTo(x + 80, bandY);
      g.lineTo(x + 40, bandY);
      g.closePath();
      g.fill();
    }

    // Bold Aviation Gas warning stencil
    g.fillStyle = "#8a1c22";
    g.font = "bold 64px sans-serif";
    g.fillText("AVGAS 100 - HIGH OCTANE", 120, 180);
    g.fillStyle = "#1e222a";
    g.font = "bold 44px sans-serif";
    g.fillText("DANGER: FLAMMABLE LIQUID", 120, 260);
  });

/** S10-S12: General's Staff Car Glossy Black Paint & Chrome Trim */
export const staffCarHD = () =>
  ctex("staffCarHD", 512, 512, (g) => {
    // Glossy military black sedan body
    g.fillStyle = "#18181c";
    g.fillRect(0, 0, 512, 512);

    // Chrome body trim stripe
    g.fillStyle = "#c8d0da";
    g.fillRect(0, 240, 512, 16);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 244, 512, 4);

    // General's 3-star insignia badge on door
    g.fillStyle = "#f4f0db";
    for (let i = 0; i < 3; i++) {
      const sx = 180 + i * 50;
      const sy = 160;
      g.beginPath();
      g.arc(sx, sy, 12, 0, Math.PI * 2);
      g.fill();
    }
  });

/** S10-S12: Heavy Concrete Bunker Blast Wall & Door */
export const bunkerConcreteHD = () =>
  ctex("bunkerConcreteHD", 512, 512, (g, r) => {
    g.fillStyle = "#646268";
    g.fillRect(0, 0, 512, 512);

    // Formwork seams and aggregate texture
    g.strokeStyle = "rgba(40, 38, 44, 0.4)";
    g.lineWidth = 3;
    g.strokeRect(0, 0, 512, 256);
    g.strokeRect(0, 256, 512, 256);

    for (let i = 0; i < 60; i++) {
      g.fillStyle = "rgba(20, 18, 24, 0.25)";
      g.beginPath();
      g.arc(r() * 512, r() * 512, 2 + r() * 4, 0, Math.PI * 2);
      g.fill();
    }
  });
