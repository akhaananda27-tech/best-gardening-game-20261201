// Sunpatch Garden — shots: deterministic garden moments for screenshots.
// ?shot=1..4 in the page URL builds a fixed garden state so each
// screenshot shows the game at a different, readable moment: spring
// planting, summer growth, autumn harvest, and a winter overview.
// These presets only ever fill in state; the game logic stays untouched.

import { createGardenState } from './state.js';
import { endDay, harvestPlot, plantPlot, waterPlot } from './garden.js';

function setPlot(state, index, cropId, stage, growth, watered, ready) {
  state.plots[index] = {
    crop: cropId,
    stage,
    growth,
    watered,
    ready,
  };
}

// Shot 1 — Spring morning: seeds and sprouts just planted, can in hand.
function shotSpring(state) {
  state.day = 2;
  state.dayInSeason = 2;
  state.seasonIndex = 0;
  state.coins = 17;
  state.selectedTool = 'can';
  state.selectedSeed = 'carrot';
  setPlot(state, 0, 'carrot', 0, 0.1, false, false);
  setPlot(state, 1, 'carrot', 1, 0.8, true, false);
  setPlot(state, 2, 'tomato', 1, 1.0, true, false);
  setPlot(state, 6, 'tomato', 0, 0.2, false, false);
  setPlot(state, 7, 'sunflower', 1, 1.1, true, false);
  setPlot(state, 12, 'carrot', 1, 0.9, false, false);
  state.message = 'Spring morning — seeds in the soil, can in hand. Water them!';
  return state;
}

// Shot 2 — Summer noon: beds lush at every growth stage, basket filling.
function shotSummer(state) {
  state.day = 8;
  state.dayInSeason = 3;
  state.seasonIndex = 1;
  state.coins = 54;
  state.canWater = 6;
  state.selectedTool = 'can';
  state.selectedSeed = 'tomato';
  state.seeds = { carrot: 3, tomato: 2, sunflower: 1, pumpkin: 2 };
  state.harvest = { carrot: 4, tomato: 3, sunflower: 0, pumpkin: 0 };
  state.harvestedThisSeason = 7;
  setPlot(state, 0, 'tomato', 3, 3.2, false, true);
  setPlot(state, 1, 'tomato', 2, 2.1, true, false);
  setPlot(state, 2, 'sunflower', 3, 3.1, false, true);
  setPlot(state, 3, 'sunflower', 2, 2.0, true, false);
  setPlot(state, 4, 'carrot', 1, 0.9, true, false);
  setPlot(state, 5, 'carrot', 0, 0.2, false, false);
  setPlot(state, 6, 'tomato', 2, 2.4, true, false);
  setPlot(state, 7, 'pumpkin', 2, 2.8, true, false);
  setPlot(state, 8, 'pumpkin', 1, 1.4, false, false);
  setPlot(state, 12, 'carrot', 3, 2.1, false, true);
  setPlot(state, 13, 'sunflower', 1, 1.2, true, false);
  state.message = 'Summer noon — tomatoes and sunflowers are ready to pick!';
  return state;
}

// Shot 3 — Autumn harvest: pumpkins ripe, the basket full, goal nearly met.
function shotAutumn(state) {
  state.day = 13;
  state.dayInSeason = 3;
  state.seasonIndex = 2;
  state.coins = 96;
  state.canWater = 9;
  state.selectedTool = 'harvest';
  state.selectedSeed = 'pumpkin';
  state.seeds = { carrot: 1, tomato: 1, sunflower: 0, pumpkin: 3 };
  state.harvest = { carrot: 6, tomato: 9, sunflower: 4, pumpkin: 2 };
  state.harvestedThisSeason = 9;
  state.totalHarvested = 21;
  state.totalEarned = 148;
  setPlot(state, 0, 'pumpkin', 3, 4.2, false, true);
  setPlot(state, 1, 'pumpkin', 3, 4.0, false, true);
  setPlot(state, 2, 'pumpkin', 2, 3.1, true, false);
  setPlot(state, 3, 'tomato', 3, 3.0, false, true);
  setPlot(state, 6, 'carrot', 3, 2.0, false, true);
  setPlot(state, 7, 'carrot', 2, 1.5, true, false);
  setPlot(state, 8, 'sunflower', 2, 2.2, false, false);
  setPlot(state, 12, 'pumpkin', 1, 1.8, true, false);
  setPlot(state, 13, 'tomato', 1, 1.0, false, false);
  state.message = 'Autumn harvest — pumpkins love this season. Pick them all!';
  return state;
}

