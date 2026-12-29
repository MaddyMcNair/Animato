import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

process.env.VIDEO = "05_alexander";

const outDir = path.resolve("out/alexander_stills");
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

const kitCodeDir = path.resolve(".agents/skills/animated-shorts-kit/code");

console.log("Bundling for Alexander stills...");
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

const composition = await selectComposition({
  serveUrl,
  id: "Preview", // 540x960 fast preview for audit
  browserExecutable,
  chromiumOptions,
});

const frames = [
  { f: 25, name: "still_01_hook.png" },
  { f: 198, name: "still_03_wild_organic.png" },
  { f: 262, name: "still_04a_rider_thrown.png" },
  { f: 298, name: "still_04b_rider_crash.png" },
  { f: 410, name: "still_07_boy_speaks.png" },
  { f: 980, name: "still_14_turns_sun.png" },
  { f: 1060, name: "still_15_mount_cloak.png" },
  { f: 1120, name: "still_16_gallop_mounted.png" },
  { f: 1330, name: "still_19_shadow_tilt.png" },
  { f: 1520, name: "still_21_alexander.png" },
  { f: 1558, name: "still_22a_conquer_forest.png" },
  { f: 1580, name: "still_22b_conquer_city.png" },
  { f: 1630, name: "still_23_monument.png" },
];

for (const item of frames) {
  const output = path.join(outDir, item.name);
  console.log(`Rendering still frame ${item.f} -> ${item.name}...`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame: item.f,
    browserExecutable,
    chromiumOptions,
    concurrency: 1,
  });
  console.log(`Saved: ${output}`);
}

console.log("All stills rendered successfully!");
