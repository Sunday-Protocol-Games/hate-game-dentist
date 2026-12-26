// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { episodes } from '../content/levels/index.js';
import { startup } from '../content/words.js';
import { cheats } from '../src/game/cheats.js';
import { Floor } from '../src/game/floor.js';
import { Game } from '../src/game/game.js';
import { emptyPockets } from '../src/game/player.js';
import { TICK } from '../src/game/rules.js';
import { playFloor } from './bot.js';

const LEVEL = { name: 'A room', par: 10, posters: [], look: {} };

function room(plan, pockets = {}) {
  return new Floor({ ...LEVEL, plan }, { pockets: { ...emptyPockets(), ...pockets } });
}

function run(floor, seconds, keys = {}) {
  for (let tick = 0; tick < seconds / TICK; tick++) floor.step(keys);
  return floor;
}

/** Presses one thing, and lets go. */
function press(game, ...controls) {
  for (const control of controls) {
    for (let tick = 0; tick < 40; tick++) game.step({});
    game.step({ pressed: [control] });
  }
}

function startPlaying({ episode = 0 } = {}) {
  const game = new Game();
  press(game, 'fire', 'fire', ...Array(episode).fill('down'), 'fire', 'fire', 'fire');
  assert.equal(game.mode, 'briefing');
  press(game, 'fire');
  assert.equal(game.mode, 'play');
  return game;
}

function type(game, word) {
  for (const letter of word) game.type(letter);
}

/** Turns the machine on, and lets it run for some seconds. */
function turnOn(seconds, options) {
  const game = new Game();
  game.turnOn(options);
  for (let tick = 0; tick < seconds / TICK; tick++) game.step({});
  return game;
}

test('the machine starts up by itself, in less than eight seconds', () => {
  assert.equal(turnOn(3).mode, 'startup');
  assert.equal(turnOn(8).mode, 'intro');
  assert.equal(turnOn(2, { quick: true }).mode, 'intro');
});

test('the machine waits for somebody who types at it, and answers', () => {
  const game = turnOn(1);
  type(game, 'momx\b\n');
  for (let tick = 0; tick < 20 / TICK; tick++) game.step({});
  assert.equal(game.mode, 'startup');
  assert.deepEqual(game.startup.said, [{ command: 'MOM', answer: startup.answers.MOM }]);
  type(game, 'constructor\n');
  assert.equal(game.startup.said[1].answer, startup.unknown);
  type(game, 'dentist\n');
  assert.equal(game.mode, 'intro');
  assert.equal(game.oldName, false);
});

test('the old name still runs the game, under its old name', () => {
  const game = turnOn(1);
  type(game, 'dollars\n');
  assert.equal(game.mode, 'intro');
  assert.equal(game.oldName, true);
});

test('each start can have another hint', () => {
  const hints = startup.hints.map((_, index) => {
    const game = turnOn(0, { pick: (index + 0.5) / startup.hints.length });
    return game.startup.lines.at(-1);
  });
  assert.deepEqual(hints, startup.hints);
});

test('from the intro to the first floor', () => {
  const game = startPlaying({ episode: 2 });
  assert.equal(game.episode, 2);
  assert.equal(game.level.name, 'The Gift Shop');
  assert.equal(game.floor.player.caffeine, 100);
});

test('he cannot walk through a wall, and a door opens when he walks into it', () => {
  const wall = run(room(['#####', '#@..#', '#####']), 3, { ahead: 1 });
  assert.ok(wall.player.x < 4);
  const door = run(room(['######', '#@.D.#', '######']), 3, { ahead: 1 });
  assert.ok(door.player.x > 4);
});

test('a locked door wants its copy', () => {
  const locked = run(room(['#######', '#@.P..#', '#######']), 3, { ahead: 1 });
  assert.ok(locked.player.x < 3);
  assert.match(locked.message.text, /PINK/);
  const opened = run(room(['########', '#@.p.P.#', '########']), 4, { ahead: 1 });
  assert.ok(opened.player.x > 6);
});

test('decaf does nothing at all', () => {
  const floor = run(room(['######', '#@.d.#', '######'], { caffeine: 50 }), 1, { ahead: 1 });
  assert.equal(floor.pickups.length, 0);
  assert.equal(floor.player.caffeine, 50);
});

test('he leaves the coffee for later if he has had enough', () => {
  const floor = run(room(['######', '#@.c.#', '######']), 1, { ahead: 1 });
  assert.equal(floor.pickups.length, 1);
});

test('caffeine wears off, but not all the way', () => {
  const floor = run(room(['####', '#@.#', '####']), 600);
  assert.equal(floor.player.caffeine, 35);
  assert.equal(floor.ending, null);
});

test('an auditor takes his time, and in the end he falls asleep', () => {
  const floor = run(room(['##########', '#@......a#', '##########']), 180);
  assert.equal(floor.ending, 'asleep');
});

test('a stamp denies an auditor, who goes up to appeal', () => {
  const floor = room(['#####', '#@a.#', '#####']);
  run(floor, 1.2, { fire: true });
  assert.equal(floor.counts.denied, 1);
  run(floor, 3);
  assert.ok(floor.angels[0].isGone);
});

test('a consultant circles back, once', () => {
  const floor = room(['######', '#@.k.#', '######'], {
    forms: 2,
    tools: ['stamp', 'form'],
    tool: 'form',
  });
  floor.player.unlimited = true;
  floor.step({ fire: true });
  assert.equal(floor.counts.denied, 0);
  run(floor, 6);
  assert.ok(floor.angels[0].canBeStamped, 'it has come back');
  floor.step({ tool: 'form' });
  run(floor, 0.5, { fire: true });
  assert.equal(floor.counts.denied, 1);
});

