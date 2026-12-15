export type ScreenState =
  | 'title'
  | 'map'
  | 'playing'
  | 'summary'
  | 'classroom'
  | 'arcade'
  | 'tracing'
  | 'bubbles'
  | 'train'
  | 'memory'
  | 'rocket'
  | 'stories';

export type StationId =
  | 'letters'
  | 'phonology'
  | 'vocabulary'
  | 'listening'
  | 'spelling'
  | 'sentences'
  | 'mix';

export type DifficultyMode = 'easy' | 'challenge';
export type SpeechAccent = 'en-US' | 'en-GB';
export type LetterGroupId = 'all' | 'group1' | 'group2' | 'group3' | 'custom';
export type VocabCategory = 'animals' | 'colors' | 'school' | 'numbers' | 'actions';

export type TraceMode = 'upper' | 'lower' | 'pair';
export type BubbleMode = 'big-small' | 'listen-pop' | 'abc-sprint';
export type MemoryMode = 'letter-picture' | 'big-small' | 'word-picture';
export type MemoryPairCount = 4 | 6 | 8;

export type IslandThemeId = 'meadow' | 'coral-beach' | 'starlight-space';

export type DailyMissionMetric =
  | 'rounds'
  | 'stars'
  | 'traces'
  | 'bubbles'
  | 'train'
  | 'memory'
  | 'rocket';

export interface DailyMissionDef {
  id: string;
  metric: DailyMissionMetric;
  title: string;
  hebrewTitle: string;
  target: number;
}

export interface MissionsState {
  dateKey: string;
  roundsToday: number;
  starsEarnedToday: number;
  tracesToday: number;
  bubblesPoppedToday: number;
  trainSolvedToday: number;
  memoryMatchedToday: number;
  rocketSolvedToday: number;
  chestClaimedToday: boolean;
}

export interface ThemeProgressState {
  unlockedThemeIds: IslandThemeId[];
  activeThemeId: IslandThemeId;
}

export interface ArcadeStats {
  tracedLetters: string[]; // e.g. 'A', 'a'
  bestCombo: number;
  bubblesPopped: number;
  arcadeStars: number;
  arcadeRoundsPlayed: number;
  trainRoundsPlayed: number;
  memoryRoundsPlayed: number;
  rocketRoundsPlayed: number;
  rocketWordsBlended: number;
}

export type PetSpecies = 'dragon' | 'owl' | 'puppy';
export type PetSlot = 'hat' | 'glasses' | 'scarf' | 'background';
export type PetTrickId = 'wave' | 'hop' | 'spin' | 'twirl';
export type PetTreatId = 'berry' | 'apple' | 'cookie';

export interface PetCareState {
  happiness: number; // 0..100
  treatsGiven: number;
  playCount: number;
  lastFreeTreatDate: string | null;
  unlockedTricks: PetTrickId[];
}

export interface PetShopItem {
  id: string;
  slot: PetSlot;
  name: string;
  hebrewName: string;
  cost: number;
  exclusiveDailyDay?: number;
}

export type PetRoomSlot = 'poster' | 'rug' | 'bed' | 'toy';

export interface PetRoomItem {
  id: string;
  slot: PetRoomSlot;
  name: string;
  hebrewName: string;
  cost: number;
  reactionText: string;
}

export interface PetRoomState {
  ownedItems: string[];
  equipped: Partial<Record<PetRoomSlot, string>>;
}

export interface PetState {
  species: PetSpecies;
  petName: string;
  ownedItems: string[];
  equipped: Partial<Record<PetSlot, string>>;
  care: PetCareState;
  room: PetRoomState;
}

export interface StoryPage {
  id: string;
  sentence: string;
  hebrewTranslation: string;
  spotlightWord: string;
  sceneTokens: string[];
  accentBg: string;
}

export interface StoryQuizQuestion {
  id: string;
  prompt: string;
  hebrewHint: string;
  options: { id: string; label: string; visualId?: string }[];
  correctOptionId: string;
}

export interface StorybookDef {
  id: string;
  title: string;
  hebrewTitle: string;
  levelLabel: string;
  coverImage: string;
  accentColor: string;
  surfaceBg: string;
  rewardStars: number;
  pages: StoryPage[];
  quiz: StoryQuizQuestion[];
}

export interface StoriesProgress {
  completedStoryIds: string[];
  totalStoriesRead: number;
}

export interface DailyRewardTier {
  day: number;
  bonusStars: number;
  exclusiveItemId?: string;
  title: string;
  hebrewTitle: string;
}

