import { DailyRewardState, DailyRewardTier, ProgressState } from '../types/game';
import { computeUnlockedBadges } from './engine';
import { PET_SHOP_ITEMS } from './pet';

export const DAILY_REWARD_SCHEDULE: DailyRewardTier[] = [
  {
    day: 1,
    bonusStars: 2,
    title: 'Welcome Back!',
    hebrewTitle: 'יום 1 · התחלה נהדרת',
  },
  {
    day: 2,
    bonusStars: 2,
    exclusiveItemId: 'hat-flower',
    title: '2-Day Streak Gift!',
    hebrewTitle: 'יום 2 · כובע פרח מיוחד',
  },
  {
    day: 3,
    bonusStars: 3,
    title: '3 Days Strong!',
    hebrewTitle: 'יום 3 · 3 כוכבי בונוס',
  },
  {
    day: 4,
    bonusStars: 3,
    exclusiveItemId: 'glasses-heart',
    title: '4-Day Streak Gift!',
    hebrewTitle: 'יום 4 · משקפי לבבות מיוחדים',
  },
  {
    day: 5,
    bonusStars: 4,
    title: 'Super Streak!',
    hebrewTitle: 'יום 5 · 4 כוכבי בונוס',
  },
  {
    day: 6,
    bonusStars: 4,
    exclusiveItemId: 'scarf-gold',
    title: '6-Day Streak Gift!',
    hebrewTitle: 'יום 6 · צעיף כוכב זהב',
  },
  {
    day: 7,
    bonusStars: 6,
    exclusiveItemId: 'bg-waterfall',
    title: '7-Day Grand Prize!',
    hebrewTitle: 'יום 7 · פרס גדול ומפל בדולח',
  },
];

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffCalendarDays(prevKey: string, nextKey: string): number {
  const [py, pm, pd] = prevKey.split('-').map(Number);
  const [ny, nm, nd] = nextKey.split('-').map(Number);
  if ([py, pm, pd, ny, nm, nd].some((n) => Number.isNaN(n))) {
    return 999;
  }
  const prevUtc = Date.UTC(py, pm - 1, pd);
  const nextUtc = Date.UTC(ny, nm - 1, nd);
  return Math.round((nextUtc - prevUtc) / 86400000);
}

export interface DailyRewardStatus {
  canClaimToday: boolean;
  claimedToday: boolean;
  activeStreak: number;
  nextCycleDay: number; // 1..7
  claimedCycleDays: number[];
  nextReward: DailyRewardTier;
  streakResetNotice: boolean;
}

export function getDailyRewardStatus(
  dailyReward: DailyRewardState,
  todayKey: string = getLocalDateKey()
): DailyRewardStatus {
  if (!dailyReward.lastClaimDate) {
    return {
      canClaimToday: true,
      claimedToday: false,
      activeStreak: 0,
      nextCycleDay: 1,
      claimedCycleDays: [],
      nextReward: DAILY_REWARD_SCHEDULE[0],
      streakResetNotice: false,
    };
  }

  const diff = diffCalendarDays(dailyReward.lastClaimDate, todayKey);

  if (diff === 0) {
    const cycleDay = ((Math.max(1, dailyReward.streak) - 1) % 7) + 1;
    return {
      canClaimToday: false,
      claimedToday: true,
      activeStreak: dailyReward.streak,
      nextCycleDay: cycleDay,
      claimedCycleDays:
        dailyReward.claimedCycleDays.length > 0
          ? dailyReward.claimedCycleDays
          : Array.from({ length: cycleDay }, (_, i) => i + 1),
      nextReward: DAILY_REWARD_SCHEDULE[cycleDay - 1],
      streakResetNotice: false,
    };
  }

  if (diff === 1) {
    const nextStreak = dailyReward.streak + 1;
    const nextCycleDay = ((nextStreak - 1) % 7) + 1;
    const prevCycleDays = nextCycleDay === 1 ? [] : dailyReward.claimedCycleDays;
    return {
      canClaimToday: true,
      claimedToday: false,
      activeStreak: dailyReward.streak,
      nextCycleDay,
      claimedCycleDays: prevCycleDays,
      nextReward: DAILY_REWARD_SCHEDULE[nextCycleDay - 1],
      streakResetNotice: false,
    };
  }

  // Missed one or more days -> starts fresh from Day 1
  return {
    canClaimToday: true,
    claimedToday: false,
    activeStreak: 0,
    nextCycleDay: 1,
    claimedCycleDays: [],
    nextReward: DAILY_REWARD_SCHEDULE[0],
    streakResetNotice: dailyReward.streak > 0,
  };
}

export function claimDailyReward(
  prev: ProgressState,
  todayKey: string = getLocalDateKey()
): {
  nextProgress: ProgressState;
  claimed: boolean;
  reward: DailyRewardTier;
  newStreak: number;
  unlockedItemName: string | null;
} {
  const status = getDailyRewardStatus(prev.dailyReward, todayKey);
  if (!status.canClaimToday) {
    return {
      nextProgress: prev,
      claimed: false,
      reward: status.nextReward,
      newStreak: prev.dailyReward.streak,
      unlockedItemName: null,
    };
  }

  const reward = status.nextReward;
  const newStreak = status.activeStreak === 0 ? 1 : status.activeStreak + 1;
  const nextCycleDays = Array.from(
    new Set([...status.claimedCycleDays, reward.day])
  ).sort((a, b) => a - b);

  let nextOwnedItems = [...prev.pet.ownedItems];
  let nextEquipped = { ...prev.pet.equipped };
  let unlockedItemName: string | null = null;

  if (reward.exclusiveItemId) {
    const item = PET_SHOP_ITEMS.find((i) => i.id === reward.exclusiveItemId);
    if (item) {
      if (!nextOwnedItems.includes(item.id)) {
        nextOwnedItems.push(item.id);
      }
      nextEquipped[item.slot] = item.id;
      unlockedItemName = item.name;
    }
  }

  const draft: ProgressState = {
    ...prev,
    totalStars: prev.totalStars + reward.bonusStars,
    starBalance: prev.starBalance + reward.bonusStars,
    pet: {
      ...prev.pet,
      ownedItems: nextOwnedItems,
      equipped: nextEquipped,
    },
    dailyReward: {
      streak: newStreak,
      lastClaimDate: todayKey,
      claimedCycleDays: nextCycleDays,
    },
  };

  const allBadges = computeUnlockedBadges(draft);

  return {
    nextProgress: {
      ...draft,
      unlockedBadges: allBadges,
    },
    claimed: true,
    reward,
    newStreak,
    unlockedItemName,
  };
}
