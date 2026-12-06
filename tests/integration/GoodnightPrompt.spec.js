import { describe, it, expect, jest } from '@jest/globals';

jest.mock('@/features/analytics/analytics', () => ({
  capture: jest.fn(),
  initAnalytics: jest.fn(),
  isAnalyticsConfigured: jest.fn(() => false),
}));

import { render } from '@testing-library/vue';
import { nextTick } from 'vue';
import App from '@/App.vue';

const promptText = container =>
  container.querySelector('.word-prompt-word').textContent.replace(/\s+/g, ' ').trim().toLowerCase();

describe('goodnight as a prompt', () => {
  it('tapping the goodnight card makes it the prompt, and typing it counts and toggles night', async () => {
    const view = render(App);
    const input = view.container.querySelector('input, textarea');
    const line = async text => {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      await nextTick();
    };

    await line('qwerty');
    const card = [...document.querySelectorAll('.guide-card.secret.promptable')]
      .find(el => el.textContent.includes('goodnight'));
    expect(card).toBeTruthy();
    card.click();
    await nextTick();
    expect(promptText(view.container)).toBe('goodnight');

    await line('goodnight');
    expect(document.documentElement.classList.contains('goodnight')).toBe(true);
    expect(promptText(view.container)).not.toBe('goodnight');
  });

  it('other secret cards stay display-only', async () => {
    const view = render(App);
    const input = view.container.querySelector('input, textarea');
    input.value = 'qwerty';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await nextTick();

    const before = promptText(view.container);
    const card = [...document.querySelectorAll('.guide-card.secret')]
      .find(el => el.textContent.includes('silly'));
    card.click();
    await nextTick();
    expect(promptText(view.container)).toBe(before);
  });
});
