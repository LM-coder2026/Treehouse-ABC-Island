import { ProgressState, StorybookDef } from '../types/game';
import { applyMissionDelta } from '../game/missionsThemes';

export const STORYBOOKS_DATA: StorybookDef[] = [
  {
    id: 'pips-sunny-picnic',
    title: "Pip's Sunny Picnic",
    hebrewTitle: 'הפיקניק השמשי של פיפ',
    levelLabel: 'Starter Story · 4 Pages',
    coverImage: './src/assets/images/story_picnic_cover_1797094042950.jpg',
    accentColor: '#0D9488',
    surfaceBg: '#CCFBF1',
    rewardStars: 2,
    pages: [
      {
        id: 'picnic-1',
        sentence: 'Pip the green dragon sits on a red mat.',
        hebrewTranslation: 'פיפ הדרקון הירוק יושב על מחצלת אדומה.',
        spotlightWord: 'green',
        sceneTokens: ['green', 'sit', 'red'],
        accentBg: '#ECFDF5',
      },
      {
        id: 'picnic-2',
        sentence: 'A happy orange cat comes to play.',
        hebrewTranslation: 'חתול כתום ושמח בא לשחק.',
        spotlightWord: 'cat',
        sceneTokens: ['cat', 'orange', 'sun'],
        accentBg: '#FFF7ED',
      },
      {
        id: 'picnic-3',
        sentence: 'The brown dog brings one big red apple.',
        hebrewTranslation: 'הכלב החום מביא תפוח אדום וגדול.',
        spotlightWord: 'apple',
        sceneTokens: ['dog', 'one', 'apple'],
        accentBg: '#FEF2F2',
      },
      {
        id: 'picnic-4',
        sentence: 'Pip, cat, and dog smile in the warm sun!',
        hebrewTranslation: 'פיפ, החתול והכלב מחייכים בשמש החמימה!',
        spotlightWord: 'sun',
        sceneTokens: ['sun', 'cat', 'dog'],
        accentBg: '#FEFCE8',
      },
    ],
    quiz: [
      {
        id: 'picnic-q1',
        prompt: 'Who brings a big red apple?',
        hebrewHint: 'מי מביא תפוח אדום וגדול?',
        options: [
          { id: 'dog', label: 'dog', visualId: 'dog' },
          { id: 'fish', label: 'fish', visualId: 'fish' },
          { id: 'bird', label: 'bird', visualId: 'bird' },
        ],
        correctOptionId: 'dog',
      },
      {
        id: 'picnic-q2',
        prompt: 'What color is Pip the dragon?',
        hebrewHint: 'באיזה צבע הדרקון פיפ?',
        options: [
          { id: 'green', label: 'green', visualId: 'green' },
          { id: 'blue', label: 'blue', visualId: 'blue' },
          { id: 'pink', label: 'pink', visualId: 'pink' },
        ],
        correctOptionId: 'green',
      },
    ],
  },
  {
    id: 'ollies-missing-hat',
    title: "Ollie's Missing Hat",
    hebrewTitle: 'הכובע האבוד של אולי',
    levelLabel: 'Starter Story · 4 Pages',
    coverImage: './src/assets/images/story_owl_hat_1797094043592.jpg',
    accentColor: '#D97706',
    surfaceBg: '#FEF3C7',
    rewardStars: 2,
    pages: [
      {
        id: 'owl-1',
        sentence: 'Ollie the owl looks down from the treehouse.',
        hebrewTranslation: 'אולי הינשוף מביט למטה מבית העץ.',
        spotlightWord: 'owl',
        sceneTokens: ['bird', 'sun', 'map'],
        accentBg: '#FFFBEB',
      },
      {
        id: 'owl-2',
        sentence: 'Where is my favorite red hat today?',
        hebrewTranslation: 'איפה הכובע האדום האהוב שלי היום?',
        spotlightWord: 'hat',
        sceneTokens: ['hat', 'red', 'bag'],
        accentBg: '#FEF2F2',
      },
      {
        id: 'owl-3',
        sentence: 'He sees a blue ball and a green book.',
        hebrewTranslation: 'הוא רואה כדור כחול וספר ירוק.',
        spotlightWord: 'book',
        sceneTokens: ['blue', 'ball', 'book'],
        accentBg: '#EFF6FF',
      },
      {
        id: 'owl-4',
        sentence: 'Look! The red hat sits right next to the book!',
        hebrewTranslation: 'הנה! הכובע האדום מונח ממש ליד הספר!',
        spotlightWord: 'ball',
        sceneTokens: ['hat', 'book', 'ball'],
        accentBg: '#ECFDF5',
      },
    ],
    quiz: [
      {
        id: 'owl-q1',
        prompt: 'What is Ollie looking for?',
        hebrewHint: 'מה אולי מחפש?',
        options: [
          { id: 'hat', label: 'hat', visualId: 'hat' },
          { id: 'pen', label: 'pen', visualId: 'pen' },
          { id: 'box', label: 'box', visualId: 'box' },
        ],
        correctOptionId: 'hat',
      },
      {
        id: 'owl-q2',
        prompt: 'What color is the ball on the grass?',
        hebrewHint: 'באיזה צבע הכדור על הדשא?',
        options: [
          { id: 'blue', label: 'blue', visualId: 'blue' },
          { id: 'yellow', label: 'yellow', visualId: 'yellow' },
          { id: 'black', label: 'black', visualId: 'black' },
        ],
        correctOptionId: 'blue',
      },
    ],
  },
  {
    id: 'day-at-coral-cove',
    title: 'A Day at Coral Cove',
    hebrewTitle: 'יום במפרץ האלמוגים',
    levelLabel: 'Starter Story · 4 Pages',
    coverImage: './src/assets/images/story_coral_cove_1797094043429.jpg',
    accentColor: '#0284C7',
    surfaceBg: '#E0F2FE',
    rewardStars: 2,
    pages: [
      {
        id: 'cove-1',
        sentence: 'Sunny the puppy runs fast on the warm sand.',
        hebrewTranslation: 'סאני הגור רץ מהר על החול החמים.',
        spotlightWord: 'run',
        sceneTokens: ['dog', 'run', 'sun'],
        accentBg: '#FEFCE8',
      },
      {
        id: 'cove-2',
        sentence: 'A green frog hops up and waves hello!',
        hebrewTranslation: 'צפרדע ירוקה מנתרת למעלה ומנופפת לשלום!',
        spotlightWord: 'frog',
        sceneTokens: ['frog', 'green', 'hop'],
        accentBg: '#ECFDF5',
      },
      {
        id: 'cove-3',
        sentence: 'One bright blue fish jumps in the water.',
        hebrewTranslation: 'דג כחול ובהיר קופץ בתוך המים.',
        spotlightWord: 'fish',
        sceneTokens: ['fish', 'blue', 'jump'],
        accentBg: '#EFF6FF',
      },
      {
        id: 'cove-4',
        sentence: 'Three friends swim, sing, and clap together!',
        hebrewTranslation: 'שלושה חברים שוחים, שרים ומוחאים כפיים יחד!',
        spotlightWord: 'swim',
        sceneTokens: ['three', 'swim', 'clap'],
        accentBg: '#F0F9FF',
      },
    ],
    quiz: [
      {
        id: 'cove-q1',
        prompt: 'Which friend hops on a green leaf?',
        hebrewHint: 'איזה חבר מנתר על עלה ירוק?',
        options: [
          { id: 'frog', label: 'frog', visualId: 'frog' },
          { id: 'lion', label: 'lion', visualId: 'lion' },
          { id: 'cow', label: 'cow', visualId: 'cow' },
        ],
        correctOptionId: 'frog',
      },
      {
        id: 'cove-q2',
        prompt: 'How many friends play at Coral Cove?',
        hebrewHint: 'כמה חברים משחקים במפרץ האלמוגים?',
        options: [
          { id: 'three', label: 'three', visualId: 'three' },
          { id: 'ten', label: 'ten', visualId: 'ten' },
          { id: 'one', label: 'one', visualId: 'one' },
        ],
        correctOptionId: 'three',
      },
    ],
  },
];

