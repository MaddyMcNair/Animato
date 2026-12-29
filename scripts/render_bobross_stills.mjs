import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

process.env.VIDEO = "07_bobross";

const outDir = path.resolve("out/bobross_stills");
const brainDir = "C:/Users/madha/.gemini/antigravity/brain/cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40";

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(brainDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

const kitCodeDir = path.resolve(".agents/skills/animated-shorts-kit/code");

console.log("[stills] Bundling for 07_bobross stills...");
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

const composition = await selectComposition({
  serveUrl,
  id: "Preview", // 540x960 fast preview for quality audit
  browserExecutable,
  chromiumOptions,
});

const frames = [
  { f: 20, name: "bobross_still_01_empty_chair.png" },
  { f: 240, name: "bobross_still_04_drill_inspection.png" },
  { f: 300, name: "bobross_still_05_hated_it.png" },
  { f: 380, name: "bobross_still_06_daytona_beach.png" },
  { f: 440, name: "bobross_still_06_carpenter_workshop.png" },
  { f: 520, name: "bobross_still_07_airforce_base.png" },
  { f: 620, name: "bobross_still_08_master_sergeant.png" },
  { f: 850, name: "bobross_still_11_two_decades.png" },
  { f: 1000, name: "bobross_still_14_alaska_snow.png" },
  { f: 1200, name: "bobross_still_15_william_alexander.png" },
  { f: 1650, name: "bobross_still_18_mountain_canvas.png" },
  { f: 1710, name: "bobross_still_19_gift_shop.png" },
  { f: 2050, name: "bobross_still_22_retirement.png" },
  { f: 2130, name: "bobross_still_23_teaching_studio.png" },
  { f: 2250, name: "bobross_still_25_happy_accidents.png" },
  { f: 2450, name: "bobross_still_26_perm_haircut.png" },
  { f: 2580, name: "bobross_still_27_public_tv.png" },
  { f: 2700, name: "bobross_still_28_joy_of_painting.png" },
  { f: 2980, name: "bobross_still_30_calm_voice.png" },
  { f: 3150, name: "bobross_still_31_reveal_circle.png" },
  { f: 3240, name: "bobross_still_32_bob_ross_reveal.png" },
  { f: 3300, name: "bobross_still_33_memorial.png" },
  { f: 3450, name: "bobross_still_34_happy_clouds.png" },
];

for (const item of frames) {
  const output = path.join(outDir, item.name);
  const brainOutput = path.join(brainDir, item.name);
  console.log(`[stills] Rendering still frame ${item.f} -> ${item.name}...`);
  await renderStill({
    composition,
    serveUrl,
    frame: item.f,
    output,
    browserExecutable,
    chromiumOptions,
  });
  fs.copyFileSync(output, brainOutput);
}

console.log("[stills] All 20 contact stills rendered successfully!");
