import {
  PetCareState,
  PetShopItem,
  PetSlot,
  PetSpecies,
  PetTreatId,
  PetTrickId,
  ProgressState,
} from '../types/game';

export const DEFAULT_PET_CARE: PetCareState = {
  happiness: 75,
  treatsGiven: 0,
  playCount: 0,
  lastFreeTreatDate: null,
  unlockedTricks: ['wave'],
};

export interface PetTreatDef {
  id: PetTreatId;
  name: string;
  hebrewName: string;
  cost: number;
  happinessBoost: number;
  dailyFree?: boolean;
}

export const PET_TREATS: PetTreatDef[] = [
  {
    id: 'berry',
    name: 'Sunny Berry',
    hebrewName: 'פרי יער מתוק',
    cost: 0,
    happinessBoost: 12,
    dailyFree: true,
  },
  {
    id: 'apple',
    name: 'Crisp Apple',
    hebrewName: 'תפוח אדום',
    cost: 1,
    happinessBoost: 18,
  },
  {
    id: 'cookie',
    name: 'Star Cookie',
    hebrewName: 'עוגיית כוכבים',
    cost: 2,
    happinessBoost: 30,
  },
];

export interface PetTrickDef {
  id: PetTrickId;
  name: string;
  hebrewName: string;
  unlockAtActions: number;
}

export const PET_TRICKS: PetTrickDef[] = [
  {
    id: 'wave',
    name: 'Wave Hello',
    hebrewName: 'נפנוף לשלום',
    unlockAtActions: 0,
  },
  {
    id: 'hop',
    name: 'Happy Hop',
    hebrewName: 'קפיצת שמחה',
    unlockAtActions: 1,
  },
  {
    id: 'spin',
    name: 'Spin Around',
    hebrewName: 'סיבוב שמח',
    unlockAtActions: 3,
  },
  {
    id: 'twirl',
    name: 'Star Twirl',
    hebrewName: 'ריקוד כוכבים',
    unlockAtActions: 5,
  },
];

export const PET_STAGES = [
  {
    stage: 0,
    minStars: 0,
    title: 'Mystery Egg',
    hebrewTitle: 'ביצת הפתעה',
    nextAt: 2,
  },
  {
    stage: 1,
    minStars: 2,
    title: 'Little Hatchling',
    hebrewTitle: 'גוזל קטן',
    nextAt: 6,
  },
  {
    stage: 2,
    minStars: 6,
    title: 'Growing Explorer',
    hebrewTitle: 'חבר צומח',
    nextAt: 12,
  },
  {
    stage: 3,
    minStars: 12,
    title: 'Island Guardian',
    hebrewTitle: 'שומר האי',
    nextAt: null,
  },
] as const;

export const PET_SPECIES_META: Record<
  PetSpecies,
  { label: string; hebrew: string; defaultName: string }
> = {
  dragon: { label: 'Sparky Dragon', hebrew: 'דרקון', defaultName: 'Pip' },
  owl: { label: 'Snowy Owl', hebrew: 'ינשוף', defaultName: 'Ollie' },
  puppy: { label: 'Sunny Puppy', hebrew: 'גור כלבים', defaultName: 'Sunny' },
};

export const PET_SHOP_ITEMS: PetShopItem[] = [
  // Backgrounds
  {
    id: 'bg-meadow',
    slot: 'background',
    name: 'Sunny Meadow',
    hebrewName: 'אחו שטוף שמש',
    cost: 0,
  },
  {
    id: 'bg-treehouse',
    slot: 'background',
    name: 'Starry Treehouse',
    hebrewName: 'בית עץ מכוכב',
    cost: 3,
  },
  {
    id: 'bg-lagoon',
    slot: 'background',
    name: 'Lagoon Beach',
    hebrewName: 'חוף הלגונה',
    cost: 4,
  },
  {
    id: 'bg-waterfall',
    slot: 'background',
    name: 'Crystal Waterfall',
    hebrewName: 'מפל הבדולח',
    cost: 0,
    exclusiveDailyDay: 7,
  },
  // Hats
  {
    id: 'hat-party',
    slot: 'hat',
    name: 'Party Hat',
    hebrewName: 'כובע מסיבה',
    cost: 2,
  },
  {
    id: 'hat-explorer',
    slot: 'hat',
    name: 'Explorer Cap',
    hebrewName: 'כובע חוקרים',
    cost: 3,
  },
  {
    id: 'hat-crown',
    slot: 'hat',
    name: 'Golden Crown',
    hebrewName: 'כתר זהב',
    cost: 5,
  },
  {
    id: 'hat-flower',
    slot: 'hat',
    name: 'Sunburst Flower Hat',
    hebrewName: 'כובע פרח שמש',
    cost: 0,
    exclusiveDailyDay: 2,
  },
  // Glasses
  {
    id: 'glasses-round',
    slot: 'glasses',
    name: 'Smart Glasses',
    hebrewName: 'משקפי חכמים',
    cost: 2,
  },
  {
    id: 'glasses-star',
    slot: 'glasses',
    name: 'Star Shades',
    hebrewName: 'משקפי כוכבים',
    cost: 4,
  },
  {
    id: 'glasses-heart',
    slot: 'glasses',
    name: 'Heart Shades',
    hebrewName: 'משקפי לבבות',
    cost: 0,
    exclusiveDailyDay: 4,
  },
  // Scarves
  {
    id: 'scarf-teal',
    slot: 'scarf',
    name: 'Explorer Scarf',
    hebrewName: 'צעיף טורקיז',
    cost: 2,
  },
  {
    id: 'scarf-rainbow',
    slot: 'scarf',
    name: 'Rainbow Scarf',
    hebrewName: 'צעיף קשת',
    cost: 4,
  },
  {
    id: 'scarf-gold',
    slot: 'scarf',
    name: 'Golden Star Scarf',
    hebrewName: 'צעיף כוכב זהב',
    cost: 0,
    exclusiveDailyDay: 6,
  },
];

