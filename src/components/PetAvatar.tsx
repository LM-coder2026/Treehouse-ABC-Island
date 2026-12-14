import React from 'react';
import { getPetStageInfo } from '../game/pet';
import { PetState, PetTrickId } from '../types/game';

interface PetAvatarProps {
  pet: PetState;
  totalStars: number;
  size?: 'sm' | 'md' | 'lg';
  activeTrick?: PetTrickId | null;
  className?: string;
}

const BG_THEMES: Record<string, { sky: string; hill: string; accent: string }> = {
  'bg-meadow': { sky: '#E0F2FE', hill: '#BBF7D0', accent: '#FEF08A' },
  'bg-treehouse': { sky: '#1E293B', hill: '#0F766E', accent: '#FDE047' },
  'bg-lagoon': { sky: '#BAE6FD', hill: '#FDE68A', accent: '#38BDF8' },
  'bg-waterfall': { sky: '#CFFAFE', hill: '#6EE7B7', accent: '#A7F3D0' },
};

export const PetAvatar: React.FC<PetAvatarProps> = ({
  pet,
  totalStars,
  size = 'md',
  activeTrick = null,
  className = '',
}) => {
  const stageInfo = getPetStageInfo(totalStars);
  const bg = BG_THEMES[pet.equipped.background ?? 'bg-meadow'] ?? BG_THEMES['bg-meadow'];
  const isNight = pet.equipped.background === 'bg-treehouse';

  const trickClass =
    activeTrick === 'hop'
      ? 'pet-trick-hop'
      : activeTrick === 'spin'
        ? 'pet-trick-spin'
        : activeTrick === 'wave'
          ? 'pet-trick-wave'
          : activeTrick === 'twirl'
            ? 'pet-trick-twirl'
            : '';

  const dimClass =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl'
      : size === 'lg'
        ? 'w-44 h-44 rounded-3xl'
        : 'w-24 h-24 rounded-2xl';

  const bodyColors =
    pet.species === 'dragon'
      ? { main: '#34D399', belly: '#A7F3D0', stroke: '#065F46', cheek: '#FDA4AF' }
      : pet.species === 'owl'
        ? { main: '#FBBF24', belly: '#FEF3C7', stroke: '#78350F', cheek: '#FDA4AF' }
        : { main: '#FB923C', belly: '#FFEDD5', stroke: '#7C2D12', cheek: '#FDA4AF' };

  return (
    <div
      data-active-trick={activeTrick ?? ''}
      className={`relative overflow-hidden border border-[#16302B]/15 shadow-xs shrink-0 select-none ${dimClass} ${className}`}
      style={{ backgroundColor: bg.sky }}
    >
      <svg
        viewBox="0 0 120 120"
        className={`w-full h-full origin-center ${trickClass}`}
        aria-hidden="true"
      >
        {/* Cozy Background Layer */}
        <rect width="120" height="120" fill={bg.sky} />
        {isNight ? (
          <>
            <circle cx="24" cy="24" r="2.2" fill={bg.accent} />
            <circle cx="94" cy="20" r="2.8" fill={bg.accent} />
            <circle cx="80" cy="36" r="1.8" fill={bg.accent} />
            <circle cx="38" cy="38" r="1.5" fill={bg.accent} />
          </>
        ) : (
          <circle cx="95" cy="24" r="12" fill={bg.accent} opacity="0.85" />
        )}
        <path d="M0 90 Q60 72 120 90 L120 120 L0 120 Z" fill={bg.hill} />
        {pet.equipped.background === 'bg-waterfall' && (
          <g opacity="0.75">
            <rect x="10" y="18" width="16" height="72" rx="4" fill="#38BDF8" />
            <line x1="15" y1="24" x2="15" y2="80" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 4" />
            <line x1="21" y1="30" x2="21" y2="84" stroke="#E0F2FE" strokeWidth="2" strokeDasharray="5 5" />
            <ellipse cx="18" cy="90" rx="14" ry="4" fill="#E0F2FE" />
          </g>
        )}

        {/* Stage 0: Mystery Egg */}
        {stageInfo.stage === 0 && (
          <g>
            <ellipse cx="60" cy="96" rx="24" ry="6" fill="#000000" opacity="0.12" />
            <path
              d="M60 28 C42 28 32 54 32 72 C32 88 44 96 60 96 C76 96 88 88 88 72 C88 54 78 28 60 28 Z"
              fill="#FEF3C7"
              stroke="#B45309"
              strokeWidth="3.5"
            />
            <circle cx="48" cy="56" r="6" fill="#34D399" opacity="0.85" />
            <circle cx="72" cy="66" r="7" fill="#38BDF8" opacity="0.85" />
            <circle cx="54" cy="78" r="5" fill="#F472B6" opacity="0.85" />
            {/* Crack appears when 1 star earned! */}
            {totalStars >= 1 && (
              <path
                d="M44 58 L54 64 L60 56 L68 65 L77 59"
                fill="none"
                stroke="#78350F"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        )}

        {/* Stage 1-3: Hatched Creature */}
        {stageInfo.stage >= 1 && (
          <g>
            <ellipse cx="60" cy="99" rx="26" ry="6" fill="#000000" opacity="0.12" />

            {/* Stage 2+ wings / tail flourish */}
            {stageInfo.stage >= 2 && pet.species === 'dragon' && (
              <>
                <path
                  d="M34 62 Q16 46 24 72 Q30 76 38 72 Z"
                  fill="#6EE7B7"
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
                <path
                  d="M86 62 Q104 46 96 72 Q90 76 82 72 Z"
                  fill="#6EE7B7"
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
              </>
            )}

            {/* Body */}
            <ellipse
              cx="60"
              cy="75"
              rx={stageInfo.stage >= 2 ? 26 : 22}
              ry={stageInfo.stage >= 2 ? 23 : 20}
              fill={bodyColors.main}
              stroke={bodyColors.stroke}
              strokeWidth="3"
            />
            <ellipse
              cx="60"
              cy="79"
              rx={stageInfo.stage >= 2 ? 15 : 12}
              ry={stageInfo.stage >= 2 ? 14 : 12}
              fill={bodyColors.belly}
            />

            {/* Ears / Horns by Species */}
            {pet.species === 'dragon' && (
              <>
                <polygon
                  points="44,37 38,24 50,33"
                  fill="#FDE047"
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
                <polygon
                  points="76,37 82,24 70,33"
                  fill="#FDE047"
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
              </>
            )}
            {pet.species === 'owl' && (
              <>
                <polygon
                  points="40,42 35,28 49,36"
                  fill={bodyColors.main}
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
                <polygon
                  points="80,42 85,28 71,36"
                  fill={bodyColors.main}
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
              </>
            )}
            {pet.species === 'puppy' && (
              <>
                <ellipse
                  cx="36"
                  cy="50"
                  rx="8"
                  ry="14"
                  transform="rotate(18 36 50)"
                  fill="#C2410C"
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
                <ellipse
                  cx="84"
                  cy="50"
                  rx="8"
                  ry="14"
                  transform="rotate(-18 84 50)"
                  fill="#C2410C"
                  stroke={bodyColors.stroke}
                  strokeWidth="2.5"
                />
              </>
            )}

            {/* Head */}
            <circle
              cx="60"
              cy="50"
              r={stageInfo.stage >= 2 ? 22 : 20}
              fill={bodyColors.main}
              stroke={bodyColors.stroke}
              strokeWidth="3"
            />

            {/* Eyes & Smile */}
            <circle cx="51" cy="48" r="3.8" fill="#16302B" />
            <circle cx="69" cy="48" r="3.8" fill="#16302B" />
            <circle cx="52.2" cy="46.8" r="1.3" fill="#FFFFFF" />
            <circle cx="70.2" cy="46.8" r="1.3" fill="#FFFFFF" />
            <circle cx="44" cy="55" r="3.5" fill={bodyColors.cheek} opacity="0.7" />
            <circle cx="76" cy="55" r="3.5" fill={bodyColors.cheek} opacity="0.7" />
            {pet.species === 'owl' ? (
              <polygon points="56,52 64,52 60,59" fill="#F97316" stroke="#7C2D12" strokeWidth="1.5" />
            ) : (
              <path
                d="M54 56 Q60 61 66 56"
                fill="none"
                stroke={bodyColors.stroke}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {/* Stage 3 Guardian Sparkle Aura */}
            {stageInfo.stage >= 3 && (
              <path
                d="M22 34 L24 39 L29 41 L24 43 L22 48 L20 43 L15 41 L20 39 Z"
                fill="#FACC15"
              />
            )}

            {/* Equipped Scarf */}
            {pet.equipped.scarf === 'scarf-teal' && (
              <g>
                <path
                  d="M42 66 Q60 73 78 66 L76 74 Q60 80 44 74 Z"
                  fill="#0D9488"
                  stroke="#0F766E"
                  strokeWidth="2"
                />
                <rect x="64" y="70" width="9" height="15" rx="3" fill="#0D9488" stroke="#0F766E" strokeWidth="2" />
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
                <rect x="64" y="70" width="9" height="15" rx="3" fill="#FACC15" stroke="#9F1239" strokeWidth="2" />
              </g>
            )}
            {pet.equipped.scarf === 'scarf-gold' && (
              <g>
                <path
                  d="M42 66 Q60 73 78 66 L76 74 Q60 80 44 74 Z"
                  fill="#FACC15"
                  stroke="#B45309"
                  strokeWidth="2"
                />
                <rect x="64" y="70" width="9" height="15" rx="3" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
                <circle cx="68.5" cy="78" r="2.2" fill="#FEF9C3" />
              </g>
            )}

            {/* Equipped Glasses */}
            {pet.equipped.glasses === 'glasses-round' && (
              <g>
                <circle cx="51" cy="48" r="7" fill="none" stroke="#1E293B" strokeWidth="2.5" />
                <circle cx="69" cy="48" r="7" fill="none" stroke="#1E293B" strokeWidth="2.5" />
                <line x1="58" y1="48" x2="62" y2="48" stroke="#1E293B" strokeWidth="2.5" />
              </g>
            )}
            {pet.equipped.glasses === 'glasses-star' && (
              <g>
                <rect x="42" y="42" width="16" height="11" rx="4" fill="#38BDF8" opacity="0.65" stroke="#0369A1" strokeWidth="2.5" />
                <rect x="62" y="42" width="16" height="11" rx="4" fill="#38BDF8" opacity="0.65" stroke="#0369A1" strokeWidth="2.5" />
                <line x1="58" y1="47" x2="62" y2="47" stroke="#0369A1" strokeWidth="2.5" />
              </g>
            )}
            {pet.equipped.glasses === 'glasses-heart' && (
              <g>
                <path
                  d="M51 54 C45 50 43 45 46 43 C48 41 50 43 51 45 C52 43 54 41 56 43 C59 45 57 50 51 54 Z"
                  fill="#F472B6"
                  opacity="0.85"
                  stroke="#9D174D"
                  strokeWidth="2"
                />
                <path
                  d="M69 54 C63 50 61 45 64 43 C66 41 68 43 69 45 C70 43 72 41 74 43 C77 45 75 50 69 54 Z"
                  fill="#F472B6"
                  opacity="0.85"
                  stroke="#9D174D"
                  strokeWidth="2"
                />
                <line x1="57" y1="46" x2="63" y2="46" stroke="#9D174D" strokeWidth="2" />
              </g>
            )}

            {/* Equipped Hat */}
            {pet.equipped.hat === 'hat-party' && (
              <g>
                <polygon points="48,31 72,31 60,9" fill="#EC4899" stroke="#831843" strokeWidth="2.5" />
                <circle cx="60" cy="8" r="4" fill="#FACC15" />
              </g>
            )}
            {pet.equipped.hat === 'hat-explorer' && (
              <g>
                <ellipse cx="60" cy="30" rx="22" ry="5" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
                <path d="M44 30 C44 17 76 17 76 30 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
              </g>
            )}
            {pet.equipped.hat === 'hat-crown' && (
              <polygon
                points="44,30 46,16 54,23 60,13 66,23 74,16 76,30"
                fill="#FACC15"
                stroke="#B45309"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            )}
            {pet.equipped.hat === 'hat-flower' && (
              <g>
                <ellipse cx="60" cy="29" rx="22" ry="5" fill="#14B8A6" stroke="#0F766E" strokeWidth="2.2" />
                <path d="M45 29 C45 18 75 18 75 29 Z" fill="#2DD4BF" stroke="#0F766E" strokeWidth="2.2" />
                <circle cx="72" cy="18" r="3.5" fill="#F472B6" />
                <circle cx="77" cy="22" r="3.5" fill="#F472B6" />
                <circle cx="67" cy="22" r="3.5" fill="#F472B6" />
                <circle cx="72" cy="21" r="2.8" fill="#FACC15" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
