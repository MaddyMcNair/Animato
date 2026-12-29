import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out");
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, "bombers_3d_final.mp4");

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project for Bombers3DShort video render...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition Bombers3DShort...");
const composition = await selectComposition({
  serveUrl,
  id: "Bombers3DShort",
  browserExecutable,
  chromiumOptions,
});

console.log(
  `Rendering Bombers 3D Short: ${composition.width}x${composition.height}, ` +
  `${composition.durationInFrames} frames (${(composition.durationInFrames / 30).toFixed(1)}s) @ ${composition.fps} fps`
);

let lastReport = 0;
const startTime = Date.now();

await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  outputLocation,
  scale: 1.0, // Crisp native 1080x1920 vertical
  concurrency: 1, // Universal Rule: Strictly concurrency 1 for hardware safety
  crf: 16,        // Universal Rule: CRF 16 for cartoon ink line fidelity
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  browserExecutable,
  chromiumOptions,
  timeoutInMilliseconds: 900000,
  onProgress: ({ renderedFrames, totalFrames, progress }) => {
    const now = Date.now();
    if (now - lastReport > 5000 || renderedFrames === totalFrames) {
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

console.log(`Render complete! Final video saved to: ${outputLocation}`);
