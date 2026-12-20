"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { SwiggyMenuCatalogItem } from "@/lib/swiggy-mcp/types";

interface RotatingFoodPlateProps {
  dishes: SwiggyMenuCatalogItem[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

export function RotatingFoodPlate({
  dishes,
  activeIndex,
  onSelectIndex,
}: RotatingFoodPlateProps) {
  const count = dishes.length || 8;
  const stepAngle = 360 / count;
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const baseRotation = 180 - activeIndex * stepAngle + dragOffset;

  function handlePointerDown(e: React.PointerEvent) {
    dragStartX.current = e.clientX;
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (stageRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
      const py = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
      stageRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    }

    if (dragStartX.current !== null) {
      const delta = e.clientX - dragStartX.current;
      setDragOffset(delta * 0.28);
    }
  }

  function handlePointerUp() {
    if (dragStartX.current === null) return;
    const stepsMoved = Math.round(-dragOffset / stepAngle);
    if (stepsMoved !== 0) {
      const next = (activeIndex + stepsMoved + count * 4) % count;
      onSelectIndex(next);
    }
    dragStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
  }

  const activeDish = dishes[activeIndex];
  const savings = activeDish
    ? activeDish.regularPrice - activeDish.dropPrice
    : 50;

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        if (stageRef.current) {
          stageRef.current.style.transform = "translate3d(0px, 0px, 0)";
        }
      }}
    >
      {/* Dynamic Savings Sticker */}
      <motion.div
        key={activeDish?.id ?? "sticker"}
        initial={{ scale: 0.9, opacity: 0.5 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="absolute right-2 top-2 z-20 -rotate-6 rounded-2xl border-2 border-[#231937] bg-[#FFCD40] px-3.5 py-2 text-[#231937] shadow-lg sm:right-6 sm:top-4"
      >
        <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider">
          <Sparkles className="h-3 w-3 text-[#FF5937]" />
          Campus Pool
        </div>
        <div className="font-poster text-xl leading-none">
          SAVE ₹{savings}
        </div>
      </motion.div>

      {/* Circular Orbit Stage */}
      <div
        ref={stageRef}
        className="relative h-[276px] w-[276px] touch-pan-y transition-transform duration-150 ease-out sm:h-[430px] sm:w-[430px] lg:h-[480px] lg:w-[480px]"
      >
        <div className="pointer-events-none absolute inset-4 rounded-full border-2 border-dashed border-[#231937]/15" />
        <div className="pointer-events-none absolute inset-12 rounded-full border border-[#FF5937]/20 bg-[#E9DDF8]/35 sm:inset-14" />

        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[#231937] bg-[#231937] text-center text-white shadow-xl sm:h-32 sm:w-32">
          <span className="text-[9px] font-bold uppercase tracking-widest text-[#FFCD40]">
            Drag or Keys
          </span>
          <span className="font-poster mt-0.5 text-lg leading-none text-white sm:text-xl">
            ORBIT
          </span>
          <span className="font-numeric mt-1 text-[11px] font-bold text-[#BDEB87]">
            {activeIndex + 1} / {count}
          </span>
        </div>

        <motion.div
          animate={{ rotate: baseRotation }}
          transition={{
            duration: isDragging ? 0 : 0.48,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute inset-0 cursor-grab active:cursor-grabbing will-change-transform"
        >
          {dishes.map((dish, idx) => {
            const angleRad = (idx * stepAngle * Math.PI) / 180;
            const radiusPct = 36.5;
            const left = 50 + radiusPct * Math.cos(angleRad);
            const top = 50 + radiusPct * Math.sin(angleRad);
            const isActive = idx === activeIndex;

            return (
              <button
                key={dish.id}
                type="button"
                aria-label={`Select ${dish.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectIndex(idx);
                }}
                style={{ left: `${left}%`, top: `${top}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-2 focus-visible:outline-[#FF5937] cursor-pointer"
              >
                <motion.div
                  animate={{
                    rotate: -baseRotation,
                    scale: isActive ? 1.22 : 0.86,
                  }}
                  transition={{
                    duration: isDragging ? 0 : 0.48,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`relative h-16 w-16 overflow-hidden rounded-full border-[3px] shadow-xl sm:h-24 sm:w-24 will-change-transform ${
                    isActive
                      ? "z-20 border-[#FF5937] ring-4 ring-[#FFCD40]/80 shadow-[0_18px_32px_-10px_rgba(255,89,55,0.5)]"
                      : "border-white/90 opacity-85 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={dish.imageUrl}
                    alt={dish.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                    priority={idx < 4}
                  />
                </motion.div>
              </button>
            );
          })}
        </motion.div>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          aria-label="Previous dish"
          onClick={() => onSelectIndex((activeIndex - 1 + count) % count)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#231937]/15 bg-white text-[#231937] shadow-xs transition hover:bg-[#231937] hover:text-white cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-0.5">
          {dishes.map((dish, idx) => (
            <button
              key={dish.id}
              type="button"
              aria-label={`Jump to ${dish.name}`}
              onClick={() => onSelectIndex(idx)}
              className="flex min-h-[28px] min-w-[24px] items-center justify-center rounded-full cursor-pointer"
            >
              <span
                className={`h-2.5 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-6 bg-[#FF5937]"
                    : "w-2.5 bg-[#231937]/25 hover:bg-[#231937]/45"
                }`}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-label="Next dish"
          onClick={() => onSelectIndex((activeIndex + 1) % count)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#231937]/15 bg-white text-[#231937] shadow-xs transition hover:bg-[#231937] hover:text-white cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
