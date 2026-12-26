// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { episodes } from '../content/levels/index.js';
import { openDoor, Plan } from '../src/game/plan.js';

const floors = episodes.flatMap(({ floors }, episode) =>
  floors.map((level, number) => ({ level, name: `${episode + 1}-${number + 1} ${level.name}` })),
);
const COPIES = ['pink', 'yellow', 'blue'];
const SIDES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function eachCell(plan, look) {
  for (const [index, cell] of plan.cells.entries()) {
    look(cell, index % plan.width, Math.floor(index / plan.width));
  }
}

/** Where he can get to, picking up the copies as he finds them. */
function explore(plan) {
  const copies = new Set();
  for (;;) {
    const steps = plan.stepsTo(plan.start, (door) => !door.copy || copies.has(door.copy));
    const reaches = (x, y) => steps[Math.floor(y) * plan.width + Math.floor(x)] >= 0;
    const found = plan.pickups.filter(
      ({ kind, x, y }) => COPIES.includes(kind) && !copies.has(kind) && reaches(x, y),
    );
    if (!found.length) return { copies, reaches };
    for (const { kind } of found) copies.add(kind);
  }
}

test('there are three episodes of seven floors', () => {
  assert.deepEqual(
    episodes.map(({ floors }) => floors.length),
    [7, 7, 7],
  );
});

for (const { level, name } of floors) {
  test(`${name}: is drawn properly`, () => {
    const plan = new Plan(level.plan);
    assert.ok(plan.start, 'he has to come in somewhere');
    assert.equal(
      new Set(level.plan.map((row) => row.length)).size,
      1,
      'the rows are not all as long',
    );
    assert.equal(plan.posters, level.posters.length, 'a text for each poster');
    eachCell(plan, (cell, x, y) => {
      const atEdge = x === 0 || y === 0 || x === plan.width - 1 || y === plan.height - 1;
      if (atEdge) assert.ok(cell.wall, `there is a hole in the outside wall, at ${x},${y}`);
      if (!cell.door) return;
      const across = plan.cell(x - 1, y).wall && plan.cell(x + 1, y).wall;
      const down = plan.cell(x, y - 1).wall && plan.cell(x, y + 1).wall;
      assert.ok(
        Boolean(across) !== Boolean(down),
        `the door at ${x},${y} needs a wall on two sides`,
      );
    });
  });

  test(`${name}: can be finished without finding a secret`, () => {
    const plan = new Plan(level.plan);
    const { copies, reaches } = explore(plan);
    const beside = (x, y) => SIDES.some(([dx, dy]) => reaches(x + dx, y + dy));
    let exits = 0;
    eachCell(plan, (cell, x, y) => {
      if (cell.use === 'exit' && beside(x, y)) exits++;
      if (cell.use === 'bell') assert.ok(beside(x, y), `the bell at ${x},${y}`);
      if (cell.door?.copy)
        assert.ok(copies.has(cell.door.copy), `nobody can find the ${cell.door.copy} copy`);
    });
    assert.ok(exits > 0, 'the lift is out of reach');
  });

  test(`${name}: has nothing out of reach once the secrets are open`, () => {
    const plan = new Plan(level.plan);
    for (const cell of plan.cells) if (cell.hidden) cell.hidden.open = 1;
    const { reaches } = explore(plan);
    for (const { kind, x, y } of [...plan.pickups, ...plan.angels, ...plan.chairs]) {
      assert.ok(reaches(x, y), `${kind} at ${x},${y}`);
    }
    eachCell(plan, (cell, x, y) => {
      if (cell.use !== 'secretExit') return;
      const beside = SIDES.some(([dx, dy]) => reaches(x + dx, y + dy));
      assert.ok(beside, 'the other lift');
    });
  });
}

test('the way to the other lift is in one floor of each episode', () => {
  const ways = episodes.map(
    ({ floors }) => floors.filter(({ plan }) => plan.join('').includes('Z')).length,
  );
  assert.deepEqual(ways, [1, 1, 1]);
});

test('a door opens, waits, and closes, but never on anybody', () => {
  const plan = new Plan(['#####', '#@D.#', '#####']);
  const { door } = plan.cell(2, 1);
  assert.equal(plan.isOpen(2.5, 1.5), false);
  openDoor(door);
  for (let tick = 0; tick < 60; tick++) plan.moveDoors(1 / 60, () => true);
  assert.equal(plan.isOpen(2.5, 1.5), true);
  for (let tick = 0; tick < 600; tick++) plan.moveDoors(1 / 60, () => false);
  assert.ok(door.open > 0, 'somebody is standing in it');
  for (let tick = 0; tick < 600; tick++) plan.moveDoors(1 / 60, () => true);
  assert.equal(door.open, 0);
});
