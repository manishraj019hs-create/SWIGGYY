import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../utils/theme";
import { KineticHeadline, PillBadge } from "../components/MotionPrimitives";
import { countUp, useSnappySpring } from "../animations/easings";

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();

  const meters = countUp(frame, 8, 55, 650, 0);
  const showKmPhase = frame >= 75;
  const kmScale = useSnappySpring(frame, 75);
  const routeProgress = interpolate(frame, [95, 225], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const statStudents = countUp(frame, 130, 190, 1052, 0);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.aubergine,
        padding: "70px 90px",
        justifyContent: "space-between",
      }}
    >
      {/* Top Tag */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <PillBadge
          text="BIT MESRA, DEOGHAR CAMPUS  •  RESIDENT OBSERVATIONS"
          bg={COLORS.orange}
          fg={COLORS.white}
          delay={0}
        />
        <div
          style={{
            fontFamily: "'Manrope', sans-serif",
            fontSize: 20,
            fontWeight: 700,
            color: COLORS.lavender,
          }}
        >
          TEAM BOUNTY HUNTERS
        </div>
      </div>

      {/* Main Split: Left Kinetic Counter / Headline | Right Animated Campus SVG Route */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.05fr 1fr",
          gap: 56,
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <div>
          {!showKmPhase ? (
            <div>
              <div
                style={{
                  fontFamily: "'Manrope', sans-serif",
                  fontSize: 150,
                  fontWeight: 800,
                  lineHeight: 0.9,
                  color: COLORS.yellow,
                }}
              >
                {meters} m
              </div>
              <div
                style={{
                  fontFamily: "'Anton', Impact, sans-serif",
                  fontSize: 68,
                  color: COLORS.white,
                  marginTop: 12,
                }}
              >
                ONE-WAY TO MAIN GATE.
              </div>
            </div>
          ) : (
            <div style={{ transform: `scale(${0.92 + kmScale * 0.08})`, opacity: kmScale }}>
              <div
                style={{
                  fontFamily: "'Manrope', sans-serif",
                  fontSize: 144,
                  fontWeight: 800,
                  lineHeight: 0.9,
                  color: COLORS.orange,
                }}
              >
                1.3 KM
              </div>
              <div style={{ marginTop: 14 }}>
                <KineticHeadline
                  fontSize={72}
                  delay={80}
                  lines={[
                    { text: "JUST TO COLLECT", color: COLORS.white },
                    { text: "DINNER.", color: COLORS.yellow },
                  ]}
                />
              </div>
            </div>
          )}

          {/* Bottom Metric Trio */}
          <div style={{ display: "flex", gap: 18, marginTop: 36 }}>
            {[
              { val: statStudents.toLocaleString("en-IN"), label: "HOSTEL STUDENTS (TEAM-REPORTED)", c: COLORS.yellow },
              { val: "7:00 PM", label: "CANTEEN CLOSES", c: COLORS.orange },
              { val: "GATE ONLY", label: "RESTRICTED DELIVERY ACCESS", c: COLORS.green },
            ].map((item, idx) => {
              const sp = useSnappySpring(frame, 120 + idx * 14);
              return (
                <div
                  key={item.label}
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.aubergineCard,
                    border: "1.5px solid rgba(255,255,255,0.12)",
                    borderRadius: 20,
                    padding: "16px 18px",
                    transform: `translateY(${(1 - sp) * 30}px)`,
                    opacity: sp,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Manrope', sans-serif",
                      fontSize: 30,
                      fontWeight: 800,
                      color: item.c,
                    }}
                  >
                    {item.val}
                  </div>
                  <div
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: 13,
                      fontWeight: 700,
                      color: COLORS.cream,
                      marginTop: 4,
                    }}
                  >
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Animated Campus Illustration */}
        <div
          style={{
            backgroundColor: COLORS.aubergineCard,
            borderRadius: 34,
            border: "2px solid rgba(255,205,64,0.25)",
            padding: 36,
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              fontFamily: "'Manrope', sans-serif",
              fontSize: 15,
              fontWeight: 800,
              color: COLORS.yellow,
              letterSpacing: "0.08em",
              marginBottom: 18,
            }}
          >
            BIT DEOGHAR CAMPUS CORRIDOR
          </div>
          <svg viewBox="0 0 760 360" width="100%" height="360">
            {/* Background Campus Grid */}
            <rect x="0" y="0" width="760" height="360" rx="22" fill="#1D142E" />
            <line x1="120" y1="220" x2="620" y2="220" stroke="rgba(255,255,255,0.14)" strokeWidth="14" strokeLinecap="round" />

            {/* Animated 650m dashed route */}
            <line
              x1="130"
              y1="220"
              x2="490"
              y2="220"
              stroke={COLORS.yellow}
              strokeWidth="6"
              strokeDasharray="16 12"
              strokeDashoffset={(1 - routeProgress) * 380}
            />

            {/* Main Hostel Node */}
            <rect x="44" y="130" width="160" height="110" rx="20" fill="#2E2246" stroke={COLORS.lavender} strokeWidth="3" />
            <text x="124" y="176" textAnchor="middle" fill={COLORS.white} fontSize="20" fontWeight="800" fontFamily="DM Sans">
              MAIN HOSTEL
            </text>
            <text x="124" y="206" textAnchor="middle" fill={COLORS.yellow} fontSize="15" fontWeight="700" fontFamily="Manrope">
              1,052 Students
            </text>

            {/* Canteen node */}
            <rect x="255" y="45" width="190" height="68" rx="16" fill="#2E2246" stroke={COLORS.orange} strokeWidth="2.5" />
            <text x="350" y="77" textAnchor="middle" fill={COLORS.cream} fontSize="16" fontWeight="700" fontFamily="DM Sans">
              Campus Canteen
            </text>
            <text x="350" y="99" textAnchor="middle" fill={COLORS.orange} fontSize="15" fontWeight="800" fontFamily="Manrope">
              CLOSES 7:00 PM
            </text>

            {/* Moving Student Pulse Dot */}
            <circle
              cx={130 + routeProgress * 355}
              cy="220"
              r="14"
              fill={COLORS.yellow}
              stroke={COLORS.aubergine}
              strokeWidth="4"
            />
            <text
              x={130 + routeProgress * 355}
              y="194"
              textAnchor="middle"
              fill={COLORS.yellow}
              fontSize="16"
              fontWeight="800"
              fontFamily="Manrope"
            >
              650 m
            </text>

            {/* Gate Barrier Line */}
            <line x1="510" y1="70" x2="510" y2="305" stroke={COLORS.orange} strokeWidth="4" strokeDasharray="8 8" />

            {/* Main Gate Node */}
            <rect x="526" y="130" width="190" height="110" rx="20" fill={COLORS.orange} />
            <text x="621" y="176" textAnchor="middle" fill={COLORS.white} fontSize="22" fontWeight="800" fontFamily="DM Sans">
              MAIN GATE
            </text>
            <text x="621" y="206" textAnchor="middle" fill={COLORS.cream} fontSize="14" fontWeight="700" fontFamily="DM Sans">
              Riders Restricted Here
            </text>

            <text x="380" y="325" textAnchor="middle" fill={COLORS.lavender} fontSize="16" fontWeight="700" fontFamily="DM Sans">
              Student walks 650 m each way (1.3 km round trip) &amp; waits outside gate
            </text>
          </svg>
        </div>
      </div>

      <div style={{ height: 46 }} />
    </AbsoluteFill>
  );
};
