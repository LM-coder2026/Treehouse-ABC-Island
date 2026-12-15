import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Cookie,
  Gift,
  Heart,
  Home,
  Lock,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  DEFAULT_PET_CARE,
  PET_MOOD_META,
  PET_SHOP_ITEMS,
  PET_SPECIES_META,
  PET_TREATS,
  PET_TRICKS,
  buyOrEquipPetItem,
  getPetMood,
  getPetStageInfo,
  givePetTreat,
  isFreeDailyTreatReady,
  playWithPet,
  updatePetSpecies,
} from '../game/pet';
import {
  DEFAULT_PET_ROOM,
  PET_ROOM_ITEMS,
  ROOM_SLOT_LABELS,
  buyOrEquipRoomItem,
} from '../game/petRoom';
import {
  PetRoomItem,
  PetRoomSlot,
  PetSlot,
  PetSpecies,
  PetTreatId,
  PetTrickId,
  ProgressState,
} from '../types/game';
import { playPetSound, playSfx, speakEnglish } from '../utils/audio';
import { PetAvatar } from './PetAvatar';
import { TreehouseRoomStage } from './TreehouseRoomStage';

interface PetShopModalProps {
  progress: ProgressState;
  showHebrewCues: boolean;
  sfxEnabled: boolean;
  speechEnabled?: boolean;
  onUpdateProgress: (next: ProgressState) => void;
  onClose: () => void;
}

const SLOT_LABELS: Record<PetSlot, string> = {
  hat: 'Hats',
  glasses: 'Glasses',
  scarf: 'Scarves',
  background: 'Cozy Backgrounds',
};

