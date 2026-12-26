// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { HEIGHT, WIDTH } from './pen.js';

const PAPER = '#cfc6a8';
const LINE = '#39506e';
const COPIES = { pink: '#e0508c', yellow: '#c99a10', blue: '#2c78d0' };
const MARGIN = 26;

/** The floor plan, as far as he has seen it. It's the kind that hangs by a lift. */
export function drawPlan(pen, floor) {
  const { plan, player, pickups, level } = floor;
  pen.clear(PAPER);
  pen.centered(level.name.toUpperCase(), 8, LINE);
  const size = Math.floor(Math.min((WIDTH - 20) / plan.width, (HEIGHT - MARGIN * 2) / plan.height));
  const left = Math.round((WIDTH - plan.width * size) / 2);
  const top = Math.round((HEIGHT - plan.height * size) / 2);

  for (const [index, cell] of plan.cells.entries()) {
    if (!cell.seen) continue;
    const x = left + (index % plan.width) * size;
    const y = top + Math.floor(index / plan.width) * size;
    if (cell.use === 'exit') pen.box(x, y, size, size, '#1f9a4a');
    else if (cell.use) pen.box(x, y, size, size, '#b5722a');
    else if (cell.wall) pen.box(x, y, size, size, cell.hidden?.open ? '#b9b294' : LINE);
    else if (cell.door) {
      pen.box(x, y, size, size, '#d8cfb0');
      pen.box(x + 1, y + 1, size - 2, size - 2, COPIES[cell.door.copy] ?? '#8c7f5c');
    } else pen.box(x, y, size, size, cell.surface ? '#ddd29f' : '#ece5cc');
  }
  for (const { kind, x, y } of pickups) {
    if (kind in COPIES && plan.cell(x, y).seen)
      pen.box(left + x * size - 2, top + y * size - 2, 4, 4, COPIES[kind]);
  }

  const x = left + player.x * size;
  const y = top + player.y * size;
  for (let far = 0; far < 9; far++) {
    pen.box(
      x + Math.cos(player.angle) * far - 0.5,
      y + Math.sin(player.angle) * far - 0.5,
      1,
      1,
      '#c8161d',
    );
  }
  pen.box(x - 2, y - 2, 4, 4, '#c8161d');
  pen.centered('YOU ARE HERE. THE CLOCK HAS STOPPED.', HEIGHT - 16, LINE);
}
