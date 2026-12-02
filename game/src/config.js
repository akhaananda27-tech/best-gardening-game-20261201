// Sunpatch Garden — configuration: crops, seasons, prices and tuning.
// Every number the garden logic needs lives here so the rest of the
// game reads like a recipe, not a spreadsheet.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The garden is a grid of soil beds. Each plot is one planting spot.
export const PLOT_COLS = 6;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

// A season lasts this many days; the year cycles Spring -> Winter.
export const DAYS_PER_SEASON = 5;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fce6e', sky: '#bfe8ff', leaf: '#7cc24f' },
  { id: 'summer', name: 'Summer', color: '#f2c14e', sky: '#aee3ff', leaf: '#4da34d' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: '#ffd9a8', leaf: '#d97b2f' },
  { id: 'winter', name: 'Winter', color: '#9fc4e8', sky: '#dfe9f5', leaf: '#7fa3c7' },
];

// Crops: what a seed costs, how many days it needs, what it sells for,
// which season it loves (double yield) and which season it hates (slow).
// Growth stages: 0 seed, 1 sprout, 2 growing, 3 mature.
export const CROPS = {
  carrot: {
    id: 'carrot', name: 'Carrot', seedPrice: 3, sellPrice: 8, growDays: 2,
    loves: 'spring', hates: 'winter', yield: 2,
    sprout: '#7cc24f', mature: '#e8821e', seedColor: '#c98a4b',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', seedPrice: 5, sellPrice: 14, growDays: 3,
    loves: 'summer', hates: 'winter', yield: 3,
    sprout: '#5da24a', mature: '#e23b2e', seedColor: '#d94f43',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', seedPrice: 6, sellPrice: 16, growDays: 3,
    loves: 'summer', hates: 'autumn', yield: 2,
    sprout: '#6faf4e', mature: '#f7c948', seedColor: '#8a6d2f',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedPrice: 8, sellPrice: 24, growDays: 4,
    loves: 'autumn', hates: 'spring', yield: 2,
    sprout: '#5da24a', mature: '#ef7d1a', seedColor: '#e8b25a',
  },
};

export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'pumpkin'];

// The watering can holds this much water; the pond refills it for free.
export const CAN_CAPACITY = 12;
export const WATER_PER_PLOT = 1;

// A watered plot grows one full stage a day; a dry plot grows half as fast.
export const GROWTH_WATERED = 1.0;
export const GROWTH_DRY = 0.5;

// Money the gardener starts with, and the season's harvest goal.
export const STARTING_COINS = 20;
export const SEASON_GOAL = 10;

// Keys: 1-4 pick a seed, W the can, H the harvest hand, Space ends the day.
export const KEY_BINDINGS = {
  Digit1: 'carrot',
  Digit2: 'tomato',
  Digit3: 'sunflower',
  Digit4: 'pumpkin',
  KeyW: 'can',
  KeyH: 'harvest',
  Space: 'endDay',
};
