import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  HelpCircle,
  Rocket,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  LAB_CODAS,
  LAB_ONSETS,
  LAB_VOWELS,
  PhonicsRocketQuestion,
  ROCKET_WORDS_PER_ROUND,
  calculateRocketRoundResult,
  evaluateRocketBlend,
  generatePhonicsRocketRound,
  lookupLabCvcWord,
} from '../game/phonicsRocket';
import { GameSettings } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';
import { VisualToken } from './VisualToken';

interface PhonicsRocketGameProps {
  settings: GameSettings;
  onWordBlended: (word: string) => void;
  onCompleteRound: (payload: {
    earnedStars: number;
    bonusStars: number;
    bestCombo: number;
    masteredWords: string[];
    masteredLetters: string[];
  }) => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onBackToArcade: () => void;
}

const SLOT_LABELS = ['Start', 'Vowel', 'End'] as const;

export const PhonicsRocketGame: React.FC<PhonicsRocketGameProps> = ({
  settings,
  onWordBlended,
  onCompleteRound,
  onToggleMute,
  onOpenSettings,
  onBackToArcade,
}) => {
  const [mode, setMode] = useState<'guided' | 'lab'>('guided');
  const [questions, setQuestions] = useState<PhonicsRocketQuestion[]>(() =>
    generatePhonicsRocketRound(settings.difficulty)
  );
  const [stepIdx, setStepIdx] = useState(0);

  // Guided mode state: each slot stores { bankIdx, letter } or null
  const [guidedSlots, setGuidedSlots] = useState<
    ({ bankIdx: number; letter: string } | null)[]
  >([null, null, null]);
  const [wrongSlotIndices, setWrongSlotIndices] = useState<number[]>([]);
  const [showPhonemeHint, setShowPhonemeHint] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [isLaunching, setIsLaunching] = useState(false);
  const [summary, setSummary] = useState<{
    earnedStars: number;
    bonusStars: number;
  } | null>(null);

  // Free Blend Lab state
  const [labSlots, setLabSlots] = useState<[string, string, string]>(['c', 'a', 't']);
  const [labLaunching, setLabLaunching] = useState(false);
  const [labFeedback, setLabFeedback] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const blendedWordsRef = useRef<Set<string>>(new Set());
  const masteredLettersRef = useRef<Set<string>>(new Set());

  const currentQuestion = questions[stepIdx];
  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, [clearTimers]);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const speakLetterTile = useCallback(
    (letter: string) => {
      speakEnglish(letter.toUpperCase(), {
        enabled: settings.speechEnabled,
        accent: settings.accent,
        singleLetterOnly: true,
      });
    },
    [settings.speechEnabled, settings.accent]
  );

  const speakTargetWord = useCallback(
    (word: string, slow = false) => {
      speakEnglish(word, {
        enabled: settings.speechEnabled,
        accent: settings.accent,
        slow,
      });
    },
    [settings.speechEnabled, settings.accent]
  );

  const handleRestartRound = useCallback(() => {
    clearTimers();
    stopSpeech();
    const fresh = generatePhonicsRocketRound(settings.difficulty);
    setQuestions(fresh);
    setStepIdx(0);
    setGuidedSlots([null, null, null]);
    setWrongSlotIndices([]);
    setShowPhonemeHint(false);
    setFeedback(null);
    setCombo(0);
    setMaxCombo(0);
    setMistakes(0);
    setIsLaunching(false);
    setSummary(null);
    blendedWordsRef.current = new Set();
    masteredLettersRef.current = new Set();
  }, [clearTimers, settings.difficulty]);

  const usedBankIndices = new Set(
    guidedSlots.filter((s): s is { bankIdx: number; letter: string } => s !== null).map((s) => s.bankIdx)
  );

  const handleGuidedPickTile = (bankIdx: number, letter: string) => {
    if (isLaunching || summary) return;
    if (usedBankIndices.has(bankIdx)) return;
    const openIdx = guidedSlots.findIndex((s) => s === null);
    if (openIdx === -1) return;

    playSfx('tile', settings.sfxEnabled);
    speakLetterTile(letter);

    const next = [...guidedSlots];
    next[openIdx] = { bankIdx, letter };
    setGuidedSlots(next);
    setWrongSlotIndices([]);
    setFeedback(null);
  };

  const handleRemoveGuidedSlot = (slotIndex: number) => {
    if (isLaunching || summary) return;
    if (!guidedSlots[slotIndex]) return;
    playSfx('tap', settings.sfxEnabled);
    const next = [...guidedSlots];
    next[slotIndex] = null;
    setGuidedSlots(next);
    setWrongSlotIndices([]);
    setFeedback(null);
  };

  const handleClearGuidedSlots = () => {
    if (isLaunching || summary) return;
    playSfx('tap', settings.sfxEnabled);
    setGuidedSlots([null, null, null]);
    setWrongSlotIndices([]);
    setFeedback(null);
  };

  const handleLaunchGuided = () => {
    if (isLaunching || summary) return;
    const letters = guidedSlots.map((s) => s?.letter ?? null);
    const evalRes = evaluateRocketBlend(currentQuestion.wordDef.word, letters);
    if (!evalRes.isComplete) return;

    if (evalRes.isCorrect) {
      setIsLaunching(true);
      setWrongSlotIndices([]);
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setFeedback(`Blast off! ${currentQuestion.wordDef.phonemeCue} → ${currentQuestion.wordDef.word}!`);

      playSfx(nextCombo >= 3 ? 'streak' : 'celebrate', settings.sfxEnabled);
      speakEnglish(
        `${currentQuestion.wordDef.letters.join(', ')}! ${currentQuestion.wordDef.word}!`,
        {
          enabled: settings.speechEnabled,
          accent: settings.accent,
          slow: false,
        }
      );

      blendedWordsRef.current.add(currentQuestion.wordDef.word);
      currentQuestion.wordDef.letters.forEach((ch) =>
        masteredLettersRef.current.add(ch.toUpperCase())
      );
      onWordBlended(currentQuestion.wordDef.word);

      if (stepIdx + 1 >= questions.length) {
        const finalResult = calculateRocketRoundResult(mistakes, nextMaxCombo);
        scheduleTimer(() => {
          playSfx('fanfare', settings.sfxEnabled);
          setIsLaunching(false);
          setSummary(finalResult);
          onCompleteRound({
            earnedStars: finalResult.earnedStars,
            bonusStars: finalResult.bonusStars,
            bestCombo: nextMaxCombo,
            masteredWords: Array.from(blendedWordsRef.current),
            masteredLetters: Array.from(masteredLettersRef.current),
          });
        }, 950);
      } else {
        scheduleTimer(() => {
          setStepIdx((i) => i + 1);
          setGuidedSlots([null, null, null]);
          setWrongSlotIndices([]);
          setShowPhonemeHint(false);
          setFeedback(null);
          setIsLaunching(false);
        }, 1050);
      }
    } else {
      playSfx('hint', settings.sfxEnabled);
      setCombo(0);
      setMistakes((m) => m + 1);
      setWrongSlotIndices(evalRes.wrongIndices);
      setFeedback('Almost! Tap a highlighted pod to swap that letter, or press Listen.');
    }
  };

  const handleLabPick = (slotIndex: 0 | 1 | 2, letter: string) => {
    playSfx('tile', settings.sfxEnabled);
    speakLetterTile(letter);
    const next: [string, string, string] = [...labSlots] as [string, string, string];
    next[slotIndex] = letter;
    setLabSlots(next);
    setLabFeedback(null);
  };

  const handleLabBlend = () => {
    const res = lookupLabCvcWord(labSlots);
    if (res.isValidWord) {
      playSfx('celebrate', settings.sfxEnabled);
      setLabLaunching(true);
      setLabFeedback(`Awesome blend! ${labSlots.join(' · ')} makes "${res.word}"!`);
      speakEnglish(`${labSlots.join(', ')}! ${res.word}!`, {
        enabled: settings.speechEnabled,
        accent: settings.accent,
      });
      scheduleTimer(() => setLabLaunching(false), 850);
    } else {
      playSfx('hint', settings.sfxEnabled);
      setLabFeedback(`"${res.word}" is a silly word! Try swapping one letter to make a real word.`);
      speakEnglish(res.word, {
        enabled: settings.speechEnabled,
        accent: settings.accent,
        slow: true,
      });
    }
  };

  const activeSlots =
    mode === 'guided'
      ? guidedSlots.map((s) => s?.letter ?? null)
      : labSlots;
  const activeLaunching = mode === 'guided' ? isLaunching : labLaunching;
  const guidedAllFilled = guidedSlots.every((s) => s !== null);
  const labResult = lookupLabCvcWord(labSlots);

  return (
    <main className="relative min-h-screen w-full bg-[#EEF2FF] flex flex-col overflow-x-hidden">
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
            'linear-gradient(180deg, rgba(238,242,255,0.78) 0%, rgba(244,248,246,0.62) 55%, rgba(238,242,255,0.84) 100%)',
        }}
      />

      {/* Top HUD */}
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
              Phonics Rocket
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                טיל הצלילים · מחברים 3 אותיות למילה ומשגרים!
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {mode === 'guided' && (
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-display font-bold text-sm tabular-nums">
              <Rocket className="w-4 h-4 text-[#E11D48]" />
              <span>
                {stepIdx + 1}/{ROCKET_WORDS_PER_ROUND}
              </span>
            </div>
          )}

          {mode === 'guided' && combo >= 2 && (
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
            aria-label="Teacher and Parent Settings"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[#0D9488]" />
          </button>
        </div>
      </header>

      {/* Main Two-Zone Phonics Sandbox */}
      <section className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 py-5 md:px-8 flex flex-col gap-5">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-white/95 border border-[#D8E6DF] shadow-xs"
            role="tablist"
            aria-label="Phonics Rocket modes"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'guided'}
              onClick={() => {
                playSfx('tap', settings.sfxEnabled);
                setMode('guided');
              }}
              className={`px-4 py-2 rounded-xl font-display font-bold text-sm cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'guided'
                  ? 'bg-[#E11D48] text-white shadow-xs'
                  : 'text-[#3E635B] hover:text-[#16302B]'
              }`}
            >
              Guided Round (6 Words)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'lab'}
              onClick={() => {
                playSfx('tap', settings.sfxEnabled);
                setMode('lab');
              }}
              className={`px-4 py-2 rounded-xl font-display font-bold text-sm cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'lab'
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'text-[#3E635B] hover:text-[#16302B]'
              }`}
            >
              Free Blend Lab
            </button>
          </div>

          <div className="text-xs font-semibold text-[#3E635B] flex items-center gap-2">
            <span>CVC Blending</span>
            <span aria-hidden="true">·</span>
            <span>Start + Short Vowel + End</span>
          </div>
        </div>

        {/* Split Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: Launchpad & Rocket Visual Stage */}
          <div className="lg:col-span-5 bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-5 md:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#0284C7]">
                  {mode === 'guided' ? 'Target Picture' : 'Word Lab Preview'}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#16302B]">
                  {mode === 'guided'
                    ? 'Build the Word Rocket'
                    : labResult.isValidWord
                      ? `"${labResult.word}"`
                      : 'Mix & Discover'}
                </h2>
              </div>

              {mode === 'guided' ? (
                <VisualToken visualId={currentQuestion.wordDef.visualId} size="big" />
              ) : labResult.isValidWord && labResult.visualId ? (
                <VisualToken visualId={labResult.visualId} size="big" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#F0F7F4] border-2 border-dashed border-[#C3DFD5] flex items-center justify-center text-3xl">
                  🚀
                </div>
              )}
            </div>

            {mode === 'guided' && settings.showHebrewCues && (
              <div className="text-sm text-[#3E635B] flex items-center justify-between bg-[#F4F8F6] px-4 py-2 rounded-xl border border-[#E6F0EC]">
                <span>Clue:</span>
                <span className="rtl-cue font-semibold text-[#16302B]">
                  {currentQuestion.wordDef.hebrewLabel}
                </span>
              </div>
            )}

            {mode === 'lab' && (
              <div className="text-sm flex items-center justify-between bg-[#F4F8F6] px-4 py-2 rounded-xl border border-[#E6F0EC]">
                <span
                  className={`font-semibold ${
                    labResult.isValidWord ? 'text-[#047857]' : 'text-[#3E635B]'
                  }`}
                >
                  {labResult.isValidWord ? 'Real English CVC Word' : 'Try another combo'}
                </span>
                {settings.showHebrewCues && labResult.isValidWord && labResult.hebrewLabel && (
                  <span className="rtl-cue font-semibold text-[#16302B]">
                    {labResult.hebrewLabel}
                  </span>
                )}
              </div>
            )}

            {/* SVG Rocket Launchpad */}
            <div className="relative rounded-2xl bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0D9488]/30 border border-[#1E293B] p-4 flex flex-col items-center justify-center min-h-[250px] overflow-hidden">
              <div
                className={`w-full max-w-[230px] flex flex-col items-center ${
                  activeLaunching ? 'animate-rocket-blast' : ''
                }`}
              >
                <svg
                  viewBox="0 0 220 220"
                  className="w-48 h-48 select-none"
                  aria-hidden="true"
                >
                  {/* Twinkling Night Stars */}
                  <circle cx="28" cy="34" r="2.2" fill="#FDE047" />
                  <circle cx="192" cy="42" r="2.6" fill="#FDE047" />
                  <circle cx="44" cy="96" r="1.8" fill="#BAE6FD" />
                  <circle cx="176" cy="116" r="2" fill="#BAE6FD" />

                  {/* Left & Right Fins */}
                  <path
                    d="M72 132 L44 168 L74 162 Z"
                    fill="#E11D48"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M148 132 L176 168 L146 162 Z"
                    fill="#E11D48"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />

                  {/* Nose Cone */}
                  <path
                    d="M110 14 L144 56 L76 56 Z"
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />

                  {/* Rocket Body */}
                  <rect
                    x="74"
                    y="54"
                    width="72"
                    height="112"
                    rx="14"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeWidth="3"
                  />

                  {/* Thruster Nozzle */}
                  <path
                    d="M90 166 L130 166 L124 180 L96 180 Z"
                    fill="#475569"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />

                  {/* Thruster Flame */}
                  <path
                    d={
                      activeLaunching
                        ? 'M96 180 Q110 218 124 180 Q110 202 96 180 Z'
                        : 'M101 180 Q110 198 119 180 Z'
                    }
                    fill="#F97316"
                  />
                  <path
                    d={
                      activeLaunching
                        ? 'M102 180 Q110 206 118 180 Z'
                        : 'M105 180 Q110 190 115 180 Z'
                    }
                    fill="#FACC15"
                  />

                  {/* 3 Letter Fuel Windows */}
                  {[0, 1, 2].map((idx) => {
                    const y = 66 + idx * 32;
                    const ch = activeSlots[idx];
                    const isWrong = mode === 'guided' && wrongSlotIndices.includes(idx);
                    return (
                      <g key={idx}>
                        <rect
                          x="88"
                          y={y}
                          width="44"
                          height="27"
                          rx="8"
                          fill={
                            isWrong
                              ? '#FFE4E6'
                              : ch
                                ? idx === 1
                                  ? '#FEF3C7'
                                  : '#CCFBF1'
                                : '#E2E8F0'
                          }
                          stroke={
                            isWrong
                              ? '#E11D48'
                              : ch
                                ? idx === 1
                                  ? '#D97706'
                                  : '#0D9488'
                                : '#94A3B8'
                          }
                          strokeWidth="2"
                        />
                        <text
                          x="110"
                          y={y + 19}
                          textAnchor="middle"
                          fontSize="18"
                          fontWeight="700"
                          fill="#16302B"
                          fontFamily="Fredoka, sans-serif"
                        >
                          {ch ?? '?'}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="w-full h-2 rounded-full bg-emerald-400/30 mt-1" />
            </div>

            {/* Audio Helpers (Guided) */}
            {mode === 'guided' && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => speakTargetWord(currentQuestion.wordDef.word, false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-sm cursor-pointer transition-transform active:scale-95"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen Word</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakTargetWord(currentQuestion.wordDef.word, true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-display font-bold text-sm cursor-pointer transition-transform active:scale-95"
                >
                  <Turtle className="w-4 h-4" />
                  <span>Slow</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', settings.sfxEnabled);
                    setShowPhonemeHint((h) => !h);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-display font-bold text-sm cursor-pointer transition-transform active:scale-95"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Hint</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Zone: Fuel Tiles / Word Lab Controls */}
          <div className="lg:col-span-7 bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-5 md:p-6 flex flex-col justify-between gap-5">
            {mode === 'guided' ? (
              <>
                <div className="flex flex-col gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#16302B]">
                      1. Tap 3 Letter Pods in Order
                    </h3>
                    <p className="text-sm text-[#3E635B] mt-0.5">
                      Pick the start sound, short vowel, and ending sound to launch the rocket.
                    </p>
                  </div>

                  {showPhonemeHint && (
                    <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-semibold">
                      Sound it out: <span className="ltr-strict font-display">{currentQuestion.wordDef.phonemeCue}</span>
                    </div>
                  )}

                  {/* 3 Rocket Pod Slots */}
                  <div className="ltr-strict grid grid-cols-3 gap-3">
                    {guidedSlots.map((slot, idx) => {
                      const isWrong = wrongSlotIndices.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleRemoveGuidedSlot(idx)}
                          aria-label={`Rocket pod ${SLOT_LABELS[idx]}: ${slot?.letter ?? 'empty'}`}
                          className={`min-h-[82px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                            isWrong
                              ? 'bg-rose-50 border-[#E11D48] text-[#9F1239] animate-gentle-nudge'
                              : slot
                                ? idx === 1
                                  ? 'bg-amber-50 border-amber-400 text-[#16302B]'
                                  : 'bg-[#CCFBF1] border-[#0D9488] text-[#16302B]'
                                : 'bg-[#F4F8F6] border-dashed border-[#94A3B8] text-[#3E635B]'
                          }`}
                        >
                          <span className="text-[11px] font-bold uppercase tracking-wide opacity-75">
                            {SLOT_LABELS[idx]}
                          </span>
                          <span className="font-display text-3xl font-bold leading-none">
                            {slot ? slot.letter : '·'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Letter Tile Bank */}
                  <div>
                    <div className="text-xs font-bold text-[#3E635B] mb-2">
                      Letter Fuel Bank
                    </div>
                    <div className="ltr-strict flex flex-wrap gap-2.5">
                      {currentQuestion.tileBank.map((letter, bankIdx) => {
                        const used = usedBankIndices.has(bankIdx);
                        const isVowel = ['a', 'e', 'i', 'o', 'u'].includes(letter);
                        return (
                          <button
                            key={`${bankIdx}-${letter}`}
                            type="button"
                            disabled={used || isLaunching}
                            onClick={() => handleGuidedPickTile(bankIdx, letter)}
                            aria-label={`Letter tile ${letter}`}
                            className={`min-w-[60px] h-14 px-4 rounded-2xl border-2 font-display text-2xl font-bold transition-transform cursor-pointer ${
                              used
                                ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                                : isVowel
                                  ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950 active:scale-95 shadow-xs'
                                  : 'bg-white hover:bg-[#F0F7F4] border-[#C3DFD5] text-[#16302B] active:scale-95 shadow-xs'
                            }`}
                          >
                            {letter}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2 border-t border-[#E6F0EC]">
                  {feedback && (
                    <div
                      className={`px-4 py-2.5 rounded-2xl border text-sm font-semibold ${
                        wrongSlotIndices.length > 0
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : 'bg-emerald-50 border-emerald-200 text-[#065F46]'
                      }`}
                    >
                      {feedback}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleClearGuidedSlots}
                      disabled={isLaunching}
                      className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Clear</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLaunchGuided}
                      disabled={!guidedAllFilled || isLaunching}
                      className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-base shadow-sm transition-transform whitespace-nowrap ${
                        guidedAllFilled && !isLaunching
                          ? 'bg-[#E11D48] hover:bg-[#BE123C] text-white cursor-pointer active:scale-95'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Rocket className="w-5 h-5" />
                      <span>Blend &amp; Launch!</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Free Blend Lab Mode */
              <>
                <div className="flex flex-col gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#16302B]">
                      Free Blend Lab
                    </h3>
                    <p className="text-sm text-[#3E635B] mt-0.5">
                      Mix any Start + Short Vowel + End sound to see if it makes a real English word!
                    </p>
                  </div>

                  {/* Start Consonant Row */}
                  <div>
                    <div className="text-xs font-bold text-[#0D9488] mb-1.5">
                      Start Sound
                    </div>
                    <div className="ltr-strict flex flex-wrap gap-2">
                      {LAB_ONSETS.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => handleLabPick(0, ch)}
                          className={`min-w-[46px] h-11 px-3 rounded-xl border-2 font-display text-lg font-bold cursor-pointer transition-colors ${
                            labSlots[0] === ch
                              ? 'bg-[#0D9488] text-white border-[#0D9488]'
                              : 'bg-white hover:bg-[#F0F7F4] border-[#D8E6DF] text-[#16302B]'
                          }`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Short Vowel Row */}
                  <div>
                    <div className="text-xs font-bold text-[#D97706] mb-1.5">
                      Middle Short Vowel
                    </div>
                    <div className="ltr-strict flex flex-wrap gap-2">
                      {LAB_VOWELS.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => handleLabPick(1, v)}
                          className={`min-w-[52px] h-11 px-3.5 rounded-xl border-2 font-display text-lg font-bold cursor-pointer transition-colors ${
                            labSlots[1] === v
                              ? 'bg-[#D97706] text-white border-[#D97706]'
                              : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-950'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ending Sound Row */}
                  <div>
                    <div className="text-xs font-bold text-[#0284C7] mb-1.5">
                      Ending Sound
                    </div>
                    <div className="ltr-strict flex flex-wrap gap-2">
                      {LAB_CODAS.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => handleLabPick(2, ch)}
                          className={`min-w-[46px] h-11 px-3 rounded-xl border-2 font-display text-lg font-bold cursor-pointer transition-colors ${
                            labSlots[2] === ch
                              ? 'bg-[#0284C7] text-white border-[#0284C7]'
                              : 'bg-white hover:bg-[#E0F2FE] border-[#D8E6DF] text-[#16302B]'
                          }`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2 border-t border-[#E6F0EC]">
                  {labFeedback && (
                    <div
                      className={`px-4 py-2.5 rounded-2xl border text-sm font-semibold ${
                        labResult.isValidWord
                          ? 'bg-emerald-50 border-emerald-200 text-[#065F46]'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                      }`}
                    >
                      {labFeedback}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleLabBlend}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base shadow-sm cursor-pointer active:scale-95 whitespace-nowrap"
                    >
                      <Rocket className="w-5 h-5" />
                      <span>Blend &amp; Say &ldquo;{labSlots.join('')}&rdquo;</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Round Summary Modal */}
      {summary && (
        <div
          className="fixed inset-0 z-50 bg-[#16302B]/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Phonics Rocket Complete"
        >
          <div className="bg-white w-full max-w-md rounded-3xl border border-[#D8E6DF] shadow-xl p-6 text-center flex flex-col items-center gap-4 animate-pop-celebrate">
            <div className="w-16 h-16 rounded-2xl bg-rose-100 text-[#E11D48] flex items-center justify-center">
              <Rocket className="w-8 h-8" />
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-[#16302B]">
                Rocket Mission Complete!
              </h2>
              <p className="text-sm text-[#3E635B] mt-1">
                You blended all {ROCKET_WORDS_PER_ROUND} CVC words and earned the Phonics Astronaut badge!
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 py-1">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`w-9 h-9 ${
                    idx <= summary.earnedStars
                      ? 'fill-amber-400 text-amber-500'
                      : 'text-slate-200'
                  }`}
                />
              ))}
            </div>

            <div className="w-full p-3.5 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF] flex items-center justify-around text-sm">
              <div>
                <div className="text-xs text-[#3E635B]">Stars Earned</div>
                <div className="font-display font-bold text-lg text-[#16302B] tabular-nums">
                  +{summary.earnedStars + summary.bonusStars} ★
                </div>
              </div>
              <div className="h-8 w-px bg-[#D8E6DF]" />
              <div>
                <div className="text-xs text-[#3E635B]">Best Streak</div>
                <div className="font-display font-bold text-lg text-[#16302B] tabular-nums">
                  {maxCombo}x
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 w-full pt-1">
              <button
                type="button"
                onClick={onBackToArcade}
                className="flex-1 px-4 py-3 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-display font-bold text-sm cursor-pointer"
              >
                Back to Arcade
              </button>
              <button
                type="button"
                onClick={handleRestartRound}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-display font-bold text-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
