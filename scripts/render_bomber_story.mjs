import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out");
const stillsDir = path.resolve("out/stills_bomber_story");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(stillsDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project for BomberStoryShort (Entire Story)...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition BomberStoryShort...");
const composition = await selectComposition({
  serveUrl,
  id: "BomberStoryShort",
  browserExecutable,
  chromiumOptions,
});

console.log(`Loaded composition: ${composition.width}x${composition.height}, ${composition.durationInFrames} frames (${(composition.durationInFrames / 30).toFixed(1)}s) @ ${composition.fps} fps`);

// 1. Render Sample Key Stills Across Entire Story
// S01: 80, S02: 240, S03: 480, S04: 680, S05: 830, S06: 1000, S07: 1180, S10: 1580, S11: 1800, S12: 2030, S13: 2140, S14: 2280
const sampleFrames = [80, 240, 480, 680, 830, 1000, 1180, 1580, 1800, 2030, 2140, 2280];

console.log("\n--- RENDERING REPRESENTATIVE STILLS ---");
for (const f of sampleFrames) {
  const t0 = Date.now();
  const outPath = path.join(stillsDir, `story_f${f}.jpg`);
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 92,
    scale: 1.0,
    browserExecutable,
    chromiumOptions,
    timeoutInMilliseconds: 60000,
    onBrowserLog: (l) => {
      if (l.type === "error") console.log(`[Browser Error] ${l.text}`);
    },
  });
  console.log(`Rendered frame ${f} in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outPath}`);
}

// 2. Render Full Complete Story Video (2,359 frames, 78.63s)
console.log("\n--- RENDERING FULL COMPLETE STORY VIDEO (2,359 FRAMES) ---");
const videoOutput = path.join(outDir, "bombers_complete_story.mp4");
const tStart = Date.now();
let lastReport = 0;

await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  outputLocation: videoOutput,
  scale: 1.0,
  concurrency: 1,
  crf: 16,
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  browserExecutable,
  chromiumOptions,
  timeoutInMilliseconds: 600000,
  onProgress: ({ renderedFrames, totalFrames, progress }) => {
    const now = Date.now();
    if (now - lastReport > 4000 || renderedFrames === totalFrames) {
      lastReport = now;
      const pct = (progress * 100).toFixed(1);
      const elapsed = ((now - tStart) / 1000).toFixed(1);
      const fps = (renderedFrames / Math.max(1, (now - tStart) / 1000)).toFixed(1);
      console.log(`[Complete Story Render] ${pct}% | ${renderedFrames}/${totalFrames} frames | ${elapsed}s elapsed | ${fps} fps`);
    }
  },
  onBrowserLog: (l) => {
    if (l.type === "error") console.log(`[Browser Error] ${l.text.slice(0, 300)}`);
  },
});

console.log(`\nSuccessfully rendered BomberStoryShort in ${((Date.now() - tStart) / 1000).toFixed(1)}s -> ${videoOutput}`);
