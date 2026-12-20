import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { BrowserFrame, KineticHeadline, PillBadge } from "../components/MotionPrimitives";
import { useSlowSpring, useSnappySpring } from "../animations/easings";

export const BuddyPickupScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useSlowSpring(frame, 0);
  const scanBadge = useSnappySpring(frame, 180);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.aubergine,
        padding: "50px 72px",
        display: "grid",
        gridTemplateColumns: "0.76fr 1.24fr",
        gap: 40,
        alignItems: "center",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20, opacity: enter }}>
        <PillBadge
          text="TRUSTED DELEGATION  •  SINGLE-USE QR"
          bg={COLORS.yellow}
          fg={COLORS.aubergine}
        />

        <KineticHeadline
          fontSize={64}
          delay={6}
          lines={[
            { text: "ONE AUTHORISED PICKUP.", color: COLORS.white },
            { text: "FEWER UNNECESSARY", color: COLORS.yellow },
            { text: "TRIPS.", color: COLORS.orange },
          ]}
        />

        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 20,
            color: COLORS.lavender,
            lineHeight: 1.45,
            margin: 0,
          }}
        >
          Authorize a trusted hostel mate with a single-use cryptographic QR ticket. Once redeemed at Main Gate, replay scans are atomically blocked (`409`).
        </p>

        <div
          style={{
            backgroundColor: COLORS.green,
            color: COLORS.aubergine,
            borderRadius: 18,
            padding: "14px 20px",
            fontFamily: "'Manrope', sans-serif",
            fontSize: 18,
            fontWeight: 800,
            transform: `scale(${0.9 + scanBadge * 0.1})`,
            opacity: scanBadge,
          }}
        >
          ✓ Simulated Single-Use Collection Verified &amp; Locked
        </div>
      </div>

      <div style={{ transform: `scale(${0.96 + enter * 0.04})`, opacity: enter }}>
        <BrowserFrame label="/buddy — Perforated QR Ticket & Collection Lock" width={1010} height={600}>
          <OffthreadVideo
            src={staticFile("recordings/05-buddy-and-verify.mp4")}
            playbackRate={0.35}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
};
