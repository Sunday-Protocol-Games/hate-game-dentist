// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Plan } from '../src/game/plan.js';
import { PICKUPS } from '../src/game/rules.js';

// What docs/walkthrough.txt says about a floor, worked out from the floor itself. If a floor changes,
// the test that compares them fails, and prints the map that belongs in the guide.

// A guide needs fewer letters than the game. Anything that isn't here is printed as it is.
const ON_THE_MAP = {
  '.': ' ',
  Q: '#',
  W: '#',
  V: '#',
  e: 'c',
  o: 'c',
  z: 's',
  $: '*',
  g: '*',
  t: '+',
  n: '+',
  h: '+',
  x: '+',
  q: '+',
  T: '+',
};

export function mapOf(level) {
  return level.plan.map((row) => [...row].map((letter) => ON_THE_MAP[letter] ?? letter).join(''));
}

export function countsOf(level) {
  const { angels, pickups, secrets } = new Plan(level.plan);
  const supplies = pickups.filter(({ kind }) => PICKUPS[kind].treasure).length;
  const par = `${Math.floor(level.par / 60)}:${String(level.par % 60).padStart(2, '0')}`;
  return `Par ${par}    Angels ${angels.length}    Rooms not on the plan ${secrets}    Supplies ${supplies}`;
}
