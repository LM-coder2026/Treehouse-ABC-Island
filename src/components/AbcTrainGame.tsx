import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  HelpCircle,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  TrainFront,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ALPHABET_UPPER,
  TRAIN_STAGES_PER_ROUND,
  TrainPuzzle,
  calculateTrainRoundResult,
  createInitialSlots,
  evaluateTrainPick,
  generateTrainRound,
} from '../game/trainGame';
import { GameSettings } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';

interface AbcTrainGameProps {
  settings: GameSettings;
  onPuzzleSolved: (letters: string[]) => void;
  onCompleteRound: (payload: {
    earnedStars: number;
    bonusStars: number;
    bestCombo: number;
    masteredLetters: string[];
  }) => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onBackToArcade: () => void;
}

export const AbcTrainGame: React.FC<AbcTrainGameProps> = ({
  settings,
  onPuzzleSolved,
  onCompleteRound,
  onToggleMute,
  onOpenSettings,
  onBackToArcade,
}) => {
  const [puzzles, setPuzzles] = useState<TrainPuzzle[]>(() =>
    generateTrainRound(settings.difficulty)
  );
  const [stageIdx, setStageIdx] = useState(0);
  const [slots, setSlots] = useState<(string | null)[]>(() =>
    createInitialSlots(puzzles[0])
  );
  const [usedChoiceIds, setUsedChoiceIds] = useState<string[]>([]);
  const [nudgeChoiceId, setNudgeChoiceId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showAzHint, setShowAzHint] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [stageCleared, setStageCleared] = useState(false);
  const [summary, setSummary] = useState<{
    earnedStars: number;
    bonusStars: number;
  } | null>(null);

  const advanceTimerRef = useRef<number | null>(null);
  const nudgeTimerRef = useRef<number | null>(null);
  const solvedLettersRef = useRef<Set<string>>(new Set());

  const puzzle = puzzles[stageIdx];
  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
    };
  }, []);

  const nextExpectedIdx = slots.findIndex((s) => s === null);
  const nextExpectedLetter =
    nextExpectedIdx >= 0 ? puzzle.sequence[nextExpectedIdx] : null;

  const speakLetter = useCallback(
    (letter: string, slow = false) => {
      speakEnglish(letter.toUpperCase(), {
        enabled: settings.speechEnabled,
        accent: settings.accent,
        slow,
        singleLetterOnly: true,
      });
    },
    [settings.speechEnabled, settings.accent]
  );

  const handleRestartRound = useCallback(() => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
    stopSpeech();
    const fresh = generateTrainRound(settings.difficulty);
    setPuzzles(fresh);
    setStageIdx(0);
    setSlots(createInitialSlots(fresh[0]));
    setUsedChoiceIds([]);
    setNudgeChoiceId(null);
    setFeedback(null);
    setShowAzHint(false);
    setCombo(0);
    setMaxCombo(0);
    setMistakes(0);
    setStageCleared(false);
    setSummary(null);
    solvedLettersRef.current = new Set();
  }, [settings.difficulty]);

  const handlePickChoice = (choiceId: string, letter: string) => {
    if (stageCleared || summary) return;
    if (usedChoiceIds.includes(choiceId)) return;

    speakLetter(letter, false);
    const evalRes = evaluateTrainPick(puzzle, slots, letter);

    if (evalRes.isCorrect) {
      playSfx('correct', settings.sfxEnabled);
      setSlots(evalRes.nextSlots);
      setUsedChoiceIds((prev) => [...prev, choiceId]);
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setFeedback(null);
      puzzle.sequence.forEach((ch) =>
        solvedLettersRef.current.add(ch.toUpperCase())
      );

      if (evalRes.puzzleComplete) {
        setStageCleared(true);
        onPuzzleSolved(puzzle.sequence.map((ch) => ch.toUpperCase()));

        if (stageIdx + 1 >= puzzles.length) {
          const finalResult = calculateTrainRoundResult(mistakes, nextMaxCombo);
          advanceTimerRef.current = window.setTimeout(() => {
            playSfx('fanfare', settings.sfxEnabled);
            setSummary(finalResult);
            onCompleteRound({
              earnedStars: finalResult.earnedStars,
              bonusStars: finalResult.bonusStars,
              bestCombo: nextMaxCombo,
              masteredLetters: Array.from(solvedLettersRef.current),
            });
          }, 650);
        } else {
          advanceTimerRef.current = window.setTimeout(() => {
            const nextStage = stageIdx + 1;
            setStageIdx(nextStage);
            setSlots(createInitialSlots(puzzles[nextStage]));
            setUsedChoiceIds([]);
            setStageCleared(false);
            setFeedback(null);
            setShowAzHint(false);
          }, 800);
        }
      }
    } else {
      playSfx('hint', settings.sfxEnabled);
      setCombo(0);
      setMistakes((m) => m + 1);
      setNudgeChoiceId(choiceId);
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = window.setTimeout(() => {
        setNudgeChoiceId(null);
      }, 360);

      const prevSlot =
        evalRes.targetIndex > 0 ? evalRes.nextSlots[evalRes.targetIndex - 1] : null;
      setFeedback(
        prevSlot
          ? `Look for the letter right after "${prevSlot}"!`
          : `Find the earliest letter in the A–Z order first!`
      );
    }
  };

  const isBridge = puzzle.kind === 'missing-bridge';
  const seqUpperSet = new Set(puzzle.sequence.map((ch) => ch.toUpperCase()));

  return (
    <main className="relative min-h-screen w-full bg-[#FEF8ED] flex flex-col overflow-x-hidden">
      <ConfettiOverlay active={summary !== null} intensity="grand" />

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
            'linear-gradient(180deg, rgba(254,248,237,0.72) 0%, rgba(244,248,246,0.5) 55%, rgba(254,248,237,0.78) 100%)',
        }}
      />

      {/* Header HUD */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 md:px-8 bg-white/92 border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToArcade}
            aria-label="Back to ABC Arcade"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Arcade</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg md:text-2xl text-[#16302B] truncate">
              ABC Order Train
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                רכבת האותיות וגשר האבנים החסרות
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm tabular-nums">
            <TrainFront className="w-4 h-4 text-amber-600" />
            <span>
              {stageIdx + 1}/{TRAIN_STAGES_PER_ROUND}
            </span>
          </div>

          {combo >= 2 && (
            <div className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 font-display font-bold text-sm tabular-nums animate-pop-celebrate">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
              <span>{combo}x</span>
            </div>
          )}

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
            aria-label="Settings"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[#0D9488]" />
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <section className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 py-6 flex flex-col items-center justify-center gap-5">
        <div className="w-full bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-5 md:p-8 flex flex-col gap-6">
          {/* Prompt & Audio Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6F0EC] pb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-amber-700">
                {isBridge ? 'Missing Letter Bridge' : 'Train Car Sequencer'} ·{' '}
                {puzzle.useLowercase ? 'Small a–z' : 'Big A–Z'}
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#16302B] mt-0.5">
                {puzzle.promptTitle}
              </h2>
              {settings.showHebrewCues && (
                <p className="text-sm text-[#3E635B] mt-0.5 text-left">
                  <span className="rtl-cue inline-block">{puzzle.hebrewCue}</span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (nextExpectedLetter) {
                    speakLetter(nextExpectedLetter, false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear Next</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (nextExpectedLetter) {
                    speakLetter(nextExpectedLetter, true);
                  }
                }}
                aria-label="Listen slowly"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                <Turtle className="w-4 h-4" />
                <span>Slow</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAzHint((v) => !v)}
                aria-pressed={showAzHint}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border font-semibold text-sm cursor-pointer whitespace-nowrap ${
                  showAzHint
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-[#F4F8F6] hover:bg-[#E6F0EC] border-[#D8E6DF] text-[#16302B]'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>A–Z</span>
              </button>
            </div>
          </div>

          {/* Optional A-Z Helper Strip */}
          {showAzHint && (
            <div className="p-3 rounded-2xl bg-amber-50/90 border border-amber-200 flex flex-col gap-1.5">
              <div className="text-xs font-semibold text-amber-900">
                Alphabet Path Hint:
              </div>
              <div className="ltr-strict flex flex-wrap gap-1 justify-center">
                {ALPHABET_UPPER.map((ch) => {
                  const highlighted = seqUpperSet.has(ch);
                  return (
                    <span
                      key={ch}
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-display font-bold text-xs ${
                        highlighted
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : 'bg-white text-[#3E635B] border border-amber-200/70'
                      }`}
                    >
                      {puzzle.useLowercase ? ch.toLowerCase() : ch}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Train Track OR River Bridge Slots */}
          <div
            className={`ltr-strict rounded-3xl p-5 md:p-6 border-2 flex flex-wrap items-center justify-center gap-3 ${
              isBridge
                ? 'bg-gradient-to-b from-sky-50 to-cyan-100/80 border-sky-200'
                : 'bg-gradient-to-b from-amber-50/70 to-emerald-50/80 border-[#C3DFD5]'
            }`}
          >
            {!isBridge && (
              <div
                className="w-16 h-16 rounded-2xl bg-[#D97706] text-white border-2 border-amber-900/20 flex items-center justify-center shadow-sm shrink-0"
                aria-hidden="true"
              >
                <TrainFront className="w-8 h-8" />
              </div>
            )}

            {slots.map((filledLetter, idx) => {
              const isPrefilled = puzzle.prefilledMask[idx];
              const isActiveTarget = idx === nextExpectedIdx;

              return (
                <React.Fragment key={`${puzzle.id}-slot-${idx}`}>
                  {idx > 0 && !isBridge && (
                    <div
                      className="w-3 h-1.5 bg-[#3E635B]/40 rounded-full hidden sm:block"
                      aria-hidden="true"
                    />
                  )}
                  <div
                    aria-label={
                      filledLetter
                        ? `Slot ${idx + 1}: ${filledLetter}`
                        : `Slot ${idx + 1}: empty`
                    }
                    className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl border-2 flex items-center justify-center font-display font-bold text-3xl md:text-4xl transition-all duration-150 ${
                      filledLetter
                        ? isPrefilled
                          ? 'bg-white border-sky-300 text-[#16302B] shadow-xs'
                          : 'bg-[#CCFBF1] border-[#0D9488] text-[#065F46] shadow-sm animate-pop-celebrate'
                        : isActiveTarget
                          ? 'bg-amber-50 border-amber-400 border-dashed text-amber-600 ring-2 ring-amber-200'
                          : 'bg-white/60 border-slate-300 border-dashed text-slate-300'
                    }`}
                  >
                    {filledLetter ?? (isActiveTarget ? '?' : '·')}
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Gentle Feedback Line */}
          <div className="min-h-[24px] text-center">
            {stageCleared ? (
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0D9488] animate-pop-celebrate">
                <Sparkles className="w-4 h-4" />
                <span>
                  Great order! {puzzle.sequence.join(' · ')}
                </span>
              </p>
            ) : feedback ? (
              <p className="text-sm font-semibold text-amber-800">{feedback}</p>
            ) : (
              <p className="text-xs text-[#3E635B]">
                Tap the next letter from the dock below to snap it into place.
              </p>
            )}
          </div>

          {/* Loading Dock / Stepping Stone Choices */}
          <div
            className="ltr-strict flex flex-wrap items-center justify-center gap-3 pt-1"
            role="group"
            aria-label="Letter choices"
          >
            {puzzle.choices.map((choice) => {
              const isUsed = usedChoiceIds.includes(choice.id);
              const isNudged = nudgeChoiceId === choice.id;

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isUsed || stageCleared}
                  onClick={() => handlePickChoice(choice.id, choice.letter)}
                  aria-label={`Choose letter ${choice.letter}`}
                  className={`min-w-[68px] h-[68px] md:min-w-[76px] md:h-[76px] px-4 rounded-2xl border-2 font-display font-bold text-3xl transition-all duration-150 ${
                    isUsed
                      ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default scale-95'
                      : isNudged
                        ? 'bg-amber-50 border-amber-400 text-amber-900 animate-gentle-nudge cursor-pointer'
                        : 'bg-white hover:bg-[#F0F7F4] border-[#0284C7]/40 hover:border-[#0D9488] text-[#16302B] shadow-sm active:scale-95 cursor-pointer'
                  }`}
                >
                  {choice.letter}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Round Summary Modal */}
      {summary && (
        <div
          className="fixed inset-0 z-50 bg-[#16302B]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="ABC Train Complete"
        >
          <div className="bg-white w-full max-w-md rounded-3xl border border-[#D8E6DF] shadow-xl p-6 md:p-8 flex flex-col items-center text-center gap-4 animate-pop-celebrate">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <TrainFront className="w-9 h-9" />
            </div>

            <div>
              <h2 className="font-display text-3xl font-bold text-[#16302B]">
                All Aboard!
              </h2>
              <p className="text-sm text-[#3E635B] mt-1">
                You completed all {TRAIN_STAGES_PER_ROUND} ABC Train &amp; Bridge puzzles!
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 py-1">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`w-11 h-11 ${
                    idx <= summary.earnedStars
                      ? 'fill-amber-400 text-amber-500 scale-110'
                      : 'text-slate-200'
                  }`}
                />
              ))}
            </div>

            {summary.bonusStars > 0 && (
              <div className="text-xs font-bold text-orange-700 bg-orange-50 border border-orange-200 rounded-xl px-3 py-1.5 tabular-nums">
                +{summary.bonusStars} Streak Bonus{' '}
                {summary.bonusStars === 1 ? 'Star' : 'Stars'} ({maxCombo}x best combo)!
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
              <button
                type="button"
                data-start="true"
                onClick={handleRestartRound}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onBackToArcade}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-display font-bold text-base cursor-pointer whitespace-nowrap"
              >
                <span>Back to Arcade</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
