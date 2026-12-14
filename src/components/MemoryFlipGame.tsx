import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  MemoryCard,
  calculateMemoryRoundResult,
  evaluateMemoryPair,
  generateMemoryDeck,
} from '../game/memoryGame';
import { GameSettings, MemoryMode, MemoryPairCount } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';
import { VisualToken } from './VisualToken';

interface MemoryFlipGameProps {
  settings: GameSettings;
  onPairMatched: () => void;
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

const MODE_OPTIONS: {
  id: MemoryMode;
  title: string;
  preview: string;
  hebrew: string;
}[] = [
  {
    id: 'letter-picture',
    title: 'Letter & Picture',
    preview: 'A ↔ 🍎',
    hebrew: 'אות ותמונה',
  },
  {
    id: 'big-small',
    title: 'Big & Small',
    preview: 'A ↔ a',
    hebrew: 'אות גדולה וקטנה',
  },
  {
    id: 'word-picture',
    title: 'Word & Picture',
    preview: 'dog ↔ 🐶',
    hebrew: 'מילה ותמונה',
  },
];

const SIZE_OPTIONS: { pairs: MemoryPairCount; label: string }[] = [
  { pairs: 4, label: '4 Pairs · Warm-Up' },
  { pairs: 6, label: '6 Pairs · Explorer' },
  { pairs: 8, label: '8 Pairs · Challenge' },
];

export const MemoryFlipGame: React.FC<MemoryFlipGameProps> = ({
  settings,
  onPairMatched,
  onCompleteRound,
  onToggleMute,
  onOpenSettings,
  onBackToArcade,
}) => {
  const [mode, setMode] = useState<MemoryMode>('letter-picture');
  const [pairCount, setPairCount] = useState<MemoryPairCount>(4);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [slowMode, setSlowMode] = useState(false);

  const [deck, setDeck] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [locked, setLocked] = useState(false);
  const [summary, setSummary] = useState<{
    earnedStars: number;
    bonusStars: number;
  } | null>(null);

  const timerRef = useRef<number | null>(null);
  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const startBoard = (chosenMode = mode, chosenPairs = pairCount) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    stopSpeech();
    const freshDeck = generateMemoryDeck(chosenMode, chosenPairs, settings);
    setDeck(freshDeck);
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setStreak(0);
    setMaxStreak(0);
    setLocked(false);
    setSummary(null);
    setPhase('playing');
  };

  const handleCardTap = (card: MemoryCard) => {
    if (phase !== 'playing' || locked) return;
    if (flippedIds.includes(card.id)) return;
    if (matchedPairIds.includes(card.pairId)) return;

    playSfx('tap', settings.sfxEnabled);
    speakEnglish(card.speakText, {
      enabled: settings.speechEnabled,
      accent: settings.accent,
      slow: slowMode,
      singleLetterOnly: card.singleLetterOnly,
    });

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) {
      return;
    }

