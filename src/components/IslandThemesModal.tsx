import React from 'react';
import { Check, Compass, Lock, Sparkles, Star, X } from 'lucide-react';
import { ISLAND_THEMES, isThemeUnlocked } from '../game/missionsThemes';
import { IslandThemeId, ProgressState } from '../types/game';

interface IslandThemesModalProps {
  progress: ProgressState;
  showHebrewCues: boolean;
  onSelectOrUnlockTheme: (themeId: IslandThemeId) => void;
  onClose: () => void;
}

export const IslandThemesModal: React.FC<IslandThemesModalProps> = ({
  progress,
  showHebrewCues,
  onSelectOrUnlockTheme,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#16302B]/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Island Worlds Gallery"
    >
      <div className="bg-white w-full max-w-3xl rounded-3xl border border-[#D8E6DF] shadow-xl flex flex-col max-h-[92vh] animate-pop-celebrate">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6F0EC] bg-gradient-to-r from-sky-50/80 via-white to-indigo-50/70 rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center shadow-xs shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#16302B]">
                Island Worlds
              </h2>
              {showHebrewCues && (
                <p className="text-xs text-[#3E635B] text-left">
                  <span className="rtl-cue inline-block">
                    בחרו או פתחו עולמות חדשים למפת האי שלכם!
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>{progress.starBalance} spendable</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Island Worlds"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Themes Grid */}
        <div className="p-5 md:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          {ISLAND_THEMES.map((theme) => {
            const unlocked = isThemeUnlocked(progress, theme.id);
            const isActive = progress.themes.activeThemeId === theme.id;
            const canBuy = !unlocked && progress.starBalance >= theme.shopCost;

            return (
              <div
                key={theme.id}
                className={`rounded-2xl border-2 overflow-hidden flex flex-col justify-between transition-all ${
                  isActive
                    ? 'border-[#0D9488] bg-emerald-50/40 shadow-md'
                    : 'border-[#D8E6DF] bg-[#F9FCFA]'
                }`}
              >
                <div>
                  <div
                    className="relative aspect-[16/9] w-full overflow-hidden"
                    style={{ backgroundColor: theme.canvasBg }}
                  >
                    <img
                      src={theme.imageSrc}
                      alt={`${theme.title} island map preview`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${
                        unlocked ? '' : 'opacity-75 saturate-75'
                      }`}
                    />
                    {isActive && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0D9488] text-white font-display font-bold text-xs shadow-xs">
                        <Check className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </span>
                    )}
                    {!unlocked && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#16302B]/80 text-white font-display font-bold text-xs">
                        <Lock className="w-3 h-3" />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="font-display font-bold text-lg text-[#16302B]">
                      {theme.title}
                    </h3>
                    {showHebrewCues && (
                      <div className="text-xs text-[#3E635B] text-left">
                        <span className="rtl-cue inline-block">
                          {theme.hebrewTitle}
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-[#3E635B] mt-1.5 leading-relaxed">
                      {theme.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 flex flex-col gap-2">
                  {!unlocked && (
                    <div className="text-[11px] font-semibold text-[#3E635B] tabular-nums">
                      Free at {theme.unlockStarsRequired} total ★ · or unlock early for {theme.shopCost}★
                    </div>
                  )}

                  {isActive ? (
                    <button
                      type="button"
                      disabled
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-100 text-[#065F46] font-display font-bold text-sm cursor-default"
                    >
                      <Check className="w-4 h-4" />
                      <span>Active World</span>
                    </button>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectOrUnlockTheme(theme.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer transition-transform active:scale-95"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Visit World</span>
                    </button>
                  ) : canBuy ? (
                    <button
                      type="button"
                      onClick={() => onSelectOrUnlockTheme(theme.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm cursor-pointer transition-transform active:scale-95 tabular-nums"
                    >
                      <Star className="w-4 h-4 fill-white" />
                      <span>Unlock ({theme.shopCost}★)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 font-display font-bold text-xs cursor-not-allowed tabular-nums"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Need {theme.shopCost - progress.starBalance} more ★</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#E6F0EC] bg-[#F9FCFA] rounded-b-3xl">
          <span className="text-xs text-[#3E635B] tabular-nums">
            Total Stars Earned: {progress.totalStars}★
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
