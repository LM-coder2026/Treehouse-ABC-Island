import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { getPetMood, getPetStageInfo } from '../game/pet';
import { PetState, PetTrickId } from '../types/game';
import { playPetSound } from '../utils/audio';

interface PetAvatarProps {
  pet: PetState;
  totalStars: number;
  size?: 'sm' | 'md' | 'lg';
  activeTrick?: PetTrickId | null;
  interactive?: boolean;
  transparentBackdrop?: boolean;
  sfxEnabled?: boolean;
  externalBurstCount?: number;
  onPet?: () => void;
  className?: string;
}

interface HeartBurst {
  id: number;
  offsetX: number;
  delayMs: number;
  size: number;
  tint: string;
}

const BG_THEMES: Record<
  string,
  { skyTop: string; skyBottom: string; hillBack: string; hillFront: string; accent: string }
> = {
  'bg-meadow': {
    skyTop: '#BAE6FD',
    skyBottom: '#F0F9FF',
    hillBack: '#86EFAC',
    hillFront: '#4ADE80',
    accent: '#FEF08A',
  },
  'bg-treehouse': {
    skyTop: '#0F172A',
    skyBottom: '#1E293B',
    hillBack: '#115E59',
    hillFront: '#0F766E',
    accent: '#FDE047',
  },
  'bg-lagoon': {
    skyTop: '#7DD3FC',
    skyBottom: '#E0F2FE',
    hillBack: '#FCD34D',
    hillFront: '#FDE68A',
    accent: '#FEF9C3',
  },
  'bg-waterfall': {
    skyTop: '#A5F3FC',
    skyBottom: '#ECFEFF',
    hillBack: '#34D399',
    hillFront: '#6EE7B7',
    accent: '#FFFFFF',
  },
};

const SPECIES_PALETTES = {
  dragon: {
    highlight: '#A7F3D0',
    mid: '#34D399',
    shadow: '#059669',
    deep: '#065F46',
    bellyTop: '#ECFDF5',
    bellyBottom: '#A7F3D0',
    irisTop: '#065F46',
    irisBottom: '#34D399',
    cheek: '#FB7185',
  },
  owl: {
    highlight: '#FEF08A',
    mid: '#FBBF24',
    shadow: '#D97706',
    deep: '#78350F',
    bellyTop: '#FFFBEB',
    bellyBottom: '#FDE68A',
    irisTop: '#92400E',
    irisBottom: '#F59E0B',
    cheek: '#FB7185',
  },
  puppy: {
    highlight: '#FED7AA',
    mid: '#FB923C',
    shadow: '#EA580C',
    deep: '#7C2D12',
    bellyTop: '#FFF7ED',
    bellyBottom: '#FFEDD5',
    irisTop: '#431407',
    irisBottom: '#B45309',
    cheek: '#FB7185',
  },
} as const;

