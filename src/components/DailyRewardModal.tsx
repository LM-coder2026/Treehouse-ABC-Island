import React, { useState } from 'react';
import { Check, Flame, Gift, Sparkles, Star, X } from 'lucide-react';
import {
  DAILY_REWARD_SCHEDULE,
  getDailyRewardStatus,
} from '../game/dailyReward';
import { PET_SHOP_ITEMS } from '../game/pet';
import { ProgressState } from '../types/game';
import { ConfettiOverlay } from './ConfettiOverlay';
import { PetAvatar } from './PetAvatar';

interface DailyRewardModalProps {
  progress: ProgressState;
  showHebrewCues: boolean;
  onClaim: () => {
    claimed: boolean;
    bonusStars: number;
    newStreak: number;
    unlockedItemName: string | null;
  };
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  progress,
  showHebrewCues,
  onClaim,
  onClose,
}) => {
  const [justClaimed, setJustClaimed] = useState<{
    bonusStars: number;
    newStreak: number;
    unlockedItemName: string | null;
  } | null>(null);

  const status = getDailyRewardStatus(progress.dailyReward);
  const displayStreak = justClaimed?.newStreak ?? status.activeStreak;

  const handleClaimClick = () => {
    const result = onClaim();
    if (result.claimed) {
      setJustClaimed({
        bonusStars: result.bonusStars,
        newStreak: result.newStreak,
        unlockedItemName: result.unlockedItemName,
      });
    }
  };

  return (
    <>
      <ConfettiOverlay active={justClaimed !== null} intensity="grand" />
      <div
        className="fixed inset-0 z-50 bg-[#16302B]/55 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Daily Login Rewards"
      >
        <div className="bg-white w-full max-w-2xl rounded-3xl border border-[#D8E6DF] shadow-xl flex flex-col max-h-[92vh] animate-pop-celebrate">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6F0EC] bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/70 rounded-t-3xl">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-white flex items-center justify-center shadow-xs shrink-0">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#16302B]">
                  Daily Island Gift
                </h2>
                {showHebrewCues && (
                  <p className="text-xs text-[#3E635B] rtl-cue">
                    מתנת התחברות יומית · חזרו כל יום לפרסים מיוחדים!
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-900 font-display font-bold text-sm tabular-nums">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
                <span>{displayStreak}d streak</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Daily Rewards"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
            {justClaimed ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-[#10B981] flex flex-col sm:flex-row items-center gap-4 animate-pop-celebrate">
                <PetAvatar
                  pet={progress.pet}
                  totalStars={progress.totalStars}
                  size="sm"
                  className="!w-16 !h-16"
                />
                <div className="text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 font-display font-bold text-lg text-[#065F46]">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <span>
                      +{justClaimed.bonusStars} Bonus Stars Claimed!
                    </span>
                  </div>
                  <p className="text-sm text-[#16302B] font-medium mt-0.5">
                    {justClaimed.unlockedItemName
                      ? `Exclusive pet gift unlocked & equipped: ${justClaimed.unlockedItemName}!`
                      : `Awesome ${justClaimed.newStreak}-day streak! Come back tomorrow for your next gift.`}
                  </p>
                </div>
              </div>
            ) : status.streakResetNotice ? (
              <div className="px-4 py-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-sky-950 text-sm font-medium">
                Welcome back! Starting a fresh 7-day gift streak today — claim Day 1 below!
              </div>
            ) : status.claimedToday ? (
              <div className="px-4 py-3 rounded-2xl bg-[#F0F7F4] border border-[#C3DFD5] text-[#16302B] text-sm font-medium flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0D9488] shrink-0" />
                <span>
                  Today&apos;s reward is already claimed! Come back tomorrow to keep your streak going.
                </span>
              </div>
            ) : null}

            {/* 7-Day Reward Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DAILY_REWARD_SCHEDULE.map((tier) => {
                const isClaimed =
                  status.claimedCycleDays.includes(tier.day) ||
                  (justClaimed !== null && tier.day === status.nextCycleDay);
                const isTodayTarget =
                  !justClaimed &&
                  status.canClaimToday &&
                  tier.day === status.nextCycleDay;
                const isDay7 = tier.day === 7;
                const exclusiveItem = tier.exclusiveItemId
                  ? PET_SHOP_ITEMS.find((i) => i.id === tier.exclusiveItemId)
                  : undefined;

                return (
                  <div
                    key={tier.day}
                    className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2 transition-all ${
                      isDay7 ? 'col-span-2' : ''
                    } ${
                      isTodayTarget
                        ? 'bg-amber-50 border-amber-400 shadow-sm ring-2 ring-amber-200/70'
                        : isClaimed
                          ? 'bg-emerald-50/80 border-[#10B981]/60'
                          : 'bg-[#F9FCFA] border-[#D8E6DF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-[#16302B]">
                        Day {tier.day}
                      </span>
                      {isClaimed ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#10B981] text-white">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : isTodayTarget ? (
                        <span className="text-[11px] font-bold uppercase tracking-wide text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-md">
                          Today
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-1.5 font-display font-bold text-lg text-amber-800 tabular-nums">
                      <Star className="w-5 h-5 fill-amber-400 text-amber-500 shrink-0" />
                      <span>+{tier.bonusStars} Stars</span>
                    </div>

                    {exclusiveItem ? (
                      <div className="text-xs font-semibold text-[#0F766E] bg-white/90 border border-[#C3DFD5] rounded-xl px-2.5 py-1.5 flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                        <span className="truncate">{exclusiveItem.name}</span>
                      </div>
                    ) : (
                      <div className="text-xs text-[#3E635B]">
                        {showHebrewCues ? (
                          <span className="rtl-cue">{tier.hebrewTitle}</span>
                        ) : (
                          tier.title
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer CTA */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E6F0EC] bg-[#F9FCFA] rounded-b-3xl">
            {status.canClaimToday && !justClaimed ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F7F4] border border-[#D8E6DF] text-[#16302B] font-semibold text-sm cursor-pointer"
                >
                  Later
                </button>
                <button
                  type="button"
                  onClick={handleClaimClick}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base shadow-sm cursor-pointer transition-transform active:scale-95"
                >
                  <Gift className="w-5 h-5" />
                  <span>
                    Claim Day {status.nextCycleDay} Gift (+{status.nextReward.bonusStars}★)
                  </span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer"
              >
                Awesome!
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
