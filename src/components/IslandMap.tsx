import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Ear,
  FileBadge,
  Gift,
  Heart,
  Home,
  MessageSquareText,
  Pencil,
  PenTool,
  Printer,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Target,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BADGE_DEFINITIONS, STATION_META } from '../data/curriculum';
import { STORYBOOKS_DATA } from '../data/storybooks';
import { getThemeById } from '../game/missionsThemes';
import {
  DEFAULT_PET_CARE,
  PET_MOOD_META,
  PET_SPECIES_META,
  getPetMood,
  getPetStageInfo,
} from '../game/pet';
import { GameSettings, ProgressState, StationId } from '../types/game';
import { PetAvatar } from './PetAvatar';

interface IslandMapProps {
  settings: GameSettings;
  progress: ProgressState;
  dailyClaimable: boolean;
  missionsDoneCount: number;
  missionsChestReady: boolean;
  onSelectStation: (station: StationId) => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onOpenPetShop: () => void;
  onOpenDailyReward: () => void;
  onOpenMissions: () => void;
  onOpenThemes: () => void;
  onOpenCertificate: () => void;
  onStartClassroom: () => void;
  onOpenArcade: () => void;
  onOpenStories: () => void;
  onOpenFlashcards: () => void;
  onBackToTitle: () => void;
}

const STATION_ICONS: Record<StationId, React.ReactNode> = {
  letters: <span className="font-display font-bold text-lg ltr-strict">Aa</span>,
  phonology: <Search className="w-5 h-5" />,
  vocabulary: <BookOpen className="w-5 h-5" />,
  listening: <Ear className="w-5 h-5" />,
  spelling: <Pencil className="w-5 h-5" />,
  sentences: <MessageSquareText className="w-5 h-5" />,
  mix: <Sparkles className="w-5 h-5" />,
};

// Coordinates aligned with the sunny clearings & central treehouse on island_map_bg
const DESKTOP_POSITIONS: Record<StationId, { top: string; left: string }> = {
  letters: { top: '18%', left: '37%' },
  phonology: { top: '23%', left: '66%' },
  vocabulary: { top: '44%', left: '21%' },
  mix: { top: '44%', left: '49%' },
  listening: { top: '47%', left: '77%' },
  spelling: { top: '72%', left: '37%' },
  sentences: { top: '72%', left: '63%' },
};

const STATION_ORDER: StationId[] = [
  'letters',
  'phonology',
  'vocabulary',
  'listening',
  'spelling',
  'sentences',
  'mix',
];

