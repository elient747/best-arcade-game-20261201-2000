// Petalfall tuning: one screen, 1280x720, a moon-moth catching what the
// night garden drops. Every number here is picked so wave 1 feels gentle
// and wave 5 feels like a storm, without ever becoming unfair.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 648;
export const PLAYER_Y = 596;
export const PLAYER_SPEED = 560; // px per second, keyboard
export const PLAYER_HALF = 52; // catch radius around the moth
export const MAX_LIVES = 3;
export const COMBO_MAX = 5; // catch multiplier caps at x5
export const FALL_BASE = 150; // px per second, wave 1
export const FALL_PER_WAVE = 26;
export const WAVE_QUOTA = (wave) => 12 + 4 * (wave - 1); // petals to clear a bloom
export const WAVE_CLEAR_BONUS = (wave) => 100 * wave;
export const PETAL_POINTS = 10;
export const BLOOM_POINTS = 50; // golden bloom bonus
export const SPAWN_BASE = 0.62; // seconds between drops, wave 1
export const SPAWN_PER_WAVE = 0.05; // spawn interval shrinks this much per wave
export const SPAWN_MIN = 0.22;
export const SLOW_SECONDS = 5; // golden bloom slows the fall this long
