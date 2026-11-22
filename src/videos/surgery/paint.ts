// Canvas2D Hand-painted HD Textures for Victorian Operating Amphitheater:
// Floorboards with seams, tiered mahogany balconies, brass gas lamps, grandfather clock,
// surgical instrument tray with scalpels and bone saw, leather operating table.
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

/** Victorian Oak / Mahogany Floorboards with Painted Seams and Nails */
export const amphitheaterFloorHD = () =>
  ctex("amphitheaterFloorHD", 1024, 1024, (g, r) => {
    // Rich Victorian dark wood base
    g.fillStyle = "#3a2517";
    g.fillRect(0, 0, 1024, 1024);

    const plankH = 64;
    const numPlanks = 1024 / plankH;
    const woodTones = ["#543622", "#4a2f1d", "#5d3c26", "#452b19", "#583823"];

    for (let i = 0; i < numPlanks; i++) {
      const y = i * plankH;
      // Plank body
      g.fillStyle = pick(r, woodTones);
      g.fillRect(0, y + 2, 1024, plankH - 4);

      // Fine wood grain lines
      g.strokeStyle = "rgba(35, 20, 12, 0.4)";
      g.lineWidth = 1.5;
      for (let k = 0; k < 6; k++) {
        const gy = y + 8 + r() * (plankH - 16);
        g.beginPath();
        g.moveTo(0, gy);
        g.bezierCurveTo(
          256,
          gy + (r() - 0.5) * 8,
          768,
          gy + (r() - 0.5) * 8,
          1024,
          gy
        );
        g.stroke();
      }

      // Occasional wood knot
      if (r() < 0.35) {
        const kx = 100 + r() * 824;
        const ky = y + plankH / 2;
        g.fillStyle = "rgba(28, 15, 8, 0.65)";
        g.beginPath();
        g.ellipse(kx, ky, 12, 6, r() * 0.4, 0, Math.PI * 2);
        g.fill();
      }

      // Dark seam groove between planks
      g.fillStyle = "#1e110a";
      g.fillRect(0, y, 1024, 3);

      // Subtle edge highlight
      g.fillStyle = "rgba(255, 255, 255, 0.08)";
      g.fillRect(0, y + 3, 1024, 1.5);

      // Iron nail heads at plank ends
      for (const nx of [32, 288, 544, 800, 992]) {
        g.fillStyle = "#150d08";
        g.beginPath();
        g.arc(nx, y + plankH / 2, 3.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "rgba(255, 255, 255, 0.15)";
        g.beginPath();
        g.arc(nx - 0.8, y + plankH / 2 - 0.8, 1.2, 0, Math.PI * 2);
        g.fill();
      }
    }
  });

/** Victorian Curved Mahogany Balcony Panelling */
export const balconyWoodHD = () =>
  ctex("balconyWoodHD", 512, 512, (g) => {
    // Rich polished mahogany tone
    g.fillStyle = "#462315";
    g.fillRect(0, 0, 512, 512);

    // Carved wainscoting panel insets
    for (let col = 0; col < 2; col++) {
      const cx = col * 256 + 18;
      const cw = 220;
      // Outer moulded border
      g.fillStyle = "#2e160d";
      g.fillRect(cx, 24, cw, 464);
      // Recessed field
      g.fillStyle = "#4f2818";
      g.fillRect(cx + 8, 32, cw - 16, 448);
      // Top/left bevel highlight
      g.fillStyle = "rgba(255, 220, 180, 0.18)";
      g.fillRect(cx + 8, 32, cw - 16, 4);
      g.fillRect(cx + 8, 32, 4, 448);
      // Bottom/right shadow
      g.fillStyle = "rgba(0, 0, 0, 0.35)";
      g.fillRect(cx + 8, 476, cw - 16, 4);
      g.fillRect(cx + cw - 12, 32, 4, 448);
    }

    // Top railing moulding
    g.fillStyle = "#5c301c";
    g.fillRect(0, 0, 512, 16);
    g.fillStyle = "rgba(255, 255, 255, 0.22)";
    g.fillRect(0, 0, 512, 3);
  });

/** Grandfather Clock Antique Face and Mahogany Body */
export const grandfatherClockHD = () =>
  ctex("grandfatherClockHD", 512, 1024, (g) => {
    // Mahogany wood case
    g.fillStyle = "#3e2014";
    g.fillRect(0, 0, 512, 1024);

    // Fluted side pillars
    g.fillStyle = "#2d160d";
    g.fillRect(16, 120, 36, 880);
    g.fillRect(460, 120, 36, 880);

    // Glass pendulum door recess
    g.fillStyle = "#160b06";
    g.fillRect(72, 380, 368, 560);
    g.strokeStyle = "#5a311e";
    g.lineWidth = 10;
    g.strokeRect(72, 380, 368, 560);

    // Brass pendulum rod & bob
    g.strokeStyle = "#d4af37";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(256, 400);
    g.lineTo(256, 720);
    g.stroke();
    // Pendulum bob (gold disc)
    g.fillStyle = "#e5c158";
    g.beginPath();
    g.arc(256, 740, 56, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#947620";
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = "rgba(255, 255, 255, 0.35)";
    g.beginPath();
    g.arc(244, 728, 24, 0, Math.PI * 2);
    g.fill();

    // Clock Face Dial (Circular cream enamel face)
    const dialX = 256;
    const dialY = 220;
    const dialR = 140;

    // Outer brass bezel
    g.fillStyle = "#c99e32";
    g.beginPath();
    g.arc(dialX, dialY, dialR + 12, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#805e16";
    g.lineWidth = 5;
    g.stroke();

    // Cream enamel dial
    g.fillStyle = "#f7f1dd";
    g.beginPath();
    g.arc(dialX, dialY, dialR, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 4;
    g.stroke();

    // Minute chapter ring
    g.beginPath();
    g.arc(dialX, dialY, dialR - 16, 0, Math.PI * 2);
    g.stroke();

    // Roman Numerals I to XII
    const numerals = [
      "XII",
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
      "XI",
    ];
    g.fillStyle = "#1e1418";
    g.font = "bold 26px 'Times New Roman', serif";
    g.textAlign = "center";
    g.textBaseline = "middle";

    for (let i = 0; i < 12; i++) {
      const angle = (i * 30 - 90) * (Math.PI / 180);
      const nx = dialX + Math.cos(angle) * (dialR - 36);
      const ny = dialY + Math.sin(angle) * (dialR - 36);
      g.fillText(numerals[i], nx, ny);
    }

    // Antique ornate clock hands (pointed spade hands)
    g.strokeStyle = "#1a1215";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(dialX, dialY);
    g.lineTo(dialX + 50, dialY - 50); // Minute hand
    g.stroke();

    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(dialX, dialY);
    g.lineTo(dialX - 35, dialY + 15); // Hour hand
    g.stroke();

    // Center brass arbor cap
    g.fillStyle = "#d4af37";
    g.beginPath();
    g.arc(dialX, dialY, 10, 0, Math.PI * 2);
    g.fill();
  });

/** Operating Table: Padded Leather Cushion & Straps */
export const leatherTableHD = () =>
  ctex("leatherTableHD", 512, 512, (g) => {
    // Dark aged Victorian oxblood/brown surgical leather
    g.fillStyle = "#381e18";
    g.fillRect(0, 0, 512, 512);

    // Diamond tufting seams
    g.strokeStyle = "rgba(22, 10, 8, 0.7)";
    g.lineWidth = 2.5;
    for (let i = -512; i < 1024; i += 64) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 512, 512);
      g.stroke();

      g.beginPath();
      g.moveTo(i, 512);
      g.lineTo(i + 512, 0);
      g.stroke();
    }

    // Heavy leather restraint belts across table
    for (const by of [120, 260, 400]) {
      g.fillStyle = "#27120c";
      g.fillRect(0, by, 512, 38);
      // Brass buckle
      g.fillStyle = "#d4af37";
      g.fillRect(230, by - 4, 52, 46);
      g.fillStyle = "#1e0e09";
      g.fillRect(242, by + 4, 28, 30);
      g.fillStyle = "#d4af37";
      g.fillRect(252, by - 2, 8, 42); // Buckle tongue
    }

    // Outer border with brass upholstery studs
    g.fillStyle = "#2a1510";
    g.strokeRect(4, 4, 504, 504);
    for (let x = 16; x < 512; x += 32) {
      for (const y of [10, 502]) {
        g.fillStyle = "#c89d38";
        g.beginPath();
        g.arc(x, y, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
  });

/** Stainless & Brass Surgical Instrument Tray */
export const surgicalTrayHD = () =>
  ctex("surgicalTrayHD", 512, 512, (g) => {
    // Polished stainless medical tray rim
    g.fillStyle = "#b4bcc4";
    g.fillRect(0, 0, 512, 512);
    // Tray interior
    g.fillStyle = "#c8d0d8";
    g.fillRect(16, 16, 480, 480);

    // White sterile surgical linen cloth in tray
    g.fillStyle = "#eef2f5";
    g.fillRect(36, 36, 440, 440);
    g.strokeStyle = "rgba(0,0,0,0.1)";
    g.lineWidth = 1;
    g.strokeRect(36, 36, 440, 440);

    // Scalpels and Amputation Bone Saw drawn directly onto tray!
    // Bone saw:
    g.fillStyle = "#8b4513"; // Wood handle
    g.fillRect(60, 100, 110, 32);
    g.fillStyle = "#4a2a10";
    g.fillRect(60, 100, 110, 4);
    // Steel spine & serrated blade
    g.fillStyle = "#9faab5";
    g.fillRect(170, 92, 260, 16);
    g.fillStyle = "#c5d0dc";
    g.fillRect(170, 108, 250, 24);
    // Saw teeth
    g.fillStyle = "#808c98";
    for (let tx = 175; tx < 415; tx += 8) {
      g.beginPath();
      g.moveTo(tx, 132);
      g.lineTo(tx + 4, 140);
      g.lineTo(tx + 8, 132);
      g.fill();
    }

    // Liston's curved Amputation Knife (long gleaming blade):
    g.fillStyle = "#22110c"; // Handle
    g.fillRect(70, 240, 120, 24);
    // Blade curve
    g.fillStyle = "#d0dce8";
    g.beginPath();
    g.moveTo(190, 242);
    g.lineTo(410, 248);
    g.bezierCurveTo(430, 255, 435, 265, 420, 268);
    g.lineTo(190, 262);
    g.closePath();
    g.fill();
    // Gleaming specular line
    g.strokeStyle = "#ffffff";
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(210, 246);
    g.lineTo(400, 252);
    g.stroke();

    // Surgical Forceps & clamps
    g.fillStyle = "#7a848e";
    g.fillRect(80, 350, 180, 12);
    g.fillRect(80, 375, 180, 12);
    g.beginPath();
    g.arc(260, 368, 14, 0, Math.PI * 2);
    g.fill();
  });

/** Victorian Brass Gas Lamp Lantern Globe */
export const brassGasLampHD = () =>
  ctex("brassGasLampHD", 256, 512, (g) => {
    // Ornate brass bracket & cap
    g.fillStyle = "#b88e36";
    g.fillRect(96, 20, 64, 40);
    g.fillRect(116, 60, 24, 60);

    // Glowing gas flame in glass lantern
    g.fillStyle = "#1e1914";
    g.fillRect(48, 120, 160, 240);

    // Warm luminous gaslight bloom
    const radG = g.createRadialGradient(128, 230, 10, 128, 230, 90);
    radG.addColorStop(0, "#ffffff");
    radG.addColorStop(0.3, "#ffdf7a");
    radG.addColorStop(0.7, "#ff9922");
    radG.addColorStop(1, "rgba(255, 120, 20, 0)");
    g.fillStyle = radG;
    g.fillRect(48, 120, 160, 240);

    // Glass pane frames
    g.strokeStyle = "#a47a28";
    g.lineWidth = 6;
    g.strokeRect(48, 120, 160, 240);
    g.beginPath();
    g.moveTo(128, 120);
    g.lineTo(128, 360);
    g.stroke();

    // Bottom brass finial
    g.fillStyle = "#c99a38";
    g.beginPath();
    g.moveTo(60, 360);
    g.lineTo(196, 360);
    g.lineTo(128, 440);
    g.closePath();
    g.fill();
  });

/** Victorian Anatomy Chart Framed on Amphitheater Wall */
export const anatomyChartHD = () =>
  ctex("anatomyChartHD", 512, 512, (g) => {
    // Dark mahogany picture frame
    g.fillStyle = "#3c1e10";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#5d321c";
    g.fillRect(16, 16, 480, 480);

    // Aged yellowed parchment paper
    g.fillStyle = "#ebe0c6";
    g.fillRect(36, 36, 440, 440);

    // Victorian Medical Typography Title
    g.fillStyle = "#22161b";
    g.font = "bold 22px 'Times New Roman', serif";
    g.textAlign = "center";
    g.fillText("SYSTEMA SKELETI HUMANI", 256, 75);
    g.font = "14px 'Times New Roman', serif";
    g.fillText("University College Hospital • London 1847", 256, 98);

    // Engraving of human skeleton / femur diagram
    g.strokeStyle = "#38252c";
    g.lineWidth = 2.5;
    // Spine
    g.beginPath();
    g.moveTo(256, 120);
    g.lineTo(256, 300);
    g.stroke();
    // Ribs
    for (let y = 140; y <= 240; y += 18) {
      g.beginPath();
      g.arc(256, y, 42, Math.PI * 0.1, Math.PI * 0.9);
      g.stroke();
      g.beginPath();
      g.arc(256, y, 42, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    }
    // Femur & Leg bones highlighted (Liston's target!)
    g.lineWidth = 4;
    g.strokeStyle = "#8b1e22"; // Red ink highlight on the femur
    g.beginPath();
    g.moveTo(230, 320);
    g.lineTo(215, 430);
    g.stroke();
    g.beginPath();
    g.moveTo(282, 320);
    g.lineTo(297, 430);
    g.stroke();
  });

/** Amphitheater Upper Plaster Wall */
export const amphitheaterWallHD = () =>
  ctex("amphitheaterWallHD", 512, 512, (g, r) => {
    // Warm Victorian cream plaster
    g.fillStyle = "#cfc4b0";
    g.fillRect(0, 0, 512, 512);

    // Subtle plaster texture variation
    for (let i = 0; i < 40; i++) {
      g.fillStyle = pick(r, [
        "rgba(255, 255, 255, 0.08)",
        "rgba(80, 60, 40, 0.05)",
      ]);
      g.beginPath();
      g.arc(r() * 512, r() * 512, 20 + r() * 60, 0, Math.PI * 2);
      g.fill();
    }

    // Lower wooden wainscoting chair rail moulding
    g.fillStyle = "#3e2014";
    g.fillRect(0, 480, 512, 32);
    g.fillStyle = "rgba(255, 255, 255, 0.15)";
    g.fillRect(0, 480, 512, 4);
  });
