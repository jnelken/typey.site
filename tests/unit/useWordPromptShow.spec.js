import { describe, it, expect } from '@jest/globals';
import { useWordPrompt } from '@/features/typing/composables/useWordPrompt';

describe('useWordPrompt.showWord', () => {
  it('puts the word up as the prompt straight away', () => {
    const { promptWord, showWord } = useWordPrompt();
    showWord('good morning');
    expect(promptWord.value).toBe('good morning');
  });

  it('keeps the prompt that was up one step back', () => {
    const { promptWord, showWord, previousPromptWord } = useWordPrompt();
    const before = promptWord.value;
    showWord('sunrise');
    expect(previousPromptWord()).toBe(true);
    expect(promptWord.value).toBe(before);
  });
});
