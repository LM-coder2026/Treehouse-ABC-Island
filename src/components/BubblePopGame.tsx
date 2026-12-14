import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Star,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BUBBLE_PALETTES,
  BUBBLE_ROUND_TARGETS,
  BubbleWorldState,
  calculateBubbleRoundStars,
  createInitialBubbleWorld,
  handleBubbleTap,
  stepBubbleWorld,
} from '../game/bubblePop';
import { createRng, getFilteredLetters } from '../game/engine';
import { BubbleMode, GameSettings } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';

interface BubblePopGameProps {
  settings: GameSettings;
  onCompleteRound: (result: {
    earnedStars: number;
    bubblesPopped: number;
    bestCombo: number;
    poppedLetters: string[];
  }) => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onBackToArcade: () => void;
}

interface HudSnapshot {
  status: BubbleWorldState['status'];
  mode: BubbleMode;
  targetIndex: number;
  targetPrompt: string;
  targetUpper: string;
  targetAskCase: 'any' | 'upper' | 'lower';
  targetHebrewHint: string;
  score: number;
  streak: number;
  bestCombo: number;
  multiplier: number;
  bonusStars: number;
  mistakes: number;
  earnedStars: number;
}

const MODE_OPTIONS: {
  id: BubbleMode;
  title: string;
  hebrew: string;
  desc: string;
}[] = [
  {
    id: 'big-small',
    title: 'Big & Small Match',
    hebrew: 'התאמת גדולה לקטנה',
    desc: 'See A, pop a — or see b, pop B!',
  },
  {
    id: 'listen-pop',
    title: 'Listen & Pop',
    hebrew: 'הקשיבו ופוצצו',
    desc: 'Hear the letter sound first, then pop its bubble.',
  },
  {
    id: 'abc-sprint',
    title: 'All A–Z Bubbles',
    hebrew: 'כל אותיות ה-ABC',
    desc: 'Mixed uppercase & lowercase bubble rush!',
  },
];

function snapshotFromWorld(
  world: BubbleWorldState,
  earnedStars = 0
): HudSnapshot {
  const cur = world.targetQueue[world.targetIndex];
  return {
    status: world.status,
    mode: world.mode,
    targetIndex: world.targetIndex,
    targetPrompt: cur?.promptDisplay ?? '',
    targetUpper: cur?.upper ?? '',
    targetAskCase: cur?.askCase ?? 'any',
    targetHebrewHint: cur?.hebrewHint ?? '',
    score: world.score,
    streak: world.streak,
    bestCombo: world.bestCombo,
    multiplier: world.multiplier,
    bonusStars: world.bonusStars,
    mistakes: world.mistakes,
    earnedStars,
  };
}

