import { DifficultyMode } from '../types/game';
import { createRng, shuffleArray } from './engine';

export type ShortVowel = 'a' | 'e' | 'i' | 'o' | 'u';

export interface CvcWordDef {
  id: string;
  word: string;
  letters: [string, string, string];
  vowel: ShortVowel;
  hebrewLabel: string;
  visualId: string;
  phonemeCue: string;
}

export const ROCKET_WORDS_PER_ROUND = 6;

export const CVC_WORDS: CvcWordDef[] = [
  // Short -a-
  { id: 'cat', word: 'cat', letters: ['c', 'a', 't'], vowel: 'a', hebrewLabel: 'חתול', visualId: 'cat', phonemeCue: 'c · a · t' },
  { id: 'hat', word: 'hat', letters: ['h', 'a', 't'], vowel: 'a', hebrewLabel: 'כובע', visualId: 'hat', phonemeCue: 'h · a · t' },
  { id: 'bat', word: 'bat', letters: ['b', 'a', 't'], vowel: 'a', hebrewLabel: 'עטלף', visualId: 'bat', phonemeCue: 'b · a · t' },
  { id: 'map', word: 'map', letters: ['m', 'a', 'p'], vowel: 'a', hebrewLabel: 'מפה', visualId: 'map', phonemeCue: 'm · a · p' },
  { id: 'bag', word: 'bag', letters: ['b', 'a', 'g'], vowel: 'a', hebrewLabel: 'תיק', visualId: 'bag', phonemeCue: 'b · a · g' },
  { id: 'jam', word: 'jam', letters: ['j', 'a', 'm'], vowel: 'a', hebrewLabel: 'ריבה', visualId: 'jam', phonemeCue: 'j · a · m' },
  { id: 'van', word: 'van', letters: ['v', 'a', 'n'], vowel: 'a', hebrewLabel: 'מסחרית', visualId: 'van', phonemeCue: 'v · a · n' },

  // Short -e-
  { id: 'pen', word: 'pen', letters: ['p', 'e', 'n'], vowel: 'e', hebrewLabel: 'עט', visualId: 'pen', phonemeCue: 'p · e · n' },
  { id: 'ten', word: 'ten', letters: ['t', 'e', 'n'], vowel: 'e', hebrewLabel: 'עשר', visualId: 'ten', phonemeCue: 't · e · n' },
  { id: 'bed', word: 'bed', letters: ['b', 'e', 'd'], vowel: 'e', hebrewLabel: 'מיטה', visualId: 'bed', phonemeCue: 'b · e · d' },
  { id: 'red', word: 'red', letters: ['r', 'e', 'd'], vowel: 'e', hebrewLabel: 'אדום', visualId: 'red', phonemeCue: 'r · e · d' },
  { id: 'net', word: 'net', letters: ['n', 'e', 't'], vowel: 'e', hebrewLabel: 'רשת', visualId: 'net', phonemeCue: 'n · e · t' },

  // Short -i-
  { id: 'pig', word: 'pig', letters: ['p', 'i', 'g'], vowel: 'i', hebrewLabel: 'חזיר', visualId: 'pig', phonemeCue: 'p · i · g' },
  { id: 'sit', word: 'sit', letters: ['s', 'i', 't'], vowel: 'i', hebrewLabel: 'לשבת', visualId: 'sit', phonemeCue: 's · i · t' },
  { id: 'six', word: 'six', letters: ['s', 'i', 'x'], vowel: 'i', hebrewLabel: 'שש', visualId: 'six', phonemeCue: 's · i · x' },

  // Short -o-
  { id: 'dog', word: 'dog', letters: ['d', 'o', 'g'], vowel: 'o', hebrewLabel: 'כלב', visualId: 'dog', phonemeCue: 'd · o · g' },
  { id: 'box', word: 'box', letters: ['b', 'o', 'x'], vowel: 'o', hebrewLabel: 'קופסה', visualId: 'box', phonemeCue: 'b · o · x' },
  { id: 'hop', word: 'hop', letters: ['h', 'o', 'p'], vowel: 'o', hebrewLabel: 'לנתר', visualId: 'hop', phonemeCue: 'h · o · p' },
  { id: 'fox', word: 'fox', letters: ['f', 'o', 'x'], vowel: 'o', hebrewLabel: 'שועל', visualId: 'fox', phonemeCue: 'f · o · x' },

  // Short -u-
  { id: 'sun', word: 'sun', letters: ['s', 'u', 'n'], vowel: 'u', hebrewLabel: 'שמש', visualId: 'sun', phonemeCue: 's · u · n' },
  { id: 'run', word: 'run', letters: ['r', 'u', 'n'], vowel: 'u', hebrewLabel: 'לרוץ', visualId: 'run', phonemeCue: 'r · u · n' },
  { id: 'cup', word: 'cup', letters: ['c', 'u', 'p'], vowel: 'u', hebrewLabel: 'כוס', visualId: 'cup', phonemeCue: 'c · u · p' },
  { id: 'bug', word: 'bug', letters: ['b', 'u', 'g'], vowel: 'u', hebrewLabel: 'חיפושית', visualId: 'bug', phonemeCue: 'b · u · g' },
  { id: 'bus', word: 'bus', letters: ['b', 'u', 's'], vowel: 'u', hebrewLabel: 'אוטובוס', visualId: 'bus', phonemeCue: 'b · u · s' },
];

