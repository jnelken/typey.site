import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { effectScope } from 'vue';
import {
  shootingStarFromRolls,
  SHOOTING_STAR_BAND,
  SHOOTING_STAR_SLOPE_DEG,
  SHOOTING_STAR_TRAVEL_PX,
  SHOOTING_STARS_MAX_ACTIVE,
  SHOOTING_STARS_PER_HIT,
  SHOOTING_STAR_DURATION_MS,
} from '@/features/effects/utils/shootingStar';
import { useShootingStars } from '@/features/effects/composables/useShootingStars';

describe('shootingStarFromRolls', () => {
  it('starts inside the top band, across the screen and away from the edges', () => {
    [0, 0.25, 0.5, 0.99].forEach(roll => {
      const { x, y } = shootingStarFromRolls([roll, roll, roll, roll]);
      expect(y).toBeGreaterThanOrEqual(SHOOTING_STAR_BAND.top);
      expect(y).toBeLessThanOrEqual(SHOOTING_STAR_BAND.bottom);
      expect(x).toBeGreaterThan(0.1);
      expect(x).toBeLessThan(0.9);
    });
  });

  it('flies right for a low direction roll and left for a high one', () => {
    const right = shootingStarFromRolls([0.1, 0.5, 0.5, 0.5]);
    const left = shootingStarFromRolls([0.9, 0.5, 0.5, 0.5]);
    expect(Math.cos((right.angle * Math.PI) / 180)).toBeGreaterThan(0);
    expect(Math.cos((left.angle * Math.PI) / 180)).toBeLessThan(0);
  });

  it('always falls downward, so the head never flies up the screen', () => {
    [0, 0.5, 0.99].forEach(direction => {
      const { angle } = shootingStarFromRolls([direction, 0.5, 0.5, 0.5]);
      expect(Math.sin((angle * Math.PI) / 180)).toBeGreaterThan(0);
    });
  });

  it('keeps the slope within the configured range', () => {
    const shallow = shootingStarFromRolls([0.1, 0.5, 0.5, 0]).angle;
    const steep = shootingStarFromRolls([0.1, 0.5, 0.5, 0.999]).angle;
    expect(shallow).toBeCloseTo(SHOOTING_STAR_SLOPE_DEG.min);
    expect(steep).toBeLessThanOrEqual(SHOOTING_STAR_SLOPE_DEG.max);
  });

  it('reports the travel and lifetime the component animates', () => {
    const streak = shootingStarFromRolls([0.2, 0.2, 0.2, 0.2]);
    expect(streak.travel).toBe(SHOOTING_STAR_TRAVEL_PX);
    expect(streak.durationMs).toBe(SHOOTING_STAR_DURATION_MS);
  });
});

describe('useShootingStars', () => {
  let scope;
  beforeEach(() => {
    jest.useFakeTimers();
    scope = effectScope();
  });
  afterEach(() => {
    scope.stop();
    jest.useRealTimers();
  });

  const make = (overrides = {}) =>
    scope.run(() => useShootingStars({ reducedMotion: () => false, random: () => 0.5, ...overrides }));

  it('starts with no streaks', () => {
    expect(make().streaks.value).toEqual([]);
  });

  it('draws the configured number of streaks per correct line', () => {
    const shooting = make();
    expect(shooting.spawn()).toBe(SHOOTING_STARS_PER_HIT);
    expect(shooting.streaks.value).toHaveLength(SHOOTING_STARS_PER_HIT);
  });

  it('gives every streak its own id', () => {
    const shooting = make();
    shooting.spawn();
    const ids = shooting.streaks.value.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('never has more than the cap in the air at once', () => {
    const shooting = make();
    shooting.spawn();
    expect(shooting.spawn()).toBe(SHOOTING_STARS_MAX_ACTIVE - SHOOTING_STARS_PER_HIT);
    expect(shooting.spawn()).toBe(0);
    expect(shooting.streaks.value).toHaveLength(SHOOTING_STARS_MAX_ACTIVE);
  });

  it('takes each streak down once it has crossed the window', () => {
    const shooting = make();
    shooting.spawn();
    jest.advanceTimersByTime(SHOOTING_STAR_DURATION_MS - 1);
    expect(shooting.streaks.value).toHaveLength(SHOOTING_STARS_PER_HIT);
    jest.advanceTimersByTime(1);
    expect(shooting.streaks.value).toEqual([]);
  });

  it('draws nothing at all under prefers-reduced-motion', () => {
    const shooting = make({ reducedMotion: () => true });
    expect(shooting.spawn()).toBe(0);
    expect(shooting.streaks.value).toEqual([]);
  });

  it('clears every streak and its timer when the scope ends', () => {
    const shooting = make();
    shooting.spawn();
    shooting.clear();
    expect(shooting.streaks.value).toEqual([]);
    expect(jest.getTimerCount()).toBe(0);
  });
});
