import React, { useState } from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  Crown,
  Lock,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SaveData, StageConfig } from "../types/game";
import { STAGES } from "../data/stages";
import { HeroKnight } from "./HeroKnight";
import { ASSETS } from "../utils/assetPath";

interface MapScreenProps {
  saveData: SaveData;
  selectedStageId: number;
  onSelectStage: (stageId: number) => void;
  onPlayStage: (stage: StageConfig) => void;
  onOpenGlossary: () => void;
  onToggleSound: () => void;
  onResetProgress: () => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({
  saveData,
  selectedStageId,
  onSelectStage,
  onPlayStage,
  onOpenGlossary,
  onToggleSound,
  onResetProgress,
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const totalStars = Object.values(saveData.completedStages).reduce(
    (sum, item) => sum + item.stars,
    0
  );
  const maxStars = STAGES.length * 3;
  const activeStage =
    STAGES.find((s) => s.id === selectedStageId) || STAGES[0];

  return (
    <div
      style={{ backgroundImage: `url(${ASSETS.forestBg})` }}
      className="relative min-h-[100dvh] flex flex-col justify-between bg-[#A7D8B8] bg-cover bg-center px-4 py-4"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#FFF8E7]/20 pointer-events-none"
      />
      <header className="relative z-10 max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="min-h-[52px] px-4 rounded-2xl bg-[var(--surface-wood)] border-3 border-[var(--ink-brown)] text-[#FFF8E7] font-display font-bold text-base sm:text-lg flex items-center gap-2 shadow-[0_4px_0_var(--ink-brown)]">
          <Star
            className="w-6 h-6 fill-[#F7C331] text-[#4A3525]"
            strokeWidth={2.5}
          />
          <span>
            SAO: {totalStars}/{maxStars}
          </span>
        </div>

        <h1 className="px-6 py-2.5 rounded-2xl bg-[var(--surface-wood)] border-3 border-[var(--ink-brown)] text-[#FFF8E7] font-display font-bold text-xl sm:text-2xl tracking-wide shadow-[0_4px_0_var(--ink-brown)]">
          BẢN ĐỒ PHIÊU LƯU
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            aria-label="Chơi lại từ đầu"
            title="Chơi lại từ đầu"
            className="min-h-[52px] min-w-[52px] px-3 rounded-2xl bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] font-display font-bold text-sm flex items-center justify-center gap-1.5 shadow-[0_4px_0_var(--ink-brown)] hover:bg-[#FFF3D1] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
            <span className="hidden sm:inline">Chơi lại</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={saveData.soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
            className="min-h-[52px] min-w-[52px] rounded-2xl bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] flex items-center justify-center shadow-[0_4px_0_var(--ink-brown)] hover:bg-[#FFF3D1] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
          >
            {saveData.soundEnabled ? (
              <Volume2 className="w-6 h-6" strokeWidth={2.5} />
            ) : (
              <VolumeX
                className="w-6 h-6 text-[var(--ink-muted)]"
                strokeWidth={2.5}
              />
            )}
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl w-full mx-auto my-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] gap-5 items-center">
        <section
          aria-label="Thông tin ải đang chọn"
          className="bg-[var(--surface-cream)] border-4 border-[var(--ink-brown)] rounded-3xl p-4 flex flex-col items-center text-center shadow-[0_6px_0_var(--surface-wood-dark)]"
        >
          <span className="px-3 py-1 rounded-full bg-[#F7C331] border-2 border-[var(--ink-brown)] font-display font-bold text-sm">
            {activeStage.isBoss ? "ẢI TRÙM BOSS" : `ẢI ${activeStage.id} / 12`}
          </span>

          <div className="-my-2">
            <HeroKnight pose="idle" />
          </div>

          <h2 className="font-display font-bold text-2xl mt-1">
            {activeStage.name}
          </h2>
          <p className="text-[var(--ink-muted)] font-bold text-sm sm:text-base mt-1">
            Đối thủ: <strong className="text-[var(--ink-brown)]">{activeStage.monsterName}</strong> — HP {activeStage.maxHp}
          </p>
          <p className="text-xs sm:text-sm font-bold text-[var(--ink-success)] mt-1">
            Cấp từ vựng: Mức {activeStage.wordLevel} (
            {activeStage.wordLevel === 1
              ? "3-4 chữ cái"
              : activeStage.wordLevel === 2
              ? "4-5 chữ cái"
              : "5-6 chữ cái"}
            )
          </p>
        </section>

        <section
          aria-label="Danh sách 12 ải"
          className="bg-[#FFF8E7]/90 border-4 border-[var(--ink-brown)] rounded-3xl p-4 sm:p-6 shadow-[0_6px_0_var(--surface-wood-dark)]"
        >
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
            {STAGES.map((stage) => {
              const isUnlocked = stage.id <= saveData.unlockedStage;
              const record = saveData.completedStages[stage.id];
              const isSelected = stage.id === activeStage.id;

              return (
                <motion.button
                  key={stage.id}
                  type="button"
                  disabled={!isUnlocked}
                  whileHover={isUnlocked ? { scale: 1.04 } : undefined}
                  whileTap={isUnlocked ? { scale: 0.96 } : undefined}
                  onClick={() => onSelectStage(stage.id)}
                  aria-label={`Ải ${stage.id}: ${stage.name}${
                    isUnlocked ? "" : " (Chưa mở khóa)"
                  }`}
                  className={`relative min-h-[88px] rounded-2xl border-3 p-2 flex flex-col items-center justify-center transition-colors focus-visible:outline-4 focus-visible:outline-[#4A3525] ${
                    !isUnlocked
                      ? "bg-[#D5CEBE] border-[#8F8573] text-[#787061] cursor-not-allowed"
                      : isSelected
                      ? "bg-[#FFE27A] border-[var(--ink-brown)] ring-4 ring-[var(--btn-attack)] shadow-[0_5px_0_var(--border-gold-shadow)] cursor-pointer"
                      : record
                      ? "bg-[#FCE19C] border-[var(--ink-brown)] shadow-[0_4px_0_var(--border-gold-shadow)] hover:bg-[#FFE9AA] cursor-pointer"
                      : "bg-[var(--surface-tile)] border-[var(--ink-brown)] shadow-[0_4px_0_var(--border-gold-shadow)] hover:bg-[#FFF3D1] cursor-pointer"
                  }`}
                >
                  {stage.isBoss && (
                    <Crown
                      className={`w-5 h-5 mb-0.5 ${
                        isUnlocked
                          ? "fill-[#F7C331] text-[var(--ink-brown)]"
                          : "text-[#787061]"
                      }`}
                      strokeWidth={2.5}
                    />
                  )}

                  <span className="font-display font-bold text-2xl leading-none">
                    {stage.id}
                  </span>

                  <div className="mt-1.5 flex items-center gap-0.5">
                    {!isUnlocked ? (
                      <Lock className="w-4 h-4" strokeWidth={2.5} />
                    ) : (
                      [1, 2, 3].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${
                            record && record.stars >= idx
                              ? "fill-[#F7C331] text-[var(--ink-brown)]"
                              : "fill-[#E6D7BE] text-[#9E8B70]"
                          }`}
                          strokeWidth={2.5}
                        />
                      ))
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="relative z-10 max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onOpenGlossary}
          className="min-h-[58px] px-6 rounded-2xl bg-[var(--surface-wood)] text-[#FFF8E7] border-3 border-[var(--ink-brown)] font-display font-bold text-lg flex items-center gap-2.5 shadow-[0_5px_0_var(--ink-brown)] hover:brightness-105 focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
        >
          <BookOpen className="w-6 h-6" strokeWidth={2.5} />
          Sổ Tay Từ Vựng ({saveData.learnedWords.length})
        </button>

        <button
          type="button"
          onClick={() => onPlayStage(activeStage)}
          className="min-h-[60px] px-10 rounded-2xl bg-[var(--btn-attack)] text-white border-3 border-[var(--ink-brown)] font-display font-bold text-2xl flex items-center gap-2.5 shadow-[0_5px_0_var(--btn-attack-shadow)] hover:brightness-105 focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
        >
          CHƠI ẢI {activeStage.id}
          <Play className="w-6 h-6 fill-white" strokeWidth={2.5} />
        </button>
      </footer>

      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-[#4A3525]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full bg-[var(--surface-cream)] border-4 border-[var(--ink-brown)] rounded-3xl p-5 shadow-[0_8px_0_var(--surface-wood-dark)] text-center">
            <h2
              id="reset-dialog-title"
              className="font-display font-bold text-2xl text-[var(--ink-brown)]"
            >
              Chơi lại từ đầu?
            </h2>
            <p className="mt-2 text-sm sm:text-base font-bold text-[var(--ink-muted)]">
              Toàn bộ số sao, các ải đã mở khóa và sổ tay từ vựng trên máy này sẽ được đặt về Ải 1.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[52px] rounded-2xl bg-[var(--surface-tile)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-base shadow-[0_4px_0_var(--border-gold-shadow)] active:translate-y-0.5 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  onResetProgress();
                }}
                className="min-h-[52px] rounded-2xl bg-[var(--btn-attack)] text-white border-3 border-[var(--ink-brown)] font-display font-bold text-base shadow-[0_4px_0_var(--btn-attack-shadow)] active:translate-y-0.5 cursor-pointer"
              >
                Xóa & Chơi lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
