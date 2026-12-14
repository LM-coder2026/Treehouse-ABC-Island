import { LETTERS_DATA } from '../data/curriculum';
import { BubbleMode, GameSettings, LetterItem } from '../types/game';
import { createRng, getFilteredLetters, shuffleArray } from './engine';
import { calculateStreakBonus } from './tracing';

export const BUBBLE_ROUND_TARGETS = 10;

export const BUBBLE_PALETTES = [
  { fill: 'rgba(13, 148, 136, 0.22)', stroke: '#0D9488', text: '#0F4C45' },
  { fill: 'rgba(2, 132, 199, 0.22)', stroke: '#0284C7', text: '#0C4A6E' },
  { fill: 'rgba(217, 119, 6, 0.20)', stroke: '#D97706', text: '#78350F' },
  { fill: 'rgba(124, 58, 237, 0.18)', stroke: '#7C3AED', text: '#4C1D95' },
  { fill: 'rgba(225, 29, 72, 0.18)', stroke: '#E11D48', text: '#881337' },
] as const;

// Pedagogically helpful confusable letter pairs for 3rd-grade English learners
const CONFUSABLE_GROUPS: Record<string, string[]> = {
  B: ['D', 'P', 'R', 'B'],
  D: ['B', 'P', 'Q', 'O'],
  P: ['B', 'Q', 'D', 'R'],
  Q: ['P', 'O', 'G', 'D'],
  M: ['N', 'W', 'H'],
  N: ['M', 'W', 'H'],
  W: ['M', 'V', 'N'],
  C: ['G', 'O', 'E'],
  E: ['F', 'C', 'L'],
  I: ['L', 'J', 'T'],
  S: ['Z', 'C', 'S'],
  U: ['V', 'O', 'N'],
};

export interface BubbleEntity {
  id: number;
  letterUpper: string;
  displayChar: string;
  x: number;
  y: number;
  radius: number;
  vy: number; // upward speed px/s (positive value = rises up)
  swayAmp: number;
  swayFreq: number;
  phase: number;
  paletteIndex: number;
  wobbleTimer: number;
}

export interface PopParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
}

export interface FloatingCallout {
  active: boolean;
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

export interface BubbleTarget {
  upper: string;
  promptDisplay: string;
  matchUpper: string;
  askCase: 'any' | 'upper' | 'lower';
  anchorWord: string;
  hebrewHint: string;
}

export interface BubbleWorldState {
  status: 'menu' | 'playing' | 'paused' | 'gameover';
  mode: BubbleMode;
  targetQueue: BubbleTarget[];
  targetIndex: number;
  score: number;
  streak: number;
  bestCombo: number;
  multiplier: number;
  mistakes: number;
  bonusStars: number;
  bubblesPopped: number;
  poppedLetters: string[];
  bubbles: BubbleEntity[];
  particles: PopParticle[];
  callouts: FloatingCallout[];
  nextBubbleId: number;
  elapsedTime: number;
}

export function createParticlePool(capacity = 72): PopParticle[] {
  return Array.from({ length: capacity }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 0.45,
    radius: 5,
    color: '#0D9488',
  }));
}

export function createCalloutPool(capacity = 10): FloatingCallout[] {
  return Array.from({ length: capacity }, () => ({
    active: false,
    x: 0,
    y: 0,
    text: '',
    life: 0,
    color: '#0D9488',
  }));
}

function buildTargetQueue(
  mode: BubbleMode,
  pool: LetterItem[],
  rng: () => number
): BubbleTarget[] {
  const usable = pool.length >= 4 ? pool : LETTERS_DATA;
  const shuffled = shuffleArray(usable, rng);
  const targets: BubbleTarget[] = [];

  for (let i = 0; i < BUBBLE_ROUND_TARGETS; i++) {
    const item = shuffled[i % shuffled.length];
    if (mode === 'big-small') {
      const askLower = i % 2 === 0;
      targets.push({
        upper: item.upper,
        promptDisplay: askLower ? item.upper : item.lower,
        matchUpper: item.upper,
        askCase: askLower ? 'lower' : 'upper',
        anchorWord: item.anchorWord,
        hebrewHint: askLower
          ? `פוצצו את האות הקטנה של ${item.upper}`
          : `פוצצו את האות הגדולה של ${item.lower}`,
      });
    } else if (mode === 'listen-pop') {
      targets.push({
        upper: item.upper,
        promptDisplay: '?',
        matchUpper: item.upper,
        askCase: 'any',
        anchorWord: item.anchorWord,
        hebrewHint: 'הקשיבו לאות ופוצצו את הבועה המתאימה',
      });
    } else {
      targets.push({
        upper: item.upper,
        promptDisplay: `${item.upper} ${item.lower}`,
        matchUpper: item.upper,
        askCase: 'any',
        anchorWord: item.anchorWord,
        hebrewHint: `מצאו ופוצצו את האות ${item.upper}`,
      });
    }
  }

  return targets;
}

