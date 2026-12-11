import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { HeroPose } from "../types/game";
import { ASSETS } from "../utils/assetPath";

interface HeroKnightProps {
  pose: HeroPose;
  shieldActive?: boolean;
  combo?: number;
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
  combo = 0,
  size = "md",
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [isBlinking, setIsBlinking] = useState(false);
  const prevPoseRef = useRef<HeroPose>(pose);

  // Natural randomized eye-blink timer (2.5s - 6.0s, 15% double-blink, 140ms close-open)
  useEffect(() => {
    const canBlink = pose === "idle" || pose === "focus";
    if (shouldReduceMotion || !canBlink) {
      setIsBlinking(false);
      prevPoseRef.current = pose;
      return;
    }

    let cancelled = false;
    const timeouts: number[] = [];

    const triggerSingleBlink = (onDone?: () => void) => {
      setIsBlinking(true);
      const tClose = window.setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(false);
        if (onDone) onDone();
      }, 140);
      timeouts.push(tClose);
    };

    const scheduleNext = () => {
      const waitMs = 2500 + Math.random() * 3500;
      const tWait = window.setTimeout(() => {
        if (cancelled) return;
        const doDouble = Math.random() < 0.15;
        triggerSingleBlink(() => {
          if (cancelled) return;
          if (doDouble) {
            const tDouble = window.setTimeout(() => {
              if (cancelled) return;
              triggerSingleBlink(scheduleNext);
            }, 250);
            timeouts.push(tDouble);
          } else {
            scheduleNext();
          }
        });
      }, waitMs);
      timeouts.push(tWait);
    };

    // Contextual blink when shifting idle -> focus
    if (prevPoseRef.current === "idle" && pose === "focus") {
      triggerSingleBlink(scheduleNext);
    } else {
      scheduleNext();
    }
    prevPoseRef.current = pose;

