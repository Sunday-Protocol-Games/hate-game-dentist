// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { counterLines, heckles, notices } from '../../content/words.js';
import { Angel } from './angels.js';
import { openDoor, Plan } from './plan.js';
import { Player } from './player.js';
import { HEARING, PICKUPS, PLAYER, SKILLS, TICK } from './rules.js';
import { angleBetween, useTool } from './tools.js';

const FACING = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };
const ARM = 1.3;
const MESSAGE_STAYS = 3.2;
const HECKLE_EVERY = 3.5;
const BUMP = 6; // what a chair does to an angel
const RETURNED = 5; // and what its own paperwork does
const DROPS = { auditor: 'staples', compliance: 'coffee', consultant: 'staplesBox' };

/** The same numbers for the same seed, so that a test can play the same evening twice. */
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** One floor of the building, and everybody on it. */
export class Floor {
  time = 0;
  papers = [];
  events = [];
  message = null;
  ending = null; // 'exit', 'secret' or 'asleep'
  reaction = null; // what his face should be told
  counts = { denied: 0, angels: 0, secrets: 0, treasure: 0 };
  hadHelp = false;
  #heckledAt = -HECKLE_EVERY;
  #shruggedAt = -HECKLE_EVERY;
  #steps = null;
  #stepsFrom = -1;
  #stepsAge = 0;
  #riding = null;
  #heard = new Set();

  constructor(level, { skill = 1, pockets, seed = 14 } = {}) {
    this.level = level;
    this.plan = new Plan(level.plan);
    this.random = createRandom(seed);
    this.skill = SKILLS[skill];
    this.player = new Player(this.plan.start, FACING[level.facing ?? 'east'], pockets);
    this.angels = this.plan.angels
      .filter(({ kind }, index) => isBoss(kind) || (index * 0.618) % 1 < this.skill.share)
      .map((place) => new Angel(place, this.skill));
    this.pickups = this.plan.pickups.map((pickup) => ({ ...pickup }));
    this.furniture = this.plan.furniture;
    this.chairs = this.plan.chairs.map((chair) => ({ ...chair, rested: true }));
    this.totals = {
      angels: this.angels.length,
      secrets: this.plan.secrets,
      treasure: this.pickups.filter(({ kind }) => PICKUPS[kind].treasure).length,
    };
    this.boss = this.angels.find((angel) => angel.boss) ?? null;
    this.say(level.name.toUpperCase());
  }

