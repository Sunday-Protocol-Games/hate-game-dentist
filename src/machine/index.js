// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { episodes } from '../../content/levels/index.js';
import { asleep, buttons as words, tally } from '../../content/words.js';
import { Game } from '../game/game.js';
import { TICKS_PER_SECOND } from '../game/rules.js';
import { createPicture } from '../picture/index.js';
import { Sound } from '../sound/index.js';
import { Controls } from './controls.js';

const MOST_TICKS_AT_ONCE = 5;
const TUNES = {
  startup: null,
  intro: 'crack',
  trainer: 'crack',
  briefing: null,
  ending: 'lullaby',
  asleep: 'lullaby',
  tally: 'tally',
};

let hasStartedUp = false; // until the page is closed, because the game stores nothing

/**
 * Runs the game in any cabinet that has the parts for it: a canvas, `stick` with its `knob`, the
 * buttons `fire` and `second`, and `status`, which a screen reader reads out. `createGlass` puts the
 * picture on the canvas: see src/glass/.
 */
export class Machine {
  #parts;
  #game = new Game();
  #started = false;
  #paused = document.hidden;
  #lastFrameAt = 0;
  #ticksOwed = 0;
  #frame = 0;
  #sound = new Sound();
  #soundWanted;
  #listeners = new AbortController();

  constructor({ screen, createGlass, stick, knob, fire, second, status, sound = true }) {
    this.#parts = { fire, second, status };
    this.#soundWanted = sound;

    const picture = document.createElement('canvas');
    this.draw = createPicture(picture);
    this.glass = createGlass(screen, picture);
    this.controls = new Controls(
      { screen, stick, knob, fire, second },
      {
        onPress: (control) => this.#press(control),
        onLetter: (letter) => this.#type(letter),
        onSecond: () => (this.#secondDoes() ? 'use' : 'next'),
        canTurn: () => this.#game.mode === 'play',
        isTyping: () => this.#game.mode === 'startup',
        signal: this.#listeners.signal,
      },
    );
    this.#listenToPage();
    this.#game.turnOn({ pick: Math.random(), quick: hasStartedUp });
    hasStartedUp = true;

    this.#frame = requestAnimationFrame((now) => {
      this.#lastFrameAt = now;
      this.#runFrame(now);
    });
  }

  /** Resolves when the tube has warmed up, or gone dark. */
  power(on) {
    return this.glass.power(on);
  }

  setGlass(on) {
    this.glass.setEffects(on);
  }

  setSound(on) {
    this.#soundWanted = on;
    if (!on) this.#sound.stop();
    else if (this.#started) this.#sound.start();
  }

  stop() {
    cancelAnimationFrame(this.#frame);
    this.controls.freeMouse();
    this.#listeners.abort();
    this.#sound.close();
    this.glass.stop();
  }

  #listenToPage() {
    const { signal } = this.#listeners;
    const onVisibilityChange = () => {
      this.#paused = document.hidden;
      this.controls.release();
      if (this.#paused) this.#sound.pause();
      else this.#sound.resume();
    };
    document.addEventListener('visibilitychange', onVisibilityChange, { signal });

    // Some phones allow sound only from the moment that a finger lifts.
    for (const type of ['pointerup', 'touchend', 'keydown']) {
      window.addEventListener(type, () => this.#paused || this.#sound.resume(), { signal });
    }
  }

  /** The first press only wakes the machine, because no browser allows a sound before it. */
  #press(control) {
    if (!this.#started) {
      if (this.#game.mode === 'startup') this.#game.skipStartup();
      this.#wake();
      return false;
    }
    if (control === 'plan') {
      this.#game.togglePlan();
      return false;
    }
    return true;
  }

  #wake() {
    this.#started = true;
    if (this.#soundWanted) this.#sound.start();
  }

  /** Typing at the machine while it starts up leaves it asleep, until what was typed runs the game. */
  #type(letter) {
    const wasStartingUp = this.#game.mode === 'startup';
    this.#game.type(letter);
    if (wasStartingUp && this.#game.mode !== 'startup') this.#wake();
  }

  /** What the second button would do: open something, go back, or change the tool. */
  #secondDoes() {
    const { mode, floor } = this.#game;
    if (mode !== 'play') return words.back;
    const use = floor.canUse;
    return use && words.uses[use];
  }

  /**
   * Screens refresh at different speeds, and the game must not. Each frame adds up the time that has
   * passed, and runs as many ticks as fit in it: usually one, and none or two now and then.
   */
  #runFrame(now) {
    this.#frame = requestAnimationFrame((next) => this.#runFrame(next));
    const elapsed = now - this.#lastFrameAt;
    this.#lastFrameAt = now;
    if (this.#paused) return;

    this.#ticksOwed += (elapsed / 1000) * TICKS_PER_SECOND;
    this.#ticksOwed = Math.min(MOST_TICKS_AT_ONCE, this.#ticksOwed);
    if (this.#ticksOwed < 1) return;

    while (this.#ticksOwed >= 1) {
      this.#ticksOwed--;
      if (this.#started || this.#game.mode === 'startup') this.#tick();
    }
    this.draw(this.#game, { started: this.#started });
    this.glass.refresh();
    this.#updateWords();
  }

  #tick() {
    const game = this.#game;
    game.step(this.controls.read());
    for (const event of game.takeEvents()) {
      this.#sound.effect(event);
      if (event === 'hit') navigator.vibrate?.(40);
    }
    if (game.mode !== 'play') this.controls.freeMouse();
    this.#sound.play(tuneFor(game));
  }

  /** The buttons say what they would do now. */
  #updateWords() {
    const { mode, floor } = this.#game;
    const { fire, second, status } = this.#parts;
    const playing = mode === 'play';
    const does = this.#secondDoes();
    setText(
      fire,
      playing ? words.tools[floor.player.tool] : mode === 'asleep' ? words.again : words.accept,
    );
    setText(second, does || words.next);
    second.toggleAttribute('data-now', playing && Boolean(does));
    setText(status, { asleep: asleep.name, tally: tally.name }[mode] ?? '');
  }
}

function tuneFor({ mode, episode, level }) {
  if (mode === 'play' || mode === 'plan') return level.tune ?? episodes[episode].tune;
  return mode in TUNES ? TUNES[mode] : 'march';
}

/** Writing the same text again would make some screen readers say it again. */
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
