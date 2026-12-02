// Sunpatch Garden — input: mouse clicks and keyboard shortcuts.
// Clicking a plot uses the selected tool on it; clicking the pond
// refills the can; clicking the market buys a seed; clicking the
// inventory picks a seed to plant. Keys 1-4, W, H and Space match.

import { CROP_ORDER, KEY_BINDINGS } from './config.js';
import { buySeed, endDay, harvestPlot, plantPlot, refillCan, waterPlot } from './garden.js';
import { INVENTORY, POND, TOOLBELT, plotAtPoint } from './render.js';

// Convert a mouse event on the canvas element to canvas coordinates.
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function pointIn(box, px, py) {
  return px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h;
}

// Which market seed cell, if any, is under this point.
function marketSeedAt(px, py) {
  for (let k = 0; k < CROP_ORDER.length; k += 1) {
    const x = 436 + k * 102;
    if (px >= x && px <= x + 100 && py >= 676 && py <= 730) return CROP_ORDER[k];
  }
  return null;
}

// Which inventory seed row, if any, is under this point.
function inventorySeedAt(state, px, py) {
  if (!pointIn(INVENTORY, px, py)) return null;
  for (let k = 0; k < CROP_ORDER.length; k += 1) {
    const y = INVENTORY.y + 66 + k * 30;
    if (py >= y && py <= y + 26) return CROP_ORDER[k];
  }
  return null;
}

// Which toolbelt row, if any, is under this point.
function toolAt(state, px, py) {
  if (!pointIn(TOOLBELT, px, py)) return null;
  for (let k = 0; k < 2; k += 1) {
    const y = TOOLBELT.y + 40 + k * 46;
    if (py >= y && py <= y + 38) return k === 0 ? 'can' : 'harvest';
  }
  return null;
}

// One click: route it to the pond, the market, a tool, a seed row, the
// End Day button, or a garden plot — in that order.
export function handleClick(state, canvas, event, playSound) {
  const { x, y } = canvasPoint(canvas, event);
  if (pointIn({ x: 1080, y: 14, w: 164, h: 38 }, x, y)) {
    endDay(state);
    playSound('day');
    return 'endDay';
  }
  if (pointIn(POND, x, y)) {
    if (refillCan(state)) playSound('water');
    return 'pond';
  }
  const marketSeed = marketSeedAt(x, y);
  if (marketSeed) {
    if (buySeed(state, marketSeed)) playSound('coin');
    return 'market';
  }
  const tool = toolAt(state, x, y);
  if (tool) {
    state.selectedTool = tool;
    state.message = tool === 'can'
      ? 'Watering can in hand — click a planted plot to water it.'
      : 'Harvest hand ready — click a READY crop to pick it.';
    state.messageAge = 0;
    playSound('click');
    return 'tool';
  }
  const seed = inventorySeedAt(state, x, y);
  if (seed) {
    state.selectedTool = 'seed';
    state.selectedSeed = seed;
    state.message = `${seed} seeds selected — click an empty plot to plant.`;
    state.messageAge = 0;
    playSound('click');
    return 'seed';
  }
  const plotIndex = plotAtPoint(state, x, y);
  if (plotIndex >= 0) {
    if (state.selectedTool === 'seed') {
      if (plantPlot(state, plotIndex)) playSound('plant');
    } else if (state.selectedTool === 'can') {
      if (waterPlot(state, plotIndex)) playSound('water');
    } else if (state.selectedTool === 'harvest') {
      if (harvestPlot(state, plotIndex)) playSound('harvest');
    }
    return 'plot';
  }
  return null;
}

// One key press: pick a seed, pick a tool, or end the day.
export function handleKey(state, event, playSound) {
  const binding = KEY_BINDINGS[event.code];
  if (!binding) return null;
  if (binding === 'endDay') {
    endDay(state);
    playSound('day');
    return 'endDay';
  }
  if (binding === 'can' || binding === 'harvest') {
    state.selectedTool = binding;
    state.message = binding === 'can'
      ? 'Watering can in hand — click a planted plot to water it.'
      : 'Harvest hand ready — click a READY crop to pick it.';
    state.messageAge = 0;
    playSound('click');
    return binding;
  }
  state.selectedTool = 'seed';
  state.selectedSeed = binding;
  state.message = `${binding} seeds selected — click an empty plot to plant.`;
  state.messageAge = 0;
  playSound('click');
  return binding;
}
