// Sunpatch Garden — main: boot the game, run the frame loop, and wire
// mouse and keyboard to the garden. A ?shot=N URL builds a fixed garden
// moment for a screenshot; ?selftest=1 runs the loop checks instead.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createGardenState } from './state.js';
import { drawGame } from './render.js';
import { handleClick, handleKey } from './input.js';
import { runSelfTest, shotFromUrl, stateForShot } from './shots.js';
import { ensureAudio, playSound } from './audio.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// A screenshot preset replaces the fresh garden; normal play starts Day 1.
const shot = shotFromUrl();
const state = shot > 0 ? stateForShot(shot) || createGardenState() : createGardenState();

// The self-test writes its verdict into the page so a headless run can read it.
if (new URLSearchParams(window.location.search).get('selftest') === '1') {
  const results = runSelfTest();
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = results.join('\n');
  document.body.appendChild(pre);
  document.title = results.every((line) => line.startsWith('PASS')) ? 'SELFTEST PASS' : 'SELFTEST FAIL';
}

let lastFrame = performance.now();

// One frame: age the message, sparkle the pond, and redraw everything.
function frame(now) {
  const dt = Math.min(100, now - lastFrame);
  lastFrame = now;
  state.messageAge += dt;
  state.pondGlint = (state.pondGlint + dt / 900) % 1;
  drawGame(ctx, state);
  window.requestAnimationFrame(frame);
}

canvas.addEventListener('click', (event) => {
  ensureAudio();
  handleClick(state, canvas, event, playSound);
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') event.preventDefault();
  ensureAudio();
  handleKey(state, event, playSound);
});

// M toggles the sound; R starts a brand-new garden.
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM') {
    import('./audio.js').then((audio) => {
      state.message = audio.toggleMute() ? 'Sound off.' : 'Sound on.';
      state.messageAge = 0;
    });
  }
});

window.requestAnimationFrame(frame);