export const IslandMap: React.FC<IslandMapProps> = ({
  settings,
  progress,
  dailyClaimable,
  missionsDoneCount,
  missionsChestReady,
  onSelectStation,
  onToggleMute,
  onOpenSettings,
  onOpenPetShop,
  onOpenDailyReward,
  onOpenMissions,
  onOpenThemes,
  onOpenCertificate,
  onStartClassroom,
  onOpenArcade,
  onOpenStories,
  onOpenFlashcards,
  onBackToTitle,
}) => {
  const [showBadges, setShowBadges] = useState(false);
  const soundOn = settings.speechEnabled || settings.sfxEnabled;
  const stageInfo = getPetStageInfo(progress.totalStars);
  const petName =
    stageInfo.stage === 0
      ? 'Mystery Egg'
      : PET_SPECIES_META[progress.pet.species].label;
  const petHappiness = (progress.pet.care ?? DEFAULT_PET_CARE).happiness;
  const petMood = getPetMood(petHappiness);
  const activeTheme = getThemeById(progress.themes.activeThemeId);

  return (
    <main
      className="relative min-h-screen w-full flex flex-col overflow-x-hidden transition-colors duration-200"
      style={{ backgroundColor: activeTheme.pageBg }}
    >
      {/* Compact Top Game HUD */}
      <header className="relative z-20 flex items-center justify-between gap-2 px-3 py-2.5 md:px-5 md:py-3 bg-white/92 border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToTitle}
            aria-label="Back to Title Screen"
            className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] transition-transform active:scale-95 cursor-pointer shrink-0"
          >
            <Home className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <img
            src="./src/assets/images/mascot_owl_1796915616053.jpg"
            alt="Ollie the Explorer Owl"
            referrerPolicy="no-referrer"
            className="hidden sm:block w-10 h-10 rounded-xl object-cover border border-[#D8E6DF] shrink-0"
          />
          <div className="min-w-0">
            <h1 className="font-display text-base md:text-xl font-bold text-[#16302B] truncate sm:whitespace-nowrap">
              Treehouse Island
            </h1>
            <p className="hidden 2xl:flex items-center gap-1.5 text-xs text-[#3E635B] ltr-strict whitespace-nowrap">
              <span>Pick a station to play!</span>
              {settings.showHebrewCues && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="rtl-cue">בחרו תחנה והתחילו לשחק</span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Top-bar My Pet Widget Button */}
          <button
            type="button"
            onClick={onOpenPetShop}
            aria-label="Open My Pet and Star Shop"
            className="inline-flex items-center gap-2 p-1 md:pr-3 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#C3DFD5] text-[#16302B] transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <PetAvatar
              pet={progress.pet}
              totalStars={progress.totalStars}
              size="sm"
              className="!w-8 !h-8 md:!w-9 md:!h-9 !rounded-lg"
            />
            <div className="hidden md:block text-left leading-tight">
              <div className="font-display font-bold text-xs text-[#16302B]">
                My Pet
              </div>
              <div className="text-[11px] font-semibold text-[#0D9488] tabular-nums">
                {progress.starBalance} ★ shop
              </div>
            </div>
          </button>

          <div
            className="inline-flex items-center gap-1 px-2.5 py-1.5 md:px-3 md:py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm md:text-base tabular-nums"
            aria-label={`Total stars earned: ${progress.totalStars}`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>{progress.totalStars}</span>
          </div>

          <button
            type="button"
            onClick={onOpenMissions}
            aria-label={`Daily Mini-Missions (${missionsDoneCount} of 3 complete)`}
            className={`relative hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 md:px-3 md:py-2.5 rounded-xl border text-xs md:text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap tabular-nums ${
              missionsChestReady
                ? 'bg-amber-50 hover:bg-amber-100 border-amber-400 text-amber-950'
                : 'bg-[#F0F7F4] hover:bg-[#E2F1EB] border-[#D8E6DF] text-[#16302B]'
            }`}
          >
            <Target className="w-4 h-4 text-[#0D9488]" />
            <span className="hidden xl:inline">Missions</span>
            <span className="font-bold text-[#0D9488]">{missionsDoneCount}/3</span>
            {missionsChestReady && (
              <span
                className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenThemes}
            aria-label={`Island Worlds (${activeTheme.title})`}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 md:px-3 md:py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-950 text-xs md:text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-indigo-600" />
            <span className="hidden xl:inline">Worlds</span>
          </button>

          <button
            type="button"
            onClick={onOpenDailyReward}
            aria-label={dailyClaimable ? 'Daily Island Gift Ready to Claim' : 'Daily Island Gift'}
            className={`relative hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 md:px-3 md:py-2.5 rounded-xl border text-xs md:text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
              dailyClaimable
                ? 'bg-emerald-50 hover:bg-emerald-100 border-[#10B981] text-[#065F46]'
                : 'bg-[#F0F7F4] hover:bg-[#E2F1EB] border-[#D8E6DF] text-[#16302B]'
            }`}
          >
            <Gift className={`w-4 h-4 ${dailyClaimable ? 'text-[#0D9488]' : 'text-amber-600'}`} />
            <span className="hidden xl:inline">Daily Gift</span>
            {dailyClaimable && (
              <span
                className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onStartClassroom}
            aria-label="2-Player Classroom Board Mode"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 md:py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-950 text-xs md:text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Users className="w-4 h-4 text-[#0284C7]" />
            <span className="hidden xl:inline">2P Board</span>
          </button>

          <button
            type="button"
            onClick={onOpenCertificate}
            aria-label="My Achievement Certificate"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 md:py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-xs md:text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <FileBadge className="w-4 h-4 text-amber-600" />
            <span className="hidden xl:inline">Certificate</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBadges(true)}
            aria-label={`Explorer Badges (${progress.unlockedBadges.length} unlocked)`}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 md:px-3 md:py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-xs md:text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Award className="w-4 h-4 text-[#0D9488]" />
            <span className="hidden xl:inline">Badges</span>
            <span className="tabular-nums font-bold text-[#0D9488]">
              {progress.unlockedBadges.length}/{BADGE_DEFINITIONS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={soundOn ? 'Mute sound and voice' : 'Unmute sound and voice'}
            className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] transition-transform active:scale-95 cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 md:w-5 md:h-5 text-[#0284C7]" />
            ) : (
              <VolumeX className="w-4 h-4 md:w-5 md:h-5 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Teacher and Parent Settings"
            className="inline-flex items-center justify-center md:gap-1.5 w-9 h-9 md:w-auto md:h-auto md:px-3 md:py-2.5 rounded-xl bg-white hover:bg-[#F0F7F4] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-[#0D9488]" />
            <span className="hidden lg:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Desktop Interactive Island Map Canvas */}
      <div className="relative flex-1 flex items-center justify-center p-4 md:p-6">
        <div
          className="hidden md:block relative w-full max-w-6xl aspect-[16/9] rounded-3xl overflow-hidden border-2 shadow-md transition-colors duration-200"
          style={{
            borderColor: activeTheme.borderColor,
            backgroundColor: activeTheme.canvasBg,
          }}
        >
          <img
            src={activeTheme.imageSrc}
            alt={`Illustrated ${activeTheme.title} map with five station clearings`}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />

          {/* Floating Story Corner Dock on Island Map (Top-Left) */}
          <div className="absolute top-4 left-4 z-10 w-56 bg-white/95 rounded-2xl border-2 border-[#C3DFD5] shadow-md p-3 flex items-center gap-2.5">
            <div className="w-12 h-12 rounded-xl bg-[#CCFBF1] text-[#0D9488] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col gap-0.5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#0D9488]">
                Tap-to-Hear
              </div>
              <div className="font-display font-bold text-sm text-[#16302B] truncate">
                Story Corner
              </div>
              <div className="text-[11px] text-[#3E635B] tabular-nums">
                {progress.stories.completedStoryIds.length}/{STORYBOOKS_DATA.length} stories read
              </div>
              <button
                type="button"
                onClick={onOpenStories}
                className="mt-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-xs cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read Stories</span>
              </button>
            </div>
          </div>

          {/* Floating Printable Flashcards Pack Shortcut (Top-Right) */}
          <button
            type="button"
            onClick={onOpenFlashcards}
            aria-label="Open Printable A-Z and Word Flashcards Pack"
            className="absolute top-4 right-4 z-10 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/95 hover:bg-white border-2 border-[#D8E6DF] hover:border-[#0284C7] shadow-md text-[#16302B] font-display font-bold text-xs cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-[#0284C7]" />
            <span>Printable Flashcards</span>
          </button>

          {/* Floating My Pet Companion Widget on Island Map */}
          <div className="absolute bottom-4 left-4 z-10 w-68 bg-white/95 rounded-2xl border-2 border-[#C3DFD5] shadow-md p-3 flex items-center gap-3">
            <PetAvatar
              pet={progress.pet}
              totalStars={progress.totalStars}
              size="md"
              interactive
              sfxEnabled={settings.sfxEnabled}
              className="!w-16 !h-16 !rounded-xl"
            />
            <div className="min-w-0 flex-1 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold uppercase tracking-wide text-[#0D9488]">
                <span>Stage {stageInfo.stage}</span>
                <span className="inline-flex items-center gap-0.5 text-rose-600 tabular-nums">
                  <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                  <span>{petHappiness}%</span>
                </span>
              </div>
              <div className="font-display font-bold text-sm text-[#16302B] truncate">
                {petName}
              </div>
              <div className="text-[11px] text-[#3E635B] truncate tabular-nums">
                {PET_MOOD_META[petMood].label} ·{' '}
                {stageInfo.starsToNext > 0
                  ? `${stageInfo.starsToNext}★ to grow`
                  : 'Max level!'}
              </div>
              <button
                type="button"
                onClick={onOpenPetShop}
                className="mt-0.5 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-xs cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Care &amp; Shop ({progress.starBalance}★)</span>
              </button>
            </div>
          </div>

          {/* Floating ABC Arcade Hub Dock on Island Map */}
          <div className="absolute bottom-4 right-4 z-10 w-64 bg-white/95 rounded-2xl border-2 border-[#BAE6FD] shadow-md p-3 flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
              <PenTool className="w-7 h-7" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col gap-1">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#0284C7]">
                Basic ABC Games
              </div>
              <div className="font-display font-bold text-sm text-[#16302B] truncate">
                ABC Arcade
              </div>
              <div className="text-[11px] text-[#3E635B] tabular-nums">
                Trace, Bubbles, Train, Memory &amp; Rocket
              </div>
              <button
                type="button"
                onClick={onOpenArcade}
                className="mt-0.5 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-xs cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Play ABC Arcade</span>
              </button>
            </div>
          </div>

          {STATION_ORDER.map((stationId) => {
            const meta = STATION_META[stationId];
            const stats = progress.stations[stationId] ?? {
              roundsCompleted: 0,
              bestStars: 0,
              totalStars: 0,
            };
            const pos = DESKTOP_POSITIONS[stationId];
            const isMix = stationId === 'mix';

            return (
              <button
                key={stationId}
                type="button"
                onClick={() => onSelectStation(stationId)}
                style={{ top: pos.top, left: pos.left }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl border-2 transition-all duration-150 cursor-pointer shadow-md hover:scale-105 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488] ${
                  isMix
                    ? 'bg-[#0D9488] text-white border-white min-w-[188px]'
                    : 'bg-white/95 hover:bg-white text-[#16302B] border-[#16302B]/15 min-w-[178px]'
                }`}
              >
                <div className="flex items-center gap-2.5 w-full justify-center">
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0"
                    style={{
                      backgroundColor: isMix ? 'rgba(255,255,255,0.2)' : meta.surfaceBg,
                      color: isMix ? '#FFFFFF' : meta.accentColor,
                    }}
                  >
                    {STATION_ICONS[stationId]}
                  </span>
                  <div className="text-left">
                    <div className="font-display font-bold text-base leading-tight whitespace-nowrap">
                      {meta.title}
                    </div>
                    {settings.showHebrewCues && (
                      <div
                        className={`text-xs rtl-cue leading-tight ${
                          isMix ? 'text-emerald-100' : 'text-[#3E635B]'
                        }`}
                      >
                        {meta.hebrewCue}
                      </div>
                    )}
                  </div>
                </div>

                {/* Best Stars Row (0..3) */}
                <div className="flex items-center gap-1 pt-0.5" aria-label={`Best stars: ${stats.bestStars} of 3`}>
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx <= stats.bestStars
                          ? 'fill-amber-400 text-amber-500'
                          : isMix
                            ? 'text-emerald-200/50'
                            : 'text-slate-300'
                      }`}
                    />
                  ))}
                  {stats.roundsCompleted > 0 && (
                    <span
                      className={`text-[11px] font-semibold ml-1 tabular-nums ${
                        isMix ? 'text-emerald-100' : 'text-[#3E635B]'
                      }`}
                    >
                      · {stats.roundsCompleted}x
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile / Compact Screen Clean Card Grid */}
        <div className="md:hidden w-full max-w-lg flex flex-col gap-3 pb-4">
          {/* Mobile My Pet Companion Card */}
          <div className="bg-white/95 rounded-2xl border border-[#C3DFD5] shadow-xs p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <PetAvatar
                pet={progress.pet}
                totalStars={progress.totalStars}
                size="sm"
                interactive
                sfxEnabled={settings.sfxEnabled}
                className="!w-12 !h-12"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase text-[#0D9488]">
                  <span>Stage {stageInfo.stage}</span>
                  <span className="inline-flex items-center gap-0.5 text-rose-600 tabular-nums">
                    <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                    <span>{petHappiness}%</span>
                  </span>
                </div>
                <div className="font-display font-bold text-sm text-[#16302B] truncate">
                  {petName}
                </div>
                <div className="text-xs text-[#3E635B] truncate tabular-nums">
                  {PET_MOOD_META[petMood].label} ·{' '}
                  {stageInfo.starsToNext > 0
                    ? `${stageInfo.starsToNext}★ to grow`
                    : 'Island Guardian!'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenPetShop}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-xs shrink-0 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Care ({progress.starBalance}★)</span>
            </button>
          </div>

          {/* Mobile Quick Actions (Missions, Worlds, Daily Gift, 2P, Certificate, Badges) */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={onOpenMissions}
              className={`inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl border font-semibold text-xs cursor-pointer whitespace-nowrap tabular-nums ${
                missionsChestReady
                  ? 'bg-amber-50 border-amber-400 text-amber-950'
                  : 'bg-white border-[#D8E6DF] text-[#16302B]'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
              <span>Missions {missionsDoneCount}/3</span>
            </button>
            <button
              type="button"
              onClick={onOpenThemes}
              className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>Worlds</span>
            </button>
            <button
              type="button"
              onClick={onOpenDailyReward}
              className={`inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl border font-semibold text-xs cursor-pointer whitespace-nowrap ${
                dailyClaimable
                  ? 'bg-emerald-50 border-[#10B981] text-[#065F46]'
                  : 'bg-white border-[#D8E6DF] text-[#16302B]'
              }`}
            >
              <Gift className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
              <span>Daily Gift</span>
            </button>
            <button
              type="button"
              onClick={onStartClassroom}
              className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
              <span>2P Board</span>
            </button>
            <button
              type="button"
              onClick={onOpenCertificate}
              className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
            >
              <FileBadge className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Certificate</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBadges(true)}
              className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl bg-white border border-[#D8E6DF] text-[#16302B] font-semibold text-xs cursor-pointer whitespace-nowrap tabular-nums"
            >
              <Award className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
              <span>
                {progress.unlockedBadges.length}/{BADGE_DEFINITIONS.length}
              </span>
            </button>
          </div>

          <div
            className="relative rounded-2xl overflow-hidden border h-36 shadow-xs"
            style={{ borderColor: activeTheme.borderColor, backgroundColor: activeTheme.canvasBg }}
          >
            <img
              src={activeTheme.imageSrc}
              alt={`${activeTheme.title} Explorer Island`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#16302B]/70 via-transparent to-transparent flex items-end justify-between p-3">
              <p className="text-white font-display font-bold text-base">
                {activeTheme.title}
              </p>
              <button
                type="button"
                onClick={onOpenThemes}
                className="px-2.5 py-1 rounded-lg bg-white/90 text-[#16302B] font-display font-bold text-xs cursor-pointer"
              >
                Switch
              </button>
            </div>
          </div>

          {/* Mobile ABC Arcade Featured Banner */}
          <button
            type="button"
            onClick={onOpenArcade}
            className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl border-2 border-[#0284C7] bg-sky-50 hover:bg-sky-100 text-[#16302B] text-left shadow-xs cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0284C7] text-white shrink-0">
                <PenTool className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="font-display font-bold text-base leading-tight">
                  ABC Arcade · 5 Mini-Games
                </div>
                <div className="text-xs text-[#0369A1] mt-0.5">
                  {settings.showHebrewCues ? (
                    <span className="rtl-cue">כתיבת A–Z, בועות, רכבת, זיכרון וטיל</span>
                  ) : (
                    'Trace, Bubbles, Train, Memory & Rocket'
                  )}
                </div>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-[#0284C7] text-white font-display font-bold text-xs shrink-0 whitespace-nowrap">
              Play
            </span>
          </button>

          {/* Mobile Story Corner + Printable Flashcards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenStories}
              className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 border-[#0D9488] bg-emerald-50 hover:bg-emerald-100 text-[#16302B] text-left shadow-xs cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0D9488] text-white shrink-0">
                  <BookOpen className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm leading-tight">
                    Story Corner ({progress.stories.completedStoryIds.length}/{STORYBOOKS_DATA.length})
                  </div>
                  <div className="text-xs text-[#047857] mt-0.5">
                    Tap-to-hear picture books
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#0D9488] text-white font-display font-bold text-xs shrink-0">
                Read
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenFlashcards}
              className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 border-[#D8E6DF] bg-white hover:bg-[#F0F7F4] text-[#16302B] text-left shadow-xs cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] text-[#0284C7] border border-[#D8E6DF] shrink-0">
                  <Printer className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm leading-tight">
                    Printable Flashcards
                  </div>
                  <div className="text-xs text-[#3E635B] mt-0.5">
                    A–Z letters &amp; word cards
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#E0F2FE] text-[#0369A1] font-display font-bold text-xs shrink-0">
                Print
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STATION_ORDER.map((stationId) => {
              const meta = STATION_META[stationId];
              const stats = progress.stations[stationId] ?? {
                roundsCompleted: 0,
                bestStars: 0,
                totalStars: 0,
              };
              const isMix = stationId === 'mix';

              return (
                <button
                  key={stationId}
                  type="button"
                  onClick={() => onSelectStation(stationId)}
                  className={`flex items-center justify-between gap-3 p-4 rounded-2xl border-2 text-left transition-transform active:scale-98 cursor-pointer shadow-xs min-h-[76px] ${
                    isMix
                      ? 'bg-[#0D9488] text-white border-[#0F766E]'
                      : 'bg-white text-[#16302B] border-[#D8E6DF]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="inline-flex items-center justify-center w-11 h-11 rounded-xl shrink-0"
                      style={{
                        backgroundColor: isMix ? 'rgba(255,255,255,0.2)' : meta.surfaceBg,
                        color: isMix ? '#FFFFFF' : meta.accentColor,
                      }}
                    >
                      {STATION_ICONS[stationId]}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base leading-tight">
                        {meta.title}
                      </div>
                      <div
                        className={`text-xs mt-0.5 ${
                          isMix ? 'text-emerald-100' : 'text-[#3E635B]'
                        }`}
                      >
                        {settings.showHebrewCues ? (
                          <span className="rtl-cue">{meta.hebrewCue}</span>
                        ) : (
                          meta.shortDesc
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3].map((idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx <= stats.bestStars
                            ? 'fill-amber-400 text-amber-500'
                            : isMix
                              ? 'text-emerald-200/50'
                              : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Explorer Badges Modal */}
      {showBadges && (
        <div
          className="fixed inset-0 z-50 bg-[#16302B]/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Explorer Badges"
        >
          <div className="bg-white w-full max-w-xl rounded-3xl border border-[#D8E6DF] shadow-xl p-6 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6F0EC]">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#16302B]">
                  Explorer Badges
                </h2>
                <p className="text-sm text-[#3E635B]">
                  {progress.unlockedBadges.length} of {BADGE_DEFINITIONS.length} badges collected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBadges(false)}
                aria-label="Close badges"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlocked = progress.unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-4 rounded-2xl border ${
                      unlocked
                        ? 'bg-amber-50/70 border-amber-300 text-[#16302B]'
                        : 'bg-slate-50 border-slate-200 text-slate-500 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          unlocked
                            ? 'bg-amber-400 text-white'
                            : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        <Award className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-base leading-tight">
                          {badge.title}
                        </div>
                        {settings.showHebrewCues && (
                          <div className="text-xs rtl-cue text-[#3E635B]">
                            {badge.hebrewTitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-xs mt-2 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pt-5 flex items-center justify-between text-xs text-[#3E635B] border-t border-[#E6F0EC] mt-5">
              <span className="tabular-nums">
                Letters practiced: {progress.masteredLetters.length}/26 · Words mastered: {progress.masteredWords.length}
              </span>
              <button
                type="button"
                onClick={() => setShowBadges(false)}
                className="px-4 py-2 rounded-xl bg-[#0D9488] text-white font-semibold text-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
