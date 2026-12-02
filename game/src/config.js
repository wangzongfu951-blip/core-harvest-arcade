// Tunable numbers for Core Harvest, in one place so waves and feel can be balanced without hunting.
export const VIEW = { width: 960, height: 600 };
export const COLORS = {
  voidDeep: '#12173a',
  voidPanel: '#1b2150',
  ink: '#eef1ff',
  muted: '#9aa3d0',
  drone: '#4fe3c1',
  core: '#ffb347',
  shard: '#ff5a6e',
  shardDark: '#c93a4d',
  bullet: '#ffe9a8',
  banner: '#8b7bff',
  good: '#7dffb2',
};
export const DRONE = { radius: 14, accel: 1500, maxSpeed: 320, drag: 0.86, fireGap: 0.14, invulnTime: 1.6 };
export const BULLET = { speed: 560, radius: 4, life: 0.9 };
export const CORE = { radius: 10, life: 9, spawnGap: 1.4, baseScore: 25, riskScore: 60 };
export const SHARD = {
  sizes: [
    { radius: 30, score: 30, speed: 46 },
    { radius: 20, score: 20, speed: 66 },
    { radius: 13, score: 15, speed: 88 },
  ],
};
export const CHAIN = { max: 5, decay: 4.5 };
export const START_LIVES = 3;
