import React from 'react';
import { Award, FileBadge, Map, RotateCcw, Star } from 'lucide-react';
import { BADGE_DEFINITIONS, STATION_META } from '../data/curriculum';
import { PET_SPECIES_META, getPetStageInfo } from '../game/pet';
import { ProgressState, StationId } from '../types/game';
import { PetAvatar } from './PetAvatar';
import { ConfettiOverlay } from './ConfettiOverlay';

interface RoundSummaryModalProps {
  station: StationId;
  earnedStars: number;
  bonusStars?: number;
  firstTryCount: number;
  totalQuestions: number;
  progress: ProgressState;
  newlyUnlockedBadges: string[];
  showHebrewCues: boolean;
  onPlayAgain: () => void;
  onBackToMap: () => void;
  onOpenCertificate: () => void;
}

export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  station,
  earnedStars,
  bonusStars = 0,
  firstTryCount,
  totalQuestions,
  progress,
  newlyUnlockedBadges,
  showHebrewCues,
  onPlayAgain,
  onBackToMap,
  onOpenCertificate,
}) => {
  const meta = STATION_META[station];
  const unlockedDefs = BADGE_DEFINITIONS.filter((b) =>
    newlyUnlockedBadges.includes(b.id)
  );
  const stageInfo = getPetStageInfo(progress.totalStars);
  const petName =
    stageInfo.stage === 0
      ? 'Mystery Egg'
      : PET_SPECIES_META[progress.pet.species].label;

  return (
    <>
      <ConfettiOverlay active={true} intensity="grand" />
      <div
        className="fixed inset-0 z-50 bg-[#16302B]/50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Round Summary"
      >
      <div className="bg-white w-full max-w-md rounded-3xl border border-[#D8E6DF] shadow-xl p-6 md:p-8 flex flex-col items-center text-center gap-4 animate-pop-celebrate max-h-[92vh] overflow-y-auto">
        <img
          src="./src/assets/images/mascot_owl_1796915616053.jpg"
          alt="Ollie the Owl cheering"
          referrerPolicy="no-referrer"
          className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-300 shadow-xs"
        />

        <div>
          <h2 className="font-display text-3xl font-bold text-[#16302B]">
            {earnedStars === 3
              ? 'Super Explorer!'
              : earnedStars === 2
                ? 'Awesome Work!'
                : 'Great Effort!'}
          </h2>
          <p className="text-sm text-[#3E635B] mt-1">
            Completed {meta.title}
            {showHebrewCues && (
              <span className="block rtl-cue mt-0.5 font-medium">
                כל הכבוד! סיימתם את התחנה
              </span>
            )}
          </p>
        </div>

        {/* Earned Stars Display */}
        <div
          className="flex flex-col items-center justify-center gap-1 py-1"
          aria-label={`Earned ${earnedStars} out of 3 stars`}
        >
          <div className="flex items-center justify-center gap-3">
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`w-12 h-12 transition-transform duration-200 ${
                  idx <= earnedStars
                    ? 'fill-amber-400 text-amber-500 scale-110'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>
          {bonusStars > 0 && (
            <span className="text-xs font-bold text-orange-700 tabular-nums">
              +{bonusStars} Streak Bonus {bonusStars === 1 ? 'Star' : 'Stars'}!
            </span>
          )}
        </div>

        {/* Stat Tiles */}
        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="p-3.5 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF]">
            <div className="text-xs font-semibold text-[#3E635B]">
              First-Try Answers
            </div>
            <div className="font-display text-2xl font-bold text-[#16302B] tabular-nums mt-0.5">
              {firstTryCount}/{totalQuestions}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200">
            <div className="text-xs font-semibold text-amber-900">
              Total Island Stars
            </div>
            <div className="font-display text-2xl font-bold text-amber-900 tabular-nums mt-0.5">
              {progress.totalStars}
            </div>
          </div>
        </div>

        {/* Pet Companion Growth Preview */}
        <div className="w-full p-3 rounded-2xl bg-[#F0F7F4] border border-[#D8E6DF] flex items-center gap-3 text-left">
          <PetAvatar pet={progress.pet} totalStars={progress.totalStars} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-[#0D9488] uppercase">
              Pet Buddy · Stage {stageInfo.stage}
            </div>
            <div className="font-display font-bold text-sm text-[#16302B] truncate">
              {petName} — {stageInfo.title}
            </div>
            {stageInfo.starsToNext > 0 && (
              <div className="text-xs text-[#3E635B] tabular-nums">
                {stageInfo.starsToNext} more {stageInfo.starsToNext === 1 ? 'star' : 'stars'} to next stage!
              </div>
            )}
          </div>
        </div>

        {/* Newly Unlocked Badges */}
        {unlockedDefs.length > 0 && (
          <div className="w-full p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-[#10B981] text-white flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-800">
                New Badge Unlocked!
              </div>
              <div className="font-display font-bold text-base text-[#16302B]">
                {unlockedDefs.map((b) => b.title).join(', ')}
              </div>
            </div>
          </div>
        )}

        {/* Primary Actions */}
        <div className="flex flex-col sm:flex-row gap-3 w-full pt-1">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-display font-bold text-base cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Map className="w-4 h-4 text-[#0D9488]" />
            <span>Back to Island</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenCertificate}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 font-display font-bold text-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
        >
          <FileBadge className="w-4 h-4 text-amber-600" />
          <span>My Certificate</span>
        </button>
      </div>
    </div>
    </>
  );
};
