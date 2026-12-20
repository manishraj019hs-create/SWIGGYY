import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { BrowserFrame, KineticHeadline, PillBadge } from "../components/MotionPrimitives";
import { useSlowSpring, useSnappySpring } from "../animations/easings";

export const CollectiveDeliveryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useSlowSpring(frame, 0);
  const badgePop = useSnappySpring(frame, 200);

  const converge = interpolate(frame, [20, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.aubergine,
        padding: "54px 76px",
        display: "grid",
        gridTemplateColumns: "0.85fr 1.15fr",
        gap: 44,
        alignItems: "center",
      }}
    >
      {/* Left: Animated SVG Order Convergence + Messaging */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22, opacity: enter }}>
        <PillBadge
          text="COLLECTIVE DROPS  •  NO GROUP CART NEEDED"
          bg={COLORS.yellow}
          fg={COLORS.aubergine}
        />

        <KineticHeadline
          fontSize={68}
          delay={6}
          lines={[
            { text: "INDIVIDUAL ORDERS.", color: COLORS.white },
            { text: "SHARED BATCHES.", color: COLORS.green },
          ]}
        />

        {/* Animated Order Convergence SVG */}
        <div
          style={{
            backgroundColor: COLORS.aubergineCard,
            borderRadius: 26,
            padding: 24,
            border: "1.5px solid rgba(255,255,255,0.12)",
          }}
        >
          <svg viewBox="0 0 640 240" width="100%" height="220">
            {[
              { y: 40, label: "Hostel 1 • Order CD-7420", clr: COLORS.yellow },
              { y: 120, label: "Hostel 2 • Order CD-7421", clr: COLORS.orange },
              { y: 200, label: "Girls Hostel • Order CD-7422", clr: COLORS.green },
            ].map((row, idx) => {
              const cx = 40 + converge * 270;
              const cy = row.y + converge * (120 - row.y);
              return (
                <g key={idx}>
                  <path
                    d={`M 185 ${row.y} Q 290 ${row.y}, 350 120`}
                    fill="none"
                    stroke={row.clr}
                    strokeWidth="3"
                    strokeDasharray="6 6"
                    opacity={0.75}
                  />
                  <rect x="10" y={row.y - 22} width="190" height="44" rx="12" fill="#1D142E" stroke={row.clr} strokeWidth="2" />
                  <text x="105" y={row.y + 5} textAnchor="middle" fill={COLORS.white} fontSize="13" fontWeight="700" fontFamily="DM Sans">
                    {row.label}
                  </text>
                  <circle cx={cx} cy={cy} r="9" fill={row.clr} />
                </g>
              );
            })}

            {/* Consolidated Batch Hub */}
            <rect x="360" y="55" width="260" height="130" rx="22" fill={COLORS.orange} />
            <text x="490" y="106" textAnchor="middle" fill={COLORS.white} fontSize="20" fontWeight="800" fontFamily="DM Sans">
              COMPATIBLE BATCH
            </text>
            <text x="490" y="135" textAnchor="middle" fill={COLORS.yellow} fontSize="15" fontWeight="700" fontFamily="Manrope">
              Same Slot + Kitchen + Gate
            </text>
            <text x="490" y="160" textAnchor="middle" fill={COLORS.cream} fontSize="13" fontWeight="700" fontFamily="DM Sans">
              Simulated Pooled Fee: ₹12
            </text>
          </svg>
        </div>

        <div
          style={{
            backgroundColor: COLORS.cream,
            color: COLORS.aubergine,
            borderRadius: 18,
            padding: "14px 20px",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 18,
            fontWeight: 700,
            transform: `scale(${0.92 + badgePop * 0.08})`,
          }}
        >
          Independent UPI checkout • Zero awkward bill splitting • Confirmed demo order saved to DB
        </div>
      </div>

      {/* Right: Recorded Checkout & Savings Confirmation */}
      <div style={{ transform: `scale(${0.95 + enter * 0.05})`, opacity: enter }}>
        <BrowserFrame label="/checkout — Individual Checkout & Simulated Confirmation" width={940} height={585}>
          <OffthreadVideo
            src={staticFile("recordings/03-checkout.mp4")}
            playbackRate={0.25}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
};
