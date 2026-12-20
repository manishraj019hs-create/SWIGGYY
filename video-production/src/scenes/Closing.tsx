import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { CampusLogoMark, KineticHeadline } from "../components/MotionPrimitives";
import { useSlowSpring, useSnappySpring } from "../animations/easings";

export const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const logoS = useSnappySpring(frame, 0);
  const teamS = useSlowSpring(frame, 70);
  const fadeOut = interpolate(frame, [215, 240], [1, 0.94], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.aubergine,
        alignItems: "center",
        justifyContent: "center",
        padding: 80,
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 24,
        }}
      >
        <div style={{ transform: `scale(${0.8 + logoS * 0.2})`, opacity: logoS }}>
          <CampusLogoMark size={108} />
        </div>

        <KineticHeadline
          fontSize={78}
          delay={12}
          lines={[
            { text: "ONE CAMPUS. 1,052 STUDENTS.", color: COLORS.white },
            { text: "A SMARTER WAY TO DELIVER.", color: COLORS.yellow },
          ]}
        />

        <div
          style={{
            marginTop: 14,
            backgroundColor: COLORS.aubergineCard,
            border: `2px solid ${COLORS.orange}`,
            borderRadius: 24,
            padding: "20px 44px",
            transform: `translateY(${(1 - teamS) * 24}px)`,
            opacity: teamS,
          }}
        >
          <div
            style={{
              fontFamily: "'Manrope', sans-serif",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.08em",
              color: COLORS.orange,
            }}
          >
            TEAM BOUNTY HUNTERS
          </div>
          <div
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 28,
              fontWeight: 800,
              color: COLORS.white,
              marginTop: 6,
            }}
          >
            Manish Raj  •  Aditya Kumar Yadav
          </div>
          <div
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 18,
              fontWeight: 600,
              color: COLORS.lavender,
              marginTop: 4,
            }}
          >
            BIT Mesra, Deoghar Campus  •  Swiggy Food for Thought 2.0
          </div>
        </div>

        <div
          style={{
            marginTop: 8,
            backgroundColor: COLORS.yellow,
            color: COLORS.aubergine,
            padding: "10px 30px",
            borderRadius: 999,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 24,
            fontWeight: 800,
            opacity: teamS,
          }}
        >
          Order Individually. Deliver Together. Save Collectively.
        </div>
      </div>
    </AbsoluteFill>
  );
};
