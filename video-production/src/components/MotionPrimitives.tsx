import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { useSnappySpring } from "../animations/easings";

export const FontStyles: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;500;700;800&family=Manrope:wght@600;700;800&display=swap');
    * { box-sizing: border-box; }
  `}</style>
);

export const CampusLogoMark: React.FC<{ size?: number }> = ({ size = 84 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      background: COLORS.orange,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 20px 50px rgba(255, 89, 55, 0.4)",
    }}
  >
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 32 32" fill="none">
      <path
        d="M16 3C10.5 3 6 7.4 6 12.9C6 20.1 16 29 16 29C16 29 26 20.1 26 12.9C26 7.4 21.5 3 16 3Z"
        fill={COLORS.cream}
      />
      <circle cx="16" cy="12.5" r="4.5" fill={COLORS.aubergine} />
      <circle cx="16" cy="12.5" r="2.1" fill={COLORS.yellow} />
    </svg>
  </div>
);

export const PillBadge: React.FC<{
  text: string;
  bg?: string;
  fg?: string;
  delay?: number;
}> = ({ text, bg = COLORS.yellow, fg = COLORS.aubergine, delay = 0 }) => {
  const frame = useCurrentFrame();
  const s = useSnappySpring(frame, delay);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 22px",
        borderRadius: 999,
        backgroundColor: bg,
        color: fg,
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
        fontSize: 20,
        fontWeight: 800,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        transform: `translateY(${(1 - s) * 20}px) scale(${0.92 + s * 0.08})`,
        opacity: s,
      }}
    >
      {text}
    </div>
  );
};

export const KineticHeadline: React.FC<{
  lines: { text: string; color?: string }[];
  fontSize?: number;
  delay?: number;
}> = ({ lines, fontSize = 86, delay = 4 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {lines.map((line, i) => {
        const s = useSnappySpring(frame, delay + i * 5);
        return (
          <div key={i} style={{ overflow: "hidden" }}>
            <div
              style={{
                fontFamily: "'Anton', Impact, sans-serif",
                fontSize,
                lineHeight: 0.96,
                letterSpacing: "0.02em",
                color: line.color ?? COLORS.white,
                transform: `translateY(${(1 - s) * 110}%)`,
                opacity: interpolate(s, [0, 0.25, 1], [0, 1, 1]),
              }}
            >
              {line.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const BrowserFrame: React.FC<{
  label: string;
  children: React.ReactNode;
  width?: number;
  height?: number;
}> = ({ label, children, width = 1040, height = 585 }) => (
  <div
    style={{
      width,
      height,
      borderRadius: 28,
      overflow: "hidden",
      border: `3px solid rgba(255,255,255,0.16)`,
      backgroundColor: COLORS.white,
      boxShadow: "0 36px 90px rgba(0, 0, 0, 0.45)",
      display: "flex",
      flexDirection: "column",
    }}
  >
    <div
      style={{
        height: 40,
        backgroundColor: COLORS.aubergine,
        padding: "0 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", gap: 8 }}>
        <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: COLORS.orange }} />
        <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: COLORS.yellow }} />
        <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: COLORS.green }} />
      </div>
      <span
        style={{
          fontFamily: "'Manrope', sans-serif",
          fontSize: 13,
          fontWeight: 700,
          color: COLORS.cream,
          opacity: 0.85,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: "'Manrope', sans-serif",
          fontSize: 11,
          fontWeight: 800,
          color: COLORS.green,
        }}
      >
        SIMULATED DEMO
      </span>
    </div>
    <div style={{ position: "relative", flex: 1, overflow: "hidden", backgroundColor: COLORS.cream }}>
      {children}
    </div>
  </div>
);

interface SubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

const SUBTITLES: SubtitleCue[] = [
  { startSec: 0.3, endSec: 4.5, text: "Imagine walking 1.3 kilometres just to collect your dinner." },
  {
    startSec: 4.6,
    endSec: 10.6,
    text: "At BIT Mesra, Deoghar Campus, 1,052 students live across hostels — canteen closes at 7 PM & riders wait at Main Gate.",
  },
  {
    startSec: 11.2,
    endSec: 14.8,
    text: "For students, every rupee and every minute matters.",
  },
  {
    startSec: 14.9,
    endSec: 20.0,
    text: "Introducing CampusDrop — a smarter way to bring food to residential campuses.",
  },
  {
    startSec: 20.4,
    endSec: 28.5,
    text: "Students discover meals within budget, place individual orders & join scheduled drops without bill splitting.",
  },
  {
    startSec: 28.8,
    endSec: 34.8,
    text: "Your budget. Your dinner. Filtered transparently by final payable amount.",
  },
  {
    startSec: 35.3,
    endSec: 48.5,
    text: "CampusDrop consolidates compatible orders to cut delivery costs and share savings with students.",
  },
  {
    startSec: 49.3,
    endSec: 53.0,
    text: "But affordability is only half the problem. Meet WalkSync.",
  },
  {
    startSec: 53.2,
    endSec: 60.2,
    text: "9-minute walk + 2-minute buffer: a 9:00 PM drop sets departure at 8:49 PM.",
  },
  {
    startSec: 60.4,
    endSec: 66.0,
    text: "If delayed by 5 minutes, departure automatically shifts to 8:54 PM.",
  },
  {
    startSec: 66.4,
    endSec: 77.6,
    text: "Buddy Pickup issues a single-use QR pass verified once at Main Gate.",
  },
  {
    startSec: 78.3,
    endSec: 88.8,
    text: "Delivery partners manage consolidated orders & readiness while Swiggy gains operational visibility.",
  },
  {
    startSec: 89.2,
    endSec: 101.6,
    text: "Illustrative 40-order scenario: 25 trips drop to 8 — ₹400 student savings & +₹130 est. net ops benefit.",
  },
  {
    startSec: 102.0,
    endSec: 109.8,
    text: "CampusDrop — Order individually. Deliver together. Save collectively. Team Bounty Hunters.",
  },
];

export const SubtitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / 30;
  const active = SUBTITLES.find((s) => sec >= s.startSec && sec <= s.endSec);
  if (!active) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 26,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 90,
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "10px 26px",
          borderRadius: 14,
          backgroundColor: "rgba(35, 25, 55, 0.88)",
          border: "1.5px solid rgba(255, 205, 64, 0.35)",
          color: COLORS.cream,
          fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
          fontSize: 22,
          fontWeight: 700,
          textAlign: "center",
          boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