    return () => {
      cancelled = true;
      for (const id of timeouts) {
        window.clearTimeout(id);
      }
    };
  }, [pose, shouldReduceMotion]);

  const containerClass =
    size === "sm"
      ? "relative w-32 h-36 sm:w-36 sm:h-40 flex items-end justify-center select-none pointer-events-none"
      : "relative w-36 h-44 sm:w-44 sm:h-52 flex items-end justify-center select-none pointer-events-none";

  const isLoopPose = pose === "idle" || pose === "celebrate";
  const auraActive = combo >= 3;
  const showBackAura = auraActive || shieldActive;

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
      {/* Layer 0 (z-0): Grounded oval shadow */}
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

      {/* Layer fx-back (z-[5]): Back Aura / Magic Ground Ring (behind hero) */}
      {showBackAura && (
        <div className="absolute inset-0 z-[5] pointer-events-none">
          {/* Perspective-flattened ground ring anchored at y = 0 */}
          <motion.div
            className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[88%] h-10 rounded-full border-4 ${
              shieldActive
                ? "border-[#38BDF8]/80 bg-[#38BDF8]/20 shadow-[0_0_18px_rgba(56,189,248,0.55)]"
                : "border-[#FFD447]/85 bg-[#FFD447]/20 shadow-[0_0_20px_rgba(255,212,71,0.6)]"
            }`}
            animate={
              shouldReduceMotion
                ? { scaleX: 1, scaleY: 0.4, opacity: 0.7 }
                : {
                    scaleX: [0.94, 1.06, 0.94],
                    scaleY: [0.38, 0.42, 0.38],
                    opacity: [0.55, 0.88, 0.55],
                  }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
            }
          />
          {/* Soft rising energy pillar behind cape/torso */}
          {auraActive && (
            <motion.div
              className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[66%] h-[74%] rounded-t-full bg-gradient-to-t from-[#FFD447]/35 via-[#FFE885]/20 to-transparent blur-md"
              animate={
                shouldReduceMotion
                  ? { scaleY: 1, opacity: 0.5 }
                  : { scaleY: [0.92, 1.06, 0.92], opacity: [0.45, 0.78, 0.45] }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0.01 }
                  : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
              }
            />
          )}
        </div>
      )}

      {/* Modular Rig Root (7-Tier Front-to-Back Depth Tree, 3/4 Right-Facing) */}
      <motion.div
        className="relative w-full h-full z-10"
        animate={rootAnimate}
        transition={rootTransition}
      >
        {/* Tier 1 (Deepest): Cape Back Drape (behind legs & torso, +120ms follow-through lag) */}
        <motion.img
          src={ASSETS.hero.capeBack}
          alt=""
          draggable={false}
          style={{ transformOrigin: "52% 10%" }}
          className="absolute left-[12%] top-[34%] w-[58%] h-auto object-contain z-10"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: [0, 3, 0], scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "focus"
              ? { x: 0, y: 0, rotate: 2, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "attack"
              ? { x: -4, y: 0, rotate: [0, -15, 10, 0], scale: 1, scaleX: [1, 1.08, 1], scaleY: 1 }
              : pose === "hurt"
              ? { x: -3, y: 0, rotate: 8, scale: 1, scaleX: 1, scaleY: 1 }
              : { x: 0, y: 0, rotate: [0, -8, 6, 0], scale: 1, scaleX: 1, scaleY: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : pose === "idle"
              ? { duration: 2.2, delay: 0.12, repeat: Infinity, ease: "easeInOut" }
              : pose === "celebrate"
              ? { duration: 0.72, delay: 0.08, repeat: Infinity, ease: "easeInOut" }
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
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleY: 1, scaleX: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleY: [1, 0.92, 1.03, 1], scaleX: [1, 1.06, 0.98, 1] }
              : { x: 0, y: 0, rotate: 0, scale: 1, scaleY: 1, scaleX: 1 }
          }
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.38, repeat: 0 }}
        />

        {/* Tier 3: Far-Camera Arm + Golden Pencil Wand (BEHIND torso, locked to upper shoulder socket) */}
        <motion.img
          src={ASSETS.hero.frontArmWand}
          alt=""
          draggable={false}
          style={{ transformOrigin: "15% 68%" }}
          className="absolute left-[51%] top-[4%] w-[42%] h-auto object-contain z-[25]"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: [0, -3.5, 0], scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "focus"
              ? { x: 0, y: -2, rotate: -10, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "attack"
              ? { x: 4, y: 2, rotate: [0, -26, 32, 0], scale: [1, 1.06, 1.08, 1], scaleX: 1, scaleY: 1 }
              : pose === "hurt"
              ? { x: -2, y: 4, rotate: 14, scale: 0.96, scaleX: 1, scaleY: 1 }
              : { x: 0, y: -4, rotate: [-14, -26, -14], scale: 1.04, scaleX: 1, scaleY: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : isLoopPose
              ? { duration: pose === "celebrate" ? 0.72 : 2.2, repeat: Infinity, ease: "easeInOut" }
              : pose === "attack"
              ? { duration: 0.44, times: [0, 0.28, 0.52, 1], repeat: 0, ease: "easeOut" }
              : { duration: 0.4, repeat: 0, ease: "easeOut" }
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
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: [1, 1.022, 1] }
              : pose === "focus"
              ? { x: 0, y: 0, rotate: 2, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, rotate: [0, -6, 8, 0], scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "hurt"
              ? { x: 0, y: 0, rotate: -7, scale: 1, scaleX: 1, scaleY: 0.96 }
              : { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: [1, 1.04, 1] }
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
          className="absolute left-[16%] top-[40%] w-[29%] h-auto object-contain z-[35]"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: 0, rotate: [0, -3, 0], scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "focus"
              ? { x: 0, y: 0, rotate: -4, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, rotate: [0, 18, -10, 0], scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "celebrate"
              ? { x: 0, y: 0, rotate: [0, 22, 10, 22], scale: 1, scaleX: 1, scaleY: 1 }
              : { x: 0, y: 0, rotate: 12, scale: 1, scaleX: 1, scaleY: 1 }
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
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: [0, -1, 0], rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "attack"
              ? { x: 0, y: 0, rotate: [0, -4, 5, 0], scale: 1, scaleX: 1, scaleY: 1 }
              : { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : pose === "idle"
              ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.4, repeat: 0, ease: "easeOut" }
          }
        />

        {/* Tier 7 (Topmost): Head & Sprite-Swap Expressions (+60ms follow-through + natural blink) */}
        <motion.div
          style={{ transformOrigin: "50% 90%" }}
          className="absolute left-[25%] top-[3%] w-[49%] z-50"
          animate={
            shouldReduceMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "idle"
              ? { x: 0, y: [0, -2, 0], rotate: [0, 1.5, 0], scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "focus"
              ? { x: 2, y: 1, rotate: 3, scale: 1, scaleX: 1, scaleY: 1 }
              : pose === "attack"
              ? { x: 2, y: [0, -3, 0], rotate: [0, 5, 0], scale: 1.03, scaleX: 1, scaleY: 1 }
              : pose === "hurt"
              ? { x: -3, y: 2, rotate: -6, scale: 1, scaleX: 1, scaleY: 1 }
              : { x: 0, y: [0, -4, 0], rotate: [0, -3, 3, 0], scale: 1.03, scaleX: 1, scaleY: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : pose === "idle"
              ? { duration: 2.2, delay: 0.06, repeat: Infinity, ease: "easeInOut" }
              : pose === "celebrate"
              ? { duration: 0.72, delay: 0.05, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.36, repeat: 0, ease: "easeOut" }
          }
        >
          <img
            src={HEAD_BY_POSE[pose]}
            alt=""
            draggable={false}
            className="w-full h-auto object-contain block"
          />
          {/* Subtle eyelid blink overlay synced to head socket (140ms) */}
          {isBlinking && !shouldReduceMotion && (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <ellipse cx="50.5" cy="57" rx="9.5" ry="8" fill="#F6C7A3" />
              <path
                d="M42 58 Q50.5 62.5 59 58"
                stroke="#4A2C1D"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="75.5" cy="56" rx="8.5" ry="7.5" fill="#F6C7A3" />
              <path
                d="M68 57 Q75.5 61.5 83 57"
                stroke="#4A2C1D"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          )}
        </motion.div>
      </motion.div>

      {/* Layer fx-front (z-[60]): Front Aura Sparkles & Semi-transparent Shield (face stays clear) */}
      {auraActive && !shouldReduceMotion && (
        <div className="absolute inset-0 z-[60] pointer-events-none overflow-visible">
          {[
            { left: "18%", delay: 0 },
            { left: "52%", delay: 0.55 },
            { left: "80%", delay: 1.05 },
          ].map((dot, idx) => (
            <motion.span
              key={idx}
              style={{ left: dot.left }}
              className="absolute bottom-6 w-2 h-2 rounded-full bg-[#FFF3B0] shadow-[0_0_8px_#FFD447]"
              animate={{ y: [0, -56], opacity: [0, 0.95, 0], scale: [0.6, 1.15, 0.5] }}
              transition={{
                duration: 1.45,
                delay: dot.delay,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      )}

      {shieldActive && (
        <motion.img
          src={ASSETS.vfx.shieldBubble}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain z-[60] opacity-65"
          animate={
            shouldReduceMotion
              ? { scale: 1, opacity: 0.62 }
              : { scale: [0.97, 1.04, 0.97], opacity: [0.55, 0.74, 0.55] }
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
