/**
 * Game configuration constants.
 * Default values match the GDD tuning parameters.
 * All values are centralized here so gameplay can be tuned in one place.
 */

export const PLAYER = {
  SPEED: 150,
  HP: 100,
  DASH_SPEED: 400,
  DASH_DURATION: 150,
  DASH_COOLDOWN: 1500,
  DASH_IFRAMES: 150,
  MAGNET_BASE: 40,
  HURT_COOLDOWN: 500,
} as const;

export const WEAPON = {
  FIRE_INTERVAL: 800,
  ARC_DEGREES: 45,
  PROJECTILE_SPEED: 300,
  PROJECTILE_COUNT: 1,
  DAMAGE_BASE: 10,
  PIERCE: 1,
} as const;

export const ENEMY = {
  SPEED_BASIC: 60,
  SPEED_FAST: 100,
  SPEED_ELITE: 50,
  HP_BASIC: 20,
  HP_ELITE: 100,
  DAMAGE_CONTACT: 10,
  DAMAGE_PROJECTILE: 8,
  XP_DROP: 1,
  SPAWN_RATE_BASE: 2.0,
  SPAWN_RATE_SCALE: 0.15,
  HP_SCALE: 1.1,
} as const;

export const BOSS = {
  HP: 2000,
  SPEED: 40,
  DAMAGE: 20,
  PHASE2_THRESHOLD: 0.5,
  ATTACK_INTERVAL: 2000,
} as const;

export const ECONOMY = {
  XP_PER_LEVEL_BASE: 10,
  XP_PER_LEVEL_SCALE: 1.15,
  ECHOES_PER_MINUTE: 25,
  ECHOES_KILL_BONUS: 0.1,
  HP_ORB_DROP_CHANCE: 0.05,
  HP_ORB_RESTORE: 15,
  XP_GEM_MAGNET_SPEED: 200,
} as const;

export const WAVES = {
  DURATION: 30,
  COUNT_TO_BOSS: 30,
  ELITE_SPAWN_START_WAVE: 5,
  ELITE_SPAWN_CHANCE: 0.03,
} as const;

export const GAME = {
  WIDTH: 1280,
  HEIGHT: 720,
  BG_COLOR: "#0a0a0f",
} as const;