function pickDistractorLetter(
  target: BubbleTarget,
  pool: LetterItem[],
  rng: () => number
): LetterItem {
  const confusables = CONFUSABLE_GROUPS[target.upper] ?? [];
  if (confusables.length > 0 && rng() < 0.45) {
    const candidateUpper =
      confusables[Math.floor(rng() * confusables.length)];
    if (candidateUpper !== target.upper) {
      const found = LETTERS_DATA.find((l) => l.upper === candidateUpper);
      if (found) return found;
    }
  }
  const candidates = pool.filter((l) => l.upper !== target.upper);
  const source = candidates.length > 0 ? candidates : LETTERS_DATA.filter((l) => l.upper !== target.upper);
  return source[Math.floor(rng() * source.length)];
}

function formatBubbleChar(letter: LetterItem, target: BubbleTarget, isTarget: boolean, rng: () => number): string {
  if (isTarget) {
    if (target.askCase === 'lower') return letter.lower;
    if (target.askCase === 'upper') return letter.upper;
    return rng() < 0.5 ? letter.upper : letter.lower;
  }
  if (target.askCase === 'lower') return letter.lower;
  if (target.askCase === 'upper') return letter.upper;
  return rng() < 0.5 ? letter.upper : letter.lower;
}

export function isBubbleMatchingTarget(
  bubble: BubbleEntity,
  target: BubbleTarget | undefined
): boolean {
  if (!target) return false;
  if (bubble.letterUpper !== target.matchUpper) return false;
  if (target.askCase === 'lower') {
    return bubble.displayChar === target.matchUpper.toLowerCase();
  }
  if (target.askCase === 'upper') {
    return bubble.displayChar === target.matchUpper.toUpperCase();
  }
  return true;
}

export function spawnWaveForTarget(
  state: BubbleWorldState,
  pool: LetterItem[],
  width: number,
  height: number,
  rng: () => number
): BubbleEntity[] {
  const target = state.targetQueue[state.targetIndex];
  if (!target) return [];

  const safeW = Math.max(320, width);
  const safeH = Math.max(300, height);
  const totalBubbles = 7;
  const targetSlots = 2; // Always keep 2 matching bubbles in the wave for steady fun flow
  const targetItem =
    LETTERS_DATA.find((l) => l.upper === target.upper) ?? LETTERS_DATA[0];

  const laneWidth = (safeW - 88) / totalBubbles;
  const slots = shuffleArray(
    Array.from({ length: totalBubbles }, (_, idx) => idx),
    rng
  );

  const entities: BubbleEntity[] = [];
  const usedDistractors = new Set<string>([target.upper]);
  for (let i = 0; i < totalBubbles; i++) {
    const isTarget = i < targetSlots;
    let item = targetItem;
    if (!isTarget) {
      let picked = pickDistractorLetter(target, pool, rng);
      for (let attempt = 0; attempt < 5 && usedDistractors.has(picked.upper); attempt++) {
        picked = pickDistractorLetter(target, pool, rng);
      }
      usedDistractors.add(picked.upper);
      item = picked;
    }
    const radius = 34 + Math.floor(rng() * 8);
    const laneIdx = slots[i];
    const x = Math.max(
      radius + 14,
      Math.min(
        safeW - radius - 14,
        44 + laneIdx * laneWidth + laneWidth * (0.25 + rng() * 0.5)
      )
    );
    // Distribute starting heights inside playfield so bubbles are immediately tappable and keep rising
    const y =
      safeH * (0.45 + rng() * 0.45) + (i % 3) * 28;

    entities.push({
      id: state.nextBubbleId++,
      letterUpper: item.upper,
      displayChar: formatBubbleChar(item, target, isTarget, rng),
      x,
      y,
      radius,
      vy: 36 + rng() * 24,
      swayAmp: 8 + rng() * 10,
      swayFreq: 1.4 + rng() * 1.1,
      phase: rng() * Math.PI * 2,
      paletteIndex: Math.floor(rng() * BUBBLE_PALETTES.length),
      wobbleTimer: 0,
    });
  }

  return entities;
}

