import { describe, it, expect } from '@jest/globals';
import { useBell } from '@/features/bell/composables/useBell';

const harness = () => {
  let clock = 0;
  let pending = null;
  const playSchedule = jest.fn(() => true);
  const bell = useBell({
    playSchedule,
    stopSchedule: () => {},
    now: () => clock,
    requestFrame: cb => { pending = cb; return 1; },
    cancelFrame: () => { pending = null; },
    reducedMotion: () => false,
  });
  const advance = ms => { clock += ms; const cb = pending; pending = null; cb?.(); };
  return { bell, playSchedule, advance, hasFrame: () => pending !== null };
};

const CLOCK = { hour: 3, minute: 20, label: '3:20' };

describe('useBell.show', () => {
  it('shows the tower with the typed time and never touches the audio', () => {
    const { bell, playSchedule } = harness();
    expect(bell.show(CLOCK)).toBe(true);
    expect(bell.current.value).toMatchObject({ label: '3:20', hour: 3, minute: 20 });
    expect(playSchedule).not.toHaveBeenCalled();
  });

  it('swings while it is up and comes down on its own', () => {
    const { bell, advance, hasFrame } = harness();
    bell.show(CLOCK);
    advance(16);
    expect(hasFrame()).toBe(true);
    expect(bell.angle.value).not.toBe(0);

    advance(2500);
    expect(bell.current.value).toBeNull();
    expect(bell.angle.value).toBe(0);
  });

  it('a bare time replaces a bell that is already ringing', () => {
    const { bell, playSchedule } = harness();
    bell.play({ hour: 1, minute: 15, label: '1:15' });
    bell.show(CLOCK);
    expect(bell.current.value.label).toBe('3:20');
    expect(playSchedule).toHaveBeenCalledTimes(1);
  });

  it('is cleared by the same path as a ring', () => {
    const { bell } = harness();
    bell.show(CLOCK);
    bell.clear();
    expect(bell.current.value).toBeNull();
  });

  it('returns false for nothing to show', () => {
    const { bell } = harness();
    expect(bell.show(null)).toBe(false);
    expect(bell.current.value).toBeNull();
  });
});