export interface StoryWordToken {
  display: string;
  cleanWord: string;
}

export function tokenizeStorySentence(sentence: string): StoryWordToken[] {
  return sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => ({
      display: raw,
      cleanWord: raw.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, ''),
    }));
}

export function applyStoryCompletionToProgress(
  progress: ProgressState,
  storyId: string,
  learnedWords: string[] = []
): {
  nextProgress: ProgressState;
  starsAwarded: number;
  newlyUnlockedBadges: string[];
} {
  const story = STORYBOOKS_DATA.find((s) => s.id === storyId);
  const starsAwarded = story?.rewardStars ?? 2;
  const nextTotalStars = progress.totalStars + starsAwarded;
  const nextBalance = progress.starBalance + starsAwarded;

  const completedStoryIds = progress.stories.completedStoryIds.includes(storyId)
    ? progress.stories.completedStoryIds
    : [...progress.stories.completedStoryIds, storyId];

  const masteredWordSet = new Set(progress.masteredWords);
  for (const w of learnedWords) {
    const normalized = w.trim().toLowerCase();
    if (normalized) masteredWordSet.add(normalized);
  }

  const badgeSet = new Set(progress.unlockedBadges);
  const newlyUnlockedBadges: string[] = [];

  if (!badgeSet.has('story-explorer')) {
    badgeSet.add('story-explorer');
    newlyUnlockedBadges.push('story-explorer');
  }
  if (nextTotalStars >= 15 && !badgeSet.has('island-champion')) {
    badgeSet.add('island-champion');
    newlyUnlockedBadges.push('island-champion');
  }
  if (masteredWordSet.size >= 8 && !badgeSet.has('word-collector')) {
    badgeSet.add('word-collector');
    newlyUnlockedBadges.push('word-collector');
  }

  const nextProgress: ProgressState = {
    ...progress,
    totalStars: nextTotalStars,
    starBalance: nextBalance,
    masteredWords: Array.from(masteredWordSet),
    unlockedBadges: Array.from(badgeSet),
    stories: {
      completedStoryIds,
      totalStoriesRead: progress.stories.totalStoriesRead + 1,
    },
    missions: applyMissionDelta(progress.missions, {
      stars: starsAwarded,
    }),
  };

  return {
    nextProgress,
    starsAwarded,
    newlyUnlockedBadges,
  };
}
