// Sunpatch Garden — render: everything the player sees is drawn on one
// canvas, so a screenshot is always exactly what the game looks like:
// beds with crops at several stages, the farmer holding the watering can,
// the seed and harvest inventory, and the season calendar.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CROP_ORDER,
  CROPS,
  DAYS_PER_SEASON,
  PLOT_COLS,
  SEASONS,
} from './config.js';
import {
  currentSeason,
  daysLeftInSeason,
  harvestOf,
  seedsOf,
} from './state.js';
import { readyCount } from './garden.js';

// Garden bed geometry: six columns by three rows of soil plots.
export const BED = { x: 36, y: 96, w: 128, h: 128, gapX: 14, gapY: 18 };
export const POND = { x: 36, y: 640, w: 250, h: 104 };
export const END_DAY_BUTTON = { x: 1080, y: 14, w: 164, h: 38 };
export const TOOLBELT = { x: 880, y: 96, w: 364, h: 148 };
export const CALENDAR = { x: 880, y: 260, w: 364, h: 168 };
export const INVENTORY = { x: 880, y: 444, w: 364, h: 300 };
export const MARKET = { x: 420, y: 640, w: 424, h: 104 };

// Where one plot sits on the canvas.
export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  return {
    x: BED.x + col * (BED.w + BED.gapX),
    y: BED.y + row * (BED.h + BED.gapY),
    w: BED.w,
    h: BED.h,
  };
}

