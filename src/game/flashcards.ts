import { LETTERS_DATA, VOCAB_ITEMS } from '../data/curriculum';
import { ProgressState, VocabCategory } from '../types/game';

export type FlashcardDeckFilter =
  | 'all-letters'
  | VocabCategory
  | 'practice-focus';

export interface FlashcardItem {
  id: string;
  kind: 'letter' | 'word';
  primaryTitle: string;
  secondarySubtitle: string;
  hebrewLabel: string;
  visualId: string;
  speechText: string;
  singleLetterOnly?: boolean;
}

export const FLASHCARD_DECK_OPTIONS: {
  id: FlashcardDeckFilter;
  label: string;
  hebrewLabel: string;
}[] = [
  { id: 'all-letters', label: 'A–Z Letters (26)', hebrewLabel: 'אותיות A–Z' },
  { id: 'animals', label: 'Animals', hebrewLabel: 'חיות' },
  { id: 'colors', label: 'Colors', hebrewLabel: 'צבעים' },
  { id: 'school', label: 'School & Home', hebrewLabel: 'בית ספר ובית' },
  { id: 'numbers', label: 'Numbers', hebrewLabel: 'מספרים' },
  { id: 'actions', label: 'Actions', hebrewLabel: 'פעולות' },
  {
    id: 'practice-focus',
    label: 'Practice Focus',
    hebrewLabel: 'חיזוק אישי',
  },
];

export function buildFlashcardDeck(
  filter: FlashcardDeckFilter,
  progress: ProgressState
): FlashcardItem[] {
  if (filter === 'all-letters') {
    return [...LETTERS_DATA]
      .sort((a, b) => a.upper.localeCompare(b.upper))
      .map((item) => ({
        id: `letter-${item.upper}`,
        kind: 'letter',
        primaryTitle: `${item.upper} ${item.lower}`,
        secondarySubtitle: item.anchorWord,
        hebrewLabel: item.hebrewHint,
        visualId: item.anchorVisualId,
        speechText: item.upper,
        singleLetterOnly: true,
      }));
  }

  if (filter === 'practice-focus') {
    const masteredLetters = new Set(progress.masteredLetters);
    const masteredWords = new Set(
      progress.masteredWords.map((w) => w.toLowerCase())
    );

    const remainingLetters = [...LETTERS_DATA]
      .sort((a, b) => a.upper.localeCompare(b.upper))
      .filter((l) => !masteredLetters.has(l.upper))
      .slice(0, 6)
      .map<FlashcardItem>((item) => ({
        id: `focus-letter-${item.upper}`,
        kind: 'letter',
        primaryTitle: `${item.upper} ${item.lower}`,
        secondarySubtitle: item.anchorWord,
        hebrewLabel: item.hebrewHint,
        visualId: item.anchorVisualId,
        speechText: item.upper,
        singleLetterOnly: true,
      }));

    const remainingWords = VOCAB_ITEMS.filter(
      (v) => !masteredWords.has(v.word.toLowerCase())
    )
      .slice(0, 12 - remainingLetters.length)
      .map<FlashcardItem>((item) => ({
        id: `focus-word-${item.id}`,
        kind: 'word',
        primaryTitle: item.word,
        secondarySubtitle: `${item.initialLetter} · ${item.category}`,
        hebrewLabel: item.hebrewLabel,
        visualId: item.visualId,
        speechText: item.word,
      }));

    const combined = [...remainingLetters, ...remainingWords];
    if (combined.length > 0) {
      return combined;
    }

    // Fallback when everything is mastered: favorite starter pack
    return VOCAB_ITEMS.slice(0, 12).map((item) => ({
      id: `review-word-${item.id}`,
      kind: 'word',
      primaryTitle: item.word,
      secondarySubtitle: item.category,
      hebrewLabel: item.hebrewLabel,
      visualId: item.visualId,
      speechText: item.word,
    }));
  }

  return VOCAB_ITEMS.filter((item) => item.category === filter).map((item) => ({
    id: `word-${item.id}`,
    kind: 'word',
    primaryTitle: item.word,
    secondarySubtitle: `Starts with ${item.initialLetter}`,
    hebrewLabel: item.hebrewLabel,
    visualId: item.visualId,
    speechText: item.word,
  }));
}
