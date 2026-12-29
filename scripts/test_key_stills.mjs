import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

const composition = await selectComposition({
  serveUrl,
  id: "PigWarShort",
  browserExecutable,
  chromiumOptions,
});

const testFrames = [0, 180, 400, 760, 990, 1180, 1400, 1650, 1750, 1920];

for (const f of testFrames) {
  const outPath = path.resolve(`out/test_key_f${f}.jpg`);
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
  });
  console.log(`Frame ${f} rendered in ${((Date.now() - t0) / 1000).toFixed(2)}s -> ${outPath}`);
}
