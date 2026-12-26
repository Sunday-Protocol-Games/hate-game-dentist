// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { ceilings, floors } from '../../content/art/floors.js';
import { hands } from '../../content/art/hands.js';
import { people } from '../../content/art/people.js';
import { things } from '../../content/art/things.js';
import { door, fittings, walls } from '../../content/art/walls.js';
import { ink, WIDTH } from './pen.js';
import { Raycaster, SIZE, VIEW_HEIGHT } from './raycaster.js';
import { createAlbum, toSquares } from './squares.js';

const SOMEBODY = ['clerk', 'demon', 'cashier']; // behind the counters of each episode
const PICKUP_SIZE = 0.8;
const BELT_TURNS = { east: 0, south: 1, west: 2, north: 3 };
const STRIDE = 0.55; // how far an angel goes on one foot
const BOB = 5;

const square = (draw, options) => toSquares(SIZE, SIZE, draw, options);

/** Everything that can be on a wall or a floor, by name. The parts of a name are divided by a colon. */
const textures = createAlbum((name) => {
  const [kind, which, ...rest] = name.split(':');
  if (kind === 'wall') return square(walls[which], { seed: 3 });
  if (kind === 'floor') return square(floors[which], { seed: 5 });
  if (kind === 'ceiling') return square(ceilings[which], { seed: 7 });
  if (kind === 'door') return square((art) => door(art, which || null));
  return square((art) => {
    walls[which](art);
    fittings[kind](art, rest.join(':'));
  });
});

const standing = createAlbum((name) => {
  const [who, pose] = name.split(':');
  if (pose)
    return square((art) => people[who](art, pose), {
      scale: who === 'archangel' || who === 'reorganization' ? 1.5 : 1,
    });
  return square(people[who] ?? things[who]);
});

const held = createAlbum((name) => {
  const [tool, used] = name.split(':');
  return toSquares(120, 96, (art) => hands[tool](art, used === 'used'));
});

export const thing = (name) => standing(name);

/** What he sees. */
export class View {
  #raycaster;
  #looks = new Map();

  constructor(pen) {
    this.pen = pen;
    this.#raycaster = new Raycaster(pen.memory);
  }

  draw(floor, episode, look, { calm }) {
    const { player, plan, level } = floor;
    const caster = this.#raycaster;
    const seen = this.#lookOf(level, look);
    seen.slide = calm ? 0 : Math.floor(floor.time * 32) % SIZE;
    const eye = caster.draw(plan, player, seen, level.light ?? 1);

    const all = [
      ...floor.furniture.map((piece) => ({
        ...piece,
        picture: standing(piece.kind === 'somebody' ? SOMEBODY[episode] : piece.kind),
      })),
      ...floor.chairs.map((chair) => ({ ...chair, picture: standing('chair'), size: 0.8 })),
      ...floor.pickups.map((pickup) => ({
        ...pickup,
        picture: standing(pickup.kind),
        size: PICKUP_SIZE,
      })),
      ...floor.papers.map((paper) => ({
        ...paper,
        picture: standing(paper.returned ? 'noticeReturned' : paper.kind),
        size: 0.55,
        lift: 0.22,
        bright: true,
      })),
      ...floor.angels.filter((angel) => !angel.isGone).map((angel) => this.#angel(angel)),
    ];
    const distance = ({ x, y }) => (x - player.x) ** 2 + (y - player.y) ** 2;
    all.sort((a, b) => distance(b) - distance(a));
    for (const one of all)
      if (one.lift === undefined || one.lift < 1.2) caster.drawStanding(eye, one);

    this.#drawHands(player, calm);
  }

  #angel(angel) {
    const { x, y, kind, mood, risen, size, boss } = angel;
    let pose = Math.floor(angel.strolled / STRIDE) % 2 ? 'left' : 'right';
    if (mood === 'idle') pose = 'stand';
    if (mood === 'windup') pose = 'reach';
    if (mood === 'flinch') pose = 'flinch';
    if (mood === 'denied') pose = 'denied';
    return {
      x,
      y,
      size,
      lift: risen * 1.3,
      picture: standing(`${kind}:${pose}`),
      thin: boss?.isShut && mood !== 'denied',
    };
  }

  /** The look of a floor is worked out once, and not again for each of its 61,440 squares. */
  #lookOf(level, look) {
    if (this.#looks.has(level)) return this.#looks.get(level);
    const main = textures(`wall:${look.main}`);
    const paint = {
      main,
      second: textures(`wall:${look.second}`),
      third: textures(`wall:${look.third}`),
    };
    const plain = textures(`floor:${look.floor}`);
    const wax = textures('floor:wax');
    const belts = Object.fromEntries(
      Object.entries(BELT_TURNS).map(([way, turns]) => [
        way,
        { belt: textures('floor:belt'), turns },
      ]),
    );
    const seen = {
      slide: 0,
      ceiling: textures(`ceiling:${look.ceiling}`),
      sky: look.ceiling === 'sky',
      wall(cell) {
        if (cell.door) return textures(`door:${cell.door.copy ?? ''}`);
        if (cell.hidden && !cell.hidden.opening) return textures(`crooked:${look.main}`);
        if (cell.wall === 'poster')
          return textures(`poster:${look.main}:${level.posters[cell.poster]}`);
        if (cell.use === 'bell') return textures(`${cell.rung ? 'bellRung' : 'bell'}:${look.main}`);
        if (cell.use) return textures(`${cell.wall}:${look.main}`);
        return paint[cell.wall] ?? main;
      },
      floor({ surface }) {
        if (!surface) return plain;
        return surface === 'wax' ? wax : belts[surface];
      },
      pick(texture, across, down) {
        if (texture.colors) return texture.colors[down * SIZE + across];
        const { colors } = texture.belt;
        const last = SIZE - 1;
        const [along, beside] = [
          [across, down],
          [down, last - across],
          [last - across, last - down],
          [last - down, across],
        ][texture.turns];
        return colors[beside * SIZE + ((along - this.slide + SIZE) % SIZE)];
      },
    };
    this.#looks.set(level, seen);
    return seen;
  }

  #drawHands(player, calm) {
    const { tool, used, waits, strolled, chair } = player;
    const picture = held(used < 0.13 ? `${tool}:used` : tool);
    const swing = calm || chair > 0 ? 0 : 1;
    const x = WIDTH / 2 - picture.width / 2 + 24 + Math.sin(strolled * 2.6) * BOB * swing;
    const y = VIEW_HEIGHT - picture.height + 6 + Math.abs(Math.cos(strolled * 2.6)) * BOB * swing;
    const lowered = used > 0.13 && waits > 0 ? Math.min(12, waits * 30) : 0;
    this.pen.picture(picture, x, y + lowered); // the bar will cover whatever hangs below the view
  }

  /** A small cross, so that a stapler can be pointed. */
  drawAim() {
    const { pen } = this;
    const color = ink('#fff3d8');
    for (const [x, y] of [
      [-3, 0],
      [-2, 0],
      [2, 0],
      [3, 0],
      [0, -3],
      [0, -2],
      [0, 2],
      [0, 3],
    ]) {
      pen.memory[(VIEW_HEIGHT / 2 + y) * WIDTH + WIDTH / 2 + x] = color;
    }
  }
}
