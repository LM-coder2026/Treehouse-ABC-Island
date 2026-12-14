import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PROGRESS, applyArcadeResultToProgress } from './engine';
import { applyMissionDelta, createEmptyMissionsState } from './missionsThemes';
import {
  DEFAULT_PET_ROOM,
  PET_ROOM_ITEMS,
  buyOrEquipRoomItem,
  countUnlockedCustomRoomItems,
} from './petRoom';
import {
  ROCKET_WORDS_PER_ROUND,
  calculateRocketRoundResult,
  evaluateRocketBlend,
  generatePhonicsRocketRound,
  lookupLabCvcWord,
} from './phonicsRocket';

test('generatePhonicsRocketRound creates 6 balanced CVC questions with valid tile banks', () => {
  const starter = generatePhonicsRocketRound('easy', 42);
  assert.equal(starter.length, ROCKET_WORDS_PER_ROUND);

  const vowelsCovered = new Set(starter.map((q) => q.wordDef.vowel));
  assert.equal(vowelsCovered.size, 5);

  for (const q of starter) {
    assert.equal(q.tileBank.length, 6);
    for (const ch of q.wordDef.letters) {
      assert.ok(q.tileBank.includes(ch));
    }
  }

  const challenge = generatePhonicsRocketRound('challenge', 99);
  assert.equal(challenge.length, ROCKET_WORDS_PER_ROUND);
  for (const q of challenge) {
    assert.equal(q.tileBank.length, 7);
  }
});

test('evaluateRocketBlend, lookupLabCvcWord, and calculateRocketRoundResult behave accurately', () => {
  const incomplete = evaluateRocketBlend('cat', ['c', 'a', null]);
  assert.equal(incomplete.isComplete, false);
  assert.equal(incomplete.isCorrect, false);

  const wrong = evaluateRocketBlend('cat', ['c', 'o', 't']);
  assert.equal(wrong.isComplete, true);
  assert.equal(wrong.isCorrect, false);
  assert.deepEqual(wrong.wrongIndices, [1]);

  const right = evaluateRocketBlend('cat', ['c', 'a', 't']);
  assert.equal(right.isComplete, true);
  assert.equal(right.isCorrect, true);
  assert.deepEqual(right.wrongIndices, []);

  const primaryLab = lookupLabCvcWord(['s', 'u', 'n']);
  assert.equal(primaryLab.isValidWord, true);
  assert.equal(primaryLab.word, 'sun');

  const extraLab = lookupLabCvcWord(['p', 'a', 'n']);
  assert.equal(extraLab.isValidWord, true);
  assert.equal(extraLab.word, 'pan');

  const sillyLab = lookupLabCvcWord(['b', 'e', 'x']);
  assert.equal(sillyLab.isValidWord, false);
  assert.equal(sillyLab.word, 'bex');

  assert.deepEqual(calculateRocketRoundResult(0, 6), { earnedStars: 3, bonusStars: 2 });
  assert.deepEqual(calculateRocketRoundResult(3, 3), { earnedStars: 2, bonusStars: 1 });
  assert.deepEqual(calculateRocketRoundResult(6, 1), { earnedStars: 1, bonusStars: 0 });
});

test('buyOrEquipRoomItem handles purchasing, equipping, unequipping, and Room Designer badge', () => {
  assert.equal(PET_ROOM_ITEMS.length, 12);
  assert.equal(countUnlockedCustomRoomItems(DEFAULT_PET_ROOM), 0);

  // Insufficient stars
  const lowStars = { ...DEFAULT_PROGRESS, starBalance: 1, totalStars: 1 };
  const failBuy = buyOrEquipRoomItem(lowStars, 'poster-space');
  assert.equal(failBuy.status, 'insufficient');

  // Buy 1st custom item (bed-nest, cost 1)
  const firstBuy = buyOrEquipRoomItem(lowStars, 'bed-nest');
  assert.equal(firstBuy.status, 'bought');
  assert.equal(firstBuy.nextProgress.starBalance, 0);
  assert.equal(firstBuy.nextProgress.pet.room?.equipped.bed, 'bed-nest');
  assert.equal(firstBuy.newlyUnlockedBadges.includes('room-designer'), false);

  // Unequip optional slot (bed)
  const unequipBed = buyOrEquipRoomItem(firstBuy.nextProgress, 'bed-nest');
  assert.equal(unequipBed.status, 'unequipped');
  assert.equal(unequipBed.nextProgress.pet.room?.equipped.bed, undefined);

  // Re-equip owned bed
  const equipBed = buyOrEquipRoomItem(unequipBed.nextProgress, 'bed-nest');
  assert.equal(equipBed.status, 'equipped');
  assert.equal(equipBed.nextProgress.pet.room?.equipped.bed, 'bed-nest');

  // Buy 2nd custom item -> unlocks room-designer badge
  const withMoreStars = { ...equipBed.nextProgress, starBalance: 5, totalStars: 6 };
  const secondBuy = buyOrEquipRoomItem(withMoreStars, 'toy-rocket');
  assert.equal(secondBuy.status, 'bought');
  assert.equal(countUnlockedCustomRoomItems(secondBuy.nextProgress.pet.room), 2);
  assert.ok(secondBuy.newlyUnlockedBadges.includes('room-designer'));
});

test('applyArcadeResultToProgress and missions track Phonics Rocket words and unlock Phonics Astronaut badge', () => {
  const { nextProgress, newlyUnlockedBadges } = applyArcadeResultToProgress(
    DEFAULT_PROGRESS,
    {
      earnedStars: 3,
      masteredWords: ['cat', 'sun', 'pig'],
      masteredLetters: ['C', 'A', 'T'],
      rocketRoundsDelta: 1,
      rocketWordsDelta: 6,
      comboAchieved: 5,
    }
  );

  assert.equal(nextProgress.arcade.rocketRoundsPlayed, 1);
  assert.equal(nextProgress.arcade.rocketWordsBlended, 6);
  assert.ok(nextProgress.masteredWords.includes('cat'));
  assert.ok(newlyUnlockedBadges.includes('phonics-astronaut'));

  const missions = applyMissionDelta(createEmptyMissionsState('2026-12-14'), {
    rocket: 3,
  });
  assert.equal(missions.rocketSolvedToday, 3);
});
