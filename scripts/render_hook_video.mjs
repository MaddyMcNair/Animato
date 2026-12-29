import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out");
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, "PigWar_5s_Test.mp4");

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project for PigWar5sHook video render...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition PigWar5sHook...");
const composition = await selectComposition({
  serveUrl,
  id: "PigWar5sHook",
  browserExecutable,
  chromiumOptions,
});

console.log(
  `Rendering video: ${composition.width}x${composition.height}, ` +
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
  concurrency: 1, // Rule: Strictly concurrency 1 for hardware safety
  crf: 16,        // Rule: CRF 16 for high quality 2D/3D cartoon clarity
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  browserExecutable,
  chromiumOptions,
  timeoutInMilliseconds: 300000,
  onProgress: ({ renderedFrames, totalFrames, progress }) => {
    const now = Date.now();
    if (now - lastReport > 3000 || renderedFrames === totalFrames) {
      lastReport = now;
      const pct = (progress * 100).toFixed(1);
      const elapsed = ((now - startTime) / 1000).toFixed(1);
      const fps = (renderedFrames / Math.max(1, (now - startTime) / 1000)).toFixed(1);
      console.log(`[Video Render] ${pct}% | ${renderedFrames}/${totalFrames} frames | ${elapsed}s elapsed | ${fps} fps`);
    }
  },
  onBrowserLog: (l) => {
    if (l.type === "error") {
      console.log(`[Browser Error] ${l.text.slice(0, 300)}`);
    }
  },
});

const totalSeconds = ((Date.now() - startTime) / 1000).toFixed(1);
console.log(`[Video Render] COMPLETE! Saved to: ${outputLocation} in ${totalSeconds}s`);
