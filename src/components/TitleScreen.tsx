import React, { useEffect, useState } from 'react';
import { Heart, Play, Settings, Users, Volume2 } from 'lucide-react';
import {
  DEFAULT_PET_CARE,
  PET_MOOD_META,
  PET_SPECIES_META,
  getPetMood,
  getPetStageInfo,
} from '../game/pet';
import { PetState } from '../types/game';
import { PetAvatar } from './PetAvatar';

interface TitleScreenProps {
  totalStars: number;
  pet: PetState;
  sfxEnabled: boolean;
  onStart: () => void;
  onOpenClassroom: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  totalStars,
  pet,
  sfxEnabled,
  onStart,
  onOpenClassroom,
  onOpenSettings,
}) => {
  const [petGreeting, setPetGreeting] = useState(false);

  const stageInfo = getPetStageInfo(totalStars);
  const happiness = (pet.care ?? DEFAULT_PET_CARE).happiness;
  const mood = getPetMood(happiness);
  const moodMeta = PET_MOOD_META[mood];
  const petName =
    stageInfo.stage === 0 ? 'Mystery Egg' : PET_SPECIES_META[pet.species].label;

  useEffect(() => {
    if (!petGreeting) return;
    const timer = setTimeout(() => setPetGreeting(false), 1600);
    return () => clearTimeout(timer);
  }, [petGreeting]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON' && document.activeElement?.getAttribute('data-start') !== 'true') {
          return;
        }
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#E7F6F2] flex flex-col justify-between">
      {/* Illustrated Key-Art Backdrop */}
      <img
        src="./src/assets/images/title_bg_1796915616889.jpg"
        alt="Treehouse ABC Island sunlit storybook scene"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />
      {/* Gentle left-side contrast scrim over calm sky area */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(95deg, rgba(247,251,249,0.92) 0%, rgba(247,251,249,0.78) 40%, rgba(247,251,249,0.10) 72%, rgba(247,251,249,0) 100%)',
        }}
      />

      {/* Top minimal utility corner (Teacher Settings + Star Counter if returning) */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-5 md:px-10 md:pt-7">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#16302B]/80">
          {totalStars > 0 ? (
            <span className="inline-flex items-center gap-1.5 bg-white/90 border border-[#D8E6DF] rounded-xl px-3.5 py-1.5 shadow-xs tabular-nums">
              <span aria-hidden="true">⭐</span>
              <span>{totalStars} Stars Collected</span>
            </span>
          ) : (
            <span className="text-[#16302B]/75 font-medium">
              Grade 3 English Adventure
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Teacher and Parent Settings"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 hover:bg-white border border-[#D8E6DF] text-[#16302B] text-sm font-semibold shadow-xs transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <Settings className="w-4 h-4 text-[#0D9488]" />
          <span>Teacher / Parent Settings</span>
        </button>
      </div>

      {/* Main Hero Lockup + Living Companion Preview */}
      <section className="relative z-10 flex-1 flex items-center px-6 py-6 md:px-12 lg:px-16">
        <div className="w-full max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="max-w-xl w-full flex flex-col items-start gap-6">
            {/* Bespoke inline SVG Title Lockup */}
            <div className="w-full max-w-md">
              <svg
                viewBox="0 0 460 155"
                className="w-full h-auto drop-shadow-xs"
                role="img"
                aria-label="Treehouse ABC Island"
              >
                {/* Ribbon banner behind ABC */}
                <rect
                  x="6"
                  y="8"
                  width="148"
                  height="42"
                  rx="14"
                  fill="#0D9488"
                />
                <text
                  x="80"
                  y="36"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="Fredoka, sans-serif"
                  fontWeight="700"
                  fontSize="24"
                  letterSpacing="3"
                >
                  A · B · C
                </text>

                {/* Main Title */}
                <text
                  x="6"
                  y="102"
                  fill="#16302B"
                  fontFamily="Fredoka, sans-serif"
                  fontWeight="700"
                  fontSize="54"
                >
                  Treehouse
                </text>
                <text
                  x="8"
                  y="146"
                  fill="#0F766E"
                  fontFamily="Fredoka, sans-serif"
                  fontWeight="700"
                  fontSize="44"
                >
                  Island Explorer
                </text>
              </svg>
            </div>

            <p className="text-base md:text-lg text-[#1F423B] font-medium leading-relaxed max-w-md">
              Explore five sunny island stations to practice letters, sounds, everyday words, listening, and spelling with your island companion.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display text-xl font-bold shadow-md hover:shadow-lg transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>Start Adventure</span>
              </button>

              <button
                type="button"
                onClick={onOpenClassroom}
                className="inline-flex items-center gap-2.5 px-5 py-4 rounded-2xl bg-white/95 hover:bg-white border border-[#C3DFD5] text-[#16302B] font-display text-base font-bold shadow-xs hover:shadow-md transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Users className="w-5 h-5 text-[#0284C7]" />
                <span>2-Player Board</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#16302B]/80 px-1">
              <Volume2 className="w-4 h-4 text-[#0284C7]" />
              <span>Voice &amp; Sound Ready</span>
            </div>
          </div>

          {/* Interactive Living Pet Companion Card */}
          <div className="bg-white/92 backdrop-blur-xs rounded-3xl border-2 border-[#C3DFD5] shadow-lg p-3.5 sm:p-4 flex lg:flex-col items-center gap-3.5 sm:gap-4 w-full max-w-sm lg:w-60 self-start lg:self-end">
            <PetAvatar
              pet={pet}
              totalStars={totalStars}
              size="lg"
              interactive
              sfxEnabled={sfxEnabled}
              onPet={() => setPetGreeting(true)}
              className="!w-24 !h-24 sm:!w-28 sm:!h-28 lg:!w-44 lg:!h-44 !rounded-2xl lg:!rounded-3xl"
            />
            <div className="flex-1 lg:w-full text-left lg:text-center min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#0D9488]">
                Stage {stageInfo.stage} · {moodMeta.label}
              </div>
              <div className="font-display font-bold text-lg text-[#16302B] truncate">
                {petName}
              </div>
              <div className="mt-1 flex items-center lg:justify-center gap-2 text-xs text-[#3E635B] font-medium">
                <span className="inline-flex items-center gap-1 text-rose-600 font-bold tabular-nums">
                  <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                  <span>{happiness}%</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">
                  {petGreeting ? 'Happy to see you!' : 'Tap pet to say hi!'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Single flat borderless control-hint line in bottom safe margin */}
      <footer className="relative z-10 px-6 pb-5 md:px-12">
        <p className="text-xs md:text-sm font-medium text-[#16302B]/75">
          Click or Tap to Play · Press Enter to Start · Space Repeats Audio · Esc Returns to Map
        </p>
      </footer>
    </main>
  );
};
