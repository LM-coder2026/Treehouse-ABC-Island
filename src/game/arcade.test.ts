import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOWERCASE_STROKES,
  UPPERCASE_STROKES,
  getGlyphStrokes,
} from '../data/letterStrokes';
import {
  BUBBLE_ROUND_TARGETS,
  calculateBubbleRoundStars,
  createInitialBubbleWorld,
  handleBubbleTap,
  isBubbleMatchingTarget,
  stepBubbleWorld,
} from './bubblePop';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  applyArcadeResultToProgress,
  createRng,
  getFilteredLetters,
} from './engine';
import {
  calculateStreakBonus,
  evaluateTraceProgress,
  getTracingGlyphs,
  sampleStrokeCheckpoints,
} from './tracing';

test('all 26 uppercase and 26 lowercase letters have valid stroke templates', () => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  for (const upper of alphabet) {
    const lower = upper.toLowerCase();
    assert.ok(UPPERCASE_STROKES[upper], `Missing uppercase strokes for ${upper}`);
    assert.ok(LOWERCASE_STROKES[lower], `Missing lowercase strokes for ${lower}`);

    for (const key of [upper, lower]) {
      const strokes = getGlyphStrokes(key);
      assert.ok(strokes.length >= 1, `${key} should have at least 1 stroke`);
      for (const stroke of strokes) {
        assert.ok(stroke.length >= 2, `${key} stroke must have >= 2 points`);
        for (const pt of stroke) {
          assert.ok(
            pt.x >= 0 && pt.x <= 100 && pt.y >= 0 && pt.y <= 100,
            `${key} point out of bounds: (${pt.x}, ${pt.y})`
          );
        }
      }
    }
  }
});

test('getTracingGlyphs returns expected upper, lower, and pair configurations', () => {
  assert.equal(getTracingGlyphs('B', 'upper').map((g) => g.key).join(','), 'B');
  assert.equal(getTracingGlyphs('B', 'lower').map((g) => g.key).join(','), 'b');
  assert.equal(getTracingGlyphs('B', 'pair').map((g) => g.key).join(','), 'B,b');
});

test('evaluateTraceProgress requires completing strokes and rejects blank or partial traces', () => {
  const strokesA = getGlyphStrokes('A');
  const emptyRes = evaluateTraceProgress(strokesA, []);
  assert.equal(emptyRes.isComplete, false);
  assert.equal(emptyRes.coverage, 0);

  // Only draw stroke 0 of 'A' -> incomplete because strokes 1 & 2 are untouched
  const firstStrokePoints = sampleStrokeCheckpoints([strokesA[0]]).map((c) => c.point);
  const partialRes = evaluateTraceProgress(strokesA, firstStrokePoints);
  assert.equal(partialRes.isComplete, false);

  // Draw all checkpoints with small jitter -> complete
  const fullPoints = sampleStrokeCheckpoints(strokesA).map((c) => ({
    x: c.point.x + 2,
    y: c.point.y - 2,
  }));
  const fullRes = evaluateTraceProgress(strokesA, fullPoints);
  assert.equal(fullRes.isComplete, true);
  assert.ok(fullRes.coverage >= 0.9);
});

test('calculateStreakBonus scales multiplier and awards bonus stars on streak milestones', () => {
  assert.deepEqual(calculateStreakBonus(1), { multiplier: 1, bonusStarAwarded: 0 });
  assert.deepEqual(calculateStreakBonus(2), { multiplier: 2, bonusStarAwarded: 0 });
  assert.deepEqual(calculateStreakBonus(3), { multiplier: 2, bonusStarAwarded: 1 });
  assert.deepEqual(calculateStreakBonus(4), { multiplier: 3, bonusStarAwarded: 0 });
  assert.deepEqual(calculateStreakBonus(5), { multiplier: 3, bonusStarAwarded: 1 });
  assert.deepEqual(calculateStreakBonus(7), { multiplier: 4, bonusStarAwarded: 0 });
  assert.deepEqual(calculateStreakBonus(10), { multiplier: 4, bonusStarAwarded: 1 });
});

test('bubblePop simulation spawns bubbles, steps cleanly, handles hits & misses, and finishes round', () => {
  const rng = createRng(101);
  const pool = getFilteredLetters(DEFAULT_SETTINGS);
  const world = createInitialBubbleWorld(
    'big-small',
    DEFAULT_SETTINGS,
    880,
    480,
    101,
    true
  );

  assert.equal(world.status, 'playing');
  assert.equal(world.targetQueue.length, BUBBLE_ROUND_TARGETS);
  assert.ok(world.bubbles.length >= 5);

  const firstTarget = world.targetQueue[0];
  const wrongBubble = world.bubbles.find((b) => !isBubbleMatchingTarget(b, firstTarget));
  assert.ok(wrongBubble, 'Expected at least one distractor bubble');

  const missRes = handleBubbleTap(world, wrongBubble.x, wrongBubble.y, 880, 480, pool, rng);
  assert.equal(missRes.outcome, 'miss');
  assert.equal(world.streak, 0);
  assert.equal(world.mistakes, 1);

  // Step physics with clamped dt
  const prevY = world.bubbles[0].y;
  stepBubbleWorld(world, 0.04, 880, 480, pool, rng);
  assert.ok(world.bubbles[0].y < prevY, 'Bubble should float upward');

  // Pop all 10 targets in a row to verify streak combo + gameover transition
  for (let i = 0; i < BUBBLE_ROUND_TARGETS; i++) {
    const t = world.targetQueue[world.targetIndex];
    const match = world.bubbles.find((b) => isBubbleMatchingTarget(b, t));
    assert.ok(match, `Missing matching bubble for target ${i}`);
    const hitRes = handleBubbleTap(world, match.x, match.y, 880, 480, pool, rng);
    assert.equal(hitRes.outcome, 'hit');
  }

  assert.equal(world.status, 'gameover');
  assert.equal(world.bubblesPopped, BUBBLE_ROUND_TARGETS);
  assert.equal(world.bestCombo, BUBBLE_ROUND_TARGETS);
  assert.ok(world.bonusStars >= 3, 'Expected bonus stars at streaks 3, 5, and 10');
  assert.equal(calculateBubbleRoundStars(world.bestCombo, world.mistakes), 3);
});

test('applyArcadeResultToProgress unlocks Letter Artist and Bubble Champion badges', () => {
  const afterTrace = applyArcadeResultToProgress(DEFAULT_PROGRESS, {
    earnedStars: 2,
    tracedKeys: ['A', 'a', 'B', 'b', 'C'],
    masteredLetters: ['A', 'B', 'C'],
  });
  assert.ok(afterTrace.newlyUnlockedBadges.includes('letter-artist'));
  assert.equal(afterTrace.nextProgress.totalStars, 2);
  assert.equal(afterTrace.nextProgress.starBalance, 2);

  const afterBubble = applyArcadeResultToProgress(afterTrace.nextProgress, {
    earnedStars: 4,
    bubblesPoppedDelta: 10,
    comboAchieved: 6,
    roundCompleted: true,
  });
  assert.ok(afterBubble.newlyUnlockedBadges.includes('bubble-champion'));
  assert.equal(afterBubble.nextProgress.totalStars, 6);
  assert.equal(afterBubble.nextProgress.arcade.bestCombo, 6);
  assert.equal(afterBubble.nextProgress.arcade.arcadeRoundsPlayed, 1);
});
