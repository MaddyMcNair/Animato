import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

process.env.VIDEO = "05_alexander";

const outDir = path.resolve("out");
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, "TheHorseNobodyCouldRide_2K.mp4");

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion composition for The Horse Nobody Could Ride (05_alexander)...");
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
        '@story': path.join(kitCodeDir, 'src/videos/05_alexander'),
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
  `Ready to render 'The Horse Nobody Could Ride': ${composition.width}x${composition.height} (scaled to 1440x2560 2K), ` +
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
  concurrency: 1, // Rule: Strictly concurrency 1 for hardware safety
  crf: 16,        // Rule: CRF 16 for sharp cartoon linework and vibrant color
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
      const elapsed = ((now - startTime) / 1000).toFixed(1);
      const fps = (renderedFrames / Math.max(1, (now - startTime) / 1000)).toFixed(2);
      console.log(`[Alexander Render] ${pct}% | ${renderedFrames}/${totalFrames} frames | ${elapsed}s elapsed | ${fps} fps`);
    }
  },
  onBrowserLog: (l) => {
    if (l.type === "error") {
      console.log(`[Browser Error] ${l.text.slice(0, 300)}`);
    }
  },
});

console.log(`\nRender completed successfully in ${((Date.now() - startTime) / 1000).toFixed(1)}s!`);
console.log(`Output: ${outputLocation}`);
