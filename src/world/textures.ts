import * as THREE from "three";

/**
 * Deterministic pseudo-random number generator to ensure identical procedural
 * textures across renders without frame-to-frame jitter.
 */
export const createRng = (seed = 42) => {
  let s = (Math.abs(seed) * 9301 + 49297) % 2147483646 || 1;
  return () => {
    s = (Math.abs(s) * 16807) % 2147483647;
    return Math.abs((s - 1) / 2147483646);
  };
};

const pick = <T>(r: () => number, items: T[]): T => {
  return items[Math.floor(r() * items.length) % items.length];
};

// Texture cache to prevent recreating canvases on each render
const textureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Creates or retrieves a cached CanvasTexture drawn via CanvasRenderingContext2D.
 */
export const createProceduralTexture = (
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, rng: () => number) => void
): THREE.CanvasTexture => {
  const cached = textureCache.get(key);
  if (cached) {
    return cached;
  }

  if (typeof document === "undefined") {
    // Fallback for SSR or non-browser environments: return dummy texture
    const dummy = new THREE.CanvasTexture(
      {} as HTMLCanvasElement
    );
    dummy.wrapS = THREE.RepeatWrapping;
    dummy.wrapT = THREE.RepeatWrapping;
    return dummy;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error(`Failed to get 2D context for procedural texture '${key}'`);
  }

  const rng = createRng(
    key.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 1337)
  );
  draw(ctx, rng);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  textureCache.set(key, texture);
  return texture;
};

/**
 * Clones a CanvasTexture with independent UV repetition coordinates.
 */
