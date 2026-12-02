// Sunpatch Garden — audio: tiny synthesized blips from WebAudio, no files.
// Every sound is a short oscillator note so the game ships no audio
// assets and never makes a network request.

let audioContext = null;
let muted = false;

// Lazily create the audio context on the first user gesture.
export function ensureAudio() {
  if (!audioContext && typeof window !== 'undefined' && window.AudioContext) {
    try {
      audioContext = new window.AudioContext();
    } catch (err) {
      audioContext = null;
    }
  }
  return audioContext;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(frequency, durationMs, type, volume) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationMs / 1000);
}

// One named sound effect per garden action.
export function playSound(name) {
  if (name === 'plant') {
    blip(520, 120, 'sine', 0.12);
  } else if (name === 'water') {
    blip(880, 90, 'sine', 0.08);
    setTimeout(() => blip(660, 120, 'sine', 0.08), 70);
  } else if (name === 'harvest') {
    blip(660, 100, 'triangle', 0.12);
    setTimeout(() => blip(990, 140, 'triangle', 0.12), 90);
  } else if (name === 'coin') {
    blip(1320, 90, 'square', 0.05);
    setTimeout(() => blip(1760, 120, 'square', 0.05), 80);
  } else if (name === 'day') {
    blip(392, 160, 'sine', 0.1);
    setTimeout(() => blip(523, 200, 'sine', 0.1), 140);
  } else if (name === 'click') {
    blip(740, 50, 'sine', 0.06);
  }
}
