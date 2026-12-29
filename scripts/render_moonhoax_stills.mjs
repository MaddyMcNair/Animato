import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

const outDir = path.resolve("out/moonhoax_stills");
fs.mkdirSync(outDir, { recursive: true });

console.log("Bundling MoonHoaxShort...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition...");
const composition = await selectComposition({
  serveUrl,
  id: "MoonHoaxShort",
  browserExecutable,
  chromiumOptions,
});

// 1 key frame per shot (S1 to S10)
const keyFrames = [
  { shot: "S1", frame: 50 },
  { shot: "S2", frame: 160 },
  { shot: "S3", frame: 310 },
  { shot: "S4", frame: 490 },
  { shot: "S5", frame: 680 },
  { shot: "S6", frame: 850 },
  { shot: "S7", frame: 980 },
  { shot: "S8", frame: 1130 },
  { shot: "S9", frame: 1300 },
  { shot: "S10", frame: 1450 },
];

console.log(`Rendering ${keyFrames.length} key stills...`);

for (const { shot, frame } of keyFrames) {
  const outPath = path.resolve(outDir, `still_${shot}_f${frame}.jpg`);
  const t0 = Date.now();
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 92,
    scale: 0.5, // 540x960 fast preview
    browserExecutable,
    chromiumOptions,
  });
  console.log(`Rendered ${shot} (f${frame}) in ${((Date.now() - t0) / 1000).toFixed(2)}s -> ${outPath}`);
}

console.log("All key stills successfully rendered!");