export function getLocalCareDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isFreeDailyTreatReady(
  care: PetCareState,
  now: Date = new Date()
): boolean {
  return care.lastFreeTreatDate !== getLocalCareDateKey(now);
}

function resolveUnlockedTricks(
  existing: PetTrickId[],
  totalCareActions: number
): { unlockedTricks: PetTrickId[]; newlyUnlockedTricks: PetTrickId[] } {
  const nextSet = new Set<PetTrickId>(existing.length > 0 ? existing : ['wave']);
  const newlyUnlockedTricks: PetTrickId[] = [];
  for (const trick of PET_TRICKS) {
    if (totalCareActions >= trick.unlockAtActions && !nextSet.has(trick.id)) {
      nextSet.add(trick.id);
      newlyUnlockedTricks.push(trick.id);
    }
  }
  return {
    unlockedTricks: PET_TRICKS.map((t) => t.id).filter((id) => nextSet.has(id)),
    newlyUnlockedTricks,
  };
}

export function getPetStageInfo(totalStars: number) {
  let current: (typeof PET_STAGES)[number] = PET_STAGES[0];
  for (const s of PET_STAGES) {
    if (totalStars >= s.minStars) {
      current = s;
    }
  }
  const starsToNext =
    current.nextAt !== null ? Math.max(0, current.nextAt - totalStars) : 0;
  return {
    ...current,
    starsToNext,
  };
}

export function buyOrEquipPetItem(
  progress: ProgressState,
  itemId: string
): {
  nextProgress: ProgressState;
  status:
    | 'equipped'
    | 'unequipped'
    | 'bought'
    | 'insufficient'
    | 'exclusive_locked'
    | 'not_found';
} {
  const item = PET_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) {
    return { nextProgress: progress, status: 'not_found' };
  }

  const owned = progress.pet.ownedItems.includes(item.id);
  const currentlyEquipped = progress.pet.equipped[item.slot] === item.id;

  if (owned) {
    const nextEquipped = { ...progress.pet.equipped };
    if (currentlyEquipped && item.slot !== 'background') {
      delete nextEquipped[item.slot];
      return {
        nextProgress: {
          ...progress,
          pet: {
            ...progress.pet,
            equipped: nextEquipped,
          },
        },
        status: 'unequipped',
      };
    }
    nextEquipped[item.slot] = item.id;
    return {
      nextProgress: {
        ...progress,
        pet: {
          ...progress.pet,
          equipped: nextEquipped,
        },
      },
      status: 'equipped',
    };
  }

  if (item.exclusiveDailyDay !== undefined) {
    return { nextProgress: progress, status: 'exclusive_locked' };
  }

  if (progress.starBalance < item.cost) {
    return { nextProgress: progress, status: 'insufficient' };
  }

  const nextEquipped: Partial<Record<PetSlot, string>> = {
    ...progress.pet.equipped,
    [item.slot]: item.id,
  };

  return {
    nextProgress: {
      ...progress,
      starBalance: progress.starBalance - item.cost,
      pet: {
        ...progress.pet,
        ownedItems: [...progress.pet.ownedItems, item.id],
        equipped: nextEquipped,
      },
    },
    status: 'bought',
  };
}

