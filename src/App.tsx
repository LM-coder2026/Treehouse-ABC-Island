import { useCallback, useEffect, useRef, useState } from 'react';
import { AbcArcadeHub } from './components/AbcArcadeHub';
import { AbcTrainGame } from './components/AbcTrainGame';
import { BubblePopGame } from './components/BubblePopGame';
import { CertificateModal } from './components/CertificateModal';
import { ClassroomBoardMode } from './components/ClassroomBoardMode';
import { DailyMissionsModal } from './components/DailyMissionsModal';
import { DailyRewardModal } from './components/DailyRewardModal';
import { FlashcardsModal } from './components/FlashcardsModal';
import { IslandMap } from './components/IslandMap';
import { IslandThemesModal } from './components/IslandThemesModal';
import { LetterTracingStudio } from './components/LetterTracingStudio';
import { MemoryFlipGame } from './components/MemoryFlipGame';
import { PetShopModal } from './components/PetShopModal';
import { PhonicsRocketGame } from './components/PhonicsRocketGame';
import { RoundSummaryModal } from './components/RoundSummaryModal';
import { SettingsModal } from './components/SettingsModal';
import { StationPlayer } from './components/StationPlayer';
import { StorybookReader } from './components/StorybookReader';
import { TitleScreen } from './components/TitleScreen';
import { applyStoryCompletionToProgress } from './data/storybooks';
import { claimDailyReward, getDailyRewardStatus } from './game/dailyReward';
import {
  QUESTIONS_PER_ROUND,
  applyArcadeResultToProgress,
  applyRoundResultToProgress,
  calculateRoundStars,
  generateClassroomRound,
  generateRoundQuestions,
} from './game/engine';
import {
  applyMissionDelta,
  claimDailyMissionChest,
  getMissionStatusSummary,
  unlockOrEquipTheme,
} from './game/missionsThemes';
import {
  ChoiceQuestion,
  GameSettings,
  IslandThemeId,
  ProgressState,
  RoundQuestion,
  ScreenState,
  StationId,
} from './types/game';
import { playSfx, stopSpeech } from './utils/audio';
import {
  loadProgress,
  loadSettings,
  resetAllProgress,
  saveProgress,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [screen, setScreen] = useState<ScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'map';
      }
    }
    return 'title';
  });
  const [activeStation, setActiveStation] = useState<StationId>('letters');
  const [tracingInitialLetter, setTracingInitialLetter] = useState<string>('A');
  const [questions, setQuestions] = useState<RoundQuestion[]>([]);
  const [roundSeed, setRoundSeed] = useState(0);
  const [classroomQuestions, setClassroomQuestions] = useState<ChoiceQuestion[]>([]);
  const [classroomSeed, setClassroomSeed] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [petShopOpen, setPetShopOpen] = useState(false);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [dailyRewardOpen, setDailyRewardOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [themesOpen, setThemesOpen] = useState(false);
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const checkedDailyOnEntryRef = useRef(false);

  const [summaryData, setSummaryData] = useState<{
    earnedStars: number;
    bonusStars: number;
    firstTryCount: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  const dailyStatus = getDailyRewardStatus(progress.dailyReward);
  const missionSummary = getMissionStatusSummary(progress);

  // Auto-open Daily Island Gift once when arriving on the map if claimable today
  useEffect(() => {
    if (screen === 'map' && !checkedDailyOnEntryRef.current) {
      checkedDailyOnEntryRef.current = true;
      if (dailyStatus.canClaimToday) {
        setDailyRewardOpen(true);
      }
    }
  }, [screen, dailyStatus.canClaimToday]);

  // Sync game state attribute on document.body (BubblePopGame manages its own menu/playing/paused/gameover state)
  useEffect(() => {
    if (screen === 'bubbles') return;
    if (
      settingsOpen ||
      petShopOpen ||
      certificateOpen ||
      dailyRewardOpen ||
      missionsOpen ||
      themesOpen ||
      flashcardsOpen
    ) {
      document.body.dataset.state = 'paused';
    } else if (screen === 'title') {
      document.body.dataset.state = 'title';
    } else if (screen === 'summary') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [
    screen,
    settingsOpen,
    petShopOpen,
    certificateOpen,
    dailyRewardOpen,
    missionsOpen,
    themesOpen,
    flashcardsOpen,
  ]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleUpdateProgress = useCallback((next: ProgressState) => {
    setProgress(next);
    saveProgress(next);
  }, []);

  const handleUpdateStudentName = useCallback(
    (name: string) => {
      const next: ProgressState = {
        ...progress,
        studentName: name,
      };
      setProgress(next);
      saveProgress(next);
    },
    [progress]
  );

  const handleToggleMute = useCallback(() => {
    const currentlyOn = settings.speechEnabled || settings.sfxEnabled;
    const next: GameSettings = {
      ...settings,
      speechEnabled: !currentlyOn,
      sfxEnabled: !currentlyOn,
    };
    if (currentlyOn) {
      stopSpeech();
    }
    handleUpdateSettings(next);
  }, [settings, handleUpdateSettings]);

  const startStationRound = useCallback(
    (station: StationId) => {
      playSfx('tap', settings.sfxEnabled);
      const nextQuestions = generateRoundQuestions(station, settings);
      setActiveStation(station);
      setQuestions(nextQuestions);
      setRoundSeed((s) => s + 1);
      setSummaryData(null);
      setScreen('playing');
    },
    [settings]
  );

  const startClassroomMatch = useCallback(() => {
    playSfx('tap', settings.sfxEnabled);
    const nextQuestions = generateClassroomRound(settings);
    setClassroomQuestions(nextQuestions);
    setClassroomSeed((s) => s + 1);
    setSummaryData(null);
    setScreen('classroom');
  }, [settings]);

  const handleClaimDailyReward = useCallback(() => {
    const res = claimDailyReward(progress);
    if (res.claimed) {
      playSfx('reward', settings.sfxEnabled);
      const withMissions: ProgressState = {
        ...res.nextProgress,
        missions: applyMissionDelta(res.nextProgress.missions, {
          stars: res.reward.bonusStars,
        }),
      };
      setProgress(withMissions);
      saveProgress(withMissions);
    }
    return {
      claimed: res.claimed,
      bonusStars: res.reward.bonusStars,
      newStreak: res.newStreak,
      unlockedItemName: res.unlockedItemName,
    };
  }, [progress, settings.sfxEnabled]);

  const handleCompleteRound = useCallback(
    (result: {
      firstTryCount: number;
      bonusStars: number;
      masteredTokens: { type: 'letter' | 'word'; value: string }[];
    }) => {
      const earnedStars = calculateRoundStars(
        result.firstTryCount,
        QUESTIONS_PER_ROUND
      );
      playSfx('fanfare', settings.sfxEnabled);
      const { nextProgress, newlyUnlockedBadges } = applyRoundResultToProgress(
        progress,
        activeStation,
        earnedStars,
        result.masteredTokens,
        result.bonusStars
      );
      const updated: ProgressState = {
        ...nextProgress,
        missions: applyMissionDelta(nextProgress.missions, {
          rounds: 1,
          stars: earnedStars + Math.max(0, result.bonusStars),
        }),
      };
      setProgress(updated);
      saveProgress(updated);
      setSummaryData({
        earnedStars,
        bonusStars: result.bonusStars,
        firstTryCount: result.firstTryCount,
        newlyUnlockedBadges,
      });
      setScreen('summary');
    },
    [progress, activeStation, settings.sfxEnabled]
  );

  const handleRecordTraceSuccess = useCallback(
    (payload: {
      tracedKeys: string[];
      masteredUpper: string;
      earnedStars: number;
      combo: number;
    }) => {
      setProgress((prev) => {
        const { nextProgress } = applyArcadeResultToProgress(prev, {
          earnedStars: payload.earnedStars,
          tracedKeys: payload.tracedKeys,
          masteredLetters: [payload.masteredUpper],
          comboAchieved: payload.combo,
        });
        const updated: ProgressState = {
          ...nextProgress,
          missions: applyMissionDelta(nextProgress.missions, {
            traces: 1,
            stars: payload.earnedStars,
          }),
        };
        saveProgress(updated);
        return updated;
      });
    },
    []
  );

  const handleCompleteBubbleRound = useCallback(
    (payload: {
      earnedStars: number;
      bubblesPopped: number;
      bestCombo: number;
      poppedLetters: string[];
    }) => {
      setProgress((prev) => {
        const { nextProgress } = applyArcadeResultToProgress(prev, {
          earnedStars: payload.earnedStars,
          masteredLetters: payload.poppedLetters,
          bubblesPoppedDelta: payload.bubblesPopped,
          comboAchieved: payload.bestCombo,
          roundCompleted: true,
        });
        const updated: ProgressState = {
          ...nextProgress,
          missions: applyMissionDelta(nextProgress.missions, {
            bubbles: payload.bubblesPopped,
            stars: payload.earnedStars,
          }),
        };
        saveProgress(updated);
        return updated;
      });
    },
    []
  );

  const handleTrainPuzzleSolved = useCallback((letters: string[]) => {
    setProgress((prev) => {
      const { nextProgress } = applyArcadeResultToProgress(prev, {
        earnedStars: 0,
        masteredLetters: letters,
      });
      const updated: ProgressState = {
        ...nextProgress,
        missions: applyMissionDelta(nextProgress.missions, {
          train: 1,
        }),
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleCompleteTrainRound = useCallback(
    (payload: {
      earnedStars: number;
      bonusStars: number;
      bestCombo: number;
      masteredLetters: string[];
    }) => {
      const totalStarsAdded = payload.earnedStars + payload.bonusStars;
      setProgress((prev) => {
        const { nextProgress } = applyArcadeResultToProgress(prev, {
          earnedStars: totalStarsAdded,
          masteredLetters: payload.masteredLetters,
          comboAchieved: payload.bestCombo,
          trainRoundsDelta: 1,
        });
        const updated: ProgressState = {
          ...nextProgress,
          missions: applyMissionDelta(nextProgress.missions, {
            stars: totalStarsAdded,
          }),
        };
        saveProgress(updated);
        return updated;
      });
    },
    []
  );

  const handleMemoryPairMatched = useCallback(() => {
    setProgress((prev) => {
      const updated: ProgressState = {
        ...prev,
        missions: applyMissionDelta(prev.missions, {
          memory: 1,
        }),
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleCompleteMemoryRound = useCallback(
    (payload: {
      earnedStars: number;
      bonusStars: number;
      bestCombo: number;
      masteredLetters: string[];
    }) => {
      const totalStarsAdded = payload.earnedStars + payload.bonusStars;
      setProgress((prev) => {
        const { nextProgress } = applyArcadeResultToProgress(prev, {
          earnedStars: totalStarsAdded,
          masteredLetters: payload.masteredLetters,
          comboAchieved: payload.bestCombo,
          memoryRoundsDelta: 1,
        });
        const updated: ProgressState = {
          ...nextProgress,
          missions: applyMissionDelta(nextProgress.missions, {
            stars: totalStarsAdded,
          }),
        };
        saveProgress(updated);
        return updated;
      });
    },
    []
  );

  const handleRocketWordBlended = useCallback((word: string) => {
    setProgress((prev) => {
      const { nextProgress } = applyArcadeResultToProgress(prev, {
        earnedStars: 0,
        masteredWords: [word],
        rocketWordsDelta: 1,
      });
      const updated: ProgressState = {
        ...nextProgress,
        missions: applyMissionDelta(nextProgress.missions, {
          rocket: 1,
        }),
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleCompleteRocketRound = useCallback(
    (payload: {
      earnedStars: number;
      bonusStars: number;
      bestCombo: number;
      masteredWords: string[];
      masteredLetters: string[];
    }) => {
      const totalStarsAdded = payload.earnedStars + payload.bonusStars;
      setProgress((prev) => {
        const { nextProgress } = applyArcadeResultToProgress(prev, {
          earnedStars: totalStarsAdded,
          masteredWords: payload.masteredWords,
          masteredLetters: payload.masteredLetters,
          comboAchieved: payload.bestCombo,
          rocketRoundsDelta: 1,
        });
        const updated: ProgressState = {
          ...nextProgress,
          missions: applyMissionDelta(nextProgress.missions, {
            stars: totalStarsAdded,
          }),
        };
        saveProgress(updated);
        return updated;
      });
    },
    []
  );

  const handleClaimMissionChest = useCallback(() => {
    const res = claimDailyMissionChest(progress);
    if (res.claimed) {
      playSfx('reward', settings.sfxEnabled);
      setProgress(res.nextProgress);
      saveProgress(res.nextProgress);
    }
    return { claimed: res.claimed, bonusStars: res.bonusStars };
  }, [progress, settings.sfxEnabled]);

  const handleSelectOrUnlockTheme = useCallback(
    (themeId: IslandThemeId) => {
      const res = unlockOrEquipTheme(progress, themeId);
      if (res.changed) {
        playSfx(
          res.unlockedNow ? 'reward' : 'tap',
          settings.sfxEnabled
        );
        setProgress(res.nextProgress);
        saveProgress(res.nextProgress);
      }
    },
    [progress, settings.sfxEnabled]
  );

  const handleCompleteStory = useCallback(
    (payload: { storyId: string; learnedWords: string[] }) => {
      const res = applyStoryCompletionToProgress(
        progress,
        payload.storyId,
        payload.learnedWords
      );
      setProgress(res.nextProgress);
      saveProgress(res.nextProgress);
      return {
        starsAwarded: res.starsAwarded,
        newlyUnlockedBadges: res.newlyUnlockedBadges,
      };
    },
    [progress]
  );

  const handleResetProgress = useCallback(() => {
    const fresh = resetAllProgress();
    setProgress(fresh);
  }, []);

  return (
    <div className="min-h-screen w-full">
      {screen === 'title' && (
        <TitleScreen
          totalStars={progress.totalStars}
          pet={progress.pet}
          sfxEnabled={settings.sfxEnabled}
          onStart={() => {
            playSfx('tap', settings.sfxEnabled);
            setScreen('map');
          }}
          onOpenClassroom={startClassroomMatch}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {screen === 'map' && (
        <IslandMap
          settings={settings}
          progress={progress}
          dailyClaimable={dailyStatus.canClaimToday}
          missionsDoneCount={missionSummary.completedCount}
          missionsChestReady={missionSummary.chestClaimable}
          onSelectStation={startStationRound}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenPetShop={() => setPetShopOpen(true)}
          onOpenDailyReward={() => setDailyRewardOpen(true)}
          onOpenMissions={() => setMissionsOpen(true)}
          onOpenThemes={() => setThemesOpen(true)}
          onOpenCertificate={() => setCertificateOpen(true)}
          onStartClassroom={startClassroomMatch}
          onOpenArcade={() => {
            playSfx('tap', settings.sfxEnabled);
            setScreen('arcade');
          }}
          onOpenStories={() => {
            playSfx('tap', settings.sfxEnabled);
            setScreen('stories');
          }}
          onOpenFlashcards={() => {
            playSfx('tap', settings.sfxEnabled);
            setFlashcardsOpen(true);
          }}
          onBackToTitle={() => setScreen('title')}
        />
      )}

      {screen === 'stories' && (
        <StorybookReader
          settings={settings}
          progress={progress}
          onCompleteStory={handleCompleteStory}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onExitToMap={() => {
            stopSpeech();
            setScreen('map');
          }}
        />
      )}

      {screen === 'arcade' && (
        <AbcArcadeHub
          settings={settings}
          progress={progress}
          onStartTracing={(initialLetterUpper) => {
            playSfx('tap', settings.sfxEnabled);
            setTracingInitialLetter(initialLetterUpper ?? 'A');
            setScreen('tracing');
          }}
          onStartBubbles={() => {
            playSfx('tap', settings.sfxEnabled);
            setScreen('bubbles');
          }}
          onStartTrain={() => {
            playSfx('tap', settings.sfxEnabled);
            setScreen('train');
          }}
          onStartMemory={() => {
            playSfx('tap', settings.sfxEnabled);
            setScreen('memory');
          }}
          onStartRocket={() => {
            playSfx('tap', settings.sfxEnabled);
            setScreen('rocket');
          }}
          onOpenFlashcards={() => {
            playSfx('tap', settings.sfxEnabled);
            setFlashcardsOpen(true);
          }}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onExitToMap={() => {
            stopSpeech();
            setScreen('map');
          }}
        />
      )}

      {screen === 'tracing' && (
        <LetterTracingStudio
          initialLetterUpper={tracingInitialLetter}
          settings={settings}
          progress={progress}
          onRecordTraceSuccess={handleRecordTraceSuccess}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onBackToArcade={() => {
            stopSpeech();
            setScreen('arcade');
          }}
        />
      )}

      {screen === 'bubbles' && (
        <BubblePopGame
          settings={settings}
          onCompleteRound={handleCompleteBubbleRound}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onBackToArcade={() => {
            stopSpeech();
            setScreen('arcade');
          }}
        />
      )}

      {screen === 'train' && (
        <AbcTrainGame
          settings={settings}
          onPuzzleSolved={handleTrainPuzzleSolved}
          onCompleteRound={handleCompleteTrainRound}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onBackToArcade={() => {
            stopSpeech();
            setScreen('arcade');
          }}
        />
      )}

      {screen === 'memory' && (
        <MemoryFlipGame
          settings={settings}
          onPairMatched={handleMemoryPairMatched}
          onCompleteRound={handleCompleteMemoryRound}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onBackToArcade={() => {
            stopSpeech();
            setScreen('arcade');
          }}
        />
      )}

      {screen === 'rocket' && (
        <PhonicsRocketGame
          settings={settings}
          onWordBlended={handleRocketWordBlended}
          onCompleteRound={handleCompleteRocketRound}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onBackToArcade={() => {
            stopSpeech();
            setScreen('arcade');
          }}
        />
      )}

      {screen === 'classroom' && (
        <ClassroomBoardMode
          key={`classroom-${classroomSeed}`}
          questions={classroomQuestions}
          settings={settings}
          onToggleMute={handleToggleMute}
          onPlayAgain={startClassroomMatch}
          onExitToMap={() => {
            stopSpeech();
            setScreen('map');
          }}
        />
      )}

      {(screen === 'playing' || screen === 'summary') && (
        <StationPlayer
          key={`${activeStation}-${roundSeed}`}
          station={activeStation}
          questions={questions}
          settings={settings}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
          onExitToMap={() => {
            stopSpeech();
            setSummaryData(null);
            setScreen('map');
          }}
          onCompleteRound={handleCompleteRound}
        />
      )}

      {screen === 'summary' && summaryData && (
        <RoundSummaryModal
          station={activeStation}
          earnedStars={summaryData.earnedStars}
          bonusStars={summaryData.bonusStars}
          firstTryCount={summaryData.firstTryCount}
          totalQuestions={QUESTIONS_PER_ROUND}
          progress={progress}
          newlyUnlockedBadges={summaryData.newlyUnlockedBadges}
          showHebrewCues={settings.showHebrewCues}
          onPlayAgain={() => startStationRound(activeStation)}
          onBackToMap={() => {
            setSummaryData(null);
            setScreen('map');
          }}
          onOpenCertificate={() => setCertificateOpen(true)}
        />
      )}

      {petShopOpen && (
        <PetShopModal
          progress={progress}
          showHebrewCues={settings.showHebrewCues}
          sfxEnabled={settings.sfxEnabled}
          speechEnabled={settings.speechEnabled}
          onUpdateProgress={handleUpdateProgress}
          onClose={() => setPetShopOpen(false)}
        />
      )}

      {certificateOpen && (
        <CertificateModal
          progress={progress}
          showHebrewCues={settings.showHebrewCues}
          onUpdateStudentName={handleUpdateStudentName}
          onClose={() => setCertificateOpen(false)}
        />
      )}

      {dailyRewardOpen && (
        <DailyRewardModal
          progress={progress}
          showHebrewCues={settings.showHebrewCues}
          onClaim={handleClaimDailyReward}
          onClose={() => setDailyRewardOpen(false)}
        />
      )}

      {missionsOpen && (
        <DailyMissionsModal
          progress={progress}
          showHebrewCues={settings.showHebrewCues}
          onClaimChest={handleClaimMissionChest}
          onClose={() => setMissionsOpen(false)}
        />
      )}

      {themesOpen && (
        <IslandThemesModal
          progress={progress}
          showHebrewCues={settings.showHebrewCues}
          onSelectOrUnlockTheme={handleSelectOrUnlockTheme}
          onClose={() => setThemesOpen(false)}
        />
      )}

      {flashcardsOpen && (
        <FlashcardsModal
          settings={settings}
          progress={progress}
          onClose={() => setFlashcardsOpen(false)}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