export const BubblePopGame: React.FC<BubblePopGameProps> = ({
  settings,
  onCompleteRound,
  onToggleMute,
  onOpenSettings,
  onBackToArcade,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 880,
    height: 460,
  });
  const rngRef = useRef<() => number>(createRng());
  const worldRef = useRef<BubbleWorldState>(
    createInitialBubbleWorld('big-small', settings, 880, 460)
  );
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [selectedMode, setSelectedMode] = useState<BubbleMode>('big-small');
  const [hud, setHud] = useState<HudSnapshot>(() =>
    snapshotFromWorld(worldRef.current)
  );

  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  // Sync body dataset.state for game shell hygiene
  useEffect(() => {
    if (hud.status === 'menu') {
      document.body.dataset.state = 'title';
    } else if (hud.status === 'paused') {
      document.body.dataset.state = 'paused';
    } else if (hud.status === 'gameover') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [hud.status]);

  const speakTargetLetter = useCallback(
    (upper: string, slow = false) => {
      if (!upper) return;
      speakEnglish(upper, {
        enabled: settingsRef.current.speechEnabled,
        accent: settingsRef.current.accent,
        slow,
        singleLetterOnly: true,
      });
    },
    []
  );

  // Speak whenever active target changes during gameplay
  useEffect(() => {
    if (hud.status !== 'playing' || !hud.targetUpper) return;
    const t = setTimeout(() => {
      speakTargetLetter(hud.targetUpper, false);
    }, 120);
    return () => clearTimeout(t);
  }, [hud.status, hud.targetIndex, hud.targetUpper, speakTargetLetter]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const startGame = useCallback(
    (modeToPlay: BubbleMode) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      playSfx('tap', settingsRef.current.sfxEnabled);
      const { width, height } = sizeRef.current;
      const nextWorld = createInitialBubbleWorld(
        modeToPlay,
        settingsRef.current,
        width,
        height,
        undefined,
        true
      );
      worldRef.current = nextWorld;
      setHud(snapshotFromWorld(nextWorld));
    },
    []
  );

  const togglePause = useCallback(() => {
    const w = worldRef.current;
    if (w.status === 'playing') {
      w.status = 'paused';
      stopSpeech();
      setHud((prev) => ({ ...prev, status: 'paused' }));
    } else if (w.status === 'paused') {
      w.status = 'playing';
      setHud((prev) => ({ ...prev, status: 'playing' }));
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (worldRef.current.status === 'playing' || worldRef.current.status === 'paused') {
          e.preventDefault();
          togglePause();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onBackToArcade();
        }
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        if (worldRef.current.status === 'menu') {
          e.preventDefault();
          startGame(selectedMode);
          return;
        }
        if (e.key === ' ' && worldRef.current.status === 'playing') {
          e.preventDefault();
          const cur = worldRef.current.targetQueue[worldRef.current.targetIndex];
          if (cur) speakTargetLetter(cur.upper, false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedMode, startGame, togglePause, onBackToArcade, speakTargetLetter]);

  // ResizeObserver + 60Hz Canvas2D simulation & rendering loop mounted once
  useEffect(() => {
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!stageEl || !canvas) return;

    const updateSize = () => {
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(340, Math.round(rect.height));
      sizeRef.current = { width: w, height: h };
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stageEl);

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const world = worldRef.current;
      const { width, height } = sizeRef.current;
      const pool = getFilteredLetters(settingsRef.current);

      stepBubbleWorld(world, rawDt, width, height, pool, rngRef.current);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = window.devicePixelRatio || 1;
        ctx.save();
        ctx.scale(dpr, dpr);

        // Soft sunlit sky-meadow gradient
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, '#E0F7FA');
        grad.addColorStop(0.65, '#F0FDF9');
        grad.addColorStop(1, '#DCFCE7');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Soft background clouds (separate beginPath per cloud so ellipses never connect)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        const cloudDrift = (world.elapsedTime * 10) % (width + 240);
        const cx1 = cloudDrift - 120;
        const cx2 = ((cloudDrift + width * 0.55) % (width + 240)) - 120;

        ctx.beginPath();
        ctx.ellipse(cx1, 68, 56, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx1 + 36, 62, 40, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(cx2, 118, 48, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx2 + 30, 114, 34, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle rolling meadow horizon along bottom of arena
        ctx.fillStyle = 'rgba(134, 239, 172, 0.35)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height - 26);
        ctx.quadraticCurveTo(width * 0.25, height - 44, width * 0.5, height - 24);
        ctx.quadraticCurveTo(width * 0.78, height - 8, width, height - 30);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Draw floating bubbles
        for (const b of world.bubbles) {
          const palette = BUBBLE_PALETTES[b.paletteIndex % BUBBLE_PALETTES.length];
          const wobbleX =
            b.wobbleTimer > 0 ? Math.sin(b.wobbleTimer * 48) * 6 : 0;
          const bx = b.x + wobbleX;
          const by = b.y;

          // Outer glow shadow
          ctx.fillStyle = 'rgba(22, 48, 43, 0.08)';
          ctx.beginPath();
          ctx.arc(bx, by + 4, b.radius, 0, Math.PI * 2);
          ctx.fill();

          // Bubble sphere body
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = palette.fill;
          ctx.beginPath();
          ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = palette.stroke;
          ctx.lineWidth = 3;
          ctx.stroke();

          // Glossy highlight crescent
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.beginPath();
          ctx.ellipse(
            bx - b.radius * 0.32,
            by - b.radius * 0.34,
            b.radius * 0.24,
            b.radius * 0.13,
            -0.55,
            0,
            Math.PI * 2
          );
          ctx.fill();

          // Crisp letter glyph
          ctx.fillStyle = palette.text;
          ctx.font = `700 ${Math.round(b.radius * 0.92)}px Fredoka, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(b.displayChar, bx, by + 2);
        }

        // Draw pop burst particles
        for (const p of world.particles) {
          if (!p.active) continue;
          const alpha = Math.max(0, p.life / p.maxLife);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Draw floating callouts
        for (const c of world.callouts) {
          if (!c.active) continue;
          ctx.globalAlpha = Math.min(1, c.life * 1.4);
          ctx.font = '700 18px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(c.text, c.x + 1, c.y + 1);
          ctx.fillStyle = c.color;
          ctx.fillText(c.text, c.x, c.y);
        }
        ctx.globalAlpha = 1;

        ctx.restore();
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const world = worldRef.current;
    if (!canvas || world.status !== 'playing') return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { width, height } = sizeRef.current;
    const pool = getFilteredLetters(settingsRef.current);

    const res = handleBubbleTap(
      world,
      x,
      y,
      width,
      height,
      pool,
      rngRef.current
    );

    if (res.outcome === 'miss') {
      playSfx('hint', settingsRef.current.sfxEnabled);
      setHud(snapshotFromWorld(world));
    } else if (res.outcome === 'hit') {
      if (res.roundFinished) {
        const baseStars = calculateBubbleRoundStars(
          world.bestCombo,
          world.mistakes
        );
        const totalEarned = baseStars + world.bonusStars;
        playSfx('fanfare', settingsRef.current.sfxEnabled);
        setHud(snapshotFromWorld(world, totalEarned));
        onCompleteRound({
          earnedStars: totalEarned,
          bubblesPopped: world.bubblesPopped,
          bestCombo: world.bestCombo,
          poppedLetters: world.poppedLetters,
        });
      } else {
        playSfx(
          res.streakBonusStar > 0 ? 'streak' : 'pop',
          settingsRef.current.sfxEnabled
        );
        setHud(snapshotFromWorld(world));
      }
    }
  };

  const targetInstruction =
    hud.mode === 'listen-pop'
      ? 'Listen and pop the matching bubble!'
      : hud.targetAskCase === 'lower'
        ? `Find small letter for "${hud.targetUpper}"`
        : hud.targetAskCase === 'upper'
          ? `Find big letter for "${hud.targetUpper.toLowerCase()}"`
          : `Pop bubble "${hud.targetPrompt}"`;

  return (
    <main className="relative min-h-screen w-full bg-[#E0F7FA] flex flex-col overflow-hidden">
      <ConfettiOverlay active={hud.status === 'gameover'} intensity="grand" />

      {/* Top Game HUD */}
      <header className="relative z-10 flex items-center justify-between gap-2 md:gap-3 px-3 py-2.5 md:px-6 bg-white border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToArcade}
            aria-label="Back to ABC Arcade"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Arcade</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-base md:text-xl text-[#16302B] truncate">
              Bubble Pop Arcade
            </h1>
            <p className="text-xs text-[#3E635B] tabular-nums">
              Target {Math.min(hud.targetIndex + 1, BUBBLE_ROUND_TARGETS)}/{BUBBLE_ROUND_TARGETS}
            </p>
          </div>
        </div>

        {/* Live Center Target Prompt when playing */}
        {hud.status === 'playing' && (
          <div className="hidden md:flex items-center gap-3 px-4 py-1.5 rounded-2xl bg-[#F0F7F4] border border-[#C3DFD5]">
            <span className="font-display font-bold text-lg text-[#16302B] ltr-strict">
              {targetInstruction}
            </span>
            <button
              type="button"
              onClick={() => speakTargetLetter(hud.targetUpper, false)}
              aria-label="Hear target letter"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => speakTargetLetter(hud.targetUpper, true)}
              aria-label="Hear target letter slowly"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] cursor-pointer"
            >
              <Turtle className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right Score, Streak & Utility Controls */}
        <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
          {hud.streak > 0 && (
            <div
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 font-display font-bold text-sm tabular-nums"
              aria-label={`Streak ${hud.streak} (${hud.multiplier}x)`}
            >
              <Flame className="w-4 h-4 text-orange-500" />
              <span>{hud.streak}</span>
              {hud.multiplier > 1 && (
                <span className="text-xs text-orange-600">({hud.multiplier}x)</span>
              )}
            </div>
          )}

          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm tabular-nums"
            aria-label={`Score: ${hud.score}`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>{hud.score}</span>
          </div>

          {hud.status === 'playing' && (
            <button
              type="button"
              onClick={togglePause}
              tabIndex={-1}
              aria-label="Pause game"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
            >
              <Pause className="w-4 h-4 text-[#16302B]" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            tabIndex={-1}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 text-[#0284C7]" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            tabIndex={-1}
            aria-label="Settings"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            <Settings className="w-4 h-4 text-[#0D9488]" />
          </button>
        </div>
      </header>

      {/* Mobile Compact Target Prompt Bar */}
      {hud.status === 'playing' && (
        <div className="md:hidden relative z-10 flex items-center justify-between gap-2 px-4 py-2 bg-white/95 border-b border-[#D8E6DF]">
          <div>
            <div className="font-display font-bold text-base text-[#16302B] ltr-strict">
              {targetInstruction}
            </div>
            {settings.showHebrewCues && (
              <div className="text-xs text-[#3E635B] rtl-cue">
                {hud.targetHebrewHint}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => speakTargetLetter(hud.targetUpper, false)}
              aria-label="Hear target letter"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0284C7] text-white cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => speakTargetLetter(hud.targetUpper, true)}
              aria-label="Hear target letter slowly"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0369A1] cursor-pointer"
            >
              <Turtle className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Full-Bleed Canvas2D Arena */}
      <div
        ref={stageRef}
        data-testid="bubble-arena"
        data-status={hud.status}
        data-target={hud.targetUpper}
        data-score={hud.score}
        data-streak={hud.streak}
        className="relative flex-1 w-full min-h-[380px] select-none"
      >
        <canvas
          ref={canvasRef}
          data-testid="bubble-canvas"
          onPointerDown={handleCanvasPointerDown}
          className="w-full h-full block touch-none cursor-pointer"
        />

        {/* Subtle Hebrew cue corner pill inside playfield for desktop when playing */}
        {hud.status === 'playing' && settings.showHebrewCues && (
          <div className="hidden md:block absolute bottom-4 left-4 pointer-events-none px-3.5 py-2 rounded-xl bg-white/92 border border-[#D8E6DF] shadow-xs text-xs font-semibold text-[#16302B] rtl-cue">
            {hud.targetHebrewHint}
          </div>
        )}

        {/* MENU OVERLAY */}
        {hud.status === 'menu' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#16302B]/35">
            <div className="bg-white w-full max-w-lg rounded-3xl border border-[#D8E6DF] shadow-xl p-6 md:p-7 flex flex-col gap-5">
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-[#16302B]">
                  Bubble Pop Arcade
                </h2>
                <p className="text-sm text-[#3E635B] mt-1">
                  Pop 10 target letter bubbles in a row to build 2x–4x streak combos and earn bonus stars!
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                {MODE_OPTIONS.map((opt) => {
                  const active = selectedMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playSfx('tap', settings.sfxEnabled);
                        setSelectedMode(opt.id);
                      }}
                      aria-pressed={active}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E0F2FE]/60 border-[#0284C7] text-[#16302B]'
                          : 'bg-[#F9FCFA] border-[#D8E6DF] text-[#16302B] hover:border-[#0284C7]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-base">
                          {opt.title}
                        </span>
                        {settings.showHebrewCues && (
                          <span className="text-xs text-[#3E635B] rtl-cue">
                            {opt.hebrew}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#3E635B] mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-start="true"
                onClick={() => startGame(selectedMode)}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-lg shadow-md cursor-pointer transition-transform active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Popping</span>
              </button>
            </div>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {hud.status === 'paused' && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#16302B]/45"
            role="dialog"
            aria-modal="true"
            aria-label="Game Paused"
          >
            <div className="bg-white w-full max-w-sm rounded-3xl border border-[#D8E6DF] shadow-xl p-6 flex flex-col gap-3 text-center">
              <h2 className="font-display text-2xl font-bold text-[#16302B]">
                Paused
              </h2>
              <p className="text-sm text-[#3E635B]">
                Take a breather! Your streak is safe.
              </p>
              <button
                type="button"
                onClick={togglePause}
                className="w-full px-5 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base cursor-pointer"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={() => startGame(hud.mode)}
                className="w-full px-5 py-3 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-semibold text-sm cursor-pointer"
              >
                Restart Round
              </button>
              <button
                type="button"
                onClick={onBackToArcade}
                className="w-full px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-[#D8E6DF] text-[#3E635B] font-semibold text-sm cursor-pointer"
              >
                Back to ABC Arcade
              </button>
            </div>
          </div>
        )}

        {/* GAME OVER / ROUND SUMMARY OVERLAY */}
        {hud.status === 'gameover' && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#16302B]/45"
            role="dialog"
            aria-modal="true"
            aria-label="Bubble Pop Complete"
          >
            <div className="bg-white w-full max-w-md rounded-3xl border border-[#D8E6DF] shadow-xl p-6 md:p-7 flex flex-col items-center text-center gap-4 animate-pop-celebrate">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#16302B]">
                  Bubble Superstar!
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue mt-1">
                    כל הכבוד! פוצצתם את כל הבועות
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5 w-full">
                <div className="p-3 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF]">
                  <div className="text-[11px] font-semibold text-[#3E635B]">
                    Score
                  </div>
                  <div className="font-display text-2xl font-bold text-[#16302B] tabular-nums">
                    {hud.score}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200">
                  <div className="text-[11px] font-semibold text-orange-800">
                    Best Streak
                  </div>
                  <div className="font-display text-2xl font-bold text-orange-900 tabular-nums">
                    {hud.bestCombo}x
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                  <div className="text-[11px] font-semibold text-amber-900">
                    Stars Earned
                  </div>
                  <div className="font-display text-2xl font-bold text-amber-900 tabular-nums">
                    +{hud.earnedStars} ★
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full pt-1">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => startGame(hud.mode)}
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
                  <ArrowLeft className="w-4 h-4 text-[#0D9488]" />
                  <span>ABC Arcade</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
