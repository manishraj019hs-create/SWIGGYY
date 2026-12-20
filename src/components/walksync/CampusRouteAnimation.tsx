"use client";

import { motion } from "framer-motion";

interface CampusRouteAnimationProps {
  activeStep: number; // 0 to 5
  distanceMeters: number;
  walkingMins: number;
  riderEtaClock: string;
  departureClock: string;
  delayMins: number;
}

export function CampusRouteAnimation({
  activeStep,
  distanceMeters,
  walkingMins,
  riderEtaClock,
  departureClock,
  delayMins,
}: CampusRouteAnimationProps) {
  // Student advances from Hostel (62) -> Gate (320) in Steps 4..5
  const studentX = activeStep >= 5 ? 308 : activeStep === 4 ? 195 : 64;
  // Rider approaches from City (520) -> Gate (346) across Steps 2..5
  const riderX =
    activeStep >= 5
      ? 344
      : activeStep === 4
      ? 382
      : activeStep === 3
      ? 425
      : activeStep === 2
      ? 472
      : 515;

  return (
    <div className="overflow-hidden rounded-[28px] border-2 border-[#231937] bg-[#231937] p-4 text-white shadow-2xl sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-bold text-[#FFCD40]">
          <span className="h-2 w-2 rounded-full bg-[#BDEB87]" />
          BIT Mesra, Deoghar Campus Map
        </span>
        <span className="font-numeric rounded-full bg-[#FF5937] px-3 py-1 font-extrabold text-white">
          {distanceMeters}m • {walkingMins}m walk • Depart {departureClock}
        </span>
      </div>

      <svg
        viewBox="0 0 560 235"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Illustrated BIT Deoghar campus map showing Main Hostel, Academic Buildings, 650m walking path, Main Gate, student walker, and approaching rider"
      >
        <rect x="0" y="0" width="560" height="235" rx="18" fill="#191128" />

        {/* Main Hostel */}
        <g transform="translate(22, 32)">
          <rect
            x="0"
            y="0"
            width="102"
            height="62"
            rx="14"
            fill="#2E2147"
            stroke="#E9DDF8"
            strokeOpacity="0.25"
          />
          <text x="51" y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">
            Main Hostel
          </text>
          <text x="51" y="45" textAnchor="middle" fill="#FFCD40" fontSize="9.5" fontWeight="700">
            Origin (0m)
          </text>
        </g>

        {/* Academic Buildings */}
        <g transform="translate(154, 38)">
          <rect
            x="0"
            y="0"
            width="120"
            height="50"
            rx="12"
            fill="#2E2147"
            stroke="#E9DDF8"
            strokeOpacity="0.18"
          />
          <text x="60" y="23" textAnchor="middle" fill="#E9DDF8" fontSize="10" fontWeight="700">
            Academic Block
          </text>
          <text x="60" y="38" textAnchor="middle" fill="#FF5937" fontSize="9" fontWeight="700">
            Canteen Closed 7 PM
          </text>
        </g>

        {/* 650m Campus Walking Path */}
        <path
          d="M 64 152 Q 186 122 320 152"
          fill="none"
          stroke="#BDEB87"
          strokeWidth="4"
          strokeDasharray="7 7"
          strokeLinecap="round"
        />
        <rect x="144" y="168" width="96" height="22" rx="11" fill="#FFCD40" />
        <text
          x="192"
          y="182.5"
          textAnchor="middle"
          fill="#231937"
          fontSize="10"
          fontWeight="800"
        >
          650m Campus Path
        </text>

        {/* Main Gate Boundary */}
        <line
          x1="328"
          y1="26"
          x2="328"
          y2="210"
          stroke="#FF5937"
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeOpacity="0.65"
        />
        <rect x="282" y="22" width="92" height="26" rx="13" fill="#FF5937" />
        <text x="328" y="38.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
          MAIN GATE
        </text>
        <text x="328" y="220" textAnchor="middle" fill="#E9DDF8" fontSize="9" opacity="0.8">
          Rider Handoff Point
        </text>

        {/* City Approach Highway */}
        <line
          x1="340"
          y1="152"
          x2="532"
          y2="152"
          stroke="#E9DDF8"
          strokeOpacity="0.28"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <text x="456" y="182" textAnchor="middle" fill="#E9DDF8" fontSize="9.5" opacity="0.75">
          ETA {riderEtaClock}
          {delayMins > 0 ? ` (+${delayMins}m)` : ""}
        </text>

        {/* Animated Student Walker */}
        <motion.g
          animate={{ x: studentX, y: 152 }}
          transition={{ type: "spring", stiffness: 90, damping: 16 }}
        >
          <circle r="16" fill="#BDEB87" fillOpacity="0.24" />
          <circle r="9" fill="#BDEB87" stroke="#231937" strokeWidth="2.5" />
          <rect x="-32" y="-36" width="64" height="20" rx="10" fill="#FFFFFF" />
          <text
            x="0"
            y="-22.5"
            textAnchor="middle"
            fill="#231937"
            fontSize="9"
            fontWeight="800"
          >
            {activeStep >= 5 ? "At Gate!" : activeStep === 4 ? "Walking" : "Student"}
          </text>
        </motion.g>

        {/* Animated Delivery Rider */}
        <motion.g
          animate={{ x: riderX, y: 152 }}
          transition={{ type: "spring", stiffness: 85, damping: 16 }}
        >
          <circle r="17" fill="#FF5937" fillOpacity="0.28" />
          <circle r="10" fill="#FF5937" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="-34" y="-36" width="68" height="20" rx="10" fill="#FFCD40" />
          <text
            x="0"
            y="-22.5"
            textAnchor="middle"
            fill="#231937"
            fontSize="9"
            fontWeight="800"
          >
            {activeStep >= 5 ? "Rider Arrived" : "Swiggy Rider"}
          </text>
        </motion.g>
      </svg>
    </div>
  );
}
