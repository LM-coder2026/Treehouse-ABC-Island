import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eraser,
  Flame,
  Mic,
  Play,
  Settings,
  Star,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LETTERS_DATA } from '../data/curriculum';
import { Point2D, StrokePath } from '../data/letterStrokes';
import {
  calculateStreakBonus,
  evaluateTraceProgress,
  getTracingGlyphs,
} from '../game/tracing';
import { GameSettings, ProgressState, TraceMode } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';
import { EchoChallenge } from './EchoChallenge';
import { VisualToken } from './VisualToken';

interface LetterTracingStudioProps {
  initialLetterUpper?: string;
  settings: GameSettings;
  progress: ProgressState;
  onRecordTraceSuccess: (payload: {
    tracedKeys: string[];
    masteredUpper: string;
    earnedStars: number;
    combo: number;
  }) => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onBackToArcade: () => void;
}

const ALPHABET_ORDER = LETTERS_DATA.map((l) => l.upper).sort();

interface GlyphPadProps {
  glyphKey: string;
  strokes: StrokePath[];
  activeStrokeHighlight: boolean;
  guideAnimKey: number;
  resetToken: number;
  completed: boolean;
  onProgressChange: (glyphKey: string, coverage: number, isComplete: boolean) => void;
}

const GlyphTracePad: React.FC<GlyphPadProps> = ({
  glyphKey,
  strokes,
  activeStrokeHighlight,
  guideAnimKey,
  resetToken,
  completed,
  onProgressChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const userStrokesRef = useRef<Point2D[][]>([]);
  const activeStrokeRef = useRef<Point2D[] | null>(null);
  const isDrawingRef = useRef(false);
  const [coveragePct, setCoveragePct] = useState(0);
  const guideProgressRef = useRef<{ active: boolean; startMs: number }>({
    active: false,
    startMs: 0,
  });

  const renderCanvas = useCallback(
    (guidePhase?: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const cssSize = Math.max(220, Math.round(rect.width || 280));
      const targetPx = Math.round(cssSize * dpr);
      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const size = cssSize;
      const toPx = (pt: Point2D) => ({
        x: (pt.x / 100) * size,
        y: (pt.y / 100) * size,
      });

      // Warm cream handwriting paper background
      ctx.fillStyle = completed ? '#ECFDF5' : '#FFFDF7';
      ctx.fillRect(0, 0, size, size);

      // Classic elementary ruled lines (sky line 15%, dotted midline 41%, grass line 85%)
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.moveTo(14, size * 0.15);
      ctx.lineTo(size - 14, size * 0.15);
      ctx.stroke();

      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(14, size * 0.41);
      ctx.lineTo(size - 14, size * 0.41);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#86EFAC';
      ctx.beginPath();
      ctx.moveTo(14, size * 0.85);
      ctx.lineTo(size - 14, size * 0.85);
      ctx.stroke();

      // Thick soft guide track
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < strokes.length; i++) {
        const s = strokes[i];
        if (s.length < 2) continue;
        ctx.strokeStyle = activeStrokeHighlight
          ? 'rgba(13, 148, 136, 0.22)'
          : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = size * 0.088;
        ctx.beginPath();
        const p0 = toPx(s[0]);
        ctx.moveTo(p0.x, p0.y);
        for (let k = 1; k < s.length; k++) {
          const pk = toPx(s[k]);
          ctx.lineTo(pk.x, pk.y);
        }
        ctx.stroke();

        // Crisp center dashed hint line
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = 'rgba(22, 48, 43, 0.25)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Draw user's traced ink
      const allDrawn = [...userStrokesRef.current];
      if (activeStrokeRef.current) {
        allDrawn.push(activeStrokeRef.current);
      }

      ctx.strokeStyle = completed ? '#10B981' : '#0D9488';
      ctx.lineWidth = size * 0.068;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const stroke of allDrawn) {
        if (stroke.length === 0) continue;
        ctx.beginPath();
        const p0 = toPx(stroke[0]);
        ctx.moveTo(p0.x, p0.y);
        if (stroke.length === 1) {
          ctx.lineTo(p0.x + 0.5, p0.y + 0.5);
        } else {
          for (let k = 1; k < stroke.length; k++) {
            const pk = toPx(stroke[k]);
            ctx.lineTo(pk.x, pk.y);
          }
        }
        ctx.stroke();
      }

      // Stroke order numbered dots at stroke starts (stagger slightly if two start at the same point)
      const placedBadgeCoords: { x: number; y: number }[] = [];
      strokes.forEach((s, idx) => {
        if (s.length === 0) return;
        let bx = s[0].x;
        let by = s[0].y;
        const overlapsPrev = placedBadgeCoords.some(
          (prev) => Math.hypot(prev.x - bx, prev.y - by) < 8
        );
        if (overlapsPrev && s.length > 1) {
          const dx = s[1].x - s[0].x;
          const dy = s[1].y - s[0].y;
          const len = Math.hypot(dx, dy) || 1;
          bx += (dx / len) * 9;
          by += (dy / len) * 9;
        }
        placedBadgeCoords.push({ x: bx, y: by });
        const start = toPx({ x: bx, y: by });
        ctx.fillStyle = completed ? '#10B981' : '#0284C7';
        ctx.beginPath();
        ctx.arc(start.x, start.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), start.x, start.y + 0.5);
      });

      // Animated guiding pen dot when "Show Guide" plays
      if (guidePhase !== undefined && guidePhase >= 0 && guidePhase <= 1) {
        const totalSegs = strokes.reduce(
          (sum, s) => sum + Math.max(0, s.length - 1),
          0
        );
        if (totalSegs > 0) {
          let targetSeg = guidePhase * totalSegs;
          let dotPt = strokes[0][0];
          for (const s of strokes) {
            const segs = Math.max(0, s.length - 1);
            if (targetSeg <= segs) {
              const segIdx = Math.min(segs - 1, Math.floor(targetSeg));
              const localT = targetSeg - segIdx;
              const a = s[segIdx];
              const b = s[segIdx + 1];
              dotPt = {
                x: a.x + (b.x - a.x) * localT,
                y: a.y + (b.y - a.y) * localT,
              };
              break;
            }
            targetSeg -= segs;
          }
          const gPx = toPx(dotPt);
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(gPx.x, gPx.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      ctx.restore();
    },
    [strokes, activeStrokeHighlight, completed]
  );

  // Reset strokes only when glyph or explicit clear token changes (never wipe on completion)
  useEffect(() => {
    userStrokesRef.current = [];
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    setCoveragePct(0);
  }, [glyphKey, resetToken]);

  useEffect(() => {
    renderCanvas();
  }, [glyphKey, resetToken, renderCanvas]);

  // Animate guide dot on demand
  useEffect(() => {
    if (guideAnimKey === 0) return;
    guideProgressRef.current = { active: true, startMs: performance.now() };
    let rafId = 0;
    const duration = 1400;

    const tick = (now: number) => {
      if (!guideProgressRef.current.active) return;
      const elapsed = now - guideProgressRef.current.startMs;
      const t = Math.min(1, elapsed / duration);
      renderCanvas(t);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        guideProgressRef.current.active = false;
        renderCanvas();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      guideProgressRef.current.active = false;
      cancelAnimationFrame(rafId);
    };
  }, [guideAnimKey, renderCanvas]);

  const toNormalizedPoint = (clientX: number, clientY: number): Point2D | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
    };
  };

  const evaluateAndNotify = useCallback(() => {
    const flatPoints = userStrokesRef.current.flat();
    if (activeStrokeRef.current) {
      flatPoints.push(...activeStrokeRef.current);
    }
    const evalRes = evaluateTraceProgress(strokes, flatPoints);
    const pct = Math.round(evalRes.coverage * 100);
    setCoveragePct(pct);
    onProgressChange(glyphKey, evalRes.coverage, evalRes.isComplete);
  }, [strokes, glyphKey, onProgressChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (completed) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = toNormalizedPoint(e.clientX, e.clientY);
    if (!pt) return;
    isDrawingRef.current = true;
    activeStrokeRef.current = [pt];
    renderCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || completed) return;
    const pt = toNormalizedPoint(e.clientX, e.clientY);
    if (!pt || !activeStrokeRef.current) return;
    const prev = activeStrokeRef.current[activeStrokeRef.current.length - 1];
    if (Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.2) {
      activeStrokeRef.current.push(pt);
      renderCanvas();
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (activeStrokeRef.current && activeStrokeRef.current.length > 0) {
      userStrokesRef.current.push(activeStrokeRef.current);
    }
    activeStrokeRef.current = null;
    renderCanvas();
    evaluateAndNotify();
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-full max-w-[290px] aspect-square rounded-3xl overflow-hidden border-2 border-[#C3DFD5] shadow-sm bg-[#FFFDF7]">
        <canvas
          ref={canvasRef}
          data-testid={`trace-canvas-${glyphKey}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block touch-none cursor-crosshair"
        />
        {completed && (
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500 text-white font-display font-bold text-xs shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Great!</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between w-full max-w-[290px] px-1 text-xs font-semibold text-[#3E635B] tabular-nums">
        <span>Letter "{glyphKey}"</span>
        <span>{completed ? '100% traced' : `${coveragePct}% traced`}</span>
      </div>
    </div>
  );
};

export const LetterTracingStudio: React.FC<LetterTracingStudioProps> = ({
  initialLetterUpper = 'A',
  settings,
  progress,
  onRecordTraceSuccess,
  onToggleMute,
  onOpenSettings,
  onBackToArcade,
}) => {
  const [currentUpper, setCurrentUpper] = useState<string>(
    ALPHABET_ORDER.includes(initialLetterUpper) ? initialLetterUpper : 'A'
  );
  const [traceMode, setTraceMode] = useState<TraceMode>('pair');
  const [guideAnimKey, setGuideAnimKey] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [completedKeys, setCompletedKeys] = useState<Record<string, boolean>>({});
  const [letterSolved, setLetterSolved] = useState(false);
  const [streak, setStreak] = useState(0);
  const [sessionStars, setSessionStars] = useState(0);
  const [lastBonusMessage, setLastBonusMessage] = useState<string | null>(null);
  const [echoOpen, setEchoOpen] = useState(false);

  const letterInfo = useMemo(
    () => LETTERS_DATA.find((l) => l.upper === currentUpper) ?? LETTERS_DATA[0],
    [currentUpper]
  );
  const glyphs = useMemo(
    () => getTracingGlyphs(currentUpper, traceMode),
    [currentUpper, traceMode]
  );
  const tracedSet = new Set(progress.arcade?.tracedLetters ?? []);
  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  // Speak letter once on letter selection
  useEffect(() => {
    const timer = setTimeout(() => {
      speakEnglish(currentUpper, {
        enabled: settings.speechEnabled,
        accent: settings.accent,
        singleLetterOnly: true,
      });
    }, 150);
    return () => {
      clearTimeout(timer);
      stopSpeech();
    };
  }, [currentUpper, settings.speechEnabled, settings.accent]);

  const selectLetter = useCallback(
    (upper: string) => {
      playSfx('tap', settings.sfxEnabled);
      setCurrentUpper(upper);
      setCompletedKeys({});
      setLetterSolved(false);
      setLastBonusMessage(null);
      setEchoOpen(false);
      setResetToken((t) => t + 1);
    },
    [settings.sfxEnabled]
  );

  const handleNextLetter = useCallback(() => {
    const idx = ALPHABET_ORDER.indexOf(currentUpper);
    const nextUpper = ALPHABET_ORDER[(idx + 1) % ALPHABET_ORDER.length];
    selectLetter(nextUpper);
  }, [currentUpper, selectLetter]);

  const handleModeChange = (mode: TraceMode) => {
    playSfx('tap', settings.sfxEnabled);
    setTraceMode(mode);
    setCompletedKeys({});
    setLetterSolved(false);
    setLastBonusMessage(null);
    setResetToken((t) => t + 1);
  };

  const handleGlyphProgress = useCallback(
    (glyphKey: string, _coverage: number, isComplete: boolean) => {
      if (!isComplete || letterSolved) return;

      setCompletedKeys((prev) => {
        if (prev[glyphKey]) return prev;
        const nextMap = { ...prev, [glyphKey]: true };
        const allGlyphsDone = glyphs.every((g) => nextMap[g.key]);

        if (allGlyphsDone) {
          setLetterSolved(true);
          const nextStreak = streak + 1;
          setStreak(nextStreak);
          const { bonusStarAwarded } = calculateStreakBonus(nextStreak);
          const earnedStars = 1 + bonusStarAwarded;
          setSessionStars((s) => s + earnedStars);
          setLastBonusMessage(
            bonusStarAwarded > 0
              ? `Awesome! +1 Star + ${bonusStarAwarded} Streak Bonus ★!`
              : `Great writing! +1 Island Star earned!`
          );
          playSfx(
            bonusStarAwarded > 0 ? 'streak' : 'celebrate',
            settings.sfxEnabled
          );
          onRecordTraceSuccess({
            tracedKeys: glyphs.map((g) => g.key),
            masteredUpper: currentUpper,
            earnedStars,
            combo: nextStreak,
          });
        } else {
          playSfx('correct', settings.sfxEnabled);
        }

        return nextMap;
      });
    },
    [
      letterSolved,
      glyphs,
      streak,
      settings.sfxEnabled,
      onRecordTraceSuccess,
      currentUpper,
    ]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBackToArcade();
      } else if (e.key === 'Enter' && letterSolved) {
        e.preventDefault();
        handleNextLetter();
      } else if (e.key === ' ') {
        e.preventDefault();
        speakEnglish(currentUpper, {
          enabled: settings.speechEnabled,
          accent: settings.accent,
          singleLetterOnly: true,
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    onBackToArcade,
    letterSolved,
    handleNextLetter,
    currentUpper,
    settings.speechEnabled,
    settings.accent,
  ]);

  return (
    <main className="relative min-h-screen w-full bg-[#E7F6F2] flex flex-col overflow-x-hidden">
      <ConfettiOverlay active={letterSolved} intensity="burst" />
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
            'linear-gradient(180deg, rgba(244,248,246,0.42) 0%, rgba(244,248,246,0.28) 60%, rgba(244,248,246,0.48) 100%)',
        }}
      />

      {/* Top HUD */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 md:px-8 bg-white/92 border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToArcade}
            aria-label="Back to ABC Arcade"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold transition-transform active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Arcade</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg md:text-xl text-[#16302B] truncate">
              Letter Tracing Studio
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                עקבו אחרי הקווים וכתבו את האות
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {streak > 0 && (
            <div
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 font-display font-bold text-sm tabular-nums"
              aria-label={`Current streak: ${streak}`}
            >
              <Flame className="w-4 h-4 text-orange-500" />
              <span>{streak}x</span>
            </div>
          )}

          <div
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm tabular-nums"
            aria-label={`Session stars: ${sessionStars}`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>+{sessionStars}</span>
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

      {/* Main Tracing Stage */}
      <section className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 py-5 md:px-8 flex flex-col gap-4">
        {/* Alphabet Ribbon */}
        <div
          className="ltr-strict bg-white/95 rounded-2xl border border-[#D8E6DF] p-2.5 shadow-xs flex items-center gap-1.5 overflow-x-auto md:flex-wrap md:justify-center md:overflow-x-visible"
          aria-label="Alphabet letter selector"
        >
          {ALPHABET_ORDER.map((letter) => {
            const isActive = letter === currentUpper;
            const isTraced =
              tracedSet.has(letter) || tracedSet.has(letter.toLowerCase());
            return (
              <button
                key={letter}
                type="button"
                onClick={() => selectLetter(letter)}
                aria-label={`Select letter ${letter}`}
                aria-pressed={isActive}
                className={`min-w-[34px] h-9 px-1.5 rounded-xl font-display font-bold text-sm shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#0D9488] text-white shadow-xs'
                    : isTraced
                      ? 'bg-emerald-50 text-[#047857] border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-[#F4F8F6] text-[#16302B] hover:bg-[#E2F1EB]'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Workspace Card */}
        <div className="bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-lg p-5 md:p-7 flex flex-col gap-5">
          {/* Prompt + Mode & Audio Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E6F0EC]">
            <div className="flex items-center gap-3.5">
              <VisualToken visualId={letterInfo.anchorVisualId} />
              <div>
                <h2 className="font-display text-2xl font-bold text-[#16302B] ltr-strict">
                  Trace {letterInfo.upper} {letterInfo.lower} · {letterInfo.anchorWord}
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                    {letterInfo.hebrewHint} · עקבו אחרי המספרים
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Big / Small / Pair Mode Segmented Tabs */}
              <div
                className="inline-flex items-center gap-1 p-1 bg-[#F0F7F4] rounded-xl border border-[#D8E6DF]"
                role="group"
                aria-label="Letter case mode"
              >
                {(
                  [
                    { id: 'upper', label: `Big (${currentUpper})` },
                    { id: 'lower', label: `Small (${currentUpper.toLowerCase()})` },
                    { id: 'pair', label: `Pair (${currentUpper}${currentUpper.toLowerCase()})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleModeChange(tab.id)}
                    aria-pressed={traceMode === tab.id}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      traceMode === tab.id
                        ? 'bg-white text-[#0D9488] shadow-xs'
                        : 'text-[#3E635B] hover:text-[#16302B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  speakEnglish(currentUpper, {
                    enabled: settings.speechEnabled,
                    accent: settings.accent,
                    singleLetterOnly: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-xs cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>Listen</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  speakEnglish(currentUpper, {
                    enabled: settings.speechEnabled,
                    accent: settings.accent,
                    slow: true,
                    singleLetterOnly: true,
                  })
                }
                aria-label="Listen slowly"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-semibold text-xs cursor-pointer whitespace-nowrap"
              >
                <Turtle className="w-4 h-4" />
                <span>Slow</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  playSfx('tap', settings.sfxEnabled);
                  setEchoOpen((o) => !o);
                }}
                aria-expanded={echoOpen}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold text-xs cursor-pointer whitespace-nowrap ${
                  echoOpen
                    ? 'bg-[#0284C7] border-[#0284C7] text-white'
                    : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-[#0369A1]'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>Say It!</span>
              </button>
            </div>
          </div>

          {echoOpen && (
            <EchoChallenge
              targetText={currentUpper}
              accent={settings.accent}
              speechEnabled={settings.speechEnabled}
              sfxEnabled={settings.sfxEnabled}
              showHebrewCues={settings.showHebrewCues}
              onClose={() => setEchoOpen(false)}
            />
          )}

          {/* Interactive Trace Canvases */}
          <div
            className={`ltr-strict grid gap-6 items-center justify-center py-1 ${
              glyphs.length === 2
                ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto w-full'
                : 'grid-cols-1 max-w-xs mx-auto w-full'
            }`}
          >
            {glyphs.map((g) => (
              <GlyphTracePad
                key={`${currentUpper}-${traceMode}-${g.key}`}
                glyphKey={g.key}
                strokes={g.strokes}
                activeStrokeHighlight={!letterSolved}
                guideAnimKey={guideAnimKey}
                resetToken={resetToken}
                completed={Boolean(completedKeys[g.key])}
                onProgressChange={handleGlyphProgress}
              />
            ))}
          </div>

          {/* Bottom Controls & Completion Feedback */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#E6F0EC]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', settings.sfxEnabled);
                  setGuideAnimKey((k) => k + 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 text-amber-600" />
                <span>Show Guide</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('tap', settings.sfxEnabled);
                  setCompletedKeys({});
                  setLetterSolved(false);
                  setLastBonusMessage(null);
                  setResetToken((t) => t + 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                <Eraser className="w-4 h-4 text-[#0D9488]" />
                <span>Clear</span>
              </button>
            </div>

            <div className="flex items-center gap-3 flex-wrap justify-center">
              {lastBonusMessage ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#047857] animate-pop-celebrate">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  <span>{lastBonusMessage}</span>
                </span>
              ) : (
                <span className="text-xs sm:text-sm text-[#3E635B]">
                  Follow numbered start dots along the dashed path.
                </span>
              )}

              <button
                type="button"
                onClick={handleNextLetter}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm shadow-xs transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>Next Letter</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
