import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

process.env.VIDEO = "06_sun";

const outDir = path.resolve("out/sun_stills");
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };

const kitCodeDir = path.resolve(".agents/skills/animated-shorts-kit/code");

console.log("Bundling for Sun stills...");
const serveUrl = await bundle({
  entryPoint: path.join(kitCodeDir, "src/index.ts"),
  publicDir: path.join(kitCodeDir, "public"),
  webpackOverride: (c) => ({
    ...c,
    resolve: {
      ...c.resolve,
      alias: {
        ...(c.resolve?.alias ?? {}),
        '@story': path.join(kitCodeDir, 'src/videos/06_sun'),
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
  { f: 35, name: "still_01_hook_beach.png" },
  { f: 165, name: "still_03_poof_gone.png" },
  { f: 300, name: "still_07_sunscreen_guy.png" },
  { f: 400, name: "still_08_sunlight_speed.png" },
  { f: 640, name: "still_12_empty_orbit.png" },
  { f: 815, name: "still_14_two_things.png" },
  { f: 845, name: "still_15_light_cuts.png" },
  { f: 970, name: "still_19_moon_black.png" },
  { f: 1035, name: "still_20_stars_left.png" },
  { f: 1100, name: "still_21_earth_shoots.png" },
  { f: 1220, name: "still_22_week_freezing.png" },
  { f: 1280, name: "still_23_ponds_freeze.png" },
  { f: 1350, name: "still_24_minus_73.png" },
  { f: 1480, name: "still_26_ice_blanket.png" },
  { f: 1620, name: "still_27_vent_bacteria.png" },
  { f: 1700, name: "still_29_eight_minutes_choice.png" },
];

for (const item of frames) {
  const output = path.join(outDir, item.name);
  console.log(`Rendering still frame ${item.f} -> ${item.name}...`);
  await renderStill({
    composition,
    serveUrl,
    frame: item.f,
    output,
    browserExecutable,
    chromiumOptions,
  });
}

console.log("All stills rendered successfully to:", outDir);
