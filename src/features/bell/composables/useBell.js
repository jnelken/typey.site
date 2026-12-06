import { ref, getCurrentScope, onScopeDispose } from 'vue';
import { buildSchedule, scheduleDuration } from '@/features/bell/utils/westminster';
import { swingAngle } from '@/features/bell/utils/bellSwing';

// How long a bare time keeps the tower up. Long enough to read the caption and
// see one full swing, short enough that the page is clear by the next line.
const SHOW_SECONDS = 2.5;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The clock-tower bell: one deterministic schedule (westminster.js) drives both
 * the audio (via playSchedule, which owns the oscillators) and the swing.
 *
 * `playSchedule(events)` and `stopSchedule()` are injected from the sound system.
 * Audio being muted or unavailable never stops the bell from swinging.
 * Under prefers-reduced-motion the bell is shown still instead of swinging.
 */
export function useBell({
  playSchedule = () => false,
  stopSchedule = () => {},
  now = () => performance.now(),
  requestFrame = cb =>
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(cb)
      : setTimeout(() => cb(now()), 16),
  cancelFrame = id =>
    typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id),
  reducedMotion = prefersReducedMotion,
} = {}) {
  // { label, hour, minute, reducedMotion, seconds, shakes } while up, otherwise null.
  // `shakes` is true only for a ring; a bare time shows the tower without it.
  const current = ref(null);
  const angle = ref(0);

  let frame = null;
  let endTimer = null;
  let startedAt = 0;
  let events = [];
  let duration = 0;

  const stopLoop = () => {
    if (frame !== null) cancelFrame(frame);
    frame = null;
    if (endTimer !== null) clearTimeout(endTimer);
    endTimer = null;
  };

  const clear = () => {
    stopLoop();
    stopSchedule();
    events = [];
    current.value = null;
    angle.value = 0;
  };

  const tick = () => {
    frame = null;
    if (!current.value) return;
    const elapsed = (now() - startedAt) / 1000;
    if (elapsed >= duration) {
      clear();
      return;
    }
    angle.value = swingAngle(events, elapsed);
    frame = requestFrame(tick);
  };

  // `bell` is a parseBell() result. Returns false when it has nothing to ring.
  const play = bell => {
    clear();
    if (!bell) return false;
    events = buildSchedule({ minute: bell.minute, hour: bell.hour });
    if (events.length === 0) return false;

    duration = scheduleDuration(events);
    startedAt = now();
    const still = reducedMotion();
    current.value = {
      label: bell.label,
      hour: bell.hour,
      minute: bell.minute,
      reducedMotion: still,
      seconds: duration,
      shakes: true,
    };
    playSchedule(events);

    // Also end on a timer: background tabs pause animation frames, while the
    // audio schedule continues on the audio clock.
    endTimer = setTimeout(clear, duration * 1000);
    if (!still) frame = requestFrame(tick);
    return true;
  };

  // `clock` is a parseClockTime() result. The tower shows and swings once, the
  // way a toll would, but nothing is scheduled to the audio: a bare time is
  // something to look at, and "bell" after it is what rings. Shares the same
  // clear path, so Escape and retriggering take it down like a ring.
  const show = clock => {
    clear();
    if (!clock) return false;
    events = [{ time: 0, type: 'toll' }];
    duration = SHOW_SECONDS;
    startedAt = now();
    const still = reducedMotion();
    current.value = {
      label: clock.label,
      hour: clock.hour,
      minute: clock.minute,
      reducedMotion: still,
      seconds: duration,
      shakes: false,
    };
    endTimer = setTimeout(clear, duration * 1000);
    if (!still) frame = requestFrame(tick);
    return true;
  };

  if (getCurrentScope()) onScopeDispose(clear);

  return { current, angle, play, show, clear };
}
