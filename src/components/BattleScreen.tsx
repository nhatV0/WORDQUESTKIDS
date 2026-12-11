import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Delete,
  Flame,
  Heart,
  Lightbulb,
  Shield,
  Shuffle,
  Skull,
  Sparkles,
  Sword,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import {
  BattlePhase,
  HeroPose,
  LetterTile,
  MonsterPose,
  StageConfig,
  UsedWordRecord,
  ValidationTier,
} from "../types/game";
import {
  generateSafeTray,
  pickBestHintWord,
  validateWord,
} from "../engine/wordEngine";
import { soundFX } from "../engine/sound";
import { HeroKnight } from "./HeroKnight";
import { MonsterActor } from "./MonsterActor";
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

function toLetterTiles(chars: string[], nonce: number): LetterTile[] {
  return chars.map((char, idx) => ({
    id: `tile-${nonce}-${idx}-${char}`,
    char,
  }));
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  stage,
  resetNonce,
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onStageWin,
  onStageLose,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<BattlePhase>("PLAYER_INPUT");
  const [heroPose, setHeroPose] = useState<HeroPose>("idle");
  const [monsterPose, setMonsterPose] = useState<MonsterPose>("idle");

  const [heroHp, setHeroHp] = useState(MAX_HERO_HP);
  const [enemyHp, setEnemyHp] = useState(stage.maxHp);
  const [combo, setCombo] = useState(0);
  const [ultiCharge, setUltiCharge] = useState(0);
  const [nearMissShieldUsed, setNearMissShieldUsed] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [arenaShake, setArenaShake] = useState(false);

  const [tray, setTray] = useState<LetterTile[]>([]);
  const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
  const [usedWords, setUsedWords] = useState<UsedWordRecord[]>([]);
  const [reviewQueue, setReviewQueue] = useState<string[]>([]);

  const [shufflesLeft, setShufflesLeft] = useState(MAX_SHUFFLES);
  const [feedback, setFeedback] = useState<{
    text: string;
    tier: ValidationTier | "HINT" | "ULTI";
  } | null>(null);

  const [projectile, setProjectile] = useState<{
    id: number;
    isTopic: boolean;
  } | null>(null);

  const [hitBurst, setHitBurst] = useState<number | null>(null);
  const [floatingDamage, setFloatingDamage] = useState<{
    id: number;
    amount: number;
    isCritical: boolean;
    label?: string;
  } | null>(null);

  const [heroHitBadge, setHeroHitBadge] = useState<{
    id: number;
    text: string;
    isHeal?: boolean;
    shielded?: boolean;
  } | null>(null);

  const timersRef = useRef<number[]>([]);
  const trayNonceRef = useRef(0);

  const clearAllTimers = useCallback(() => {
    for (const t of timersRef.current) {
      window.clearTimeout(t);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const initTray = useCallback(() => {
    trayNonceRef.current += 1;
    const chars = generateSafeTray(stage.wordLevel);
    setTray(toLetterTiles(chars, trayNonceRef.current));
    setSelectedTileIds([]);
  }, [stage.wordLevel]);

  useEffect(() => {
    clearAllTimers();
    setPhase("PLAYER_INPUT");
    setHeroPose("idle");
    setMonsterPose("idle");
    setHeroHp(MAX_HERO_HP);
    setEnemyHp(stage.maxHp);
    setCombo(0);
    setUltiCharge(0);
    setNearMissShieldUsed(false);
    setShieldActive(false);
    setArenaShake(false);
    setUsedWords([]);
    setReviewQueue([]);
    setShufflesLeft(MAX_SHUFFLES);
    setFeedback(null);
    setProjectile(null);
    setHitBurst(null);
    setFloatingDamage(null);
    setHeroHitBadge(null);
    initTray();

    return () => clearAllTimers();
  }, [stage, resetNonce, initTray, clearAllTimers]);

  const currentWord = useMemo(() => {
    return selectedTileIds
      .map((id) => tray.find((t) => t.id === id)?.char || "")
      .join("");
  }, [selectedTileIds, tray]);

  const usedWordSet = useMemo(
    () => new Set(usedWords.map((w) => w.word)),
    [usedWords]
  );

  // Sync hero focus pose while typing
  useEffect(() => {
    if (phase !== "PLAYER_INPUT") return;
    setHeroPose(selectedTileIds.length > 0 ? "focus" : "idle");
  }, [selectedTileIds.length, phase]);

  const handleTileTap = useCallback(
    (tile: LetterTile) => {
      if (phase !== "PLAYER_INPUT") return;
      if (selectedTileIds.includes(tile.id)) return;
      soundFX.playKey(selectedTileIds.length);
      setSelectedTileIds((prev) => [...prev, tile.id]);
      setFeedback(null);
    },
    [phase, selectedTileIds]
  );

  const handleBackspace = useCallback(() => {
    if (phase !== "PLAYER_INPUT" || selectedTileIds.length === 0) return;
    soundFX.playBackspace();
    setSelectedTileIds((prev) => prev.slice(0, -1));
  }, [phase, selectedTileIds.length]);

  const handleClear = useCallback(() => {
    if (phase !== "PLAYER_INPUT" || selectedTileIds.length === 0) return;
    soundFX.playBackspace();
    setSelectedTileIds([]);
  }, [phase, selectedTileIds.length]);

  const handleShuffle = useCallback(() => {
    if (phase !== "PLAYER_INPUT" || shufflesLeft <= 0) return;
    soundFX.playKey(2);
    setShufflesLeft((s) => s - 1);
    initTray();
    setFeedback({
      text: "Đã đổi khay chữ mới! Bé ghép từ tiếp nhé!",
      tier: "HINT",
    });
  }, [phase, shufflesLeft, initTray]);

  const handleHint = useCallback(() => {
    if (phase !== "PLAYER_INPUT") return;
    const rawChars = tray.map((t) => t.char);
    const hintWord = pickBestHintWord(
      rawChars,
      stage.wordLevel,
      usedWordSet,
      reviewQueue
    );
    if (!hintWord) {
      setFeedback({
        text: "Bé hãy bấm Đổi chữ để lấy khay chữ mới nhé!",
        tier: "HINT",
      });
      return;
    }

    // Highlight first 2 letters in tray as gentle scaffold
    const firstChar = hintWord.word[0];
    const secondChar = hintWord.word[1];
    const pickedIds: string[] = [];
    for (const ch of [firstChar, secondChar]) {
      const found = tray.find(
        (t) => t.char === ch && !pickedIds.includes(t.id)
      );
      if (found) pickedIds.push(found.id);
    }
    if (pickedIds.length > 0) {
      soundFX.playKey(4);
      setSelectedTileIds(pickedIds);
    }
    setFeedback({
      text: `Gợi ý (${hintWord.word.length} chữ): "${hintWord.meaning}" bắt đầu bằng ${firstChar}${secondChar}...`,
      tier: "HINT",
    });
  }, [phase, tray, stage.wordLevel, usedWordSet, reviewQueue]);

  const triggerMonsterCounter = useCallback(
    (hasFiveLetterShield: boolean, nextUsedWords: UsedWordRecord[]) => {
      setPhase("ENEMY_ATTACK");
      setMonsterPose("telegraph");

      schedule(() => {
        const dmg = hasFiveLetterShield
          ? Math.max(2, Math.ceil(stage.enemyAttack / 2))
          : stage.enemyAttack;

        setHeroPose("hurt");
        soundFX.playHurt();
        if (!shouldReduceMotion) {
          setArenaShake(true);
          schedule(() => setArenaShake(false), 260);
        }

        setHeroHitBadge({
          id: Date.now(),
          text: `-${dmg}`,
          shielded: hasFiveLetterShield,
        });

        setHeroHp((prevHp) => {
          const updatedHp = Math.max(0, prevHp - dmg);
          schedule(() => {
            setHeroHitBadge(null);
            setMonsterPose("idle");
            if (updatedHp <= 0) {
              setPhase("DEFEAT");
              soundFX.playDefeat();
              onStageLose(nextUsedWords);
            } else {
              setHeroPose("idle");
              setPhase("PLAYER_INPUT");
            }
          }, 420);
          return updatedHp;
        });
      }, 380);
    },
    [stage.enemyAttack, schedule, shouldReduceMotion, onStageLose]
  );

  const executeHeroStrike = useCallback(
    (
      totalDamage: number,
      isCritical: boolean,
      isTopicSpell: boolean,
      newWordRecord: UsedWordRecord | null,
      ultiGain: number,
      healAmount = 0,
      label?: string
    ) => {
      setPhase("HERO_ATTACK");
      setHeroPose("attack");
      const eventId = Date.now();
      setProjectile({ id: eventId, isTopic: isTopicSpell });

      const nextUsed = newWordRecord ? [...usedWords, newWordRecord] : usedWords;
      if (newWordRecord) {
        setUsedWords(nextUsed);
      }

      if (healAmount > 0) {
        soundFX.playUltimate();
        setHeroHp((hp) => Math.min(MAX_HERO_HP, hp + healAmount));
        setHeroHitBadge({
          id: eventId + 1,
          text: `+${healAmount} HP`,
          isHeal: true,
        });
      } else {
        soundFX.playAttack(isCritical);
      }

      // Impact phase (Hitstop + Knockback)
      schedule(() => {
        setProjectile(null);
        setHitBurst(eventId);
        setMonsterPose("hurt");
        setFloatingDamage({
          id: eventId,
          amount: totalDamage,
          isCritical,
          label,
        });

        if (!shouldReduceMotion) {
          setArenaShake(true);
          schedule(() => setArenaShake(false), 240);
        }

        const nextEnemyHp = Math.max(0, enemyHp - totalDamage);
        setEnemyHp(nextEnemyHp);

        if (healAmount === 0) {
          setUltiCharge((u) => Math.min(100, u + ultiGain));
        }

        schedule(() => {
          setHitBurst(null);
          setFloatingDamage(null);
          setHeroHitBadge(null);

          if (nextEnemyHp <= 0) {
            setMonsterPose("defeat");
            setHeroPose("celebrate");
            setPhase("VICTORY");
            soundFX.playVictory();
            schedule(() => {
              onStageWin(nextUsed, Math.min(MAX_HERO_HP, heroHp + healAmount));
            }, 720);
          } else {
            setMonsterPose("idle");
            setHeroPose("idle");
            setNearMissShieldUsed(false);
            setShieldActive(false);
            initTray();
            setPhase("PLAYER_INPUT");
          }
        }, 520);
      }, 340);
    },
    [
      usedWords,
      enemyHp,
      heroHp,
      schedule,
      shouldReduceMotion,
      initTray,
      onStageWin,
    ]
  );

  const handleSubmitWord = useCallback(() => {
    if (phase !== "PLAYER_INPUT" || currentWord.length === 0) return;

    const result = validateWord(currentWord, usedWordSet);

    if (result.ok && result.entry && result.damage) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const comboMult = 1 + Math.min(nextCombo - 1, 5) * 0.1;
      const finalDamage = Math.round(result.damage * comboMult);
      const isCrit = result.isTargetBonus === true || currentWord.length >= 5;

      const record: UsedWordRecord = {
        word: result.entry.word,
        meaning: result.entry.meaning,
        damage: finalDamage,
        isTargetBonus: result.isTargetBonus,
      };

      setReviewQueue((q) => q.filter((w) => w !== result.entry!.word));
      setFeedback({
        text:
          result.tier === "TARGET"
            ? `Tuyệt vời! "${result.entry.word}" (${result.entry.meaning}) — Sát thương x1.25!`
            : `Hay lắm! "${result.entry.word}" là từ tiếng Anh hợp lệ!`,
        tier: result.tier,
      });

      executeHeroStrike(
        finalDamage,
        isCrit,
        result.tier === "TARGET",
        record,
        result.ultiGain ?? 20,
        0,
        nextCombo >= 2 ? `COMBO x${nextCombo}!` : undefined
      );
      return;
    }

    if (result.tier === "DUPLICATE") {
      soundFX.playNearMiss();
      setFeedback({
        text: result.reason || "Từ này đã dùng rồi!",
        tier: "DUPLICATE",
      });
      setSelectedTileIds([]);
      return;
    }

    if (result.tier === "NEAR_MISS") {
      soundFX.playNearMiss();
      if (result.nearMissTarget) {
        setReviewQueue((q) =>
          q.includes(result.nearMissTarget!.word)
            ? q
            : [...q, result.nearMissTarget!.word]
        );
      }

      if (!nearMissShieldUsed) {
        setNearMissShieldUsed(true);
        setShieldActive(true);
        setFeedback({
          text: `${result.reason} (Khiên Ma Thuật đã đỡ đòn lượt này!)`,
          tier: "NEAR_MISS",
        });
        schedule(() => setShieldActive(false), 1400);
        return;
      }

      setCombo(0);
      setFeedback({
        text: result.reason || "Suýt trúng rồi, thử lại nhé!",
        tier: "NEAR_MISS",
      });
      triggerMonsterCounter(false, usedWords);
      return;
    }

    // INVALID
    soundFX.playInvalid();
    setCombo(0);
    setFeedback({
      text: result.reason || "Chưa đúng từ tiếng Anh, thử lại nhé!",
      tier: "INVALID",
    });
    triggerMonsterCounter(false, usedWords);
  }, [
    phase,
    currentWord,
    usedWordSet,
    combo,
    nearMissShieldUsed,
    usedWords,
    executeHeroStrike,
    triggerMonsterCounter,
    schedule,
  ]);

  const handleUltimate = useCallback(() => {
    if (phase !== "PLAYER_INPUT" || ultiCharge < 100) return;
    setUltiCharge(0);
    setFeedback({
      text: "BÙNG NỔ TỪ VỰNG! Hồi +15 HP và tung đòn sấm sét!",
      tier: "ULTI",
    });
    executeHeroStrike(45, true, true, null, 0, 15, "WORD BURST!");
  }, [phase, ultiCharge, executeHeroStrike]);

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== "PLAYER_INPUT") return;
      if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        handleSubmitWord();
        return;
      }
      if (e.key === " ") {
        e.preventDefault();
        handleShuffle();
        return;
      }
      const upper = e.key.toUpperCase();
      if (/^[A-Z]$/.test(upper)) {
        const available = tray.find(
          (t) => t.char === upper && !selectedTileIds.includes(t.id)
        );
        if (available) {
          handleTileTap(available);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    tray,
    selectedTileIds,
    handleBackspace,
    handleSubmitWord,
    handleShuffle,
    handleTileTap,
  ]);

  const heroHpPct = Math.max(0, Math.round((heroHp / MAX_HERO_HP) * 100));
  const enemyHpPct = Math.max(0, Math.round((enemyHp / stage.maxHp) * 100));

  return (
    <div
      style={{ backgroundImage: `url(${ASSETS.arenaMeadow})` }}
      className="relative min-h-[100dvh] flex flex-col justify-between bg-[#A7D8B8] bg-cover bg-center px-3 sm:px-6 py-3 sm:py-4 overflow-x-clip"
    >
      {/* Subtle readability veil */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#FFF8E7]/15 pointer-events-none"
      />

      {/* Top HUD */}
      <header className="relative z-20 max-w-4xl w-full mx-auto flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToMap}
          aria-label="Quay về bản đồ"
          className="min-h-[52px] min-w-[52px] px-3.5 rounded-2xl bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] font-display font-bold text-sm sm:text-base flex items-center gap-1.5 shadow-[0_4px_0_var(--ink-brown)] hover:bg-[#FFF3D1] active:translate-y-0.5 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
          <span className="hidden sm:inline">Bản Đồ</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="min-h-[48px] px-4 py-1.5 rounded-2xl bg-[var(--surface-wood)] border-3 border-[var(--ink-brown)] text-[#FFF8E7] font-display font-bold text-sm sm:text-lg shadow-[0_4px_0_var(--ink-brown)] flex items-center gap-2">
            {stage.isBoss && <Skull className="w-5 h-5 text-[#F7C331]" />}
            <span>
              ẢI {stage.id}: {stage.name}
            </span>
          </div>

          {combo >= 2 && (
            <motion.div
              initial={shouldReduceMotion ? false : { scale: 0.7 }}
              animate={{ scale: 1 }}
              className="min-h-[44px] px-3 py-1 rounded-2xl bg-[var(--combo-purple)] border-3 border-[var(--ink-brown)] text-white font-display font-bold text-sm sm:text-base flex items-center gap-1 shadow-[0_4px_0_var(--ink-brown)]"
            >
              <Flame className="w-4 h-4 fill-[#FFD447] text-[#FFD447]" />
              <span>x{combo}</span>
            </motion.div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
          className="min-h-[52px] min-w-[52px] rounded-2xl bg-[var(--surface-cream)] border-3 border-[var(--ink-brown)] flex items-center justify-center shadow-[0_4px_0_var(--ink-brown)] hover:bg-[#FFF3D1] active:translate-y-0.5 cursor-pointer"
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
      </header>

      {/* Combat Arena */}
      <motion.main
        animate={
          arenaShake && !shouldReduceMotion
            ? { x: [0, -7, 7, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.24 }}
        className="relative z-10 max-w-4xl w-full mx-auto my-2 sm:my-3 flex flex-col gap-3"
      >
        {/* Health & Ulti Bars */}
        <div className="grid grid-cols-2 gap-3 sm:gap-6 items-start">
          {/* Hero HUD */}
          <div className="bg-[var(--surface-cream)]/95 border-3 border-[var(--ink-brown)] rounded-2xl p-2.5 sm:p-3 shadow-[0_4px_0_var(--surface-wood-dark)]">
            <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold mb-1">
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4 fill-[#D63B28] text-[#4A3525]" />
                HIỆP SĨ
              </span>
              <span>
                {heroHp}/{MAX_HERO_HP}
              </span>
            </div>
            <div className="w-full h-4 bg-[#E6D7B9] rounded-full border-2 border-[var(--ink-brown)] overflow-hidden">
              <div
                style={{ width: `${heroHpPct}%` }}
                className="h-full bg-[var(--hp-hero)] transition-all duration-300"
              />
            </div>
            {/* Ulti Charge Meter */}
            <div className="mt-1.5 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#B87C00] shrink-0" />
              <div className="flex-1 h-2.5 bg-[#E6D7B9] rounded-full border border-[var(--ink-brown)] overflow-hidden">
                <div
                  style={{ width: `${ultiCharge}%` }}
                  className="h-full bg-[var(--ulti-gold)] transition-all duration-300"
                />
              </div>
              <span className="text-[11px] font-extrabold text-[var(--ink-muted)]">
                {ultiCharge}%
              </span>
            </div>
          </div>

          {/* Monster HUD */}
          <div className="bg-[var(--surface-cream)]/95 border-3 border-[var(--ink-brown)] rounded-2xl p-2.5 sm:p-3 shadow-[0_4px_0_var(--surface-wood-dark)]">
            <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold mb-1">
              <span className="truncate">{stage.monsterName}</span>
              <span>
                {enemyHp}/{stage.maxHp}
              </span>
            </div>
            <div className="w-full h-4 bg-[#E6D7B9] rounded-full border-2 border-[var(--ink-brown)] overflow-hidden">
              <div
                style={{ width: `${enemyHpPct}%` }}
                className="h-full bg-[var(--hp-enemy)] transition-all duration-300"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] font-extrabold text-[var(--ink-muted)]">
              <span className="flex items-center gap-1">
                <Sword className="w-3.5 h-3.5 text-[var(--ink-danger)]" />
                Sức đánh: {stage.enemyAttack}
              </span>
              {!nearMissShieldUsed && (
                <span className="flex items-center gap-1 text-[var(--shield-cyan-dark)]">
                  <Shield className="w-3.5 h-3.5" />
                  Khiên sẵn sàng
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actors Stage */}
        <div className="relative min-h-[195px] sm:min-h-[230px] flex items-end justify-between px-2 sm:px-10 pt-4">
          {/* Hero Side */}
          <div className="relative flex flex-col items-center">
            <AnimatePresence>
              {heroHitBadge && (
                <motion.div
                  key={heroHitBadge.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { y: 0, opacity: 0, scale: 0.7 }}
                  animate={{ y: -26, opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`absolute -top-6 z-40 px-3 py-1 rounded-xl border-2 border-[var(--ink-brown)] font-display font-bold text-base shadow-sm ${
                    heroHitBadge.isHeal
                      ? "bg-[#5CB83C] text-white"
                      : "bg-[#D63B28] text-white"
                  }`}
                >
                  {heroHitBadge.text}
                </motion.div>
              )}
            </AnimatePresence>
            <HeroKnight pose={heroPose} shieldActive={shieldActive} combo={combo} size="md" />
          </div>

          {/* Flying Spell Projectile (responsive across mobile & desktop) */}
          <AnimatePresence>
            {projectile && (
              <motion.img
                key={projectile.id}
                src={
                  projectile.isTopic
                    ? ASSETS.vfx.spellTopic
                    : ASSETS.vfx.spellBonus
                }
                alt=""
                initial={
                  shouldReduceMotion
                    ? { opacity: 1, left: "50%", y: 0, rotate: 0, scale: 1 }
                    : {
                        left: "20%",
                        y: 0,
                        rotate: projectile.isTopic ? 0 : -22,
                        scale: 0.75,
                        opacity: 0.95,
                      }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1, left: "66%", y: 0, rotate: 0, scale: 1 }
                    : projectile.isTopic
                    ? { left: "76%", y: -8, rotate: 0, scale: 1.25, opacity: 1 }
                    : {
                        left: ["20%", "48%", "76%"],
                        y: [0, -56, -8],
                        rotate: [-22, 0, 18],
                        scale: [0.75, 1.15, 1.25],
                        opacity: 1,
                      }
                }
                exit={{ opacity: 0, scale: 1.4 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : projectile.isTopic ? 0.33 : 0.36,
                  repeat: 0,
                  ease: projectile.isTopic ? "easeIn" : "easeInOut",
                }}
                className="absolute bottom-24 sm:bottom-28 -translate-x-1/2 w-20 h-20 sm:w-28 sm:h-28 object-contain z-40 pointer-events-none drop-shadow-[0_4px_10px_rgba(255,212,71,0.55)]"
              />
            )}
          </AnimatePresence>

          {/* Monster Side */}
          <div className="relative flex flex-col items-center">
            <AnimatePresence>
              {hitBurst && (
                <motion.img
                  key={hitBurst}
                  src={ASSETS.vfx.hitBurst}
                  alt=""
                  initial={shouldReduceMotion ? { opacity: 1 } : { scale: 0.5, opacity: 0.9 }}
                  animate={{ scale: 1.25, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.22 }}
                  className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-28 object-contain z-30 pointer-events-none"
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {floatingDamage && (
                <motion.div
                  key={floatingDamage.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { y: 10, opacity: 0, scale: 0.7 }}
                  animate={{ y: -32, opacity: 1, scale: floatingDamage.isCritical ? 1.15 : 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute -top-8 z-40 flex flex-col items-center pointer-events-none"
                >
                  {floatingDamage.label && (
                    <span className="px-2 py-0.5 mb-1 rounded-lg bg-[#FFD447] border-2 border-[var(--ink-brown)] font-display font-bold text-xs text-[var(--ink-brown)]">
                      {floatingDamage.label}
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-xl border-2 border-[var(--ink-brown)] font-display font-bold text-lg shadow-md ${
                      floatingDamage.isCritical
                        ? "bg-[#FFD447] text-[var(--ink-brown)]"
                        : "bg-white text-[var(--ink-danger)]"
                    }`}
                  >
                    -{floatingDamage.amount}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <MonsterActor
              type={stage.monsterType}
              name={stage.monsterName}
              pose={monsterPose}
              hpPercent={enemyHpPct}
            />
          </div>
        </div>
      </motion.main>

      {/* Bottom Word Forge & Controls */}
      <section
        aria-label="Bảng ghép từ vựng"
        className="relative z-20 max-w-2xl w-full mx-auto bg-[var(--surface-cream)]/95 border-4 border-[var(--ink-brown)] rounded-3xl p-3 sm:p-4 shadow-[0_6px_0_var(--surface-wood-dark)] flex flex-col gap-3"
      >
        {/* Feedback Banner */}
        <AnimatePresence mode="wait">
          {feedback && (
            <motion.div
              key={feedback.text}
              initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`px-3 py-2 rounded-2xl border-2 border-[var(--ink-brown)] text-center font-bold text-xs sm:text-sm ${
                feedback.tier === "TARGET" || feedback.tier === "ULTI"
                  ? "bg-[#FFF3B0] text-[var(--ink-brown)]"
                  : feedback.tier === "VALID_DICT"
                  ? "bg-[#DCFCE7] text-[var(--ink-success)]"
                  : feedback.tier === "NEAR_MISS" || feedback.tier === "HINT"
                  ? "bg-[#E0F2FE] text-[var(--shield-cyan-dark)]"
                  : "bg-[#FEE2E2] text-[var(--ink-danger)]"
              }`}
            >
              {feedback.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Word Display Slots + Backspace */}
        <div className="flex items-center justify-between gap-2 bg-[#F3E4C6] border-3 border-[var(--border-gold)] rounded-2xl px-3 py-2 min-h-[60px]">
          <div className="flex-1 flex flex-wrap items-center justify-center gap-1.5">
            {selectedTileIds.length === 0 ? (
              <span className="text-sm sm:text-base font-bold text-[var(--ink-muted)]">
                Chạm chữ cái bên dưới hoặc gõ phím để ghép từ...
              </span>
            ) : (
              selectedTileIds.map((id) => {
                const tile = tray.find((t) => t.id === id);
                return (
                  <span
                    key={id}
                    className="w-10 h-11 sm:w-11 sm:h-12 rounded-xl bg-[var(--surface-tile)] border-2 border-[var(--ink-brown)] font-display font-bold text-xl sm:text-2xl flex items-center justify-center shadow-[0_3px_0_var(--border-gold-shadow)]"
                  >
                    {tile?.char}
                  </span>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={handleBackspace}
            onDoubleClick={handleClear}
            disabled={phase !== "PLAYER_INPUT" || selectedTileIds.length === 0}
            aria-label="Xóa một chữ cái"
            className="min-h-[52px] min-w-[52px] rounded-xl bg-[var(--surface-cream)] border-2 border-[var(--ink-brown)] flex items-center justify-center disabled:opacity-45 hover:bg-[#FFF3D1] active:translate-y-0.5 cursor-pointer"
          >
            <Delete className="w-6 h-6" strokeWidth={2.5} />
          </button>
        </div>

        {/* 9 Letter Tiles */}
        <div className="flex flex-wrap justify-center sm:grid sm:grid-cols-9 gap-1.5 sm:gap-2">
          {tray.map((tile) => {
            const isUsed = selectedTileIds.includes(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={isUsed || phase !== "PLAYER_INPUT"}
                onClick={() => handleTileTap(tile)}
                className={`min-w-[52px] min-h-[52px] sm:min-w-0 sm:min-h-[56px] rounded-xl border-3 border-[var(--ink-brown)] font-display font-bold text-lg sm:text-2xl flex items-center justify-center transition-transform cursor-pointer ${
                  isUsed
                    ? "bg-[#D9CEB8] text-[#8F8573] opacity-40 translate-y-1 shadow-none"
                    : "bg-[var(--surface-tile)] text-[var(--ink-brown)] shadow-[0_4px_0_var(--border-gold-shadow)] hover:bg-[#FFF3B0] active:translate-y-0.5"
                }`}
              >
                {tile.char}
              </button>
            );
          })}
        </div>

        {/* Action Buttons (>= 52px) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={phase !== "PLAYER_INPUT"}
            className="min-h-[52px] px-3 rounded-2xl bg-[var(--btn-hint)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 shadow-[0_4px_0_var(--btn-hint-shadow)] disabled:opacity-50 active:translate-y-0.5 cursor-pointer"
          >
            <Lightbulb className="w-5 h-5" strokeWidth={2.5} />
            Gợi Ý
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            disabled={phase !== "PLAYER_INPUT" || shufflesLeft <= 0}
            className="min-h-[52px] px-3 rounded-2xl bg-[var(--btn-shuffle)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 shadow-[0_4px_0_var(--btn-shuffle-shadow)] disabled:opacity-50 active:translate-y-0.5 cursor-pointer"
          >
            <Shuffle className="w-5 h-5" strokeWidth={2.5} />
            Đổi ({shufflesLeft})
          </button>

          {ultiCharge >= 100 ? (
            <button
              type="button"
              onClick={handleUltimate}
              disabled={phase !== "PLAYER_INPUT"}
              className="col-span-2 min-h-[52px] px-4 rounded-2xl bg-[var(--ulti-gold)] text-[var(--ink-brown)] border-3 border-[var(--ink-brown)] font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-[0_4px_0_var(--ulti-gold-shadow)] active:translate-y-0.5 cursor-pointer"
            >
              <Sparkles className="w-5 h-5" strokeWidth={2.5} />
              BÙNG NỔ TỪ VỰNG! (ULTI)
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitWord}
              disabled={phase !== "PLAYER_INPUT" || currentWord.length < 3}
              className="col-span-2 min-h-[52px] px-4 rounded-2xl bg-[var(--btn-attack)] text-white border-3 border-[var(--ink-brown)] font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-[0_4px_0_var(--btn-attack-shadow)] disabled:opacity-50 active:translate-y-0.5 cursor-pointer"
            >
              <Sword className="w-5 h-5" strokeWidth={2.5} />
              Tấn Công!
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
