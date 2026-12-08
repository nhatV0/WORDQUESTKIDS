import React, { useMemo } from "react";
import { motion } from "motion/react";
import { ArrowRight, Compass, Star } from "lucide-react";
import { StageConfig, UsedWordRecord } from "../types/game";
import { HeroKnight } from "./HeroKnight";

interface VictoryModalProps {
  stage: StageConfig;
  stars: number;
  usedWords: UsedWordRecord[];
  hasNextStage: boolean;
  onGoMap: () => void;
  onNextStage: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  stage,
  stars,
  usedWords,
  hasNextStage,
  onGoMap,
  onNextStage,
}) => {
  const uniqueWords = useMemo(() => {
    const map = new Map<string, UsedWordRecord>();
    for (const item of usedWords) {
      if (!map.has(item.word)) {
        map.set(item.word, item);
      }
    }
    return Array.from(map.values());
  }, [usedWords]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      className="fixed inset-0 z-50 bg-[#4A3525]/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="max-w-2xl w-full bg-[var(--surface-cream)] border-4 border-[var(--ink-brown)] rounded-3xl p-5 sm:p-6 shadow-[0_8px_0_var(--surface-wood-dark)] flex flex-col items-center"
      >
        <div className="flex items-end gap-2 -mt-12 mb-2">
          {[1, 2, 3].map((idx) => (
            <motion.div
              key={idx}
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: idx * 0.12, type: "spring", stiffness: 300 }}
              className={idx === 2 ? "-translate-y-2" : ""}
            >
              <Star
                className={`${idx === 2 ? "w-14 h-14" : "w-11 h-11"} ${
                  stars >= idx
                    ? "fill-[#F7C331] text-[var(--ink-brown)] drop-shadow-sm"
                    : "fill-[#D9CEB8] text-[#8F8573]"
                }`}
                strokeWidth={2.5}
              />
            </motion.div>
          ))}
        </div>

        <div className="px-6 py-1.5 rounded-2xl bg-[var(--btn-attack)] border-3 border-[var(--ink-brown)] text-[#FFF8E7] font-display font-bold text-2xl sm:text-3xl shadow-[0_4px_0_var(--ink-brown)]">
          <h2 id="victory-title">CHIẾN THẮNG ẢI {stage.id}!</h2>
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 items-center my-5">
          <div className="flex flex-col items-center">
            <HeroKnight pose="celebrate" />
            <p className="text-sm font-extrabold text-[var(--ink-success)] mt-1">
              Bé đã đánh bại {stage.monsterName}!
            </p>
          </div>

          <div className="bg-[#F3E4C6] border-3 border-[var(--border-gold)] rounded-2xl p-3">
            <h3 className="font-display font-bold text-center text-base bg-[var(--surface-wood)] text-[#FFF8E7] rounded-xl py-1 px-3 mb-2.5 border-2 border-[var(--ink-brown)]">
              TỪ VỰNG BÉ VỪA DÙNG ({uniqueWords.length})
            </h3>
            <ul className="max-h-48 overflow-y-auto space-y-2 pr-1">
              {uniqueWords.map((item) => (
                <li
                  key={item.word}
                  className="bg-[var(--surface-tile)] border-2 border-[var(--border-gold)] rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-display font-bold text-lg leading-tight">
                      {item.word}
                    </div>
                    <div className="text-sm font-bold text-[var(--ink-muted)]">
                      {item.meaning}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#FFF3B0] border-2 border-[var(--border-gold)] font-display font-bold text-xs text-[var(--ink-brown)] shrink-0">
                    {item.damage} dame
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="w-full grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onGoMap}
            className="min-h-[56px] rounded-2xl bg-[var(--btn-hint)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-lg flex items-center justify-center gap-2 shadow-[0_4px_0_var(--btn-hint-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
          >
            <Compass className="w-5 h-5" strokeWidth={2.5} />
            Về Bản Đồ
          </button>

          {hasNextStage ? (
            <button
              type="button"
              onClick={onNextStage}
              className="min-h-[56px] rounded-2xl bg-[var(--btn-success)] text-white border-3 border-[var(--ink-brown)] font-display font-bold text-lg flex items-center justify-center gap-2 shadow-[0_4px_0_var(--btn-success-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
            >
              Ải Tiếp Theo
              <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoMap}
              className="min-h-[56px] rounded-2xl bg-[var(--btn-attack)] text-white border-3 border-[var(--ink-brown)] font-display font-bold text-lg flex items-center justify-center gap-2 shadow-[0_4px_0_var(--btn-attack-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
            >
              Hoàn Thành Hành Trình!
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
