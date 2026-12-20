import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { BrowserFrame, KineticHeadline, PillBadge } from "../components/MotionPrimitives";
import { countUp, useSlowSpring, useSnappySpring } from "../animations/easings";

export const BusinessImpactScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useSlowSpring(frame, 0);

  const tripPct = countUp(frame, 35, 110, 68, 0);
  const grossSavings = countUp(frame, 55, 130, 530, 0);
  const studentDisc = countUp(frame, 75, 145, 400, 0);
  const netBenefit = countUp(frame, 95, 165, 130, 0);

  const labelSpring = useSnappySpring(frame, 18);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.aubergine,
        padding: "48px 72px",
        display: "grid",
        gridTemplateColumns: "0.84fr 1.16fr",
        gap: 38,
        alignItems: "center",
      }}
    >
      {/* Left Animated 40-Order Economic Metrics */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, opacity: enter }}>
        <PillBadge
          text="ILLUSTRATIVE MODEL — NOT PILOT RESULTS"
          bg={COLORS.yellow}
          fg={COLORS.aubergine}
        />

        <KineticHeadline
          fontSize={74}
          delay={6}
          lines={[
            { text: `${tripPct}% FEWER`, color: COLORS.yellow },
            { text: "DELIVERY TRIPS.", color: COLORS.white },
          ]}
        />

        <div
          style={{
            backgroundColor: COLORS.aubergineCard,
            borderRadius: 20,
            padding: "14px 18px",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 17,
            fontWeight: 700,
            color: COLORS.cream,
            opacity: labelSpring,
          }}
        >
          40 Student Orders: <span style={{ color: COLORS.lavender }}>25 Baseline Trips</span>{" "}
          → <span style={{ color: COLORS.green }}>8 Consolidated Trips</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          {[
            { v: `₹${grossSavings}`, l: "Gross Ops Savings", bg: COLORS.green, fg: COLORS.aubergine },
            { v: `₹${studentDisc}`, l: "Student Discounts", bg: COLORS.yellow, fg: COLORS.aubergine },
            { v: `+₹${netBenefit}`, l: "Est. Net Benefit", bg: COLORS.orange, fg: COLORS.white },
          ].map((k) => (
            <div
              key={k.l}
              style={{
                backgroundColor: k.bg,
                color: k.fg,
                borderRadius: 18,
                padding: "16px 12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 34, fontWeight: 800 }}>
                {k.v}
              </div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 800, marginTop: 4 }}>
                {k.l}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            fontFamily: "'Manrope', sans-serif",
            fontSize: 13,
            fontWeight: 700,
            color: COLORS.lavender,
          }}
        >
          GOV (₹6,000) ≠ Swiggy Revenue • Unfavorable parameters intentionally show negative outcomes
        </div>
      </div>

      {/* Right Operations & Interactive Unit Economics Footage */}
      <div style={{ transform: `scale(${0.96 + enter * 0.04})`, opacity: enter }}>
        <BrowserFrame label="/operations & /operations/analytics — Live Simulator" width={960} height={585}>
          <OffthreadVideo
            src={staticFile("recordings/07-impact.mp4")}
            playbackRate={0.30}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
};