export function createInitialBubbleWorld(
  mode: BubbleMode,
  settings: GameSettings,
  width = 880,
  height = 480,
  seed?: number,
  autoStart = false
): BubbleWorldState {
  const rng = createRng(seed);
  const pool = getFilteredLetters(settings);
  const targetQueue = buildTargetQueue(mode, pool, rng);

  const state: BubbleWorldState = {
    status: autoStart ? 'playing' : 'menu',
    mode,
    targetQueue,
    targetIndex: 0,
    score: 0,
    streak: 0,
    bestCombo: 0,
    multiplier: 1,
    mistakes: 0,
    bonusStars: 0,
    bubblesPopped: 0,
    poppedLetters: [],
    bubbles: [],
    particles: createParticlePool(),
    callouts: createCalloutPool(),
    nextBubbleId: 1,
    elapsedTime: 0,
  };

  if (autoStart) {
    state.bubbles = spawnWaveForTarget(state, pool, width, height, rng);
  }

  return state;
}

export function stepBubbleWorld(
  state: BubbleWorldState,
  rawDt: number,
  width: number,
  height: number,
  pool: LetterItem[],
  rng: () => number
) {
  if (state.status !== 'playing') return;

  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  state.elapsedTime += dt;
  const safeW = Math.max(320, width);
  const safeH = Math.max(300, height);
  const currentTarget = state.targetQueue[state.targetIndex];

  // Move bubbles gently upward and wrap cleanly from bottom if floated off-screen
  for (const b of state.bubbles) {
    b.y -= b.vy * dt;
    b.x += Math.sin(state.elapsedTime * b.swayFreq + b.phase) * b.swayAmp * dt;
    b.x = Math.max(b.radius + 12, Math.min(safeW - b.radius - 12, b.x));
    if (b.wobbleTimer > 0) {
      b.wobbleTimer = Math.max(0, b.wobbleTimer - dt);
    }
    if (b.y < -b.radius - 12) {
      b.y = safeH + b.radius + 8 + rng() * 40;
      b.x = Math.max(
        b.radius + 16,
        Math.min(safeW - b.radius - 16, b.radius + 20 + rng() * (safeW - b.radius * 2 - 40))
      );
    }
  }

  // Ensure at least 1 matching target bubble remains inside or entering arena
  if (
    currentTarget &&
    !state.bubbles.some((b) => isBubbleMatchingTarget(b, currentTarget))
  ) {
    const targetItem =
      LETTERS_DATA.find((l) => l.upper === currentTarget.upper) ?? LETTERS_DATA[0];
    const radius = 38;
    state.bubbles.push({
      id: state.nextBubbleId++,
      letterUpper: targetItem.upper,
      displayChar: formatBubbleChar(targetItem, currentTarget, true, rng),
      x: radius + 24 + rng() * Math.max(40, safeW - radius * 2 - 48),
      y: safeH * 0.78,
      radius,
      vy: 40,
      swayAmp: 10,
      swayFreq: 1.8,
      phase: rng() * Math.PI * 2,
      paletteIndex: 0,
      wobbleTimer: 0,
    });
  }

  // Step particles
  for (const p of state.particles) {
    if (!p.active) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
    }
  }

  // Step floating score callouts
  for (const c of state.callouts) {
    if (!c.active) continue;
    c.y -= 36 * dt;
    c.life -= dt;
    if (c.life <= 0) {
      c.active = false;
    }
  }
}

function emitPopBurst(
  particles: PopParticle[],
  x: number,
  y: number,
  color: string,
  rng: () => number
) {
  let spawned = 0;
  for (let i = 0; i < particles.length && spawned < 14; i++) {
    const slot = particles[i];
    if (slot.active) continue;
    const angle = (Math.PI * 2 * spawned) / 14 + (rng() - 0.5) * 0.3;
    const speed = 75 + rng() * 135;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.vx = Math.cos(angle) * speed;
    slot.vy = Math.sin(angle) * speed - 35;
    slot.maxLife = 0.36 + rng() * 0.16;
    slot.life = slot.maxLife;
    slot.radius = 4 + rng() * 4;
    slot.color = color;
    spawned++;
  }
}

