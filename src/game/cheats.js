// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { TOOL_NAMES } from './rules.js';

/**
 * Typed while playing, with nothing to press first. Each is given the game, and returns what it says.
 * `test/content.test.js` checks that docs/cheat-codes.md lists every one.
 */
export const cheats = {
  IWORKHERE({ floor }) {
    floor.player.throughWalls = !floor.player.throughWalls;
    return floor.player.throughWalls
      ? 'NOBODY QUESTIONS IT. WALK THROUGH THE WALLS.'
      : 'YOU NO LONGER WORK HERE.';
  },
  DOUBLESHOT({ floor }) {
    floor.player.unlimited = !floor.player.unlimited;
    floor.player.caffeine = Math.max(100, floor.player.caffeine);
    return floor.player.unlimited
      ? 'UNLIMITED CAFFEINE. YOUR DOCTOR HAS CALLED.'
      : 'YOU ARE TIRED LIKE EVERYBODY ELSE.';
  },
  SUPPLYCLOSET({ floor: { player } }) {
    Object.assign(player, { tools: [...TOOL_NAMES], staples: 200, forms: 9 });
    return 'THE SUPPLY CLOSET WAS UNLOCKED. NOBODY SIGNED THE SHEET.';
  },
  TRIPLICATE({ floor: { player } }) {
    for (const copy of ['pink', 'yellow', 'blue']) player.copies.add(copy);
    return 'ALL THREE COPIES. THE ORIGINAL IS STILL LOST.';
  },
  FLOORPLAN({ floor }) {
    for (const cell of floor.plan.cells) cell.seen = true;
    return 'YOU ARE HERE. SO IS EVERYBODY ELSE.';
  },
  DECAF({ floor: { player } }) {
    player.caffeine = 1;
    return 'WHY WOULD YOU DO THAT?';
  },
  FLOSS() {
    return 'THANK YOU. NOBODY DOES. NOTHING HAS CHANGED.';
  },
  /** The name that the game had, until the page is closed. */
  FOURTEEN(game) {
    game.oldName = !game.oldName;
    return game.oldName
      ? 'IT IS CALLED FOURTEEN DOLLARS AGAIN. MINE HAS BEEN TOLD.'
      : 'IT WAS ALWAYS CALLED MAXIMUM DENTIST.';
  },
  SKIPTHELINE({ floor }) {
    floor.ending = 'exit';
    return 'SOMEBODY BEHIND YOU IS FURIOUS.';
  },
};
const LONGEST = Math.max(...Object.keys(cheats).map((code) => code.length), 'FLOOR11'.length);

/** Remembers the last letters typed, and says when they were a code. */
export class CheatListener {
  #typed = '';

  /** `FLOOR23` is episode 2, floor 3. Everything else is in the list. */
  hear(letter, game) {
    this.#typed = (this.#typed + letter.toUpperCase()).slice(-LONGEST);
    const lift = /FLOOR([1-3])([1-7])$/.exec(this.#typed);
    if (lift) {
      this.#typed = '';
      return game.goTo(Number(lift[1]) - 1, Number(lift[2]) - 1);
    }
    const code = Object.keys(cheats).find((name) => this.#typed.endsWith(name));
    if (!code) return null;
    this.#typed = '';
    return cheats[code](game);
  }
}
