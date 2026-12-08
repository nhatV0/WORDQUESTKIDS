import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { MonsterType } from "../types/game";
import { ASSETS } from "../utils/assetPath";

export type MonsterPose = "idle" | "attack" | "hurt" | "defeat";

interface MonsterActorProps {
  type: MonsterType;
  pose: MonsterPose;
}

const MONSTER_META: Record<
  MonsterType,
  { src: string; label: string; w: number; h: number }
> = {
  slime: { src: ASSETS.monsters.slime, label: "Quái vật Slime", w: 439, h: 460 },
  mushroom: { src: ASSETS.monsters.mushroom, label: "Quái vật Nấm", w: 404, h: 480 },
  bat: { src: ASSETS.monsters.bat, label: "Quái vật Dơi", w: 542, h: 480 },
  dragon: { src: ASSETS.monsters.dragon, label: "Boss Rồng Nhí", w: 483, h: 600 },
};

export const MonsterActor: React.FC<MonsterActorProps> = ({ type, pose }) => {
  const reduced = useReducedMotion();
  const isFlying = type === "bat" || type === "dragon";
  const meta = MONSTER_META[type];
  const motionVariants = {
    idle: {
      x: 0,
      y: reduced ? 0 : isFlying ? [0, -10, 0] : [0, -6, 0],
      rotate: 0,
      scaleX: 1,
      scaleY: reduced ? 1 : isFlying ? 1 : [1, 1.04, 0.97, 1],
      opacity: 1,
      transition: {
        repeat: reduced ? 0 : Infinity,
        duration: isFlying ? 1.45 : 1.65,
        ease: "easeInOut" as const,
      },
    },
    attack: {
      x: [0, 8, -56, 0],
      y: [0, -12, 0],
      rotate: [0, 6, -10, 0],
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      transition: { duration: 0.42, ease: "easeOut" as const },
    },
    hurt: {
      x: [0, 18, -12, 6, 0],
      y: 0,
      rotate: 0,
      scaleX: [1, 0.86, 1.08, 1],
      scaleY: [1, 1.12, 0.94, 1],
      opacity: 1,
      transition: { duration: 0.38 },
    },
    defeat: {
      x: 0,
      rotate: 0,
      scaleY: 0.16,
      scaleX: 1.32,
      opacity: 0,
      y: 42,
      transition: { duration: 0.55, ease: "easeIn" as const },
    },
  };

  return (
    <div
      className={`relative ${
        type === "dragon"
          ? "w-36 h-40 sm:w-48 sm:h-52"
          : "w-32 h-36 sm:w-44 sm:h-48"
      } flex items-end justify-center select-none`}
    >
      <motion.img
        src={meta.src}
        alt={meta.label}
        width={meta.w}
        height={meta.h}
        draggable={false}
        variants={motionVariants}
        animate={pose}
        style={{ transformOrigin: "50% 92%" }}
        className={`relative z-10 h-full w-auto object-contain drop-shadow-[0_6px_6px_rgba(74,53,37,0.25)] transition-[filter] duration-150 ${
          pose === "hurt" ? "brightness-125 contrast-110" : ""
        }`}
      />
    </div>
  );
};