  /** `keys` says what is held down, and what was pressed since the last tick: see src/machine/. */
  step(keys, seconds = TICK) {
    if (this.ending) return;
    this.time += seconds;
    const { player, plan } = this;
    player.waits = Math.max(0, player.waits - seconds);
    player.used += seconds;

    const chairWas = player.chair > 0;
    const moved = player.walk(plan, keys, seconds);
    if (!moved) this.#pushDoor();
    if (chairWas) this.#ride();
    player.tire(seconds);
    this.#look();

    if (keys.tool) player.choose(keys.tool);
    if (keys.next) player.nextTool();
    if (keys.use) this.#use();
    if (keys.fire) useTool(this, keys.forgiving);

    plan.moveDoors(seconds, (x, y) => this.#isFree(x, y));
    this.#stepsAge += seconds;
    for (const angel of this.angels) angel.step(this, seconds);
    this.#movePapers(seconds);
    this.#pickUp();
    this.#listen();
    if (this.message && this.time > this.message.until) this.message = null;
    if (player.isAsleep) this.#end('asleep');
  }

  /** The events of a tick, for the sound and the face. Whoever takes them empties the list. */
  takeEvents() {
    return this.events.splice(0);
  }

  happen(event) {
    this.events.push(event);
  }

  say(text, stays = MESSAGE_STAYS) {
    this.message = { text, until: this.time + stays };
  }

  tell(notice) {
    this.say(notices[notice], 4);
  }

  /** The same, for something that would otherwise be said ten times a second. */
  shrug(notice) {
    if (this.time - this.#shruggedAt < 2) return;
    this.#shruggedAt = this.time;
    this.tell(notice);
    this.happen('shrug');
  }

  heckle(kind) {
    const lines = heckles[kind];
    if (!lines || this.time - this.#heckledAt < HECKLE_EVERY) return;
    this.#heckledAt = this.time;
    this.say(lines[Math.floor(this.random() * lines.length)]);
  }

  shake() {
    return (this.random() - 0.5) * 0.1;
  }

  /** Every angel near enough to walk here comes to see what that was. */
  makeNoise() {
    const steps = this.#stepsToPlayer();
    for (const angel of this.angels) {
      if (angel.mood !== 'idle') continue;
      const away = steps[this.#indexOf(angel)];
      if (away >= 0 && away <= HEARING) angel.wake(this);
    }
  }

  /** The middle of the next square on the shortest way to him, or null if there's no way. */
  wayToPlayer(angel) {
    const steps = this.#stepsToPlayer();
    const { width } = this.plan;
    const here = this.#indexOf(angel);
    let best = here;
    for (const next of [here - 1, here + 1, here - width, here + width]) {
      if (steps[next] >= 0 && (steps[best] < 0 || steps[next] < steps[best])) best = next;
    }
    if (best === here) return null;
    return { x: (best % width) + 0.5, y: Math.floor(best / width) + 0.5 };
  }

  /** An angel has taken some of his evening. */
  interrupt(hurt, from) {
    const { player } = this;
    if (player.unlimited || player.isAsleep) return;
    player.caffeine = Math.max(0, player.caffeine - Math.round(hurt * (0.8 + this.random() * 0.4)));
    const off = angleBetween(player.angle, Math.atan2(from.y - player.y, from.x - player.x));
    this.reaction = { kind: 'hit', side: Math.abs(off) < 0.35 ? 0 : Math.sign(off), at: this.time };
    this.happen('hit');
  }

  deny(angel) {
    this.happen('denied');
    this.player.score += angel.points;
    if (angel.circlesBack) return;
    if (!angel.wasSent) this.counts.denied++;
    const drop = DROPS[angel.kind];
    if (drop && (angel.kind !== 'auditor' || this.counts.denied % 2)) {
      this.pickups.push({ kind: drop, x: angel.x, y: angel.y, dropped: true });
    }
    if (angel.boss) {
      this.tell(`${angel.kind}Denied`);
      for (const other of this.angels) if (other.canBeStamped) other.take(1000, this);
    }
  }

  circleBack() {
    this.tell('circlingBack');
    this.happen('noticed');
  }

  /** A boss sends for help, which comes from somewhere near the boss. */
  send(kind, count) {
    if (!this.boss) return;
    const steps = this.plan.stepsTo(this.boss);
    const places = [...steps.keys()].filter((index) => steps[index] >= 2 && steps[index] <= 4);
    for (let sent = 0; sent < count && places.length; sent++) {
      const [index] = places.splice(Math.floor(this.random() * places.length), 1);
      const place = {
        x: (index % this.plan.width) + 0.5,
        y: Math.floor(index / this.plan.width) + 0.5,
      };
      const angel = new Angel({ kind, ...place }, this.skill);
      angel.wasSent = true;
      angel.feel('awake');
      angel.waits = 1;
      this.angels.push(angel);
    }
    this.happen('noticed');
  }

  #indexOf({ x, y }) {
    return Math.floor(y) * this.plan.width + Math.floor(x);
  }

  #stepsToPlayer() {
    const from = this.#indexOf(this.player);
    if (!this.#steps || from !== this.#stepsFrom || this.#stepsAge > 0.5) {
      this.#steps = this.plan.stepsTo(this.player);
      this.#stepsFrom = from;
      this.#stepsAge = 0;
    }
    return this.#steps;
  }

  /** Nobody is standing in this square. */
  #isFree(x, y) {
    const inside = (body) =>
      body.x > x - 0.35 && body.x < x + 1.35 && body.y > y - 0.35 && body.y < y + 1.35;
    return (
      !inside(this.player) && !this.angels.some((angel) => angel.canBeStamped && inside(angel))
    );
  }

  /** What is in front of him, within an arm's length. */
  #ahead() {
    const { player, plan } = this;
    for (let far = 0.3; far <= ARM; far += 0.1) {
      const cell = plan.cell(
        player.x + Math.cos(player.angle) * far,
        player.y + Math.sin(player.angle) * far,
      );
      if (cell.wall || cell.door) return cell;
    }
    return null;
  }

  /** What the second button would do now, if anything. */
  get canUse() {
    const cell = this.#ahead();
    if (cell?.use) return cell.rung ? null : cell.use;
    if (cell?.hidden && !cell.hidden.opening) return 'door';
    return cell?.door && !cell.door.opening ? 'door' : null;
  }