test('a leaf blower sends a notice back to whoever sent it', () => {
  const floor = room(['############', '#@........a#', '############'], {
    tools: ['stamp', 'blower'],
    tool: 'blower',
    staples: 100,
  });
  const [angel] = floor.angels;
  floor.papers.push({
    kind: 'notice',
    x: 5,
    y: 1.5,
    speedX: -5,
    speedY: 0,
    hurt: 10,
    age: 0,
    returned: false,
  });
  floor.step({ fire: true });
  assert.ok(floor.papers[0].returned);
  const before = angel.patience;
  run(floor, 1.2);
  assert.ok(angel.patience < before);
});

test('a chair carries him, and whoever is in the way', () => {
  const floor = run(room(['##############', '#@.r.....i...#', '##############']), 1.2, {
    ahead: 1,
  });
  assert.ok(floor.player.x > 5);
  assert.equal(floor.counts.denied, 1);
});

test('the supervisor is in a meeting until somebody rings', () => {
  const floor = room(['#######', '#@..S.#', '#######'], {
    tools: ['stamp', 'form'],
    tool: 'form',
    forms: 5,
  });
  floor.step({ fire: true });
  assert.equal(floor.boss.patience, floor.boss.mostPatience);
  floor.boss.boss.bell(floor);
  run(floor, 1.2, { fire: true });
  assert.ok(floor.boss.patience < floor.boss.mostPatience);
});

test('the archangel wants a ten and four ones', () => {
  const floor = room(['#######', '#@..A.#', '#######']);
  const { boss } = floor.boss;
  for (let payment = 0; payment < 4; payment++) boss.bell(floor);
  assert.ok(boss.isShut);
  boss.bell(floor);
  assert.equal(boss.isShut, false);
});

test('the lift waits for the meeting to end', () => {
  const floor = room(['#######', '#@X.S.#', '#######']);
  floor.step({ use: true });
  assert.equal(floor.ending, null);
});

// FLOSS does nothing at all, and FOURTEEN only changes the name of the game.
const CHANGES_NO_FLOOR = new Set(['FLOSS', 'FOURTEEN']);

test('every code does what it should, and is noted', () => {
  for (const code of Object.keys(cheats)) {
    const game = startPlaying();
    const before = JSON.stringify([
      game.floor.player,
      [...game.floor.player.copies],
      game.floor.plan.cells,
      game.floor.ending,
    ]);
    type(game, code.toLowerCase());
    const after = JSON.stringify([
      game.floor.player,
      [...game.floor.player.copies],
      game.floor.plan.cells,
      game.floor.ending,
    ]);
    if (CHANGES_NO_FLOOR.has(code)) assert.equal(before, after, code);
    else assert.notEqual(before, after, code);
    assert.ok(game.hadHelp, code);
  }
});

test('FOURTEEN brings the old name back, and takes it away again', () => {
  const game = startPlaying();
  assert.equal(game.oldName, false);
  type(game, 'fourteen');
  assert.equal(game.oldName, true);
  type(game, 'fourteen');
  assert.equal(game.oldName, false);
});

test('nobody told exactly one floor about the movie', () => {
  const floors = episodes.flatMap((episode) => episode.floors);
  const untold = floors.filter(({ oldName }) => oldName);
  assert.deepEqual(
    untold.map(({ name }) => name),
    ['Records'],
  );
  assert.ok(untold[0].posters.includes('PLAY|FOURTEEN|DOLLARS'));
});

test('FLOOR and two numbers takes the lift', () => {
  const game = startPlaying();
  type(game, 'floor23');
  assert.equal(game.level, episodes[1].floors[2]);
});

test('the second lift goes to the secret floor, and comes back to the next one', () => {
  const game = startPlaying();
  type(game, 'floor13');
  game.floor.ending = 'secret';
  game.step({});
  press(game, 'fire');
  assert.equal(game.number, 6);
  game.floor.ending = 'exit';
  game.step({});
  press(game, 'fire');
  assert.equal(game.number, 3);
});

test('when he falls asleep, he wakes up on the same floor with what he came with', () => {
  const game = startPlaying();
  game.floor.player.caffeine = 0;
  game.step({});
  game.step({});
  assert.equal(game.mode, 'asleep');
  press(game, 'fire');
  assert.equal(game.mode, 'play');
  assert.equal(game.floor.player.caffeine, 100);
});

test('an episode ends, and the next one is offered', () => {
  const game = startPlaying();
  type(game, 'floor16');
  game.floor.ending = 'exit';
  game.step({});
  press(game, 'fire');
  assert.equal(game.mode, 'ending');
  press(game, 'fire', 'fire');
  assert.equal(game.mode, 'episodes');
  assert.equal(game.choice, 1);
  assert.ok(game.finished.has(0));
});

test('nobody is overcharged: every floor can be won, on every setting', () => {
  for (const skill of [0, 1, 2]) {
    for (const { floors } of episodes) {
      let pockets = emptyPockets();
      for (const level of floors) {
        const tries = [1, 2, 3, 4, 5, 6, 7, 8];
        let won = null;
        for (const seed of tries) {
          const floor = playFloor(level, { skill, pockets, seed, minutes: 4 });
          if (floor.ending === 'exit') won = floor;
          if (won) break;
        }
        assert.ok(won, `${level.name}, on setting ${skill}`);
        pockets = won.player.pockets;
        pockets.caffeine = Math.max(60, Math.min(100, pockets.caffeine));
      }
    }
  }
});

test('but not by walking past everybody', () => {
  const asleep = [1, 2, 3, 4, 5].filter(
    (seed) =>
      playFloor(episodes[2].floors[4], { skill: 2, seed, fights: false, minutes: 3 }).ending !==
      'exit',
  );
  assert.ok(asleep.length >= 3, `only ${asleep.length} of 5 fell asleep`);
});
