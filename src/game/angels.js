// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { moveBody, openDoor } from './plan.js';
import { ANGELS } from './rules.js';
import { bosses } from './bosses.js';

const APPEAL_AFTER = 0.7; // it reads what it has been stamped with
const RISES_FOR = 1.3;
const CIRCLES_BACK_AFTER = 5;
const WINDS_UP_FOR = 0.42;
const FLINCHES_FOR = 0.16;
const SIGHT = 15;

/**
 * An angel from the audit department. Nobody is hurt in this game: an angel whose patience runs out
 * has been denied, and goes back up to appeal.
 */
export class Angel {
  mood = 'idle'; // then awake, windup, flinch, denied, and gone
  since = 0;
  waits = 0;
  strolled = 0;
  pushedX = 0;
  pushedY = 0;
  returned = false;

  constructor({ kind, x, y }, { patience = 1, hurt = 1 } = {}) {
    Object.assign(this, { kind, x, y, homeX: x, homeY: y }, ANGELS[kind]);
    this.radius = this.boss ? 0.42 : 0.3;
    this.hurt = this.hurt * hurt;
    this.patience *= this.boss ? patience : 1;
    this.mostPatience = this.patience;
    this.boss = bosses[kind] ? new bosses[kind](this) : null;
    this.size = this.boss?.size ?? 1;
  }

  get canBeStamped() {
    return this.mood !== 'denied' && this.mood !== 'gone';
  }

  get isGone() {
    return this.mood === 'gone';
  }

  feel(mood) {
    this.mood = mood;
    this.since = 0;
  }

  wake(floor) {
    if (this.mood !== 'idle') return;
    this.feel('awake');
    this.waits = 0.35 + floor.random() * 0.8;
    floor.happen('noticed');
    floor.heckle(this.kind);
  }

  push(x, y, force) {
    const length = Math.hypot(x, y) || 1;
    const weight = this.boss ? 5 : this.kind === 'compliance' ? 2.2 : 1;
    this.pushedX = (x / length) * (force / weight);
    this.pushedY = (y / length) * (force / weight);
  }

  take(damage, floor) {
    if (!this.canBeStamped) return;
    this.wake(floor);
    if (this.boss && !this.boss.canBeReached(floor)) return;
    this.patience -= damage;
    if (this.patience <= 0) {
      this.feel('denied');
      this.pushedX = this.pushedY = 0;
      floor.deny(this);
      return;
    }
    this.boss?.changed(floor);
    if (!this.boss && this.mood !== 'flinch' && damage >= 2) this.feel('flinch');
  }

  step(floor, seconds) {
    this.since += seconds;
    if (this.mood === 'gone') return;
    if (this.mood === 'denied') return this.#leave(floor);

    this.#slide(floor, seconds);
    const distance = Math.hypot(floor.player.x - this.x, floor.player.y - this.y);
    const sees = distance < SIGHT && floor.plan.sees(this, floor.player);
    if (this.mood === 'idle') {
      if (sees && !floor.player.isAsleep) this.wake(floor);
      return;
    }
    this.boss?.step(floor, seconds);
    if (this.mood === 'flinch') {
      if (this.since > FLINCHES_FOR) this.feel('awake');
      return;
    }
    if (this.mood === 'windup') {
      if (this.since > WINDS_UP_FOR) {
        attacks[this.attack](this, floor, distance);
        this.waits = this.every * (0.8 + floor.random() * 0.5);
        this.feel('awake');
      }
      return;
    }

    this.waits -= seconds;
    const inReach = this.attack === 'question' ? distance < 1.15 : distance < 13;
    if (this.waits <= 0 && sees && inReach && !floor.player.isAsleep) return this.feel('windup');
    this.#approach(floor, seconds, distance, sees);
  }

