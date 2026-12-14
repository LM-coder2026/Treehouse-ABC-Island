import { DEFAULT_PROGRESS, DEFAULT_SETTINGS } from '../game/engine';
import { GameSettings, ProgressState } from '../types/game';

const SETTINGS_KEY = 'treehouse_abc_settings_v1';
const PROGRESS_KEY = 'treehouse_abc_progress_v1';

export function loadSettings(): GameSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      customLetters: Array.isArray(parsed.customLetters)
        ? parsed.customLetters
        : DEFAULT_SETTINGS.customLetters,
      enabledCategories: Array.isArray(parsed.enabledCategories)
        ? parsed.enabledCategories
        : DEFAULT_SETTINGS.enabledCategories,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const totalStars = typeof parsed.totalStars === 'number' ? parsed.totalStars : 0;
    const starBalance =
      typeof parsed.starBalance === 'number' ? parsed.starBalance : totalStars;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      totalStars,
      starBalance,
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      stations: {
        ...DEFAULT_PROGRESS.stations,
        ...(parsed.stations ?? {}),
      },
      masteredLetters: Array.isArray(parsed.masteredLetters)
        ? parsed.masteredLetters
        : [],
      masteredWords: Array.isArray(parsed.masteredWords)
        ? parsed.masteredWords
        : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? parsed.unlockedBadges
        : [],
      pet: {
        ...DEFAULT_PROGRESS.pet,
        ...(parsed.pet ?? {}),
        ownedItems: Array.isArray(parsed.pet?.ownedItems)
          ? parsed.pet.ownedItems
          : DEFAULT_PROGRESS.pet.ownedItems,
        equipped: {
          ...DEFAULT_PROGRESS.pet.equipped,
          ...(parsed.pet?.equipped ?? {}),
        },
        care: {
          ...DEFAULT_PROGRESS.pet.care,
          ...(parsed.pet?.care ?? {}),
          happiness:
            typeof parsed.pet?.care?.happiness === 'number'
              ? Math.max(0, Math.min(100, parsed.pet.care.happiness))
              : DEFAULT_PROGRESS.pet.care.happiness,
          treatsGiven:
            typeof parsed.pet?.care?.treatsGiven === 'number'
              ? parsed.pet.care.treatsGiven
              : 0,
          playCount:
            typeof parsed.pet?.care?.playCount === 'number'
              ? parsed.pet.care.playCount
              : 0,
          lastFreeTreatDate:
            typeof parsed.pet?.care?.lastFreeTreatDate === 'string'
              ? parsed.pet.care.lastFreeTreatDate
              : null,
          unlockedTricks:
            Array.isArray(parsed.pet?.care?.unlockedTricks) &&
            parsed.pet.care.unlockedTricks.length > 0
              ? parsed.pet.care.unlockedTricks
              : DEFAULT_PROGRESS.pet.care.unlockedTricks,
        },
        room: {
          ownedItems:
            Array.isArray(parsed.pet?.room?.ownedItems) &&
            parsed.pet.room.ownedItems.length > 0
              ? parsed.pet.room.ownedItems
              : DEFAULT_PROGRESS.pet.room.ownedItems,
          equipped: {
            ...DEFAULT_PROGRESS.pet.room.equipped,
            ...(parsed.pet?.room?.equipped ?? {}),
          },
        },
      },
      dailyReward: {
        streak:
          typeof parsed.dailyReward?.streak === 'number'
            ? parsed.dailyReward.streak
            : 0,
        lastClaimDate:
          typeof parsed.dailyReward?.lastClaimDate === 'string'
            ? parsed.dailyReward.lastClaimDate
            : null,
        claimedCycleDays: Array.isArray(parsed.dailyReward?.claimedCycleDays)
          ? parsed.dailyReward.claimedCycleDays
          : [],
      },
      arcade: {
        tracedLetters: Array.isArray(parsed.arcade?.tracedLetters)
          ? parsed.arcade.tracedLetters
          : [],
        bestCombo:
          typeof parsed.arcade?.bestCombo === 'number'
            ? parsed.arcade.bestCombo
            : 0,
        bubblesPopped:
          typeof parsed.arcade?.bubblesPopped === 'number'
            ? parsed.arcade.bubblesPopped
            : 0,
        arcadeStars:
          typeof parsed.arcade?.arcadeStars === 'number'
            ? parsed.arcade.arcadeStars
            : 0,
        arcadeRoundsPlayed:
          typeof parsed.arcade?.arcadeRoundsPlayed === 'number'
            ? parsed.arcade.arcadeRoundsPlayed
            : 0,
        trainRoundsPlayed:
          typeof parsed.arcade?.trainRoundsPlayed === 'number'
            ? parsed.arcade.trainRoundsPlayed
            : 0,
        memoryRoundsPlayed:
          typeof parsed.arcade?.memoryRoundsPlayed === 'number'
            ? parsed.arcade.memoryRoundsPlayed
            : 0,
        rocketRoundsPlayed:
          typeof parsed.arcade?.rocketRoundsPlayed === 'number'
            ? parsed.arcade.rocketRoundsPlayed
            : 0,
        rocketWordsBlended:
          typeof parsed.arcade?.rocketWordsBlended === 'number'
            ? parsed.arcade.rocketWordsBlended
            : 0,
      },
      missions: {
        ...DEFAULT_PROGRESS.missions,
        ...(parsed.missions ?? {}),
        rocketSolvedToday:
          typeof parsed.missions?.rocketSolvedToday === 'number'
            ? parsed.missions.rocketSolvedToday
            : 0,
      },
      themes: {
        unlockedThemeIds: Array.isArray(parsed.themes?.unlockedThemeIds)
          ? parsed.themes.unlockedThemeIds
          : DEFAULT_PROGRESS.themes.unlockedThemeIds,
        activeThemeId:
          parsed.themes?.activeThemeId === 'coral-beach' ||
          parsed.themes?.activeThemeId === 'starlight-space' ||
          parsed.themes?.activeThemeId === 'meadow'
            ? parsed.themes.activeThemeId
            : 'meadow',
      },
      stories: {
        completedStoryIds: Array.isArray(parsed.stories?.completedStoryIds)
          ? parsed.stories.completedStoryIds
          : [],
        totalStoriesRead:
          typeof parsed.stories?.totalStoriesRead === 'number'
            ? parsed.stories.totalStoriesRead
            : 0,
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: ProgressState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetAllProgress(): ProgressState {
  saveProgress(DEFAULT_PROGRESS);
  return DEFAULT_PROGRESS;
}