function emitCallout(
  callouts: FloatingCallout[],
  x: number,
  y: number,
  text: string,
  color: string
) {
  const slot = callouts.find((c) => !c.active) ?? callouts[0];
  if (!slot) return;
  slot.active = true;
  slot.x = x;
  slot.y = y;
  slot.text = text;
  slot.life = 0.85;
  slot.color = color;
}

export function handleBubbleTap(
  state: BubbleWorldState,
  tapX: number,
  tapY: number,
  width: number,
  height: number,
  pool: LetterItem[],
  rng: () => number
): {
  outcome: 'none' | 'hit' | 'miss';
  streakBonusStar: number;
  advancedTarget: boolean;
  roundFinished: boolean;
  poppedUpper?: string;
} {
  if (state.status !== 'playing') {
    return {
      outcome: 'none',
      streakBonusStar: 0,
      advancedTarget: false,
      roundFinished: false,
    };
  }

  // Top-most bubble wins (iterate from end)
  let hitIndex = -1;
  for (let i = state.bubbles.length - 1; i >= 0; i--) {
    const b = state.bubbles[i];
    const dist = Math.hypot(tapX - b.x, tapY - b.y);
    if (dist <= b.radius + 10) {
      hitIndex = i;
      break;
    }
  }

  if (hitIndex === -1) {
    return {
      outcome: 'none',
      streakBonusStar: 0,
      advancedTarget: false,
      roundFinished: false,
    };
  }

  const tapped = state.bubbles[hitIndex];
  const currentTarget = state.targetQueue[state.targetIndex];
  const isCorrect = isBubbleMatchingTarget(tapped, currentTarget);

  if (!isCorrect) {
    state.streak = 0;
    state.multiplier = 1;
    state.mistakes += 1;
    tapped.wobbleTimer = 0.35;
    emitCallout(state.callouts, tapped.x, tapped.y - 24, 'Try again!', '#D97706');
    return {
      outcome: 'miss',
      streakBonusStar: 0,
      advancedTarget: false,
      roundFinished: false,
    };
  }

  // Correct pop!
  const palette = BUBBLE_PALETTES[tapped.paletteIndex % BUBBLE_PALETTES.length];
  emitPopBurst(state.particles, tapped.x, tapped.y, palette.stroke, rng);
  state.bubbles.splice(hitIndex, 1);

  state.streak += 1;
  state.bestCombo = Math.max(state.bestCombo, state.streak);
  const { multiplier, bonusStarAwarded } = calculateStreakBonus(state.streak);
  state.multiplier = multiplier;
  state.bonusStars += bonusStarAwarded;
  const pts = 10 * multiplier;
  state.score += pts;
  state.bubblesPopped += 1;
  if (!state.poppedLetters.includes(tapped.letterUpper)) {
    state.poppedLetters.push(tapped.letterUpper);
  }

  const label =
    bonusStarAwarded > 0
      ? `+${pts} · +1 ★ Bonus!`
      : multiplier > 1
        ? `+${pts} (${multiplier}x!)`
        : `+${pts}`;
  emitCallout(state.callouts, tapped.x, tapped.y - 20, label, '#0D9488');

  const nextTargetIdx = state.targetIndex + 1;
  if (nextTargetIdx >= state.targetQueue.length) {
    state.targetIndex = nextTargetIdx;
    state.status = 'gameover';
    return {
      outcome: 'hit',
      streakBonusStar: bonusStarAwarded,
      advancedTarget: true,
      roundFinished: true,
      poppedUpper: tapped.letterUpper,
    };
  }

  state.targetIndex = nextTargetIdx;
  state.bubbles = spawnWaveForTarget(state, pool, width, height, rng);

  return {
    outcome: 'hit',
    streakBonusStar: bonusStarAwarded,
    advancedTarget: true,
    roundFinished: false,
    poppedUpper: tapped.letterUpper,
  };
}

export function calculateBubbleRoundStars(
  bestCombo: number,
  mistakes: number
): number {
  if (bestCombo >= 5 || mistakes <= 1) return 3;
  if (bestCombo >= 3 || mistakes <= 4) return 2;
  return 1;
}
