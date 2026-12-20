export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_DURATION_FRAMES = 3300; // 110 seconds @ 30fps

export const SCENES = {
  hook: { start: 0, duration: 300 }, // 0–10s
  reveal: { start: 300, duration: 300 }, // 10–20s
  affordability: { start: 600, duration: 450 }, // 20–35s
  collective: { start: 1050, duration: 420 }, // 35–49s
  walksync: { start: 1470, duration: 510 }, // 49–66s
  buddy: { start: 1980, duration: 360 }, // 66–78s
  rider: { start: 2340, duration: 330 }, // 78–89s
  impact: { start: 2670, duration: 390 }, // 89–102s
  closing: { start: 3060, duration: 240 }, // 102–110s
} as const;

export const COLORS = {
  aubergine: "#231937",
  aubergineDark: "#191128",
  aubergineCard: "#2E2246",
  orange: "#FF5937",
  yellow: "#FFCD40",
  cream: "#FFF5DE",
  lavender: "#E9DDF8",
  green: "#BDEB87",
  darkText: "#20172E",
  white: "#FFFFFF",
} as const;
