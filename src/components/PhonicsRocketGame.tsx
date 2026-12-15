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

type LaunchPhase = 'idle' | 'countdown' | 'liftoff';

interface SparkParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const RocketSparkCanvas: React.FC<{
  phase: LaunchPhase;
  boostersDetached: boolean;
}> = ({ phase, boostersDetached }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const phaseRef = useRef<LaunchPhase>(phase);
  const detachedRef = useRef<boolean>(boostersDetached);
  const liftoffStartRef = useRef<number>(0);

  useEffect(() => {
    const prev = phaseRef.current;
    phaseRef.current = phase;
    if (phase === 'liftoff' && prev !== 'liftoff') {
      liftoffStartRef.current = performance.now();
    }
  }, [phase]);

  useEffect(() => {
    detachedRef.current = boostersDetached;
  }, [boostersDetached]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (phase === 'idle' && particlesRef.current.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const spawn = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      maxLife: number,
      color: string
    ) => {
      particlesRef.current.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx,
        vy,
        life: maxLife,
        maxLife,
        size,
        color,
      });
    };

    const tick = (now: number) => {
      const { w, h } = syncSize();
      ctx.clearRect(0, 0, w, h);

      const currentPhase = phaseRef.current;
      const centerX = w * 0.5;
      const baseNozzleY = h * 0.77;

      if (currentPhase === 'countdown') {
        const colors = ['#FDE047', '#FBBF24', '#FB923C'];
        for (let i = 0; i < 3; i++) {
          const offset = i === 0 ? 0 : i === 1 ? -34 : 34;
          const color = colors[Math.floor(Math.random() * colors.length)];
          spawn(
            centerX + offset + (Math.random() - 0.5) * 8,
            baseNozzleY + (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 2.2,
            0.8 + Math.random() * 1.8,
            1.4 + Math.random() * 1.6,
            18 + Math.random() * 14,
            color
          );
        }
      } else if (currentPhase === 'liftoff') {
        const elapsed = Math.max(0, now - liftoffStartRef.current);
        const climbProgress = Math.min(1, elapsed / 1180);
        const liftPx =
          climbProgress < 0.2
            ? 0
            : Math.pow((climbProgress - 0.2) / 0.8, 1.55) * (h * 0.96);
        const nozzleY = Math.max(-20, baseNozzleY - liftPx);

        const corePalette = detachedRef.current
          ? ['#FFFFFF', '#FEF08A', '#FDE047', '#BAE6FD']
          : ['#FEF08A', '#FDE047', '#F97316', '#FFFFFF'];

        // Dense golden spark jet from main upper-stage nozzle
        const count = detachedRef.current ? 8 : 6;
        for (let i = 0; i < count; i++) {
          const color = corePalette[Math.floor(Math.random() * corePalette.length)];
          spawn(
            centerX + (Math.random() - 0.5) * 12,
            nozzleY + Math.random() * 6,
            (Math.random() - 0.5) * 3.8,
            3.2 + Math.random() * 4.2,
            1.8 + Math.random() * 2.1,
            20 + Math.random() * 18,
            color
          );
        }

        // Side booster nozzles emit sparks before mid-flight separation
        if (!detachedRef.current && elapsed < 520) {
          for (const side of [-34, 34]) {
            for (let i = 0; i < 3; i++) {
              spawn(
                centerX + side + (Math.random() - 0.5) * 6,
                nozzleY + Math.random() * 5,
                (side < 0 ? -0.6 : 0.6) + (Math.random() - 0.5) * 1.8,
                2.5 + Math.random() * 3.2,
                1.5 + Math.random() * 1.6,
                16 + Math.random() * 14,
                Math.random() > 0.35 ? '#FDE047' : '#FB923C'
              );
            }
          }
        }
      }

      // Draw & integrate glowing spark trails
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const nextParticles: SparkParticle[] = [];

      for (const p of particlesRef.current) {
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14; // gravity + downward exhaust momentum
        p.vx *= 0.98;
        p.life -= 1;

        if (p.life > 0 && p.y < h + 20) {
          const alpha = Math.max(0, p.life / p.maxLife);
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.shadowBlur = 8;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          nextParticles.push(p);
        }
      }

      ctx.restore();
      particlesRef.current = nextParticles;

      if (phaseRef.current !== 'idle' || particlesRef.current.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
    />
  );
};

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
  const [guidedLaunchPhase, setGuidedLaunchPhase] = useState<LaunchPhase>('idle');
  const [countdownNum, setCountdownNum] = useState<3 | 2 | 1 | null>(null);
  const [boostersDetached, setBoostersDetached] = useState(false);
  const [summary, setSummary] = useState<{
    earnedStars: number;
    bonusStars: number;
  } | null>(null);

  // Free Blend Lab state
  const [labSlots, setLabSlots] = useState<[string, string, string]>(['c', 'a', 't']);
  const [labLaunchPhase, setLabLaunchPhase] = useState<LaunchPhase>('idle');
  const [labFeedback, setLabFeedback] = useState<string | null>(null);

  const isLaunching = guidedLaunchPhase !== 'idle';
  const labLaunching = labLaunchPhase !== 'idle';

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
    setGuidedLaunchPhase('idle');
    setLabLaunchPhase('idle');
    setCountdownNum(null);
    setBoostersDetached(false);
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
      clearTimers();
      setGuidedLaunchPhase('countdown');
      setCountdownNum(3);
      setBoostersDetached(false);
      setWrongSlotIndices([]);
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setFeedback(`Ignition sequence! ${currentQuestion.wordDef.phonemeCue} → ${currentQuestion.wordDef.word}!`);

      playSfx('countdown', settings.sfxEnabled);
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

      // Quick 3 -> 2 -> 1 countdown ticks (250ms per beat)
      scheduleTimer(() => {
        setCountdownNum(2);
        playSfx('countdown', settings.sfxEnabled);
      }, 250);
      scheduleTimer(() => {
        setCountdownNum(1);
        playSfx('countdown', settings.sfxEnabled);
      }, 500);

      // Liftoff at 750ms
      scheduleTimer(() => {
        setCountdownNum(null);
        setGuidedLaunchPhase('liftoff');
        setFeedback(`Blast off! ${currentQuestion.wordDef.phonemeCue} → ${currentQuestion.wordDef.word}!`);
        playSfx('rocket', settings.sfxEnabled);
        playSfx(nextCombo >= 3 ? 'streak' : 'celebrate', settings.sfxEnabled);
      }, 750);

      // Mid-flight twin side booster separation + upper-stage plasma ignite at 1280ms
      scheduleTimer(() => {
        setBoostersDetached(true);
        playSfx('stage', settings.sfxEnabled);
      }, 1280);

      if (stepIdx + 1 >= questions.length) {
        const finalResult = calculateRocketRoundResult(mistakes, nextMaxCombo);
        scheduleTimer(() => {
          playSfx('fanfare', settings.sfxEnabled);
          setGuidedLaunchPhase('idle');
          setBoostersDetached(false);
          setCountdownNum(null);
          setSummary(finalResult);
          onCompleteRound({
            earnedStars: finalResult.earnedStars,
            bonusStars: finalResult.bonusStars,
            bestCombo: nextMaxCombo,
            masteredWords: Array.from(blendedWordsRef.current),
            masteredLetters: Array.from(masteredLettersRef.current),
          });
        }, 2160);
      } else {
        scheduleTimer(() => {
          setStepIdx((i) => i + 1);
          setGuidedSlots([null, null, null]);
          setWrongSlotIndices([]);
          setShowPhonemeHint(false);
          setFeedback(null);
          setGuidedLaunchPhase('idle');
          setBoostersDetached(false);
          setCountdownNum(null);
        }, 2180);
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
    if (labLaunching) return;
    playSfx('tile', settings.sfxEnabled);
    speakLetterTile(letter);
    const next: [string, string, string] = [...labSlots] as [string, string, string];
    next[slotIndex] = letter;
    setLabSlots(next);
    setLabFeedback(null);
  };

  const handleLabBlend = () => {
    if (labLaunching) return;
    const res = lookupLabCvcWord(labSlots);
    if (res.isValidWord) {
      clearTimers();
      setLabLaunchPhase('countdown');
      setCountdownNum(3);
      setBoostersDetached(false);
      setLabFeedback(`Countdown ready... ${labSlots.join(' · ')} makes "${res.word}"!`);
      playSfx('countdown', settings.sfxEnabled);
      speakEnglish(`${labSlots.join(', ')}! ${res.word}!`, {
        enabled: settings.speechEnabled,
        accent: settings.accent,
      });

      scheduleTimer(() => {
        setCountdownNum(2);
        playSfx('countdown', settings.sfxEnabled);
      }, 250);
      scheduleTimer(() => {
        setCountdownNum(1);
        playSfx('countdown', settings.sfxEnabled);
      }, 500);
      scheduleTimer(() => {
        setCountdownNum(null);
        setLabLaunchPhase('liftoff');
        setLabFeedback(`Awesome blast off! ${labSlots.join(' · ')} makes "${res.word}"!`);
        playSfx('rocket', settings.sfxEnabled);
        playSfx('celebrate', settings.sfxEnabled);
      }, 750);
      scheduleTimer(() => {
        setBoostersDetached(true);
        playSfx('stage', settings.sfxEnabled);
      }, 1280);
      scheduleTimer(() => {
        setLabLaunchPhase('idle');
        setBoostersDetached(false);
        setCountdownNum(null);
      }, 2160);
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
  const activeLaunchPhase: LaunchPhase =
    mode === 'guided' ? guidedLaunchPhase : labLaunchPhase;
  const activeLaunching = activeLaunchPhase === 'liftoff';
  const isRumbling =
    activeLaunchPhase === 'countdown' || (activeLaunching && !boostersDetached);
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
                clearTimers();
                setGuidedLaunchPhase('idle');
                setLabLaunchPhase('idle');
                setCountdownNum(null);
                setBoostersDetached(false);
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
                clearTimers();
                setGuidedLaunchPhase('idle');
                setLabLaunchPhase('idle');
                setCountdownNum(null);
                setBoostersDetached(false);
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

            {/* Realistic Multi-Stage Rocket Launchpad */}
            <div
              data-launch-phase={activeLaunchPhase}
              data-boosters-detached={boostersDetached ? 'true' : 'false'}
              className={`relative rounded-2xl bg-gradient-to-b from-[#090F24] via-[#172554] to-[#0F766E]/40 border border-[#1E293B] p-4 flex flex-col items-center justify-end min-h-[268px] overflow-hidden ${
                isRumbling ? 'animate-launchpad-rumble' : ''
              }`}
            >
              {/* Launch Telemetry Readout (Unboxed) */}
              <div className="absolute top-3 left-3.5 z-30 flex items-center gap-2 text-[11px] font-mono font-bold tracking-wider uppercase tabular-nums text-sky-200/90 pointer-events-none">
                <span>
                  {activeLaunchPhase === 'countdown'
                    ? `T-${countdownNum ?? 1} · IGNITION`
                    : activeLaunching
                      ? boostersDetached
                        ? 'STAGE 2 · PLASMA BOOST'
                        : 'STAGE 1 · LIFTOFF'
                      : 'PAD READY'}
                </span>
              </div>

              {/* Big Centered Countdown Overlay */}
              {activeLaunchPhase === 'countdown' && countdownNum !== null && (
                <div
                  key={countdownNum}
                  className="absolute top-8 right-6 z-30 font-display text-5xl font-bold text-amber-300 drop-shadow-[0_2px_10px_rgba(251,191,36,0.75)] tabular-nums pointer-events-none animate-countdown-pop"
                >
                  {countdownNum}
                </div>
              )}

              {/* Rushing Starfield Sky Backdrop */}
              <svg
                viewBox="0 0 260 220"
                className={`absolute inset-0 w-full h-full pointer-events-none select-none ${
                  activeLaunching ? 'animate-rocket-stars' : ''
                }`}
                aria-hidden="true"
              >
                <circle cx="32" cy="28" r="1.8" fill="#FDE047" opacity="0.9" />
                <circle cx="222" cy="36" r="2.2" fill="#FDE047" opacity="0.85" />
                <circle cx="58" cy="76" r="1.4" fill="#BAE6FD" opacity="0.8" />
                <circle cx="204" cy="92" r="1.9" fill="#BAE6FD" opacity="0.85" />
                <circle cx="152" cy="24" r="1.3" fill="#FFFFFF" opacity="0.7" />
                <circle cx="88" cy="48" r="1.6" fill="#FDE68A" opacity="0.75" />
                <circle cx="236" cy="128" r="1.5" fill="#FFFFFF" opacity="0.6" />
                {activeLaunching && (
                  <g opacity="0.6">
                    <line x1="32" y1="28" x2="32" y2="56" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />
                    <line x1="222" y1="36" x2="222" y2="68" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />
                    <line x1="58" y1="76" x2="58" y2="106" stroke="#BAE6FD" strokeWidth="1.4" strokeLinecap="round" />
                    <line x1="204" y1="92" x2="204" y2="122" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" />
                  </g>
                )}
              </svg>

              {/* Launch Gantry Tower & Retracting Clamp Arm (Stationary on Pad) */}
              <svg
                viewBox="0 0 240 220"
                className="absolute inset-0 w-full h-full pointer-events-none select-none"
                aria-hidden="true"
              >
                {/* Steel Gantry Lattice Tower */}
                <g opacity="0.88">
                  <rect x="26" y="64" width="6" height="132" rx="2" fill="#475569" />
                  <rect x="44" y="64" width="6" height="132" rx="2" fill="#334155" />
                  <path
                    d="M29 78 L47 96 M47 78 L29 96 M29 104 L47 122 M47 104 L29 122 M29 130 L47 148 M47 130 L29 148 M29 156 L47 174 M47 156 L29 174"
                    stroke="#64748B"
                    strokeWidth="2"
                  />
                  <rect x="20" y="192" width="38" height="8" rx="3" fill="#1E293B" />
                </g>

                {/* Hinged Umbilical Clamp Arm */}
                <g className={activeLaunching ? 'animate-rocket-gantry' : ''}>
                  <rect x="46" y="96" width="34" height="6" rx="3" fill="#94A3B8" />
                  <circle cx="48" cy="99" r="4" fill="#F59E0B" />
                </g>

                {/* Launchpad Flame Trench & Heat Glow */}
                <ellipse
                  cx="120"
                  cy="198"
                  rx="68"
                  ry="11"
                  fill={
                    activeLaunching
                      ? '#F97316'
                      : activeLaunchPhase === 'countdown'
                        ? '#FBBF24'
                        : '#38BDF8'
                  }
                  opacity={
                    activeLaunching
                      ? '0.68'
                      : activeLaunchPhase === 'countdown'
                        ? '0.42'
                        : '0.16'
                  }
                  className={activeLaunching ? 'animate-rocket-pad-glow' : ''}
                />
                <rect x="60" y="196" width="120" height="10" rx="4" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
              </svg>

              {/* Volumetric Exhaust Smoke Clouds During Countdown & Liftoff */}
              {(activeLaunchPhase === 'countdown' || activeLaunching) && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-56 h-20 pointer-events-none z-10">
                  <svg viewBox="0 0 220 80" className="w-full h-full overflow-visible" aria-hidden="true">
                    <g className={activeLaunching ? 'animate-rocket-smoke-l' : 'opacity-60'}>
                      <circle cx="102" cy="58" r="14" fill="#F8FAFC" opacity="0.92" />
                      <circle cx="86" cy="60" r="11" fill="#E2E8F0" opacity="0.88" />
                      <circle cx="94" cy="50" r="9" fill="#FDE68A" opacity="0.72" />
                    </g>
                    <g className={activeLaunching ? 'animate-rocket-smoke-r' : 'opacity-60'}>
                      <circle cx="118" cy="58" r="14" fill="#F8FAFC" opacity="0.92" />
                      <circle cx="134" cy="60" r="11" fill="#E2E8F0" opacity="0.88" />
                      <circle cx="126" cy="50" r="9" fill="#FDE68A" opacity="0.72" />
                    </g>
                  </svg>
                </div>
              )}

              {/* 60fps Dynamic Particle Spark Trails */}
              <RocketSparkCanvas
                phase={activeLaunchPhase}
                boostersDetached={boostersDetached}
              />

              {/* Multi-Stage Rocket Body Container */}
              <div
                className={`relative z-10 w-full max-w-[230px] flex flex-col items-center ${
                  activeLaunching ? 'animate-rocket-blast' : ''
                }`}
              >
                <svg
                  viewBox="0 0 220 230"
                  className="w-48 h-48 select-none overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="rocketHullGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#E2E8F0" />
                      <stop offset="40%" stopColor="#FFFFFF" />
                      <stop offset="85%" stopColor="#CBD5E1" />
                      <stop offset="100%" stopColor="#94A3B8" />
                    </linearGradient>
                    <linearGradient id="rocketNoseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F59E0B" />
                      <stop offset="50%" stopColor="#FBBF24" />
                      <stop offset="100%" stopColor="#D97706" />
                    </linearGradient>
                    <linearGradient id="boosterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#CBD5E1" />
                      <stop offset="45%" stopColor="#F8FAFC" />
                      <stop offset="100%" stopColor="#94A3B8" />
                    </linearGradient>
                    <filter id="plasmaGlow" x="-45%" y="-25%" width="190%" height="180%">
                      <feGaussianBlur stdDeviation="4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Twin Strap-On Side Boosters (Detach Mid-Flight!) */}
                  <g className={activeLaunching ? 'animate-booster-left' : ''}>
                    {/* Connector Struts */}
                    <rect x="66" y="102" width="10" height="4" rx="1.5" fill="#64748B" />
                    <rect x="66" y="144" width="10" height="4" rx="1.5" fill="#64748B" />
                    {/* Left Booster Cone + Cylinder + Nozzle */}
                    <path d="M58 84 L67 100 L49 100 Z" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
                    <rect x="49" y="100" width="18" height="58" rx="4" fill="url(#boosterGrad)" stroke="#64748B" strokeWidth="1.8" />
                    <rect x="50" y="144" width="16" height="5" fill="#E11D48" />
                    <path d="M51 158 L65 158 L63 168 L53 168 Z" fill="#334155" />
                    {(activeLaunchPhase === 'countdown' || activeLaunching) && (
                      <g filter="url(#plasmaGlow)" className="animate-rocket-flame">
                        <path
                          d={
                            activeLaunching
                              ? 'M52 168 Q58 206 64 168 Z'
                              : 'M54 168 Q58 186 62 168 Z'
                          }
                          fill="#F97316"
                        />
                        <path
                          d={
                            activeLaunching
                              ? 'M55 168 Q58 192 61 168 Z'
                              : 'M56 168 Q58 180 60 168 Z'
                          }
                          fill="#FEF08A"
                        />
                      </g>
                    )}
                  </g>

                  <g className={activeLaunching ? 'animate-booster-right' : ''}>
                    {/* Connector Struts */}
                    <rect x="144" y="102" width="10" height="4" rx="1.5" fill="#64748B" />
                    <rect x="144" y="144" width="10" height="4" rx="1.5" fill="#64748B" />
                    {/* Right Booster Cone + Cylinder + Nozzle */}
                    <path d="M162 84 L171 100 L153 100 Z" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
                    <rect x="153" y="100" width="18" height="58" rx="4" fill="url(#boosterGrad)" stroke="#64748B" strokeWidth="1.8" />
                    <rect x="154" y="144" width="16" height="5" fill="#E11D48" />
                    <path d="M155 158 L169 158 L167 168 L157 168 Z" fill="#334155" />
                    {(activeLaunchPhase === 'countdown' || activeLaunching) && (
                      <g filter="url(#plasmaGlow)" className="animate-rocket-flame">
                        <path
                          d={
                            activeLaunching
                              ? 'M156 168 Q162 206 168 168 Z'
                              : 'M158 168 Q162 186 166 168 Z'
                          }
                          fill="#F97316"
                        />
                        <path
                          d={
                            activeLaunching
                              ? 'M159 168 Q162 192 165 168 Z'
                              : 'M160 168 Q162 180 164 168 Z'
                          }
                          fill="#FEF08A"
                        />
                      </g>
                    )}
                  </g>

                  {/* Left & Right Core Stabilizer Fins */}
                  <path
                    d="M74 128 L56 168 L76 164 Z"
                    fill="#E11D48"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M146 128 L164 168 L144 164 Z"
                    fill="#BE123C"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <rect x="107" y="138" width="6" height="30" rx="3" fill="#E11D48" />

                  {/* Shaded Core Nose Cone */}
                  <path
                    d="M110 12 C126 28, 140 44, 146 56 L74 56 C80 44, 94 28, 110 12 Z"
                    fill="url(#rocketNoseGrad)"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  {/* Metallic Rocket Fuselage */}
                  <rect
                    x="74"
                    y="54"
                    width="72"
                    height="112"
                    rx="14"
                    fill="url(#rocketHullGrad)"
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                  />
                  <rect x="75" y="152" width="70" height="7" fill="#E11D48" opacity="0.9" />

                  {/* Core Thruster Nozzle Bell */}
                  <path
                    d="M88 166 L132 166 L126 182 L94 182 Z"
                    fill="#334155"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  />
                  <ellipse
                    cx="110"
                    cy="182"
                    rx="14"
                    ry="3"
                    fill={boostersDetached ? '#7DD3FC' : '#F97316'}
                    opacity={activeLaunching || activeLaunchPhase === 'countdown' ? '0.95' : '0.45'}
                  />

                  {/* Layered Glowing Plasma Exhaust Plume */}
                  <g
                    filter={activeLaunching || activeLaunchPhase === 'countdown' ? 'url(#plasmaGlow)' : undefined}
                    className={
                      activeLaunching
                        ? 'animate-plasma-ignite'
                        : activeLaunchPhase === 'countdown'
                          ? 'animate-rocket-flame'
                          : ''
                    }
                  >
                    {/* Outer Plasma Aura */}
                    <path
                      d={
                        activeLaunching
                          ? boostersDetached
                            ? 'M88 182 Q110 264 132 182 Q110 232 88 182 Z'
                            : 'M92 182 Q110 246 128 182 Q110 218 92 182 Z'
                          : activeLaunchPhase === 'countdown'
                            ? 'M97 182 Q110 214 123 182 Z'
                            : 'M101 182 Q110 198 119 182 Z'
                      }
                      fill={boostersDetached ? '#F59E0B' : '#EA580C'}
                      opacity="0.92"
                    />
                    {/* Mid Plasma Cone */}
                    <path
                      d={
                        activeLaunching
                          ? boostersDetached
                            ? 'M95 182 Q110 248 125 182 Z'
                            : 'M97 182 Q110 232 123 182 Z'
                          : activeLaunchPhase === 'countdown'
                            ? 'M100 182 Q110 206 120 182 Z'
                            : 'M103 182 Q110 194 117 182 Z'
                      }
                      fill={boostersDetached ? '#FDE047' : '#F97316'}
                    />
                    {/* Inner Supersonic Plasma Core (flares bright cyan-white after booster sep!) */}
                    <path
                      d={
                        activeLaunching
                          ? boostersDetached
                            ? 'M101 182 Q110 230 119 182 Z'
                            : 'M102 182 Q110 216 118 182 Z'
                          : 'M106 182 Q110 192 114 182 Z'
                      }
                      fill={boostersDetached ? '#E0F2FE' : '#FEF08A'}
                    />
                    {activeLaunching && (
                      <g>
                        <ellipse cx="110" cy="198" rx="4" ry="7" fill="#FFFFFF" opacity="0.88" />
                        <ellipse cx="110" cy="216" rx="2.8" ry="5" fill={boostersDetached ? '#7DD3FC' : '#FEF08A'} opacity="0.8" />
                      </g>
                    )}
                  </g>

                  {/* 3 Letter Fuel Windows */}
                  {[0, 1, 2].map((idx) => {
                    const y = 64 + idx * 29;
                    const ch = activeSlots[idx];
                    const isWrong = mode === 'guided' && wrongSlotIndices.includes(idx);
                    return (
                      <g key={idx}>
                        <rect
                          x="88"
                          y={y}
                          width="44"
                          height="25"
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
                          y={y + 18}
                          textAnchor="middle"
                          fontSize="17"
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
