"use client";

import { useEffect, useState } from "react";

interface LiveCountdownTextProps {
  slotId: string;
  cutoffMinutes: number;
  className?: string;
}

export function LiveCountdownText({
  slotId,
  cutoffMinutes,
  className = "",
}: LiveCountdownTextProps) {
  const [tickState, setTickState] = useState({ slotId, count: 0 });

  useEffect(() => {
    const id = setInterval(() => {
      setTickState((prev) => ({
        slotId,
        count: prev.slotId === slotId ? prev.count + 1 : 1,
      }));
    }, 1000);
    return () => clearInterval(id);
  }, [slotId]);

  const elapsed = tickState.slotId === slotId ? tickState.count : 0;
  const remainingSecs = Math.max(60, cutoffMinutes * 60 - elapsed);
  const mm = String(Math.floor(remainingSecs / 60)).padStart(2, "0");
  const ss = String(remainingSecs % 60).padStart(2, "0");

  return (
    <span className={`font-numeric ${className}`}>
      {mm}:{ss}
    </span>
  );
}
