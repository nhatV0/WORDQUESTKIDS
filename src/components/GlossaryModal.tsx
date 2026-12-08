import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { BookOpen, Search, X } from "lucide-react";
import { ELEMENTARY_DICTIONARY } from "../data/dictionary";

interface GlossaryModalProps {
  learnedWords: string[];
  onClose: () => void;
}

export const GlossaryModal: React.FC<GlossaryModalProps> = ({
  learnedWords,
  onClose,
}) => {
  const [query, setQuery] = useState("");
  const [onlyLearned, setOnlyLearned] = useState(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const learnedSet = useMemo(() => new Set(learnedWords), [learnedWords]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ELEMENTARY_DICTIONARY.filter((entry) => {
      if (onlyLearned && !learnedSet.has(entry.word)) return false;
      if (!q) return true;
      return (
        entry.word.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        entry.topic.toLowerCase().includes(q)
      );
    });
  }, [query, onlyLearned, learnedSet]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-title"
      className="fixed inset-0 z-50 bg-[#4A3525]/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-2xl w-full max-h-[88dvh] bg-[var(--surface-cream)] border-4 border-[var(--ink-brown)] rounded-3xl p-5 flex flex-col shadow-[0_8px_0_var(--surface-wood-dark)]"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b-3 border-[#E6D7BE]">
          <h2
            id="glossary-title"
            className="font-display font-bold text-xl sm:text-2xl flex items-center gap-2"
          >
            <BookOpen className="w-6 h-6 text-[var(--surface-wood)]" strokeWidth={2.5} />
            Sổ Tay Từ Vựng ({learnedWords.length}/{ELEMENTARY_DICTIONARY.length})
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng sổ tay"
            className="min-h-[48px] min-w-[48px] rounded-xl bg-[#F2E3C6] border-3 border-[var(--ink-brown)] flex items-center justify-center focus-visible:outline-4 focus-visible:outline-[#4A3525] cursor-pointer"
          >
            <X className="w-6 h-6" strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5 my-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-5 h-5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm từ tiếng Anh hoặc nghĩa Việt..."
              className="w-full min-h-[48px] pl-10 pr-3 rounded-xl bg-[var(--surface-tile)] border-3 border-[var(--border-gold)] font-bold text-base focus-visible:outline-4 focus-visible:outline-[#4A3525]"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyLearned((v) => !v)}
            className="min-h-[48px] px-4 rounded-xl bg-[var(--btn-hint)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-sm sm:text-base shadow-[0_3px_0_var(--btn-hint-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] cursor-pointer"
          >
            {onlyLearned ? "Đang xem: Từ đã thu thập" : "Đang xem: Toàn bộ từ điển"}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {filteredEntries.length === 0 ? (
            <div className="py-12 text-center bg-[#F5E8CE] rounded-2xl border-2 border-dashed border-[var(--border-gold)] px-4">
              <p className="font-display font-bold text-lg text-[var(--ink-brown)]">
                {onlyLearned && learnedWords.length === 0
                  ? "Sổ tay chưa có từ nào!"
                  : "Không tìm thấy từ vựng phù hợp."}
              </p>
              <p className="text-sm font-bold text-[var(--ink-muted)] mt-1">
                {onlyLearned && learnedWords.length === 0
                  ? "Hãy vào ải 1 và ghép từ tiếng Anh để thu thập vào sổ tay nhé!"
                  : "Thử đổi từ khóa tìm kiếm hoặc chuyển sang xem toàn bộ từ điển."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredEntries.map((item) => {
                const isCollected = learnedSet.has(item.word);
                return (
                  <div
                    key={item.word}
                    className={`rounded-2xl border-2 p-3 flex items-center justify-between ${
                      isCollected
                        ? "bg-[var(--surface-tile)] border-[var(--border-gold)]"
                        : "bg-[#EFE6D5] border-[#CFC2A8] opacity-85"
                    }`}
                  >
                    <div>
                      <div className="font-display font-bold text-lg">
                        {item.word}
                      </div>
                      <div className="text-sm font-bold text-[var(--ink-muted)]">
                        {item.meaning}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#F5E8CE] text-xs font-extrabold text-[var(--ink-brown)]">
                      Mức {item.level}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
