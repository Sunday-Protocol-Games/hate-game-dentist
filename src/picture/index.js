// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { episodes } from '../../content/levels/index.js';
import { drawBar } from './bar.js';
import { LINE_HEIGHT, wrap } from './letters.js';
import { HEIGHT, Pen, WIDTH } from './pen.js';
import { drawPlan } from './plan.js';
import { drawScreen } from './screens.js';
import { View } from './view.js';

const ENLARGED = 3;
const BLINK = 0.35;
const LETTERS_IN_LINE = 50;

/** Makes `canvas` the size of the picture, and returns a function that draws the game on it. */
export function createPicture(canvas) {
  const small = document.createElement('canvas');
  small.width = WIDTH;
  small.height = HEIGHT;
  const smallContext = small.getContext('2d');
  canvas.width = WIDTH * ENLARGED;
  canvas.height = HEIGHT * ENLARGED;
  const context = canvas.getContext('2d', { alpha: false });
  context.imageSmoothingEnabled = false;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pen = new Pen();
  const view = new View(pen);

  const draw = (mode, game, options) => {
    if (mode === 'plan') return drawPlan(pen, game.floor);
    if (mode === 'play' || mode === 'asleep') drawFloor(pen, view, game, options);
    if (mode !== 'play') drawScreen(pen, mode, game, options);
  };

  return (game, { started }) => {
    const options = { calm: calm.matches, started };
    draw(game.mode === 'menu' ? game.under.mode : game.mode, game, options);
    if (game.mode === 'menu') {
      pen.dim(0, 0, WIDTH, HEIGHT, 60);
      drawScreen(pen, 'menu', game, options);
    }

    smallContext.putImageData(pen.image, 0, 0);
    context.drawImage(small, 0, 0, canvas.width, canvas.height);
  };
}

function drawFloor(pen, view, game, options) {
  const { floor, episode } = game;
  view.draw(floor, episode, { ...episodes[episode].look, ...floor.level.look }, options);
  view.drawAim();
  drawBossBar(pen, floor);
  drawMessage(pen, floor.message);
  drawBar(pen, game);
  drawInterruption(pen, floor);
}

function drawMessage(pen, message) {
  if (!message) return;
  const lines = wrap(message.text, LETTERS_IN_LINE);
  pen.dim(0, 4, WIDTH, lines.length * LINE_HEIGHT + 5, 80);
  for (const [index, line] of lines.entries())
    pen.centered(line, 8 + index * LINE_HEIGHT, '#fff3d8');
}

function drawBossBar(pen, { boss }) {
  if (!boss || boss.mood === 'idle' || !boss.canBeStamped) return;
  const left = Math.max(0, boss.patience / boss.mostPatience);
  pen.box(70, 178, 180, 9, '#22070b');
  pen.box(71, 179, 178 * left, 7, boss.boss.isShut ? '#8c8c94' : '#ff5a36');
  pen.centered('PATIENCE', 179, '#fff3d8');
}

/** A red edge on the side that it came from. It fades, and never flashes. */
function drawInterruption(pen, { reaction, time }) {
  if (reaction?.kind !== 'hit' || time - reaction.at > BLINK) return;
  const width = Math.round(10 * (1 - (time - reaction.at) / BLINK));
  if (reaction.side <= 0) pen.box(0, 0, width, 192, '#a5222c');
  if (reaction.side >= 0) pen.box(WIDTH - width, 0, width, 192, '#a5222c');
}
