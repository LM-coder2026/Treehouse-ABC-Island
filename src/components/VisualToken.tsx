import React from 'react';

interface VisualTokenProps {
  visualId: string;
  colorHex?: string;
  size?: 'big' | 'small';
  className?: string;
}

const COLOR_SWATCHES: Record<string, { fill: string; stroke: string; textDark?: boolean }> = {
  red: { fill: '#EF4444', stroke: '#B91C1C' },
  blue: { fill: '#3B82F6', stroke: '#1D4ED8' },
  green: { fill: '#22C55E', stroke: '#15803D' },
  yellow: { fill: '#FACC15', stroke: '#CA8A04', textDark: true },
  pink: { fill: '#F472B6', stroke: '#BE185D' },
  orange: { fill: '#FB923C', stroke: '#C2410C' },
  black: { fill: '#1E293B', stroke: '#0F172A' },
  white: { fill: '#FFFFFF', stroke: '#94A3B8', textDark: true },
};

const NUMBER_DIGITS: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  ten: '10',
};

const EMOJI_ART: Record<string, { glyph: string; bg: string }> = {
  cat: { glyph: '🐱', bg: '#FEF3C7' },
  dog: { glyph: '🐶', bg: '#FFEDD5' },
  fish: { glyph: '🐠', bg: '#E0F2FE' },
  bird: { glyph: '🐦', bg: '#E0F2FE' },
  frog: { glyph: '🐸', bg: '#DCFCE7' },
  duck: { glyph: '🦆', bg: '#FEF9C3' },
  lion: { glyph: '🦁', bg: '#FEF3C7' },
  cow: { glyph: '🐮', bg: '#F1F5F9' },
  apple: { glyph: '🍎', bg: '#FEE2E2' },
  egg: { glyph: '🥚', bg: '#FEF3C7' },
  igloo: { glyph: '🏔️', bg: '#E0F2FE' },
  kite: { glyph: '🪁', bg: '#EDE9FE' },
  queen: { glyph: '👑', bg: '#FEF3C7' },
  umbrella: { glyph: '☂️', bg: '#FCE7F3' },
  van: { glyph: '🚐', bg: '#E0F2FE' },
  water: { glyph: '💧', bg: '#E0F2FE' },
  zebra: { glyph: '🦓', bg: '#F1F5F9' },
  sun: { glyph: '☀️', bg: '#FEF9C3' },
  hat: { glyph: '👒', bg: '#FCE7F3' },
  map: { glyph: '🗺️', bg: '#DCFCE7' },
  box: { glyph: '📦', bg: '#FFEDD5' },
  bed: { glyph: '🛏️', bg: '#E0F2FE' },
  desk: { glyph: '🪑', bg: '#FEF3C7' },
  net: { glyph: '🥅', bg: '#F1F5F9' },
  run: { glyph: '🏃', bg: '#DCFCE7' },
  jump: { glyph: '🤸', bg: '#FEF3C7' },
  sit: { glyph: '🧘', bg: '#E0F2FE' },
  clap: { glyph: '👏', bg: '#FEF3C7' },
  swim: { glyph: '🏊', bg: '#E0F2FE' },
  read: { glyph: '📖', bg: '#EDE9FE' },
  sing: { glyph: '🎤', bg: '#FCE7F3' },
  hop: { glyph: '🐇', bg: '#DCFCE7' },
  bat: { glyph: '🦇', bg: '#EDE9FE' },
  pig: { glyph: '🐷', bg: '#FCE7F3' },
  fox: { glyph: '🦊', bg: '#FFEDD5' },
  cup: { glyph: '🥤', bg: '#E0F2FE' },
  bug: { glyph: '🐞', bg: '#FEE2E2' },
  bus: { glyph: '🚌', bg: '#FEF9C3' },
  jam: { glyph: '🍓', bg: '#FFE4E6' },
  pan: { glyph: '🍳', bg: '#F1F5F9' },
  rug: { glyph: '🧶', bg: '#FCE7F3' },
  mug: { glyph: '☕', bg: '#FFEDD5' },
  pot: { glyph: '🍲', bg: '#FEF3C7' },
  top: { glyph: '🪀', bg: '#E0F2FE' },
  jet: { glyph: '✈️', bg: '#E0F2FE' },
  nut: { glyph: '🥜', bg: '#FEF3C7' },
  fan: { glyph: '🌀', bg: '#E0F2FE' },
  man: { glyph: '🧑', bg: '#FFEDD5' },
  rat: { glyph: '🐭', bg: '#F1F5F9' },
  flower: { glyph: '🌻', bg: '#FEF9C3' },
  cake: { glyph: '🧁', bg: '#FCE7F3' },
  cookie: { glyph: '🍪', bg: '#FFEDD5' },
  moon: { glyph: '🌙', bg: '#EEF2FF' },
  star: { glyph: '⭐', bg: '#FEF9C3' },
  owl: { glyph: '🦉', bg: '#E0F2FE' },
  bread: { glyph: '🥖', bg: '#FEF3C7' },
  milk: { glyph: '🥛', bg: '#F8FAFC' },
};

