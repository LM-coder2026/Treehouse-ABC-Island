import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  applyArcadeResultToProgress,
} from './engine';
import {
  calculateMemoryRoundResult,
  evaluateMemoryPair,
  generateMemoryDeck,
} from './memoryGame';
import {
  DAILY_CHEST_BONUS_STARS,
  applyMissionDelta,
  claimDailyMissionChest,
  getDailyMissionsForDate,
  getMissionStatusSummary,
  isThemeUnlocked,
  unlockOrEquipTheme,
} from './missionsThemes';
import {
  TRAIN_STAGES_PER_ROUND,
  calculateTrainRoundResult,
  createInitialSlots,
  evaluateTrainPick,
  generateTrainRound,
} from './trainGame';

test('ABC Order Train generates 6 alternating order-train and missing-bridge puzzles with gentle step-ups', () => {
  const puzzles = generateTrainRound('easy', 42);
  assert.equal(puzzles.length, TRAIN_STAGES_PER_ROUND);
  assert.equal(puzzles[0].kind, 'order-train');
  assert.equal(puzzles[0].sequence.length, 3);
  assert.equal(puzzles[1].kind, 'missing-bridge');
  assert.equal(puzzles[3].useLowercase, true);
  assert.equal(puzzles[4].sequence.length, 5);

  // Order-train choices must not already be in sorted order
  assert.notDeepEqual(
    puzzles[0].choices.map((c) => c.letter),
    puzzles[0].sequence
  );

  // Missing bridge keeps first letter prefilled and includes all missing letters in choices
  assert.equal(puzzles[1].prefilledMask[0], true);
  const missingLetters = puzzles[1].sequence.filter(
    (_, idx) => !puzzles[1].prefilledMask[idx]
  );
  const choiceLetters = new Set(puzzles[1].choices.map((c) => c.letter));
  for (const ch of missingLetters) {
    assert.equal(choiceLetters.has(ch), true);
  }
});

test('evaluateTrainPick enforces sequential placement and detects completion', () => {
  const puzzles = generateTrainRound('easy', 7);
  const orderPuzzle = puzzles[0];
  let slots = createInitialSlots(orderPuzzle);
  assert.equal(slots.every((s) => s === null), true);

  // Wrong first letter leaves slots unchanged
  const wrongPick = orderPuzzle.sequence[1];
  const wrongRes = evaluateTrainPick(orderPuzzle, slots, wrongPick);
  assert.equal(wrongRes.isCorrect, false);
  assert.equal(wrongRes.nextSlots[0], null);

  // Correct sequential placements complete the train
  for (let i = 0; i < orderPuzzle.sequence.length; i++) {
    const res = evaluateTrainPick(orderPuzzle, slots, orderPuzzle.sequence[i]);
    assert.equal(res.isCorrect, true);
    slots = res.nextSlots;
    assert.equal(res.puzzleComplete, i === orderPuzzle.sequence.length - 1);
  }

  const stars = calculateTrainRoundResult(0, 6);
  assert.equal(stars.earnedStars, 3);
  assert.equal(stars.bonusStars, 2);
});

test('Memory Flip deck generator builds distinct pairs for all modes and evaluates matches', () => {
  const lpDeck = generateMemoryDeck('letter-picture', 4, DEFAULT_SETTINGS, 11);
  assert.equal(lpDeck.length, 8);
  const pairIds = new Set(lpDeck.map((c) => c.pairId));
  assert.equal(pairIds.size, 4);

  const bsDeck = generateMemoryDeck('big-small', 6, DEFAULT_SETTINGS, 19);
  assert.equal(bsDeck.length, 12);

  const wpDeck = generateMemoryDeck('word-picture', 8, DEFAULT_SETTINGS, 23);
  assert.equal(wpDeck.length, 16);

  const targetPairId = lpDeck[0].pairId;
  const pairCards = lpDeck.filter((c) => c.pairId === targetPairId);
  assert.equal(pairCards.length, 2);
  assert.equal(evaluateMemoryPair(pairCards[0], pairCards[1]), true);
  assert.equal(evaluateMemoryPair(pairCards[0], pairCards[0]), false);

  const nonMatch = lpDeck.find((c) => c.pairId !== targetPairId)!;
  assert.equal(evaluateMemoryPair(pairCards[0], nonMatch), false);

  const score = calculateMemoryRoundResult(4, 5, 3);
  assert.equal(score.earnedStars, 3);
  assert.equal(score.bonusStars, 1);
});

