import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const ROOT = "c:/Users/bitd/OneDrive/Desktop/swiggy project/video-production";
const SUBMISSION_DIR = "c:/Users/bitd/OneDrive/Desktop/swiggy project/submission";
const PREVIEW_DIR =
  "C:/Users/bitd/.gemini/antigravity/brain/20768a1a-3eec-4f7d-b956-de3c5a4073fc/scratch/video-previews";
const FFMPEG = path.join(
  ROOT,
  "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
);
const FFPROBE = path.join(
  ROOT,
  "node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe"
);
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function main() {
  fs.mkdirSync(SUBMISSION_DIR, { recursive: true });
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });

  console.log("Bundling Remotion composition...");
  const bundleLocation = await bundle({
    entryPoint: path.join(ROOT, "src/index.ts"),
    webpackOverride: (config) => config,
  });

  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: "CampusDropDemo",
    browserExecutable: CHROME_PATH,
  });

  const outMp4 = path.join(SUBMISSION_DIR, "CampusDrop_Final_Demo.mp4");
  console.log("Rendering 1920x1080 30fps H.264/AAC MP4 (3300 frames / 110s)...");

  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: "h264",
    audioCodec: "aac",
    pixelFormat: "yuv420p",
    crf: 18,
    outputLocation: outMp4,
    browserExecutable: CHROME_PATH,
    concurrency: 4,
    onProgress: ({ progress }) => {
      const pct = Math.round(progress * 100);
      if (pct % 10 === 0) process.stdout.write(`RENDER_PROGRESS: ${pct}%\n`);
    },
  });

  // Export crisp 1920x1080 thumbnail from Product Reveal hero / WalkSync spotlight (frame 152)
  const outThumb = path.join(SUBMISSION_DIR, "CampusDrop_Thumbnail.png");
  await renderStill({
    composition,
    serveUrl: bundleLocation,
    output: outThumb,
    frame: 440,
    browserExecutable: CHROME_PATH,
  });

  // Probe final MP4 metadata
  const probeJson = execFileSync(
    FFPROBE,
    [
      "-v",
      "error",
      "-show_format",
      "-show_streams",
      "-print_format",
      "json",
      outMp4,
    ],
    { encoding: "utf8" }
  );

  // Extract 1 preview PNG from each of the 9 scenes for visual inspection
  const sceneTimes = [3.0, 16.0, 27.0, 41.0, 59.0, 72.0, 84.0, 96.0, 106.5];
  sceneTimes.forEach((sec, idx) => {
    const outFrame = path.join(PREVIEW_DIR, `scene-${idx + 1}.png`);
    execFileSync(FFMPEG, [
      "-y",
      "-ss",
      String(sec),
      "-i",
      outMp4,
      "-frames:v",
      "1",
      outFrame,
    ]);
  });

  console.log("VIDEO_RENDER_COMPLETE:", outMp4);
  console.log("THUMBNAIL_COMPLETE:", outThumb);
  console.log("PROBE_INFO:", probeJson);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
