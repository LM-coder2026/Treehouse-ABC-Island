import React, { useState } from 'react';
import {
  ArrowLeft,
  CircleDot,
  Flame,
  Layers,
  PenTool,
  Play,
  Printer,
  Rocket,
  Settings,
  Star,
  TrainFront,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LETTERS_DATA } from '../data/curriculum';
import { GameSettings, ProgressState } from '../types/game';
import { playSfx, speakEnglish } from '../utils/audio';
import { VisualToken } from './VisualToken';

interface AbcArcadeHubProps {
  settings: GameSettings;
  progress: ProgressState;
  onStartTracing: (initialLetterUpper?: string) => void;
  onStartBubbles: () => void;
  onStartTrain: () => void;
  onStartMemory: () => void;
  onStartRocket: () => void;
  onOpenFlashcards: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onExitToMap: () => void;
}

export const AbcArcadeHub: React.FC<AbcArcadeHubProps> = ({
  settings,
  progress,
  onStartTracing,
  onStartBubbles,
  onStartTrain,
  onStartMemory,
  onStartRocket,
  onOpenFlashcards,
  onToggleMute,
  onOpenSettings,
  onExitToMap,
}) => {
  const [selectedUpper, setSelectedUpper] = useState<string>('A');
  const soundOn = settings.speechEnabled || settings.sfxEnabled;
  const tracedSet = new Set(progress.arcade?.tracedLetters ?? []);
  const masteredSet = new Set(progress.masteredLetters);
  const selectedItem =
    LETTERS_DATA.find((l) => l.upper === selectedUpper) ?? LETTERS_DATA[0];

  const handleSelectLetter = (upper: string) => {
    setSelectedUpper(upper);
    playSfx('tap', settings.sfxEnabled);
    speakEnglish(upper, {
      enabled: settings.speechEnabled,
      accent: settings.accent,
      singleLetterOnly: true,
    });
  };

  return (
    <main className="relative min-h-screen w-full bg-[#E7F6F2] flex flex-col overflow-x-hidden">
      {/* Soft Meadow Backdrop */}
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
            'linear-gradient(180deg, rgba(244,248,246,0.45) 0%, rgba(244,248,246,0.28) 55%, rgba(244,248,246,0.52) 100%)',
        }}
      />

      {/* Top HUD */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 md:px-8 bg-white/92 border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitToMap}
            aria-label="Back to Island Map"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold transition-transform active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Map</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg md:text-2xl text-[#16302B] truncate">
              ABC Arcade
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                משחקי אותיות ומילים A–Z · כתיבה, בועות, רכבת, זיכרון וטיל צלילים
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenFlashcards}
            aria-label="Open Printable Flashcards"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-xs md:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-[#0D9488]" />
            <span className="hidden sm:inline">Flashcards</span>
          </button>

          <div
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm tabular-nums"
            aria-label={`Total Island Stars: ${progress.totalStars}`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>{progress.totalStars}</span>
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

      {/* Main Content */}
      <section className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 py-6 md:px-8 flex flex-col gap-6">
        {/* Mini-Games Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Letter Tracing Studio */}
          <div className="bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#CCFBF1] text-[#0D9488] flex items-center justify-center shrink-0">
                <PenTool className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#0D9488] flex items-center gap-1.5">
                  <span>Hands-On Writing</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {tracedSet.size}/52 traced
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#16302B] mt-0.5">
                  Letter Tracing Studio
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                    תרגול כתיבת אותיות גדולות וקטנות עם מדריך קווים
                  </p>
                )}
              </div>
            </div>

            <p className="text-sm text-[#3E635B] leading-relaxed">
              Trace uppercase and lowercase letters from A to Z with animated stroke arrows, audio pronunciation, and streak bonus stars.
            </p>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3E635B]">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>3+ streak awards bonus ★</span>
              </div>
              <button
                type="button"
                data-start="true"
                onClick={() => onStartTracing(selectedUpper)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Tracing</span>
              </button>
            </div>
          </div>

          {/* Card 2: Bubble Pop Arcade */}
          <div className="bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                <CircleDot className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#0284C7] flex items-center gap-1.5">
                  <span>Floating Letters Game</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Best Streak: {progress.arcade?.bestCombo ?? 0}x
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#16302B] mt-0.5">
                  Bubble Pop Arcade
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                    פוצצו בועות עם האות הנכונה וצברו רצף כוכבים
                  </p>
                )}
              </div>
            </div>

            <p className="text-sm text-[#3E635B] leading-relaxed">
              Pop colorful floating letter bubbles! Match big and small letters or listen closely to build 2x, 3x, and 4x streak combos.
            </p>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs font-semibold text-[#3E635B] tabular-nums">
                {progress.arcade?.bubblesPopped ?? 0} bubbles popped
              </div>
              <button
                type="button"
                onClick={onStartBubbles}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Bubble Pop</span>
              </button>
            </div>
          </div>

          {/* Card 3: ABC Order Train & Missing Letter Bridge */}
          <div className="bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <TrainFront className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-semibold text-amber-700 flex items-center gap-1.5">
                  <span>A–Z Sequencing</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {progress.arcade?.trainRoundsPlayed ?? 0} adventures
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#16302B] mt-0.5">
                  ABC Order Train
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                    סדרו קרונות לפי סדר האלפבית והשלימו אבני דרך בגשר
                  </p>
                )}
              </div>
            </div>

            <p className="text-sm text-[#3E635B] leading-relaxed">
              Load scrambled letter cars onto the train track in A–Z order and fill missing stepping stones across the river bridge!
            </p>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs font-semibold text-[#3E635B]">
                6 gentle step-up puzzles
              </div>
              <button
                type="button"
                onClick={onStartTrain}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-display font-bold text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play ABC Train</span>
              </button>
            </div>
          </div>

          {/* Card 4: Picture & Letter Memory Flip */}
          <div className="bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center shrink-0">
                <Layers className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#7C3AED] flex items-center gap-1.5">
                  <span>Card Match Game</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {progress.arcade?.memoryRoundsPlayed ?? 0} boards cleared
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#16302B] mt-0.5">
                  Memory Flip Match
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                    משחק זיכרון: התאימו אותיות, צלילים ותמונות באנגלית
                  </p>
                )}
              </div>
            </div>

            <p className="text-sm text-[#3E635B] leading-relaxed">
              Flip talking cards to pair letters with pictures (A ↔ 🍎), uppercase with lowercase (B ↔ b), or English words with icons!
            </p>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs font-semibold text-[#3E635B]">
                4, 6, or 8 pair boards
              </div>
              <button
                type="button"
                onClick={onStartMemory}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-display font-bold text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Memory Flip</span>
              </button>
            </div>
          </div>

          {/* Card 5: Phonics Rocket CVC Word Blender */}
          <div className="md:col-span-2 bg-white/95 rounded-3xl border-2 border-[#C3DFD5] shadow-md p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Rocket className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-rose-700 flex flex-wrap items-center gap-1.5">
                  <span>CVC Sound Blender</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {progress.arcade?.rocketWordsBlended ?? 0} words blended
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#16302B] mt-0.5">
                  Phonics Rocket
                </h2>
                {settings.showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                    הרכבת מילים בנות 3 אותיות ושיגור טיל הצלילים
                  </p>
                )}
                <p className="text-sm text-[#3E635B] leading-relaxed mt-2">
                  Snap Start, Vowel, and End letter pods onto the rocket to sound out 3-letter words like CAT, SUN, and PIG, or experiment freely in the Blend Lab!
                </p>
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
              <div className="text-xs font-semibold text-[#3E635B] tabular-nums">
                6 guided rockets + Free Lab
              </div>
              <button
                type="button"
                onClick={onStartRocket}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-display font-bold text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Rocket className="w-4 h-4" />
                <span>Play Phonics Rocket</span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive A-Z Sound & Progress Board */}
        <div className="bg-white/95 rounded-3xl border border-[#D8E6DF] shadow-md p-5 md:p-6 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E6F0EC]">
            <div>
              <h2 className="font-display text-xl font-bold text-[#16302B]">
                Interactive A–Z Board
              </h2>
              <p className="text-sm text-[#3E635B]">
                Tap any letter to hear its name, preview its word, or jump straight into tracing.
              </p>
            </div>

            {/* Selected Letter Preview Bar */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF] shrink-0">
              <VisualToken visualId={selectedItem.anchorVisualId} />
              <div className="min-w-0 pr-1">
                <div className="font-display text-xl font-bold text-[#16302B] ltr-strict leading-tight">
                  {selectedItem.upper} {selectedItem.lower} · {selectedItem.anchorWord}
                </div>
                {settings.showHebrewCues && (
                  <div className="text-xs text-[#3E635B] rtl-cue">
                    {selectedItem.hebrewHint}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  speakEnglish(selectedItem.upper, {
                    enabled: settings.speechEnabled,
                    accent: settings.accent,
                    slow: true,
                    singleLetterOnly: true,
                  })
                }
                aria-label={`Listen slowly to ${selectedItem.upper}`}
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] cursor-pointer shrink-0"
              >
                <Turtle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onStartTracing(selectedItem.upper)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Trace {selectedItem.upper}</span>
              </button>
            </div>
          </div>

          {/* A-Z Grid */}
          <div className="ltr-strict grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-13 gap-2.5">
            {[...LETTERS_DATA]
              .sort((a, b) => a.upper.localeCompare(b.upper))
              .map((item) => {
              const isSelected = item.upper === selectedUpper;
              const upperTraced = tracedSet.has(item.upper);
              const lowerTraced = tracedSet.has(item.lower);
              const isMastered =
                masteredSet.has(item.upper) || (upperTraced && lowerTraced);

              return (
                <button
                  key={item.upper}
                  type="button"
                  onClick={() => handleSelectLetter(item.upper)}
                  aria-label={`Letter ${item.upper} ${item.lower}`}
                  aria-pressed={isSelected}
                  className={`relative min-h-[62px] p-2 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer ${
                    isSelected
                      ? 'bg-[#CCFBF1] border-[#0D9488] text-[#16302B] shadow-sm'
                      : isMastered
                        ? 'bg-emerald-50/60 border-emerald-200 text-[#16302B] hover:border-[#0D9488]'
                        : 'bg-white border-[#D8E6DF] text-[#16302B] hover:border-[#0D9488]'
                  }`}
                >
                  <span className="font-display font-bold text-lg leading-none">
                    {item.upper}
                    {item.lower}
                  </span>
                  <div className="flex items-center gap-1 pt-0.5" aria-hidden="true">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        upperTraced ? 'bg-[#0D9488]' : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        lowerTraced ? 'bg-[#0284C7]' : 'bg-slate-200'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3E635B]">
            <span>
              Dots under each letter show Uppercase (teal) &amp; Lowercase (blue) traced progress.
            </span>
            <span className="tabular-nums font-semibold">
              {progress.masteredLetters.length}/26 Letters Practiced
            </span>
          </div>
        </div>
      </section>
    </main>
  );
};
