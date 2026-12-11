import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { HeroPose } from "../types/game";
import { ASSETS } from "../utils/assetPath";

interface HeroKnightProps {
  pose: HeroPose;
  shieldActive?: boolean;
  size?: "sm" | "md";
}

const HEAD_BY_POSE: Record<HeroPose, string> = {
  idle: ASSETS.hero.headIdle,
  focus: ASSETS.hero.headFocus,
  attack: ASSETS.hero.headAttack,
  hurt: ASSETS.hero.headHurt,
  celebrate: ASSETS.hero.headCelebrate,
};

export const HeroKnight: React.FC<HeroKnightProps> = ({
  pose,
  shieldActive = false,
  size = "md",
}) => {
  const shouldReduceMotion = useReducedMotion();

  const containerClass =
    size === "sm"
      ? "relative w-32 h-36 sm:w-36 sm:h-40 flex items-end justify-center select-none pointer-events-none"
      : "relative w-36 h-44 sm:w-44 sm:h-52 flex items-end justify-center select-none pointer-events-none";

  const isLoopPose = pose === "idle" || pose === "celebrate";

  const rootAnimate = shouldReduceMotion
    ? { x: 0, y: 0, rotate: 0, scale: 1 }
    : pose === "attack"
    ? { x: [0, -10, 30, 0], y: [0, 3, -10, 0], rotate: [0, -5, 7, 0], scale: 1 }
    : pose === "hurt"
    ? { x: [0, -14, 8, -6, 0], y: [0, 4, 0], rotate: [0, -7, 4, 0], scale: 1 }
    : pose === "celebrate"
    ? { x: 0, y: [0, -14, 0, -8, 0], rotate: [0, -2, 2, 0], scale: 1 }
    : { x: 0, y: 0, rotate: 0, scale: 1 };

  const rootTransition = shouldReduceMotion
    ? { duration: 0.01 }
    : pose === "attack"
    ? { duration: 0.44, repeat: 0, ease: "easeOut" as const }
    : pose === "hurt"
    ? { duration: 0.38, repeat: 0, ease: "easeInOut" as const }
    : pose === "celebrate"
    ? { duration: 0.72, repeat: Infinity, ease: "easeInOut" as const }
    : { duration: 0.22, repeat: 0, ease: "easeOut" as const };

  return (
    <div className={containerClass} aria-hidden="true">
      {/* Layer 0: Grounded oval shadow */}
      <motion.img
        src={ASSETS.hero.shadow}
        alt=""
        draggable={false}
        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[78%] h-auto object-contain z-0"
        animate={
          shouldReduceMotion
            ? { scale: 1, opacity: 0.75 }
            : pose === "celebrate"
            ? { scale: [1, 0.82, 1, 0.88, 1], opacity: [0.78, 0.55, 0.78] }
            : { scale: 1, opacity: 0.78 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.01 }
            : pose === "celebrate"
            ? { duration: 0.72, repeat: Infinity }
            : { duration: 0.2, repeat: 0 }
        }
      />

      {/* Modular Rig Root (7-Tier Front-to-Back Depth Tree, 3/4 Right-Facing) */}
      <motion.div
        className="relative w-full h-full z-10"
        animate={rootAnimate}
        transition={rootTransition}
      >
        {/* Tier 1 (Deepest): Cape Back Drape (behind legs & torso, follow-through sway) */}
        <motion.img
          src={ASSETS.hero.capeBack}
          alt=""
          draggable={false}
          style={{ transformOrigin: "52% 10%" }}
          className="absolute left-[12%] top-[34%] w-[58%] h-auto object-contain z-10"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: [0, 3, 0], scaleX: 1, scaleY: 1 }
              : pose === "focus"
              ? { x: 0, y: 0, rotate: 2, scaleX: 1, scaleY: 1 }
              : pose === "attack"
              ? { x: -4, y: 0, rotate: [0, -15, 10, 0], scaleX: [1, 1.08, 1], scaleY: 1 }
              : pose === "hurt"
              ? { x: -3, y: 0, rotate: 8, scaleX: 1, scaleY: 1 }
              : { x: 0, y: 0, rotate: [0, -8, 6, 0], scaleX: 1, scaleY: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : isLoopPose
              ? { duration: pose === "celebrate" ? 0.72 : 2.2, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.4, repeat: 0, ease: "easeOut" }
          }
        />

        {/* Tier 2: Legs & Boots (under tunic hem) */}
        <motion.img
          src={ASSETS.hero.legs}
          alt=""
          draggable={false}
          style={{ transformOrigin: "50% 95%" }}
          className="absolute left-[28%] bottom-[3%] w-[44%] h-auto object-contain z-20"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, scaleY: 1, scaleX: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, scaleY: [1, 0.92, 1.03, 1], scaleX: [1, 1.06, 0.98, 1] }
              : { x: 0, y: 0, scaleY: 1, scaleX: 1 }
          }
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.38, repeat: 0 }}
        />

        {/* Tier 3: Far-Camera Arm + Golden Pencil Wand (BEHIND torso) */}
        <motion.img
          src={ASSETS.hero.frontArmWand}
          alt=""
          draggable={false}
          style={{ transformOrigin: "15% 68%" }}
          className="absolute left-[48%] top-[17%] w-[44%] h-auto object-contain z-25"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: [0, -4, 0], scale: 1 }
              : pose === "focus"
              ? { x: 0, y: -2, rotate: -10, scale: 1 }
              : pose === "attack"
              ? { x: 4, y: 2, rotate: [0, -28, 32, 0], scale: [1, 1.08, 1] }
              : pose === "hurt"
              ? { x: -2, y: 4, rotate: 14, scale: 0.96 }
              : { x: 0, y: -4, rotate: [-14, -28, -14], scale: 1.05 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : isLoopPose
              ? { duration: pose === "celebrate" ? 0.72 : 2.2, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.42, repeat: 0, ease: "easeOut" }
          }
        />

        {/* Tier 4: Torso + Static Neck */}
        <motion.img
          src={ASSETS.hero.torso}
          alt=""
          draggable={false}
          style={{ transformOrigin: "50% 90%" }}
          className="absolute left-[31%] top-[32%] w-[37%] h-auto object-contain z-30"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: 0, scaleY: [1, 1.022, 1] }
              : pose === "focus"
              ? { x: 0, y: 0, rotate: 2, scaleY: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, rotate: [0, -6, 8, 0], scaleY: 1 }
              : pose === "hurt"
              ? { x: 0, y: 0, rotate: -7, scaleY: 0.96 }
              : { x: 0, y: 0, rotate: 0, scaleY: [1, 1.04, 1] }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : isLoopPose
              ? { duration: pose === "celebrate" ? 0.72 : 2.2, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.4, repeat: 0, ease: "easeOut" }
          }
        />

        {/* Tier 5: Near-Camera Arm (IN FRONT of torso shoulder) */}
        <motion.img
          src={ASSETS.hero.backArm}
          alt=""
          draggable={false}
          style={{ transformOrigin: "74% 16%" }}
          className="absolute left-[16%] top-[40%] w-[29%] h-auto object-contain z-35"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: [0, -3, 0], scale: 1 }
              : pose === "focus"
              ? { x: 0, y: 0, rotate: -4, scale: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, rotate: [0, 18, -10, 0], scale: 1 }
              : pose === "celebrate"
              ? { x: 0, y: 0, rotate: [0, 22, 10, 22], scale: 1 }
              : { x: 0, y: 0, rotate: 12, scale: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : isLoopPose
              ? { duration: pose === "celebrate" ? 0.72 : 2.2, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.38, repeat: 0, ease: "easeOut" }
          }
        />

        {/* Tier 6: Cape Front Collar + Golden Clasp (IN FRONT of shoulders & torso) */}
        <motion.img
          src={ASSETS.hero.capeCollar}
          alt=""
          draggable={false}
          style={{ transformOrigin: "50% 60%" }}
          className="absolute left-[32%] top-[34%] w-[34%] h-auto object-contain z-40"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1 }
              : pose === "idle"
              ? { x: 0, y: [0, -1, 0], rotate: 0, scale: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, rotate: [0, -4, 5, 0], scale: 1 }
              : { x: 0, y: 0, rotate: 0, scale: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : pose === "idle"
              ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.4, repeat: 0, ease: "easeOut" }
          }
        />

        {/* Tier 7 (Topmost): Head & Sprite-Swap Expressions (over static neck) */}
        <motion.img
          src={HEAD_BY_POSE[pose]}
          alt=""
          draggable={false}
          style={{ transformOrigin: "50% 90%" }}
          className="absolute left-[25%] top-[3%] w-[49%] h-auto object-contain z-50"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1 }
              : pose === "idle"
              ? { x: 0, y: [0, -2, 0], rotate: [0, 1.5, 0], scale: 1 }
              : pose === "focus"
              ? { x: 2, y: 1, rotate: 3, scale: 1 }
              : pose === "attack"
              ? { x: 2, y: [0, -3, 0], rotate: [0, 5, 0], scale: 1.03 }
              : pose === "hurt"
              ? { x: -3, y: 2, rotate: -6, scale: 1 }
              : { x: 0, y: [0, -4, 0], rotate: [0, -3, 3, 0], scale: 1.03 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : isLoopPose
              ? { duration: pose === "celebrate" ? 0.72 : 2.2, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.36, repeat: 0, ease: "easeOut" }
          }
        />
      </motion.div>

      {/* Near-Miss / Long-Word Magic Shield Bubble */}
      {shieldActive && (
        <motion.img
          src={ASSETS.vfx.shieldBubble}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain z-60 opacity-75"
          animate={
            shouldReduceMotion
              ? { scale: 1, opacity: 0.72 }
              : { scale: [0.97, 1.04, 0.97], opacity: [0.68, 0.85, 0.68] }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
          }
        />
      )}
    </div>
  );
};
