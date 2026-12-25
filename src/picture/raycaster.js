// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { shade, WIDTH } from './pen.js';

// How a flat floor plan is made to look like a building. For each of the 320 columns of the screen,
// follow a line across the plan until it meets a wall. The farther away the wall is, the shorter it is
// drawn. docs/how-it-works.md has the pictures.

export const VIEW_HEIGHT = 192;
export const SIZE = 64; // every texture is this many squares each way
const HORIZON = VIEW_HEIGHT / 2;
const SPREAD = 0.66; // half the width of the view, one step away: about 67 degrees in all
const FOCUS = WIDTH / 2 / SPREAD; // how tall a wall is, in squares, one step away
const NEAREST = 0.05;
const SIDE_LIGHT = 0.8; // walls that run the other way are a little darker, so that corners show

/** Where he is, and which way he looks, in the form that the rest of this file wants. */
function createEye({ x, y, angle }) {
  const ahead = { x: Math.cos(angle), y: Math.sin(angle) };
  return { x, y, ahead, right: { x: -ahead.y * SPREAD, y: ahead.x * SPREAD } };
}

export class Raycaster {
  /** The distance to the wall in each column, so that whatever stands behind a wall is hidden. */
  #depths = new Float32Array(WIDTH);
  #lights = new Uint16Array(512);
  #lightWas = null;

  constructor(memory) {
    this.memory = memory;
  }

  /**
   * `look` answers three questions: `look.wall(cell)`, `look.floor(cell)` and `look.ceiling`, each with
   * the squares to use. `light` is 1 in a well-lit room.
   */
  draw(plan, player, look, light) {
    this.#setLight(light);
    const eye = createEye(player);
    this.#drawFloors(plan, eye, look);
    for (let column = 0; column < WIDTH; column++) this.#drawColumn(plan, eye, look, column);
    return eye;
  }

  /** It gets darker with the distance. The sums are done once, for each eighth of a step. */
  #setLight(light) {
    if (light === this.#lightWas) return;
    this.#lightWas = light;
    for (let step = 0; step < this.#lights.length; step++) {
      const distance = step / 8;
      const falls = light < 1 ? 0.2 : 0.055;
      this.#lights[step] = Math.round(
        256 * Math.max(0.09, Math.min(1, (0.35 + light * 0.75) / (1 + distance * falls))),
      );
    }
  }

  lightAt(distance) {
    return this.#lights[Math.min(511, Math.floor(distance * 8))];
  }

  /** Floors and ceilings are drawn a row at a time, because all of a row is equally far away. */
  #drawFloors(plan, eye, look) {
    const { memory } = this;
    const { ceiling, sky } = look;
    const mask = SIZE - 1;
    for (let row = HORIZON; row < VIEW_HEIGHT; row++) {
      const distance = (0.5 * FOCUS) / (row - HORIZON + 0.5);
      const light = this.lightAt(distance);
      const stepX = ((eye.right.x * 2) / WIDTH) * distance;
      const stepY = ((eye.right.y * 2) / WIDTH) * distance;
      let x = eye.x + (eye.ahead.x - eye.right.x) * distance;
      let y = eye.y + (eye.ahead.y - eye.right.y) * distance;
      let below = row * WIDTH;
      let above = (VIEW_HEIGHT - 1 - row) * WIDTH;
      for (let column = 0; column < WIDTH; column++, below++, above++) {
        const cellX = Math.floor(x);
        const cellY = Math.floor(y);
        const across = ((x - cellX) * SIZE) | 0;
        const down = ((y - cellY) * SIZE) | 0;
        const texture = look.floor(plan.cell(cellX, cellY));
        memory[below] = shade(look.pick(texture, across, down), light);
        memory[above] = shade(
          ceiling.colors[(down & mask) * SIZE + (across & mask)],
          sky ? 256 : light,
        );
        x += stepX;
        y += stepY;
      }
    }
  }

  #drawColumn(plan, eye, look, column) {
    const lean = (2 * (column + 0.5)) / WIDTH - 1;
    const hit = castRay(
      plan,
      eye.x,
      eye.y,
      eye.ahead.x + eye.right.x * lean,
      eye.ahead.y + eye.right.y * lean,
    );
    this.#depths[column] = hit.distance;

    const { colors } = look.wall(hit.cell, hit);
    const across = Math.min(SIZE - 1, Math.floor(hit.across * SIZE));
    const height = FOCUS / hit.distance;
    const top = HORIZON - height / 2;
    const first = Math.max(0, Math.ceil(top));
    const last = Math.min(VIEW_HEIGHT, Math.ceil(top + height));
    const light = Math.round(this.lightAt(hit.distance) * (hit.side ? SIDE_LIGHT : 1));
    const step = SIZE / height;
    let down = (first - top) * step;
    for (let row = first; row < last; row++) {
      const color = colors[Math.min(SIZE - 1, down | 0) * SIZE + across];
      this.memory[row * WIDTH + column] = shade(color, light);
      down += step;
    }
  }

  /**
   * Something flat that always faces him. `lift` is how far off the floor it is, and `thin` leaves out
   * every other square, for what can't be touched.
   */
  drawStanding(eye, { x, y, picture, size = 1, lift = 0, thin = false, bright = false }) {
    const away = { x: x - eye.x, y: y - eye.y };
    const distance = away.x * eye.ahead.x + away.y * eye.ahead.y;
    if (distance < 0.18) return;
    const sideways = (away.x * eye.right.x + away.y * eye.right.y) / (SPREAD * SPREAD);
    const scale = FOCUS / distance;
    const middle = (WIDTH / 2) * (1 + sideways / distance);
    const { width, height, colors } = picture;
    const across = scale * size * (width / SIZE);
    const down = scale * size * (height / SIZE);
    const left = middle - across / 2;
    const top = HORIZON + scale * (0.5 - lift) - down;
    const light = bright ? 256 : this.lightAt(distance);

    const lastColumn = Math.min(WIDTH, Math.ceil(left + across));
    const firstRow = Math.max(0, Math.ceil(top));
    const lastRow = Math.min(VIEW_HEIGHT, Math.ceil(top + down));
    for (let column = Math.max(0, Math.ceil(left)); column < lastColumn; column++) {
      if (this.#depths[column] < distance) continue;
      const from = Math.min(width - 1, Math.floor(((column - left) / across) * width));
      for (let row = firstRow; row < lastRow; row++) {
        if (thin && (row + column) % 2) continue;
        const color =
          colors[Math.min(height - 1, Math.floor(((row - top) / down) * height)) * width + from];
        if (color) this.memory[row * WIDTH + column] = shade(color, light);
      }
    }
  }
}

