import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PROGRESS, DEFAULT_SETTINGS, generateClassroomRound } from './engine';
import { buyOrEquipPetItem, getPetStageInfo, updatePetSpecies } from './pet';

test('pet evolves through 4 stages based on total stars', () => {
  assert.equal(getPetStageInfo(0).stage, 0);
  assert.equal(getPetStageInfo(1).stage, 0);
  assert.equal(getPetStageInfo(2).stage, 1);
  assert.equal(getPetStageInfo(5).stage, 1);
  assert.equal(getPetStageInfo(6).stage, 2);
  assert.equal(getPetStageInfo(12).stage, 3);
});

test('pet shop validates balance, purchases, equips, and unequips items', () => {
  const poor = { ...DEFAULT_PROGRESS, starBalance: 1 };
  const failBuy = buyOrEquipPetItem(poor, 'hat-party');
  assert.equal(failBuy.status, 'insufficient');
  assert.equal(failBuy.nextProgress.starBalance, 1);

  const rich = { ...DEFAULT_PROGRESS, starBalance: 5 };
  const bought = buyOrEquipPetItem(rich, 'hat-party');
  assert.equal(bought.status, 'bought');
  assert.equal(bought.nextProgress.starBalance, 3);
  assert.ok(bought.nextProgress.pet.ownedItems.includes('hat-party'));
  assert.equal(bought.nextProgress.pet.equipped.hat, 'hat-party');

  const unequipped = buyOrEquipPetItem(bought.nextProgress, 'hat-party');
  assert.equal(unequipped.status, 'unequipped');
  assert.equal(unequipped.nextProgress.pet.equipped.hat, undefined);

  const switched = updatePetSpecies(unequipped.nextProgress, 'owl');
  assert.equal(switched.pet.species, 'owl');
});

test('generateClassroomRound creates 5 valid 4-option choice questions', () => {
  const round = generateClassroomRound(DEFAULT_SETTINGS, 123);
  assert.equal(round.length, 5);
  for (const q of round) {
    assert.equal(q.kind, 'choice');
    assert.equal(q.options.length, 4);
    assert.ok(q.options.some((o) => o.id === q.correctOptionId));
  }
});
