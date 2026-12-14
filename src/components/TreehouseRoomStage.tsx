import React from 'react';
import { DEFAULT_PET_ROOM, PET_ROOM_ITEMS } from '../game/petRoom';
import { PetRoomItem, PetState, PetTrickId } from '../types/game';
import { PetAvatar } from './PetAvatar';

interface TreehouseRoomStageProps {
  pet: PetState;
  totalStars: number;
  activeTrick: PetTrickId | null;
  lastTappedItemId: string | null;
  onTapRoomItem: (item: PetRoomItem) => void;
  onTapPet: () => void;
}

export const TreehouseRoomStage: React.FC<TreehouseRoomStageProps> = ({
  pet,
  totalStars,
  activeTrick,
  lastTappedItemId,
  onTapRoomItem,
  onTapPet,
}) => {
  const room = pet.room ?? DEFAULT_PET_ROOM;
  const posterId = room.equipped.poster;
  const rugId = room.equipped.rug;
  const bedId = room.equipped.bed;
  const toyId = room.equipped.toy;

  const findItem = (id: string | undefined) =>
    id ? PET_ROOM_ITEMS.find((i) => i.id === id) : undefined;

  const posterItem = findItem(posterId);
  const rugItem = findItem(rugId);
  const bedItem = findItem(bedId);
  const toyItem = findItem(toyId);

  return (
    <div className="relative w-full h-[184px] sm:h-[200px] rounded-2xl border border-[#D8E6DF] overflow-hidden bg-[#FDF6E7] select-none">
      {/* Cozy Treehouse Wall + Floor SVG */}
      <svg
        viewBox="0 0 600 220"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {/* Warm Treehouse Wall */}
        <rect width="600" height="148" fill="#FEF3C7" />
        <line x1="0" y1="36" x2="600" y2="36" stroke="#FDE68A" strokeWidth="2" />
        <line x1="0" y1="74" x2="600" y2="74" stroke="#FDE68A" strokeWidth="2" />
        <line x1="0" y1="112" x2="600" y2="112" stroke="#FDE68A" strokeWidth="2" />

        {/* Treehouse Round Window (Center-Right) */}
        <circle cx="390" cy="68" r="38" fill="#BAE6FD" stroke="#92400E" strokeWidth="6" />
        <path d="M362 56 Q378 44 396 54 Q410 42 422 58" fill="#4ADE80" opacity="0.65" />
        <circle cx="404" cy="54" r="9" fill="#FDE047" />
        <line x1="390" y1="30" x2="390" y2="106" stroke="#92400E" strokeWidth="3.5" />
        <line x1="352" y1="68" x2="428" y2="68" stroke="#92400E" strokeWidth="3.5" />

        {/* Wooden Floor */}
        <rect y="148" width="600" height="72" fill="#D97706" opacity="0.28" />
        <line x1="0" y1="148" x2="600" y2="148" stroke="#B45309" strokeWidth="3" />
        <line x1="0" y1="176" x2="600" y2="176" stroke="#B45309" strokeWidth="1.5" opacity="0.35" />
        <line x1="0" y1="202" x2="600" y2="202" stroke="#B45309" strokeWidth="1.5" opacity="0.35" />

        {/* Cozy Wooden Side Shelf on Right */}
        <rect x="468" y="108" width="96" height="10" rx="4" fill="#92400E" />
      </svg>

      {/* Wall Poster Slot (Top-Left) */}
      {posterItem && (
        <button
          type="button"
          onClick={() => onTapRoomItem(posterItem)}
          aria-label={`Tap ${posterItem.name}`}
          className={`absolute top-3 left-5 sm:left-8 w-24 h-18 rounded-xl border-2 border-[#78350F] shadow-xs cursor-pointer transition-transform hover:scale-105 active:scale-95 overflow-hidden ${
            lastTappedItemId === posterItem.id ? 'animate-pop-celebrate' : ''
          }`}
        >
          {posterId === 'poster-abc' && (
            <div className="w-full h-full bg-white flex flex-col items-center justify-center p-1">
              <span className="font-display font-bold text-base tracking-wide text-[#0D9488] ltr-strict">
                A B C
              </span>
              <span className="text-[10px] font-semibold text-amber-600">
                1 · 2 · 3
              </span>
            </div>
          )}
          {posterId === 'poster-space' && (
            <div className="w-full h-full bg-[#1E1B4B] flex items-center justify-center relative">
              <span className="w-7 h-7 rounded-full bg-amber-300 block shadow-xs" />
              <span className="w-11 h-2.5 rounded-full border-2 border-sky-300 -rotate-12 absolute" />
              <span className="absolute top-1.5 right-2 text-[10px] text-amber-200">★</span>
            </div>
          )}
          {posterId === 'poster-rainbow' && (
            <div className="w-full h-full bg-sky-50 flex items-end justify-center p-1">
              <svg viewBox="0 0 80 44" className="w-full h-full" aria-hidden="true">
                <path d="M10 40 A30 30 0 0 1 70 40" fill="none" stroke="#EF4444" strokeWidth="5" />
                <path d="M16 40 A24 24 0 0 1 64 40" fill="none" stroke="#FACC15" strokeWidth="5" />
                <path d="M22 40 A18 18 0 0 1 58 40" fill="none" stroke="#10B981" strokeWidth="5" />
                <path d="M28 40 A12 12 0 0 1 52 40" fill="none" stroke="#3B82F6" strokeWidth="5" />
              </svg>
            </div>
          )}
        </button>
      )}

      {/* Rug Slot (Center Floor) */}
      {rugItem && (
        <button
          type="button"
          onClick={() => onTapRoomItem(rugItem)}
          aria-label={`Tap ${rugItem.name}`}
          className={`absolute bottom-2.5 left-1/2 -translate-x-1/2 w-56 sm:w-64 h-12 rounded-full border-2 shadow-xs cursor-pointer transition-transform hover:scale-103 active:scale-97 flex items-center justify-center ${
            rugId === 'rug-leaf'
              ? 'bg-[#86EFAC] border-[#15803D]'
              : rugId === 'rug-star'
                ? 'bg-[#BAE6FD] border-[#0369A1]'
                : 'bg-[#FDBA74] border-[#C2410C]'
          } ${lastTappedItemId === rugItem.id ? 'animate-pop-celebrate' : ''}`}
        >
          <span className="text-xs font-display font-bold text-[#16302B]/70 tracking-widest">
            {rugId === 'rug-leaf'
              ? '🌿 🌿 🌿'
              : rugId === 'rug-star'
                ? '★ ☁️ ★'
                : '🐚 〰️ 🐚'}
          </span>
        </button>
      )}

      {/* Bed / Perch Slot (Bottom-Left) */}
      {bedItem && (
        <button
          type="button"
          onClick={() => onTapRoomItem(bedItem)}
          aria-label={`Tap ${bedItem.name}`}
          className={`absolute bottom-4 left-4 sm:left-8 px-3 py-1.5 rounded-2xl border-2 shadow-xs cursor-pointer transition-transform hover:scale-105 active:scale-95 flex items-center gap-1.5 ${
            bedId === 'bed-nest'
              ? 'bg-[#FDE68A] border-[#92400E] text-[#78350F]'
              : bedId === 'bed-cloud'
                ? 'bg-white border-sky-300 text-sky-900'
                : 'bg-teal-50 border-[#0D9488] text-[#065F46]'
          } ${lastTappedItemId === bedItem.id ? 'animate-pop-celebrate' : ''}`}
        >
          <span className="text-xl leading-none">
            {bedId === 'bed-nest' ? '🪺' : bedId === 'bed-cloud' ? '☁️' : '🛋️'}
          </span>
          <span className="text-[11px] font-display font-bold hidden sm:inline">
            {bedItem.name.split(' ')[1] ?? bedItem.name}
          </span>
        </button>
      )}

      {/* Toy / Plant Slot (Right Shelf) */}
      {toyItem && (
        <button
          type="button"
          onClick={() => onTapRoomItem(toyItem)}
          aria-label={`Tap ${toyItem.name}`}
          className={`absolute top-[60px] right-6 sm:right-12 w-14 h-12 rounded-xl bg-white/90 border-2 border-[#D8E6DF] shadow-xs cursor-pointer transition-transform hover:scale-110 active:scale-95 flex items-center justify-center text-2xl ${
            lastTappedItemId === toyItem.id ? 'animate-pop-celebrate' : ''
          }`}
        >
          <span>
            {toyId === 'toy-books'
              ? '📚'
              : toyId === 'toy-plant'
                ? '🌻'
                : '🚀'}
          </span>
        </button>
      )}

      {/* Live Pet Companion Standing on the Rug */}
      <button
        type="button"
        onClick={onTapPet}
        aria-label="Tap your pet in the Treehouse Room"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 cursor-pointer transition-transform hover:scale-105 active:scale-95 rounded-2xl focus-visible:outline-3 focus-visible:outline-[#0D9488]"
      >
        <PetAvatar
          pet={pet}
          totalStars={totalStars}
          size="md"
          activeTrick={activeTrick}
          className="!w-24 !h-24 !rounded-2xl border-2 border-white shadow-md"
        />
      </button>
    </div>
  );
};