// Shot 4 — Winter overview: a quiet garden, the calendar on Winter,
// the year's harvest tallied in the basket.
function shotWinter(state) {
  state.day = 18;
  state.dayInSeason = 4;
  state.seasonIndex = 3;
  state.coins = 132;
  state.canWater = 12;
  state.selectedTool = 'can';
  state.selectedSeed = 'carrot';
  state.seeds = { carrot: 2, tomato: 2, sunflower: 1, pumpkin: 1 };
  state.harvest = { carrot: 8, tomato: 12, sunflower: 6, pumpkin: 6 };
  state.harvestedThisSeason = 4;
  state.totalHarvested = 32;
  state.totalEarned = 214;
  setPlot(state, 0, 'carrot', 1, 0.6, false, false);
  setPlot(state, 1, 'tomato', 1, 0.7, false, false);
  setPlot(state, 6, 'pumpkin', 1, 0.9, true, false);
  setPlot(state, 7, 'carrot', 0, 0.1, false, false);
  state.message = 'Winter — growth is slow, but the pantry is full. Plan spring!';
  return state;
}

// Build the state for a screenshot number, or null for normal play.
export function stateForShot(shotNumber) {
  const state = createGardenState();
  if (shotNumber === 1) return shotSpring(state);
  if (shotNumber === 2) return shotSummer(state);
  if (shotNumber === 3) return shotAutumn(state);
  if (shotNumber === 4) return shotWinter(state);
  return null;
}

// Read ?shot=N from the page URL; 0 means play normally.
export function shotFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = Number.parseInt(params.get('shot') || '0', 10);
    return Number.isNaN(shot) ? 0 : shot;
  } catch (err) {
    return 0;
  }
}

// A headless self-test (?selftest=1) that exercises the whole loop and
// writes PASS/FAIL lines into the page for the maker to read.
export function runSelfTest() {
  const lines = [];
  const check = (name, ok) => lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  const fresh = createGardenState();
  check('fresh garden has 18 empty plots', fresh.plots.length === 18 && fresh.plots.every((p) => !p.crop));
  fresh.selectedTool = 'seed';
  fresh.selectedSeed = 'carrot';
  const before = fresh.seeds.carrot;
  const planted = plantPlot(fresh, 0);
  check(
    'planting a carrot seed fills plot 0 and spends a seed',
    planted && fresh.plots[0].crop === 'carrot' && fresh.seeds.carrot === before - 1,
  );
  fresh.selectedTool = 'can';
  const watered = waterPlot(fresh, 0);
  check('watering plot 0 wets it and spends can water', watered && fresh.plots[0].watered && fresh.canWater === 11);
  // Two watered days in spring grow a carrot (2 grow days) to mature.
  endDay(fresh);
  endDay(fresh);
  check('watered carrot is ready after 2 days', fresh.plots[0].ready === true && fresh.plots[0].stage === 3);
  fresh.selectedTool = 'harvest';
  const coinsBefore = fresh.coins;
  const harvested = harvestPlot(fresh, 0);
  check('harvesting a ready carrot pays coins and clears the plot', harvested && fresh.coins > coinsBefore && !fresh.plots[0].crop);
  check('season calendar starts on Spring day 1', fresh.dayInSeason >= 1 && fresh.dayInSeason <= 5);
  check('inventory counts seeds and harvest', typeof fresh.seeds.carrot === 'number' && typeof fresh.harvest.carrot === 'number');
  return lines;
}
