import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

process.env.VIDEO = "06_sun";

const outDir = path.resolve("out");
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, "IfTheSunVanished_2K.mp4");

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion composition for 'If The Sun Vanished' (06_sun)...");
const kitCodeDir = path.resolve(".agents/skills/animated-shorts-kit/code");

const serveUrl = await bundle({
  entryPoint: path.join(kitCodeDir, "src/index.ts"),
  publicDir: path.join(kitCodeDir, "public"),
  webpackOverride: (c) => ({
    ...c,
    resolve: {
      ...c.resolve,
      alias: {
        ...(c.resolve?.alias ?? {}),
        '@story': path.join(kitCodeDir, 'src/videos/06_sun'),
      },
    },
  }),
});

console.log("Selecting composition 'Video'...");
const composition = await selectComposition({
  serveUrl,
  id: "Video",
  browserExecutable,
  chromiumOptions,
});

console.log(
  `Ready to render 'If The Sun Vanished': ${composition.width}x${composition.height} (scaled to 1440x2560 2K), ` +
  `${composition.durationInFrames} frames (${(composition.durationInFrames / 30).toFixed(1)}s) @ ${composition.fps} fps`
);

let lastReport = 0;
const startTime = Date.now();

await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  outputLocation,
  scale: 1.3333333333333333,
  concurrency: 1, // Rule 5: Strictly concurrency 1 for hardware safety
  crf: 16,        // Rule 4: CRF 16 for sharp cartoon linework and vibrant color
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  browserExecutable,
  chromiumOptions,
  onProgress: ({ renderedFrames, encodedFrames }) => {
    const now = Date.now();
    if (now - lastReport > 8000 || renderedFrames === composition.durationInFrames) {
      lastReport = now;
      const pct = ((renderedFrames / composition.durationInFrames) * 100).toFixed(1);
      const elapsed = ((now - startTime) / 1000).toFixed(0);
      const fps = (renderedFrames / (elapsed || 1)).toFixed(1);
      console.log(`[Render 2K] ${pct}% (${renderedFrames}/${composition.durationInFrames} frames) - ${fps} fps - elapsed ${elapsed}s`);
    }
  },
});

console.log(`[Render Complete] Master 2K Video exported to: ${outputLocation}`);
