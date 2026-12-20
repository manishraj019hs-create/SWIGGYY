import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { BrowserFrame, KineticHeadline, PillBadge } from "../components/MotionPrimitives";
import { useSlowSpring, useSnappySpring } from "../animations/easings";

export const WalkSyncScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useSlowSpring(frame, 0);
  const delayed = frame >= 245;
  const delayPop = useSnappySpring(frame, 245);

  // Smooth zoom-in spotlight on calculation transition
  const spotlightScale = interpolate(frame, [240, 290, 480], [1, 1.045, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cream,
        padding: "50px 72px",
        display: "grid",
        gridTemplateColumns: "0.78fr 1.22fr",
        gap: 40,
        alignItems: "center",
      }}
    >
      {/* Left Signature WalkSync Formula & Live Time Shift */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18, opacity: enter }}>
        <PillBadge
          text="SIGNATURE INNOVATION  •  WALKSYNC"
          bg={COLORS.orange}
          fg={COLORS.white}
        />

        <KineticHeadline
          fontSize={74}
          delay={6}
          lines={[
            { text: "LESS WAITING.", color: COLORS.aubergine },
            { text: "BETTER TIMING.", color: COLORS.orange },
          ]}
        />

        {/* Animated Calculation Card */}
        <div
          style={{
            backgroundColor: COLORS.aubergine,
            borderRadius: 28,
            padding: "24px 26px",
            color: COLORS.white,
            boxShadow: "0 28px 70px rgba(35,25,55,0.22)",
            transform: `scale(${spotlightScale})`,
            border: delayed ? `3px solid ${COLORS.orange}` : "3px solid transparent",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {[
              ["DISTANCE", "650 m"],
              ["WALK TIME", "9 min"],
              ["BUFFER", "2 min"],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  backgroundColor: COLORS.aubergineCard,
                  borderRadius: 14,
                  padding: "10px 12px",
                }}
              >
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 700, color: COLORS.lavender }}>
                  {k}
                </div>
                <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 24, fontWeight: 800, color: COLORS.yellow }}>
                  {v}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: "1px solid rgba(255,255,255,0.12)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: COLORS.lavender }}>
                {delayed ? "Rider ETA (+5m simulated delay)" : "Target Main Gate ETA"}
              </div>
              <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 34, fontWeight: 800, color: delayed ? COLORS.orange : COLORS.white }}>
                {delayed ? "9:05 PM" : "9:00 PM"}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: COLORS.green, fontWeight: 700 }}>
                DEPARTURE REMINDER
              </div>
              <div
                style={{
                  fontFamily: "'Manrope', sans-serif",
                  fontSize: 48,
                  fontWeight: 800,
                  color: delayed ? COLORS.yellow : COLORS.green,
                  transform: delayed ? `scale(${0.92 + delayPop * 0.14})` : undefined,
                }}
              >
                {delayed ? "8:54 PM" : "8:49 PM"}
              </div>
            </div>
          </div>

          {delayed && (
            <div
              style={{
                marginTop: 14,
                backgroundColor: COLORS.orange,
                color: COLORS.white,
                borderRadius: 12,
                padding: "8px 14px",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 15,
                fontWeight: 800,
                textAlign: "center",
                opacity: delayPop,
              }}
            >
              +5m Rider Delay Triggered → Departure Shifted Automatically (8:49 → 8:54 PM)
            </div>
          )}
        </div>
      </div>

      {/* Right Recorded /walksync UI Footage */}
      <div style={{ transform: `scale(${spotlightScale * (0.96 + enter * 0.04)})`, opacity: enter }}>
        <BrowserFrame label="/walksync — Live Campus Route & +5m Delay Simulation" width={1010} height={600}>
          <OffthreadVideo
            src={staticFile("recordings/04-walksync.mp4")}
            playbackRate={0.26}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
};
