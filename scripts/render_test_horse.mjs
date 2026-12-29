import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

process.env.VIDEO = "05_alexander";

const kitCodeDir = path.resolve(".agents/skills/animated-shorts-kit/code");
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
  id: "Preview",
  browserExecutable: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  chromiumOptions: { gl: "angle" },
});

await renderStill({
  composition,
  serveUrl,
  output: "C:/Users/madha/.gemini/antigravity/brain/cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40/test_horse_still.png",
  frame: 290,
  browserExecutable: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  chromiumOptions: { gl: "angle" },
  concurrency: 1,
});

console.log("Rendered test_horse_still.png!");
