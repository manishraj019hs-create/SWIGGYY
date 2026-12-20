import React from "react";
import { Composition } from "remotion";
import { CampusDropVideo } from "./CampusDropVideo";
import {
  VIDEO_DURATION_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./utils/theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CampusDropDemo"
      component={CampusDropVideo}
      durationInFrames={VIDEO_DURATION_FRAMES}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
