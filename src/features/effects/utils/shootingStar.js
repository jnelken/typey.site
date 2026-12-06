// Shooting stars: a correct copy of the prompt draws a streak across the top of
// the window. Like the night sky, the geometry lives here rather than in the
// component, so the placement rules can be proven without a layout engine.

// How many streaks one correct line draws, and the most that may be in the air
// at once. A child who gets several right in a row should see a shower, not a
// screen full of motion.
export const SHOOTING_STARS_PER_HIT = 2;
export const SHOOTING_STARS_MAX_ACTIVE = 3;

// Long enough to read as a streak crossing the screen, short enough that it is
// gone before the next line is typed. The component sets this as the animation
// duration, so this is the one place it is tuned.
export const SHOOTING_STAR_DURATION_MS = 1100;

// How far a streak travels, in CSS pixels along its own direction.
export const SHOOTING_STAR_TRAVEL_PX = 520;
export const SHOOTING_STAR_LENGTH_PX = 150;

// Streaks begin in the top slice of the window, above the prompt, so they cross
// open sky rather than the word the child is copying.
export const SHOOTING_STAR_BAND = Object.freeze({ top: 0.03, bottom: 0.3 });

// Downward slope, in degrees below horizontal.
export const SHOOTING_STAR_SLOPE_DEG = Object.freeze({ min: 18, max: 42 });

/**
 * One streak from four rolls in [0, 1):
 *   [0] which way it flies (left or right)
 *   [1] where across the window it starts
 *   [2] where down the band it starts
 *   [3] how steep it falls
 *
 * Returns positions as viewport fractions and the rotation the streak's own
 * axis needs so its bright head leads the way it travels.
 */
export function shootingStarFromRolls([direction, across, down, slope]) {
  const flyingRight = direction < 0.5;
  const slopeDeg =
    SHOOTING_STAR_SLOPE_DEG.min + slope * (SHOOTING_STAR_SLOPE_DEG.max - SHOOTING_STAR_SLOPE_DEG.min);

  // Keep the start off both edges so the streak is fully on screen when it
  // appears, and out of the very middle where it would sit on the title.
  const x = 0.12 + across * 0.76;
  const y = SHOOTING_STAR_BAND.top + down * (SHOOTING_STAR_BAND.bottom - SHOOTING_STAR_BAND.top);

  // Screen y points down, so a positive slope is a fall. Flying left is the
  // mirror image of flying right, which is 180° minus the slope.
  const angleDeg = flyingRight ? slopeDeg : 180 - slopeDeg;

  return {
    x,
    y,
    angle: angleDeg,
    length: SHOOTING_STAR_LENGTH_PX,
    travel: SHOOTING_STAR_TRAVEL_PX,
    durationMs: SHOOTING_STAR_DURATION_MS,
  };
}
