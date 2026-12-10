import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { MonsterPose, MonsterType } from "../types/game";
import { ASSETS } from "../utils/assetPath";

interface MonsterActorProps {
  type: MonsterType;
  name: string;
  pose: MonsterPose;
  hpPercent: number;
}

const LEGACY_SPRITE: Record<Exclude<MonsterType, "slime">, string> = {
  mushroom: ASSETS.monster.mushroom,
  bat: ASSETS.monster.bat,
  dragon: ASSETS.monster.dragon,
};

function getSlimeSprite(pose: MonsterPose, hpPercent: number): string {
  if (pose === "hurt") return ASSETS.monster.slimeHurt;
  if (pose === "telegraph") return ASSETS.monster.slimeTelegraph;
  if (pose === "low_hp" || pose === "defeat" || hpPercent < 30) {
    return ASSETS.monster.slimeLowHp;
  }
  return ASSETS.monster.slimeIdle;
}

export const MonsterActor: React.FC<MonsterActorProps> = ({
  type,
  name,
  pose,
  hpPercent,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const effectivePose: MonsterPose =
    pose === "idle" && hpPercent > 0 && hpPercent < 30 ? "low_hp" : pose;

  const spriteSrc =
    type === "slime"
      ? getSlimeSprite(effectivePose, hpPercent)
      : LEGACY_SPRITE[type];

  const isLowHp = hpPercent > 0 && hpPercent < 30;
  const isDefeat = effectivePose === "defeat";
  const isLoopPose = effectivePose === "idle" || effectivePose === "low_hp";

  const bodyAnimate = shouldReduceMotion
    ? {
        x: 0,
        y: isDefeat ? 10 : 0,
        rotate: 0,
        scaleX: 1,
        scaleY: isDefeat ? 0.85 : 1,
        opacity: isDefeat ? 0.55 : 1,
      }
    : isDefeat
    ? {
        x: 0,
        y: 16,
        rotate: -8,
        scaleX: 1.08,
        scaleY: 0.78,
        opacity: 0.5,
      }
    : effectivePose === "hurt"
    ? {
        x: [0, 22, -10, 12, 0],
        y: [0, -10, 4, 0],
        rotate: [0, 10, -5, 0],
        scaleX: [1, 0.88, 1.08, 1],
        scaleY: [1, 1.1, 0.92, 1],
        opacity: 1,
      }
    : effectivePose === "telegraph"
    ? {
        x: [0, 10, -24, 0],
        y: [0, 4, -12, 0],
        rotate: [0, 5, -8, 0],
        scaleX: [1, 1.06, 0.95, 1],
        scaleY: [1, 0.94, 1.06, 1],
        opacity: 1,
      }
    : effectivePose === "low_hp"
    ? {
        x: [0, -2, 2, 0],
        y: [0, 3, 0],
        rotate: [0, -1.5, 1.5, 0],
        scaleX: [1, 1.04, 1],
        scaleY: [1, 0.95, 1],
        opacity: 1,
      }
    : {
        x: 0,
        y: type === "bat" ? [0, -10, 0] : [0, -6, 0],
        rotate: 0,
        scaleX: [1, 1.03, 1],
        scaleY: [1, 0.97, 1],
        opacity: 1,
      };

  const bodyTransition = shouldReduceMotion
    ? { duration: 0.01 }
    : isDefeat
    ? { duration: 0.45, repeat: 0, ease: "easeOut" as const }
    : effectivePose === "hurt"
    ? { duration: 0.38, repeat: 0, ease: "easeOut" as const }
    : effectivePose === "telegraph"
    ? { duration: 0.42, repeat: 0, ease: "easeInOut" as const }
    : isLoopPose
    ? {
        duration: isLowHp ? 1.2 : 2.1,
        repeat: Infinity,
        ease: "easeInOut" as const,
      }
    : { duration: 0.2, repeat: 0 };

  return (
    <div className="relative w-36 h-44 sm:w-44 sm:h-52 flex items-end justify-center select-none pointer-events-none">
      {/* Grounded Shadow */}
      <motion.img
        src={ASSETS.monster.slimeShadow}
        alt=""
        draggable={false}
        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[82%] h-auto object-contain z-0"
        animate={
          shouldReduceMotion
            ? { scale: 1, opacity: 0.72 }
            : effectivePose === "idle"
            ? { scale: [1, 0.94, 1], opacity: [0.75, 0.62, 0.75] }
            : { scale: 1, opacity: 0.75 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.01 }
            : effectivePose === "idle"
            ? { duration: 2.1, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.2, repeat: 0 }
        }
      />

      {/* Monster Body Sprite */}
      <motion.img
        src={spriteSrc}
        alt={name}
        draggable={false}
        style={{
          transformOrigin: "50% 92%",
          filter:
            effectivePose === "hurt"
              ? "brightness(1.25) saturate(1.15)"
              : isLowHp
              ? "drop-shadow(0 0 8px rgba(214,59,40,0.4))"
              : undefined,
        }}
        className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 object-contain drop-shadow-[0_6px_8px_rgba(74,53,37,0.22)]"
        animate={bodyAnimate}
        transition={bodyTransition}
      />

      {/* Falling / Bouncing Crown Prop on Slime Defeat */}
      {type === "slime" && isDefeat && (
        <motion.img
          src={ASSETS.monster.slimeCrown}
          alt=""
          draggable={false}
          className="absolute bottom-2 right-2 w-12 h-12 sm:w-14 sm:h-14 object-contain z-20"
          initial={shouldReduceMotion ? { opacity: 1 } : { y: -90, rotate: -20, opacity: 0 }}
          animate={
            shouldReduceMotion
              ? { y: 0, rotate: 24, opacity: 1 }
              : { y: [0, -14, 0], rotate: 26, opacity: 1 }
          }
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.55, repeat: 0, ease: "easeOut" }}
        />
      )}
    </div>
  );
};
