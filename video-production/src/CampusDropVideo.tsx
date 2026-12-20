import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { SCENES } from "./utils/theme";
import { FontStyles, SubtitleOverlay } from "./components/MotionPrimitives";
import { HookScene } from "./scenes/Hook";
import { ProductRevealScene } from "./scenes/ProductReveal";
import { AffordabilityScene } from "./scenes/Affordability";
import { CollectiveDeliveryScene } from "./scenes/CollectiveDelivery";
import { WalkSyncScene } from "./scenes/WalkSync";
import { BuddyPickupScene } from "./scenes/BuddyPickup";
import { RiderExperienceScene } from "./scenes/RiderExperience";
import { BusinessImpactScene } from "./scenes/BusinessImpact";
import { ClosingScene } from "./scenes/Closing";

export const CampusDropVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontStyles />
      <Audio src={staticFile("audio/master-mix.wav")} />

      <Sequence from={SCENES.hook.start} durationInFrames={SCENES.hook.duration}>
        <HookScene />
      </Sequence>

      <Sequence from={SCENES.reveal.start} durationInFrames={SCENES.reveal.duration}>
        <ProductRevealScene />
      </Sequence>

      <Sequence
        from={SCENES.affordability.start}
        durationInFrames={SCENES.affordability.duration}
      >
        <AffordabilityScene />
      </Sequence>

      <Sequence
        from={SCENES.collective.start}
        durationInFrames={SCENES.collective.duration}
      >
        <CollectiveDeliveryScene />
      </Sequence>

      <Sequence
        from={SCENES.walksync.start}
        durationInFrames={SCENES.walksync.duration}
      >
        <WalkSyncScene />
      </Sequence>

      <Sequence from={SCENES.buddy.start} durationInFrames={SCENES.buddy.duration}>
        <BuddyPickupScene />
      </Sequence>

      <Sequence from={SCENES.rider.start} durationInFrames={SCENES.rider.duration}>
        <RiderExperienceScene />
      </Sequence>

      <Sequence
        from={SCENES.impact.start}
        durationInFrames={SCENES.impact.duration}
      >
        <BusinessImpactScene />
      </Sequence>

      <Sequence
        from={SCENES.closing.start}
        durationInFrames={SCENES.closing.duration}
      >
        <ClosingScene />
      </Sequence>

      <SubtitleOverlay />
    </AbsoluteFill>
  );
};
