// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A guide that is wrong is worse than none, so docs/walkthrough.txt is checked against the game.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { episodes } from '../content/levels/index.js';
import { startup } from '../content/words.js';
import { cheats } from '../src/game/cheats.js';
import { Floor } from '../src/game/floor.js';
import { Plan } from '../src/game/plan.js';
import { emptyPockets } from '../src/game/player.js';
import { ANGELS, CAFFEINE, PICKUPS, TICK, TOOLS } from '../src/game/rules.js';
import { countsOf, mapOf } from './guide.js';

const guide = readFileSync(new URL('../docs/walkthrough.txt', import.meta.url), 'utf8');
const BOSS_FLOOR = 5;

for (const [episode, { floors }] of episodes.entries()) {
  for (const [number, level] of floors.entries()) {
    const name = `${episode + 1}-${number + 1}`;
    test(`the walkthrough has the right map and counts for ${name}`, () => {
      const heading = `  ${name}  ${level.name.toUpperCase()}\n\n    ${countsOf(level)}\n`;
      const map = mapOf(level).map((row) => `        ${row}\n`);
      const page = `${heading}\n${map.join('')}`;
      assert.ok(guide.includes(page), `the guide should have:\n${page}`);
    });
  }
}

/** The colors that open a way to the lift, or none if he can walk straight there. */
function copiesNeeded(level) {
  const plan = new Plan(level.plan);
  const { width } = plan;
  const canLeave = (copies) => {
    const steps = plan.stepsTo(plan.start, (door) => !door.copy || copies.includes(door.copy));
    return plan.cells.some(
      ({ use }, at) =>
        use === 'exit' && [at - 1, at + 1, at - width, at + width].some((next) => steps[next] >= 0),
    );
  };
  const colors = ['pink', 'yellow', 'blue'];
  return canLeave([]) ? [] : colors.filter((color) => canLeave([color]));
}

test('the walkthrough is right about which copies he needs', () => {
  const needed = { pink: [], yellow: [], blue: [] };
  for (const [episode, { floors }] of episodes.entries()) {
    for (const [number, level] of floors.entries()) {
      for (const color of copiesNeeded(level)) needed[color].push(`${episode + 1}-${number + 1}`);
    }
  }
  assert.deepEqual(needed, { pink: ['1-4', '3-2'], yellow: ['2-2'], blue: [] });
});

/** Uses `forms` on the boss of an episode, with nobody else in the room. */
function useForms(episode, forms) {
  const pockets = { ...emptyPockets(), forms, tools: ['stamp', 'form'], tool: 'form' };
  const floor = new Floor(episodes[episode].floors[BOSS_FLOOR], { pockets });
  const { boss, player } = floor;
  for (let window = 0; window < 5; window++) boss.boss.bell(floor);
  player.unlimited = true;
  Object.assign(player, { x: boss.x - 3, y: boss.y });
  while (player.forms > 0 && boss.canBeStamped) {
    player.angle = Math.atan2(boss.y - player.y, boss.x - player.x);
    floor.step({ tool: 'form', fire: true }, TICK);
  }
  return !boss.canBeStamped;
}

test('there are as many Form 27-Bs as it says, and they do what it says', () => {
  const pads = episodes.map(
    ({ floors }) =>
      floors.flatMap(({ plan }) => new Plan(plan).pickups).filter(({ kind }) => kind === 'formPad')
        .length,
  );
  assert.deepEqual(pads, [3, 5, 8]);
  for (const [episode, takes] of [3, 6, 8].entries()) {
    assert.equal(useForms(episode, takes), true);
    assert.equal(useForms(episode, takes - 1), false);
  }
});

test('the walkthrough is right about what each angel takes', () => {
  const uses = (patience, { damage, holes = 1 }) => Math.ceil(patience / (damage * holes));
  for (const [kind, name] of [
    ['auditor', 'AUDITOR'],
    ['intern', 'INTERN'],
    ['consultant', 'CONSULTANT'],
    ['compliance', 'COMPLIANCE'],
  ]) {
    const { patience, circlesBack } = ANGELS[kind];
    const row = [TOOLS.stamp, TOOLS.stapler, TOOLS.punch].map((tool) =>
      circlesBack
        ? `${uses(patience, tool)} + ${uses(patience / 2, tool)}`
        : String(uses(patience, tool)),
    );
    assert.match(guide, new RegExp(`${name} +${row.join(' +').replaceAll(' + ', ' \\+ ')}\\n`));
  }
});

test('the walkthrough is right about caffeine, and has every code', () => {
  for (const [name, kind] of [
    ['Half a donut', 'donut'],
    ['Coffee', 'coffee'],
    ['Energy drink', 'drink'],
    ['Decaf', 'decaf'],
  ]) {
    assert.match(guide, new RegExp(`${name} \\.+ +${PICKUPS[kind].caffeine}\\b`));
  }
  assert.ok(guide.includes(`never below ${CAFFEINE.habit}`));
  assert.ok(guide.includes(`take you to ${CAFFEINE.wired}`));
  for (const code of Object.keys(cheats)) assert.ok(guide.includes(`    ${code} `), code);
});

test('the walkthrough has everything that the machine answers while it starts up', () => {
  for (const word of [...Object.keys(startup.answers), startup.oldName])
    assert.match(guide, new RegExp(`^    ${word}  +\\S`, 'm'), word);
});

test('the walkthrough is plain text, 79 columns wide', () => {
  for (const line of guide.split('\n')) {
    assert.ok(line.length <= 79, line);
    assert.match(line, /^[ -~]*$/);
  }
});
