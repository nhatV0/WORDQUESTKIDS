import React from "react";
import { motion, useReducedMotion } from "motion/react";

export type HeroPose = "idle" | "attack" | "hurt" | "celebrate";

interface HeroKnightProps {
  pose: HeroPose;
}

export const HeroKnight: React.FC<HeroKnightProps> = ({ pose }) => {
  const reduced = useReducedMotion();

  const bodyVariants = {
    idle: {
      x: 0,
      y: reduced ? 0 : [0, -5, 0],
      transition: { repeat: Infinity, duration: 1.8, ease: "easeInOut" as const },
    },
    attack: {
      x: [0, 75, 0],
      y: [0, -14, 0],
      transition: { duration: 0.45, ease: "easeOut" as const },
    },
    hurt: {
      x: [0, -14, 10, -5, 0],
      transition: { duration: 0.36 },
    },
    celebrate: {
      y: reduced ? 0 : [0, -16, 0],
      transition: { repeat: Infinity, duration: 0.75, ease: "easeOut" as const },
    },
  };

  const swordVariants = {
    idle: { rotate: 0 },
    attack: {
      rotate: [-20, 75, 0],
      transition: { duration: 0.42, ease: "easeOut" as const },
    },
    hurt: { rotate: -18 },
    celebrate: {
      rotate: [-15, 20, -15],
      transition: { repeat: Infinity, duration: 0.6 },
    },
  };

  return (
    <div className="relative w-32 h-36 sm:w-44 sm:h-48 flex items-end justify-center">
      <svg
        viewBox="0 0 200 220"
        className="w-full h-full overflow-visible"
        aria-label="Hiệp sĩ Nhí"
      >
        <motion.ellipse
          cx="100"
          cy="204"
          rx="46"
          ry="10"
          fill="rgba(74, 53, 37, 0.25)"
          style={{ transformOrigin: "100px 204px", transformBox: "view-box" }}
          animate={{
            scaleX: pose === "celebrate" ? [1, 0.8, 1] : 1,
            x: pose === "attack" ? [0, 75, 0] : 0,
          }}
          transition={{
            duration: pose === "attack" ? 0.45 : 0.75,
            repeat: pose === "celebrate" ? Infinity : 0,
          }}
        />

        <motion.g variants={bodyVariants} animate={pose}>
          <path
            d="M66 115 L44 176 Q100 186 156 176 L134 115 Z"
            fill="#F7C331"
            stroke="#4A3525"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          <g id="legs">
            <rect x="74" y="160" width="18" height="36" rx="7" fill="#8C5832" stroke="#4A3525" strokeWidth="4" />
            <rect x="108" y="160" width="18" height="36" rx="7" fill="#8C5832" stroke="#4A3525" strokeWidth="4" />
            <ellipse cx="81" cy="196" rx="13" ry="7" fill="#6E4122" stroke="#4A3525" strokeWidth="4" />
            <ellipse cx="119" cy="196" rx="13" ry="7" fill="#6E4122" stroke="#4A3525" strokeWidth="4" />
          </g>

          <g id="torso">
            <rect x="68" y="108" width="64" height="58" rx="18" fill="#B8C9D9" stroke="#4A3525" strokeWidth="4.5" />
            <path d="M72 136 H128" stroke="#4A3525" strokeWidth="4.5" />
            <rect x="92" y="130" width="16" height="12" rx="3" fill="#F7C331" stroke="#4A3525" strokeWidth="3.5" />
            <path d="M74 146 L126 146 L120 165 L80 165 Z" fill="#5FA8D3" stroke="#4A3525" strokeWidth="4" />
          </g>

          <motion.g
            id="sword-arm"
            style={{ transformOrigin: "62px 120px", transformBox: "view-box" }}
            variants={swordVariants}
            animate={pose}
          >
            <circle cx="62" cy="120" r="13" fill="#DCE6F0" stroke="#4A3525" strokeWidth="4" />
            <polygon
              points="36,36 46,24 56,36 52,102 40,102"
              fill="#EDF4FA"
              stroke="#4A3525"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <line x1="46" y1="34" x2="46" y2="98" stroke="#9BB5CC" strokeWidth="3" />
            <rect x="30" y="100" width="32" height="8" rx="4" fill="#D99B38" stroke="#4A3525" strokeWidth="3.5" />
            <rect x="42" y="108" width="8" height="16" rx="3" fill="#8C5832" stroke="#4A3525" strokeWidth="3.5" />
            <circle cx="46" cy="114" r="9" fill="#8C5832" stroke="#4A3525" strokeWidth="3.5" />
          </motion.g>

          <g id="head">
            <path
              d="M96 24 Q112 4 126 18 Q116 28 104 28 Z"
              fill="#5FA8D3"
              stroke="#4A3525"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <rect x="64" y="46" width="72" height="62" rx="30" fill="#FFE0C2" stroke="#4A3525" strokeWidth="4.5" />
            <path d="M68 62 Q86 46 104 58 Q118 48 132 62" fill="#8C5832" stroke="#4A3525" strokeWidth="4" />
            <path
              d="M56 76 C56 36, 144 36, 144 76 L138 96 L128 96 L128 72 L72 72 L72 96 L62 96 Z"
              fill="#B8C9D9"
              stroke="#4A3525"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <line x1="100" y1="38" x2="100" y2="70" stroke="#4A3525" strokeWidth="4" />

            <g id="face-expressions">
              {pose === "hurt" ? (
                <>
                  <path d="M78 78 L86 86 M86 78 L78 86" stroke="#4A3525" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M114 78 L122 86 M122 78 L114 86" stroke="#4A3525" strokeWidth="3.5" strokeLinecap="round" />
                  <ellipse cx="100" cy="96" rx="6" ry="5" fill="#D64220" stroke="#4A3525" strokeWidth="3" />
                </>
              ) : (
                <>
                  <circle cx="82" cy="82" r="5.5" fill="#4A3525" />
                  <circle cx="80.5" cy="80.5" r="2" fill="#FFFFFF" />
                  <circle cx="118" cy="82" r="5.5" fill="#4A3525" />
                  <circle cx="116.5" cy="80.5" r="2" fill="#FFFFFF" />
                  <circle cx="74" cy="91" r="4.5" fill="#F5A38E" opacity="0.7" />
                  <circle cx="126" cy="91" r="4.5" fill="#F5A38E" opacity="0.7" />
                  {pose === "celebrate" ? (
                    <path d="M90 93 Q100 106 110 93 Z" fill="#D64220" stroke="#4A3525" strokeWidth="3" />
                  ) : (
                    <path d="M91 93 Q100 101 109 93" fill="none" stroke="#4A3525" strokeWidth="3.5" strokeLinecap="round" />
                  )}
                </>
              )}
            </g>
          </g>

          <g id="shield-arm">
            <circle cx="138" cy="120" r="13" fill="#DCE6F0" stroke="#4A3525" strokeWidth="4" />
            <circle cx="144" cy="144" r="26" fill="#DCE6F0" stroke="#4A3525" strokeWidth="4.5" />
            <circle cx="144" cy="144" r="19" fill="#5FA8D3" stroke="#4A3525" strokeWidth="3.5" />
            <polygon
              points="144,131 148,139 157,140 150,146 152,155 144,150 136,155 138,146 131,140 140,139"
              fill="#F7C331"
              stroke="#4A3525"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        </motion.g>
      </svg>
    </div>
  );
};
