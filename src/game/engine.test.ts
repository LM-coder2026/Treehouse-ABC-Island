import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  QUESTIONS_PER_ROUND,
  applyRoundResultToProgress,
  calculateRoundStars,
  evaluateChoiceAnswer,
  evaluateSentenceAttempt,
  evaluateSpellingAttempt,
  generateRoundQuestions,
  getFilteredLetters,
  getFilteredVocab,
} from './engine';
import { StationId } from '../types/game';

test('letter group filtering returns expected groups', () => {
  const all = getFilteredLetters(DEFAULT_SETTINGS);
  assert.equal(all.length, 26);

  const g1 = getFilteredLetters({ ...DEFAULT_SETTINGS, letterGroup: 'group1' });
  assert.equal(g1.length, 8);
  assert.ok(g1.every((l) => l.group === 'group1'));

  const custom = getFilteredLetters({
    ...DEFAULT_SETTINGS,
    letterGroup: 'custom',
    customLetters: ['A', 'M', 'S', 'T'],
  });
  assert.equal(custom.length, 4);
});

test('vocab category filtering respects selected categories', () => {
  const onlyColors = getFilteredVocab({
    ...DEFAULT_SETTINGS,
    enabledCategories: ['colors'],
  });
  assert.ok(onlyColors.length >= 4);
  assert.ok(onlyColors.every((v) => v.category === 'colors'));
});

test('generates 6 valid questions for every station in easy and challenge mode', () => {
  const stations: StationId[] = [
    'letters',
    'phonology',
    'vocabulary',
    'listening',
    'spelling',
    'sentences',
    'mix',
  ];

  for (const station of stations) {
    for (const difficulty of ['easy', 'challenge'] as const) {
      const settings = { ...DEFAULT_SETTINGS, difficulty };
      const round = generateRoundQuestions(station, settings, 42);
      assert.equal(round.length, QUESTIONS_PER_ROUND);

      for (const q of round) {
        if (q.kind === 'choice') {
          const expectedCount = difficulty === 'challenge' ? 6 : 4;
          assert.equal(q.options.length, expectedCount);
          assert.ok(
            q.options.some((o) => o.id === q.correctOptionId),
            `Correct option missing in ${q.id}`
          );
          assert.equal(evaluateChoiceAnswer(q, q.correctOptionId).isCorrect, true);
        } else if (q.kind === 'spelling') {
          if (difficulty === 'easy') {
            assert.equal(q.prefilledIndices.length, 1);
          } else {
            assert.equal(q.prefilledIndices.length, 0);
          }
          // Every target letter not prefilled must appear in letterBank
          const needed = q.targetWord
            .split('')
            .filter((_, i) => !q.prefilledIndices.includes(i));
          const bankCopy = [...q.letterBank];
          for (const ch of needed) {
            const foundIdx = bankCopy.indexOf(ch);
            assert.ok(foundIdx >= 0, `Missing letter ${ch} in bank for ${q.targetWord}`);
            bankCopy.splice(foundIdx, 1);
          }
        } else {
          assert.equal(q.kind, 'sentence');
          assert.ok(q.targetWords.length >= 3);
          const expectedBankSize =
            difficulty === 'challenge' ? q.targetWords.length + 1 : q.targetWords.length;
          assert.equal(q.wordBank.length, expectedBankSize);
          for (const word of q.targetWords) {
            assert.ok(q.wordBank.includes(word), `Missing word ${word} in bank`);
          }
        }
      }
    }
  }
});

test('evaluateSpellingAttempt detects incomplete, wrong, and exact matches', () => {
  assert.deepEqual(evaluateSpellingAttempt('cat', ['c', null, 't']), {
    isComplete: false,
    isCorrect: false,
    wrongIndices: [],
  });

  assert.deepEqual(evaluateSpellingAttempt('cat', ['c', 'o', 't']), {
    isComplete: true,
    isCorrect: false,
    wrongIndices: [1],
  });

  assert.deepEqual(evaluateSpellingAttempt('cat', ['C', 'A', 'T']), {
    isComplete: true,
    isCorrect: true,
    wrongIndices: [],
  });
});

test('evaluateSentenceAttempt detects incomplete, wrong order, and exact sentence order', () => {
  assert.deepEqual(evaluateSentenceAttempt(['The', 'cat', 'can', 'jump'], ['The', null, 'can', 'jump']), {
    isComplete: false,
    isCorrect: false,
    wrongIndices: [],
  });

  assert.deepEqual(evaluateSentenceAttempt(['The', 'cat', 'can', 'jump'], ['The', 'can', 'cat', 'jump']), {
    isComplete: true,
    isCorrect: false,
    wrongIndices: [1, 2],
  });

  assert.deepEqual(evaluateSentenceAttempt(['The', 'cat', 'can', 'jump'], ['the', 'cat', 'can', 'jump']), {
    isComplete: true,
    isCorrect: true,
    wrongIndices: [],
  });
});

test('calculateRoundStars encourages learners with 1-3 stars', () => {
  assert.equal(calculateRoundStars(0, 6), 1);
  assert.equal(calculateRoundStars(2, 6), 1);
  assert.equal(calculateRoundStars(3, 6), 2);
  assert.equal(calculateRoundStars(5, 6), 2);
  assert.equal(calculateRoundStars(6, 6), 3);
});

test('applyRoundResultToProgress increments stars and unlocks badges', () => {
  const { nextProgress, newlyUnlockedBadges } = applyRoundResultToProgress(
    DEFAULT_PROGRESS,
    'letters',
    3,
    [
      { type: 'letter', value: 'A' },
      { type: 'letter', value: 'B' },
    ]
  );

  assert.equal(nextProgress.totalStars, 3);
  assert.equal(nextProgress.stations.letters.bestStars, 3);
  assert.equal(nextProgress.stations.letters.roundsCompleted, 1);
  assert.ok(newlyUnlockedBadges.includes('first-flight'));
  assert.ok(newlyUnlockedBadges.includes('letter-explorer'));
});

test('letters station speechText pronounces the target letter only once', () => {
  const round = generateRoundQuestions('letters', DEFAULT_SETTINGS, 7);
  for (const q of round) {
    assert.equal(q.kind, 'choice');
    const target = q.correctOptionId;
    const matches = q.speechText.match(new RegExp(`\\b${target}\\b`, 'gi')) ?? [];
    assert.equal(
      matches.length,
      1,
      `Expected target letter "${target}" once in "${q.speechText}"`
    );
    for (const opt of q.options) {
      assert.equal(opt.speakOnTap, opt.id);
    }
  }
});
