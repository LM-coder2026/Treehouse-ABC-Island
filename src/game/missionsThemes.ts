import {
  DailyMissionDef,
  IslandThemeId,
  MissionsState,
  ProgressState,
} from '../types/game';
import { getLocalDateKey } from './dailyReward';
import { computeUnlockedBadges } from './engine';

export interface IslandThemeDef {
  id: IslandThemeId;
  title: string;
  hebrewTitle: string;
  description: string;
  imageSrc: string;
  unlockStarsRequired: number;
  shopCost: number;
  pageBg: string;
  canvasBg: string;
  borderColor: string;
  accentColor: string;
  badgeBg: string;
}

export const ISLAND_THEMES: IslandThemeDef[] = [
  {
    id: 'meadow',
    title: 'Sunny Meadow',
    hebrewTitle: 'אי האחו השמח',
    description: 'Cozy woodland treehouses, bright hills, and sunny paths.',
    imageSrc: './src/assets/images/island_map_bg_1796915616370.jpg',
    unlockStarsRequired: 0,
    shopCost: 0,
    pageBg: '#DCF2EE',
    canvasBg: '#BDEAE5',
    borderColor: '#C3DFD5',
    accentColor: '#0D9488',
    badgeBg: '#CCFBF1',
  },
  {
    id: 'coral-beach',
    title: 'Coral Beach',
    hebrewTitle: 'חוף האלמוגים',
    description: 'Turquoise coral lagoon, golden sand coves, and palm breezes.',
    imageSrc: './src/assets/images/island_beach_bg_1797093133962.jpg',
    unlockStarsRequired: 8,
    shopCost: 5,
    pageBg: '#E0F7FA',
    canvasBg: '#A5F3FC',
    borderColor: '#67E8F9',
    accentColor: '#0284C7',
    badgeBg: '#E0F2FE',
  },
  {
    id: 'starlight-space',
    title: 'Starlight Space',
    hebrewTitle: 'אי הכוכבים בחלל',
    description: 'Floating treehouse planetoids connected by glowing starlight.',
    imageSrc: './src/assets/images/island_space_bg_1797093134315.jpg',
    unlockStarsRequired: 16,
    shopCost: 8,
    pageBg: '#EEF2FF',
    canvasBg: '#312E81',
    borderColor: '#A5B4FC',
    accentColor: '#4F46E5',
    badgeBg: '#E0E7FF',
  },
];

export const DAILY_CHEST_BONUS_STARS = 3;

export const DAILY_MISSION_POOL: DailyMissionDef[] = [
  {
    id: 'play-station',
    metric: 'rounds',
    title: 'Finish 1 Island Station',
    hebrewTitle: 'סיימו תחנה אחת באי',
    target: 1,
  },
  {
    id: 'earn-stars',
    metric: 'stars',
    title: 'Earn 4 Stars Today',
    hebrewTitle: 'צברו 4 כוכבים היום',
    target: 4,
  },
  {
    id: 'trace-letters',
    metric: 'traces',
    title: 'Trace 2 Letters',
    hebrewTitle: 'כתבו 2 אותיות',
    target: 2,
  },
  {
    id: 'pop-bubbles',
    metric: 'bubbles',
    title: 'Pop 6 Letter Bubbles',
    hebrewTitle: 'פוצצו 6 בועות אותיות',
    target: 6,
  },
  {
    id: 'solve-train',
    metric: 'train',
    title: 'Complete 3 ABC Train Puzzles',
    hebrewTitle: 'פתרו 3 חידות רכבת ABC',
    target: 3,
  },
  {
    id: 'match-memory',
    metric: 'memory',
    title: 'Match 4 Memory Pairs',
    hebrewTitle: 'מצאו 4 זוגות בזיכרון',
    target: 4,
  },
  {
    id: 'blend-rocket',
    metric: 'rocket',
    title: 'Blend 3 Rocket Words',
    hebrewTitle: 'הרכיבו 3 מילים בטיל',
    target: 3,
  },
];

export function getThemeById(themeId: IslandThemeId): IslandThemeDef {
  return ISLAND_THEMES.find((t) => t.id === themeId) ?? ISLAND_THEMES[0];
}

export function isThemeUnlocked(
  progress: ProgressState,
  themeId: IslandThemeId
): boolean {
  const theme = getThemeById(themeId);
  if (theme.unlockStarsRequired === 0) return true;
  if (progress.themes.unlockedThemeIds.includes(themeId)) return true;
  return progress.totalStars >= theme.unlockStarsRequired;
}

export function unlockOrEquipTheme(
  prev: ProgressState,
  themeId: IslandThemeId
): { nextProgress: ProgressState; changed: boolean; unlockedNow: boolean } {
  const theme = getThemeById(themeId);
  const alreadyUnlocked = isThemeUnlocked(prev, themeId);

  if (alreadyUnlocked) {
    const nextUnlocked = prev.themes.unlockedThemeIds.includes(themeId)
      ? prev.themes.unlockedThemeIds
      : [...prev.themes.unlockedThemeIds, themeId];
    return {
      nextProgress: {
        ...prev,
        themes: {
          unlockedThemeIds: nextUnlocked,
          activeThemeId: themeId,
        },
      },
      changed: true,
      unlockedNow: false,
    };
  }

  if (prev.starBalance < theme.shopCost) {
    return { nextProgress: prev, changed: false, unlockedNow: false };
  }

  return {
    nextProgress: {
      ...prev,
      starBalance: prev.starBalance - theme.shopCost,
      themes: {
        unlockedThemeIds: [...prev.themes.unlockedThemeIds, themeId],
        activeThemeId: themeId,
      },
    },
    changed: true,
    unlockedNow: true,
  };
}

