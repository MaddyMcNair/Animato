import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out/pigwar_5s_stills");
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project for PigWar5sHook...");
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
  `Composition loaded: ${composition.width}x${composition.height}, ${composition.durationInFrames} frames @ ${composition.fps} fps`
);

// Render representative stills: frames 0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 149
const framesToRender = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 149];

console.log(`Rendering ${framesToRender.length} representative stills...`);

const onBrowserLog = (l) => {
  if (l.type === "error") {
    console.log(`[Browser Error] ${l.text.slice(0, 300)}`);
  }
};

const startTime = Date.now();
for (let i = 0; i < framesToRender.length; i++) {
  const f = framesToRender[i];
  const sec = (f / 30).toFixed(2);
  const outPath = path.join(
    outDir,
    `still_f${String(f).padStart(4, "0")}_sec${sec}.jpg`
  );
  const t0 = Date.now();

  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 92,
    scale: 1.0, // full resolution 1080x1920 stills
    browserExecutable,
    chromiumOptions,
    onBrowserLog,
  });

  const dt = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(`Rendered frame ${f} (${sec}s) in ${dt}s -> ${outPath}`);
}

const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
console.log(`All ${framesToRender.length} stills rendered successfully in ${totalTime}s!`);
