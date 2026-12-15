import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORYBOOKS_DATA,
  applyStoryCompletionToProgress,
  tokenizeStorySentence,
} from '../data/storybooks';
import { DEFAULT_PROGRESS } from './engine';
import { buildFlashcardDeck } from './flashcards';
import { givePetTreat, isFreeDailyTreatReady, playWithPet } from './pet';

test('storybooks catalog and sentence tokenizer work cleanly', () => {
  assert.equal(STORYBOOKS_DATA.length, 9);
  const threeQuizIds = new Set([
    'sunny-garden-helpers',
    'the-sweet-bakery',
    'cozy-bedtime-stars',
  ]);
  for (const book of STORYBOOKS_DATA) {
    assert.equal(book.pages.length, 4);
    assert.equal(book.quiz.length, threeQuizIds.has(book.id) ? 3 : 2);
    for (const q of book.quiz) {
      assert.ok(q.options.some((o) => o.id === q.correctOptionId));
    }
  }

  const tokens = tokenizeStorySentence('Look! The red hat sits!');
  assert.equal(tokens.length, 5);
  assert.equal(tokens[0].display, 'Look!');
  assert.equal(tokens[0].cleanWord, 'Look');
  assert.equal(tokens[4].cleanWord, 'sits');
});

test('applyStoryCompletionToProgress awards stars, words, and Story Explorer badge', () => {
  const res = applyStoryCompletionToProgress(
    DEFAULT_PROGRESS,
    'pips-sunny-picnic',
    ['green', 'cat', 'apple', 'sun']
  );
  assert.equal(res.starsAwarded, 2);
  assert.equal(res.nextProgress.totalStars, 2);
  assert.equal(res.nextProgress.starBalance, 2);
  assert.deepEqual(res.nextProgress.stories.completedStoryIds, [
    'pips-sunny-picnic',
  ]);
  assert.equal(res.nextProgress.stories.totalStoriesRead, 1);
  assert.ok(res.newlyUnlockedBadges.includes('story-explorer'));

  const garden = applyStoryCompletionToProgress(
    res.nextProgress,
    'sunny-garden-helpers',
    ['flowers', 'bug', 'apples', 'smile']
  );
  assert.equal(garden.starsAwarded, 3);
  assert.equal(garden.nextProgress.totalStars, 5);
});

test('pet care supports daily free berry, paid treats, play actions, and trick unlocks', () => {
  const today = new Date('2026-12-12T10:00:00');
  assert.equal(isFreeDailyTreatReady(DEFAULT_PROGRESS.pet.care, today), true);

  // Free daily berry
  const fedBerry = givePetTreat(DEFAULT_PROGRESS, 'berry', today);
  assert.equal(fedBerry.status, 'fed');
  assert.equal(fedBerry.nextProgress.pet.care.happiness, 87);
  assert.equal(fedBerry.nextProgress.pet.care.treatsGiven, 1);
  assert.ok(fedBerry.newlyUnlockedTricks.includes('hop'));
  assert.ok(fedBerry.newlyUnlockedBadges.includes('pet-caretaker'));
  assert.equal(
    isFreeDailyTreatReady(fedBerry.nextProgress.pet.care, today),
    false
  );

  // Cannot claim free berry twice same day
  const duplicateBerry = givePetTreat(fedBerry.nextProgress, 'berry', today);
  assert.equal(duplicateBerry.status, 'daily_claimed');

  // Cannot buy star cookie without stars
  const failCookie = givePetTreat(fedBerry.nextProgress, 'cookie', today);
  assert.equal(failCookie.status, 'insufficient');

  // Play & Cuddle unlocks Spin Around after 3 total care actions
  const play1 = playWithPet(fedBerry.nextProgress);
  const play2 = playWithPet(play1.nextProgress);
  assert.ok(play2.newlyUnlockedTricks.includes('spin'));
  assert.equal(play2.nextProgress.pet.care.happiness, 100);
});

test('buildFlashcardDeck produces sorted A-Z cards, category cards, and practice focus deck', () => {
  const az = buildFlashcardDeck('all-letters', DEFAULT_PROGRESS);
  assert.equal(az.length, 26);
  assert.equal(az[0].primaryTitle, 'A a');
  assert.equal(az[25].primaryTitle, 'Z z');
  assert.equal(az[0].singleLetterOnly, true);

  const animals = buildFlashcardDeck('animals', DEFAULT_PROGRESS);
  assert.equal(animals.length, 8);
  assert.ok(animals.every((c) => c.kind === 'word' && !c.singleLetterOnly));

  const focus = buildFlashcardDeck('practice-focus', {
    ...DEFAULT_PROGRESS,
    masteredLetters: ['A', 'B'],
  });
  assert.equal(focus.length, 12);
  assert.ok(!focus.some((c) => c.speechText === 'A' || c.speechText === 'B'));
});
