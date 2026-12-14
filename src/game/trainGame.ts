import { createRng, shuffleArray } from './engine';

export const ALPHABET_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const TRAIN_STAGES_PER_ROUND = 6;

export type TrainPuzzleKind = 'order-train' | 'missing-bridge';

export interface TrainTileChoice {
  id: string;
  letter: string;
}

export interface TrainPuzzle {
  id: string;
  stageIndex: number;
  kind: TrainPuzzleKind;
  useLowercase: boolean;
  promptTitle: string;
  hebrewCue: string;
  sequence: string[];
  prefilledMask: boolean[];
  choices: TrainTileChoice[];
  hintText: string;
}

function formatLetter(upper: string, useLowercase: boolean): string {
  return useLowercase ? upper.toLowerCase() : upper.toUpperCase();
}

export function generateTrainRound(
  difficulty: 'easy' | 'challenge' = 'easy',
  seed?: number
): TrainPuzzle[] {
  const rng = createRng(seed);
  const puzzles: TrainPuzzle[] = [];

  for (let i = 0; i < TRAIN_STAGES_PER_ROUND; i++) {
    const isBridge = i % 2 === 1;
    const useLowercase = i === 3 || (difficulty === 'challenge' && i === 5);

    // Gentle step-up in sequence length: 3 -> 4 -> 4 -> 4 -> 5 -> 5
    const length =
      i === 0 ? 3 : i < 4 ? (difficulty === 'challenge' ? 4 : 4) : 5;
    const maxStart = ALPHABET_UPPER.length - length;
    // Start earlier in A-Z for stage 0-1, vary cleanly across the rest
    const startLimit = i <= 1 ? Math.min(12, maxStart) : maxStart;
    const startIdx = Math.floor(rng() * (startLimit + 1));

    const sequence = ALPHABET_UPPER.slice(startIdx, startIdx + length).map((ch) =>
      formatLetter(ch, useLowercase)
    );

    if (!isBridge) {
      const choices = shuffleArray(
        sequence.map((letter, idx) => ({
          id: `car-${i}-${idx}-${letter}`,
          letter,
        })),
        rng
      );

      // Avoid accidentally dealing already-sorted cards when length >= 3
      if (
        choices.length >= 3 &&
        choices.every((c, idx) => c.letter === sequence[idx])
      ) {
        [choices[0], choices[1]] = [choices[1], choices[0]];
      }

      puzzles.push({
        id: `train-${i}`,
        stageIndex: i,
        kind: 'order-train',
        useLowercase,
        promptTitle: 'Load the train cars in A–Z order!',
        hebrewCue: 'סדרו את קרונות הרכבת לפי סדר ה-ABC',
        sequence,
        prefilledMask: sequence.map(() => false),
        choices,
        hintText: `Start with "${sequence[0]}" and follow the alphabet to "${sequence[sequence.length - 1]}".`,
      });
    } else {
      // Missing Letter Bridge: 1 gap early, 2 gaps later
      const missingCount = i >= 3 || difficulty === 'challenge' ? 2 : 1;
      const candidateIndices = sequence
        .map((_, idx) => idx)
        .filter((idx) => idx > 0); // Keep first stepping stone anchored so kids have context
      const missingIndices = shuffleArray(candidateIndices, rng).slice(
        0,
        missingCount
      );
      const prefilledMask = sequence.map(
        (_, idx) => !missingIndices.includes(idx)
      );

      const requiredLetters = sequence.filter((_, idx) => !prefilledMask[idx]);
      const distractorPool = ALPHABET_UPPER.map((ch) =>
        formatLetter(ch, useLowercase)
      ).filter((ch) => !sequence.includes(ch));
      const distractors = shuffleArray(distractorPool, rng).slice(0, 2);

      const choices = shuffleArray(
        [...requiredLetters, ...distractors].map((letter, idx) => ({
          id: `stone-${i}-${idx}-${letter}`,
          letter,
        })),
        rng
      );

      puzzles.push({
        id: `bridge-${i}`,
        stageIndex: i,
        kind: 'missing-bridge',
        useLowercase,
        promptTitle: 'Fill the missing stepping stones on the bridge!',
        hebrewCue: 'השלימו את האותיות החסרות בגשר',
        sequence,
        prefilledMask,
        choices,
        hintText: `Look at "${sequence[0]}" — count forward along the A–Z path!`,
      });
    }
  }

  return puzzles;
}

export function createInitialSlots(puzzle: TrainPuzzle): (string | null)[] {
  return puzzle.sequence.map((letter, idx) =>
    puzzle.prefilledMask[idx] ? letter : null
  );
}

export function evaluateTrainPick(
  puzzle: TrainPuzzle,
  currentSlots: (string | null)[],
  pickedLetter: string
): {
  isCorrect: boolean;
  targetIndex: number;
  nextSlots: (string | null)[];
  puzzleComplete: boolean;
} {
  const targetIndex = currentSlots.findIndex((val) => val === null);
  if (targetIndex === -1) {
    return {
      isCorrect: false,
      targetIndex: -1,
      nextSlots: currentSlots,
      puzzleComplete: true,
    };
  }

  const expected = puzzle.sequence[targetIndex];
  if (pickedLetter !== expected) {
    return {
      isCorrect: false,
      targetIndex,
      nextSlots: currentSlots,
      puzzleComplete: false,
    };
  }

  const nextSlots = [...currentSlots];
  nextSlots[targetIndex] = pickedLetter;
  const puzzleComplete = nextSlots.every((val) => val !== null);

  return {
    isCorrect: true,
    targetIndex,
    nextSlots,
    puzzleComplete,
  };
}

export function calculateTrainRoundResult(
  mistakes: number,
  maxCombo: number
): { earnedStars: number; bonusStars: number } {
  const earnedStars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
  const bonusStars = maxCombo >= 6 ? 2 : maxCombo >= 3 ? 1 : 0;
  return { earnedStars, bonusStars };
}