test('Daily Mini-Missions rotate deterministically by date, track deltas, and claim Star Chest once', () => {
  const dayA = '2026-12-12';
  const dayB = '2026-12-13';
  const missionsA = getDailyMissionsForDate(dayA);
  const missionsA2 = getDailyMissionsForDate(dayA);
  const missionsB = getDailyMissionsForDate(dayB);

  assert.equal(missionsA.length, 3);
  assert.deepEqual(
    missionsA.map((m) => m.id),
    missionsA2.map((m) => m.id)
  );
  // New date should yield a different ordered set or selection
  assert.notEqual(
    missionsA.map((m) => m.id).join(','),
    missionsB.map((m) => m.id).join(',')
  );

  // Fulfill all mission metrics generously
  let progress = {
    ...DEFAULT_PROGRESS,
    missions: applyMissionDelta(
      DEFAULT_PROGRESS.missions,
      { rounds: 3, stars: 8, traces: 5, bubbles: 10, train: 6, memory: 8, rocket: 4 },
      dayA
    ),
  };

  const summary = getMissionStatusSummary(progress, dayA);
  assert.equal(summary.completedCount, 3);
  assert.equal(summary.chestClaimable, true);

  const claim1 = claimDailyMissionChest(progress, dayA);
  assert.equal(claim1.claimed, true);
  assert.equal(claim1.bonusStars, DAILY_CHEST_BONUS_STARS);
  assert.equal(claim1.nextProgress.totalStars, DAILY_CHEST_BONUS_STARS);

  // Cannot double-claim same day
  const claim2 = claimDailyMissionChest(claim1.nextProgress, dayA);
  assert.equal(claim2.claimed, false);

  // Next day resets counters cleanly
  const nextDaySummary = getMissionStatusSummary(claim1.nextProgress, dayB);
  assert.equal(nextDaySummary.completedCount, 0);
  assert.equal(nextDaySummary.chestClaimed, false);
});

test('Island Themes unlock via totalStars threshold or starBalance spend and unlock new badges', () => {
  assert.equal(isThemeUnlocked(DEFAULT_PROGRESS, 'meadow'), true);
  assert.equal(isThemeUnlocked(DEFAULT_PROGRESS, 'coral-beach'), false);

  // Insufficient stars cannot buy Coral Beach
  const failUnlock = unlockOrEquipTheme(DEFAULT_PROGRESS, 'coral-beach');
  assert.equal(failUnlock.changed, false);

  // With 6 spendable stars, Coral Beach unlocks and equips
  const richState = { ...DEFAULT_PROGRESS, totalStars: 6, starBalance: 6 };
  const bought = unlockOrEquipTheme(richState, 'coral-beach');
  assert.equal(bought.changed, true);
  assert.equal(bought.unlockedNow, true);
  assert.equal(bought.nextProgress.starBalance, 1);
  assert.equal(bought.nextProgress.themes.activeThemeId, 'coral-beach');

  // At 16 totalStars, Starlight Space unlocks automatically for free
  const veteranState = { ...DEFAULT_PROGRESS, totalStars: 16, starBalance: 0 };
  assert.equal(isThemeUnlocked(veteranState, 'starlight-space'), true);
  const freeEquip = unlockOrEquipTheme(veteranState, 'starlight-space');
  assert.equal(freeEquip.changed, true);
  assert.equal(freeEquip.unlockedNow, false);
  assert.equal(freeEquip.nextProgress.themes.activeThemeId, 'starlight-space');

  // Badges unlock when train and memory rounds complete
  const afterArcade = applyArcadeResultToProgress(DEFAULT_PROGRESS, {
    earnedStars: 3,
    trainRoundsDelta: 1,
    memoryRoundsDelta: 1,
  });
  assert.equal(
    afterArcade.nextProgress.unlockedBadges.includes('train-conductor'),
    true
  );
  assert.equal(
    afterArcade.nextProgress.unlockedBadges.includes('memory-master'),
    true
  );
});
