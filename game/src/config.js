// Gobble Dash — the turkey's great escape.
// One place for the numbers the whole game shares: the field, the turkey's body,
// the chase, the stages and the keys. No art or sound lives here, only tuning.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';

// The turkey: a fixed spot on the screen while the world scrolls past it.
export const TURKEY = {
  x: 230,
  width: 72,
  height: 88,
  duckWidth: 84,
  duckHeight: 52,
  jumpVelocity: -900,
  gravity: 1600,
};

// The farmer: he gains on every stumble and falls back while the turkey runs clean.
// gap is the pixels between the farmer's front and the turkey's tail.
export const FARMER = {
  width: 64,
  height: 118,
  startGap: 150,
  maxGap: 160,
  catchGap: 12,
  stumbleGain: 50,
  cleanRecovery: 12,
};

// The run: speed grows with distance, and the woods — the escape — wait at 1500 m.
export const RUN = {
  startSpeed: 260,
  maxSpeed: 540,
  speedPerMetre: 0.12,
  escapeMetres: 1500,
  pixelsPerMetre: 50,
  lives: 3,
  cornScore: 25,
};

// Three stages, farmyard to kitchen, each with its own palette, props and dangers.
// The oven and the carving knife grow common as the turkey nears the kitchen.
export const STAGES = [
  { name: 'FARMYARD', from: 0, sky: ['#ffd98a', '#ff9e5e'], ground: '#7da65a', dirt: '#8a6a42', prop: 'farm' },
  { name: 'BARN', from: 400, sky: ['#f7b267', '#e07a4f'], ground: '#6d8f4e', dirt: '#7a5c38', prop: 'barn' },
  { name: 'KITCHEN', from: 900, sky: ['#f2a65a', '#c96f3f'], ground: '#a9805a', dirt: '#8c6a4a', prop: 'kitchen' },
  { name: 'WOODS', from: 1500, sky: ['#9fd08a', '#5d9b6a'], ground: '#4f7d4a', dirt: '#6a4f33', prop: 'woods' },
];

// Obstacles: what they are, how big, and whether the turkey jumps or ducks.
export const OBSTACLES = {
  fence: { width: 40, height: 70, dodge: 'jump' },
  hay: { width: 72, height: 62, dodge: 'jump' },
  oven: { width: 72, height: 108, dodge: 'jump' },
  knife: { width: 72, height: 34, dodge: 'jump' },
  hangknife: { width: 30, height: 0, dodge: 'duck' }, // hangs from the top; the gap below is the way through
};
export const HANG_GAP = 64; // free space under a hanging knife, in pixels

// Screen names the renderer and the loop share.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';
