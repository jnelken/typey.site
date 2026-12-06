import { ref, getCurrentScope, onScopeDispose } from 'vue';
import {
  SHOOTING_STARS_PER_HIT,
  SHOOTING_STARS_MAX_ACTIVE,
  SHOOTING_STAR_DURATION_MS,
  shootingStarFromRolls,
} from '@/features/effects/utils/shootingStar';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let streakCounter = 0;

/**
 * Shooting stars: `spawn()` draws a few streaks, each removed by its own timer
 * once it has crossed the window.
 *
 * Streaks are motion, so under prefers-reduced-motion nothing is drawn at all.
 * The number in the air is capped so a run of correct lines cannot pile up.
 */
export function useShootingStars({
  random = Math.random,
  reducedMotion = prefersReducedMotion,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
} = {}) {
  const streaks = ref([]);
  const timers = new Map();

  const remove = id => {
    streaks.value = streaks.value.filter(streak => streak.id !== id);
    if (timers.has(id)) clearTimer(timers.get(id));
    timers.delete(id);
  };

  const clear = () => {
    timers.forEach(timer => clearTimer(timer));
    timers.clear();
    streaks.value = [];
  };

  // Returns how many streaks were started, which is zero when motion is off or
  // the sky is already full.
  const spawn = (count = SHOOTING_STARS_PER_HIT) => {
    if (reducedMotion()) return 0;

    const room = SHOOTING_STARS_MAX_ACTIVE - streaks.value.length;
    const howMany = Math.max(0, Math.min(count, room));

    for (let i = 0; i < howMany; i += 1) {
      const id = ++streakCounter;
      const rolls = [random(), random(), random(), random()];
      streaks.value.push({ id, ...shootingStarFromRolls(rolls) });
      timers.set(id, setTimer(() => remove(id), SHOOTING_STAR_DURATION_MS));
    }
    return howMany;
  };

  if (getCurrentScope()) onScopeDispose(clear);

  return { streaks, spawn, clear };
}
