import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

const outDir = path.resolve("out/bombers_3d_stills");
fs.mkdirSync(outDir, { recursive: true });

console.log("Bundling Bombers3DShort...");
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

const keyFrames = [
  { shot: "S01", frame: 60, desc: "Hook_Hangar" },
  { shot: "S02", frame: 220, desc: "Airfield_Landing" },
  { shot: "S03", frame: 450, desc: "WarRoom_Commander" },
  { shot: "S04", frame: 680, desc: "Workshop_Overload" },
  { shot: "S05", frame: 820, desc: "Welding_Sparks" },
  { shot: "S06", frame: 990, desc: "Takeoff_Laughing" },
  { shot: "S07", frame: 1180, desc: "Ocean_Disaster" },
  { shot: "S08", frame: 1340, desc: "Bunker_LapelGrab" },
  { shot: "S09", frame: 1480, desc: "Chalk_Macro" },
  { shot: "S10", frame: 1580, desc: "Hospital_Ward" },
  { shot: "S11", frame: 1780, desc: "Heart_Analogy" },
  { shot: "S12", frame: 2030, desc: "Chalkboard_Analysis" },
  { shot: "S13", frame: 2150, desc: "Seabed_Sunken" },
  { shot: "S14", frame: 2280, desc: "Finale_Home" },
];

console.log(`Rendering ${keyFrames.length} key stills for Bombers 3D...`);

for (const { shot, frame, desc } of keyFrames) {
  const outPath = path.resolve(outDir, `${shot}_${desc}_f${frame}.jpg`);
  const t0 = Date.now();
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 92,
    scale: 0.5, // 540x960 fast preview for inspection
    browserExecutable,
    chromiumOptions,
  });
  console.log(`Rendered ${shot} (f${frame}) in ${((Date.now() - t0) / 1000).toFixed(2)}s -> ${outPath}`);
}

console.log("All 3D key stills rendered successfully!");