// Additional valid CVC words recognized in Free Blend Lab
const EXTRA_LAB_WORDS: Record<string, { hebrewLabel: string; visualId: string }> = {
  pan: { hebrewLabel: 'מחבת', visualId: 'pan' },
  man: { hebrewLabel: 'איש', visualId: 'man' },
  fan: { hebrewLabel: 'מאוורר', visualId: 'fan' },
  rat: { hebrewLabel: 'עכבר', visualId: 'rat' },
  mat: { hebrewLabel: 'שטיחון', visualId: 'rug' },
  pat: { hebrewLabel: 'לטפוח', visualId: 'clap' },
  sad: { hebrewLabel: 'עצוב', visualId: 'water' },
  bad: { hebrewLabel: 'לא טוב', visualId: 'box' },
  dad: { hebrewLabel: 'אבא', visualId: 'man' },
  mad: { hebrewLabel: 'כועס', visualId: 'lion' },
  pet: { hebrewLabel: 'חיית מחמד', visualId: 'dog' },
  set: { hebrewLabel: 'לסדר', visualId: 'desk' },
  met: { hebrewLabel: 'פגש', visualId: 'clap' },
  fed: { hebrewLabel: 'האכיל', visualId: 'apple' },
  big: { hebrewLabel: 'גדול', visualId: 'lion' },
  dig: { hebrewLabel: 'לחפור', visualId: 'map' },
  fin: { hebrewLabel: 'סנפיר', visualId: 'fish' },
  pin: { hebrewLabel: 'סיכה', visualId: 'pen' },
  bin: { hebrewLabel: 'פח', visualId: 'box' },
  fit: { hebrewLabel: 'מתאים', visualId: 'run' },
  hit: { hebrewLabel: 'להכות', visualId: 'ball' },
  hot: { hebrewLabel: 'חם', visualId: 'sun' },
  pot: { hebrewLabel: 'סיר', visualId: 'pot' },
  top: { hebrewLabel: 'סביבון / למעלה', visualId: 'top' },
  mop: { hebrewLabel: 'מגב', visualId: 'water' },
  pop: { hebrewLabel: 'לפוצץ', visualId: 'ball' },
  dot: { hebrewLabel: 'נקודה', visualId: 'red' },
  hug: { hebrewLabel: 'חיבוק', visualId: 'cat' },
  rug: { hebrewLabel: 'שטיח', visualId: 'rug' },
  mug: { hebrewLabel: 'ספל', visualId: 'mug' },
  nut: { hebrewLabel: 'אגוז', visualId: 'nut' },
  fun: { hebrewLabel: 'כיף', visualId: 'kite' },
  bun: { hebrewLabel: 'לחמנייה', visualId: 'apple' },
  hut: { hebrewLabel: 'בקתה', visualId: 'bed' },
  cut: { hebrewLabel: 'לחתוך', visualId: 'pen' },
  rub: { hebrewLabel: 'לשפשף', visualId: 'clap' },
};

export const LAB_ONSETS = ['b', 'c', 'd', 'f', 'h', 'm', 'p', 'r', 's'] as const;
export const LAB_VOWELS: ShortVowel[] = ['a', 'e', 'i', 'o', 'u'];
export const LAB_CODAS = ['t', 'n', 'g', 'p', 'd', 'x'] as const;

export interface PhonicsRocketQuestion {
  wordDef: CvcWordDef;
  tileBank: string[];
}

export interface RocketTileOption {
  id: string;
  letter: string;
}

