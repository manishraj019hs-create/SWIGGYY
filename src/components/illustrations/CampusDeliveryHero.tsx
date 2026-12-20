"use client";

import { motion } from "framer-motion";

interface CampusDeliveryHeroProps {
  participantCount: number;
  etaMins: number;
  riderDelayMins: number;
}

export function CampusDeliveryHero({
  participantCount,
  etaMins,
  riderDelayMins,
}: CampusDeliveryHeroProps) {
  const effectiveEta = etaMins + riderDelayMins;

  return (
    <div className="relative w-full overflow-hidden rounded-[24px] bg-[#103E36] p-5 text-[#FAF9F5] sm:p-6">
      {/* Subtle architectural grid lines */}
      <svg
        viewBox="0 0 560 210"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Animated campus drop route from Deoghar restaurants to BIT Mesra Deoghar Main Gate, 650 metres from student hostels"
      >
        <defs>
          <linearGradient id="pathGlow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C5F17D" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#C5F17D" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FF632C" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Soft horizon terrain */}
        <path
          d="M0 165 Q 140 142 290 162 T 560 156 L 560 210 L 0 210 Z"
          fill="#0B2E28"
        />

        {/* Campus boundary wall */}
        <line
          x1="285"
          y1="95"
          x2="285"
          y2="168"
          stroke="#C5F17D"
          strokeOpacity="0.25"
          strokeDasharray="4 4"
          strokeWidth="1.5"
        />

        {/* Left: Hostel cluster */}
        <g transform="translate(26, 78)">
          <rect
            x="0"
            y="18"
            width="64"
            height="62"
            rx="10"
            fill="#184F45"
            stroke="#C5F17D"
            strokeOpacity="0.3"
          />
          <rect x="10" y="30" width="12" height="10" rx="2" fill="#C5F17D" fillOpacity="0.75" />
          <rect x="28" y="30" width="12" height="10" rx="2" fill="#FAF9F5" fillOpacity="0.45" />
          <rect x="46" y="30" width="10" height="10" rx="2" fill="#C5F17D" fillOpacity="0.75" />
          <rect x="10" y="48" width="12" height="10" rx="2" fill="#FAF9F5" fillOpacity="0.45" />
          <rect x="28" y="48" width="12" height="10" rx="2" fill="#C5F17D" fillOpacity="0.75" />
          <rect x="46" y="48" width="10" height="10" rx="2" fill="#FAF9F5" fillOpacity="0.35" />
          <text
            x="32"
            y="96"
            textAnchor="middle"
            fill="#FAF9F5"
            fontSize="10"
            fontWeight="600"
            opacity="0.9"
          >
            BIT Hostels
          </text>
        </g>

        {/* Closed Canteen pill */}
        <g transform="translate(115, 102)">
          <rect
            x="0"
            y="0"
            width="92"
            height="24"
            rx="12"
            fill="#182B26"
            stroke="#FF632C"
            strokeOpacity="0.5"
          />
          <circle cx="13" cy="12" r="4" fill="#FF632C" />
          <text x="23" y="15.5" fill="#FAF9F5" fontSize="9.5" fontWeight="600">
            Canteen 7PM Off
          </text>
        </g>

        {/* 650m WalkSync path */}
        <path
          d="M 94 156 Q 190 144 275 154"
          fill="none"
          stroke="#C5F17D"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <rect x="148" y="137" width="66" height="19" rx="9.5" fill="#C5F17D" />
        <text
          x="181"
          y="149.5"
          textAnchor="middle"
          fill="#103E36"
          fontSize="9.5"
          fontWeight="800"
        >
          650m walk
        </text>

        {/* Animated walking student dot */}
        <motion.circle
          r="5"
          fill="#C5F17D"
          stroke="#103E36"
          strokeWidth="2"
          animate={{
            cx: [104, 240, 104],
            cy: [154, 151, 154],
          }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Center: BIT Deoghar Main Gate */}
        <g transform="translate(262, 68)">
          <path
            d="M 4 86 L 4 22 Q 24 4 44 22 L 44 86"
            fill="none"
            stroke="#FAF9F5"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect x="0" y="14" width="48" height="16" rx="6" fill="#FF632C" />
          <text
            x="24"
            y="25"
            textAnchor="middle"
            fill="#FAF9F5"
            fontSize="8"
            fontWeight="800"
          >
            MAIN GATE
          </text>
          <text
            x="24"
            y="102"
            textAnchor="middle"
            fill="#C5F17D"
            fontSize="9.5"
            fontWeight="700"
          >
            Pickup Hub
          </text>
        </g>

        {/* Highway from Deoghar City to Main Gate */}
        <path
          d="M 318 154 L 534 154"
          fill="none"
          stroke="url(#pathGlow)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Deoghar kitchens badge */}
        <g transform="translate(465, 68)">
          <rect
            x="0"
            y="18"
            width="68"
            height="56"
            rx="12"
            fill="#184F45"
            stroke="#FAF9F5"
            strokeOpacity="0.2"
          />
          <circle cx="34" cy="38" r="10" fill="#FF632C" />
          <path
            d="M 29 38 L 33 42 L 40 34"
            fill="none"
            stroke="#FAF9F5"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text
            x="34"
            y="62"
            textAnchor="middle"
            fill="#FAF9F5"
            fontSize="8.5"
            fontWeight="600"
          >
            Deoghar City
          </text>
        </g>

        {/* Animated Pooled Delivery Scooter */}
        <motion.g
          animate={{ x: [470, 326, 470] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform="translate(0, 124)">
            {/* Parcel box */}
            <rect x="6" y="4" width="18" height="14" rx="4" fill="#FF632C" />
            <text
              x="15"
              y="14"
              textAnchor="middle"
              fill="#FAF9F5"
              fontSize="7.5"
              fontWeight="800"
            >
              {participantCount}
            </text>
            {/* Scooter body */}
            <path
              d="M 2 22 L 26 22 L 32 10 L 38 10"
              fill="none"
              stroke="#FAF9F5"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="8" cy="26" r="5" fill="#182B26" stroke="#C5F17D" strokeWidth="2" />
            <circle cx="31" cy="26" r="5" fill="#182B26" stroke="#C5F17D" strokeWidth="2" />
          </g>
        </motion.g>

        {/* Live ETA Chip */}
        <g transform="translate(330, 16)">
          <rect
            x="0"
            y="0"
            width="206"
            height="30"
            rx="15"
            fill="#0B2E28"
            stroke="#C5F17D"
            strokeOpacity="0.35"
          />
          <circle cx="16" cy="15" r="4.5" fill="#C5F17D" />
          <text x="28" y="18.5" fill="#FAF9F5" fontSize="10.5" fontWeight="700">
            {effectiveEta === 0
              ? "Drop arrived at Main Gate"
              : `Pooled rider ETA: ~${effectiveEta} min`}
          </text>
        </g>
      </svg>
    </div>
  );
}
