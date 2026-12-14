import { LETTERS_DATA, VOCAB_ITEMS } from '../data/curriculum';
import { GameSettings, MemoryMode, MemoryPairCount } from '../types/game';
import {
  createRng,
  getFilteredLetters,
  getFilteredVocab,
  shuffleArray,
} from './engine';

export interface MemoryCard {
  id: string;
  pairId: string;
  faceType: 'letter' | 'visual' | 'word';
  primaryText?: string;
  visualId?: string;
  speakText: string;
  singleLetterOnly?: boolean;
  hebrewCue?: string;
}

export function generateMemoryDeck(
  mode: MemoryMode,
  pairCount: MemoryPairCount,
  settings: GameSettings,
  seed?: number
): MemoryCard[] {
  const rng = createRng(seed);
  const cards: MemoryCard[] = [];

  if (mode === 'letter-picture') {
    const filtered = getFilteredLetters(settings);
    const basePool =
      filtered.length >= pairCount ? filtered : LETTERS_DATA;
    const chosen = shuffleArray(basePool, rng).slice(0, pairCount);

    chosen.forEach((item) => {
      const pairId = `lp-${item.upper}`;
      cards.push({
        id: `${pairId}-a`,
        pairId,
        faceType: 'letter',
        primaryText: `${item.upper} ${item.lower}`,
        speakText: item.upper,
        singleLetterOnly: true,
        hebrewCue: item.hebrewHint,
      });
      cards.push({
        id: `${pairId}-b`,
        pairId,
        faceType: 'visual',
        primaryText: item.anchorWord,
        visualId: item.anchorVisualId,
        speakText: item.anchorWord,
      });
    });

    return shuffleArray(cards, rng);
  }

  if (mode === 'big-small') {
    const filtered = getFilteredLetters(settings);
    const basePool =
      filtered.length >= pairCount ? filtered : LETTERS_DATA;
    const chosen = shuffleArray(basePool, rng).slice(0, pairCount);

    chosen.forEach((item) => {
      const pairId = `bs-${item.upper}`;
      cards.push({
        id: `${pairId}-upper`,
        pairId,
        faceType: 'letter',
        primaryText: item.upper,
        speakText: item.upper,
        singleLetterOnly: true,
      });
      cards.push({
        id: `${pairId}-lower`,
        pairId,
        faceType: 'letter',
        primaryText: item.lower,
        speakText: item.upper,
        singleLetterOnly: true,
      });
    });

    return shuffleArray(cards, rng);
  }

  // 'word-picture'
  const filteredVocab = getFilteredVocab(settings);
  const baseVocab =
    filteredVocab.length >= pairCount ? filteredVocab : VOCAB_ITEMS;
  const chosenVocab = shuffleArray(baseVocab, rng).slice(0, pairCount);

  chosenVocab.forEach((item) => {
    const pairId = `wp-${item.id}`;
    cards.push({
      id: `${pairId}-word`,
      pairId,
      faceType: 'word',
      primaryText: item.word,
      speakText: item.word,
      hebrewCue: item.hebrewLabel,
    });
    cards.push({
      id: `${pairId}-pic`,
      pairId,
      faceType: 'visual',
      visualId: item.visualId,
      speakText: item.word,
    });
  });

  return shuffleArray(cards, rng);
}

export function evaluateMemoryPair(
  cardA: MemoryCard,
  cardB: MemoryCard
): boolean {
  return cardA.id !== cardB.id && cardA.pairId === cardB.pairId;
}

export function calculateMemoryRoundResult(
  pairCount: MemoryPairCount,
  moves: number,
  maxStreak: number
): { earnedStars: number; bonusStars: number } {
  const earnedStars =
    moves <= Math.ceil(pairCount * 1.65)
      ? 3
      : moves <= Math.ceil(pairCount * 2.4)
        ? 2
        : 1;
  const bonusStars = maxStreak >= 3 ? 1 : 0;
  return { earnedStars, bonusStars };
}