export function givePetTreat(
  progress: ProgressState,
  treatId: PetTreatId,
  now: Date = new Date()
): {
  nextProgress: ProgressState;
  status: 'fed' | 'daily_claimed' | 'insufficient' | 'not_found';
  newlyUnlockedTricks: PetTrickId[];
  newlyUnlockedBadges: string[];
} {
  const treat = PET_TREATS.find((t) => t.id === treatId);
  if (!treat) {
    return {
      nextProgress: progress,
      status: 'not_found',
      newlyUnlockedTricks: [],
      newlyUnlockedBadges: [],
    };
  }

  const care = progress.pet.care ?? DEFAULT_PET_CARE;
  const todayKey = getLocalCareDateKey(now);

  if (treat.dailyFree && care.lastFreeTreatDate === todayKey) {
    return {
      nextProgress: progress,
      status: 'daily_claimed',
      newlyUnlockedTricks: [],
      newlyUnlockedBadges: [],
    };
  }

  if (!treat.dailyFree && progress.starBalance < treat.cost) {
    return {
      nextProgress: progress,
      status: 'insufficient',
      newlyUnlockedTricks: [],
      newlyUnlockedBadges: [],
    };
  }

  const nextTreatsGiven = care.treatsGiven + 1;
  const totalCareActions = nextTreatsGiven + care.playCount;
  const { unlockedTricks, newlyUnlockedTricks } = resolveUnlockedTricks(
    care.unlockedTricks,
    totalCareActions
  );

  const badgeSet = new Set(progress.unlockedBadges);
  const newlyUnlockedBadges: string[] = [];
  if (
    nextTreatsGiven >= 1 &&
    unlockedTricks.length >= 2 &&
    !badgeSet.has('pet-caretaker')
  ) {
    badgeSet.add('pet-caretaker');
    newlyUnlockedBadges.push('pet-caretaker');
  }

  return {
    nextProgress: {
      ...progress,
      starBalance: treat.dailyFree
        ? progress.starBalance
        : progress.starBalance - treat.cost,
      unlockedBadges: Array.from(badgeSet),
      pet: {
        ...progress.pet,
        care: {
          ...care,
          happiness: Math.min(100, care.happiness + treat.happinessBoost),
          treatsGiven: nextTreatsGiven,
          lastFreeTreatDate: treat.dailyFree ? todayKey : care.lastFreeTreatDate,
          unlockedTricks,
        },
      },
    },
    status: 'fed',
    newlyUnlockedTricks,
    newlyUnlockedBadges,
  };
}

export function playWithPet(progress: ProgressState): {
  nextProgress: ProgressState;
  newlyUnlockedTricks: PetTrickId[];
  newlyUnlockedBadges: string[];
} {
  const care = progress.pet.care ?? DEFAULT_PET_CARE;
  const nextPlayCount = care.playCount + 1;
  const totalCareActions = care.treatsGiven + nextPlayCount;
  const { unlockedTricks, newlyUnlockedTricks } = resolveUnlockedTricks(
    care.unlockedTricks,
    totalCareActions
  );

  const badgeSet = new Set(progress.unlockedBadges);
  const newlyUnlockedBadges: string[] = [];
  if (
    care.treatsGiven >= 1 &&
    unlockedTricks.length >= 2 &&
    !badgeSet.has('pet-caretaker')
  ) {
    badgeSet.add('pet-caretaker');
    newlyUnlockedBadges.push('pet-caretaker');
  }

  return {
    nextProgress: {
      ...progress,
      unlockedBadges: Array.from(badgeSet),
      pet: {
        ...progress.pet,
        care: {
          ...care,
          happiness: Math.min(100, care.happiness + 8),
          playCount: nextPlayCount,
          unlockedTricks,
        },
      },
    },
    newlyUnlockedTricks,
    newlyUnlockedBadges,
  };
}

export function updatePetSpecies(
  progress: ProgressState,
  species: PetSpecies
): ProgressState {
  return {
    ...progress,
    pet: {
      ...progress.pet,
      species,
    },
  };
}

export type PetMood = 'excited' | 'happy' | 'sleepy';

export const PET_MOOD_META: Record<
  PetMood,
  { label: string; hebrewLabel: string; hint: string }
> = {
  excited: {
    label: 'Super Excited',
    hebrewLabel: 'נרגש ושמח מאוד',
    hint: 'Sparkling with energy!',
  },
  happy: {
    label: 'Happy & Cozy',
    hebrewLabel: 'שמח ורגוע',
    hint: 'Ready to learn together!',
  },
  sleepy: {
    label: 'A Bit Sleepy',
    hebrewLabel: 'קצת עייף — צריך חיבוק או חטיף',
    hint: 'Needs cuddles or a snack!',
  },
};

export function getPetMood(happiness: number | undefined): PetMood {
  const h = typeof happiness === 'number' ? happiness : DEFAULT_PET_CARE.happiness;
  if (h >= 80) return 'excited';
  if (h >= 45) return 'happy';
  return 'sleepy';
}

