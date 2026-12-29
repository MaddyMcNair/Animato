import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.resolve("out/pigwar_stills");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling Remotion project...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition PigWarShort...");
const composition = await selectComposition({
  serveUrl,
  id: "PigWarShort",
  browserExecutable,
  chromiumOptions,
});

console.log(`Composition loaded: ${composition.width}x${composition.height}, ${composition.durationInFrames} frames @ ${composition.fps} fps`);

// 1 still per second: frames 0, 30, 60, 90, ..., up to durationInFrames - 1
const framesToRender = [];
for (let f = 0; f < composition.durationInFrames; f += 30) {
  framesToRender.push(f);
}
// Also include the final frame
if (framesToRender[framesToRender.length - 1] !== composition.durationInFrames - 1) {
  framesToRender.push(composition.durationInFrames - 1);
}

console.log(`Rendering ${framesToRender.length} stills (1 still per second)...`);

const onBrowserLog = (l) => {
  if (l.type === "error") {
    console.log(`[Browser Error] ${l.text.slice(0, 300)}`);
  }
};

const startTime = Date.now();
for (let i = 0; i < framesToRender.length; i++) {
  const f = framesToRender[i];
  const sec = (f / 30).toFixed(1);
  const outPath = path.join(outDir, `still_f${String(f).padStart(4, "0")}_sec${sec}.jpg`);
  const t0 = Date.now();

  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 90,
    scale: 0.5,
    browserExecutable,
    chromiumOptions,
    timeoutInMilliseconds: 120000,
    onBrowserLog,
  });

  const dt = ((Date.now() - t0) / 1000).toFixed(2);
  if (i % 5 === 0 || i === framesToRender.length - 1) {
    console.log(`[${i + 1}/${framesToRender.length}] Rendered frame ${f} (${sec}s) in ${dt}s -> ${path.basename(outPath)}`);
  }
}

const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
console.log(`Successfully rendered all ${framesToRender.length} stills in ${totalTime}s into ${outDir}`);