export const PetAvatar: React.FC<PetAvatarProps> = ({
  pet,
  totalStars,
  size = 'md',
  activeTrick = null,
  interactive = false,
  transparentBackdrop = false,
  sfxEnabled = true,
  externalBurstCount = 0,
  onPet,
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const stageInfo = getPetStageInfo(totalStars);
  const mood = getPetMood(pet.care?.happiness);
  const bg = BG_THEMES[pet.equipped.background ?? 'bg-meadow'] ?? BG_THEMES['bg-meadow'];
  const isNight = pet.equipped.background === 'bg-treehouse';
  const palette = SPECIES_PALETTES[pet.species];

  const [isSquishing, setIsSquishing] = useState(false);
  const [hearts, setHearts] = useState<HeartBurst[]>([]);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const burstSeqRef = useRef(0);
  const prevExternalBurstRef = useRef(externalBurstCount);

  useEffect(() => {
    return () => {
      for (const t of timersRef.current) {
        clearTimeout(t);
      }
      timersRef.current = [];
    };
  }, []);

  const triggerPetReaction = useCallback(() => {
    setIsSquishing(false);
    requestAnimationFrame(() => setIsSquishing(true));
    const squishTimer = setTimeout(() => {
      setIsSquishing(false);
    }, 520);
    timersRef.current.push(squishTimer);

    const baseId = ++burstSeqRef.current * 10;
    const newHearts: HeartBurst[] = [
      { id: baseId + 1, offsetX: -18, delayMs: 0, size: size === 'sm' ? 11 : 15, tint: '#F43F5E' },
      { id: baseId + 2, offsetX: 4, delayMs: 70, size: size === 'sm' ? 12 : 17, tint: '#FB7185' },
      { id: baseId + 3, offsetX: 20, delayMs: 140, size: size === 'sm' ? 10 : 13, tint: '#EC4899' },
    ];
    setHearts((prev) => [...prev.slice(-6), ...newHearts]);

    const cleanTimer = setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1050);
    timersRef.current.push(cleanTimer);
  }, [size]);

  useEffect(() => {
    if (externalBurstCount > prevExternalBurstRef.current) {
      prevExternalBurstRef.current = externalBurstCount;
      triggerPetReaction();
    } else {
      prevExternalBurstRef.current = externalBurstCount;
    }
  }, [externalBurstCount, triggerPetReaction]);

  const handleTap = () => {
    playPetSound(pet.species, stageInfo.stage, sfxEnabled);
    triggerPetReaction();
    onPet?.();
  };

  const rigTrickClass =
    activeTrick === 'hop'
      ? 'pet-rig-hop'
      : activeTrick === 'spin'
        ? 'pet-rig-spin'
        : activeTrick === 'wave'
          ? 'pet-rig-wave'
          : activeTrick === 'twirl'
            ? 'pet-rig-twirl'
            : '';

  const shadowTrickClass =
    activeTrick === 'hop' || activeTrick === 'twirl' ? 'pet-shadow-hop' : '';
  const leftLimbTrickClass =
    activeTrick === 'hop' || activeTrick === 'twirl' ? 'pet-limb-flap-l' : '';
  const rightLimbTrickClass =
    activeTrick === 'wave'
      ? 'pet-limb-wave-r'
      : activeTrick === 'hop' || activeTrick === 'twirl'
        ? 'pet-limb-flap-r'
        : '';

  const dimClass =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl'
      : size === 'lg'
        ? 'w-44 h-44 rounded-3xl'
        : 'w-24 h-24 rounded-2xl';

  const tailAnimClass =
    mood === 'excited' || activeTrick ? 'pet-anim-tail-fast' : 'pet-anim-tail';
  const bodyScale = stageInfo.stage >= 3 ? 1.04 : stageInfo.stage >= 2 ? 1 : 0.92;
  const eyeRadius = size === 'sm' ? 5.6 : 5.4;

  const content = (
    <>
      <svg
        viewBox="0 0 120 120"
        className={`w-full h-full origin-center ${isSquishing ? 'pet-anim-squish' : ''}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bg.skyTop} />
            <stop offset="100%" stopColor={bg.skyBottom} />
          </linearGradient>

          <linearGradient id={`${uid}-hillBack`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bg.hillBack} />
            <stop offset="100%" stopColor={bg.hillFront} />
          </linearGradient>

          <linearGradient id={`${uid}-hillFront`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bg.hillFront} />
            <stop offset="100%" stopColor={isNight ? '#064E3B' : '#22C55E'} stopOpacity="0.45" />
          </linearGradient>

          <radialGradient id={`${uid}-sun`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={bg.accent} stopOpacity="1" />
            <stop offset="70%" stopColor={bg.accent} stopOpacity="0.4" />
            <stop offset="100%" stopColor={bg.accent} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06281E" stopOpacity="0.32" />
            <stop offset="70%" stopColor="#06281E" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#06281E" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${uid}-egg`} cx="36%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#FEF3C7" />
            <stop offset="80%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#D97706" />
          </radialGradient>

          <radialGradient id={`${uid}-body`} cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="48%" stopColor={palette.mid} />
            <stop offset="92%" stopColor={palette.shadow} />
            <stop offset="100%" stopColor={palette.deep} />
          </radialGradient>

          <radialGradient id={`${uid}-head`} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="52%" stopColor={palette.mid} />
            <stop offset="94%" stopColor={palette.shadow} />
            <stop offset="100%" stopColor={palette.deep} />
          </radialGradient>

          <linearGradient id={`${uid}-belly`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.bellyTop} />
            <stop offset="100%" stopColor={palette.bellyBottom} />
          </linearGradient>

          <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="55%" stopColor={palette.mid} />
            <stop offset="100%" stopColor={palette.shadow} />
          </linearGradient>

          <linearGradient id={`${uid}-earDark`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C2410C" />
            <stop offset="100%" stopColor="#7C2D12" />
          </linearGradient>

          <linearGradient id={`${uid}-horn`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>

          <linearGradient id={`${uid}-beak`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="45%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>

          <radialGradient id={`${uid}-iris`} cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor={palette.irisBottom} />
            <stop offset="70%" stopColor={palette.irisTop} />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>

          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        {/* Soft-3D Atmospheric Backdrop (omitted when transparentBackdrop is enabled) */}
        {!transparentBackdrop && (
          <>
            <rect width="120" height="120" fill={`url(#${uid}-sky)`} />
            {isNight ? (
              <>
                <circle cx="96" cy="22" r="14" fill={`url(#${uid}-sun)`} opacity="0.65" />
                <circle cx="96" cy="22" r="7.5" fill="#FEF08A" />
                <circle cx="99" cy="20" r="6" fill="#0F172A" />
                <circle cx="22" cy="22" r="2" fill="#FEF08A" />
                <circle cx="38" cy="34" r="1.4" fill="#FFFFFF" opacity="0.85" />
                <circle cx="72" cy="18" r="1.7" fill="#FEF08A" />
                <circle cx="16" cy="44" r="1.3" fill="#FFFFFF" opacity="0.7" />
              </>
            ) : (
              <>
                <circle cx="96" cy="24" r="22" fill={`url(#${uid}-sun)`} />
                <circle cx="96" cy="24" r="9.5" fill={bg.accent} />
                {/* Soft fluffy cloud */}
                <g opacity="0.75" fill="#FFFFFF">
                  <circle cx="24" cy="24" r="7" />
                  <circle cx="32" cy="22" r="8.5" />
                  <circle cx="40" cy="25" r="6.5" />
                  <rect x="23" y="24" width="18" height="7" rx="3.5" />
                </g>
              </>
            )}

            {/* Layered Soft Hills */}
            <path d="M0 84 Q38 72 82 84 Q104 90 120 82 L120 120 L0 120 Z" fill={`url(#${uid}-hillBack)`} />
            <path d="M0 94 Q60 79 120 94 L120 120 L0 120 Z" fill={`url(#${uid}-hillFront)`} />

            {pet.equipped.background === 'bg-waterfall' && (
              <g opacity="0.82">
                <rect x="10" y="16" width="16" height="76" rx="5" fill="#38BDF8" />
                <line x1="15" y1="22" x2="15" y2="82" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="7 4" />
                <line x1="21" y1="28" x2="21" y2="86" stroke="#E0F2FE" strokeWidth="2" strokeDasharray="5 5" />
                <ellipse cx="18" cy="92" rx="15" ry="4.5" fill="#E0F2FE" />
              </g>
            )}
          </>
        )}

        {/* Stage 0: Soft-3D Mystery Egg (nest stays stationary; egg performs tricks!) */}
        {stageInfo.stage === 0 && (
          <g>
            <ellipse
              cx="60"
              cy="97"
              rx="28"
              ry="7.5"
              fill={`url(#${uid}-ao)`}
              className={shadowTrickClass}
            />
            {/* Cozy Golden Nest Base (stationary) */}
            <ellipse cx="60" cy="94" rx="26" ry="7" fill="#D97706" />
            <ellipse cx="60" cy="92" rx="24" ry="5.5" fill="#F59E0B" />
            <g className={rigTrickClass || 'pet-anim-egg'}>
              <path
                d="M60 26 C40 26 30 53 30 73 C30 89 43 96 60 96 C77 96 90 89 90 73 C90 53 80 26 60 26 Z"
                fill={`url(#${uid}-egg)`}
                stroke="#B45309"
                strokeWidth="2.4"
              />
              {/* Specular 3D Highlight */}
              <ellipse
                cx="47"
                cy="47"
                rx="7.5"
                ry="13"
                transform="rotate(22 47 47)"
                fill="#FFFFFF"
                opacity="0.55"
              />
              {/* Dappled Spots */}
              <circle cx="48" cy="59" r="5.5" fill="#34D399" opacity="0.85" />
              <circle cx="46.8" cy="57.5" r="1.8" fill="#A7F3D0" />
              <circle cx="72" cy="67" r="6.5" fill="#38BDF8" opacity="0.85" />
              <circle cx="70.5" cy="65" r="2" fill="#BAE6FD" />
              <circle cx="55" cy="79" r="4.8" fill="#F472B6" opacity="0.85" />
              {/* Crack appears at 1 star */}
              {totalStars >= 1 && (
                <path
                  d="M42 60 L53 66 L60 57 L68 66 L78 60"
                  fill="none"
                  stroke="#78350F"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {mood === 'excited' && (
                <path
                  d="M84 36 L85.5 40 L89.5 41.5 L85.5 43 L84 47 L82.5 43 L78.5 41.5 L82.5 40 Z"
                  fill="#FACC15"
                />
              )}
            </g>
          </g>
        )}

        {/* Stage 1-3: Soft-3D Living Creature (background stays still; creature & shadow animate!) */}
        {stageInfo.stage >= 1 && (
          <g transform={`translate(60 76) scale(${bodyScale}) translate(-60 -76)`}>
            {/* Reactive Ground Shadow (shrinks & fades when creature leaps!) */}
            <ellipse
              cx="60"
              cy="100"
              rx="29"
              ry="7.5"
              fill={`url(#${uid}-ao)`}
              className={shadowTrickClass}
            />

            {/* Orbiting Star Sparkles during Star Twirl */}
            {activeTrick === 'twirl' && (
              <g className="pet-twirl-sparkles" fill="#FACC15">
                <path d="M23 30 L25 35 L30 37 L25 39 L23 44 L21 39 L16 37 L21 35 Z" />
                <path d="M97 30 L99 35 L104 37 L99 39 L97 44 L95 39 L90 37 L95 35 Z" />
                <path d="M60 10 L61.5 14 L65.5 15.5 L61.5 17 L60 21 L58.5 17 L54.5 15.5 L58.5 14 Z" />
                <circle cx="28" cy="84" r="2.6" fill="#FDE047" />
                <circle cx="92" cy="84" r="2.6" fill="#FDE047" />
              </g>
            )}

            {/* Articulated Creature Rig (only the creature moves during tricks!) */}
            <g className={rigTrickClass}>

            {/* Articulated Tail / Back Plumage */}
            {pet.species === 'dragon' && (
              <g className={tailAnimClass}>
                <path
                  d="M78 82 Q98 81 102 65 Q103 60 98 59 Q94 60 93 66 Q90 74 78 75 Z"
                  fill={`url(#${uid}-body)`}
                  stroke={palette.deep}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Cute golden spade tip */}
                <path
                  d="M99 57 L106 53 L103 63 Z"
                  fill={`url(#${uid}-horn)`}
                  stroke={palette.deep}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </g>
            )}
            {pet.species === 'puppy' && (
              <g className={tailAnimClass}>
                <path
                  d="M78 82 Q96 76 98 61 Q99 56 94 56 Q89 58 89 64 Q87 72 77 75 Z"
                  fill={`url(#${uid}-body)`}
                  stroke={palette.deep}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="95" cy="59" r="4" fill="#FFF7ED" />
              </g>
            )}
            {pet.species === 'owl' && (
              <g className={tailAnimClass}>
                <path
                  d="M76 83 Q92 86 96 76 Q87 74 77 76 Z"
                  fill={palette.shadow}
                  stroke={palette.deep}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* Breathing Torso Group (Wings, Body, Belly, Paws, Scarf) */}
            <g className="pet-anim-breathe">
              {/* Articulated Wings */}
              {pet.species === 'dragon' && (
                <>
                  {stageInfo.stage >= 2 ? (
                    <>
                      <g className={leftLimbTrickClass || 'pet-anim-wing-l'}>
                        <path
                          d="M39 67 Q14 48 21 75 Q29 80 39 76 Z"
                          fill={`url(#${uid}-wing)`}
                          stroke={palette.deep}
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <path d="M23 70 Q30 69 37 72" fill="none" stroke="#ECFDF5" strokeWidth="1.4" opacity="0.6" />
                      </g>
                      <g className={rightLimbTrickClass || 'pet-anim-wing-r'}>
                        <path
                          d="M81 67 Q106 48 99 75 Q91 80 81 76 Z"
                          fill={`url(#${uid}-wing)`}
                          stroke={palette.deep}
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <path d="M97 70 Q90 69 83 72" fill="none" stroke="#ECFDF5" strokeWidth="1.4" opacity="0.6" />
                      </g>
                    </>
                  ) : (
                    <>
                      <ellipse cx="36" cy="70" rx="6" ry="4" transform="rotate(-24 36 70)" fill={`url(#${uid}-wing)`} stroke={palette.deep} strokeWidth="1.8" className={leftLimbTrickClass || 'pet-anim-wing-l'} />
                      <ellipse cx="84" cy="70" rx="6" ry="4" transform="rotate(24 84 70)" fill={`url(#${uid}-wing)`} stroke={palette.deep} strokeWidth="1.8" className={rightLimbTrickClass || 'pet-anim-wing-r'} />
                    </>
                  )}
                </>
              )}

              {pet.species === 'owl' && (
                <>
                  <g className={leftLimbTrickClass || 'pet-anim-wing-l'}>
                    <path
                      d="M38 66 Q20 71 25 88 Q33 90 41 82 Z"
                      fill={`url(#${uid}-wing)`}
                      stroke={palette.deep}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path d="M27 77 Q32 79 37 77" fill="none" stroke="#FFFBEB" strokeWidth="1.4" opacity="0.65" />
                  </g>
                  <g className={rightLimbTrickClass || 'pet-anim-wing-r'}>
                    <path
                      d="M82 66 Q100 71 95 88 Q87 90 79 82 Z"
                      fill={`url(#${uid}-wing)`}
                      stroke={palette.deep}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path d="M93 77 Q88 79 83 77" fill="none" stroke="#FFFBEB" strokeWidth="1.4" opacity="0.65" />
                  </g>
                </>
              )}

              {/* Soft-3D Torso */}
              <ellipse
                cx="60"
                cy="78"
                rx={stageInfo.stage >= 2 ? 24 : 21}
                ry={stageInfo.stage >= 2 ? 21 : 19}
                fill={`url(#${uid}-body)`}
                stroke={palette.deep}
                strokeWidth="2.3"
              />

              {/* Soft Belly Patch */}
              <ellipse
                cx="60"
                cy="81"
                rx={stageInfo.stage >= 2 ? 14.5 : 12.5}
                ry={stageInfo.stage >= 2 ? 13.5 : 12}
                fill={`url(#${uid}-belly)`}
              />

              {/* Species Belly Texture */}
              {pet.species === 'dragon' && (
                <g fill="none" stroke="#34D399" strokeWidth="1.4" opacity="0.55" strokeLinecap="round">
                  <path d="M51 77 Q60 80 69 77" />
                  <path d="M50 84 Q60 87 70 84" />
                  <path d="M52 90 Q60 93 68 90" />
                </g>
              )}
              {pet.species === 'owl' && (
                <g fill="none" stroke="#D97706" strokeWidth="1.5" opacity="0.45" strokeLinecap="round">
                  <path d="M51 77 Q55 80 59 77" />
                  <path d="M61 77 Q65 80 69 77" />
                  <path d="M54 84 Q60 87 66 84" />
                </g>
              )}

              {/* Cute 3D Feet / Paws */}
              {pet.species === 'owl' ? (
                <g fill={`url(#${uid}-beak)`} stroke={palette.deep} strokeWidth="1.6">
                  <ellipse cx="49" cy="97" rx="6.5" ry="3.5" />
                  <ellipse cx="71" cy="97" rx="6.5" ry="3.5" />
                </g>
              ) : (
                <g>
                  <ellipse cx="47" cy="96" rx="7.5" ry="4.5" fill={`url(#${uid}-body)`} stroke={palette.deep} strokeWidth="2" />
                  <ellipse cx="73" cy="96" rx="7.5" ry="4.5" fill={`url(#${uid}-body)`} stroke={palette.deep} strokeWidth="2" />
                  <ellipse cx="46" cy="95" rx="3.2" ry="1.6" fill={palette.bellyTop} opacity="0.7" />
                  <ellipse cx="72" cy="95" rx="3.2" ry="1.6" fill={palette.bellyTop} opacity="0.7" />
                </g>
              )}

              {/* Articulated Front Paws for Dragon & Puppy (wave & flap on tricks!) */}
              {pet.species === 'puppy' && (
                <g>
                  <ellipse cx="42" cy="79" rx="5.5" ry="4" transform="rotate(-18 42 79)" fill={`url(#${uid}-body)`} stroke={palette.deep} strokeWidth="1.8" className={leftLimbTrickClass} />
                  <ellipse cx="78" cy="79" rx="5.5" ry="4" transform="rotate(18 78 79)" fill={`url(#${uid}-body)`} stroke={palette.deep} strokeWidth="1.8" className={rightLimbTrickClass} />
                </g>
              )}
              {pet.species === 'dragon' && (
                <g>
                  <ellipse cx="43" cy="79" rx="5" ry="3.6" transform="rotate(-16 43 79)" fill={`url(#${uid}-body)`} stroke={palette.deep} strokeWidth="1.7" className={leftLimbTrickClass} />
                  <ellipse cx="77" cy="79" rx="5" ry="3.6" transform="rotate(16 77 79)" fill={`url(#${uid}-body)`} stroke={palette.deep} strokeWidth="1.7" className={rightLimbTrickClass} />
                </g>
              )}

              {/* Equipped Scarf (attached to breathing torso) */}
              {pet.equipped.scarf === 'scarf-teal' && (
                <g>
                  <path
                    d="M42 66 Q60 73 78 66 L76 74 Q60 80 44 74 Z"
                    fill="#0D9488"
                    stroke="#0F766E"
                    strokeWidth="2"
                  />
                  <rect x="64" y="70" width="9" height="15" rx="3.5" fill="#14B8A6" stroke="#0F766E" strokeWidth="2" />
                </g>
              )}
              {pet.equipped.scarf === 'scarf-rainbow' && (
                <g>
                  <path
                    d="M42 66 Q60 73 78 66 L76 74 Q60 80 44 74 Z"
                    fill="#F43F5E"
                    stroke="#9F1239"
                    strokeWidth="2"
                  />
                  <rect x="64" y="70" width="9" height="15" rx="3.5" fill="#FACC15" stroke="#9F1239" strokeWidth="2" />
                </g>
              )}
              {pet.equipped.scarf === 'scarf-gold' && (
                <g>
                  <path
                    d="M42 66 Q60 73 78 66 L76 74 Q60 80 44 74 Z"
                    fill={`url(#${uid}-gold)`}
                    stroke="#B45309"
                    strokeWidth="2"
                  />
                  <rect x="64" y="70" width="9" height="15" rx="3.5" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
                  <circle cx="68.5" cy="78" r="2.2" fill="#FEF9C3" />
                </g>
              )}
            </g>

            {/* Articulated Head Group (Ears/Horns, Cranium, Glossy Eyes, Expression, Glasses, Hats) */}
            <g className={activeTrick === 'wave' ? 'pet-head-wave' : 'pet-anim-head'}>
              {/* Ears / Horns */}
              {pet.species === 'dragon' && (
                <>
                  <g className="pet-anim-ear-l">
                    <path
                      d="M43 37 Q37 25 41 21 Q47 26 50 33 Z"
                      fill={`url(#${uid}-horn)`}
                      stroke={palette.deep}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M38 45 Q29 40 32 49 Q36 51 40 49 Z"
                      fill={`url(#${uid}-wing)`}
                      stroke={palette.deep}
                      strokeWidth="1.8"
                    />
                  </g>
                  <g className="pet-anim-ear-r">
                    <path
                      d="M77 37 Q83 25 79 21 Q73 26 70 33 Z"
                      fill={`url(#${uid}-horn)`}
                      stroke={palette.deep}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M82 45 Q91 40 88 49 Q84 51 80 49 Z"
                      fill={`url(#${uid}-wing)`}
                      stroke={palette.deep}
                      strokeWidth="1.8"
                    />
                  </g>
                </>
              )}

              {pet.species === 'owl' && (
                <>
                  <path
                    d="M40 42 Q33 27 40 25 Q46 31 49 36 Z"
                    fill={`url(#${uid}-head)`}
                    stroke={palette.deep}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    className="pet-anim-ear-l"
                  />
                  <path
                    d="M80 42 Q87 27 80 25 Q74 31 71 36 Z"
                    fill={`url(#${uid}-head)`}
                    stroke={palette.deep}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    className="pet-anim-ear-r"
                  />
                </>
              )}

              {pet.species === 'puppy' && (
                <>
                  <g className="pet-anim-ear-l">
                    <ellipse
                      cx="36"
                      cy="49"
                      rx="8.5"
                      ry="14.5"
                      transform="rotate(20 36 49)"
                      fill={`url(#${uid}-earDark)`}
                      stroke={palette.deep}
                      strokeWidth="2.1"
                    />
                    <ellipse
                      cx="37"
                      cy="51"
                      rx="4.2"
                      ry="8.5"
                      transform="rotate(20 37 51)"
                      fill="#FDBA74"
                      opacity="0.55"
                    />
                  </g>
                  <g className="pet-anim-ear-r">
                    <ellipse
                      cx="84"
                      cy="49"
                      rx="8.5"
                      ry="14.5"
                      transform="rotate(-20 84 49)"
                      fill={`url(#${uid}-earDark)`}
                      stroke={palette.deep}
                      strokeWidth="2.1"
                    />
                    <ellipse
                      cx="83"
                      cy="51"
                      rx="4.2"
                      ry="8.5"
                      transform="rotate(-20 83 51)"
                      fill="#FDBA74"
                      opacity="0.55"
                    />
                  </g>
                </>
              )}

              {/* Soft-3D Cranium */}
              <circle
                cx="60"
                cy="49"
                r={stageInfo.stage >= 2 ? 22 : 20.5}
                fill={`url(#${uid}-head)`}
                stroke={palette.deep}
                strokeWidth="2.3"
              />

              {/* Subtle Top Cranium Gloss */}
              <ellipse
                cx="53"
                cy="34"
                rx="8.5"
                ry="3.6"
                transform="rotate(-12 53 34)"
                fill="#FFFFFF"
                opacity="0.32"
              />

              {/* Owl Cream Facial Disc */}
              {pet.species === 'owl' && (
                <path
                  d="M60 63 C46 63 40 55 41 47 C42 40 49 38 56 42 Q60 45 64 42 C71 38 78 40 79 47 C80 55 74 63 60 63 Z"
                  fill={`url(#${uid}-belly)`}
                  opacity="0.92"
                />
              )}

              {/* Puppy Soft Cream Muzzle */}
              {pet.species === 'puppy' && (
                <ellipse
                  cx="60"
                  cy="57"
                  rx="11.5"
                  ry="8"
                  fill="#FFF7ED"
                  opacity="0.92"
                />
              )}

              {/* Multi-layered Glossy Eyes */}
              {mood === 'sleepy' ? (
                <g>
                  {/* Cozy drowsy half-lids */}
                  <circle cx="50" cy="48" r={eyeRadius} fill="#FFFFFF" />
                  <circle cx="70" cy="48" r={eyeRadius} fill="#FFFFFF" />
                  <circle cx="50" cy="49.2" r={eyeRadius * 0.72} fill={`url(#${uid}-iris)`} />
                  <circle cx="70" cy="49.2" r={eyeRadius * 0.72} fill={`url(#${uid}-iris)`} />
                  <circle cx="50" cy="49.3" r={eyeRadius * 0.42} fill="#0F172A" />
                  <circle cx="70" cy="49.3" r={eyeRadius * 0.42} fill="#0F172A" />
                  <circle cx="51.2" cy="48.5" r="1.1" fill="#FFFFFF" />
                  <circle cx="71.2" cy="48.5" r="1.1" fill="#FFFFFF" />
                  {/* Drooping upper eyelids */}
                  <path
                    d="M44 47.5 Q50 43.5 56 47.5 L56 42 L44 42 Z"
                    fill={pet.species === 'owl' ? '#FFFBEB' : palette.mid}
                  />
                  <path
                    d="M64 47.5 Q70 43.5 76 47.5 L76 42 L64 42 Z"
                    fill={pet.species === 'owl' ? '#FFFBEB' : palette.mid}
                  />
                  <path d="M44.5 47.2 Q50 49.5 55.5 47.2" fill="none" stroke={palette.deep} strokeWidth="2" strokeLinecap="round" />
                  <path d="M64.5 47.2 Q70 49.5 75.5 47.2" fill="none" stroke={palette.deep} strokeWidth="2" strokeLinecap="round" />
                </g>
              ) : (
                <g className="pet-anim-blink">
                  {/* Left Eye */}
                  <circle cx="50" cy="47.5" r={eyeRadius} fill="#FFFFFF" />
                  <circle cx="50.3" cy="47.8" r={eyeRadius * 0.76} fill={`url(#${uid}-iris)`} />
                  <circle cx="50.3" cy="47.8" r={eyeRadius * 0.45} fill="#0F172A" />
                  <circle cx="51.9" cy="45.8" r="1.85" fill="#FFFFFF" />
                  <circle cx="48.5" cy="49.5" r="0.85" fill="#FFFFFF" opacity="0.9" />

                  {/* Right Eye */}
                  <circle cx="70" cy="47.5" r={eyeRadius} fill="#FFFFFF" />
                  <circle cx="69.7" cy="47.8" r={eyeRadius * 0.76} fill={`url(#${uid}-iris)`} />
                  <circle cx="69.7" cy="47.8" r={eyeRadius * 0.45} fill="#0F172A" />
                  <circle cx="71.4" cy="45.8" r="1.85" fill="#FFFFFF" />
                  <circle cx="68.2" cy="49.5" r="0.85" fill="#FFFFFF" opacity="0.9" />

                  {mood === 'excited' && (
                    <>
                      <path d="M48 44 L48.7 45.2 L50 45.9 L48.7 46.6 L48 47.8 L47.3 46.6 L46 45.9 L47.3 45.2 Z" fill="#FFFFFF" />
                      <path d="M68 44 L68.7 45.2 L70 45.9 L68.7 46.6 L68 47.8 L67.3 46.6 L66 45.9 L67.3 45.2 Z" fill="#FFFFFF" />
                    </>
                  )}
                </g>
              )}

              {/* Soft Blushed Cheeks */}
              <ellipse
                cx="42.5"
                cy="54.5"
                rx="3.8"
                ry="2.4"
                fill={palette.cheek}
                opacity={mood === 'excited' ? 0.8 : 0.55}
              />
              <ellipse
                cx="77.5"
                cy="54.5"
                rx="3.8"
                ry="2.4"
                fill={palette.cheek}
                opacity={mood === 'excited' ? 0.8 : 0.55}
              />

              {/* Species Nose / Nostrils & Mood Mouth */}
              {pet.species === 'owl' ? (
                <g>
                  <path
                    d="M55.5 51.5 Q60 50.5 64.5 51.5 L60 59.5 Z"
                    fill={`url(#${uid}-beak)`}
                    stroke="#7C2D12"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  {mood === 'excited' && (
                    <path d="M57.5 54.5 Q60 57.5 62.5 54.5 Z" fill="#9F1239" />
                  )}
                </g>
              ) : pet.species === 'puppy' ? (
                <g>
                  {/* Glossy 3D Wet Nose */}
                  <ellipse cx="60" cy="53.5" rx="3.8" ry="2.6" fill="#1E293B" />
                  <ellipse cx="59" cy="52.6" rx="1.2" ry="0.65" fill="#FFFFFF" opacity="0.8" />
                  {mood === 'excited' ? (
                    <g>
                      <path
                        d="M54 58 Q60 63.5 66 58"
                        fill="#9F1239"
                        stroke={palette.deep}
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                      <ellipse cx="60" cy="61.5" rx="2.4" ry="2.2" fill="#FB7185" />
                    </g>
                  ) : mood === 'sleepy' ? (
                    <path
                      d="M57 59 Q60 60.5 63 59"
                      fill="none"
                      stroke={palette.deep}
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M54.5 57.5 Q57.5 60.5 60 57.5 Q62.5 60.5 65.5 57.5"
                      fill="none"
                      stroke={palette.deep}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </g>
              ) : (
                <g>
                  {/* Cute Dragon Nostrils */}
                  <circle cx="56.5" cy="53" r="1" fill={palette.deep} opacity="0.7" />
                  <circle cx="63.5" cy="53" r="1" fill={palette.deep} opacity="0.7" />
                  {mood === 'excited' ? (
                    <g>
                      <path
                        d="M53.5 56.5 Q60 63 66.5 56.5 Z"
                        fill="#9F1239"
                        stroke={palette.deep}
                        strokeWidth="1.9"
                        strokeLinejoin="round"
                      />
                      <ellipse cx="60" cy="59.8" rx="2.5" ry="1.3" fill="#FB7185" />
                    </g>
                  ) : mood === 'sleepy' ? (
                    <path
                      d="M56.5 58 Q60 59.5 63.5 58"
                      fill="none"
                      stroke={palette.deep}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M53.5 56.5 Q60 62 66.5 56.5"
                      fill="none"
                      stroke={palette.deep}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              )}

              {/* Equipped Glasses (move with head!) */}
              {pet.equipped.glasses === 'glasses-round' && (
                <g>
                  <circle cx="50" cy="47.5" r="7.5" fill="#FFFFFF" fillOpacity="0.18" stroke="#1E293B" strokeWidth="2.2" />
                  <circle cx="70" cy="47.5" r="7.5" fill="#FFFFFF" fillOpacity="0.18" stroke="#1E293B" strokeWidth="2.2" />
                  <line x1="57.5" y1="47.5" x2="62.5" y2="47.5" stroke="#1E293B" strokeWidth="2.2" />
                </g>
              )}
              {pet.equipped.glasses === 'glasses-star' && (
                <g>
                  <rect x="41.5" y="41.5" width="16.5" height="11.5" rx="4" fill="#38BDF8" fillOpacity="0.45" stroke="#0369A1" strokeWidth="2.2" />
                  <rect x="62" y="41.5" width="16.5" height="11.5" rx="4" fill="#38BDF8" fillOpacity="0.45" stroke="#0369A1" strokeWidth="2.2" />
                  <line x1="58" y1="47" x2="62" y2="47" stroke="#0369A1" strokeWidth="2.2" />
                  <line x1="44" y1="44" x2="48" y2="49" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.65" />
                  <line x1="64.5" y1="44" x2="68.5" y2="49" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.65" />
                </g>
              )}
              {pet.equipped.glasses === 'glasses-heart' && (
                <g>
                  <path
                    d="M50 54 C44 50 42 45 45 42.5 C47 41 49 43 50 45 C51 43 53 41 55 42.5 C58 45 56 50 50 54 Z"
                    fill="#F472B6"
                    fillOpacity="0.55"
                    stroke="#9D174D"
                    strokeWidth="1.9"
                  />
                  <path
                    d="M70 54 C64 50 62 45 65 42.5 C67 41 69 43 70 45 C71 43 73 41 75 42.5 C78 45 76 50 70 54 Z"
                    fill="#F472B6"
                    fillOpacity="0.55"
                    stroke="#9D174D"
                    strokeWidth="1.9"
                  />
                  <line x1="56.5" y1="46" x2="63.5" y2="46" stroke="#9D174D" strokeWidth="2" />
                </g>
              )}

              {/* Equipped Hat (moves with head!) */}
              {pet.equipped.hat === 'hat-party' && (
                <g>
                  <polygon points="48,30 72,30 60,8" fill="#EC4899" stroke="#831843" strokeWidth="2.2" strokeLinejoin="round" />
                  <line x1="53" y1="22" x2="67" y2="22" stroke="#FDE047" strokeWidth="2" />
                  <circle cx="60" cy="7.5" r="4" fill={`url(#${uid}-gold)`} stroke="#B45309" strokeWidth="1.2" />
                </g>
              )}
              {pet.equipped.hat === 'hat-explorer' && (
                <g>
                  <ellipse cx="60" cy="29" rx="22" ry="5" fill="#B45309" stroke="#78350F" strokeWidth="2.2" />
                  <path d="M44 29 C44 16 76 16 76 29 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
                  <path d="M44.5 26 Q60 28 75.5 26" fill="none" stroke="#0D9488" strokeWidth="2.5" />
                </g>
              )}
              {pet.equipped.hat === 'hat-crown' && (
                <g>
                  <polygon
                    points="44,29 46,15 54,22 60,12 66,22 74,15 76,29"
                    fill={`url(#${uid}-gold)`}
                    stroke="#B45309"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="60" cy="23.5" r="2.2" fill="#EC4899" />
                  <circle cx="51" cy="24.5" r="1.6" fill="#38BDF8" />
                  <circle cx="69" cy="24.5" r="1.6" fill="#38BDF8" />
                </g>
              )}
              {pet.equipped.hat === 'hat-flower' && (
                <g>
                  <ellipse cx="60" cy="28" rx="22" ry="5" fill="#0D9488" stroke="#0F766E" strokeWidth="2.1" />
                  <path d="M45 28 C45 17 75 17 75 28 Z" fill="#2DD4BF" stroke="#0F766E" strokeWidth="2.1" />
                  <circle cx="72" cy="17" r="3.5" fill="#F472B6" />
                  <circle cx="77" cy="21" r="3.5" fill="#F472B6" />
                  <circle cx="67" cy="21" r="3.5" fill="#F472B6" />
                  <circle cx="72" cy="20" r="2.8" fill="#FACC15" />
                </g>
              )}
            </g>

            {/* Sleepy subtle 'z' cue */}
            {mood === 'sleepy' && (
              <text
                x="84"
                y="34"
                fill="#0F766E"
                fontFamily="Fredoka, sans-serif"
                fontWeight="700"
                fontSize="11"
                opacity="0.75"
              >
                z
              </text>
            )}

            {/* Stage 3 Guardian Aura Sparkles */}
            {stageInfo.stage >= 3 && (
              <g fill="#FACC15">
                <path d="M21 32 L23 37 L28 39 L23 41 L21 46 L19 41 L14 39 L19 37 Z" />
                <path d="M97 38 L98.5 41.5 L102 43 L98.5 44.5 L97 48 L95.5 44.5 L92 43 L95.5 41.5 Z" opacity="0.85" />
              </g>
            )}
            </g>
          </g>
        )}
      </svg>

      {/* Floating Heart Burst Overlay */}
      {hearts.length > 0 && (
        <div
          className="pointer-events-none absolute inset-0 overflow-visible flex items-center justify-center"
          aria-hidden="true"
        >
          {hearts.map((h) => (
            <svg
              key={h.id}
              viewBox="0 0 24 24"
              width={h.size}
              height={h.size}
              className="absolute pet-heart-float drop-shadow-xs"
              style={{
                left: `calc(50% + ${h.offsetX}px)`,
                top: '22%',
                animationDelay: `${h.delayMs}ms`,
              }}
            >
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill={h.tint}
              />
            </svg>
          ))}
        </div>
      )}
    </>
  );

  const wrapperClasses = transparentBackdrop
    ? `relative overflow-visible shrink-0 select-none ${dimClass} ${className}`
    : `relative overflow-hidden border border-[#16302B]/15 shadow-xs shrink-0 select-none ${dimClass} ${className}`;

  const wrapperStyle = transparentBackdrop
    ? undefined
    : { backgroundColor: bg.skyTop };

  if (interactive) {
    return (
      <button
        type="button"
        onClick={handleTap}
        data-active-trick={activeTrick ?? ''}
        data-mood={mood}
        data-stage={stageInfo.stage}
        aria-label="Pet your companion"
        className={`${wrapperClasses} p-0 cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]`}
        style={wrapperStyle}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      data-active-trick={activeTrick ?? ''}
      data-mood={mood}
      data-stage={stageInfo.stage}
      className={wrapperClasses}
      style={wrapperStyle}
    >
      {content}
    </div>
  );
};