export const PetShopModal: React.FC<PetShopModalProps> = ({
  progress,
  showHebrewCues,
  sfxEnabled,
  speechEnabled = true,
  onUpdateProgress,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'care' | 'shop' | 'room'>('care');
  const [notice, setNotice] = useState<string | null>(null);
  const [activeTrick, setActiveTrick] = useState<PetTrickId | null>(null);
  const [lastTappedRoomItemId, setLastTappedRoomItemId] = useState<string | null>(null);
  const [roomPetBurstCount, setRoomPetBurstCount] = useState(0);
  const trickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stageInfo = getPetStageInfo(progress.totalStars);
  const care = progress.pet.care ?? DEFAULT_PET_CARE;
  const mood = getPetMood(care.happiness);
  const moodMeta = PET_MOOD_META[mood];
  const room = progress.pet.room ?? DEFAULT_PET_ROOM;
  const totalCareActions = care.treatsGiven + care.playCount;
  const freeBerryReady = isFreeDailyTreatReady(care);

  useEffect(() => {
    return () => {
      if (trickTimerRef.current) {
        clearTimeout(trickTimerRef.current);
      }
    };
  }, []);

  const triggerTrickAnimation = (trickId: PetTrickId) => {
    if (trickTimerRef.current) {
      clearTimeout(trickTimerRef.current);
    }
    // Reset briefly so rapid taps replay animation cleanly
    setActiveTrick(null);
    requestAnimationFrame(() => {
      setActiveTrick(trickId);
      trickTimerRef.current = setTimeout(() => {
        setActiveTrick(null);
      }, 900);
    });
  };

  const handleGiveTreat = (treatId: PetTreatId) => {
    const res = givePetTreat(progress, treatId);
    if (res.status === 'daily_claimed') {
      playSfx('hint', sfxEnabled);
      setNotice('You already shared today’s free Sunny Berry! Come back tomorrow or pick another treat.');
      return;
    }
    if (res.status === 'insufficient') {
      playSfx('hint', sfxEnabled);
      setNotice('Play another station or story to earn stars for this treat!');
      return;
    }
    if (res.status === 'fed') {
      playSfx(res.newlyUnlockedTricks.length > 0 ? 'reward' : 'correct', sfxEnabled);
      triggerTrickAnimation(res.newlyUnlockedTricks[0] ?? 'hop');
      const trickMsg =
        res.newlyUnlockedTricks.length > 0
          ? ` New trick unlocked: ${
              PET_TRICKS.find((t) => t.id === res.newlyUnlockedTricks[0])?.name ?? ''
            }!`
          : '';
      const badgeMsg = res.newlyUnlockedBadges.includes('pet-caretaker')
        ? ' Badge earned: Pet Bestie!'
        : '';
      setNotice(
        stageInfo.stage === 0
          ? `Cozy warm treat shared!${trickMsg}${badgeMsg}`
          : `Yum! Happiness grew!${trickMsg}${badgeMsg}`
      );
      onUpdateProgress(res.nextProgress);
    }
  };

  const handlePlayCheer = () => {
    const res = playWithPet(progress);
    playSfx(res.newlyUnlockedTricks.length > 0 ? 'reward' : 'pop', sfxEnabled);
    triggerTrickAnimation(res.newlyUnlockedTricks[0] ?? 'wave');
    const trickMsg =
      res.newlyUnlockedTricks.length > 0
        ? ` New trick unlocked: ${
            PET_TRICKS.find((t) => t.id === res.newlyUnlockedTricks[0])?.name ?? ''
          }!`
        : '';
    setNotice(
      stageInfo.stage === 0
        ? `Warm cuddle! The mystery egg wiggles happily!${trickMsg}`
        : `Yay! Playtime raised Happiness!${trickMsg}`
    );
    onUpdateProgress(res.nextProgress);
  };

  const handlePerformTrick = (trickId: PetTrickId) => {
    if (!care.unlockedTricks.includes(trickId)) {
      const def = PET_TRICKS.find((t) => t.id === trickId);
      const remaining = Math.max(1, (def?.unlockAtActions ?? 1) - totalCareActions);
      playSfx('hint', sfxEnabled);
      setNotice(
        `Give ${remaining} more ${remaining === 1 ? 'treat or play' : 'treats/plays'} to learn ${def?.name ?? 'this trick'}!`
      );
      return;
    }
    playSfx('streak', sfxEnabled);
    triggerTrickAnimation(trickId);
    const trickName = PET_TRICKS.find((t) => t.id === trickId)?.name ?? 'Trick';
    setNotice(`Look! Your pet performed ${trickName}!`);
  };

  const handleItemClick = (itemId: string) => {
    const res = buyOrEquipPetItem(progress, itemId);
    if (res.status === 'exclusive_locked') {
      const item = PET_SHOP_ITEMS.find((i) => i.id === itemId);
      playSfx('hint', sfxEnabled);
      setNotice(
        `Open the app ${item?.exclusiveDailyDay ?? ''} days in a row to unlock this exclusive Daily Gift!`
      );
      return;
    }
    if (res.status === 'insufficient') {
      playSfx('hint', sfxEnabled);
      setNotice('Play another station round to earn a few more stars!');
      return;
    }
    if (res.status === 'bought') {
      playSfx('reward', sfxEnabled);
      setNotice('Yay! New accessory unlocked and equipped!');
    } else {
      playSfx('tap', sfxEnabled);
      setNotice(null);
    }
    onUpdateProgress(res.nextProgress);
  };

  const handleSpeciesSwitch = (species: PetSpecies) => {
    playSfx('tap', sfxEnabled);
    onUpdateProgress(updatePetSpecies(progress, species));
  };

  const handleRoomItemClick = (itemId: string) => {
    const res = buyOrEquipRoomItem(progress, itemId);
    if (res.status === 'insufficient') {
      playSfx('hint', sfxEnabled);
      setNotice('Play another station or phonics rocket to earn stars for this decoration!');
      return;
    }
    if (res.status === 'bought') {
      playSfx('reward', sfxEnabled);
      const badgeMsg = res.newlyUnlockedBadges.includes('room-designer')
        ? ' Badge unlocked: Room Designer!'
        : '';
      setNotice(`Yay! New room decoration placed!${badgeMsg}`);
    } else if (res.status === 'equipped') {
      playSfx('tap', sfxEnabled);
      setNotice('Treehouse Room updated!');
    } else if (res.status === 'unequipped') {
      playSfx('tap', sfxEnabled);
      setNotice(null);
    }
    onUpdateProgress(res.nextProgress);
  };

  const handleTapRoomStageItem = (item: PetRoomItem) => {
    playSfx('pop', sfxEnabled);
    setLastTappedRoomItemId(null);
    requestAnimationFrame(() => setLastTappedRoomItemId(item.id));
    setNotice(`${item.name}: ${item.reactionText}`);
    if (item.id === 'poster-abc') {
      speakEnglish('A, B, C!', { enabled: speechEnabled, accent: 'en-US' });
    }
  };

  const handleTapPetInRoom = () => {
    const trick = care.unlockedTricks[care.unlockedTricks.length - 1] ?? 'wave';
    playPetSound(progress.pet.species, stageInfo.stage, sfxEnabled);
    setRoomPetBurstCount((c) => c + 1);
    triggerTrickAnimation(trick);
    const trickName = PET_TRICKS.find((t) => t.id === trick)?.name ?? 'Wave Hello';
    setNotice(`Your pet did ${trickName} in their cozy room!`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#16302B]/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="My Pet Care and Star Shop"
    >
      <div className="bg-white w-full max-w-2xl rounded-3xl border border-[#D8E6DF] shadow-xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6F0EC]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#16302B]">
              My Pet · Care &amp; Shop
            </h2>
            {showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue">
                פינוקים, תרגילים וחנות הכוכבים
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-base tabular-nums"
              aria-label={`Spendable stars: ${progress.starBalance}`}
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>{progress.starBalance}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Pet Shop"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Pinned Pet / Room Preview & Mode Tabs */}
        <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[#E6F0EC] flex flex-col gap-3 shrink-0 bg-white">
          {activeTab === 'room' ? (
            <TreehouseRoomStage
              pet={progress.pet}
              totalStars={progress.totalStars}
              activeTrick={activeTrick}
              sfxEnabled={sfxEnabled}
              petBurstCount={roomPetBurstCount}
              lastTappedItemId={lastTappedRoomItemId}
              onTapRoomItem={handleTapRoomStageItem}
              onTapPet={handleTapPetInRoom}
            />
          ) : (
            /* Pet Preview + Happiness & Stage */
            <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 sm:p-4 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF]">
              <PetAvatar
                pet={progress.pet}
                totalStars={progress.totalStars}
                size="lg"
                activeTrick={activeTrick}
                interactive
                sfxEnabled={sfxEnabled}
                onPet={() =>
                  setNotice(
                    stageInfo.stage === 0
                      ? 'The Mystery Egg wiggled warmly!'
                      : `${PET_SPECIES_META[progress.pet.species].defaultName} loved your gentle pat!`
                  )
                }
                className="!w-28 !h-28 sm:!w-32 sm:!h-32 !rounded-2xl"
              />
              <div className="flex-1 w-full flex flex-col gap-2 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#0D9488]">
                      Stage {stageInfo.stage} · {stageInfo.title}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#16302B] leading-tight">
                      {stageInfo.stage === 0
                        ? 'Mystery Island Egg'
                        : PET_SPECIES_META[progress.pet.species].label}
                    </h3>
                  </div>
                  {stageInfo.nextAt !== null ? (
                    <p className="text-xs text-[#3E635B] tabular-nums">
                      <strong>{stageInfo.starsToNext}</strong> more{' '}
                      {stageInfo.starsToNext === 1 ? 'star' : 'stars'} to grow
                    </p>
                  ) : (
                    <p className="text-xs text-[#047857] font-semibold flex items-center justify-center sm:justify-start gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Fully Grown Guardian!</span>
                    </p>
                  )}
                </div>

                {/* Happiness & Mood Meter */}
                <div className="bg-white rounded-xl border border-[#D8E6DF] px-3 py-2 flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs font-bold gap-2">
                    <span className="inline-flex items-center gap-1 text-rose-600">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      <span>Mood: {moodMeta.label}</span>
                      {showHebrewCues && (
                        <span className="text-[11px] font-medium text-[#3E635B] rtl-cue">
                          · {moodMeta.hebrewLabel}
                        </span>
                      )}
                    </span>
                    <span className="tabular-nums text-[#16302B]">
                      {care.happiness}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-rose-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-500 transition-all duration-300"
                      style={{ width: `${care.happiness}%` }}
                    />
                  </div>
                </div>

                {/* Creature Selector */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                  {(['dragon', 'owl', 'puppy'] as PetSpecies[]).map((sp) => {
                    const active = progress.pet.species === sp;
                    return (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => handleSpeciesSwitch(sp)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#0D9488] text-white border-[#0D9488]'
                            : 'bg-white text-[#16302B] border-[#D8E6DF] hover:bg-[#E2F1EB]'
                        }`}
                      >
                        {PET_SPECIES_META[sp].label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Mode Tabs */}
          <div
            className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F0F7F4] border border-[#D8E6DF]"
            role="tablist"
            aria-label="Pet Studio sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'care'}
              onClick={() => {
                playSfx('tap', sfxEnabled);
                setActiveTab('care');
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'care'
                  ? 'bg-white text-[#16302B] shadow-xs border border-[#C3DFD5]'
                  : 'text-[#3E635B] hover:text-[#16302B]'
              }`}
            >
              <Cookie className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Care &amp; Tricks</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'shop'}
              onClick={() => {
                playSfx('tap', sfxEnabled);
                setActiveTab('shop');
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'shop'
                  ? 'bg-white text-[#16302B] shadow-xs border border-[#C3DFD5]'
                  : 'text-[#3E635B] hover:text-[#16302B]'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>Dress-Up Shop</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'room'}
              onClick={() => {
                playSfx('tap', sfxEnabled);
                setActiveTab('room');
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'room'
                  ? 'bg-white text-[#16302B] shadow-xs border border-[#C3DFD5]'
                  : 'text-[#3E635B] hover:text-[#16302B]'
              }`}
            >
              <Home className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span>Treehouse Room</span>
            </button>
          </div>

          {notice && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-semibold">
              {notice}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 flex flex-col gap-4">

          {/* TAB 1: Care & Tricks */}
          {activeTab === 'care' && (
            <div className="flex flex-col gap-5">
              {/* Treats & Play */}
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-[#16302B]">
                    Treats &amp; Playtime
                  </h3>
                  <span className="text-xs font-semibold text-[#3E635B] tabular-nums">
                    Care actions: {totalCareActions}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handlePlayCheer}
                    className="p-3.5 rounded-2xl border-2 border-rose-200 bg-rose-50/70 hover:bg-rose-100/70 text-[#16302B] text-left cursor-pointer transition-transform active:scale-98 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-display font-bold text-sm">
                        {stageInfo.stage === 0 ? 'Warm & Cuddle Egg' : 'Play & Cheer'}
                      </div>
                      {showHebrewCues && (
                        <div className="text-xs text-[#3E635B] rtl-cue">
                          {stageInfo.stage === 0 ? 'חיבוק חם לביצה' : 'לשחק וללטף'}
                        </div>
                      )}
                      <div className="text-xs font-semibold text-rose-700 mt-1">
                        +8% Happiness · Free anytime
                      </div>
                    </div>
                    <span className="w-10 h-10 rounded-xl bg-white border border-rose-200 flex items-center justify-center shrink-0">
                      <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                    </span>
                  </button>

                  {PET_TREATS.map((treat) => {
                    const claimedToday = treat.dailyFree && !freeBerryReady;
                    const canAfford =
                      treat.dailyFree ? freeBerryReady : progress.starBalance >= treat.cost;

                    return (
                      <button
                        key={treat.id}
                        type="button"
                        onClick={() => handleGiveTreat(treat.id)}
                        className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-transform active:scale-98 flex items-center justify-between gap-3 ${
                          claimedToday
                            ? 'bg-slate-50 border-slate-200 text-slate-500'
                            : canAfford
                              ? 'bg-amber-50/70 hover:bg-amber-100/70 border-amber-200 text-[#16302B]'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div>
                          <div className="font-display font-bold text-sm">
                            {treat.name}
                          </div>
                          {showHebrewCues && (
                            <div className="text-xs text-[#3E635B] rtl-cue">
                              {treat.hebrewName}
                            </div>
                          )}
                          <div className="text-xs font-semibold text-[#047857] mt-1">
                            +{treat.happinessBoost}% Happiness
                          </div>
                        </div>
                        <span className="px-2.5 py-1.5 rounded-xl bg-white border border-amber-200 font-display font-bold text-xs shrink-0 tabular-nums">
                          {treat.dailyFree
                            ? claimedToday
                              ? 'Claimed'
                              : 'Free Today'
                            : `${treat.cost} ★`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Tricks */}
              <section className="flex flex-col gap-2.5">
                <h3 className="font-display font-bold text-base text-[#16302B]">
                  Pet Tricks ({care.unlockedTricks.length}/{PET_TRICKS.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PET_TRICKS.map((trick) => {
                    const unlocked = care.unlockedTricks.includes(trick.id);
                    const isPlaying = activeTrick === trick.id;
                    return (
                      <button
                        key={trick.id}
                        type="button"
                        onClick={() => handlePerformTrick(trick.id)}
                        className={`p-3 rounded-2xl border-2 text-center flex flex-col items-center justify-between gap-1.5 cursor-pointer transition-all active:scale-95 min-h-[88px] ${
                          isPlaying
                            ? 'bg-[#0D9488] text-white border-[#0D9488]'
                            : unlocked
                              ? 'bg-white hover:bg-[#F0F7F4] border-[#C3DFD5] text-[#16302B]'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="font-display font-bold text-sm leading-tight">
                          {trick.name}
                        </div>
                        {showHebrewCues && (
                          <div
                            className={`text-[11px] rtl-cue ${
                              isPlaying ? 'text-emerald-100' : 'text-[#3E635B]'
                            }`}
                          >
                            {trick.hebrewName}
                          </div>
                        )}
                        <div className="text-[11px] font-bold pt-0.5 inline-flex items-center gap-1">
                          {unlocked ? (
                            <>
                              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                              <span>Do Trick</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>
                                Needs {trick.unlockAtActions}{' '}
                                {trick.unlockAtActions === 1 ? 'care' : 'cares'}
                              </span>
                            </>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: Dress-Up Shop */}
          {activeTab === 'shop' && (
            <div className="flex flex-col gap-5">
              {stageInfo.stage === 0 && (
                <div className="px-4 py-3 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-sm font-medium">
                  Complete any station or story to earn 2 stars and hatch your Mystery Egg — hats and glasses appear once hatched!
                </div>
              )}

              {(['hat', 'glasses', 'scarf', 'background'] as PetSlot[]).map((slot) => {
                const items = PET_SHOP_ITEMS.filter((i) => i.slot === slot);
                return (
                  <section key={slot} className="flex flex-col gap-2.5">
                    <h3 className="font-display font-bold text-base text-[#16302B]">
                      {SLOT_LABELS[slot]}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {items.map((item) => {
                        const owned = progress.pet.ownedItems.includes(item.id);
                        const equipped = progress.pet.equipped[item.slot] === item.id;
                        const isExclusiveLocked =
                          !owned && item.exclusiveDailyDay !== undefined;
                        const canAfford =
                          !isExclusiveLocked && progress.starBalance >= item.cost;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleItemClick(item.id)}
                            className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[82px] ${
                              equipped
                                ? 'bg-emerald-50 border-[#10B981] text-[#065F46]'
                                : owned
                                  ? 'bg-white border-[#D8E6DF] hover:border-[#0D9488] text-[#16302B]'
                                  : isExclusiveLocked
                                    ? 'bg-sky-50/70 border-sky-200 hover:border-sky-400 text-sky-950'
                                    : canAfford
                                      ? 'bg-amber-50/50 border-amber-200 hover:border-amber-400 text-[#16302B]'
                                      : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <div>
                              <div className="font-display font-bold text-sm leading-tight">
                                {item.name}
                              </div>
                              {showHebrewCues && (
                                <div className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                                  {item.hebrewName}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between text-xs font-bold pt-1">
                              {equipped ? (
                                <span className="inline-flex items-center gap-1 text-[#047857]">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Wearing</span>
                                </span>
                              ) : owned ? (
                                <span className="text-[#0D9488]">Equip</span>
                              ) : isExclusiveLocked ? (
                                <span className="inline-flex items-center gap-1 text-[#0369A1]">
                                  <Gift className="w-3.5 h-3.5" />
                                  <span>Daily Streak · Day {item.exclusiveDailyDay}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-amber-800 tabular-nums">
                                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                                  <span>{item.cost}</span>
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* TAB 3: Treehouse Room Decorator */}
          {activeTab === 'room' && (
            <div className="flex flex-col gap-5">
              <div className="px-4 py-2.5 rounded-2xl bg-[#F0F7F4] border border-[#C3DFD5] text-[#16302B] text-xs sm:text-sm font-medium flex flex-wrap items-center justify-between gap-2">
                <span>
                  Tap any placed item or your pet in the treehouse room above to play!
                </span>
                {showHebrewCues && (
                  <span className="rtl-cue text-[#3E635B] text-xs">
                    קשטו את החדר ולחצו על החפצים והחיה
                  </span>
                )}
              </div>

              {(['poster', 'rug', 'bed', 'toy'] as PetRoomSlot[]).map((slot) => {
                const items = PET_ROOM_ITEMS.filter((i) => i.slot === slot);
                return (
                  <section key={slot} className="flex flex-col gap-2.5">
                    <h3 className="font-display font-bold text-base text-[#16302B]">
                      {ROOM_SLOT_LABELS[slot]}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {items.map((item) => {
                        const owned = room.ownedItems.includes(item.id);
                        const placed = room.equipped[item.slot] === item.id;
                        const canAfford = progress.starBalance >= item.cost;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleRoomItemClick(item.id)}
                            className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[84px] ${
                              placed
                                ? 'bg-emerald-50 border-[#10B981] text-[#065F46]'
                                : owned
                                  ? 'bg-white border-[#D8E6DF] hover:border-[#0D9488] text-[#16302B]'
                                  : canAfford
                                    ? 'bg-amber-50/50 border-amber-200 hover:border-amber-400 text-[#16302B]'
                                    : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <div>
                              <div className="font-display font-bold text-sm leading-tight">
                                {item.name}
                              </div>
                              {showHebrewCues && (
                                <div className="text-xs text-[#3E635B] rtl-cue mt-0.5">
                                  {item.hebrewName}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between text-xs font-bold pt-1">
                              {placed ? (
                                <span className="inline-flex items-center gap-1 text-[#047857]">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Placed</span>
                                </span>
                              ) : owned ? (
                                <span className="text-[#0D9488]">Place</span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-amber-800 tabular-nums">
                                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                                  <span>{item.cost}</span>
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-[#E6F0EC] bg-[#F9FCFA] rounded-b-3xl">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
