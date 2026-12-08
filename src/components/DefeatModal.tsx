import React, { useMemo } from "react";
import { motion } from "motion/react";
import { Compass, RotateCcw } from "lucide-react";
import { StageConfig, UsedWordRecord } from "../types/game";
import { HeroKnight } from "./HeroKnight";

interface DefeatModalProps {
  stage: StageConfig;
  usedWords: UsedWordRecord[];
  onRetry: () => void;
  onGoMap: () => void;
}

export const DefeatModal: React.FC<DefeatModalProps> = ({
  stage,
  usedWords,
  onRetry,
  onGoMap,
}) => {
  const uniqueWords = useMemo(() => {
    const map = new Map<string, UsedWordRecord>();
    for (const item of usedWords) {
      if (!map.has(item.word)) map.set(item.word, item);
    }
    return Array.from(map.values());
  }, [usedWords]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="defeat-title"
      className="fixed inset-0 z-50 bg-[#4A3525]/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="max-w-2xl w-full bg-[var(--surface-cream)] border-4 border-[var(--ink-brown)] rounded-3xl p-5 sm:p-6 shadow-[0_8px_0_var(--surface-wood-dark)] flex flex-col items-center"
      >
        <div className="px-6 py-1.5 rounded-2xl bg-[var(--surface-wood)] border-3 border-[var(--ink-brown)] text-[#FFF8E7] font-display font-bold text-2xl sm:text-3xl shadow-[0_4px_0_var(--ink-brown)]">
          <h2 id="defeat-title">CỐ LÊN HIỆP SĨ ƠI!</h2>
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 items-center my-5">
          <div className="flex flex-col items-center text-center">
            <HeroKnight pose="hurt" />
            <p className="text-sm font-extrabold text-[var(--ink-muted)] mt-1">
              Mẹo nhỏ: Ghép từ 5 chữ cái để bật Khiên giảm một nửa sát thương của{" "}
              <strong className="text-[var(--ink-brown)]">{stage.monsterName}</strong> nhé!
            </p>
          </div>

          <div className="bg-[#F3E4C6] border-3 border-[var(--border-gold)] rounded-2xl p-3">
            <h3 className="font-display font-bold text-center text-base bg-[var(--surface-wood)] text-[#FFF8E7] rounded-xl py-1 px-3 mb-2.5 border-2 border-[var(--ink-brown)]">
              TỪ BÉ ĐÃ GHÉP ĐƯỢC ({uniqueWords.length})
            </h3>
            {uniqueWords.length === 0 ? (
              <p className="py-6 text-center text-sm font-bold text-[var(--ink-muted)]">
                Hãy bấm Chơi Lại và dùng nút Gợi ý khi cần nhé!
              </p>
            ) : (
              <ul className="max-h-44 overflow-y-auto space-y-2 pr-1">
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
            )}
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

          <button
            type="button"
            onClick={onRetry}
            className="min-h-[56px] rounded-2xl bg-[var(--btn-attack)] text-white border-3 border-[var(--ink-brown)] font-display font-bold text-lg flex items-center justify-center gap-2 shadow-[0_4px_0_var(--btn-attack-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
            Chơi Lại Ải
          </button>
        </div>
      </motion.div>
    </div>
  );
};