  /** Doors open for whoever walks into them, so that nobody needs a button for it. */
  #pushDoor() {
    const door = this.#ahead()?.door;
    if (door && !door.opening) this.#open(door);
  }

  #open(door) {
    const { player } = this;
    if (door.copy && !player.copies.has(door.copy) && !player.allCopies) {
      this.shrug(`${door.copy}Locked`);
      return;
    }
    if (openDoor(door)) this.happen('door');
  }

  #use() {
    const cell = this.#ahead();
    if (!cell) return;
    if (cell.door) this.#open(cell.door);
    if (cell.hidden && !cell.hidden.opening) {
      cell.hidden.opening = true;
      this.counts.secrets++;
      this.player.score += 500;
      this.tell('secret');
      this.happen('secret');
    }
    if (cell.use === 'bell' && !cell.rung) {
      const again = this.boss?.canBeStamped && this.boss.boss.bell(this);
      cell.rung = !again;
      this.happen('bell');
    }
    if (cell.use === 'exit' || cell.use === 'secretExit') {
      if (this.boss?.canBeStamped) return this.shrug('notYet');
      this.happen('lift');
      this.#end(cell.use === 'exit' ? 'exit' : 'secret');
    }
  }

  #end(ending) {
    this.ending = ending;
    this.happen(ending === 'asleep' ? 'asleep' : 'done');
  }

  #movePapers(seconds) {
    const { player, plan } = this;
    for (const paper of this.papers) {
      paper.age += seconds;
      paper.x += paper.speedX * seconds;
      paper.y += paper.speedY * seconds;
      if (!plan.isClear(paper.x, paper.y) || paper.age > 6) paper.landed = true;
      else if (paper.returned) {
        const reader = this.angels.find(
          (angel) => angel.canBeStamped && Math.hypot(angel.x - paper.x, angel.y - paper.y) < 0.5,
        );
        if (reader) {
          reader.take(RETURNED, this);
          paper.landed = true;
        }
      } else if (Math.hypot(player.x - paper.x, player.y - paper.y) < 0.36) {
        this.interrupt(paper.hurt, { x: paper.x - paper.speedX, y: paper.y - paper.speedY });
        paper.landed = true;
      }
    }
    this.papers = this.papers.filter((paper) => !paper.landed);
  }

  #pickUp() {
    const { player } = this;
    this.pickups = this.pickups.filter((pickup) => {
      if (Math.hypot(pickup.x - player.x, pickup.y - player.y) > 0.55) return true;
      if (!player.take(pickup.kind)) return true;
      const { treasure, tool, copy, caffeine } = PICKUPS[pickup.kind];
      if (treasure) this.counts.treasure++;
      this.happen(tool ? 'tool' : copy ? 'copy' : treasure ? 'treasure' : 'pickup');
      this.say(notices[pickup.kind]);
      if (caffeine || tool) this.reaction = { kind: 'pleased', at: this.time };
      if (pickup.kind === 'decaf') this.reaction = { kind: 'ashamed', at: this.time };
      return false;
    });
    for (const chair of this.chairs) {
      const near = Math.hypot(chair.x - player.x, chair.y - player.y);
      if (near > 1) chair.rested = true;
      if (near > 0.5 || !chair.rested || this.#riding) continue;
      chair.rested = false;
      this.#riding = chair;
      player.chair = PLAYER.chairTime;
      this.happen('chair');
      this.reaction = { kind: 'pleased', at: this.time };
    }
  }

  #ride() {
    const { player } = this;
    if (this.#riding) Object.assign(this.#riding, { x: player.x, y: player.y });
    for (const angel of this.angels) {
      if (!angel.canBeStamped || Math.hypot(angel.x - player.x, angel.y - player.y) > 0.85)
        continue;
      if (angel.bumpedAt > this.time - 0.6) continue;
      angel.bumpedAt = this.time;
      angel.push(Math.cos(player.angle), Math.sin(player.angle), 9);
      angel.take(BUMP, this);
      this.happen('stamped');
    }
    if (player.chair <= 0) this.#riding = null;
  }

  /** Somebody behind a counter says a word, once, when he comes near. Nobody has to stop for it. */
  #listen() {
    for (const [index, somebody] of this.furniture.entries()) {
      if (somebody.kind !== 'somebody' && somebody.kind !== 'printer') continue;
      if (this.#heard.has(index)) continue;
      if (Math.hypot(somebody.x - this.player.x, somebody.y - this.player.y) > 1.9) continue;
      this.#heard.add(index);
      const lines = this.level.says ?? counterLines;
      this.say(
        somebody.kind === 'printer'
          ? notices.printer
          : lines[(this.#heard.size - 1) % lines.length],
        5,
      );
      this.happen('talk');
    }
  }

  /** What he has seen goes on the floor plan. */
  #look() {
    const { player, plan } = this;
    for (const turn of [-0.5, -0.33, -0.16, 0, 0.16, 0.33, 0.5]) {
      const across = Math.cos(player.angle + turn);
      const down = Math.sin(player.angle + turn);
      for (let far = 0; far < 12; far += 0.4) {
        const cell = plan.cell(player.x + across * far, player.y + down * far);
        cell.seen = true;
        if (!plan.isClear(player.x + across * far, player.y + down * far)) break;
      }
    }
  }
}

function isBoss(kind) {
  return ['supervisor', 'reorganization', 'archangel'].includes(kind);
}
