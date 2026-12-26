// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { startup as words } from '../../content/words.js';

const COUNTING = 1.2; // seconds, for the memory
const EACH_LINE = 0.3;
const WAITING = 1.4; // at the prompt, before the machine types the name itself
const LONGEST = 20;

/**
 * What a computer of 1993 did before it let anybody play: it counted its memory, and complained. It needs
 * nobody, and goes on to the game by itself, unless somebody types at it. Then it waits, and answers.
 */
export class Startup {
  time = 0;
  typed = '';
  said = []; // the last few things that were typed, each with its answer
  #touched = false;

  /** `pick` is from 0 to 1, and chooses the hint. `quick` is for whoever has seen it before. */
  constructor({ pick = 0, quick = false } = {}) {
    const hint =
      words.hints[Math.min(words.hints.length - 1, Math.floor(pick * words.hints.length))];
    this.lines = [...words.lines, hint];
    if (quick) this.time = this.#ready;
  }

  get #ready() {
    return COUNTING + this.lines.length * EACH_LINE;
  }

  /** How much of the memory has been counted, from 0 to 1. */
  get counted() {
    return Math.min(1, this.time / COUNTING);
  }

  get linesShown() {
    return Math.max(0, Math.floor((this.time - COUNTING) / EACH_LINE));
  }

  get atPrompt() {
    return this.#touched || this.time >= this.#ready;
  }

  get isDone() {
    return !this.#touched && this.time >= this.#ready + WAITING;
  }

  /** A letter, '\b' for backspace or '\n' for enter. Returns 'run' or 'runOld' when the game should start. */
  type(letter) {
    if (!this.#touched) {
      this.#touched = true;
      this.time = Math.max(this.time, this.#ready);
    }
    if (letter === '\b') this.typed = this.typed.slice(0, -1);
    else if (letter !== '\n') this.typed = (this.typed + letter.toUpperCase()).slice(0, LONGEST);
    else return this.#enter();
    return null;
  }

  #enter() {
    const command = this.typed;
    this.typed = '';
    if (!command || command === words.name) return 'run';
    if (command === words.oldName) return 'runOld';
    const answer = Object.hasOwn(words.answers, command) ? words.answers[command] : words.unknown;
    this.said = [...this.said, { command, answer }].slice(-3);
    return null;
  }
}