  /** Straight at him if there's nothing in the way, and otherwise round by the shortest route. */
  #approach(floor, seconds, distance, sees) {
    let x;
    let y;
    if (sees) {
      x = (floor.player.x - this.x) / distance;
      y = (floor.player.y - this.y) / distance;
      if (distance < this.keeps * 0.7) [x, y] = [-x, -y];
      else if (distance < this.keeps) [x, y] = [0, 0];
      if (this.kind === 'consultant' || this.boss) {
        // It never quite comes to the point.
        const sideways = Math.sin(floor.time * 1.3 + this.homeX) > 0 ? 1 : -1;
        const toward = Math.atan2(floor.player.y - this.y, floor.player.x - this.x);
        x = x * 0.6 - Math.sin(toward) * sideways;
        y = y * 0.6 + Math.cos(toward) * sideways;
      }
    } else {
      const next = floor.wayToPlayer(this);
      if (!next) return;
      const length = Math.hypot(next.x - this.x, next.y - this.y) || 1;
      x = (next.x - this.x) / length;
      y = (next.y - this.y) / length;
      const { door } = floor.plan.cell(next.x, next.y);
      if (door && !door.copy && openDoor(door)) floor.happen('door');
    }
    const step = this.speed * seconds;
    moveBody(floor.plan, this, x * step, y * step, sees ? this.radius : 0.2);
    if (x || y) this.strolled += step;
  }

  #slide(floor, seconds) {
    if (this.pushedX || this.pushedY) {
      moveBody(floor.plan, this, this.pushedX * seconds, this.pushedY * seconds, this.radius);
      const fades = Math.exp(-7 * seconds);
      this.pushedX *= fades;
      this.pushedY *= fades;
      if (Math.hypot(this.pushedX, this.pushedY) < 0.05) this.pushedX = this.pushedY = 0;
    }
    for (const other of floor.angels) {
      const x = this.x - other.x;
      const y = this.y - other.y;
      const near = Math.hypot(x, y);
      if (other === this || !other.canBeStamped || near > 0.6 || near === 0) continue;
      moveBody(floor.plan, this, (x / near) * seconds, (y / near) * seconds, this.radius);
    }
  }

  #leave(floor) {
    if (this.since > APPEAL_AFTER + RISES_FOR && !this.circlesBack) this.feel('gone');
    if (!this.circlesBack || this.since < CIRCLES_BACK_AFTER) return;
    // A consultant always circles back. Once.
    this.circlesBack = false;
    this.patience = this.mostPatience / 2;
    Object.assign(this, { x: this.homeX, y: this.homeY, returned: true });
    this.feel('awake');
    floor.circleBack(this);
  }

  /** From 0, on the floor, to 1, through the ceiling. */
  get risen() {
    if (this.mood !== 'denied') return this.mood === 'gone' ? 1 : 0;
    return Math.max(0, Math.min(1, (this.since - APPEAL_AFTER) / RISES_FOR));
  }
}

function throwPaper(angel, floor, turn = 0, speed = 5.5, kind = 'notice') {
  const { player } = floor;
  const angle = Math.atan2(player.y - angel.y, player.x - angel.x) + turn;
  floor.papers.push({
    kind,
    x: angel.x + Math.cos(angle) * 0.4,
    y: angel.y + Math.sin(angle) * 0.4,
    speedX: Math.cos(angle) * speed,
    speedY: Math.sin(angle) * speed,
    hurt: angel.hurt,
    age: 0,
    returned: false,
  });
}

/** How each of them takes up his time. */
const attacks = {
  notice(angel, floor) {
    throwPaper(angel, floor, (floor.random() - 0.5) * 0.12);
    floor.happen('throw');
  },
  question(angel, floor, distance) {
    if (distance > 1.5) return;
    floor.interrupt(angel.hurt, angel);
    floor.happen('question');
  },
  spread(angel, floor) {
    for (const turn of [-0.24, 0, 0.24]) throwPaper(angel, floor, turn, 5);
    floor.happen('throw');
  },
  fan(angel, floor) {
    for (const turn of [-0.5, -0.25, 0, 0.25, 0.5]) throwPaper(angel, floor, turn, 5);
    floor.happen('throw');
  },
  ring(angel, floor) {
    for (let part = 0; part < 10; part++) {
      throwPaper(angel, floor, (part / 10) * Math.PI * 2, 4.2);
    }
    floor.happen('throw');
  },
  coins(angel, floor) {
    for (const turn of [-0.36, -0.18, 0, 0.18, 0.36]) throwPaper(angel, floor, turn, 6.4, 'coin');
    floor.happen('coins');
  },
};
