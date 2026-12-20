import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { KineticHeadline, PillBadge } from "../components/MotionPrimitives";
import { useSlowSpring, useSnappySpring } from "../animations/easings";

export const RiderExperienceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useSlowSpring(frame, 0);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cream,
        padding: "46px 86px",
        display: "grid",
        gridTemplateColumns: "1.15fr 0.85fr",
        gap: 48,
        alignItems: "center",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 22, opacity: enter }}>
        <PillBadge
          text="DELIVERY PARTNER COCKPIT  •  DEMO ROLE"
          bg={COLORS.aubergine}
          fg={COLORS.yellow}
        />

        <KineticHeadline
          fontSize={72}
          delay={5}
          lines={[
            { text: "CONSOLIDATED PACKS.", color: COLORS.aubergine },
            { text: "CLEAR HANDOVERS.", color: COLORS.orange },
          ]}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            ["Consolidated Orders", "Up to 8 compatible orders per batch"],
            ["Package Identification", "Bagged Pkg #1..#8 manifest order"],
            ["Student Readiness", "Live At-Gate & Walking sync"],
            ["Pending vs Collected", "Atomic QR handover completion"],
          ].map(([t, d], idx) => {
            const sp = useSnappySpring(frame, 20 + idx * 14);
            return (
              <div
                key={t}
                style={{
                  backgroundColor: COLORS.white,
                  border: "1.5px solid rgba(35,25,55,0.12)",
                  borderRadius: 20,
                  padding: "16px 20px",
                  transform: `translateY(${(1 - sp) * 20}px)`,
                  opacity: sp,
                }}
              >
                <div
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 19,
                    fontWeight: 800,
                    color: COLORS.orange,
                  }}
                >
                  {t}
                </div>
                <div
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 15,
                    color: COLORS.darkText,
                    marginTop: 4,
                  }}
                >
                  {d}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Crisp Mobile Rider Phone Mockup */}
      <div style={{ display: "flex", justifyContent: "center", opacity: enter }}>
        <div
          style={{
            width: 390,
            height: 750,
            borderRadius: 46,
            border: `10px solid ${COLORS.aubergine}`,
            overflow: "hidden",
            boxShadow: "0 36px 85px rgba(35,25,55,0.35)",
            backgroundColor: COLORS.aubergine,
            transform: `scale(${0.95 + enter * 0.05})`,
          }}
        >
          <OffthreadVideo
            src={staticFile("recordings/06-rider.mp4")}
            playbackRate={0.42}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
