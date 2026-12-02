// Sunpatch Garden — state: the garden, the gardener's pockets and the calendar.
// State is plain data so a screenshot preset can build any moment in a
// season by filling it in, and the game loop only ever mutates it through
// the garden actions in garden.js.

import {
  CAN_CAPACITY,
  CROP_ORDER,
  DAYS_PER_SEASON,
  PLOT_COUNT,
  SEASON_GOAL,
  SEASONS,
  STARTING_COINS,
} from './config.js';

// One empty soil plot: nothing planted, dry, no growth yet.
export function emptyPlot() {
  return { crop: null, stage: 0, growth: 0, watered: false, ready: false };
}

// A fresh garden on the first morning of Spring, Day 1.
export function createGardenState() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push(emptyPlot());
  }
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = id === 'carrot' ? 4 : 2;
    harvest[id] = 0;
  }
  return {
    day: 1,
    seasonIndex: 0,
    dayInSeason: 1,
    coins: STARTING_COINS,
    seeds,
    harvest,
    harvestedThisSeason: 0,
    seasonGoal: SEASON_GOAL,
    totalHarvested: 0,
    totalEarned: 0,
    canWater: CAN_CAPACITY,
    selectedTool: 'can',
    selectedSeed: 'carrot',
    message: 'Welcome to Sunpatch Garden! Pick a seed, plant it, water it.',
    messageAge: 0,
    plots,
    dayOver: false,
    // The pond sparkles; the farmer idles by the beds.
    pondGlint: 0,
  };
}

// The season the calendar currently shows.
export function currentSeason(state) {
  return SEASONS[state.seasonIndex];
}

// Days left before the season turns (the calendar counts these down).
export function daysLeftInSeason(state) {
  return DAYS_PER_SEASON - state.dayInSeason + 1;
}

// Move the calendar one morning forward; seasons roll over after
// DAYS_PER_SEASON days and the season harvest goal resets.
export function advanceDay(state) {
  state.day += 1;
  state.dayInSeason += 1;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    state.harvestedThisSeason = 0;
    state.message = `A new season begins: ${currentSeason(state).name}!`;
  } else {
    state.message = `Day ${state.day} — ${currentSeason(state).name}. The garden wakes up.`;
  }
  state.messageAge = 0;
  state.dayOver = false;
}

// Coins currently in the gardener's pocket.
export function coinsOf(state) {
  return state.coins;
}

// How many seeds of one crop the gardener still holds.
export function seedsOf(state, cropId) {
  return state.seeds[cropId] || 0;
}

// How much of one crop sits in the harvest basket.
export function harvestOf(state, cropId) {
  return state.harvest[cropId] || 0;
}
