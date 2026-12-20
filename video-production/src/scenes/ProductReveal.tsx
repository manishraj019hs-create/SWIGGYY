import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { BrowserFrame, CampusLogoMark, KineticHeadline } from "../components/MotionPrimitives";
import { useSlowSpring, useSnappySpring } from "../animations/easings";

export const ProductRevealScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Phase A (0..115 frames): Orange circular burst + Logo + Tagline
  // Phase B (115..300 frames): Smooth transition into real Homepage Rotating Orbit footage
  const circleScale = interpolate(frame, [0, 32], [0.05, 2.8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoSpring = useSnappySpring(frame, 18);
  const clipSpring = useSlowSpring(frame, 108);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.cream, overflow: "hidden" }}>
      {/* Expanding Orange Circle Reveal */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          backgroundColor: COLORS.orange,
          transform: `translate(-50%, -50%) scale(${circleScale})`,
          opacity: interpolate(frame, [85, 118], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />

      {/* Brand Title Slate (frames 15..120) */}
      {frame < 125 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: interpolate(frame, [95, 120], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
              transform: `scale(${0.86 + logoSpring * 0.14})`,
            }}
          >
            <CampusLogoMark size={118} />
            <div
              style={{
                fontFamily: "'Anton', Impact, sans-serif",
                fontSize: 120,
                letterSpacing: "0.03em",
                color: COLORS.white,
                lineHeight: 1,
              }}
            >
              CAMPUSDROP
            </div>
            <div
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 32,
                fontWeight: 700,
                color: COLORS.aubergine,
                backgroundColor: COLORS.yellow,
                padding: "12px 32px",
                borderRadius: 999,
              }}
            >
              Order Individually. Deliver Together. Save Collectively.
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Phase B: Real Application Homepage & Rotating Plate */}
      {frame >= 95 && (
        <AbsoluteFill
          style={{
            backgroundColor: COLORS.cream,
            padding: "56px 80px",
            display: "grid",
            gridTemplateColumns: "0.78fr 1.22fr",
            gap: 44,
            alignItems: "center",
            opacity: clipSpring,
            transform: `translateY(${(1 - clipSpring) * 40}px)`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <CampusLogoMark size={56} />
              <span
                style={{
                  fontFamily: "'Anton', sans-serif",
                  fontSize: 34,
                  color: COLORS.aubergine,
                }}
              >
                CAMPUSDROP
              </span>
            </div>
            <KineticHeadline
              fontSize={72}
              delay={112}
              lines={[
                { text: "GOOD FOOD.", color: COLORS.aubergine },
                { text: "TOGETHER.", color: COLORS.orange },
                { text: "FOR LESS.", color: COLORS.aubergine },
              ]}
            />
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 22,
                lineHeight: 1.4,
                color: COLORS.darkText,
                opacity: 0.82,
                margin: 0,
              }}
            >
              Built for BIT Mesra, Deoghar students — rotating dishes, live drop pools, and clear campus prices.
            </p>
          </div>

          <div style={{ transform: `scale(${0.94 + clipSpring * 0.06})` }}>
            <BrowserFrame label="localhost:3000 — Live CampusDrop Homepage" width={980} height={580}>
              <OffthreadVideo
                src={staticFile("recordings/01-hero-orbit.mp4")}
                playbackRate={0.75}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </BrowserFrame>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