    const firstCard = deck.find((c) => c.id === nextFlipped[0]);
    const secondCard = deck.find((c) => c.id === nextFlipped[1]);
    if (!firstCard || !secondCard) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (evaluateMemoryPair(firstCard, secondCard)) {
      playSfx('correct', settings.sfxEnabled);
      const nextMatched = [...matchedPairIds, firstCard.pairId];
      const nextStreak = streak + 1;
      const nextMaxStreak = Math.max(maxStreak, nextStreak);
      setMatchedPairIds(nextMatched);
      setFlippedIds([]);
      setStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      onPairMatched();

      if (nextMatched.length >= pairCount) {
        const result = calculateMemoryRoundResult(
          pairCount,
          nextMoves,
          nextMaxStreak
        );
        const masteredLetters = deck
          .filter((c) => c.singleLetterOnly)
          .map((c) => c.speakText.toUpperCase());

        timerRef.current = window.setTimeout(() => {
          playSfx('fanfare', settings.sfxEnabled);
          setSummary(result);
          setPhase('summary');
          onCompleteRound({
            earnedStars: result.earnedStars,
            bonusStars: result.bonusStars,
            bestCombo: nextMaxStreak,
            masteredLetters: Array.from(new Set(masteredLetters)),
          });
        }, 450);
      }
    } else {
      setLocked(true);
      setStreak(0);
      timerRef.current = window.setTimeout(() => {
        setFlippedIds([]);
        setLocked(false);
      }, 720);
    }
  };

  return (
    <main className="relative min-h-screen w-full bg-[#F1F5FF] flex flex-col overflow-x-hidden">
      <ConfettiOverlay active={phase === 'summary'} intensity="grand" />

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
            'linear-gradient(180deg, rgba(241,245,255,0.72) 0%, rgba(244,248,246,0.52) 55%, rgba(241,245,255,0.78) 100%)',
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
              Memory Flip Match
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                משחק זיכרון: התאימו אותיות, מילים ותמונות
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {phase === 'playing' && (
            <>
              <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-display font-bold text-sm tabular-nums">
                <Layers className="w-4 h-4 text-[#0D9488]" />
                <span>
                  {matchedPairIds.length}/{pairCount}
                </span>
              </div>
              <div className="hidden sm:inline-flex items-center px-3 py-2 rounded-xl bg-[#F0F7F4] border border-[#D8E6DF] text-[#16302B] font-semibold text-sm tabular-nums">
                {moves} {moves === 1 ? 'move' : 'moves'}
              </div>
              {streak >= 2 && (
                <div className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 font-display font-bold text-sm tabular-nums animate-pop-celebrate">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
                  <span>{streak}x</span>
                </div>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            aria-pressed={slowMode}
            aria-label="Toggle slow voice on card flip"
            className={`inline-flex items-center gap-1 px-2.5 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
              slowMode
                ? 'bg-[#BAE6FD] border-[#0284C7] text-[#0369A1]'
                : 'bg-[#F0F7F4] border-[#D8E6DF] text-[#16302B]'
            }`}
          >
            <Turtle className="w-4 h-4" />
            <span className="hidden md:inline">Slow</span>
          </button>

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

      {/* Main Content */}
      <section className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 py-6 flex flex-col items-center justify-center">
        {phase === 'setup' ? (
          <div className="w-full max-w-xl bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-6 md:p-8 flex flex-col gap-6">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#16302B]">
                Choose Your Match Style
              </h2>
              <p className="text-sm text-[#3E635B] mt-1">
                Flip two cards to match letters, sounds, or English pictures.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    aria-pressed={active}
                    className={`p-4 rounded-2xl border-2 text-left flex flex-col gap-1 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#EDE9FE] border-[#7C3AED] text-[#16302B] shadow-xs'
                        : 'bg-[#F9FCFA] border-[#D8E6DF] hover:border-[#7C3AED]/50 text-[#16302B]'
                    }`}
                  >
                    <div className="font-display font-bold text-lg ltr-strict">
                      {opt.preview}
                    </div>
                    <div className="font-display font-bold text-sm">
                      {opt.title}
                    </div>
                    {settings.showHebrewCues && (
                      <div className="text-xs text-[#3E635B] rtl-cue">
                        {opt.hebrew}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-[#3E635B] mb-2">
                Board Size (Gentle Step-Ups)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SIZE_OPTIONS.map((opt) => {
                  const active = pairCount === opt.pairs;
                  return (
                    <button
                      key={opt.pairs}
                      type="button"
                      onClick={() => setPairCount(opt.pairs)}
                      aria-pressed={active}
                      className={`px-3 py-2.5 rounded-xl border-2 font-display font-bold text-sm cursor-pointer ${
                        active
                          ? 'bg-[#CCFBF1] border-[#0D9488] text-[#065F46]'
                          : 'bg-white border-[#D8E6DF] text-[#16302B]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={() => startBoard(mode, pairCount)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-display font-bold text-lg shadow-sm cursor-pointer transition-transform active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Start Memory Flip</span>
            </button>
          </div>
        ) : (
          <div className="w-full bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-4 md:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6F0EC]">
              <p className="text-sm font-semibold text-[#3E635B]">
                Tap cards to hear them aloud and find matching pairs!
              </p>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
              >
                Change Mode
              </button>
            </div>

            <div
              className={`ltr-strict grid gap-3 ${
                pairCount === 4
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : 'grid-cols-3 sm:grid-cols-4'
              }`}
            >
              {deck.map((card, index) => {
                const isMatched = matchedPairIds.includes(card.pairId);
                const isFaceUp = isMatched || flippedIds.includes(card.id);

                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={isFaceUp || locked}
                    onClick={() => handleCardTap(card)}
                    aria-label={
                      isFaceUp
                        ? `Card ${index + 1}: ${card.speakText}${isMatched ? ', matched' : ''}`
                        : `Memory card ${index + 1}, hidden`
                    }
                    className={`min-h-[110px] sm:min-h-[128px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all duration-150 ${
                      isMatched
                        ? 'bg-emerald-50 border-[#10B981] text-[#065F46] shadow-xs cursor-default animate-pop-celebrate'
                        : isFaceUp
                          ? 'bg-white border-[#0284C7] text-[#16302B] shadow-md cursor-default'
                          : 'bg-gradient-to-br from-[#EDE9FE] to-[#E0F2FE] hover:from-[#DDD6FE] hover:to-[#BAE6FD] border-[#C4B5FD] text-[#5B21B6] shadow-xs active:scale-95 cursor-pointer'
                    }`}
                  >
                    {isFaceUp ? (
                      <>
                        {card.visualId && (
                          <VisualToken
                            visualId={card.visualId}
                            className="!w-14 !h-14"
                          />
                        )}
                        {card.primaryText && (
                          <span
                            className={`font-display font-bold leading-tight ${
                              card.faceType === 'letter'
                                ? 'text-3xl sm:text-4xl'
                                : card.visualId
                                  ? 'text-base sm:text-lg'
                                  : 'text-xl sm:text-2xl'
                            }`}
                          >
                            {card.primaryText}
                          </span>
                        )}
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <Sparkles className="w-7 h-7 opacity-80" />
                        <span className="font-display font-bold text-xs opacity-75">
                          ABC
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Round Complete Summary */}
      {phase === 'summary' && summary && (
        <div
          className="fixed inset-0 z-50 bg-[#16302B]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Memory Flip Complete"
        >
          <div className="bg-white w-full max-w-md rounded-3xl border border-[#D8E6DF] shadow-xl p-6 md:p-8 flex flex-col items-center text-center gap-4 animate-pop-celebrate">
            <div className="w-16 h-16 rounded-2xl bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center">
              <Layers className="w-9 h-9" />
            </div>

            <div>
              <h2 className="font-display text-3xl font-bold text-[#16302B]">
                Sharp Memory!
              </h2>
              <p className="text-sm text-[#3E635B] mt-1 tabular-nums">
                Matched all {pairCount} pairs in {moves} moves!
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
                +{summary.bonusStars} Match Streak Bonus Star ({maxStreak}x streak)!
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
              <button
                type="button"
                data-start="true"
                onClick={() => startBoard(mode, pairCount)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-display font-bold text-base cursor-pointer whitespace-nowrap"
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
