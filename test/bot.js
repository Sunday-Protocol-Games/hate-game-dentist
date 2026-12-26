// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Floor } from '../src/game/floor.js';
import { emptyPockets } from '../src/game/player.js';
import { TICK, TOOLS } from '../src/game/rules.js';
import { angleBetween } from '../src/game/tools.js';

// Somebody who plays every floor, so that nobody has to. It walks the shortest way to whatever it wants
// next, turns no faster than a person could, and is slow to notice things. It isn't very good.

const THINKS_EVERY = 12; // ticks
const REACTION = 0.3; // seconds between seeing an angel and doing something about it
const BEST_FIRST = ['punch', 'stapler', 'stamp', 'blower'];

const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Bot {
  #steps = null;
  #goal = null;
  #saw = 0;
  #stuck = 0;
  #was = null;

  constructor(floor, { fights = true } = {}) {
    this.floor = floor;
    this.fights = fights;
  }

  keys() {
    const { floor } = this;
    const { player } = floor;
    const target = this.fights && this.#target();
    if (target) {
      this.#saw += TICK;
      const far = near(target, player);
      const off = this.#turnTo(target);
      const tool =
        BEST_FIRST.find((name) => player.has(name) && (TOOLS[name].slot > 1 || far < 2.2)) ??
        'stamp';
      const close = tool === 'stamp' || tool === 'blower';
      return {
        turn: clamp(off * 5),
        ahead: close && far > 1.2 ? 1 : 0,
        side: Math.sin(floor.time * 2.2) * 0.8,
        tool,
        fire: this.#saw > REACTION && Math.abs(off) < 0.2 && far < TOOLS[tool].reach,
      };
    }
    this.#saw = 0;
    return this.#walk();
  }

  #target() {
    const { floor } = this;
    return floor.angels
      .filter((angel) => angel.canBeStamped && angel.mood !== 'idle' && !angel.boss?.isShut)
      .filter((angel) => near(angel, floor.player) < 11 && floor.plan.sees(floor.player, angel))
      .sort((a, b) => near(a, floor.player) - near(b, floor.player))[0];
  }

  #turnTo({ x, y }) {
    const { player } = this.floor;
    return angleBetween(player.angle, Math.atan2(y - player.y, x - player.x));
  }

  #walk() {
    const { floor } = this;
    const { player, plan } = floor;
    const tick = Math.round(floor.time / TICK);
    if (!this.#steps || tick % THINKS_EVERY === 0) this.#choose();
    if (!this.#goal) return {};

    if (tick % 60 === 0) {
      this.#stuck = this.#was && near(this.#was, player) < 0.15 ? 20 : 0;
      this.#was = { x: player.x, y: player.y };
    }
    if (this.#stuck > 0) {
      this.#stuck--;
      return { ahead: -1, side: tick % 120 ? 1 : -1 };
    }

    const { width } = plan;
    const here = Math.floor(player.y) * width + Math.floor(player.x);
    let best = here;
    for (const next of [here - 1, here + 1, here - width, here + width]) {
      if (this.#steps[next] >= 0 && this.#steps[next] < this.#steps[best]) best = next;
    }
    const arrived = best === here;
    const next = arrived
      ? this.#goal.at
      : { x: (best % width) + 0.5, y: Math.floor(best / width) + 0.5 };
    const off = this.#turnTo(next);
    return {
      turn: clamp(off * 6),
      ahead: Math.cos(off),
      side: Math.sin(off),
      use: arrived && this.#goal.use && Math.abs(off) < 0.4,
    };
  }

  /** The nearest thing that it wants: a copy, a tool, coffee if it's tired, a bell, and then the lift. */
  #choose() {
    const { floor } = this;
    const { player, plan } = floor;
    const canOpen = (door) => !door.copy || player.copies.has(door.copy);
    const from = plan.stepsTo(player, canOpen);
    const reach = ({ x, y }) => from[Math.floor(y) * plan.width + Math.floor(x)];
    const wanted = floor.pickups.filter(({ kind }) => {
      if (['pink', 'yellow', 'blue', 'stapler', 'punch', 'blower'].includes(kind)) return true;
      if (kind === 'coffee' || kind === 'donut' || kind === 'drink') return player.caffeine < 70;
      return kind.startsWith('staples') && player.staples < (floor.boss ? 120 : 60);
    });
    let [goal] = wanted.filter((it) => reach(it) >= 0).sort((a, b) => reach(a) - reach(b));
    if (goal) goal = { at: goal, stand: goal };
    else if (floor.boss?.canBeStamped)
      goal = this.#switch('bell', reach) ?? this.#standBy(floor.boss, reach);
    else goal = this.#switch('exit', reach);
    this.#goal = goal ?? null;
    if (goal) this.#steps = plan.stepsTo(goal.stand, canOpen);
  }

  #standBy(at, reach) {
    return reach(at) >= 0 ? { at, stand: at } : null;
  }

  /** The nearest square beside a lift or a bell, and the thing itself to turn to. */
  #switch(use, reach) {
    const { plan, boss } = this.floor;
    if (use === 'bell' && !boss.boss.isShut) return null;
    const places = [];
    for (const [index, cell] of plan.cells.entries()) {
      if (cell.use !== use || cell.rung) continue;
      const at = { x: (index % plan.width) + 0.5, y: Math.floor(index / plan.width) + 0.5 };
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const stand = { x: at.x + dx, y: at.y + dy };
        if (plan.isOpen(stand.x, stand.y) && reach(stand) >= 0)
          places.push({ at, stand, use: true });
      }
    }
    return places.sort((a, b) => reach(a.stand) - reach(b.stand))[0];
  }
}

/** Plays one floor to its end, or for `minutes`. */
export function playFloor(
  level,
  { skill = 1, pockets = emptyPockets(), seed = 14, minutes = 8, fights = true } = {},
) {
  const floor = new Floor(level, { skill, pockets, seed });
  const bot = new Bot(floor, { fights });
  while (!floor.ending && floor.time < minutes * 60) floor.step(bot.keys());
  return floor;
}

function clamp(value) {
  return Math.max(-1, Math.min(1, value));
}
