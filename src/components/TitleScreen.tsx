import React, { useEffect } from 'react';
import { Play, Settings, Users, Volume2 } from 'lucide-react';

interface TitleScreenProps {
  totalStars: number;
  onStart: () => void;
  onOpenClassroom: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  totalStars,
  onStart,
  onOpenClassroom,
  onOpenSettings,
}) => {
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

      {/* Main Hero Lockup seated over calm left negative space */}
      <section className="relative z-10 flex-1 flex items-center px-6 py-8 md:px-12 lg:px-16">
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
            Explore five sunny island stations to practice letters, sounds, everyday words, listening, and spelling with Ollie the Owl.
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
