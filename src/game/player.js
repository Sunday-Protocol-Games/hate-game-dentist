// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { BELTS, moveBody } from './plan.js';
import { CAFFEINE, MOST_FORMS, MOST_STAPLES, PICKUPS, PLAYER, TOOLS, TOOL_NAMES } from './rules.js';

/** What he keeps from one floor to the next. */
export function emptyPockets() {
  return {
    caffeine: CAFFEINE.start,
    staples: 0,
    forms: 0,
    tools: ['stamp'],
    tool: 'stamp',
    score: 0,
  };
}

export class Player {
  copies = new Set();
  speedX = 0;
  speedY = 0;
  strolled = 0; // how far he has walked, which is what makes the tool swing
  waits = 0; // until he can use a tool again
  used = 1; // how long ago he last did
  chair = 0;
  #wears = 0;

  constructor(place, facing, pockets) {
    Object.assign(this, structuredClone(pockets), { x: place.x, y: place.y, angle: facing });
  }

  get pockets() {
    const { caffeine, staples, forms, tools, tool, score } = this;
    return structuredClone({ caffeine, staples, forms, tools, tool, score });
  }

  get isWired() {
    return this.caffeine > CAFFEINE.most;
  }

  get isAsleep() {
    return this.caffeine <= 0;
  }

  /** `keys.ahead`, `keys.turn` and `keys.side` go from -1 to 1. Returns false when he walks into something. */
  walk(plan, keys, seconds) {
    this.angle += (keys.turn ?? 0) * PLAYER.turn * seconds + (keys.look ?? 0);
    const cell = plan.cell(this.x, this.y);

    let ahead = (keys.ahead ?? 0) * (keys.ahead < 0 ? PLAYER.back : PLAYER.walk);
    let side = (keys.side ?? 0) * PLAYER.walk;
    if (this.isWired) {
      ahead *= CAFFEINE.wiredSpeed;
      side *= CAFFEINE.wiredSpeed;
    }
    if (this.chair > 0) {
      this.chair -= seconds;
      ahead = PLAYER.chairSpeed;
      side = 0;
    }

    const across = Math.cos(this.angle);
    const down = Math.sin(this.angle);
    const grip = Math.min(1, (cell.surface === 'wax' ? PLAYER.waxedGrip : PLAYER.grip) * seconds);
    this.speedX += (across * ahead - down * side - this.speedX) * grip;
    this.speedY += (down * ahead + across * side - this.speedY) * grip;

    const [beltX, beltY] = BELTS[cell.surface] ?? [0, 0];
    const moved = this.throughWalls
      ? this.#float(plan, seconds)
      : moveBody(
          plan,
          this,
          (this.speedX + beltX * PLAYER.belt) * seconds,
          (this.speedY + beltY * PLAYER.belt) * seconds,
          PLAYER.radius,
        );
    if (!moved && this.chair > 0) this.chair = 0;
    this.strolled += Math.hypot(this.speedX, this.speedY) * seconds;
    return moved;
  }

  #float(plan, seconds) {
    this.x = Math.max(1, Math.min(plan.width - 1, this.x + this.speedX * seconds));
    this.y = Math.max(1, Math.min(plan.height - 1, this.y + this.speedY * seconds));
    return true;
  }

  /** It wears off. It does that more quickly when there is too much of it. */
  tire(seconds) {
    if (this.unlimited || this.caffeine <= CAFFEINE.habit) return;
    this.#wears += seconds;
    if (this.#wears < (this.isWired ? CAFFEINE.wiredWearsOffEvery : CAFFEINE.wearsOffEvery)) return;
    this.#wears = 0;
    this.caffeine--;
  }

  /** Returns false if he has no use for it, and then it stays where it is. */
  take(kind) {
    const { caffeine, wired, staples = 0, forms = 0, points = 0, copy, tool } = PICKUPS[kind];
    if (caffeine) {
      const most = wired ? CAFFEINE.wired : CAFFEINE.most;
      if (this.caffeine >= most) return false;
      this.caffeine = Math.min(most, this.caffeine + caffeine);
    }
    if (staples && !tool && this.staples >= MOST_STAPLES) return false;
    if (forms && this.forms >= MOST_FORMS) return false;
    this.staples = Math.min(MOST_STAPLES, this.staples + staples);
    this.forms += forms;
    this.score += points;
    if (copy) this.copies.add(copy);
    if (tool && !this.tools.includes(tool)) {
      this.tools.push(tool);
      this.tool = tool;
    }
    if (forms && !this.tools.includes('form')) this.tools.push('form');
    return true;
  }

  has(tool) {
    if (!this.tools.includes(tool)) return false;
    if (tool === 'form') return this.forms > 0;
    return this.staples >= TOOLS[tool].uses;
  }

  choose(tool) {
    if (!this.has(tool) || this.tool === tool) return false;
    this.tool = tool;
    this.waits = Math.max(this.waits, 0.12);
    return true;
  }

  nextTool() {
    const from = TOOL_NAMES.indexOf(this.tool);
    for (let step = 1; step <= TOOL_NAMES.length; step++) {
      const tool = TOOL_NAMES[(from + step) % TOOL_NAMES.length];
      if (this.has(tool)) return this.choose(tool);
    }
    return false;
  }

  /** The best thing left, for when the staples run out. Never the form: that is his to decide. */
  bestTool() {
    return ['punch', 'stapler', 'blower', 'stamp'].find((tool) => this.has(tool));
  }
}
