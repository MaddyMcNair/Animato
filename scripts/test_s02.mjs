import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

const outDir = path.resolve("out/test_stills");
fs.mkdirSync(outDir, { recursive: true });

// Let's create a temporary index.ts entry that renders Bombers3D without PostProcessing
const testEntryPoint = path.resolve("src/index.ts");

const serveUrl = await bundle({
  entryPoint: testEntryPoint,
  publicDir: path.resolve("public"),
});

const composition = await selectComposition({
  serveUrl,
  id: "Bombers3DShort",
  browserExecutable,
  chromiumOptions,
});

// Render frame 220
const outPath = path.resolve(outDir, "test_S02_raw.jpg");
await renderStill({
  composition,
  serveUrl,
  frame: 220,
  output: outPath,
  imageFormat: "jpeg",
  jpegQuality: 92,
  scale: 0.5,
  browserExecutable,
  chromiumOptions,
});

console.log("Rendered raw S02 to:", outPath);
