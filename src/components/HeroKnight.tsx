import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ASSETS } from "../utils/assetPath";

export type HeroPose = "idle" | "attack" | "hurt" | "celebrate";

interface HeroKnightProps {
  pose: HeroPose;
}

export const HeroKnight: React.FC<HeroKnightProps> = ({ pose }) => {
  const reduced = useReducedMotion();
  const spriteVariants = {
    idle: {
      x: 0,
      y: reduced ? 0 : [0, -6, 0],
      scale: 1,
      scaleY: reduced ? 1 : [1, 1.03, 1],
      rotate: 0,
      transition: { repeat: reduced ? 0 : Infinity, duration: 1.8, ease: "easeInOut" as const },
    },
    attack: {
      x: [0, -10, 76, 0],
      y: [0, 2, -16, 0],
      rotate: [0, -6, 10, 0],
      scale: [1, 0.96, 1.08, 1],
      scaleY: 1,
      transition: { duration: 0.45, ease: "easeOut" as const },
    },
    hurt: {
      x: [0, -14, 10, -5, 0],
      y: 0,
      rotate: [0, -8, 5, 0],
      scale: 1,
      scaleY: 1,
      transition: { duration: 0.36 },
    },
    celebrate: {
      x: 0,
      y: reduced ? 0 : [0, -18, 0],
      rotate: reduced ? 0 : [0, -4, 4, 0],
      scale: 1,
      scaleY: 1,
      transition: { repeat: reduced ? 0 : Infinity, duration: 0.75, ease: "easeOut" as const },
    },
  };

  return (
    <div className="relative w-32 h-36 sm:w-44 sm:h-48 flex items-end justify-center select-none">
      <motion.div
        aria-hidden="true"
        className="absolute bottom-1 w-24 sm:w-32 h-5 rounded-full bg-[#4A3525]/25 blur-[1px]"
        animate={{
          scaleX: !reduced && pose === "celebrate" ? [1, 0.78, 1] : 1,
          x: !reduced && pose === "attack" ? [0, -10, 76, 0] : 0,
        }}
        transition={{
          duration: pose === "attack" ? 0.45 : 0.75,
          repeat: !reduced && pose === "celebrate" ? Infinity : 0,
        }}
      />
      {pose === "attack" && !reduced && (
        <motion.svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -right-10 top-6 w-24 h-24 z-20 pointer-events-none"
          initial={{ opacity: 0, scale: 0.5, rotate: -35 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.6, 1.25, 1.35],
            rotate: [-25, 25, 40],
          }}
          transition={{ duration: 0.4 }}
        >
          <path
            d="M20 95 Q85 60 95 15 Q70 55 15 80 Z"
            fill="#F7C331"
            stroke="#FFF8E7"
            strokeWidth="4"
          />
        </motion.svg>
      )}
      <motion.img
        src={ASSETS.heroKnight}
        alt="Hiệp sĩ Nhí"
        width={391}
        height={560}
        draggable={false}
        variants={spriteVariants}
        animate={pose}
        style={{ transformOrigin: "50% 92%" }}
        className={`relative z-10 h-full w-auto object-contain drop-shadow-[0_6px_6px_rgba(74,53,37,0.25)] transition-[filter] duration-150 ${
          pose === "hurt" ? "brightness-115 saturate-150" : ""
        }`}
      />
    </div>
  );
};