// Hit-test the plots: which plot, if any, is under this canvas point.
export function plotAtPoint(state, px, py) {
  for (let i = 0; i < state.plots.length; i += 1) {
    const r = plotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, cropId, stage, cx, cy, scale) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (stage === 0) {
    // Freshly planted: three little seeds in the soil.
    ctx.fillStyle = crop.seedColor;
    for (const [dx, dy] of [[-14, 4], [0, -2], [14, 5]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 4, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves pushing out of the soil.
    ctx.strokeStyle = '#3f7d2c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -8);
    ctx.stroke();
    ctx.fillStyle = '#7cc24f';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 10, -8, 10, 5, s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    // Growing: a bushy plant, not yet fruiting.
    ctx.fillStyle = '#4da34d';
    for (const [dx, dy, r] of [[-16, 0, 12], [0, -12, 14], [16, 0, 12], [0, 4, 12]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6cbf5e';
    ctx.beginPath();
    ctx.arc(-6, -8, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mature: the crop itself, ready to pick, with a golden sparkle.
    drawMatureCrop(ctx, cropId, crop);
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 22, -26);
  }
  ctx.restore();
}

function drawMatureCrop(ctx, cropId, crop) {
  ctx.fillStyle = '#4da34d';
  for (const [dx, dy, r] of [[-16, 2, 11], [0, -10, 13], [16, 2, 11]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (cropId === 'carrot') {
    ctx.fillStyle = '#e8821e';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(dx - 7, 6);
      ctx.lineTo(dx + 7, 6);
      ctx.lineTo(dx, 26);
      ctx.closePath();
      ctx.fill();
    }
  } else if (cropId === 'tomato') {
    ctx.fillStyle = '#e23b2e';
    for (const [dx, dy] of [[-12, 10], [10, 12], [0, -2]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'sunflower') {
    ctx.strokeStyle = '#3f7d2c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -22);
    ctx.stroke();
    ctx.fillStyle = '#f7c948';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 15, -24 + Math.sin(a) * 15, 8, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.arc(0, -24, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'pumpkin') {
    ctx.fillStyle = '#ef7d1a';
    ctx.beginPath();
    ctx.ellipse(0, 12, 24, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85f0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 12, 12, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#3f7d2c';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(4, -12, 10, -12);
    ctx.stroke();
  }
}

// The farmer stands at the edge of the beds, watering can in hand.
function drawFarmer(ctx, state, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -52, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -68, 28, 17);
  // Head and smile.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -40, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(-5, -42, 2, 0, Math.PI * 2);
  ctx.arc(5, -42, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -36, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Overalls and boots.
  ctx.fillStyle = '#4a7ec2';
  ctx.fillRect(-13, -26, 26, 26);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-13, 0, 11, 8);
  ctx.fillRect(2, 0, 11, 8);
  // Arm out, holding the watering can.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -20);
  ctx.lineTo(30, -8);
  ctx.stroke();
  drawWateringCan(ctx, 40, -16, state.canWater);
  ctx.restore();
}

function drawWateringCan(ctx, x, y, water) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3f8fd2';
  roundRect(ctx, -14, -12, 30, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#2f6ea8';
  ctx.fillRect(-18, -4, 8, 5);
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.lineTo(30, -16);
  ctx.lineTo(30, -10);
  ctx.lineTo(16, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6ea8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-2, -12, 8, Math.PI, Math.PI * 1.6);
  ctx.stroke();
  if (water > 0) {
    ctx.fillStyle = '#7cc4f0';
    ctx.fillRect(-10, -6, 22, 4);
  }
  ctx.restore();
}

function drawTopBar(ctx, state) {
  const season = currentSeason(state);
  ctx.fillStyle = '#2e4a22';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 64);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunpatch Garden', 24, 42);
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins} coins`, 700, 41);
  ctx.fillText(`Day ${state.day} · ${season.name}`, 880, 41);
  ctx.fillStyle = '#f2c14e';
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day (Space)', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, 40);
  ctx.textAlign = 'left';
}

function drawBeds(ctx, state) {
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#3a2a00';
  ctx.textAlign = 'left';
  ctx.fillText('Your garden beds — click a plot with a tool:', BED.x, 84);
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const r = plotRect(i);
    // Wooden bed frame.
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
    ctx.fill();
    // Soil: dark and damp when watered, light and dry otherwise.
    ctx.fillStyle = plot.watered ? '#5a3a1e' : '#7a5230';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 2;
    for (let k = 1; k < 3; k += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 3) * k);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * k);
      ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = '#7cc4f0';
      ctx.font = '16px sans-serif';
      ctx.fillText('💧', r.x + 8, r.y + 22);
    }
    if (plot.crop) {
      drawCrop(ctx, plot.crop, plot.stage, r.x + r.w / 2, r.y + r.h / 2 + 6, 1.15);
      if (plot.ready) {
        ctx.fillStyle = 'rgba(242,193,78,0.95)';
        roundRect(ctx, r.x + 18, r.y + 6, 92, 22, 11);
        ctx.fill();
        ctx.fillStyle = '#3a2a00';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('READY!', r.x + r.w / 2, r.y + 22);
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = 'rgba(255,248,230,0.9)';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(CROPS[plot.crop].name, r.x + r.w / 2, r.y + r.h - 10);
        ctx.textAlign = 'left';
      }
    } else {
      ctx.fillStyle = 'rgba(255,248,230,0.55)';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty soil', r.x + r.w / 2, r.y + r.h / 2);
      ctx.textAlign = 'left';
    }
  }
}

function drawPondAndMarket(ctx, state) {
  // The pond: click it to refill the watering can.
  ctx.fillStyle = '#7cc4f0';
  roundRect(ctx, POND.x, POND.y, POND.w, POND.h, 16);
  ctx.fill();
  ctx.fillStyle = '#4a90c2';
  ctx.beginPath();
  ctx.ellipse(POND.x + 70, POND.y + 52, 46, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(POND.x + 170, POND.y + 60, 60, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('💧 Pond — click to refill can', POND.x + 14, POND.y + 26);
  ctx.font = '15px sans-serif';
  ctx.fillText(`Can: ${state.canWater} / 12 water`, POND.x + 14, POND.y + 88);
  // The farmer waters beside the pond.
  drawFarmer(ctx, state, 340, 730);
  // Market stall: buy a seed with a click.
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, MARKET.x, MARKET.y, MARKET.w, MARKET.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🛒 Market — click a seed to buy', 436, 668);
  CROP_ORDER.forEach((id, k) => {
    const crop = CROPS[id];
    const x = 436 + k * 102;
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath();
    ctx.arc(x + 12, 700, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a00';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${crop.name} ${crop.seedPrice}🪙`, x + 28, 696);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#6b5a3a';
    ctx.fillText(`sells ${crop.sellPrice} · ${crop.growDays}d`, x + 28, 716);
  });
}

function drawToolbelt(ctx, state) {
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, TOOLBELT.x, TOOLBELT.y, TOOLBELT.w, TOOLBELT.h, 14);
  ctx.fill();
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🧰 Tools — click or press a key', TOOLBELT.x + 16, TOOLBELT.y + 26);
  const tools = [
    { id: 'can', label: '💧 Watering can (W)', sub: `${state.canWater} water left` },
    { id: 'harvest', label: '🧺 Harvest hand (H)', sub: `${readyCount(state)} ready to pick` },
  ];
  tools.forEach((tool, k) => {
    const y = TOOLBELT.y + 40 + k * 46;
    const active = state.selectedTool === tool.id;
    ctx.fillStyle = active ? '#f2c14e' : '#f0e6cc';
    roundRect(ctx, TOOLBELT.x + 14, y, TOOLBELT.w - 28, 38, 9);
    ctx.fill();
    ctx.fillStyle = '#3a2a00';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(tool.label, TOOLBELT.x + 26, y + 16);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#6b5a3a';
    ctx.fillText(tool.sub, TOOLBELT.x + 26, y + 31);
  });
}

function drawCalendar(ctx, state) {
  const season = currentSeason(state);
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, CALENDAR.x, CALENDAR.y, CALENDAR.w, CALENDAR.h, 14);
  ctx.fill();
  ctx.fillStyle = season.color;
  roundRect(ctx, CALENDAR.x, CALENDAR.y, CALENDAR.w, 40, 14);
  ctx.fill();
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`📅 ${season.name} — Day ${state.dayInSeason} of ${DAYS_PER_SEASON}`, CALENDAR.x + 16, CALENDAR.y + 27);
  // The season's days as a little calendar row.
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    const x = CALENDAR.x + 16 + (d - 1) * 68;
    const y = CALENDAR.y + 54;
    const isToday = d === state.dayInSeason;
    const isPast = d < state.dayInSeason;
    ctx.fillStyle = isToday ? season.color : isPast ? '#d9cfae' : '#f0e6cc';
    roundRect(ctx, x, y, 58, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#3a2a00';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + 29, y + 28);
    ctx.font = '13px sans-serif';
    ctx.fillText(isToday ? 'today' : isPast ? 'done' : '·', x + 29, y + 46);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#3a2a00';
  ctx.font = '15px sans-serif';
  ctx.fillText(
    `${daysLeftInSeason(state)} day${daysLeftInSeason(state) === 1 ? '' : 's'} left in ${season.name} · next: ${SEASONS[(state.seasonIndex + 1) % SEASONS.length].name}`,
    CALENDAR.x + 16,
    CALENDAR.y + 132,
  );
  ctx.fillStyle = '#6b5a3a';
  ctx.font = '14px sans-serif';
  const loved = CROP_ORDER.filter((id) => CROPS[id].loves === season.id);
  ctx.fillText(`In season now: ${loved.map((id) => CROPS[id].name).join(', ')} (double yield!)`, CALENDAR.x + 16, CALENDAR.y + 154);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 14);
  ctx.fill();
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🎒 Inventory', INVENTORY.x + 16, INVENTORY.y + 26);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🌱 Seeds', INVENTORY.x + 16, INVENTORY.y + 56);
  CROP_ORDER.forEach((id, k) => {
    const crop = CROPS[id];
    const y = INVENTORY.y + 66 + k * 30;
    const selected = state.selectedTool === 'seed' && state.selectedSeed === id;
    ctx.fillStyle = selected ? '#f2c14e' : '#f0e6cc';
    roundRect(ctx, INVENTORY.x + 14, y, INVENTORY.w - 28, 26, 8);
    ctx.fill();
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath();
    ctx.arc(INVENTORY.x + 30, y + 13, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a00';
    ctx.font = '15px sans-serif';
    ctx.fillText(`${crop.name} seeds  × ${seedsOf(state, id)}`, INVENTORY.x + 46, y + 18);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#6b5a3a';
    ctx.fillText(`key ${k + 1}`, INVENTORY.x + INVENTORY.w - 52, y + 18);
  });
  const hy = INVENTORY.y + 196;
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🧺 Harvest basket', INVENTORY.x + 16, hy);
  CROP_ORDER.forEach((id, k) => {
    const crop = CROPS[id];
    const bx = INVENTORY.x + 16 + (k % 2) * 172;
    const by = hy + 26 + Math.floor(k / 2) * 22;
    ctx.fillStyle = '#3a2a00';
    ctx.font = '15px sans-serif';
    ctx.fillText(`${crop.name} × ${harvestOf(state, id)}`, bx, by);
  });
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#6b5a3a';
  ctx.fillText(`Season goal: ${state.harvestedThisSeason} / ${state.seasonGoal} harvested`, INVENTORY.x + 16, hy + 76);
  ctx.fillText(`All time: ${state.totalHarvested} harvested · ${state.totalEarned} coins earned`, INVENTORY.x + 16, hy + 98);
}

// Draw the whole game for one frame.
export function drawGame(ctx, state) {
  const season = currentSeason(state);
  // Sky and grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = season.leaf;
  ctx.fillRect(0, 64, CANVAS_WIDTH, CANVAS_HEIGHT - 64);
  // Soft sun and drifting clouds.
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.arc(1180, 100, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy] of [[180, 110], [560, 92], [940, 118]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawTopBar(ctx, state);
  drawBeds(ctx, state);
  drawPondAndMarket(ctx, state);
  drawToolbelt(ctx, state);
  drawCalendar(ctx, state);
  drawInventory(ctx, state);
  // Message bar along the bottom.
  ctx.fillStyle = 'rgba(46,74,34,0.92)';
  roundRect(ctx, 24, 756, CANVAS_WIDTH - 48, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 40, 778);
  ctx.textAlign = 'right';
  ctx.fillText('1-4 seeds · W can · H harvest · Space end day', CANVAS_WIDTH - 40, 778);
  ctx.textAlign = 'left';
}
