import { describe, it, expect } from '@jest/globals';
import { daytimePrompt, NIGHT_EXIT_TRIGGERS, isNightExitTrigger } from '@/features/night/utils/nightMode';

describe('daytimePrompt', () => {
  it('always picks one of the daytime phrases that wake the page', () => {
    for (let i = 0; i < 200; i += 1) {
      const phrase = daytimePrompt();
      expect(NIGHT_EXIT_TRIGGERS).toContain(phrase);
      expect(isNightExitTrigger(phrase)).toBe(true);
    }
  });

  it('covers the whole list, including the last entry, with a roll at the very top', () => {
    const last = NIGHT_EXIT_TRIGGERS.length - 1;
    expect(daytimePrompt(() => 0)).toBe(NIGHT_EXIT_TRIGGERS[0]);
    expect(daytimePrompt(() => 0.9999999)).toBe(NIGHT_EXIT_TRIGGERS[last]);
  });
});
