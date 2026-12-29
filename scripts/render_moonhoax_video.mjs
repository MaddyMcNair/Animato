import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out");
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, "moonhoax.mp4");

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project for MoonHoaxShort video render...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition MoonHoaxShort...");
const composition = await selectComposition({
  serveUrl,
  id: "MoonHoaxShort",
  browserExecutable,
  chromiumOptions,
});

console.log(
  `Rendering 2K Short: ${composition.width}x${composition.height} -> 1440x2560, ` +
  `${composition.durationInFrames} frames (${(composition.durationInFrames / 30).toFixed(1)}s) @ ${composition.fps} fps`
);

let lastReport = 0;
const startTime = Date.now();

await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  outputLocation,
  scale: 1.3333333333333333, // 1440x2560 2K
  concurrency: 1, // Rule: Strictly concurrency 1 for hardware protection
  crf: 16,        // Rule: CRF 16 for sharp cartoon clarity
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  browserExecutable,
  chromiumOptions,
  timeoutInMilliseconds: 600000,
  onProgress: ({ renderedFrames, totalFrames, progress }) => {
    const now = Date.now();
    if (now - lastReport > 4000 || renderedFrames === totalFrames) {
      lastReport = now;
      const elapsed = (now - startTime) / 1000;
      const fps = renderedFrames / Math.max(0.1, elapsed);
      const remaining = (totalFrames - renderedFrames) / Math.max(0.1, fps);
      console.log(
        `[Render Progress] ${(progress * 100).toFixed(1)}% | ` +
        `Frame ${renderedFrames}/${totalFrames} | ` +
        `${fps.toFixed(1)} fps | Elapsed: ${elapsed.toFixed(0)}s | ETA: ${remaining.toFixed(0)}s`
      );
    }
  },
});

const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(1);
console.log(`\n Render Complete! Output: ${outputLocation} (${totalElapsed}s)`);
