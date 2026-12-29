import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

const outDir = path.resolve("out/audit_stills");
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

const composition = await selectComposition({
  serveUrl,
  id: "Bombers3DShort",
  browserExecutable,
  chromiumOptions,
});

const framesToTest = [
  { shot: "S01", frame: 60 },
  { shot: "S02", frame: 220 },
  { shot: "S03", frame: 450 },
  { shot: "S04", frame: 680 },
  { shot: "S05", frame: 820 },
  { shot: "S06", frame: 990 },
  { shot: "S08", frame: 1340 },
  { shot: "S10", frame: 1580 },
  { shot: "S11", frame: 1780 },
  { shot: "S12", frame: 2030 },
  { shot: "S13", frame: 2150 },
  { shot: "S14", frame: 2280 },
];

for (const { shot, frame } of framesToTest) {
  const outPath = path.resolve(outDir, `audit_${shot}_f${frame}.jpg`);
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 92,
    scale: 0.5,
    browserExecutable,
    chromiumOptions,
  });
  console.log(`Rendered ${shot} (f${frame}) -> ${outPath}`);
}
console.log("Audit stills done!");
