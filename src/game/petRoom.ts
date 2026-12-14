import { PetRoomItem, PetRoomSlot, PetRoomState, ProgressState } from '../types/game';
import { computeUnlockedBadges } from './engine';

export const DEFAULT_PET_ROOM: PetRoomState = {
  ownedItems: ['poster-abc', 'rug-leaf'],
  equipped: {
    poster: 'poster-abc',
    rug: 'rug-leaf',
  },
};

export const ROOM_SLOT_LABELS: Record<PetRoomSlot, string> = {
  poster: 'Wall Posters',
  rug: 'Cozy Rugs',
  bed: 'Beds & Perches',
  toy: 'Toys & Plants',
};

export const PET_ROOM_ITEMS: PetRoomItem[] = [
  // Wall Posters
  {
    id: 'poster-abc',
    slot: 'poster',
    name: 'ABC Alphabet Poster',
    hebrewName: 'פוסטר A–Z',
    cost: 0,
    reactionText: 'A, B, C! Great reading!',
  },
  {
    id: 'poster-space',
    slot: 'poster',
    name: 'Solar System Chart',
    hebrewName: 'מפת כוכבים',
    cost: 2,
    reactionText: 'Zoom! Ready for a star trip!',
  },
  {
    id: 'poster-rainbow',
    slot: 'poster',
    name: 'Rainbow Banner',
    hebrewName: 'דגל הקשת',
    cost: 3,
    reactionText: 'Red, yellow, blue, green!',
  },

  // Cozy Rugs
  {
    id: 'rug-leaf',
    slot: 'rug',
    name: 'Leafy Meadow Rug',
    hebrewName: 'שטיח עלים',
    cost: 0,
    reactionText: 'Soft green leaves under your paws!',
  },
  {
    id: 'rug-star',
    slot: 'rug',
    name: 'Starry Cloud Rug',
    hebrewName: 'שטיח כוכבים',
    cost: 2,
    reactionText: 'Sparkly and super cozy!',
  },
  {
    id: 'rug-coral',
    slot: 'rug',
    name: 'Coral Wave Rug',
    hebrewName: 'שטיח גלים',
    cost: 3,
    reactionText: 'Splash! Feels like Coral Beach!',
  },

  // Beds & Perches
  {
    id: 'bed-nest',
    slot: 'bed',
    name: 'Woven Twig Nest',
    hebrewName: 'קן ענפים חם',
    cost: 1,
    reactionText: 'Cozy nap spot!',
  },
  {
    id: 'bed-cloud',
    slot: 'bed',
    name: 'Cloud Cushion',
    hebrewName: 'כרית ענן רכה',
    cost: 3,
    reactionText: 'Fluffy like a soft cloud!',
  },
  {
    id: 'bed-hammock',
    slot: 'bed',
    name: 'Explorer Hammock',
    hebrewName: 'ערסל הרפתקאות',
    cost: 4,
    reactionText: 'Swaying gently in the treehouse!',
  },

  // Toys & Plants
  {
    id: 'toy-books',
    slot: 'toy',
    name: 'Storybook Stack',
    hebrewName: 'ערימת ספרים',
    cost: 1,
    reactionText: 'Time for a story!',
  },
  {
    id: 'toy-plant',
    slot: 'toy',
    name: 'Sunny Sunflower',
    hebrewName: 'חמנייה שמחה',
    cost: 2,
    reactionText: 'Growing tall in the sun!',
  },
  {
    id: 'toy-rocket',
    slot: 'toy',
    name: 'Toy Rocket Ship',
    hebrewName: 'טיל צעצוע',
    cost: 3,
    reactionText: 'Three, two, one, blast off!',
  },
];

const STARTER_ROOM_IDS = new Set(['poster-abc', 'rug-leaf']);

export function countUnlockedCustomRoomItems(room: PetRoomState | undefined): number {
  const owned = room?.ownedItems ?? DEFAULT_PET_ROOM.ownedItems;
  return owned.filter((id) => !STARTER_ROOM_IDS.has(id)).length;
}

export function buyOrEquipRoomItem(
  progress: ProgressState,
  itemId: string
): {
  nextProgress: ProgressState;
  status: 'bought' | 'equipped' | 'unequipped' | 'insufficient' | 'not_found';
  newlyUnlockedBadges: string[];
} {
  const item = PET_ROOM_ITEMS.find((i) => i.id === itemId);
  if (!item) {
    return { nextProgress: progress, status: 'not_found', newlyUnlockedBadges: [] };
  }

  const currentRoom: PetRoomState = progress.pet.room ?? DEFAULT_PET_ROOM;
  const owned = currentRoom.ownedItems.includes(item.id);
  const currentlyEquipped = currentRoom.equipped[item.slot] === item.id;

  if (owned) {
    const nextEquipped = { ...currentRoom.equipped };
    if (currentlyEquipped && (item.slot === 'bed' || item.slot === 'toy')) {
      delete nextEquipped[item.slot];
      return {
        nextProgress: {
          ...progress,
          pet: {
            ...progress.pet,
            room: {
              ...currentRoom,
              equipped: nextEquipped,
            },
          },
        },
        status: 'unequipped',
        newlyUnlockedBadges: [],
      };
    }

    nextEquipped[item.slot] = item.id;
    return {
      nextProgress: {
        ...progress,
        pet: {
          ...progress.pet,
          room: {
            ...currentRoom,
            equipped: nextEquipped,
          },
        },
      },
      status: 'equipped',
      newlyUnlockedBadges: [],
    };
  }

  if (progress.starBalance < item.cost) {
    return { nextProgress: progress, status: 'insufficient', newlyUnlockedBadges: [] };
  }

  const nextRoom: PetRoomState = {
    ownedItems: [...currentRoom.ownedItems, item.id],
    equipped: {
      ...currentRoom.equipped,
      [item.slot]: item.id,
    },
  };

  const draft: ProgressState = {
    ...progress,
    starBalance: progress.starBalance - item.cost,
    pet: {
      ...progress.pet,
      room: nextRoom,
    },
  };

  const allBadges = computeUnlockedBadges(draft);
  const newlyUnlockedBadges = allBadges.filter(
    (id) => !progress.unlockedBadges.includes(id)
  );

  return {
    nextProgress: {
      ...draft,
      unlockedBadges: allBadges,
    },
    status: 'bought',
    newlyUnlockedBadges,
  };
}
