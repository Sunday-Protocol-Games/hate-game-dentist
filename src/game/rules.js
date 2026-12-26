// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The numbers that decide how the game feels. Distances are in squares of the floor plan, and times are
// in seconds, unless the name says otherwise.

export const TICKS_PER_SECOND = 60;
export const TICK = 1 / TICKS_PER_SECOND;

export const PLAYER = {
  radius: 0.26,
  walk: 4.1,
  back: 2.9,
  turn: 2.9, // radians a second
  grip: 14, // how quickly he does what he is told
  waxedGrip: 1.5,
  chairSpeed: 9,
  chairTime: 0.9,
  belt: 1.7,
};

export const CAFFEINE = {
  start: 100,
  most: 100,
  wired: 125, // only an energy drink goes past the most
  habit: 35, // it wears off by itself down to here, and no further
  wearsOffEvery: 4.5,
  wiredWearsOffEvery: 0.8,
  wiredSpeed: 1.18,
  shake: 0.05,
};

export const MOST_STAPLES = 200;
export const MOST_FORMS = 9;

/** `hurt` is for what angels do to him, and `share` is how many of the angels turn up. */
export const SKILLS = [
  { hurt: 0.5, share: 0.65, patience: 0.8 },
  { hurt: 1, share: 1, patience: 1 },
  { hurt: 1.7, share: 1, patience: 1.25 },
];

export const DOOR = { speed: 2.6, stays: 3.5, passable: 0.75 };
export const HEARING = 11;

/**
 * What he can do about an angel. `reach` is how far, `wait` is the time between one and the next, `cone`
 * forgives a bad aim, and `uses` is how many staples it takes.
 */
export const TOOLS = {
  stamp: { slot: 1, reach: 1.7, damage: 4, wait: 0.38, cone: 0.5, uses: 0 },
  stapler: { slot: 2, reach: 24, damage: 2, wait: 0.15, cone: 0.035, uses: 1 },
  punch: { slot: 3, reach: 14, damage: 3.4, wait: 0.75, cone: 0.09, uses: 3, holes: 3 },
  blower: { slot: 4, reach: 5.5, damage: 0.55, wait: 0.08, cone: 0.42, uses: 0.25, push: 7 },
  form: { slot: 5, reach: 30, damage: 30, wait: 1.1, cone: Math.PI, uses: 0 },
};
export const TOOL_NAMES = Object.keys(TOOLS);

/** `keeps` is how far away it likes to stand, and `every` is the time between attacks. */
export const ANGELS = {
  auditor: {
    patience: 6,
    speed: 1.9,
    keeps: 3.5,
    every: 1.7,
    attack: 'notice',
    hurt: 11,
    points: 100,
  },
  intern: {
    patience: 3,
    speed: 3.5,
    keeps: 0.7,
    every: 0.8,
    attack: 'question',
    hurt: 9,
    points: 50,
  },
  consultant: {
    patience: 9,
    speed: 2.7,
    keeps: 4.5,
    every: 1.4,
    attack: 'notice',
    hurt: 12,
    points: 300,
    circlesBack: true,
  },
  compliance: {
    patience: 22,
    speed: 1.35,
    keeps: 4,
    every: 2.1,
    attack: 'spread',
    hurt: 12,
    points: 500,
  },
  supervisor: {
    patience: 90,
    speed: 1.6,
    keeps: 4,
    every: 1.7,
    attack: 'fan',
    hurt: 11,
    points: 5000,
    boss: true,
  },
  reorganization: {
    patience: 175,
    speed: 2.2,
    keeps: 4,
    every: 1.7,
    attack: 'spread',
    hurt: 9,
    points: 8000,
    boss: true,
  },
  archangel: {
    patience: 240,
    speed: 1.8,
    keeps: 5,
    every: 1.8,
    attack: 'coins',
    hurt: 11,
    points: 14000,
    boss: true,
  },
};

export const PICKUPS = {
  coffee: { caffeine: 20 },
  donut: { caffeine: 10 },
  drink: { caffeine: 50, wired: true },
  decaf: { caffeine: 0 },
  staples: { staples: 12 },
  staplesBox: { staples: 40 },
  formPad: { forms: 1 },
  pen: { points: 100, treasure: true },
  mug: { points: 500, treasure: true },
  star: { points: 1000, treasure: true },
  pink: { copy: 'pink' },
  yellow: { copy: 'yellow' },
  blue: { copy: 'blue' },
  stapler: { tool: 'stapler', staples: 20 },
  punch: { tool: 'punch', staples: 15 },
  blower: { tool: 'blower', staples: 20 },
};
