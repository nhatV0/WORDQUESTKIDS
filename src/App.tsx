import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { SaveData, StageConfig, UsedWordRecord } from "./types/game";
import { STAGES } from "./data/stages";
import { loadSaveData, persistSaveData, resetSaveData } from "./engine/storage";
import { soundFX } from "./engine/sound";
import { preloadGameAssets } from "./utils/assetPath";
import { MapScreen } from "./components/MapScreen";
import { BattleScreen } from "./components/BattleScreen";
import { VictoryModal } from "./components/VictoryModal";
import { DefeatModal } from "./components/DefeatModal";
import { GlossaryModal } from "./components/GlossaryModal";

type ActiveScreen = "MAP" | "BATTLE";

interface VictoryResult {
  stage: StageConfig;
  stars: number;
  usedWords: UsedWordRecord[];
}

interface DefeatResult {
  stage: StageConfig;
  usedWords: UsedWordRecord[];
}

export function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<ActiveScreen>("MAP");
  const [selectedStageId, setSelectedStageId] = useState<number>(
    saveData.unlockedStage
  );
  const [activeStage, setActiveStage] = useState<StageConfig>(STAGES[0]);
  const [battleResetNonce, setBattleResetNonce] = useState(0);
  const [victoryResult, setVictoryResult] = useState<VictoryResult | null>(null);
  const [defeatResult, setDefeatResult] = useState<DefeatResult | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  useEffect(() => {
    preloadGameAssets();
  }, []);

  // Automatically reload once when a newly deployed GitHub Pages Service Worker takes control
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    let refreshing = false;
    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange
      );
    };
  }, []);

  useEffect(() => {
    soundFX.enabled = saveData.soundEnabled;
    persistSaveData(saveData);
  }, [saveData]);

  const handleToggleSound = useCallback(() => {
    setSaveData((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = resetSaveData();
    setSaveData(fresh);
    setSelectedStageId(1);
    setActiveStage(STAGES[0]);
    setVictoryResult(null);
    setDefeatResult(null);
    setScreen("MAP");
  }, []);

  const handlePlayStage = useCallback((stage: StageConfig) => {
    setVictoryResult(null);
    setDefeatResult(null);
    setActiveStage(stage);
    setBattleResetNonce((n) => n + 1);
    setScreen("BATTLE");
  }, []);

  const handleStageWin = useCallback(
    (usedWords: UsedWordRecord[], remainingHeroHp: number) => {
      const hasLongWord = usedWords.some((item) => item.word.length >= 5);
      const stars =
        remainingHeroHp >= 65 || hasLongWord
          ? 3
          : remainingHeroHp >= 35
          ? 2
          : 1;

      setSaveData((prev) => {
        const existing = prev.completedStages[activeStage.id];
        const bestStars = existing ? Math.max(existing.stars, stars) : stars;
        const newLearned = Array.from(
          new Set([...prev.learnedWords, ...usedWords.map((w) => w.word)])
        );
        const nextUnlocked = Math.min(
          STAGES.length,
          Math.max(prev.unlockedStage, activeStage.id + 1)
        );

        return {
          ...prev,
          unlockedStage: nextUnlocked,
          completedStages: {
            ...prev.completedStages,
            [activeStage.id]: {
              stars: bestStars,
              bestWords: usedWords.slice(0, 5).map((w) => w.word),
            },
          },
          learnedWords: newLearned,
        };
      });

      setVictoryResult({ stage: activeStage, stars, usedWords });
    },
    [activeStage]
  );

  const handleStageLose = useCallback(
    (usedWords: UsedWordRecord[]) => {
      if (usedWords.length > 0) {
        setSaveData((prev) => ({
          ...prev,
          learnedWords: Array.from(
            new Set([...prev.learnedWords, ...usedWords.map((w) => w.word)])
          ),
        }));
      }
      setDefeatResult({ stage: activeStage, usedWords });
    },
    [activeStage]
  );

  const handleNextStage = useCallback(() => {
    const nextStage = STAGES.find((s) => s.id === activeStage.id + 1);
    if (nextStage) {
      setSelectedStageId(nextStage.id);
      handlePlayStage(nextStage);
    } else {
      setVictoryResult(null);
      setScreen("MAP");
    }
  }, [activeStage.id, handlePlayStage]);

  const handleBackToMap = useCallback(() => {
    setVictoryResult(null);
    setDefeatResult(null);
    setScreen("MAP");
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {screen === "MAP" ? (
        <MapScreen
          saveData={saveData}
          selectedStageId={selectedStageId}
          onSelectStage={setSelectedStageId}
          onPlayStage={handlePlayStage}
          onOpenGlossary={() => setGlossaryOpen(true)}
          onToggleSound={handleToggleSound}
          onResetProgress={handleResetProgress}
        />
      ) : (
        <BattleScreen
          stage={activeStage}
          resetNonce={battleResetNonce}
          soundEnabled={saveData.soundEnabled}
          onToggleSound={handleToggleSound}
          onBackToMap={handleBackToMap}
          onStageWin={handleStageWin}
          onStageLose={handleStageLose}
        />
      )}

      {victoryResult && (
        <VictoryModal
          stage={victoryResult.stage}
          stars={victoryResult.stars}
          usedWords={victoryResult.usedWords}
          hasNextStage={victoryResult.stage.id < STAGES.length}
          onGoMap={() => {
            setSelectedStageId(
              Math.min(STAGES.length, victoryResult.stage.id + 1)
            );
            handleBackToMap();
          }}
          onNextStage={handleNextStage}
        />
      )}

      {defeatResult && (
        <DefeatModal
          stage={defeatResult.stage}
          usedWords={defeatResult.usedWords}
          onRetry={() => handlePlayStage(defeatResult.stage)}
          onGoMap={handleBackToMap}
        />
      )}

      {glossaryOpen && (
        <GlossaryModal
          learnedWords={saveData.learnedWords}
          onClose={() => setGlossaryOpen(false)}
        />
      )}
    </MotionConfig>
  );
}

export default App;
