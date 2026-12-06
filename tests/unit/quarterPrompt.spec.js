import { describe, it, expect } from '@jest/globals';
import { quarterPromptAt, promptKind, emojiForPrompt } from '@/features/typing/utils/promptWords';
import { useWordPrompt } from '@/features/typing/composables/useWordPrompt';

// Local-time dates, so the minute is the one the child sees.
const at = (hour, minute) => new Date(2026, 10, 14, hour, minute, 30);

describe('quarterPromptAt', () => {
  it.each([
    [1, 14, '1:15'],
    [11, 29, '11:30'],
    [5, 44, '5:45'],
    [7, 59, '8:00'],
    [11, 59, '12:00'],
    [12, 59, '1:00'],
    [23, 59, '12:00'],
  ])('at %i:%i the next quarter to type is "%s"', (hour, minute, expected) => {
    expect(quarterPromptAt(at(hour, minute))).toBe(expected);
  });

  it.each([[1, 0], [1, 13], [1, 15], [1, 30], [1, 58]])(
    'at %i:%i there is no quarter to steer toward',
    (hour, minute) => {
      expect(quarterPromptAt(at(hour, minute))).toBeNull();
    }
  );

  it('ignores anything that is not a date', () => {
    expect(quarterPromptAt(null)).toBeNull();
    expect(quarterPromptAt('1:14')).toBeNull();
  });
});

describe('time prompts', () => {
  it('are their own kind, with a clock-tower picture', () => {
    expect(promptKind('1:15')).toBe('time');
    expect(promptKind('12:00')).toBe('time');
    expect(emojiForPrompt('1:15')).toBe('🕰️');
  });

  it('leave the existing kinds alone', () => {
    expect(promptKind('20')).toBe('number');
    expect(promptKind('cat')).toBe('word');
  });
});

describe('useWordPrompt next prompt near a quarter', () => {
  it('offers the upcoming quarter as the next prompt at 1:14', () => {
    const { promptWord, nextPromptWord } = useWordPrompt({ now: () => at(1, 14) });
    nextPromptWord();
    expect(promptWord.value).toBe('1:15');
  });

  it('draws an ordinary prompt at any other minute', () => {
    const { promptWord, nextPromptWord } = useWordPrompt({ now: () => at(1, 10) });
    nextPromptWord();
    expect(promptWord.value).not.toBe('1:15');
  });
});
