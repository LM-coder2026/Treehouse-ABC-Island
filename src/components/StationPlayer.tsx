import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Delete,
  Flame,
  Lightbulb,
  Mic,
  RotateCcw,
  Settings,
  Star,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { STATION_META } from '../data/curriculum';
import {
  evaluateChoiceAnswer,
  evaluateSentenceAttempt,
  evaluateSpellingAttempt,
} from '../game/engine';
import { calculateStreakBonus } from '../game/tracing';
import {
  ChoiceQuestion,
  GameSettings,
  RoundQuestion,
  SentenceQuestion,
  SpellingQuestion,
  StationId,
} from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';
import { EchoChallenge } from './EchoChallenge';
import { PhonicsSpeakStage } from './PhonicsSpeakStage';
import { VisualToken } from './VisualToken';

interface StationPlayerProps {
  station: StationId;
  questions: RoundQuestion[];
  settings: GameSettings;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onExitToMap: () => void;
  onCompleteRound: (result: {
    firstTryCount: number;
    bonusStars: number;
    masteredTokens: { type: 'letter' | 'word'; value: string }[];
  }) => void;
}

const PRAISE_PHRASES = [
  'Great job!',
  'Awesome!',
  'Way to go!',
  'Super star!',
  'Well done!',
];

export const StationPlayer: React.FC<StationPlayerProps> = ({
  station,
  questions,
  settings,
  onToggleMute,
  onOpenSettings,
  onExitToMap,
  onCompleteRound,
}) => {
  const [qIndex, setQIndex] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bonusStars, setBonusStars] = useState(0);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [nudgeId, setNudgeId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [roundCompleted, setRoundCompleted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [echoOpen, setEchoOpen] = useState(false);
  const [practiceMode, setPracticeMode] = useState<'tap' | 'speak'>('tap');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [masteredTokens, setMasteredTokens] = useState<
    { type: 'letter' | 'word'; value: string }[]
  >([]);

  // Spelling state
  const [enteredLetters, setEnteredLetters] = useState<(string | null)[]>([]);
  const [usedBankIndices, setUsedBankIndices] = useState<(number | null)[]>([]);
  const [wrongSlots, setWrongSlots] = useState<number[]>([]);

  // Sentence builder state
  const [enteredWords, setEnteredWords] = useState<(string | null)[]>([]);
  const [usedWordBankIndices, setUsedWordBankIndices] = useState<(number | null)[]>([]);
  const [wrongWordSlots, setWrongWordSlots] = useState<number[]>([]);

  const question = questions[qIndex];
  const meta = STATION_META[station];
  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  // Initialize spelling / sentence slots whenever question changes
  useEffect(() => {
    setEliminatedIds([]);
    setNudgeId(null);
    setSolved(false);
    setHadWrongAttempt(false);
    setShowHint(false);
    setEchoOpen(false);
    setFeedbackMessage(null);
    setWrongSlots([]);
    setWrongWordSlots([]);

    if (question?.kind === 'spelling') {
      const chars = question.targetWord.split('');
      const initialLetters = chars.map((ch, idx) =>
        question.prefilledIndices.includes(idx) ? ch : null
      );
      const initialUsed = chars.map(() => null);
      setEnteredLetters(initialLetters);
      setUsedBankIndices(initialUsed);
    } else {
      setEnteredLetters([]);
      setUsedBankIndices([]);
    }

    if (question?.kind === 'sentence') {
      setEnteredWords(question.targetWords.map(() => null));
      setUsedWordBankIndices(question.targetWords.map(() => null));
    } else {
      setEnteredWords([]);
      setUsedWordBankIndices([]);
    }
  }, [qIndex, question]);

  const speakCurrent = useCallback(
    (slow = false) => {
      if (!question) return;
      const text =
        slow &&
        (question.kind === 'choice' || question.kind === 'sentence') &&
        question.slowSpeechText
          ? question.slowSpeechText
          : question.speechText;
      speakEnglish(text, {
        enabled: settings.speechEnabled,
        accent: settings.accent,
        slow,
        singleLetterOnly: question.sourceStation === 'letters',
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [question, settings.speechEnabled, settings.accent]
  );

  // Auto-play spoken prompt on question enter
  useEffect(() => {
    const timer = setTimeout(() => {
      speakCurrent(false);
    }, 180);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [qIndex, speakCurrent]);

  const advanceQuestion = useCallback(() => {
    playSfx('tap', settings.sfxEnabled);
    if (qIndex + 1 >= questions.length) {
      setRoundCompleted(true);
      onCompleteRound({
        firstTryCount,
        bonusStars,
        masteredTokens,
      });
    } else {
      setQIndex((prev) => prev + 1);
    }
  }, [
    qIndex,
    questions.length,
    firstTryCount,
    bonusStars,
    masteredTokens,
    onCompleteRound,
    settings.sfxEnabled,
  ]);

  const handleChoiceSelect = (choiceQ: ChoiceQuestion, optionId: string) => {
    if (solved || eliminatedIds.includes(optionId)) return;

    const { isCorrect } = evaluateChoiceAnswer(choiceQ, optionId);
    if (isCorrect) {
      const isFinalQuestion = qIndex + 1 >= questions.length;
      let earnedBonus = 0;
      if (!hadWrongAttempt) {
        const nextStreak = streak + 1;
        setFirstTryCount((c) => c + 1);
        setStreak(nextStreak);
        earnedBonus = calculateStreakBonus(nextStreak).bonusStarAwarded;
        if (earnedBonus > 0) {
          setBonusStars((b) => b + earnedBonus);
        }
      } else {
        setStreak(0);
      }

      playSfx(
        isFinalQuestion ? 'celebrate' : earnedBonus > 0 ? 'streak' : 'correct',
        settings.sfxEnabled
      );
      setSolved(true);
      setMasteredTokens((prev) => [...prev, choiceQ.masteryToken]);
      const praise = PRAISE_PHRASES[qIndex % PRAISE_PHRASES.length];
      setFeedbackMessage(
        earnedBonus > 0 ? `${praise} +1 Streak Bonus ★!` : praise
      );

      // Speak the target word/letter on success for positive reinforcement
      const chosenOpt = choiceQ.options.find((o) => o.id === optionId);
      const reinforceText =
        chosenOpt?.speakOnTap ||
        choiceQ.displayWord ||
        chosenOpt?.primaryText ||
        chosenOpt?.secondaryText ||
        '';
      if (reinforceText && settings.speechEnabled) {
        setTimeout(() => {
          speakEnglish(reinforceText, {
            enabled: settings.speechEnabled,
            accent: settings.accent,
            singleLetterOnly: choiceQ.sourceStation === 'letters',
          });
        }, 220);
      }
    } else {
      playSfx('hint', settings.sfxEnabled);
      setHadWrongAttempt(true);
      setStreak(0);
      setEliminatedIds((prev) => [...prev, optionId]);
      setNudgeId(optionId);
      setShowHint(true);
      setFeedbackMessage('Good try! Listen closely and pick another one.');
      setTimeout(() => setNudgeId(null), 220);
    }
  };

  const handleSpeakMatched = useCallback(
    (choiceQ: ChoiceQuestion, heardLabel: string, usedSelfCheck: boolean) => {
      if (solved) return;
      const isFinalQuestion = qIndex + 1 >= questions.length;
      let earnedBonus = 0;
      if (!hadWrongAttempt) {
        const nextStreak = streak + 1;
        setFirstTryCount((c) => c + 1);
        setStreak(nextStreak);
        earnedBonus = calculateStreakBonus(nextStreak).bonusStarAwarded;
        if (earnedBonus > 0) {
          setBonusStars((b) => b + earnedBonus);
        }
      } else {
        setStreak(0);
      }

      playSfx(
        isFinalQuestion ? 'celebrate' : earnedBonus > 0 ? 'streak' : 'correct',
        settings.sfxEnabled
      );
      setSolved(true);
      setMasteredTokens((prev) => [...prev, choiceQ.masteryToken]);
      const praise = PRAISE_PHRASES[qIndex % PRAISE_PHRASES.length];
      const baseFeedback = usedSelfCheck
        ? `${praise} Great speaking!`
        : `${praise} Heard "${heardLabel}"!`;
      setFeedbackMessage(
        earnedBonus > 0 ? `${baseFeedback} +1 Streak Bonus ★!` : baseFeedback
      );
    },
    [solved, qIndex, questions.length, hadWrongAttempt, streak, settings.sfxEnabled]
  );

  const handleSpeakWrongAttempt = useCallback(() => {
    setHadWrongAttempt(true);
    setStreak(0);
  }, []);

  // Spelling handlers
  const handleSpellingTileTap = useCallback(
    (bankIdx: number, letter: string) => {
      if (solved || question?.kind !== 'spelling') return;
      if (usedBankIndices.includes(bankIdx)) return;

      const emptySlot = enteredLetters.findIndex((val) => val === null);
      if (emptySlot === -1) return;

      playSfx('tile', settings.sfxEnabled);
      const nextLetters = [...enteredLetters];
      nextLetters[emptySlot] = letter;
      const nextUsed = [...usedBankIndices];
      nextUsed[emptySlot] = bankIdx;

      setEnteredLetters(nextLetters);
      setUsedBankIndices(nextUsed);
      setWrongSlots([]);

      const check = evaluateSpellingAttempt(question.targetWord, nextLetters);
      if (check.isComplete) {
        if (check.isCorrect) {
          const isFinalQuestion = qIndex + 1 >= questions.length;
          let earnedBonus = 0;
          if (!hadWrongAttempt) {
            const nextStreak = streak + 1;
            setFirstTryCount((c) => c + 1);
            setStreak(nextStreak);
            earnedBonus = calculateStreakBonus(nextStreak).bonusStarAwarded;
            if (earnedBonus > 0) {
              setBonusStars((b) => b + earnedBonus);
            }
          } else {
            setStreak(0);
          }

          playSfx(
            isFinalQuestion ? 'celebrate' : earnedBonus > 0 ? 'streak' : 'correct',
            settings.sfxEnabled
          );
          setSolved(true);
          setMasteredTokens((prev) => [...prev, question.masteryToken]);
          const praise = PRAISE_PHRASES[qIndex % PRAISE_PHRASES.length];
          setFeedbackMessage(
            earnedBonus > 0 ? `${praise} +1 Streak Bonus ★!` : praise
          );
          if (settings.speechEnabled) {
            setTimeout(() => {
              speakEnglish(question.targetWord, {
                enabled: settings.speechEnabled,
                accent: settings.accent,
              });
            }, 220);
          }
        } else {
          playSfx('hint', settings.sfxEnabled);
          setHadWrongAttempt(true);
          setStreak(0);
          setWrongSlots(check.wrongIndices);
          setShowHint(true);
          setFeedbackMessage(
            'Almost! Tap the highlighted letter slot to try another letter.'
          );
        }
      }
    },
    [
      solved,
      question,
      usedBankIndices,
      enteredLetters,
      settings.sfxEnabled,
      settings.speechEnabled,
      settings.accent,
      hadWrongAttempt,
      streak,
      qIndex,
      questions.length,
    ]
  );

  const handleClearSlot = useCallback(
    (slotIdx: number) => {
      if (solved || question?.kind !== 'spelling') return;
      if (question.prefilledIndices.includes(slotIdx)) return;
      if (enteredLetters[slotIdx] === null) return;

      playSfx('tap', settings.sfxEnabled);
      const nextLetters = [...enteredLetters];
      nextLetters[slotIdx] = null;
      const nextUsed = [...usedBankIndices];
      nextUsed[slotIdx] = null;
      setEnteredLetters(nextLetters);
      setUsedBankIndices(nextUsed);
      setWrongSlots([]);
    },
    [solved, question, enteredLetters, usedBankIndices, settings.sfxEnabled]
  );

  const handleBackspaceSpelling = useCallback(() => {
    if (solved || question?.kind !== 'spelling') return;
    for (let i = enteredLetters.length - 1; i >= 0; i--) {
      if (
        enteredLetters[i] !== null &&
        !question.prefilledIndices.includes(i)
      ) {
        handleClearSlot(i);
        break;
      }
    }
  }, [solved, question, enteredLetters, handleClearSlot]);

  const handleResetSpelling = useCallback(() => {
    if (solved || question?.kind !== 'spelling') return;
    playSfx('tap', settings.sfxEnabled);
    const chars = question.targetWord.split('');
    setEnteredLetters(
      chars.map((ch, idx) =>
        question.prefilledIndices.includes(idx) ? ch : null
      )
    );
    setUsedBankIndices(chars.map(() => null));
    setWrongSlots([]);
  }, [solved, question, settings.sfxEnabled]);

  // Sentence builder handlers
  const handleSentenceTileTap = useCallback(
    (bankIdx: number, word: string) => {
      if (solved || question?.kind !== 'sentence') return;
      if (usedWordBankIndices.includes(bankIdx)) return;

      const emptySlot = enteredWords.findIndex((val) => val === null);
      if (emptySlot === -1) return;

      playSfx('tile', settings.sfxEnabled);
      if (settings.speechEnabled) {
        speakEnglish(word, {
          enabled: settings.speechEnabled,
          accent: settings.accent,
        });
      }

      const nextWords = [...enteredWords];
      nextWords[emptySlot] = word;
      const nextUsed = [...usedWordBankIndices];
      nextUsed[emptySlot] = bankIdx;

      setEnteredWords(nextWords);
      setUsedWordBankIndices(nextUsed);
      setWrongWordSlots([]);

      const check = evaluateSentenceAttempt(question.targetWords, nextWords);
      if (check.isComplete) {
        if (check.isCorrect) {
          const isFinalQuestion = qIndex + 1 >= questions.length;
          let earnedBonus = 0;
          if (!hadWrongAttempt) {
            const nextStreak = streak + 1;
            setFirstTryCount((c) => c + 1);
            setStreak(nextStreak);
            earnedBonus = calculateStreakBonus(nextStreak).bonusStarAwarded;
            if (earnedBonus > 0) {
              setBonusStars((b) => b + earnedBonus);
            }
          } else {
            setStreak(0);
          }

          playSfx(
            isFinalQuestion ? 'celebrate' : earnedBonus > 0 ? 'streak' : 'correct',
            settings.sfxEnabled
          );
          setSolved(true);
          setMasteredTokens((prev) => [...prev, question.masteryToken]);
          const praise = PRAISE_PHRASES[qIndex % PRAISE_PHRASES.length];
          setFeedbackMessage(
            earnedBonus > 0 ? `${praise} +1 Streak Bonus ★!` : praise
          );
          if (settings.speechEnabled) {
            setTimeout(() => {
              speakEnglish(question.speechText, {
                enabled: settings.speechEnabled,
                accent: settings.accent,
              });
            }, 340);
          }
        } else {
          playSfx('hint', settings.sfxEnabled);
          setHadWrongAttempt(true);
          setStreak(0);
          setWrongWordSlots(check.wrongIndices);
          setShowHint(true);
          setFeedbackMessage(
            'Almost! Tap any highlighted word slot to move it and try again.'
          );
        }
      }
    },
    [
      solved,
      question,
      usedWordBankIndices,
      enteredWords,
      settings.sfxEnabled,
      settings.speechEnabled,
      settings.accent,
      hadWrongAttempt,
      streak,
      qIndex,
      questions.length,
    ]
  );

  const handleClearSentenceSlot = useCallback(
    (slotIdx: number) => {
      if (solved || question?.kind !== 'sentence') return;
      if (enteredWords[slotIdx] === null) return;

      playSfx('tap', settings.sfxEnabled);
      const nextWords = [...enteredWords];
      nextWords[slotIdx] = null;
      const nextUsed = [...usedWordBankIndices];
      nextUsed[slotIdx] = null;
      setEnteredWords(nextWords);
      setUsedWordBankIndices(nextUsed);
      setWrongWordSlots([]);
    },
    [solved, question, enteredWords, usedWordBankIndices, settings.sfxEnabled]
  );

  const handleUndoSentence = useCallback(() => {
    if (solved || question?.kind !== 'sentence') return;
    for (let i = enteredWords.length - 1; i >= 0; i--) {
      if (enteredWords[i] !== null) {
        handleClearSentenceSlot(i);
        break;
      }
    }
  }, [solved, question, enteredWords, handleClearSentenceSlot]);

  const handleResetSentence = useCallback(() => {
    if (solved || question?.kind !== 'sentence') return;
    playSfx('tap', settings.sfxEnabled);
    setEnteredWords(question.targetWords.map(() => null));
    setUsedWordBankIndices(question.targetWords.map(() => null));
    setWrongWordSlots([]);
  }, [solved, question, settings.sfxEnabled]);

  // Keyboard shortcuts: Space repeats audio, Enter advances when solved, A-Z types into Word Builder, Esc returns to map
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExitToMap();
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        speakCurrent(false);
        return;
      }
      if (e.key === 'Enter' && solved) {
        e.preventDefault();
        advanceQuestion();
        return;
      }

      if (question?.kind === 'sentence' && !solved && e.key === 'Backspace') {
        e.preventDefault();
        handleUndoSentence();
        return;
      }

      if (question?.kind === 'spelling' && !solved) {
        if (e.key === 'Backspace') {
          e.preventDefault();
          handleBackspaceSpelling();
          return;
        }
        const keyLower = e.key.toLowerCase();
        if (/^[a-z]$/.test(keyLower)) {
          const availableBankIdx = question.letterBank.findIndex(
            (ch, idx) =>
              ch.toLowerCase() === keyLower && !usedBankIndices.includes(idx)
          );
          if (availableBankIdx >= 0) {
            e.preventDefault();
            handleSpellingTileTap(
              availableBankIdx,
              question.letterBank[availableBankIdx]
            );
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    onExitToMap,
    speakCurrent,
    solved,
    advanceQuestion,
    question,
    usedBankIndices,
    handleBackspaceSpelling,
    handleSpellingTileTap,
    handleUndoSentence,
  ]);

  const choiceGridClass = useMemo(() => {
    if (question?.kind !== 'choice') return '';
    return question.options.length > 4
      ? 'grid-cols-2 md:grid-cols-3'
      : 'grid-cols-2';
  }, [question]);

  if (!question) return null;

  const showCompletionBurst =
    solved && !roundCompleted && qIndex + 1 >= questions.length;

  return (
    <main className="relative min-h-screen w-full bg-[#E3F3EE] flex flex-col overflow-x-hidden">
      <ConfettiOverlay active={showCompletionBurst} intensity="burst" />
      {/* Sunlit Storybook Meadow Backdrop */}
      <img
        src="./src/assets/images/station_bg_1796919510606.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(244,248,246,0.28) 0%, rgba(244,248,246,0.18) 55%, rgba(244,248,246,0.38) 100%)',
        }}
      />

      {/* Top Station HUD */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 md:px-8 bg-white/92 border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitToMap}
            aria-label="Back to Island Map"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold transition-transform active:scale-95 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Map</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg md:text-xl text-[#16302B] truncate">
              {meta.title}
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                {meta.hebrewCue}
              </p>
            )}
          </div>
        </div>

        {/* Center Progress Pips */}
        <div
          className="hidden sm:flex items-center gap-2"
          aria-label={`Question ${qIndex + 1} of ${questions.length}`}
        >
          {questions.map((q, idx) => {
            const isDone = idx < qIndex || (idx === qIndex && solved);
            const isCurrent = idx === qIndex && !solved;
            return (
              <span
                key={q.id}
                className={`h-3 rounded-full transition-all duration-150 ${
                  isDone
                    ? 'w-7 bg-[#0D9488]'
                    : isCurrent
                      ? 'w-7 bg-amber-400'
                      : 'w-3 bg-[#D8E6DF]'
                }`}
              />
            );
          })}
          <span className="ml-2 text-sm font-bold text-[#16302B] tabular-nums">
            {qIndex + 1}/{questions.length}
          </span>
        </div>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {streak >= 2 && (
            <div
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 font-display font-bold text-sm tabular-nums"
              aria-label={`Streak: ${streak}`}
            >
              <Flame className="w-4 h-4 text-orange-500" />
              <span>{streak}x</span>
            </div>
          )}

          <div
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm tabular-nums"
            aria-label={`First-try stars this round: ${firstTryCount + bonusStars}`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>{firstTryCount + bonusStars}</span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-5 h-5 text-[#0284C7]" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Teacher and Parent Settings"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[#0D9488]" />
          </button>
        </div>
      </header>

      {/* Main Centered Playfield */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 md:px-8">
        <div
          className="relative w-full max-w-3xl bg-white/95 rounded-3xl border-2 border-white shadow-lg overflow-hidden p-5 md:p-8 flex flex-col gap-6"
          style={{
            boxShadow: '0 18px 45px -16px rgba(22, 48, 43, 0.22)',
          }}
        >
          {/* Soft Station-Tinted Storybook Wash Behind Prompt Header */}
          <div
            className="absolute inset-x-0 top-0 h-32 pointer-events-none"
            style={{
              background: `linear-gradient(180deg, ${meta.surfaceBg}88 0%, rgba(255,255,255,0) 100%)`,
            }}
          />

          {/* Prompt Banner with Ollie + Audio Controls */}
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E6F0EC]">
            <div className="flex items-start gap-3.5">
              <img
                src="./src/assets/images/mascot_owl_1796915616053.jpg"
                alt="Ollie the Owl"
                referrerPolicy="no-referrer"
                className={`w-14 h-14 rounded-2xl object-cover border border-[#D8E6DF] shrink-0 transition-transform duration-150 ${
                  isSpeaking ? 'scale-105' : 'scale-100'
                }`}
              />
              <div>
                <h2 className="font-display text-xl md:text-2xl font-bold text-[#16302B] ltr-strict">
                  {question.promptTitle}
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-sm text-[#3E635B] mt-1 rtl-cue">
                    {question.hebrewCue}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => speakCurrent(false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm shadow-xs transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>Listen</span>
              </button>

              <button
                type="button"
                onClick={() => speakCurrent(true)}
                aria-label="Listen slowly"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-semibold text-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Turtle className="w-4 h-4" />
                <span>Slow</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('tap', settings.sfxEnabled);
                  setShowHint((h) => !h);
                }}
                aria-expanded={showHint}
                aria-label="Show hint"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-semibold text-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span>Hint</span>
              </button>

              {question.echoTarget && !(practiceMode === 'speak' && question.kind === 'choice' && question.speakPrompt) && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    playSfx('tap', settings.sfxEnabled);
                    setEchoOpen((o) => !o);
                  }}
                  aria-expanded={echoOpen}
                  aria-label="Say It Echo Challenge"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border font-semibold text-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
                    echoOpen
                      ? 'bg-[#0284C7] border-[#0284C7] text-white'
                      : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-[#0369A1]'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>Say It!</span>
                </button>
              )}
            </div>
          </div>

          {/* Tap Mode vs. Microphone Speak Mode Toggle for Letters & Phonics */}
          {(station === 'letters' || station === 'phonology') &&
            question.kind === 'choice' &&
            question.speakPrompt && (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F4F8F6] px-3.5 py-2 rounded-2xl border border-[#D8E6DF]">
                <div className="text-xs font-semibold text-[#3E635B]">
                  {practiceMode === 'speak'
                    ? 'Speak Mode: Say the letter sound or word aloud'
                    : 'Tap Mode: Pick the matching card'}
                </div>
                <div
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#D8E6DF]"
                  role="tablist"
                  aria-label="Phonics practice mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={practiceMode === 'tap'}
                    onClick={() => {
                      playSfx('tap', settings.sfxEnabled);
                      setPracticeMode('tap');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold cursor-pointer transition-colors whitespace-nowrap ${
                      practiceMode === 'tap'
                        ? 'bg-[#0D9488] text-white'
                        : 'text-[#3E635B] hover:text-[#16302B]'
                    }`}
                  >
                    Tap Mode
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={practiceMode === 'speak'}
                    onClick={() => {
                      stopSpeech();
                      playSfx('tap', settings.sfxEnabled);
                      setEchoOpen(false);
                      setPracticeMode('speak');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display font-bold cursor-pointer transition-colors whitespace-nowrap ${
                      practiceMode === 'speak'
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[#3E635B] hover:text-[#16302B]'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Speak Mode</span>
                  </button>
                </div>
              </div>
            )}

          {/* Optional Helpful Hint Banner */}
          {showHint && (
            <div className="px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-medium flex items-center gap-2.5">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="ltr-strict">{question.hintText}</span>
            </div>
          )}

          {/* Optional Echo Challenge ("Say It!") Speaking Card */}
          {echoOpen && question.echoTarget && !(practiceMode === 'speak' && question.kind === 'choice' && question.speakPrompt) && (
            <EchoChallenge
              targetText={question.echoTarget}
              accent={settings.accent}
              speechEnabled={settings.speechEnabled}
              sfxEnabled={settings.sfxEnabled}
              showHebrewCues={settings.showHebrewCues}
              onClose={() => setEchoOpen(false)}
            />
          )}

          {/* SPEAK MODE STAGE (Letters & Sounds / Sound Detective) */}
          {(station === 'letters' || station === 'phonology') &&
          practiceMode === 'speak' &&
          question.kind === 'choice' &&
          question.speakPrompt ? (
            <PhonicsSpeakStage
              questionId={question.id}
              speakPrompt={question.speakPrompt}
              accent={settings.accent}
              speechEnabled={settings.speechEnabled}
              sfxEnabled={settings.sfxEnabled}
              showHebrewCues={settings.showHebrewCues}
              solved={solved}
              onMatched={(heard, usedSelfCheck) =>
                handleSpeakMatched(question, heard, usedSelfCheck)
              }
              onWrongAttempt={handleSpeakWrongAttempt}
            />
          ) : question.kind === 'choice' && (
            <div className="flex flex-col items-center gap-6">
              {/* Central Target Showcase (Letter, Word, or Picture) */}
              {(question.displayLetter ||
                question.displayVisualId ||
                question.displayWord) && (
                <div className="flex items-center justify-center gap-5 px-7 py-5 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF] min-w-[210px]">
                  {question.displayVisualId && (
                    <VisualToken visualId={question.displayVisualId} />
                  )}
                  {question.displayLetter && (
                    <span className="font-display text-5xl md:text-6xl font-bold text-[#16302B] ltr-strict">
                      {question.displayLetter}
                    </span>
                  )}
                  {question.displayWord && (
                    <span className="font-display text-3xl md:text-4xl font-bold text-[#16302B] ltr-strict">
                      {question.displayWord}
                    </span>
                  )}
                </div>
              )}

              {/* Listening-only visual cue card when no text/picture prompt is shown */}
              {!question.displayLetter &&
                !question.displayVisualId &&
                !question.displayWord && (
                  <button
                    type="button"
                    onClick={() => speakCurrent(false)}
                    className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-[#E0F2FE]/70 hover:bg-[#E0F2FE] border border-[#BAE6FD] text-[#0369A1] font-display font-bold text-lg cursor-pointer transition-transform active:scale-95"
                  >
                    <Volume2 className="w-6 h-6" />
                    <span>Tap to Hear Again</span>
                  </button>
                )}

              {/* Option Cards */}
              <div className={`grid ${choiceGridClass} gap-4 w-full`}>
                {question.options.map((opt) => {
                  const isEliminated = eliminatedIds.includes(opt.id);
                  const isCorrectSolved =
                    solved && opt.id === question.correctOptionId;
                  const isNudged = nudgeId === opt.id;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={solved || isEliminated}
                      onClick={() => handleChoiceSelect(question, opt.id)}
                      className={`min-h-[104px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-150 select-none ${
                        isNudged ? 'animate-gentle-nudge' : ''
                      } ${
                        isCorrectSolved
                          ? 'bg-emerald-50 border-[#10B981] text-[#065F46] shadow-md animate-pop-celebrate'
                          : isEliminated
                            ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-50 cursor-default'
                            : 'bg-white hover:bg-[#F0F7F4] border-[#D8E6DF] hover:border-[#0D9488] text-[#16302B] shadow-xs cursor-pointer active:scale-97 focus-visible:outline-3 focus-visible:outline-[#0D9488]'
                      }`}
                    >
                      {opt.visualId && (
                        <VisualToken
                          visualId={opt.visualId}
                          colorHex={opt.colorHex}
                          size={opt.size}
                        />
                      )}
                      {opt.primaryText && (
                        <span className="font-display font-bold text-3xl md:text-4xl ltr-strict leading-none">
                          {opt.primaryText}
                        </span>
                      )}
                      {opt.secondaryText && (
                        <span className="text-sm font-semibold text-[#3E635B] ltr-strict">
                          {opt.secondaryText}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* WORD BUILDER (SPELLING) STAGE */}
          {question.kind === 'spelling' && (
            <SpellingStage
              question={question}
              enteredLetters={enteredLetters}
              usedBankIndices={usedBankIndices}
              wrongSlots={wrongSlots}
              solved={solved}
              onTileTap={handleSpellingTileTap}
              onClearSlot={handleClearSlot}
              onBackspace={handleBackspaceSpelling}
              onReset={handleResetSpelling}
            />
          )}

          {/* SENTENCE BUILDER STAGE */}
          {question.kind === 'sentence' && (
            <SentenceStage
              question={question}
              enteredWords={enteredWords}
              usedBankIndices={usedWordBankIndices}
              wrongSlots={wrongWordSlots}
              solved={solved}
              onTileTap={handleSentenceTileTap}
              onClearSlot={handleClearSentenceSlot}
              onUndo={handleUndoSentence}
              onReset={handleResetSentence}
            />
          )}

          {/* Feedback & Next Row */}
          <div className="min-h-[56px] flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#E6F0EC]">
            <div className="flex items-center gap-2 text-base font-semibold">
              {solved ? (
                <span className="inline-flex items-center gap-2 text-[#047857] animate-pop-celebrate">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                  <span>{feedbackMessage}</span>
                </span>
              ) : feedbackMessage ? (
                <span className="text-amber-800">{feedbackMessage}</span>
              ) : (
                <span className="text-sm text-[#3E635B]">
                  Take your time — no rush!
                </span>
              )}
            </div>

            {solved && (
              <button
                type="button"
                onClick={advanceQuestion}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-lg shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>
                  {qIndex + 1 >= questions.length ? 'See Stars!' : 'Next'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

interface SpellingStageProps {
  question: SpellingQuestion;
  enteredLetters: (string | null)[];
  usedBankIndices: (number | null)[];
  wrongSlots: number[];
  solved: boolean;
  onTileTap: (bankIdx: number, letter: string) => void;
  onClearSlot: (slotIdx: number) => void;
  onBackspace: () => void;
  onReset: () => void;
}

const SpellingStage: React.FC<SpellingStageProps> = ({
  question,
  enteredLetters,
  usedBankIndices,
  wrongSlots,
  solved,
  onTileTap,
  onClearSlot,
  onBackspace,
  onReset,
}) => {
  return (
    <div className="flex flex-col items-center gap-6">
      {/* Visual Target */}
      <div className="flex items-center gap-4 px-6 py-4 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF]">
        <VisualToken visualId={question.visualId} />
        <div className="text-left">
          <div className="text-xs font-semibold text-[#3E635B] uppercase tracking-wide">
            Build this word
          </div>
          <div className="font-display text-2xl font-bold text-[#16302B] ltr-strict">
            {solved ? question.targetWord : 'Tap letters below'}
          </div>
        </div>
      </div>

      {/* Letter Slots (strictly LTR) */}
      <div
        className="ltr-strict flex items-center justify-center gap-3 flex-wrap"
        aria-label="Word spelling slots"
      >
        {enteredLetters.map((char, idx) => {
          const isPrefilled = question.prefilledIndices.includes(idx);
          const isWrong = wrongSlots.includes(idx);

          return (
            <button
              key={idx}
              type="button"
              disabled={solved || isPrefilled || char === null}
              onClick={() => onClearSlot(idx)}
              aria-label={`Letter slot ${idx + 1}: ${char ?? 'empty'}`}
              className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl border-2 font-display text-4xl font-bold flex items-center justify-center transition-all duration-150 ${
                solved
                  ? 'bg-emerald-50 border-[#10B981] text-[#065F46]'
                  : isWrong
                    ? 'bg-amber-50 border-amber-400 text-amber-900 animate-gentle-nudge cursor-pointer'
                    : isPrefilled
                      ? 'bg-[#E6F0EC] border-[#A7C7BC] text-[#16302B]'
                      : char
                        ? 'bg-white border-[#0D9488] text-[#16302B] shadow-xs cursor-pointer hover:bg-rose-50'
                        : 'bg-[#F8FAF9] border-dashed border-[#A7C7BC] text-slate-400'
              }`}
            >
              {char ?? ''}
            </button>
          );
        })}
      </div>

      {/* Clickable Letter Tile Bank (strictly LTR) */}
      <div className="flex flex-col items-center gap-3 w-full">
        <div
          className="ltr-strict flex items-center justify-center gap-2.5 flex-wrap"
          aria-label="Available letter tiles"
        >
          {question.letterBank.map((letter, idx) => {
            const isUsed = usedBankIndices.includes(idx);
            return (
              <button
                key={`${letter}-${idx}`}
                type="button"
                disabled={solved || isUsed}
                onClick={() => onTileTap(idx, letter)}
                aria-label={`Letter ${letter}`}
                className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl border-2 font-display text-3xl font-bold transition-all duration-150 ${
                  isUsed
                    ? 'bg-slate-100 border-slate-200 text-slate-300 scale-95 cursor-default'
                    : 'bg-white hover:bg-[#F0F7F4] border-[#D8E6DF] hover:border-[#0D9488] text-[#16302B] shadow-xs cursor-pointer active:scale-95'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {!solved && (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onBackspace}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <Delete className="w-4 h-4" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface SentenceStageProps {
  question: SentenceQuestion;
  enteredWords: (string | null)[];
  usedBankIndices: (number | null)[];
  wrongSlots: number[];
  solved: boolean;
  onTileTap: (bankIdx: number, word: string) => void;
  onClearSlot: (slotIdx: number) => void;
  onUndo: () => void;
  onReset: () => void;
}

const SentenceStage: React.FC<SentenceStageProps> = ({
  question,
  enteredWords,
  usedBankIndices,
  wrongSlots,
  solved,
  onTileTap,
  onClearSlot,
  onUndo,
  onReset,
}) => {
  return (
    <div className="flex flex-col items-center gap-6">
      {/* Illustrated Scene Prompt */}
      <div className="flex items-center gap-4 px-5 py-4 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF]">
        <div className="flex items-center gap-2">
          {question.visualIds.map((vid) => (
            <VisualToken
              key={vid}
              visualId={vid}
              colorHex={question.colorHex}
              size="small"
              className="!w-14 !h-14"
            />
          ))}
        </div>
        <div className="text-left">
          <div className="text-xs font-semibold text-[#3E635B] uppercase tracking-wide">
            Build this sentence
          </div>
          <div className="font-display text-xl md:text-2xl font-bold text-[#16302B] ltr-strict">
            {solved ? question.speechText : 'Tap words in order'}
          </div>
        </div>
      </div>

      {/* Sentence Word Slots (strictly LTR) */}
      <div
        className="ltr-strict flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap w-full"
        aria-label="Sentence word slots"
      >
        {enteredWords.map((word, idx) => {
          const isWrong = wrongSlots.includes(idx);

          return (
            <button
              key={idx}
              type="button"
              disabled={solved || word === null}
              onClick={() => onClearSlot(idx)}
              aria-label={`Word slot ${idx + 1}: ${word ?? 'empty'}`}
              className={`min-w-[84px] sm:min-w-[104px] h-14 sm:h-16 px-4 rounded-2xl border-2 font-display text-xl sm:text-2xl font-bold flex items-center justify-center transition-all duration-150 ${
                solved
                  ? 'bg-emerald-50 border-[#10B981] text-[#065F46]'
                  : isWrong
                    ? 'bg-amber-50 border-amber-400 text-amber-900 animate-gentle-nudge cursor-pointer'
                    : word
                      ? 'bg-white border-[#0D9488] text-[#16302B] shadow-xs cursor-pointer hover:bg-rose-50'
                      : 'bg-[#F8FAF9] border-dashed border-[#A7C7BC] text-slate-400'
              }`}
            >
              {word ?? `${idx + 1}`}
            </button>
          );
        })}
      </div>

      {/* Clickable Word Tile Bank (strictly LTR) */}
      <div className="flex flex-col items-center gap-3 w-full">
        <div
          className="ltr-strict flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap"
          aria-label="Available word tiles"
        >
          {question.wordBank.map((word, idx) => {
            const isUsed = usedBankIndices.includes(idx);
            return (
              <button
                key={`${word}-${idx}`}
                type="button"
                disabled={solved || isUsed}
                onClick={() => onTileTap(idx, word)}
                aria-label={`Word tile ${word}`}
                className={`min-h-[52px] px-5 py-2.5 rounded-2xl border-2 font-display text-xl sm:text-2xl font-bold transition-all duration-150 ${
                  isUsed
                    ? 'bg-slate-100 border-slate-200 text-slate-300 scale-95 cursor-default'
                    : 'bg-white hover:bg-[#F0F7F4] border-[#D8E6DF] hover:border-[#0D9488] text-[#16302B] shadow-xs cursor-pointer active:scale-95'
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>

        {!solved && (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <Delete className="w-4 h-4" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

