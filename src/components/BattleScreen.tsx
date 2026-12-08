import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Delete,
  Heart,
  Lightbulb,
  Shield,
  Shuffle,
  Skull,
  Sparkles,
  Sword,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  BattlePhase,
  LetterTile,
  StageConfig,
  UsedWordRecord,
  WordEntry,
} from "../types/game";
import {
  calculateWordDamage,
  generateSafeTray,
  lookupWord,
} from "../engine/wordEngine";
import { soundFX } from "../engine/sound";
import { HeroKnight, HeroPose } from "./HeroKnight";
import { MonsterActor, MonsterPose } from "./MonsterActor";
import { ASSETS } from "../utils/assetPath";

interface BattleScreenProps {
  stage: StageConfig;
  resetNonce: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBackToMap: () => void;
  onStageWin: (usedWords: UsedWordRecord[], remainingHeroHp: number) => void;
  onStageLose: (usedWords: UsedWordRecord[]) => void;
}

const MAX_HERO_HP = 100;
const MAX_SHUFFLES = 3;

export const BattleScreen: React.FC<BattleScreenProps> = ({
  stage,
  resetNonce,
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onStageWin,
  onStageLose,
}) => {
  const [phase, setPhase] = useState<BattlePhase>("PLAYER_INPUT");
  const [heroHp, setHeroHp] = useState(MAX_HERO_HP);
  const [enemyHp, setEnemyHp] = useState(stage.maxHp);

  const [tray, setTray] = useState<LetterTile[]>([]);
  const [validWords, setValidWords] = useState<WordEntry[]>([]);
  const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
  const [lastSubmittedWord, setLastSubmittedWord] = useState<string | null>(null);
  const [usedWords, setUsedWords] = useState<UsedWordRecord[]>([]);

  const [shufflesLeft, setShufflesLeft] = useState(MAX_SHUFFLES);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [floatingDamage, setFloatingDamage] = useState<{
    id: number;
    amount: number;
    isCritical: boolean;
  } | null>(null);
  const [heroHitBadge, setHeroHitBadge] = useState<{
    id: number;
    amount: number;
    shielded: boolean;
  } | null>(null);

  const phaseTimerRef = useRef<number | null>(null);
  const enemyDamageTimerRef = useRef<number | null>(null);
  const heroDamageTimerRef = useRef<number | null>(null);

  const clearAllTimers = useCallback(() => {
    if (phaseTimerRef.current) window.clearTimeout(phaseTimerRef.current);
    if (enemyDamageTimerRef.current) window.clearTimeout(enemyDamageTimerRef.current);
    if (heroDamageTimerRef.current) window.clearTimeout(heroDamageTimerRef.current);
    phaseTimerRef.current = null;
    enemyDamageTimerRef.current = null;
    heroDamageTimerRef.current = null;
  }, []);

  const initTray = useCallback(
    (excludeWord: string | null) => {
      const next = generateSafeTray(stage.wordLevel, excludeWord);
      setTray(next.tray);
      setValidWords(next.validWords);
      setSelectedTileIds([]);
    },
    [stage.wordLevel]
  );

  useEffect(() => {
    clearAllTimers();
    setHeroHp(MAX_HERO_HP);
    setEnemyHp(stage.maxHp);
    setPhase("PLAYER_INPUT");
    setLastSubmittedWord(null);
    setUsedWords([]);
    setShufflesLeft(MAX_SHUFFLES);
    setFeedbackMsg(null);
    setFloatingDamage(null);
    setHeroHitBadge(null);
    initTray(null);

    return () => clearAllTimers();
  }, [stage, resetNonce, initTray, clearAllTimers]);

  const currentWord = useMemo(() => {
    return selectedTileIds
      .map((id) => tray.find((t) => t.id === id)?.char || "")
      .join("");
  }, [selectedTileIds, tray]);

  const previewDamage = useMemo(() => {
    if (currentWord.length < 3) return 0;
    return calculateWordDamage(currentWord).damage;
  }, [currentWord]);

  const handleSelectTile = useCallback(
    (tileId: string) => {
      if (phase !== "PLAYER_INPUT") return;
      if (selectedTileIds.includes(tileId)) return;
      setFeedbackMsg(null);
      setSelectedTileIds((prev) => {
        soundFX.playKey(prev.length);
        return [...prev, tileId];
      });
    },
    [phase, selectedTileIds]
  );

  const handleBackspace = useCallback(() => {
    if (phase !== "PLAYER_INPUT" || selectedTileIds.length === 0) return;
    soundFX.playBackspace();
    setFeedbackMsg(null);
    setSelectedTileIds((prev) => prev.slice(0, -1));
  }, [phase, selectedTileIds.length]);

  const handleSubmitAttack = useCallback(() => {
    if (phase !== "PLAYER_INPUT") return;
    const result = lookupWord(currentWord, tray, lastSubmittedWord);

    if (!result.ok) {
      soundFX.playInvalid();
      setFeedbackMsg(result.reason);
      return;
    }

    const { damage, isCritical } = calculateWordDamage(result.entry.word);
    soundFX.playAttack(isCritical);
    setFeedbackMsg(null);
    setPhase("PLAYER_ATTACK");

    const nextEnemyHp = Math.max(0, enemyHp - damage);
    const updatedHistory = [
      ...usedWords,
      { word: result.entry.word, meaning: result.entry.meaning, damage },
    ];

    setFloatingDamage({ id: Date.now(), amount: damage, isCritical });
    if (enemyDamageTimerRef.current) {
      window.clearTimeout(enemyDamageTimerRef.current);
    }
    enemyDamageTimerRef.current = window.setTimeout(() => {
      setFloatingDamage(null);
    }, 650);

    phaseTimerRef.current = window.setTimeout(() => {
      setEnemyHp(nextEnemyHp);
      setUsedWords(updatedHistory);
      setLastSubmittedWord(result.entry.word);

      if (nextEnemyHp <= 0) {
        soundFX.playVictory();
        setPhase("STAGE_WIN");
        phaseTimerRef.current = window.setTimeout(() => {
          onStageWin(updatedHistory, heroHp);
        }, 850);
        return;
      }

      const shielded = result.entry.word.length >= 5;
      const incomingDamage = shielded
        ? Math.max(3, Math.floor(stage.enemyAttack / 2))
        : stage.enemyAttack;
      const nextHeroHp = Math.max(0, heroHp - incomingDamage);

      setPhase("ENEMY_REACT");
      soundFX.playHurt();
      setHeroHitBadge({
        id: Date.now(),
        amount: incomingDamage,
        shielded,
      });

      if (heroDamageTimerRef.current) {
        window.clearTimeout(heroDamageTimerRef.current);
      }
      heroDamageTimerRef.current = window.setTimeout(() => {
        setHeroHitBadge(null);
      }, 650);

      phaseTimerRef.current = window.setTimeout(() => {
        setHeroHp(nextHeroHp);
        if (nextHeroHp <= 0) {
          soundFX.playDefeat();
          setPhase("STAGE_LOSE");
          onStageLose(updatedHistory);
        } else {
          initTray(result.entry.word);
          setPhase("PLAYER_INPUT");
        }
      }, 480);
    }, 450);
  }, [
    phase,
    currentWord,
    tray,
    lastSubmittedWord,
    enemyHp,
    usedWords,
    heroHp,
    stage.enemyAttack,
    initTray,
    onStageWin,
    onStageLose,
  ]);

  const handleHint = () => {
    if (phase !== "PLAYER_INPUT" || validWords.length === 0) return;
    const preferred =
      validWords.find((w) => w.level === stage.wordLevel) || validWords[0];
    const target = preferred.word;
    const firstChar = target[0];
    const targetTile = tray.find((t) => t.char === firstChar);
    if (!targetTile) return;

    setSelectedTileIds([]);
    setTray((prev) =>
      prev.map((t) => ({ ...t, isHinted: t.id === targetTile.id }))
    );
    setFeedbackMsg(
      `Gợi ý: Thử ghép từ ${target.length} chữ bắt đầu bằng "${firstChar}"!`
    );
  };

  const handleShuffle = () => {
    if (phase !== "PLAYER_INPUT" || shufflesLeft <= 0) return;
    soundFX.playKey(2);
    setShufflesLeft((s) => s - 1);
    setFeedbackMsg(null);
    initTray(lastSubmittedWord);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (phase !== "PLAYER_INPUT") return;

      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        const availableTile = tray.find(
          (t) => t.char === key && !selectedTileIds.includes(t.id)
        );
        if (availableTile) {
          handleSelectTile(availableTile.id);
        }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleSubmitAttack();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    tray,
    selectedTileIds,
    handleSelectTile,
    handleBackspace,
    handleSubmitAttack,
  ]);

  const heroPose: HeroPose =
    phase === "PLAYER_ATTACK"
      ? "attack"
      : phase === "ENEMY_REACT" || phase === "STAGE_LOSE"
      ? "hurt"
      : phase === "STAGE_WIN"
      ? "celebrate"
      : "idle";

  const monsterPose: MonsterPose =
    phase === "STAGE_WIN"
      ? "defeat"
      : phase === "PLAYER_ATTACK"
      ? "hurt"
      : phase === "ENEMY_REACT"
      ? "attack"
      : "idle";

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--surface-cream)]">
      <section
        aria-label="Khu vực chiến đấu"
        style={{ backgroundImage: `url(${ASSETS.forestBg})` }}
        className="relative flex-1 min-h-[275px] bg-[#A7D8B8] bg-cover bg-center border-b-4 border-[var(--ink-brown)] px-3 sm:px-4 pt-3 pb-4 flex flex-col justify-between overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#CBEBD6]/20 via-transparent to-[#4A3525]/15 pointer-events-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 z-10">
          <button
            type="button"
            onClick={onBackToMap}
            className="min-h-[48px] px-3.5 rounded-2xl bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] font-display font-bold text-sm sm:text-base flex items-center gap-1.5 shadow-[0_3px_0_var(--ink-brown)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
            Bản đồ
          </button>

          <div className="order-3 sm:order-2 w-full sm:w-auto text-center px-4 py-1.5 rounded-2xl bg-[var(--surface-wood)] border-3 border-[var(--ink-brown)] text-[#FFF8E7] font-display font-bold text-base sm:text-xl shadow-[0_3px_0_var(--ink-brown)]">
            ẢI {stage.id}: {stage.name.toUpperCase()}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
            className="order-2 sm:order-3 min-h-[48px] min-w-[48px] rounded-2xl bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] flex items-center justify-center shadow-[0_3px_0_var(--ink-brown)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-6 h-6" strokeWidth={2.5} />
            ) : (
              <VolumeX
                className="w-6 h-6 text-[var(--ink-muted)]"
                strokeWidth={2.5}
              />
            )}
          </button>
        </div>

        <div className="relative z-10 max-w-4xl w-full mx-auto grid grid-cols-2 gap-3 sm:gap-4 items-end mt-2">
          <div className="relative flex flex-col items-center">
            <div className="w-full max-w-[210px] bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] rounded-2xl p-2 mb-1 shadow-[0_3px_0_var(--ink-brown)]">
              <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold mb-1">
                <span className="flex items-center gap-1">
                  <Heart
                    className="w-4 h-4 fill-[#D64220] text-[#D64220]"
                    strokeWidth={2.5}
                  />
                  HIỆP SĨ
                </span>
                <span>
                  {heroHp}/{MAX_HERO_HP}
                </span>
              </div>
              <div className="w-full h-3.5 bg-[#E6D7BE] rounded-full overflow-hidden border-2 border-[var(--ink-brown)]">
                <div
                  className="h-full bg-[var(--hp-hero)] transition-all duration-300"
                  style={{ width: `${(heroHp / MAX_HERO_HP) * 100}%` }}
                />
              </div>
            </div>

            <AnimatePresence>
              {heroHitBadge && (
                <motion.div
                  key={heroHitBadge.id}
                  initial={{ opacity: 0, y: 10, scale: 0.7 }}
                  animate={{ opacity: 1, y: -32, scale: 1.05 }}
                  exit={{ opacity: 0, y: -48 }}
                  transition={{ duration: 0.5 }}
                  className="absolute top-12 z-20 px-2.5 py-1 rounded-full bg-[var(--surface-wood)] text-[#FFF8E7] font-display font-bold text-sm sm:text-base border-3 border-[var(--ink-brown)] flex items-center gap-1 pointer-events-none"
                >
                  {heroHitBadge.shielded && (
                    <Shield className="w-4 h-4 text-[#F7C331]" strokeWidth={2.5} />
                  )}
                  -{heroHitBadge.amount}
                </motion.div>
              )}
            </AnimatePresence>

            <HeroKnight pose={heroPose} />
          </div>

          <div className="relative flex flex-col items-center">
            <div className="w-full max-w-[220px] bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] rounded-2xl p-2 mb-1 shadow-[0_3px_0_var(--ink-brown)]">
              <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold mb-1">
                <span className="flex items-center gap-1 truncate">
                  <Skull
                    className="w-4 h-4 text-[var(--hp-enemy)] shrink-0"
                    strokeWidth={2.5}
                  />
                  <span className="truncate">{stage.monsterName}</span>
                </span>
                <span className="shrink-0 ml-1">
                  {enemyHp}/{stage.maxHp}
                </span>
              </div>
              <div className="w-full h-3.5 bg-[#E6D7BE] rounded-full overflow-hidden border-2 border-[var(--ink-brown)]">
                <div
                  className="h-full bg-[var(--hp-enemy)] transition-all duration-300"
                  style={{ width: `${(enemyHp / stage.maxHp) * 100}%` }}
                />
              </div>
            </div>

            <AnimatePresence>
              {floatingDamage && (
                <motion.div
                  key={floatingDamage.id}
                  initial={{ opacity: 0, y: 10, scale: 0.6 }}
                  animate={{ opacity: 1, y: -36, scale: 1.12 }}
                  exit={{ opacity: 0, y: -55 }}
                  transition={{ duration: 0.5 }}
                  className="absolute top-12 z-20 px-3 py-1 rounded-full bg-[var(--btn-attack)] text-white font-display font-bold text-base sm:text-xl border-3 border-[var(--ink-brown)] shadow-md pointer-events-none"
                >
                  -{floatingDamage.amount}{" "}
                  {floatingDamage.isCritical ? "CHÍ MẠNG!" : ""}
                </motion.div>
              )}
            </AnimatePresence>

            <MonsterActor type={stage.monsterType} pose={monsterPose} />
          </div>
        </div>
      </section>

      <main className="max-w-3xl w-full mx-auto px-3 sm:px-4 py-4 flex flex-col items-center gap-3">
        <div className="w-full flex flex-col items-center">
          <div className="w-full min-h-[68px] bg-[var(--surface-tile)] border-4 border-[var(--ink-brown)] rounded-2xl px-3 sm:px-4 py-2 flex items-center justify-between shadow-[0_4px_0_var(--border-gold-shadow)]">
            <div className="flex-1 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 min-h-[44px]">
              {currentWord.length === 0 ? (
                <span className="text-[var(--ink-muted)] font-bold text-sm sm:text-lg text-center">
                  Gõ phím hoặc chạm chữ bên dưới để ghép từ...
                </span>
              ) : (
                currentWord.split("").map((ch, idx) => (
                  <motion.span
                    key={`${idx}-${ch}`}
                    initial={{ scale: 0.6, y: 8 }}
                    animate={{ scale: 1, y: 0 }}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#F7C331] border-3 border-[var(--ink-brown)] font-display font-bold text-xl sm:text-3xl flex items-center justify-center shadow-[0_2px_0_var(--ink-brown)]"
                  >
                    {ch}
                  </motion.span>
                ))
              )}
            </div>

            {selectedTileIds.length > 0 && (
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Xóa một chữ cái"
                className="min-h-[48px] min-w-[48px] ml-2 rounded-xl bg-[#F2E3C6] border-3 border-[var(--ink-brown)] flex items-center justify-center focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 cursor-pointer shrink-0"
              >
                <Delete className="w-6 h-6" strokeWidth={2.5} />
              </button>
            )}
          </div>

          <div className="min-h-[28px] mt-1.5 flex items-center justify-center text-center text-xs sm:text-base font-extrabold">
            {feedbackMsg ? (
              <span className="text-[var(--ink-danger)] flex items-center gap-1">
                <Sparkles className="w-4 h-4 shrink-0" /> {feedbackMsg}
              </span>
            ) : currentWord.length >= 3 ? (
              <span className="text-[var(--ink-success)]">
                Độ dài {currentWord.length} chữ — Sát thương:{" "}
                <strong>{previewDamage} dame</strong>
                {currentWord.length >= 5 ? " (+Khiên giảm 50% sát thương!)" : ""}
              </span>
            ) : (
              <span className="text-[var(--ink-muted)]">
                3 chữ = 10 dame | 4 chữ = 16 | 5 chữ = 25 (+Khiên) | 6 chữ = 36
              </span>
            )}
          </div>
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 items-center">
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 justify-items-center bg-[#F5E8CE] p-3 rounded-3xl border-3 border-[var(--border-gold)]">
            {tray.map((tile) => {
              const isUsed = selectedTileIds.includes(tile.id);
              return (
                <motion.button
                  key={tile.id}
                  type="button"
                  disabled={isUsed || phase !== "PLAYER_INPUT"}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleSelectTile(tile.id)}
                  className={`min-w-[56px] w-full max-w-[68px] aspect-square rounded-2xl font-display font-bold text-2xl sm:text-3xl border-3 transition-colors flex items-center justify-center focus-visible:outline-4 focus-visible:outline-[#4A3525] cursor-pointer ${
                    isUsed
                      ? "bg-[#E2D3B7] border-[#BFA988] text-[#87755C] opacity-55 cursor-not-allowed"
                      : tile.isHinted
                      ? "bg-[#FFF3B0] border-[#D97706] text-[var(--ink-brown)] ring-4 ring-[#F7C331] shadow-[0_4px_0_#B87C20]"
                      : "bg-[var(--surface-tile)] border-[var(--border-gold)] text-[var(--ink-brown)] shadow-[0_4px_0_var(--border-gold-shadow)] hover:bg-[#FFF6DC]"
                  }`}
                >
                  {tile.char}
                </motion.button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleHint}
                disabled={phase !== "PLAYER_INPUT"}
                className="min-h-[54px] px-3 rounded-2xl bg-[var(--btn-hint)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-base sm:text-lg flex items-center justify-center gap-1.5 shadow-[0_4px_0_var(--btn-hint-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 disabled:opacity-50 cursor-pointer"
              >
                <Lightbulb className="w-5 h-5" strokeWidth={2.5} />
                Gợi ý
              </button>

              <button
                type="button"
                onClick={handleShuffle}
                disabled={phase !== "PLAYER_INPUT" || shufflesLeft <= 0}
                className="min-h-[54px] px-3 rounded-2xl bg-[var(--btn-shuffle)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-base sm:text-lg flex items-center justify-center gap-1.5 shadow-[0_4px_0_var(--btn-shuffle-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 disabled:opacity-50 cursor-pointer"
              >
                <Shuffle className="w-5 h-5" strokeWidth={2.5} />
                Đổi ({shufflesLeft})
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmitAttack}
              disabled={phase !== "PLAYER_INPUT" || currentWord.length < 3}
              className="min-h-[60px] w-full rounded-2xl bg-[var(--btn-attack)] text-white border-3 border-[var(--ink-brown)] font-display font-bold text-xl sm:text-2xl flex items-center justify-center gap-2 shadow-[0_5px_0_var(--btn-attack-shadow)] focus-visible:outline-4 focus-visible:outline-[#4A3525] active:translate-y-0.5 disabled:opacity-50 cursor-pointer"
            >
              <Sword className="w-6 h-6" strokeWidth={2.5} />
              TẤN CÔNG!
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
