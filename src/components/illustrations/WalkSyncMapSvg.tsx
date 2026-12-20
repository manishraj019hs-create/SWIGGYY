"use client";

import { motion } from "framer-motion";

interface WalkSyncMapSvgProps {
  distanceMeters: number;
  walkingDurationMins: number;
  effectiveEtaMins: number;
  riderDelayMins: number;
  walkStarted: boolean;
}

export function WalkSyncMapSvg({
  distanceMeters,
  walkingDurationMins,
  effectiveEtaMins,
  riderDelayMins,
  walkStarted,
}: WalkSyncMapSvgProps) {
  // Compute rider visual X position from 515 (far highway) -> 340 (Main Gate)
  const clampedEta = Math.min(40, Math.max(0, effectiveEtaMins));
  const riderX = 340 + (clampedEta / 40) * 165;

  // Student marker: starts at 62 (Hostels), advances toward 316 (Main Gate) when walkStarted
  const studentX = walkStarted ? 205 : 62;

  return (
    <div className="rounded-[24px] bg-[#103E36] p-4 text-[#FAF9F5] sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#0B2E28] px-3 py-1 font-medium text-[#C5F17D]">
          <span className="h-2 w-2 rounded-full bg-[#C5F17D]" />
          BIT Mesra Deoghar Campus Corridor
        </span>
        <span className="font-numeric rounded-full bg-white/10 px-3 py-1 font-semibold text-[#FAF9F5]">
          {distanceMeters}m hostel-to-gate • {walkingDurationMins} min walk
        </span>
      </div>

      <svg
        viewBox="0 0 560 220"
        className="h-auto w-full"
        role="img"
        aria-label="Interactive WalkSync campus map showing 650m route from BIT Hostels to Main Gate and rider approach"
      >
        {/* Background campus grounds */}
        <rect x="0" y="0" width="560" height="220" rx="18" fill="#0B2E28" />

        {/* Subtle campus blocks */}
        <rect x="28" y="34" width="110" height="58" rx="12" fill="#14493F" />
        <text x="83" y="60" textAnchor="middle" fill="#FAF9F5" fontSize="11" fontWeight="700">
          Hostel Cluster
        </text>
        <text x="83" y="75" textAnchor="middle" fill="#C5F17D" fontSize="9">
          Origin (0m)
        </text>

        <rect x="165" y="42" width="102" height="46" rx="12" fill="#14493F" opacity="0.85" />
        <text x="216" y="63" textAnchor="middle" fill="#FAF9F5" fontSize="10" fontWeight="600">
          Campus Canteen
        </text>
        <text x="216" y="77" textAnchor="middle" fill="#FF632C" fontSize="9" fontWeight="700">
          Closed after 7 PM
        </text>

        {/* Campus footpath (650m) */}
        <path
          d="M 62 142 C 130 120, 220 162, 316 142"
          fill="none"
          stroke="#C5F17D"
          strokeWidth="4"
          strokeDasharray="7 6"
          strokeLinecap="round"
        />

        {/* Distance pill */}
        <rect x="150" y="156" width="84" height="22" rx="11" fill="#C5F17D" />
        <text
          x="192"
          y="170.5"
          textAnchor="middle"
          fill="#103E36"
          fontSize="10"
          fontWeight="800"
        >
          650 metres
        </text>

        {/* Main Gate Pillar (Restriction barrier) */}
        <line
          x1="328"
          y1="26"
          x2="328"
          y2="195"
          stroke="#FF632C"
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeOpacity="0.6"
        />
        <rect x="288" y="24" width="80" height="24" rx="12" fill="#FF632C" />
        <text x="328" y="39.5" textAnchor="middle" fill="#FAF9F5" fontSize="9.5" fontWeight="800">
          MAIN GATE
        </text>
        <text x="328" y="198" textAnchor="middle" fill="#FAF9F5" fontSize="9" opacity="0.8">
          Riders stop here
        </text>

        {/* External Deoghar Highway */}
        <line
          x1="340"
          y1="142"
          x2="525"
          y2="142"
          stroke="#FAF9F5"
          strokeOpacity="0.28"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <text x="480" y="172" textAnchor="middle" fill="#FAF9F5" fontSize="9.5" opacity="0.75">
          Deoghar City Approach
        </text>

        {/* Student Marker */}
        <motion.g
          animate={{ x: studentX, y: 142 }}
          transition={{ type: "spring", stiffness: 90, damping: 16 }}
        >
          <circle r="14" fill="#C5F17D" fillOpacity="0.25" />
          <circle r="8" fill="#C5F17D" stroke="#103E36" strokeWidth="2.5" />
          <rect x="-30" y="-33" width="60" height="18" rx="9" fill="#182B26" />
          <text
            x="0"
            y="-21"
            textAnchor="middle"
            fill="#C5F17D"
            fontSize="8.5"
            fontWeight="700"
          >
            {walkStarted ? "Walking" : "You"}
          </text>
        </motion.g>

        {/* Rider Marker */}
        <motion.g
          animate={{ x: riderX, y: 142 }}
          transition={{ type: "spring", stiffness: 80, damping: 15 }}
        >
          <circle r="16" fill="#FF632C" fillOpacity="0.25" />
          <circle r="9" fill="#FF632C" stroke="#FAF9F5" strokeWidth="2.5" />
          <rect x="-36" y="-34" width="72" height="19" rx="9.5" fill="#FF632C" />
          <text
            x="0"
            y="-21.5"
            textAnchor="middle"
            fill="#FAF9F5"
            fontSize="8.5"
            fontWeight="800"
          >
            {effectiveEtaMins <= 1
              ? "At Gate!"
              : riderDelayMins > 0
              ? `ETA ${effectiveEtaMins}m (+${riderDelayMins})`
              : `Rider ${effectiveEtaMins}m`}
          </text>
        </motion.g>
      </svg>
    </div>
  );
}
