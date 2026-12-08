import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { MonsterType } from "../types/game";

export type MonsterPose = "idle" | "attack" | "hurt" | "defeat";

interface MonsterActorProps {
  type: MonsterType;
  pose: MonsterPose;
}

export const MonsterActor: React.FC<MonsterActorProps> = ({ type, pose }) => {
  const reduced = useReducedMotion();

  const motionVariants = {
    idle: {
      x: 0,
      y: reduced ? 0 : [0, -7, 0],
      scaleY: reduced ? 1 : [1, 1.04, 0.97, 1],
      opacity: 1,
      transition: { repeat: Infinity, duration: 1.6, ease: "easeInOut" as const },
    },
    attack: {
      x: [0, -52, 0],
      y: [0, -10, 0],
      transition: { duration: 0.4, ease: "easeOut" as const },
    },
    hurt: {
      x: [0, 16, -12, 8, 0],
      scale: [1, 0.9, 1.05, 1],
      transition: { duration: 0.38 },
    },
    defeat: {
      scaleY: 0.2,
      scaleX: 1.3,
      opacity: 0,
      y: 45,
      transition: { duration: 0.55, ease: "easeIn" as const },
    },
  };

  return (
    <div className="relative w-32 h-36 sm:w-44 sm:h-48 flex items-end justify-center">
      <svg
        viewBox="0 0 200 220"
        className="w-full h-full overflow-visible"
        aria-label={`Quái vật ${type}`}
      >
        <ellipse cx="100" cy="204" rx="52" ry="11" fill="rgba(74, 53, 37, 0.25)" />

        <motion.g
          style={{ transformOrigin: "100px 200px", transformBox: "view-box" }}
          variants={motionVariants}
          animate={pose}
        >
          {type === "slime" && (
            <g id="monster-slime">
              <path
                d="M44 176 C40 110, 68 84, 100 84 C132 84, 160 110, 156 176 C158 194, 42 194, 44 176 Z"
                fill="#6EDB56"
                stroke="#4A3525"
                strokeWidth="4.5"
              />
              <ellipse cx="78" cy="108" rx="14" ry="7" transform="rotate(-22 78 108)" fill="#C9F7BD" />
            </g>
          )}

          {type === "mushroom" && (
            <g id="monster-mushroom">
              <rect x="66" y="132" width="68" height="62" rx="24" fill="#F9E8CE" stroke="#4A3525" strokeWidth="4.5" />
              <path
                d="M36 134 C36 74, 164 74, 164 134 Z"
                fill="#E85A44"
                stroke="#4A3525"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <circle cx="72" cy="106" r="11" fill="#FFF8E7" />
              <circle cx="128" cy="108" r="10" fill="#FFF8E7" />
              <circle cx="100" cy="92" r="9" fill="#FFF8E7" />
            </g>
          )}

          {type === "bat" && (
            <g id="monster-bat">
              <path
                d="M58 122 L20 96 L28 134 L44 130 L52 144 Z"
                fill="#9A78B8"
                stroke="#4A3525"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M142 122 L180 96 L172 134 L156 130 L148 144 Z"
                fill="#9A78B8"
                stroke="#4A3525"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <circle cx="100" cy="136" r="46" fill="#7D5BA6" stroke="#4A3525" strokeWidth="4.5" />
              <polygon points="66,98 60,68 84,90" fill="#7D5BA6" stroke="#4A3525" strokeWidth="4" strokeLinejoin="round" />
              <polygon points="134,98 140,68 116,90" fill="#7D5BA6" stroke="#4A3525" strokeWidth="4" strokeLinejoin="round" />
            </g>
          )}

          {type === "dragon" && (
            <g id="boss-dragon">
              <path
                d="M54 114 L16 84 L26 128 L52 134 Z"
                fill="#F7C331"
                stroke="#4A3525"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M146 114 L184 84 L174 128 L148 134 Z"
                fill="#F7C331"
                stroke="#4A3525"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <rect x="52" y="66" width="96" height="128" rx="44" fill="#F2992E" stroke="#4A3525" strokeWidth="4.5" />
              <ellipse cx="100" cy="152" rx="30" ry="34" fill="#FCE19C" stroke="#4A3525" strokeWidth="3.5" />
              <polygon points="72,72 60,42 86,66" fill="#FFF8E7" stroke="#4A3525" strokeWidth="4" strokeLinejoin="round" />
              <polygon points="128,72 140,42 114,66" fill="#FFF8E7" stroke="#4A3525" strokeWidth="4" strokeLinejoin="round" />
            </g>
          )}

          <g id="monster-face" transform={type === "dragon" ? "translate(0, -24)" : "translate(0, 12)"}>
            {pose === "hurt" ? (
              <>
                <path d="M74 128 L86 140 M86 128 L74 140" stroke="#4A3525" strokeWidth="4" strokeLinecap="round" />
                <path d="M114 128 L126 140 M126 128 L114 140" stroke="#4A3525" strokeWidth="4" strokeLinecap="round" />
                <circle cx="100" cy="154" r="8" fill="#D64220" stroke="#4A3525" strokeWidth="3.5" />
              </>
            ) : (
              <>
                <circle cx="80" cy="134" r="8" fill="#4A3525" />
                <circle cx="77.5" cy="131.5" r="3" fill="#FFFFFF" />
                <circle cx="120" cy="134" r="8" fill="#4A3525" />
                <circle cx="117.5" cy="131.5" r="3" fill="#FFFFFF" />
                <path
                  d="M88 150 Q100 162 112 150"
                  fill="none"
                  stroke="#4A3525"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        </motion.g>
      </svg>
    </div>
  );
};
