import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

jest.mock('@/features/analytics/analytics', () => ({
  capture: jest.fn(),
  initAnalytics: jest.fn(),
  isAnalyticsConfigured: jest.fn(() => false),
}));

import { render } from '@testing-library/vue';
import { nextTick } from 'vue';
import App from '@/App.vue';
import { NIGHT_EXIT_TRIGGERS } from '@/features/night/utils/nightMode';
import { capture } from '@/features/analytics/analytics';

const original = global.AudioContext;

// Mounts the whole app and talks to it the way a child does: type, then Enter.
const mountApp = () => {
  const view = render(App);
  const input = view.container.querySelector('input, textarea');
  const type = async text => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
  };
  const enter = async () => {
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await nextTick();
  };
  const line = async text => {
    await type(text);
    await enter();
  };
  return { ...view, type, enter, line };
};

// The prompt renders spaces between words as non-breaking ones.
const promptText = container =>
  container.querySelector('.word-prompt-word').textContent.replace(/\s+/g, ' ').trim().toLowerCase();

const streaks = container => container.querySelectorAll('.shooting-star');

describe('Shooting stars on a correct prompt', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    global.AudioContext = jest.fn(() => ({
      currentTime: 0, state: 'running', destination: {},
      createGain: () => ({ connect() {}, disconnect() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} } }),
      createOscillator: () => ({ connect() {}, disconnect() {}, start() {}, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }),
    }));
  });
  afterEach(() => {
    global.AudioContext = original;
    jest.useRealTimers();
  });

  it('draws no streaks in daylight, even for a correct prompt', async () => {
    const app = mountApp();
    await nextTick();
    const wanted = promptText(app.container);

    await app.line(wanted);
    expect(streaks(app.container)).toHaveLength(0);
  });

  it('draws streaks at night when the prompt is typed right, and not when typed wrong', async () => {
    const app = mountApp();
    await app.line('goodnight');
    const wanted = promptText(app.container);

    await app.line('definitely not the prompt');
    expect(streaks(app.container)).toHaveLength(0);

    await app.line(wanted);
    expect(streaks(app.container).length).toBeGreaterThan(0);
  });

  it('shows the clock tower for a time with a colon, without ringing it', async () => {
    const app = mountApp();
    await app.line('3:20');

    const tower = app.container.querySelector('[data-testid="clock-tower-bell"]');
    expect(tower).not.toBeNull();
    expect(tower.textContent).toContain('3:20');
  });

  it('a quarter-hour typed with a colon rings the bell without the word "bell"', async () => {
    const app = mountApp();
    await app.line('1:15');
    const tower = app.container.querySelector('[data-testid="clock-tower-bell"]');
    expect(tower.textContent).toContain('1:15');
    expect(capture).toHaveBeenCalledWith('easter_egg_triggered', { quarter: 15, egg: 'clock_bell' });
  });

  it('shakes the screen while a quarter rings, and stops when the bell ends', async () => {
    jest.useFakeTimers();
    const app = mountApp();
    await app.line('1:15');
    expect(document.documentElement.classList.contains('bell-shaking')).toBe(true);
    expect(document.documentElement.style.getPropertyValue('--bell-seconds')).toMatch(/s$/);

    jest.advanceTimersByTime(20000);
    await nextTick();
    expect(document.documentElement.classList.contains('bell-shaking')).toBe(false);
    jest.useRealTimers();
  });

  it('does not shake the screen for a bare colon time', async () => {
    const app = mountApp();
    await app.line('3:20');
    expect(document.documentElement.classList.contains('bell-shaking')).toBe(false);
  });

  it('a bell after the time still rings it, as before', async () => {
    const app = mountApp();
    await app.line('1:15pm bell');
    const tower = app.container.querySelector('[data-testid="clock-tower-bell"]');
    expect(tower.textContent).toContain('1:15');
  });

  it('puts a daytime phrase up top when night begins', async () => {
    const app = mountApp();
    await app.line('goodnight');

    const shown = promptText(app.container);
    expect(NIGHT_EXIT_TRIGGERS).toContain(shown);
  });

  it('typing that daytime phrase wakes the page back up', async () => {
    const app = mountApp();
    await app.line('goodnight');
    const shown = promptText(app.container);

    await app.line(shown);
    expect(document.documentElement.classList.contains('goodnight')).toBe(false);
  });
});
