import { Point2D, StrokePath, getGlyphStrokes } from '../data/letterStrokes';
import { TraceMode } from '../types/game';

export interface TracingGlyphSpec {
  key: string; // 'A'..'Z' or 'a'..'z'
  strokes: StrokePath[];
}

export interface TraceEvaluationResult {
  hitCount: number;
  totalCheckpoints: number;
  coverage: number; // 0..1
  strokeRatios: number[]; // per-stroke coverage 0..1
  isComplete: boolean;
}

export function getTracingGlyphs(
  upperLetter: string,
  mode: TraceMode
): TracingGlyphSpec[] {
  const upper = upperLetter.toUpperCase();
  const lower = upper.toLowerCase();
  if (mode === 'upper') {
    return [{ key: upper, strokes: getGlyphStrokes(upper) }];
  }
  if (mode === 'lower') {
    return [{ key: lower, strokes: getGlyphStrokes(lower) }];
  }
  return [
    { key: upper, strokes: getGlyphStrokes(upper) },
    { key: lower, strokes: getGlyphStrokes(lower) },
  ];
}

export function sampleStrokeCheckpoints(
  strokes: StrokePath[],
  stepDist = 6.5
): { strokeIndex: number; point: Point2D }[] {
  const checkpoints: { strokeIndex: number; point: Point2D }[] = [];

  strokes.forEach((stroke, strokeIndex) => {
    if (stroke.length === 0) return;
    checkpoints.push({ strokeIndex, point: stroke[0] });
    if (stroke.length === 1) return;

    for (let i = 0; i < stroke.length - 1; i++) {
      const a = stroke[i];
      const b = stroke[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(len / stepDist));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        checkpoints.push({
          strokeIndex,
          point: {
            x: a.x + dx * t,
            y: a.y + dy * t,
          },
        });
      }
    }
  });

  return checkpoints;
}

export function evaluateTraceProgress(
  strokes: StrokePath[],
  drawnPoints: Point2D[],
  tolerance = 14
): TraceEvaluationResult {
  const checkpoints = sampleStrokeCheckpoints(strokes);
  if (checkpoints.length === 0) {
    return {
      hitCount: 0,
      totalCheckpoints: 0,
      coverage: 0,
      strokeRatios: [],
      isComplete: false,
    };
  }

  const tolSq = tolerance * tolerance;
  const perStrokeTotal = new Array<number>(strokes.length).fill(0);
  const perStrokeHit = new Array<number>(strokes.length).fill(0);
  let totalHit = 0;

  for (const cp of checkpoints) {
    perStrokeTotal[cp.strokeIndex] += 1;
    let matched = false;
    for (let j = 0; j < drawnPoints.length; j++) {
      const dp = drawnPoints[j];
      const dx = dp.x - cp.point.x;
      const dy = dp.y - cp.point.y;
      if (dx * dx + dy * dy <= tolSq) {
        matched = true;
        break;
      }
    }
    if (matched) {
      totalHit += 1;
      perStrokeHit[cp.strokeIndex] += 1;
    }
  }

  const coverage = totalHit / checkpoints.length;
  const strokeRatios = perStrokeTotal.map((total, idx) =>
    total > 0 ? perStrokeHit[idx] / total : 1
  );

  // Forgiving 3rd-grade threshold: ~68% overall checkpoints + at least 55% on each stroke
  const everyStrokeStarted = strokeRatios.every((r) => r >= 0.55);
  const isComplete = coverage >= 0.68 && everyStrokeStarted;

  return {
    hitCount: totalHit,
    totalCheckpoints: checkpoints.length,
    coverage,
    strokeRatios,
    isComplete,
  };
}

export function calculateStreakBonus(streak: number): {
  multiplier: number;
  bonusStarAwarded: number;
} {
  const multiplier =
    streak >= 7 ? 4 : streak >= 4 ? 3 : streak >= 2 ? 2 : 1;
  const bonusStarAwarded =
    streak === 3 || streak === 5 || (streak >= 10 && streak % 5 === 0) ? 1 : 0;
  return { multiplier, bonusStarAwarded };
}