export function createEmptyMissionsState(
  dateKey: string = getLocalDateKey()
): MissionsState {
  return {
    dateKey,
    roundsToday: 0,
    starsEarnedToday: 0,
    tracesToday: 0,
    bubblesPoppedToday: 0,
    trainSolvedToday: 0,
    memoryMatchedToday: 0,
    rocketSolvedToday: 0,
    chestClaimedToday: false,
  };
}

export function normalizeMissionsForDate(
  missions: MissionsState | undefined,
  todayKey: string = getLocalDateKey()
): MissionsState {
  if (!missions || missions.dateKey !== todayKey) {
    return createEmptyMissionsState(todayKey);
  }
  return missions;
}

function hashDateKey(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getDailyMissionsForDate(
  todayKey: string = getLocalDateKey()
): DailyMissionDef[] {
  const pool = [...DAILY_MISSION_POOL];
  let seed = hashDateKey(todayKey);
  const picked: DailyMissionDef[] = [];

  while (picked.length < 3 && pool.length > 0) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const index = seed % pool.length;
    picked.push(pool.splice(index, 1)[0]);
  }
  return picked;
}

export function getMetricValue(
  missions: MissionsState,
  metric: DailyMissionDef['metric']
): number {
  switch (metric) {
    case 'rounds':
      return missions.roundsToday;
    case 'stars':
      return missions.starsEarnedToday;
    case 'traces':
      return missions.tracesToday;
    case 'bubbles':
      return missions.bubblesPoppedToday;
    case 'train':
      return missions.trainSolvedToday;
    case 'memory':
      return missions.memoryMatchedToday;
    case 'rocket':
      return missions.rocketSolvedToday ?? 0;
  }
}

export interface MissionStatusItem {
  def: DailyMissionDef;
  current: number;
  completed: boolean;
}

export function getMissionStatusSummary(
  progress: ProgressState,
  todayKey: string = getLocalDateKey()
): {
  missionsState: MissionsState;
  items: MissionStatusItem[];
  completedCount: number;
  allCompleted: boolean;
  chestClaimable: boolean;
  chestClaimed: boolean;
} {
  const normalized = normalizeMissionsForDate(progress.missions, todayKey);
  const defs = getDailyMissionsForDate(todayKey);
  const items = defs.map((def) => {
    const raw = getMetricValue(normalized, def.metric);
    const current = Math.min(def.target, raw);
    return {
      def,
      current,
      completed: raw >= def.target,
    };
  });
  const completedCount = items.filter((i) => i.completed).length;
  const allCompleted = completedCount === items.length;

  return {
    missionsState: normalized,
    items,
    completedCount,
    allCompleted,
    chestClaimable: allCompleted && !normalized.chestClaimedToday,
    chestClaimed: normalized.chestClaimedToday,
  };
}

export function applyMissionDelta(
  prev: MissionsState | undefined,
  delta: Partial<{
    rounds: number;
    stars: number;
    traces: number;
    bubbles: number;
    train: number;
    memory: number;
    rocket: number;
  }>,
  todayKey: string = getLocalDateKey()
): MissionsState {
  const base = normalizeMissionsForDate(prev, todayKey);
  return {
    ...base,
    roundsToday: base.roundsToday + Math.max(0, delta.rounds ?? 0),
    starsEarnedToday: base.starsEarnedToday + Math.max(0, delta.stars ?? 0),
    tracesToday: base.tracesToday + Math.max(0, delta.traces ?? 0),
    bubblesPoppedToday: base.bubblesPoppedToday + Math.max(0, delta.bubbles ?? 0),
    trainSolvedToday: base.trainSolvedToday + Math.max(0, delta.train ?? 0),
    memoryMatchedToday: base.memoryMatchedToday + Math.max(0, delta.memory ?? 0),
    rocketSolvedToday: (base.rocketSolvedToday ?? 0) + Math.max(0, delta.rocket ?? 0),
  };
}

export function claimDailyMissionChest(
  prev: ProgressState,
  todayKey: string = getLocalDateKey()
): { nextProgress: ProgressState; claimed: boolean; bonusStars: number } {
  const summary = getMissionStatusSummary(prev, todayKey);
  if (!summary.chestClaimable) {
    return { nextProgress: prev, claimed: false, bonusStars: 0 };
  }

  const draft: ProgressState = {
    ...prev,
    totalStars: prev.totalStars + DAILY_CHEST_BONUS_STARS,
    starBalance: prev.starBalance + DAILY_CHEST_BONUS_STARS,
    missions: {
      ...summary.missionsState,
      chestClaimedToday: true,
    },
  };

  const allBadges = computeUnlockedBadges(draft);
  return {
    nextProgress: {
      ...draft,
      unlockedBadges: allBadges,
    },
    claimed: true,
    bonusStars: DAILY_CHEST_BONUS_STARS,
  };
}
