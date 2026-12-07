// Sari and the Night Ferry — main: boot, the frame loop, and the screenshot
// hook. In normal play the world steps in real time; with ?shot=<name> the
// shot is staged once, drawn once at its fixed time, and window.__shotReady
// is set so a screenshot tool knows the frame is painted.
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas, renderer.view, world, audio);

function drawOnce() {
  renderer.draw(world.state, input.mouse);
}

if (shot) {
  renderer.resize();
  stageShot(shot, world);
  drawOnce();
  // Paint twice: gradients and text settle on the first pass in some browsers.
  drawOnce();
  window.__shotReady = true;
} else {
  renderer.resize();
  window.addEventListener('resize', renderer.resize);
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    world.step(dt);
    renderer.draw(world.state, input.mouse);
  }
  requestAnimationFrame(frame);
}