const ALL_CONSONANTS = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'm', 'n', 'p', 'r', 's', 't', 'v', 'x'];
const ALL_VOWELS: ShortVowel[] = ['a', 'e', 'i', 'o', 'u'];

export function buildRocketTileBank(
  wordDef: CvcWordDef,
  difficulty: DifficultyMode,
  rng: () => number
): string[] {
  const targetLetters = [...wordDef.letters];
  const bankCount = difficulty === 'challenge' ? 7 : 6;

  // Include 1 contrasting vowel and contrasting consonants (no confusing duplicates with target unless needed)
  const used = new Set(targetLetters);
  const vowelDistractors = shuffleArray(
    ALL_VOWELS.filter((v) => !used.has(v)),
    rng
  );
  const consonantDistractors = shuffleArray(
    ALL_CONSONANTS.filter((c) => !used.has(c)),
    rng
  );

  const extras: string[] = [];
  if (vowelDistractors.length > 0) {
    extras.push(vowelDistractors[0]);
  }
  for (const c of consonantDistractors) {
    if (targetLetters.length + extras.length >= bankCount) break;
    extras.push(c);
  }

  return shuffleArray([...targetLetters, ...extras], rng);
}

export function generatePhonicsRocketRound(
  difficulty: DifficultyMode,
  seed?: number
): PhonicsRocketQuestion[] {
  const rng = createRng(seed);
  // Balance short vowels across the 6-word round for gentle variety
  const byVowel: ShortVowel[] = ['a', 'e', 'i', 'o', 'u'];
  const picked: CvcWordDef[] = [];
  const usedIds = new Set<string>();

  for (const v of shuffleArray(byVowel, rng)) {
    const candidates = shuffleArray(
      CVC_WORDS.filter((w) => w.vowel === v && !usedIds.has(w.id)),
      rng
    );
    if (candidates[0]) {
      picked.push(candidates[0]);
      usedIds.add(candidates[0].id);
    }
  }

  const remaining = shuffleArray(
    CVC_WORDS.filter((w) => !usedIds.has(w.id)),
    rng
  );
  while (picked.length < ROCKET_WORDS_PER_ROUND && remaining.length > 0) {
    const next = remaining.shift()!;
    picked.push(next);
    usedIds.add(next.id);
  }

  return shuffleArray(picked, rng).map((wordDef) => ({
    wordDef,
    tileBank: buildRocketTileBank(wordDef, difficulty, rng),
  }));
}

export function evaluateRocketBlend(
  targetWord: string,
  slots: (string | null)[]
): {
  isComplete: boolean;
  isCorrect: boolean;
  builtWord: string;
  wrongIndices: number[];
} {
  const targetChars = targetWord.toLowerCase().split('');
  const isComplete =
    slots.length === 3 && slots.every((s) => typeof s === 'string' && s.length === 1);
  const builtWord = slots.map((s) => (s ?? '_').toLowerCase()).join('');

  if (!isComplete) {
    return { isComplete: false, isCorrect: false, builtWord, wrongIndices: [] };
  }

  const wrongIndices: number[] = [];
  targetChars.forEach((ch, idx) => {
    if ((slots[idx] ?? '').toLowerCase() !== ch) {
      wrongIndices.push(idx);
    }
  });

  return {
    isComplete: true,
    isCorrect: wrongIndices.length === 0,
    builtWord,
    wrongIndices,
  };
}

export function lookupLabCvcWord(slots: (string | null)[]): {
  isValidWord: boolean;
  word: string;
  hebrewLabel?: string;
  visualId?: string;
} {
  if (slots.length !== 3 || slots.some((s) => !s)) {
    return { isValidWord: false, word: '' };
  }
  const word = slots.map((s) => s!.toLowerCase()).join('');
  const primary = CVC_WORDS.find((w) => w.word === word);
  if (primary) {
    return {
      isValidWord: true,
      word: primary.word,
      hebrewLabel: primary.hebrewLabel,
      visualId: primary.visualId,
    };
  }
  const extra = EXTRA_LAB_WORDS[word];
  if (extra) {
    return {
      isValidWord: true,
      word,
      hebrewLabel: extra.hebrewLabel,
      visualId: extra.visualId,
    };
  }
  return { isValidWord: false, word };
}

export function calculateRocketRoundResult(
  mistakes: number,
  bestCombo: number
): { earnedStars: number; bonusStars: number } {
  const earnedStars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
  const bonusStars = bestCombo >= 5 ? 2 : bestCombo >= 3 ? 1 : 0;
  return { earnedStars, bonusStars };
}
