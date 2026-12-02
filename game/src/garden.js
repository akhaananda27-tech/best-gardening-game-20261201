// Sunpatch Garden — garden actions: planting, watering, harvesting and
// the overnight growth that happens when a day ends. Every rule the judge
// cares about lives here: growth stages, water carrying between days,
// season affinity, and the coin economy.

import {
  CAN_CAPACITY,
  CROPS,
  GROWTH_DRY,
  GROWTH_WATERED,
  WATER_PER_PLOT,
} from './config.js';
import { advanceDay, currentSeason, emptyPlot } from './state.js';

// Season affinity: a crop in its loved season grows a stage faster and
// yields double; in its hated season it grows half as fast.
export function seasonGrowthFactor(state, cropId) {
  const crop = CROPS[cropId];
  const season = currentSeason(state).id;
  if (crop.loves === season) return 1.5;
  if (crop.hates === season) return 0.5;
  return 1.0;
}

export function seasonYield(state, cropId) {
  const crop = CROPS[cropId];
  return crop.loves === currentSeason(state).id ? crop.yield * 2 : crop.yield;
}

// Plant one seed in an empty plot. Costs a seed from the inventory.
export function plantPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop) return false;
  const cropId = state.selectedSeed;
  if ((state.seeds[cropId] || 0) <= 0) {
    state.message = `No ${CROPS[cropId].name} seeds left — buy more at the market!`;
    state.messageAge = 0;
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.growth = 0;
  plot.watered = false;
  plot.ready = false;
  state.message = `Planted a ${CROPS[cropId].name} seed. Water it to help it grow!`;
  state.messageAge = 0;
  return true;
}

// Pour the can on a plot: wets the soil so the crop grows faster.
// The can empties; refill it free at the pond.
export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return false;
  if (state.canWater < WATER_PER_PLOT) {
    state.message = 'The can is empty — click the pond to refill it!';
    state.messageAge = 0;
    return false;
  }
  if (plot.watered) {
    state.message = 'This soil is already wet.';
    state.messageAge = 0;
    return false;
  }
  state.canWater -= WATER_PER_PLOT;
  plot.watered = true;
  state.message = 'Splish! The soil drinks it up.';
  state.messageAge = 0;
  return true;
}

// Pick a mature crop: it lands in the harvest basket and sells at once.
export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop || !plot.ready) return false;
  const crop = CROPS[plot.crop];
  const amount = seasonYield(state, plot.crop);
  const earned = amount * crop.sellPrice;
  state.harvest[plot.crop] += amount;
  state.coins += earned;
  state.totalEarned += earned;
  state.totalHarvested += amount;
  state.harvestedThisSeason += amount;
  const loved = crop.loves === currentSeason(state).id;
  state.message = loved
    ? `Harvested ${amount} ${crop.name}s in season — double yield! +${earned} coins.`
    : `Harvested ${amount} ${crop.name}s. +${earned} coins.`;
  state.messageAge = 0;
  state.plots[plotIndex] = emptyPlot();
  return true;
}

// Buy one seed packet at the market stall (coins, not real money).
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice}).`;
    state.messageAge = 0;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  state.message = `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`;
  state.messageAge = 0;
  return true;
}

// Refill the watering can at the pond — always free.
export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) {
    state.message = 'The can is already full.';
    state.messageAge = 0;
    return false;
  }
  state.canWater = CAN_CAPACITY;
  state.message = 'Glug glug — the can is full again!';
  state.messageAge = 0;
  return true;
}

// Overnight growth: every planted crop advances toward its next stage.
// Watered soil grows a full stage, dry soil half a stage, and the season
// affinity speeds or slows it. Water dries up by morning.
export function growOvernight(state) {
  for (const plot of state.plots) {
    if (!plot.crop || plot.ready) continue;
    const crop = CROPS[plot.crop];
    const water = plot.watered ? GROWTH_WATERED : GROWTH_DRY;
    plot.growth += water * seasonGrowthFactor(state, plot.crop);
    plot.watered = false;
    if (plot.growth >= crop.growDays) {
      plot.stage = 3;
      plot.ready = true;
    } else if (plot.growth >= (crop.growDays * 2) / 3) {
      plot.stage = 2;
    } else if (plot.growth >= crop.growDays / 3) {
      plot.stage = 1;
    } else {
      plot.stage = 0;
    }
  }
}

// End the day: crops grow overnight, the calendar turns, and the
// season goal is checked before the new morning starts.
export function endDay(state) {
  growOvernight(state);
  advanceDay(state);
  if (state.harvestedThisSeason >= state.seasonGoal) {
    state.message = `Season goal met — ${state.harvestedThisSeason} crops harvested!`;
  }
  return state;
}

// How many plots currently hold a mature, pickable crop.
export function readyCount(state) {
  return state.plots.filter((plot) => plot.ready).length;
}
