<template>
  <div v-if="streaks.length" class="shooting-stars" aria-hidden="true">
    <span
      v-for="streak in streaks"
      :key="streak.id"
      class="shooting-star"
      :style="{
        left: `${streak.x * 100}%`,
        top: `${streak.y * 100}%`,
        width: `${streak.length}px`,
        '--angle': `${streak.angle}deg`,
        '--travel': `${streak.travel}px`,
        animationDuration: `${streak.durationMs}ms`,
      }" />
  </div>
</template>

<script setup>
// A plain renderer over the streaks `useShootingStars` holds, in the same
// shape as NightSky and Balloons. Night only. Decorative: the child's letters
// are the same letters whether or not a streak crosses behind them.
defineProps({
  streaks: {
    type: Array,
    default: () => [],
  },
});
</script>

<style scoped>
.shooting-stars {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  /* Above the sky and the page, below the clock tower and the help pill. */
  z-index: 30;
}

/* A thin white streak whose bright head sits at its right end and leads the
   way it flies. The transform origin is that head, so the rotation aims it and
   the keyframes carry the whole streak along its own axis. Only drawn on the
   night sky (see useTypingApp), so it is white like the stars. */
.shooting-star {
  position: absolute;
  height: 2px;
  transform-origin: 100% 50%;
  transform: rotate(var(--angle)) translateX(0);
  border-radius: 2px;
  background: linear-gradient(to right, rgba(255, 255, 255, 0), var(--night-star, #ffffff) 80%);
  box-shadow: 0 0 8px 1px rgba(255, 255, 255, 0.6);
  opacity: 0;
  animation-name: shooting-star-fly;
  animation-timing-function: ease-in;
  animation-fill-mode: forwards;
}

@keyframes shooting-star-fly {
  0% {
    transform: rotate(var(--angle)) translateX(0);
    opacity: 0;
  }
  12% {
    opacity: 1;
  }
  100% {
    transform: rotate(var(--angle)) translateX(var(--travel));
    opacity: 0;
  }
}

/* Motion is off for these, so nothing should be drawn even if a stale streak
   reached the DOM. */
@media (prefers-reduced-motion: reduce) {
  .shooting-stars {
    display: none;
  }
}
</style>
