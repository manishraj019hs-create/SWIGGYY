import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { BrowserFrame, KineticHeadline, PillBadge } from "../components/MotionPrimitives";
import { useSlowSpring, useSnappySpring } from "../animations/easings";

export const AffordabilityScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useSlowSpring(frame, 0);
  const zoomPop = useSnappySpring(frame, 210);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cream,
        padding: "56px 76px",
        display: "grid",
        gridTemplateColumns: "0.78fr 1.22fr",
        gap: 42,
        alignItems: "center",
      }}
    >
      {/* Left Narrative + Highlight Meal Card Zoom */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 20,
          opacity: enter,
        }}
      >
        <PillBadge
          text="STUDENT AFFORDABILITY  •  FINAL PAYABLE"
          bg={COLORS.aubergine}
          fg={COLORS.yellow}
          delay={2}
        />

        <KineticHeadline
          fontSize={80}
          delay={8}
          lines={[
            { text: "YOUR BUDGET.", color: COLORS.aubergine },
            { text: "YOUR DINNER.", color: COLORS.orange },
          ]}
        />

        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 21,
            color: COLORS.darkText,
            lineHeight: 1.4,
            margin: 0,
          }}
        >
          Filter from ₹50 to ₹500 on actual final payable totals — including pooled delivery &amp; packaging. No checkout surprises.
        </p>

        {/* Highlight Meal Card Zoom (uses real app menu dish & pricing) */}
        <div
          style={{
            backgroundColor: COLORS.white,
            borderRadius: 26,
            padding: 20,
            border: `3px solid ${COLORS.orange}`,
            boxShadow: "0 24px 60px rgba(35,25,55,0.14)",
            display: "flex",
            alignItems: "center",
            gap: 20,
            transform: `scale(${0.92 + zoomPop * 0.08})`,
            opacity: interpolate(frame, [45, 70], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <Img
            src={staticFile("images/food/paneer-bowl.jpg")}
            style={{ width: 120, height: 120, borderRadius: 20, objectFit: "cover", flexShrink: 0 }}
          />
          <div>
            <div
              style={{
                fontFamily: "'Manrope', sans-serif",
                fontSize: 13,
                fontWeight: 800,
                color: COLORS.orange,
                textTransform: "uppercase",
              }}
            >
              Eligible Under ₹149 Drop
            </div>
            <div
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 24,
                fontWeight: 800,
                color: COLORS.aubergine,
              }}
            >
              Paneer Tikka Masala Bowl
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 6 }}>
              <span
                style={{
                  fontFamily: "'Manrope', sans-serif",
                  fontSize: 38,
                  fontWeight: 800,
                  color: COLORS.aubergine,
                }}
              >
                ₹146
              </span>
              <span
                style={{
                  fontFamily: "'Manrope', sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#1B6B3A",
                  backgroundColor: COLORS.green,
                  padding: "4px 12px",
                  borderRadius: 999,
                }}
              >
                Final Payable (incl. ₹12 pool)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Recorded /discover Budget Slider + Menu Book Footage */}
      <div style={{ transform: `translateX(${(1 - enter) * 50}px)`, opacity: enter }}>
        <BrowserFrame label="/discover — Budget Mode (≤ ₹149) & Interactive Menu Book" width={990} height={600}>
          <OffthreadVideo
            src={staticFile("recordings/02-affordability.mp4")}
            playbackRate={0.34}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
};