export const VisualToken: React.FC<VisualTokenProps> = ({
  visualId,
  colorHex,
  size,
  className = '',
}) => {
  const scaleClass =
    size === 'big'
      ? 'scale-110'
      : size === 'small'
        ? 'scale-70 opacity-95'
        : 'scale-100';

  // Custom tinted Ball SVG for color listening instructions
  if (visualId === 'ball') {
    const fill = colorHex ?? '#2563EB';
    return (
      <div className={`flex items-center justify-center ${scaleClass} ${className}`}>
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <circle cx="40" cy="40" r="32" fill={fill} stroke="#16302B" strokeWidth="3" />
          <path
            d="M16 32 C30 42, 50 42, 64 32"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="29" cy="25" r="5" fill="#FFFFFF" opacity="0.45" />
        </svg>
      </div>
    );
  }

  // Custom tinted Book / Pen / Bag for color+object instructions
  if (visualId === 'book') {
    const cover = colorHex ?? '#0284C7';
    return (
      <div className={`flex items-center justify-center ${scaleClass} ${className}`}>
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <rect x="18" y="14" width="44" height="52" rx="6" fill={cover} stroke="#16302B" strokeWidth="3" />
          <rect x="24" y="14" width="6" height="52" fill="#000000" opacity="0.18" />
          <rect x="33" y="25" width="21" height="10" rx="2" fill="#FFFFFF" opacity="0.92" />
          <line x1="33" y1="44" x2="52" y2="44" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </svg>
      </div>
    );
  }

  if (visualId === 'pen') {
    const body = colorHex ?? '#0D9488';
    return (
      <div className={`flex items-center justify-center ${scaleClass} ${className}`}>
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <g transform="rotate(-35 40 40)">
            <rect x="33" y="16" width="14" height="42" rx="4" fill={body} stroke="#16302B" strokeWidth="3" />
            <polygon points="33,58 47,58 40,70" fill="#FDE68A" stroke="#16302B" strokeWidth="2.5" />
            <circle cx="40" cy="68" r="2.2" fill="#16302B" />
            <rect x="33" y="14" width="14" height="8" rx="3" fill="#CBD5E1" stroke="#16302B" strokeWidth="2.5" />
          </g>
        </svg>
      </div>
    );
  }

  if (visualId === 'bag') {
    const pack = colorHex ?? '#E11D48';
    return (
      <div className={`flex items-center justify-center ${scaleClass} ${className}`}>
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <path d="M30 22 C30 12, 50 12, 50 22" fill="none" stroke="#16302B" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="20" y="22" width="40" height="44" rx="10" fill={pack} stroke="#16302B" strokeWidth="3" />
          <rect x="27" y="40" width="26" height="18" rx="5" fill="#FFFFFF" opacity="0.88" stroke="#16302B" strokeWidth="2" />
          <line x1="20" y1="34" x2="60" y2="34" stroke="#16302B" strokeWidth="2.5" />
        </svg>
      </div>
    );
  }

  // Color paint splashes
  if (visualId in COLOR_SWATCHES) {
    const swatch = COLOR_SWATCHES[visualId];
    return (
      <div className={`flex items-center justify-center ${scaleClass} ${className}`}>
        <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <path
            d="M40 12 C54 12, 66 22, 67 35 C68 48, 60 65, 43 67 C25 69, 13 56, 13 40 C13 24, 26 12, 40 12 Z"
            fill={swatch.fill}
            stroke={swatch.stroke}
            strokeWidth="3.5"
          />
          <circle cx="29" cy="27" r="5" fill="#FFFFFF" opacity={swatch.textDark ? 0.65 : 0.4} />
        </svg>
      </div>
    );
  }

  // Numbers with crisp stars/dots
  if (visualId in NUMBER_DIGITS) {
    const digit = NUMBER_DIGITS[visualId];
    return (
      <div
        className={`flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 border-2 border-amber-400 text-amber-900 font-display text-3xl font-bold shadow-xs ${scaleClass} ${className}`}
        aria-hidden="true"
      >
        <span className="ltr-strict tabular-nums">{digit}</span>
      </div>
    );
  }

  // Expressive emoji art inside crisp rounded storybook frame, respecting big/small and optional tint badge
  const art = EMOJI_ART[visualId] ?? { glyph: '⭐', bg: '#FEF3C7' };
  const frameSize =
    size === 'big'
      ? 'w-20 h-20 text-5xl'
      : size === 'small'
        ? 'w-12 h-12 text-2xl'
        : 'w-16 h-16 text-4xl';

  return (
    <div
      className={`flex items-center justify-center rounded-2xl border-2 border-[#16302B]/15 shadow-xs transition-transform duration-150 ${frameSize} ${className}`}
      style={{ backgroundColor: colorHex ? `${colorHex}26` : art.bg }}
      aria-hidden="true"
    >
      <span className="leading-none select-none">{art.glyph}</span>
    </div>
  );
};
