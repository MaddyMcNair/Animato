import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out");
const stillsDir = path.resolve("out/stills_bombers_multiscene");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(stillsDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project for BombersDeluxeShort (Multi-Scene)...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition BombersDeluxeShort...");
const composition = await selectComposition({
  serveUrl,
  id: "BombersDeluxeShort",
  browserExecutable,
  chromiumOptions,
});

console.log(`Loaded composition: ${composition.width}x${composition.height}, ${composition.durationInFrames} frames (${(composition.durationInFrames / 30).toFixed(1)}s) @ ${composition.fps} fps`);

// 1. Render Sample Key Stills
// Scene 1 (0-167):
// f60: Open palm explanation in hangar
// f110: Pointing at clean B-17 engine
// f160: Transition whip-pan
// Scene 2 (167-355):
// f210: Shredded B-17 touching down on runway tarmac with searchlights
// f280: Two generals in cartoon panic on tarmac
// Scene 3 (355-610):
// f400: Commander leaning over blueprint damage table
// f490: Furious screaming "ARE YOU BLIND?!" with swagger stick slam
const stillFrames = [60, 110, 160, 210, 280, 400, 490];

console.log("\n--- RENDERING MULTI-SCENE STILLS ---");
for (const f of stillFrames) {
  const t0 = Date.now();
  const outPath = path.join(stillsDir, `still_f${f}.jpg`);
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

// 2. Render Full Video (610 frames, 20.33s)
console.log("\n--- RENDERING FULL MULTI-SCENE VIDEO (610 FRAMES) ---");
const videoOutput = path.join(outDir, "bombers_deluxe_multiscene.mp4");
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
  timeoutInMilliseconds: 360000,
  onProgress: ({ renderedFrames, totalFrames, progress }) => {
    const now = Date.now();
    if (now - lastReport > 3000 || renderedFrames === totalFrames) {
      lastReport = now;
      const pct = (progress * 100).toFixed(1);
      const elapsed = ((now - tStart) / 1000).toFixed(1);
      const fps = (renderedFrames / Math.max(1, (now - tStart) / 1000)).toFixed(1);
      console.log(`[Multi-Scene Render] ${pct}% | ${renderedFrames}/${totalFrames} frames | ${elapsed}s elapsed | ${fps} fps`);
    }
  },
  onBrowserLog: (l) => {
    if (l.type === "error") console.log(`[Browser Error] ${l.text.slice(0, 300)}`);
  },
});

console.log(`\nSuccessfully rendered BombersDeluxeShort in ${((Date.now() - tStart) / 1000).toFixed(1)}s -> ${videoOutput}`);
