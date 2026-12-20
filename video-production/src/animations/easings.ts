import { interpolate, spring } from "remotion";
import { VIDEO_FPS } from "../utils/theme";

export function useSnappySpring(frame: number, delayFrames = 0) {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps: VIDEO_FPS,
    config: { damping: 16, stiffness: 140, mass: 0.7 },
  });
}

export function useSlowSpring(frame: number, delayFrames = 0) {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps: VIDEO_FPS,
    config: { damping: 22, stiffness: 90, mass: 0.9 },
  });
}

export function countUp(
  frame: number,
  startFrame: number,
  endFrame: number,
  target: number,
  from = 0
) {
  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - p, 3);
  return Math.round(from + (target - from) * eased);
}