/**
 * Follows a line from square to square until it meets a wall or a closed door. Returns the cell, the
 * distance, how far `across` the wall it was met, from 0 to 1, and the `side`: 0 for walls that run
 * north and south, 1 for those that run east and west.
 */
export function castRay(plan, x, y, aheadX, aheadY) {
  let column = Math.floor(x);
  let row = Math.floor(y);
  // How far along the line it is from one edge of a square to the next.
  const acrossOne = Math.abs(1 / (aheadX || 1e-9));
  const downOne = Math.abs(1 / (aheadY || 1e-9));
  const stepX = aheadX < 0 ? -1 : 1;
  const stepY = aheadY < 0 ? -1 : 1;
  let nextX = (aheadX < 0 ? x - column : column + 1 - x) * acrossOne;
  let nextY = (aheadY < 0 ? y - row : row + 1 - y) * downOne;

  for (;;) {
    const side = nextX < nextY ? 0 : 1;
    const distance = side ? nextY : nextX;
    if (side) {
      nextY += downOne;
      row += stepY;
    } else {
      nextX += acrossOne;
      column += stepX;
    }
    const cell = plan.cell(column, row);
    const slides = cell.door ?? (cell.hidden?.open > 0 ? cell.hidden : null);
    if (slides) {
      // A door stands in the middle of its square. The line may miss it, and go on.
      const deep = cell.door ? 0.5 : Math.min(0.5, slides.open);
      const open = cell.door ? slides.open : Math.max(0, slides.open * 2 - 1);
      const farther = distance + deep * (side ? downOne : acrossOne);
      const place = side ? x + farther * aheadX : y + farther * aheadY;
      const met = place - (side ? column : row);
      if (met < open || met > 1) continue;
      return { cell, side, distance: Math.max(NEAREST, farther), across: met - open, frame: false };
    }
    if (!cell.wall) continue;
    const place = side ? x + distance * aheadX : y + distance * aheadY;
    const across = place - Math.floor(place);
    const backwards = side ? aheadY < 0 : aheadX > 0;
    // So that words on a wall read from left to right, whichever way he looks at them.
    return {
      cell,
      side,
      distance: Math.max(NEAREST, distance),
      across: backwards ? across : 1 - across,
    };
  }
}
