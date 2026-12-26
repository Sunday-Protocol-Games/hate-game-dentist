// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { DOOR } from './rules.js';

// A floor plan is drawn in letters: see content/levels/. This reads one, and answers questions about it.

const DOORS = { D: null, P: 'pink', Y: 'yellow', B: 'blue' };
const WALLS = { '#': 'main', W: 'second', V: 'third' };
const SWITCHES = { X: 'exit', Z: 'secretExit', N: 'bell' };
const SURFACES = { '~': 'wax', '>': 'east', '<': 'west', '^': 'north', v: 'south' };
export const BELTS = { east: [1, 0], west: [-1, 0], north: [0, -1], south: [0, 1] };

const ANGEL_LETTERS = {
  a: 'auditor',
  i: 'intern',
  k: 'consultant',
  m: 'compliance',
  S: 'supervisor',
  R: 'reorganization',
  A: 'archangel',
};
const PICKUP_LETTERS = {
  c: 'coffee',
  o: 'donut',
  e: 'drink',
  d: 'decaf',
  s: 'staples',
  z: 'staplesBox',
  f: 'formPad',
  $: 'pen',
  g: 'mug',
  '*': 'star',
  p: 'pink',
  y: 'yellow',
  b: 'blue',
  2: 'stapler',
  3: 'punch',
  4: 'blower',
};
const FURNITURE_LETTERS = {
  t: 'desk',
  n: 'plant',
  h: 'cooler',
  x: 'cabinet',
  q: 'post',
  u: 'somebody',
  T: 'printer',
};
const CHAIR = 'r';
const START = '@';

const OUTSIDE = Object.freeze({ wall: 'main', surface: null, door: null });

export class Plan {
  angels = [];
  pickups = [];
  furniture = [];
  chairs = [];
  start = null;
  secrets = 0;

  constructor(rows) {
    this.height = rows.length;
    this.width = Math.max(...rows.map((row) => row.length));
    this.cells = [];
    let posters = 0;
    for (const [y, row] of rows.entries()) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.#read(row[x] ?? '#', x, y);
        if (cell.wall === 'poster') cell.poster = posters++;
        this.cells.push(cell);
      }
    }
    this.posters = posters;
  }

  #read(letter, x, y) {
    const cell = {
      wall: null,
      surface: null,
      door: null,
      hidden: null,
      use: null,
      blocked: false,
      seen: false,
    };
    const place = { x: x + 0.5, y: y + 0.5 };
    if (letter in WALLS) cell.wall = WALLS[letter];
    else if (letter === 'Q') cell.wall = 'poster';
    else if (letter in SWITCHES) {
      cell.wall = SWITCHES[letter];
      cell.use = SWITCHES[letter];
    } else if (letter in DOORS)
      cell.door = { copy: DOORS[letter], open: 0, opening: false, closesIn: 0 };
    else if (letter === '?') {
      cell.wall = 'main';
      cell.hidden = { open: 0, opening: false };
      this.secrets++;
    } else if (letter in SURFACES) cell.surface = SURFACES[letter];
    else if (letter === START) this.start = place;
    else if (letter === CHAIR) this.chairs.push({ kind: 'chair', ...place });
    else if (letter in ANGEL_LETTERS) this.angels.push({ kind: ANGEL_LETTERS[letter], ...place });
    else if (letter in PICKUP_LETTERS)
      this.pickups.push({ kind: PICKUP_LETTERS[letter], ...place });
    else if (letter in FURNITURE_LETTERS) {
      cell.blocked = true;
      this.furniture.push({ kind: FURNITURE_LETTERS[letter], ...place });
    } else if (letter !== '.' && letter !== ' ')
      throw new Error(`What is "${letter}", at ${x},${y}?`);
    return cell;
  }

  cell(x, y) {
    const column = Math.floor(x);
    const row = Math.floor(y);
    if (column < 0 || row < 0 || column >= this.width || row >= this.height) return OUTSIDE;
    return this.cells[row * this.width + column];
  }

  /** Whether somebody could stand here. */
  isOpen(x, y) {
    const cell = this.cell(x, y);
    if (cell.blocked || (cell.wall && !(cell.hidden?.open >= 1))) return false;
    return !cell.door || cell.door.open >= DOOR.passable;
  }

  /** Whether something thrown, or a look, gets through here. Furniture is low, and doesn't count. */
  isClear(x, y) {
    const cell = this.cell(x, y);
    if (cell.wall && !(cell.hidden?.open >= 1)) return false;
    return !cell.door || cell.door.open >= 0.5;
  }

  /** Whether nothing stands between two places. */
  sees(from, to) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.ceil(length * 8);
    for (let step = 1; step < steps; step++) {
      const part = step / steps;
      if (!this.isClear(from.x + (to.x - from.x) * part, from.y + (to.y - from.y) * part))
        return false;
    }
    return true;
  }

  /**
   * How many steps every square is from `place`, going round the walls. An angel that follows the
   * numbers down always arrives. `canOpen` says which doors count as a way through.
   */
  stepsTo(place, canOpen = (door) => !door.copy) {
    const steps = new Int16Array(this.cells.length).fill(-1);
    const first = Math.floor(place.y) * this.width + Math.floor(place.x);
    const queue = [first];
    steps[first] = 0;
    for (const at of queue) {
      for (const next of [at - 1, at + 1, at - this.width, at + this.width]) {
        const cell = this.cells[next];
        if (!cell || steps[next] >= 0 || cell.blocked) continue;
        if (cell.wall && !(cell.hidden?.open >= 1)) continue;
        if (cell.door && cell.door.open < DOOR.passable && !canOpen(cell.door)) continue;
        steps[next] = steps[at] + 1;
        queue.push(next);
      }
    }
    return steps;
  }

  /** Doors open, wait, and close again if nobody is standing in them. Secret walls stay open. */
  moveDoors(seconds, isFree) {
    for (const [index, cell] of this.cells.entries()) {
      if (cell.hidden?.opening) cell.hidden.open = Math.min(1, cell.hidden.open + seconds * 0.8);
      const { door } = cell;
      if (!door) continue;
      if (door.opening) {
        door.open = Math.min(1, door.open + seconds * DOOR.speed);
        if (door.open === 1) {
          door.closesIn -= seconds;
          if (door.closesIn <= 0) door.opening = false;
        }
      } else if (door.open > 0) {
        const free = isFree(index % this.width, Math.floor(index / this.width));
        if (free) door.open = Math.max(0, door.open - seconds * DOOR.speed);
        else door.opening = true;
      }
    }
  }
}

export function openDoor(door) {
  const wasShut = door.open === 0;
  door.opening = true;
  door.closesIn = DOOR.stays;
  return wasShut;
}

/** Moves `body` as far as it can go. The two directions are tried apart, so that it slides along walls. */
export function moveBody(plan, body, dx, dy, radius) {
  const free = (x, y) =>
    plan.isOpen(x - radius, y - radius) &&
    plan.isOpen(x + radius, y - radius) &&
    plan.isOpen(x - radius, y + radius) &&
    plan.isOpen(x + radius, y + radius);
  const freeX = free(body.x + dx, body.y);
  if (freeX) body.x += dx;
  const freeY = free(body.x, body.y + dy);
  if (freeY) body.y += dy;
  return freeX && freeY;
}
