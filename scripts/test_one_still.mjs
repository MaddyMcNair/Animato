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

console.log("Selecting composition PigWarShort...");
const composition = await selectComposition({
  serveUrl,
  id: "PigWarShort",
  browserExecutable,
  chromiumOptions,
});

const frame = process.argv[2] ? parseInt(process.argv[2], 10) : 0;
const outPath = path.resolve(`out/test_pigwar_f${frame}.jpg`);

console.log(`Rendering frame ${frame}...`);
await renderStill({
  composition,
  serveUrl,
  frame,
  output: outPath,
  imageFormat: "jpeg",
  jpegQuality: 90,
  scale: 0.5,
  browserExecutable,
  chromiumOptions,
  onBrowserLog: (l) => console.log(`[Browser ${l.type}]`, l.text.slice(0, 300)),
});

console.log("Rendered to:", outPath);