export interface DailyRewardState {
  streak: number;
  lastClaimDate: string | null;
  claimedCycleDays: number[];
}

export interface GameSettings {
  speechEnabled: boolean;
  sfxEnabled: boolean;
  accent: SpeechAccent;
  showHebrewCues: boolean;
  difficulty: DifficultyMode;
  letterGroup: LetterGroupId;
  customLetters: string[];
  enabledCategories: VocabCategory[];
}

export interface StationProgress {
  roundsCompleted: number;
  bestStars: number; // 0..3
  totalStars: number;
}

export interface ProgressState {
  totalStars: number;
  starBalance: number;
  studentName: string;
  stations: Record<StationId, StationProgress>;
  masteredLetters: string[];
  masteredWords: string[];
  unlockedBadges: string[];
  pet: PetState;
  dailyReward: DailyRewardState;
  arcade: ArcadeStats;
  missions: MissionsState;
  themes: ThemeProgressState;
  stories: StoriesProgress;
}

export interface LetterItem {
  upper: string;
  lower: string;
  group: 'group1' | 'group2' | 'group3';
  phoneme: string;
  speechCue: string;
  anchorWord: string;
  anchorVisualId: string;
  hebrewHint: string;
}

export interface VocabItem {
  id: string;
  word: string;
  category: VocabCategory;
  hebrewLabel: string;
  initialLetter: string;
  rhymeFamily: string;
  visualId: string;
}

export interface ListeningScenario {
  id: string;
  promptText: string;
  hebrewHint: string;
  correctOptionId: string;
  options: {
    id: string;
    label: string;
    visualId: string;
    colorHex?: string;
    size?: 'big' | 'small';
  }[];
}

export interface SpellingWord {
  id: string;
  word: string;
  category: VocabCategory;
  hebrewLabel: string;
  visualId: string;
  distractors: string[];
}

export interface ChoiceOption {
  id: string;
  primaryText?: string;
  secondaryText?: string;
  visualId?: string;
  colorHex?: string;
  size?: 'big' | 'small';
  speakOnTap?: string;
}

export interface ChoiceQuestion {
  kind: 'choice';
  id: string;
  sourceStation: Exclude<StationId, 'mix' | 'spelling' | 'sentences'>;
  subtype:
    | 'match-case'
    | 'hear-letter'
    | 'initial-sound'
    | 'rhyme-pair'
    | 'vocab-word-to-pic'
    | 'vocab-pic-to-word'
    | 'listen-pick';
  promptTitle: string;
  hebrewCue: string;
  speechText: string;
  slowSpeechText?: string;
  echoTarget?: string;
  speakPrompt?: {
    targetLetter?: string;
    phoneme?: string;
    anchorWord: string;
    anchorVisualId?: string;
    extraAcceptedWords?: string[];
    promptCue: string;
    hebrewCue: string;
  };
  displayLetter?: string;
  displayVisualId?: string;
  displayWord?: string;
  options: ChoiceOption[];
  correctOptionId: string;
  hintText: string;
  masteryToken: { type: 'letter' | 'word'; value: string };
}

export interface SpellingQuestion {
  kind: 'spelling';
  id: string;
  sourceStation: 'spelling';
  promptTitle: string;
  hebrewCue: string;
  speechText: string;
  echoTarget?: string;
  targetWord: string;
  visualId: string;
  prefilledIndices: number[];
  letterBank: string[];
  hintText: string;
  masteryToken: { type: 'word'; value: string };
}

export interface SentencePrompt {
  id: string;
  words: string[];
  hebrewTranslation: string;
  visualIds: string[];
  colorHex?: string;
  distractors: string[];
  masteryWord: string;
}

export interface SentenceQuestion {
  kind: 'sentence';
  id: string;
  sourceStation: 'sentences';
  promptTitle: string;
  hebrewCue: string;
  speechText: string;
  slowSpeechText: string;
  echoTarget: string;
  targetWords: string[];
  wordBank: string[];
  visualIds: string[];
  colorHex?: string;
  hintText: string;
  masteryToken: { type: 'word'; value: string };
}

export type RoundQuestion = ChoiceQuestion | SpellingQuestion | SentenceQuestion;

export interface BadgeDefinition {
  id: string;
  title: string;
  hebrewTitle: string;
  description: string;
  icon: 'star' | 'owl' | 'ear' | 'book' | 'pencil' | 'crown';
}