export const cloneTextureWithRepeat = (
  texture: THREE.CanvasTexture,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture => {
  const cloned = texture.clone();
  cloned.repeat.set(repeatX, repeatY);
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.needsUpdate = true;
  return cloned;
};

// =============================================================================
// 1. Wood Plank Texture Generator
// =============================================================================

export type WoodTone = "honey" | "mahogany" | "dark" | "pine" | "plum";

export interface WoodTextureOptions {
  width?: number;
  height?: number;
  tone?: WoodTone;
  plankCount?: number;
  repeatX?: number;
  repeatY?: number;
  seed?: number;
}

const WOOD_PALETTES: Record<
  WoodTone,
  {
    base: string[];
    grain: string;
    seam: string;
    bevelHighlight: string;
    peg: string;
  }
> = {
  honey: {
    base: ["#c88647", "#bc793e", "#d59654", "#af6c32", "#c48243", "#a8642a"],
    grain: "rgba(105, 52, 22, 0.32)",
    seam: "#3a1e0f",
    bevelHighlight: "rgba(255, 235, 205, 0.24)",
    peg: "#261309",
  },
  mahogany: {
    base: ["#7a2e22", "#6e251a", "#86372a", "#5f1e14", "#8f3e30", "#692217"],
    grain: "rgba(45, 12, 8, 0.38)",
    seam: "#280a05",
    bevelHighlight: "rgba(255, 210, 200, 0.20)",
    peg: "#190503",
  },
  dark: {
    base: ["#4a362c", "#3d2a20", "#543e33", "#35241b", "#453227", "#322219"],
    grain: "rgba(25, 16, 12, 0.40)",
    seam: "#1b0f0a",
    bevelHighlight: "rgba(255, 240, 230, 0.16)",
    peg: "#100805",
  },
  pine: {
    base: ["#deb887", "#d2a673", "#e5c596", "#c79862", "#e8cb9f", "#baa070"],
    grain: "rgba(130, 85, 45, 0.28)",
    seam: "#4e331b",
    bevelHighlight: "rgba(255, 252, 240, 0.28)",
    peg: "#382210",
  },
  plum: {
    base: ["#543a56", "#4e3450", "#5a3e5c", "#48304a", "#563c58", "#442c46"],
    grain: "rgba(35, 18, 38, 0.35)",
    seam: "#241726",
    bevelHighlight: "rgba(255, 230, 250, 0.22)",
    peg: "#201222",
  },
};

/**
 * Creates rich wood grain planks with plank seams, grain variation, and warm
 * honey-oak / mahogany tones. Returns a Three.js CanvasTexture with RepeatWrapping.
 */
export const getWoodTexture = (
  options: WoodTextureOptions = {}
): THREE.CanvasTexture => {
  const {
    width = 512,
    height = 512,
    tone = "honey",
    plankCount = 8,
    repeatX = 1,
    repeatY = 1,
    seed = 101,
  } = options;

  const key = `wood_${tone}_${width}x${height}_p${plankCount}_s${seed}`;
  const baseTexture = createProceduralTexture(key, width, height, (g, r) => {
    const pal = WOOD_PALETTES[tone];
    const plankH = height / plankCount;

    // Background fill
    g.fillStyle = pal.base[0];
    g.fillRect(0, 0, width, height);

    for (let i = 0; i < plankCount; i++) {
      const y0 = i * plankH;

      // 1. Plank base color with subtle gradient for cylindrical curvature
      const plankBaseColor = pick(r, pal.base);
      g.fillStyle = plankBaseColor;
      g.fillRect(0, y0, width, plankH);

      const grad = g.createLinearGradient(0, y0, 0, y0 + plankH);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.08)");
      grad.addColorStop(0.5, "rgba(255, 255, 255, 0)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0.12)");
      g.fillStyle = grad;
      g.fillRect(0, y0, width, plankH);

      // 2. Continuous wavy wood grain lines
      g.strokeStyle = pal.grain;
      g.lineCap = "round";
      const grainCount = 5 + Math.floor(r() * 4);
      for (let k = 0; k < grainCount; k++) {
        const gy = y0 + 4 + r() * (plankH - 8);
        const waveAmp = (r() - 0.5) * 8;
        g.lineWidth = 1.0 + r() * 1.5;
        g.beginPath();
        g.moveTo(0, gy);
        g.bezierCurveTo(
          width * 0.33,
          gy + waveAmp,
          width * 0.66,
          gy - waveAmp,
          width,
          gy + (r() - 0.5) * 4
        );
        g.stroke();
      }

      // 3. Occasional wood knot or growth ring
      if (r() > 0.45) {
        const knotX = width * (0.2 + r() * 0.6);
        const knotY = y0 + plankH * (0.3 + r() * 0.4);
        const radiusX = 12 + r() * 16;
        const radiusY = 4 + r() * 6;

        for (let ring = 3; ring >= 1; ring--) {
          g.lineWidth = 1.2;
          g.strokeStyle = pal.grain;
          g.beginPath();
          g.ellipse(
            knotX,
            knotY,
            radiusX * (ring / 3),
            radiusY * (ring / 3),
            (r() - 0.5) * 0.2,
            0,
            Math.PI * 2
          );
          g.stroke();
        }
      }

      // 4. Plank seam groove (dark line) + bevel highlight lip (light line)
      g.fillStyle = pal.seam;
      g.fillRect(0, y0 + plankH - 2.5, width, 2.5);

      g.fillStyle = pal.bevelHighlight;
      g.fillRect(0, y0 + 1, width, 1.5);

      // 5. Staggered vertical plank butt joint
      const buttX = ((i * 173 + 87) % (width - 60)) + 30;
      g.fillStyle = pal.seam;
      g.fillRect(buttX, y0, 2.5, plankH);
      g.fillStyle = pal.bevelHighlight;
      g.fillRect(buttX + 2.5, y0, 1.5, plankH);

      // 6. Fastening pegs / nail heads near seams
      g.fillStyle = pal.peg;
      for (const px of [24, width - 24, buttX - 12, buttX + 16]) {
        if (px > 0 && px < width) {
          g.beginPath();
          g.arc(px, y0 + plankH * 0.5, 2.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  });

  if (repeatX === 1 && repeatY === 1) {
    return baseTexture;
  }
  return cloneTextureWithRepeat(baseTexture, repeatX, repeatY);
};

// =============================================================================
// 2. Tile Texture Generator
// =============================================================================

export type TileStyle = "terracotta" | "checkerboard" | "ceramic" | "herringbone" | "slate";

export interface TileTextureOptions {
  width?: number;
  height?: number;
  style?: TileStyle;
  gridSize?: number;
  repeatX?: number;
  repeatY?: number;
  seed?: number;
}

const TERRACOTTA_TONES = [
  "#c45c3d",
  "#b55133",
  "#d06948",
  "#a84529",
  "#bb5738",
  "#ca6343",
];

const SLATE_TONES = [
  "#826885",
  "#8a6f8e",
  "#7e6482",
  "#866c89",
  "#78607c",
];

const CHECKER_LIGHT = ["#eee4d0", "#e6dac4", "#f2ebd9"];
const CHECKER_DARK = ["#b85438", "#a7482d", "#c56144", "#3b3338"];

/**
 * Creates checkerboard, terracotta, or ceramic floor tiles with grout lines.
 * Returns a Three.js CanvasTexture with RepeatWrapping.
 */
export const getTileTexture = (
  options: TileTextureOptions = {}
): THREE.CanvasTexture => {
  const {
    width = 512,
    height = 512,
    style = "terracotta",
    gridSize = 8,
    repeatX = 1,
    repeatY = 1,
    seed = 202,
  } = options;

  const key = `tile_${style}_${width}x${height}_g${gridSize}_s${seed}`;
  const baseTexture = createProceduralTexture(key, width, height, (g, r) => {
    // 1. Dark warm recessed mortar / grout base
    g.fillStyle = style === "slate" ? "#7c6a7e" : "#382f2c";
    g.fillRect(0, 0, width, height);

    const tileW = width / gridSize;
    const tileH = height / gridSize;
    const grout = 3.5;

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const x = col * tileW + grout * 0.5;
        const y = row * tileH + grout * 0.5;
        const w = tileW - grout;
        const h = tileH - grout;

        // Choose tile color based on style
        let tileColor: string;
        if (style === "checkerboard") {
          const isLight = (row + col) % 2 === 0;
          tileColor = isLight ? pick(r, CHECKER_LIGHT) : pick(r, CHECKER_DARK);
        } else if (style === "ceramic") {
          const ceramicTones = ["#dedcd5", "#e5e3dd", "#d6d4cd", "#cac8bf"];
          tileColor = pick(r, ceramicTones);
        } else if (style === "slate") {
          tileColor = pick(r, SLATE_TONES);
        } else {
          // Terracotta (default)
          tileColor = pick(r, TERRACOTTA_TONES);
        }

        // Fill individual tile
        g.fillStyle = tileColor;
        g.fillRect(x, y, w, h);

        // Soft radial wash for earthenware depth
        const cx = x + w * 0.5;
        const cy = y + h * 0.5;
        const radGrad = g.createRadialGradient(cx, cy, 2, cx, cy, w * 0.65);
        radGrad.addColorStop(0, "rgba(255, 255, 255, 0.14)");
        radGrad.addColorStop(0.7, "rgba(0, 0, 0, 0)");
        radGrad.addColorStop(1, "rgba(0, 0, 0, 0.20)");
        g.fillStyle = radGrad;
        g.fillRect(x, y, w, h);

        // Micro-speckles / earthen clay stipple
        for (let s = 0; s < 18; s++) {
          const sx = x + r() * w;
          const sy = y + r() * h;
          g.fillStyle =
            r() > 0.5 ? "rgba(255, 255, 255, 0.14)" : "rgba(30, 15, 10, 0.12)";
          g.fillRect(sx, sy, 1.5, 1.5);
        }

        // Edge beveling: light on top/left, subtle shadow on bottom/right
        g.fillStyle = "rgba(255, 240, 225, 0.25)";
        g.fillRect(x, y, w, 2); // Top highlight
        g.fillRect(x, y, 2, h); // Left highlight

        if (style !== "slate") {
          g.fillStyle = "rgba(20, 10, 8, 0.28)";
          g.fillRect(x, y + h - 2, w, 2); // Bottom shadow
          g.fillRect(x + w - 2, y, 2, h); // Right shadow
        }
      }
    }
  });

  if (repeatX === 1 && repeatY === 1) {
    return baseTexture;
  }
  return cloneTextureWithRepeat(baseTexture, repeatX, repeatY);
};

// =============================================================================
// 3. Wall Texture Generator
// =============================================================================

export interface WallTextureOptions {
  width?: number;
  height?: number;
  baseColor?: string;
  repeatX?: number;
  repeatY?: number;
  seed?: number;
}

/**
 * Creates painted plaster / stucco wall texture with subtle warmth and micro-texture.
 * Returns a Three.js CanvasTexture with RepeatWrapping.
 */
export const getWallTexture = (
  options: WallTextureOptions = {}
): THREE.CanvasTexture => {
  const {
    width = 512,
    height = 512,
    baseColor = "#deb8be", // rich storybook rose plaster tone
    repeatX = 1,
    repeatY = 1,
    seed = 303,
  } = options;

  const key = `wall_${baseColor.replace("#", "")}_${width}x${height}_s${seed}`;
  const baseTexture = createProceduralTexture(key, width, height, (g, r) => {
    // 1. Base plaster coat
    g.fillStyle = baseColor;
    g.fillRect(0, 0, width, height);

    // 2. Soft artisan trowel sweeps / subtle wash mottling
    for (let i = 0; i < 70; i++) {
      const x = r() * width;
      const y = r() * height;
      const rx = Math.max(1, 25 + r() * 55);
      const ry = Math.max(1, 14 + r() * 28);
      const rot = (r() - 0.5) * 0.6;

      g.save();
      g.translate(x, y);
      g.rotate(rot);

      g.fillStyle =
        r() > 0.5 ? "rgba(255, 250, 240, 0.22)" : "rgba(215, 195, 175, 0.15)";
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // 3. Micro-texture: fine lime stucco stippling
    for (let k = 0; k < 3500; k++) {
      const sx = r() * width;
      const sy = r() * height;
      g.fillStyle =
        r() > 0.5 ? "rgba(255, 255, 255, 0.18)" : "rgba(140, 120, 105, 0.10)";
      g.fillRect(sx, sy, 1.2, 1.2);
    }

    // 4. Subtle vertical ambient grounding gradient (slight warm shadow near bottom)
    const vertGrad = g.createLinearGradient(0, 0, 0, height);
    vertGrad.addColorStop(0, "rgba(255, 250, 240, 0.05)");
    vertGrad.addColorStop(0.7, "rgba(0, 0, 0, 0)");
    vertGrad.addColorStop(1, "rgba(90, 70, 60, 0.12)");
    g.fillStyle = vertGrad;
    g.fillRect(0, 0, width, height);
  });

  if (repeatX === 1 && repeatY === 1) {
    return baseTexture;
  }
  return cloneTextureWithRepeat(baseTexture, repeatX, repeatY);
};

/**
 * Clears the procedural texture cache.
 */
export const clearProceduralTextureCache = (): void => {
  textureCache.clear();
};
