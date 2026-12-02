// Boots Core Harvest: wires input, audio and the fixed-step loop, and handles the
// deterministic screenshot modes (?shot=start|play|end&seed=N) the entry's shots use.
import { makeAudio } from './audio.js';
import { makeGame } from './game.js';
import { drawGameOver, drawHud, drawTitle, drawWaveBanner } from './hud.js';
import { makeInput } from './input.js';
import { makeRandom, seedFromUrl } from './random.js';
import { drawScene, makeStarfield } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const random = makeRandom(seedFromUrl());
const audio = makeAudio();
const input = makeInput(canvas);
const { game, step, setupShot } = makeGame(random, audio);
const starfield = makeStarfield(makeRandom(77));

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

function draw() {
  drawScene(ctx, game, starfield, game.time);
  drawHud(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'gameover') drawGameOver(ctx, game);
  if (game.bannerTimer > 0 && game.state === 'playing') {
    drawWaveBanner(ctx, game.wave, Math.min(1, game.bannerTimer));
  }
}

if (shot) {
  setupShot(shot);
  game.time = 2.4;
  draw();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  const fixedStep = 1 / 60;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= fixedStep) {
      step(fixedStep, input);
      accumulator -= fixedStep;
    }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
