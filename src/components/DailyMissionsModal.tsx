import React, { useState } from 'react';
import {
  Check,
  Gift,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import {
  DAILY_CHEST_BONUS_STARS,
  getMissionStatusSummary,
} from '../game/missionsThemes';
import { ProgressState } from '../types/game';
import { ConfettiOverlay } from './ConfettiOverlay';

interface DailyMissionsModalProps {
  progress: ProgressState;
  showHebrewCues: boolean;
  onClaimChest: () => { claimed: boolean; bonusStars: number };
  onClose: () => void;
}

export const DailyMissionsModal: React.FC<DailyMissionsModalProps> = ({
  progress,
  showHebrewCues,
  onClaimChest,
  onClose,
}) => {
  const [justClaimedStars, setJustClaimedStars] = useState<number | null>(null);
  const summary = getMissionStatusSummary(progress);

  const handleOpenChest = () => {
    const res = onClaimChest();
    if (res.claimed) {
      setJustClaimedStars(res.bonusStars);
    }
  };

  return (
    <>
      <ConfettiOverlay active={justClaimedStars !== null} intensity="grand" />
      <div
        className="fixed inset-0 z-50 bg-[#16302B]/55 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Daily Mini-Missions"
      >
        <div className="bg-white w-full max-w-lg rounded-3xl border border-[#D8E6DF] shadow-xl flex flex-col max-h-[90vh] animate-pop-celebrate">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6F0EC] bg-gradient-to-r from-emerald-50/80 via-white to-amber-50/70 rounded-t-3xl">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0D9488] text-white flex items-center justify-center shadow-xs shrink-0">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#16302B]">
                  Daily Mini-Missions
                </h2>
                {showHebrewCues && (
                  <p className="text-xs text-[#3E635B] text-left">
                    <span className="rtl-cue inline-block">
                      משימות יומיות · השלימו 3 משימות ופתחו תיבת כוכבים!
                    </span>
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Daily Mini-Missions"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Missions List */}
          <div className="p-5 md:p-6 overflow-y-auto flex flex-col gap-3.5">
            {summary.items.map(({ def, current, completed }) => {
              const pct = Math.min(100, Math.round((current / def.target) * 100));

              return (
                <div
                  key={def.id}
                  className={`p-4 rounded-2xl border-2 flex flex-col gap-2 transition-colors ${
                    completed
                      ? 'bg-emerald-50/80 border-[#10B981]/60'
                      : 'bg-[#F9FCFA] border-[#D8E6DF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-[#16302B]">
                        {def.title}
                      </div>
                      {showHebrewCues && (
                        <div className="text-xs text-[#3E635B] text-left">
                          <span className="rtl-cue inline-block">
                            {def.hebrewTitle}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-display font-bold text-sm text-[#16302B] tabular-nums">
                        {current}/{def.target}
                      </span>
                      {completed && (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#10B981] text-white">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-[#E2F1EB] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        completed ? 'bg-[#10B981]' : 'bg-[#0284C7]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {/* Bonus Star Chest Card */}
            <div
              className={`mt-1 p-5 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                justClaimedStars !== null || summary.chestClaimed
                  ? 'bg-emerald-50 border-[#10B981]'
                  : summary.chestClaimable
                    ? 'bg-amber-50 border-amber-400 shadow-sm'
                    : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    summary.chestClaimable
                      ? 'bg-amber-400 text-white'
                      : summary.chestClaimed
                        ? 'bg-[#10B981] text-white'
                        : 'bg-amber-100 text-amber-600'
                  }`}
                >
                  <Gift className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-display font-bold text-lg text-[#16302B] flex items-center justify-center sm:justify-start gap-1.5">
                    <span>Bonus Star Chest</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-700 text-sm tabular-nums">
                      (+{DAILY_CHEST_BONUS_STARS}
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />)
                    </span>
                  </div>
                  <p className="text-xs text-[#3E635B] mt-0.5">
                    {justClaimedStars !== null
                      ? `Woohoo! +${justClaimedStars} bonus stars added to your wallet!`
                      : summary.chestClaimed
                        ? "Today's Star Chest is already claimed! Come back tomorrow for 3 fresh missions."
                        : summary.chestClaimable
                          ? 'All 3 missions complete! Tap to open your treasure!'
                          : `Complete ${3 - summary.completedCount} more ${3 - summary.completedCount === 1 ? 'mission' : 'missions'} today to unlock.`}
                  </p>
                </div>
              </div>

              {summary.chestClaimable ? (
                <button
                  type="button"
                  onClick={handleOpenChest}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm shadow-sm cursor-pointer transition-transform active:scale-95 shrink-0 whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Open Chest</span>
                </button>
              ) : summary.chestClaimed ? (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-100 text-[#065F46] font-display font-bold text-xs shrink-0 whitespace-nowrap">
                  <Check className="w-4 h-4" />
                  <span>Claimed</span>
                </span>
              ) : (
                <span className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-500 font-display font-bold text-xs tabular-nums shrink-0 whitespace-nowrap">
                  {summary.completedCount}/3 Done
                </span>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end px-6 py-4 border-t border-[#E6F0EC] bg-[#F9FCFA] rounded-b-3xl">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer"
            >
              Back to Island
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
