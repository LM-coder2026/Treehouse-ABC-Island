import React, { useMemo, useState } from 'react';
import { Printer, Scissors, Volume2, X } from 'lucide-react';
import {
  FLASHCARD_DECK_OPTIONS,
  FlashcardDeckFilter,
  buildFlashcardDeck,
} from '../game/flashcards';
import { GameSettings, ProgressState } from '../types/game';
import { playSfx, speakEnglish } from '../utils/audio';
import { VisualToken } from './VisualToken';

interface FlashcardsModalProps {
  settings: GameSettings;
  progress: ProgressState;
  onClose: () => void;
}

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({
  settings,
  progress,
  onClose,
}) => {
  const [deckFilter, setDeckFilter] =
    useState<FlashcardDeckFilter>('all-letters');
  const [includeHebrew, setIncludeHebrew] = useState(settings.showHebrewCues);
  const [showCutLines, setShowCutLines] = useState(true);

  const cards = useMemo(
    () => buildFlashcardDeck(deckFilter, progress),
    [deckFilter, progress]
  );

  const activeDeckMeta =
    FLASHCARD_DECK_OPTIONS.find((d) => d.id === deckFilter) ??
    FLASHCARD_DECK_OPTIONS[0];

  const handlePrint = () => {
    playSfx('tap', settings.sfxEnabled);
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#16302B]/55 flex items-center justify-center p-4 print:static print:bg-transparent print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="Printable A-Z and Word Flashcards Pack"
    >
      <div className="bg-white w-full max-w-5xl rounded-3xl border border-[#D8E6DF] shadow-2xl flex flex-col max-h-[92vh] print:max-h-none print:border-0 print:shadow-none">
        {/* Modal Header (Hidden on print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#E6F0EC] print:hidden">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#16302B]">
              Printable Flashcards Pack
            </h2>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue">
                כרטיסיות A–Z ומילים להדפסה ולתרגול בבית או בכיתה
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer shadow-xs transition-transform active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Print Flashcards ({cards.length})</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Flashcards Pack"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter & Print Options Bar (Hidden on print) */}
        <div className="px-6 py-3.5 bg-[#F9FCFA] border-b border-[#E6F0EC] flex flex-col gap-3 print:hidden">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Choose flashcard deck"
          >
            {FLASHCARD_DECK_OPTIONS.map((opt) => {
              const active = opt.id === deckFilter;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playSfx('tap', settings.sfxEnabled);
                    setDeckFilter(opt.id);
                  }}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0284C7] text-white border-[#0284C7]'
                      : 'bg-white hover:bg-[#E0F2FE]/50 text-[#16302B] border-[#D8E6DF]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#16302B]">
                <input
                  type="checkbox"
                  checked={includeHebrew}
                  onChange={(e) => setIncludeHebrew(e.target.checked)}
                  className="w-4 h-4 accent-[#0D9488]"
                />
                <span>Include Hebrew Hints</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#16302B]">
                <input
                  type="checkbox"
                  checked={showCutLines}
                  onChange={(e) => setShowCutLines(e.target.checked)}
                  className="w-4 h-4 accent-[#0D9488]"
                />
                <span className="inline-flex items-center gap-1">
                  <Scissors className="w-3.5 h-3.5 text-[#3E635B]" />
                  <span>Dotted Cut Lines</span>
                </span>
              </label>
            </div>
            <span className="text-[#3E635B] font-medium">
              Tap any card below to hear its English audio before printing.
            </span>
          </div>
        </div>

        {/* Printable Flashcards Grid */}
        <div className="p-6 overflow-y-auto flex-1 bg-[#F4F8F6] print:bg-white print:p-0 print:overflow-visible">
          <div id="printable-flashcards" className="flex flex-col gap-4">
            <div className="hidden print:flex items-center justify-between border-b border-slate-300 pb-2 mb-1">
              <div className="font-display font-bold text-lg text-[#16302B]">
                Treehouse ABC Island · {activeDeckMeta.label}
              </div>
              <div className="text-xs text-slate-600">
                {cards.length} Printable Cards
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 print:grid-cols-3 gap-3.5 print:gap-3">
              {cards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    playSfx('tap', settings.sfxEnabled);
                    speakEnglish(card.speechText, {
                      enabled: settings.speechEnabled,
                      accent: settings.accent,
                      singleLetterOnly: card.singleLetterOnly,
                    });
                  }}
                  aria-label={`Hear flashcard ${card.primaryTitle}`}
                  className={`group relative bg-white rounded-2xl p-4 flex flex-col items-center justify-between gap-2 text-center break-inside-avoid cursor-pointer transition-transform hover:-translate-y-0.5 active:scale-98 min-h-[168px] ${
                    showCutLines
                      ? 'border-2 border-dashed border-[#94A3B8]'
                      : 'border-2 border-[#D8E6DF]'
                  }`}
                >
                  <span
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center opacity-80 group-hover:opacity-100 print:hidden"
                    aria-hidden="true"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </span>

                  <VisualToken visualId={card.visualId} className="mt-1" />

                  <div className="w-full">
                    <div className="font-display text-2xl font-bold text-[#16302B] ltr-strict leading-tight">
                      {card.primaryTitle}
                    </div>
                    <div className="text-xs font-semibold text-[#0D9488] ltr-strict mt-0.5">
                      {card.secondarySubtitle}
                    </div>
                    {includeHebrew && (
                      <div className="text-xs text-[#3E635B] rtl-cue mt-1 pt-1 border-t border-slate-100">
                        {card.hebrewLabel}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
