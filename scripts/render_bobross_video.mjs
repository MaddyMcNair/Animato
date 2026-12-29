import path from "node:path";
import fs from "node:fs";
import { execSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

process.env.VIDEO = "07_bobross";

const outDir = path.resolve("out");
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, "TheManWhoStoppedShouting_2K.mp4");
const uploadLocation = path.join(outDir, "TheManWhoStoppedShouting_Upload.mp4");

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("[Render 2K] Bundling Remotion composition for 'The Man Who Stopped Shouting' (07_bobross)...");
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
        '@story': path.join(kitCodeDir, 'src/videos/07_bobross'),
      },
    },
  }),
});

console.log("[Render 2K] Selecting composition 'Video'...");
const composition = await selectComposition({
  serveUrl,
  id: "Video",
  browserExecutable,
  chromiumOptions,
});

console.log(
  `[Render 2K] Ready to render 'The Man Who Stopped Shouting': ${composition.width}x${composition.height} (scaled 1.3333x -> 1440x2560 2K), ` +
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
  crf: 16,        // Rule 4: CRF 16 for clean cartoon linework and vibrant color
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

console.log(`[Render 2K] Master 2K Video exported to: ${outputLocation}`);

console.log(`[FastStart] Optimizing video for web streaming via ffmpeg...`);
try {
  execSync(`ffmpeg -y -i "${outputLocation}" -c copy -movflags +faststart "${uploadLocation}"`, { stdio: "inherit" });
  console.log(`[FastStart] Upload-ready video saved to: ${uploadLocation}`);
} catch (err) {
  console.error(`[FastStart Error] Could not run ffmpeg:`, err.message);
}
