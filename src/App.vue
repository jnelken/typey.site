<template>
  <Container
    height="screen"
    center
    max-width="default"
    padding="lg"
    @click="handleGlobalClick">
    <div class="typing-app">
      <!-- Title and controls share one slim row so the word the child is
           copying gets the room instead. -->
      <header class="topbar">
        <Text
          tag="h1"
          size="lg"
          color="primary"
          weight="bold"
          font="mono"
          :caps="typingApp.isCapsLockEnabled.value">
          🎯 Typey Site
        </Text>
        <Toolbar />
      </header>

      <WordPrompt />

      <TypingArea />

      <InputSection ref="inputSection" />

      <div class="help-text">
        <Text size="sm" align="center" color="light">
          Type anything and press Enter to move to the next line
        </Text>
      </div>
    </div>

    <NightSky
      :active="typingApp.isNightModeActive.value"
      :stars="typingApp.nightStars.value" />
    <ShootingStars :streaks="typingApp.shootingStars.value" />
    <Balloons :balloons="typingApp.balloons.value" />
    <Emojis :effects="typingApp.emojiEffects.value" />
    <MathAnimation />
    <BatteryAnimation />
    <ClockTowerBell />
    <EatenFood :food="typingApp.eatenFood.value" />
    <PartyConfetti :bursts="typingApp.partyBursts.value" />
    <WordGuide />

    <pre v-if="showSpeechDebug" class="speech-debug">{{ typingApp.speechDebug.value }}</pre>
  </Container>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue';
import Container from './ui/Container.vue';
import Text from './ui/Text.vue';
import Toolbar from './features/typing/components/Toolbar.vue';
import WordPrompt from './features/typing/components/WordPrompt.vue';
import TypingArea from './features/typing/components/TypingArea.vue';
import InputSection from './features/typing/components/InputSection.vue';
import NightSky from './features/night/components/NightSky.vue';
import ShootingStars from './features/effects/components/ShootingStars.vue';
import Balloons from './features/effects/components/Balloons.vue';
import Emojis from './features/effects/components/Emojis.vue';
import MathAnimation from './features/math/components/MathAnimation.vue';
import BatteryAnimation from './features/percent/components/BatteryAnimation.vue';
import ClockTowerBell from './features/bell/components/ClockTowerBell.vue';
import EatenFood from './features/eaten/components/EatenFood.vue';
import PartyConfetti from './features/party/components/PartyConfetti.vue';
import WordGuide from './features/typing/components/WordGuide.vue';
import { createTypingApp, provideTypingApp } from './composables/useTypingApp';

const inputSection = ref(null);
const showSpeechDebug = new URLSearchParams(window.location.search).has('debug');

// Create and provide the typing app context
const typingApp = createTypingApp();
provideTypingApp(typingApp);

// The screen shakes for as long as the bell rings, unless motion is reduced.
// Done on <html> so the class survives any re-render of the app.
const SHAKE_CLASS = 'bell-shaking';
watch(
  () => typingApp.bell.value,
  bell => {
    const root = document.documentElement;
    root.classList.remove(SHAKE_CLASS);
    if (!bell || bell.reducedMotion || !bell.shakes) return;
    root.style.setProperty('--bell-seconds', `${bell.seconds}s`);
    // Restart the shake when a new bell rings straight after one.
    void root.offsetWidth;
    root.classList.add(SHAKE_CLASS);
  }
);

const focusInput = () => {
  if (inputSection.value) {
    inputSection.value.focus();
  }
};

// Anything a child types into (the Words search, the settings fields) keeps its
// focus; only the typing line should take it back.
const isTextEntry = element =>
  !!element && typeof element.matches === 'function' &&
  element.matches('input, textarea, select, [contenteditable="true"]');

const handleGlobalClick = event => {
  // Don't refocus if clicking on the input itself, or on a field
  if (event.target.closest('.input-section')) {
    return;
  }
  if (event.target.closest('input, textarea, select, [contenteditable]')) {
    return;
  }

  // Small delay to allow click actions to complete. Checked again when it fires:
  // a search box that was clicked into, or a Words/Settings panel still open,
  // keeps the focus it has.
  setTimeout(() => {
    if (document.querySelector('.modal-overlay')) return;
    if (isTextEntry(document.activeElement)) return;
    focusInput();
  }, 500);
};

onMounted(() => {
  typingApp.initApp();

  nextTick(() => {
    if (inputSection.value) {
      inputSection.value.focus();
    }
  });
});
</script>

<style scoped>
.typing-app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  position: relative;
}

.topbar {
  position: sticky;
  top: 0;
  /* Keep controls above the fixed input and effects, but below app-wide modals. */
  z-index: 1450;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) 0;
  /* The toolbar reserves the top layer for its controls, but its empty space
     must not hide scenery or swallow a balloon tap behind it. */
  pointer-events: none;
  flex-shrink: 0;
}

/* Give the readable chrome its own surface rather than painting a full-width
   band over animations. Toolbar is a component child, hence :deep(). */
.topbar h1,
.topbar :deep(.toolbar) {
  /* Effects can pass behind readable chrome without being cut off by a solid
     strip; Goodnight overrides this with fully transparent scenery. */
  background: color-mix(in srgb, var(--color-background) 85%, transparent);
  transition: background-color 0.5s ease;
}

.topbar :deep(.toolbar) {
  padding: var(--spacing-xs);
  border-radius: var(--radius-full);
  pointer-events: auto;
}

@media (max-width: 480px) {
  .topbar h1 {
    font-size: var(--font-size-base);
  }
}

.help-text {
  position: fixed;
  bottom: 120px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.9);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  z-index: 50;
}

.speech-debug {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  margin: 0;
  padding: 6px 10px;
  font-size: 11px;
  line-height: 1.4;
  white-space: pre-wrap;
  word-break: break-word;
  background: rgba(0, 0, 0, 0.85);
  color: #0f0;
}
</style>
