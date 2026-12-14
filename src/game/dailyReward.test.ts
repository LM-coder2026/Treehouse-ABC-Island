import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PROGRESS } from './engine';
import {
  DAILY_REWARD_SCHEDULE,
  claimDailyReward,
  diffCalendarDays,
  getDailyRewardStatus,
} from './dailyReward';
import { buyOrEquipPetItem } from './pet';

test('diffCalendarDays computes exact calendar day differences', () => {
  assert.equal(diffCalendarDays('2026-12-12', '2026-12-12'), 0);
  assert.equal(diffCalendarDays('2026-12-12', '2026-12-13'), 1);
  assert.equal(diffCalendarDays('2026-12-12', '2026-12-15'), 3);
});

test('first daily login claims Day 1 bonus stars and blocks same-day duplicate claim', () => {
  const initialStatus = getDailyRewardStatus(DEFAULT_PROGRESS.dailyReward, '2026-12-12');
  assert.equal(initialStatus.canClaimToday, true);
  assert.equal(initialStatus.nextCycleDay, 1);

  const claim1 = claimDailyReward(DEFAULT_PROGRESS, '2026-12-12');
  assert.equal(claim1.claimed, true);
  assert.equal(claim1.newStreak, 1);
  assert.equal(claim1.nextProgress.totalStars, 2);
  assert.equal(claim1.nextProgress.starBalance, 2);
  assert.equal(claim1.nextProgress.dailyReward.lastClaimDate, '2026-12-12');

  const duplicate = claimDailyReward(claim1.nextProgress, '2026-12-12');
  assert.equal(duplicate.claimed, false);
  assert.equal(duplicate.nextProgress.totalStars, 2);
});

test('consecutive days advance streak and unlock exclusive pet accessories on Days 2, 4, 6, 7', () => {
  let state = DEFAULT_PROGRESS;
  const dates = [
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-05',
    '2026-12-06',
    '2026-12-07',
  ];

  for (let i = 0; i < dates.length; i++) {
    const res = claimDailyReward(state, dates[i]);
    assert.equal(res.claimed, true);
    assert.equal(res.newStreak, i + 1);
    state = res.nextProgress;
  }

  const expectedTotalBonus = DAILY_REWARD_SCHEDULE.reduce((s, t) => s + t.bonusStars, 0);
  assert.equal(state.totalStars, expectedTotalBonus);
  assert.equal(state.starBalance, expectedTotalBonus);
  assert.ok(state.pet.ownedItems.includes('hat-flower'));
  assert.ok(state.pet.ownedItems.includes('glasses-heart'));
  assert.ok(state.pet.ownedItems.includes('scarf-gold'));
  assert.ok(state.pet.ownedItems.includes('bg-waterfall'));
  assert.equal(state.pet.equipped.hat, 'hat-flower');
  assert.equal(state.pet.equipped.glasses, 'glasses-heart');
  assert.equal(state.pet.equipped.scarf, 'scarf-gold');
  assert.equal(state.pet.equipped.background, 'bg-waterfall');
});

test('missing a day resets streak back to Day 1 cleanly', () => {
  const day1 = claimDailyReward(DEFAULT_PROGRESS, '2026-12-10').nextProgress;
  const day2 = claimDailyReward(day1, '2026-12-11').nextProgress;
  assert.equal(day2.dailyReward.streak, 2);

  // Skip Dec 12, log in on Dec 13
  const status = getDailyRewardStatus(day2.dailyReward, '2026-12-13');
  assert.equal(status.canClaimToday, true);
  assert.equal(status.nextCycleDay, 1);
  assert.equal(status.streakResetNotice, true);

  const resumed = claimDailyReward(day2, '2026-12-13');
  assert.equal(resumed.newStreak, 1);
});

test('exclusive daily accessories cannot be bought with stars before being unlocked', () => {
  const richProgress = {
    ...DEFAULT_PROGRESS,
    totalStars: 20,
    starBalance: 20,
  };
  const attempt = buyOrEquipPetItem(richProgress, 'hat-flower');
  assert.equal(attempt.status, 'exclusive_locked');
  assert.equal(attempt.nextProgress.starBalance, 20);
});
