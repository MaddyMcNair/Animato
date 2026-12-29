import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out/stills_bombers_2d");
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project for BomberShort2D stills...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition BomberShort2D...");
const composition = await selectComposition({
  serveUrl,
  id: "BomberShort2D",
  browserExecutable,
  chromiumOptions,
});

console.log(`Composition loaded: ${composition.width}x${composition.height}, ${composition.durationInFrames} frames`);

// Sample frames from key scenes:
// S01: 50, S02: 200, S03: 350, S04: 520, S05: 640, S07: 900, S08: 1040, S11: 1380, S12: 1560, S13: 1660, S14: 1770
const frames = [50, 200, 350, 520, 640, 900, 1040, 1380, 1560, 1660, 1770];

for (const f of frames) {
  const t0 = Date.now();
  const outPath = path.join(outDir, `still_f${f}.jpg`);
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 90,
    scale: 0.75, // 810x1440 preview
    browserExecutable,
    chromiumOptions,
    timeoutInMilliseconds: 60000,
    onBrowserLog: (l) => {
      if (l.type === "error") console.log(`[Browser Error] ${l.text}`);
    },
  });
  console.log(`Rendered frame ${f} in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outPath}`);
}

console.log("All sample stills rendered successfully!");
