// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { episodes } from '../../content/levels/index.js';
import { asleep, buttons as words, menu, tally } from '../../content/words.js';
import { Game } from '../game/game.js';
import { TICKS_PER_SECOND } from '../game/rules.js';
import { createPicture } from '../picture/index.js';
import { menuLineAt } from '../picture/screens.js';
import { Sound } from '../sound/index.js';
import { Controls } from './controls.js';

const MOST_TICKS_AT_ONCE = 5;
const SAME_PRESS = 300; // milliseconds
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
 * picture on the canvas: see src/glass/. `awake` is for a page where somebody has already pressed
 * something to get here, so that the sound needn't wait for another press. `pirates: false` leaves out the
 * crew's intro, for a page that has pirates of its own.
 */
export class Machine {
  #parts;
  #game;
  #started = false;
  #held = false; // by whoever has opened a menu over it
  #lastFrameAt = 0;
  #ticksOwed = 0;
  #frame = 0;
  #sound = new Sound();
  #soundWanted;
  #mouseWasTaken = false; // when the menu opened, so that he can have it back
  #mouseLostAt = -Infinity;
  #listeners = new AbortController();

  constructor({
    screen,
    createGlass,
    stick,
    knob,
    fire,
    second,
    status,
    sound = true,
    awake = false,
    pirates = true,
  }) {
    this.#game = new Game({ pirates });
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
        onPoint: (down) => this.#game.pointAt(menuLineAt(down)),
        onMouseLost: () => this.#loseMouse(),
        canTurn: () => this.#game.mode === 'play',
        isTyping: () => this.#game.mode === 'startup',
        isHeld: () => this.#held,
        signal: this.#listeners.signal,
      },
    );
    this.#listenToPage();
    if (awake && sound) this.#sound.start();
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
    else this.#sound.start();
    if (this.#paused) this.#sound.pause();
  }

  /**
   * For a menu that opens over the game. Time stops, and the sound, and nothing that's pressed is the
   * game's, until `pause(false)`.
   */
  pause(on) {
    if (this.#held === on) return;
    this.#held = on;
    if (on) this.controls.freeMouse();
    this.#settle();
  }

  /**
   * For Escape, wherever the page hears it. It opens the game's menu, or closes it, and returns true. False
   * means that the game has no menu here, so that the page may open one of its own.
   */
  menu() {
    if (this.#held || !this.#started) return false;
    // The Escape that took the mouse away has already opened it. Some browsers report that key as well.
    if (performance.now() - this.#mouseLostAt < SAME_PRESS) return true;
    const wasPlaying = this.#game.mode === 'play';
    const hadMouse = this.controls.mouseTurns;
    if (!this.#game.toggleMenu()) return false;
    if (wasPlaying) this.#mouseWasTaken = hadMouse;
    this.controls.release();
    return true;
  }

  stop() {
    cancelAnimationFrame(this.#frame);
    this.controls.freeMouse();
    this.#listeners.abort();
    this.#sound.close();
    this.glass.stop();
  }

  get #paused() {
    return this.#held || document.hidden;
  }

  /** Escape gives the mouse back before the game can hear it, so losing the mouse is how it knows. */
  #loseMouse() {
    if (this.#held || this.#game.mode !== 'play') return;
    this.menu();
    this.#mouseWasTaken = true;
    this.#mouseLostAt = performance.now();
  }

  /** After anything that pauses it, or stops pausing it. */
  #settle() {
    this.controls.release();
    if (this.#paused) this.#sound.pause();
    else this.#sound.resume();
  }

  #listenToPage() {
    const { signal } = this.#listeners;
    document.addEventListener('visibilitychange', () => this.#settle(), { signal });

    // Some phones allow sound only from the moment that a finger lifts.
    for (const type of ['pointerup', 'touchend', 'keydown']) {
      window.addEventListener(type, () => this.#paused || this.#sound.resume(), { signal });
    }
  }

  /**
   * The first press wakes the machine, because no browser allows a sound before it. On the title it counts as
   * a press too, and anywhere else that's all it does.
   */
  #press(control) {
    if (!this.#started) {
      const isOnTitle = this.#game.mode === 'title';
      if (this.#game.mode === 'startup') this.#game.skipStartup();
      this.#wake();
      return isOnTitle;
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
      if (this.#started || this.#game.mode !== 'intro') this.#tick(); // the intro waits for a press
    }
    this.draw(this.#game, { started: this.#started });
    this.glass.refresh();
    this.#updateWords();
  }

  #tick() {
    const game = this.#game;
    game.step(this.controls.read());
    for (const event of game.takeEvents()) {
      if (this.#started) this.#sound.effect(event); // it starts up in silence
      if (event === 'hit') navigator.vibrate?.(40);
    }
    if (game.mode !== 'play') this.controls.freeMouse();
    else if (this.#mouseWasTaken) {
      this.#mouseWasTaken = false;
      this.controls.takeMouse();
    }
    if (game.mode === 'title') this.#mouseWasTaken = false;
    this.#sound.hush(Boolean(game.under));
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
    const line = mode === 'menu' && menu.options[this.#game.menuOptions[this.#game.choice]][0];
    setText(status, line || ({ asleep: asleep.name, tally: tally.name }[mode] ?? ''));
  }
}

function tuneFor({ mode: now, under, episode, level }) {
  const mode = under?.mode ?? now;
  if (mode === 'play' || mode === 'plan') return level.tune ?? episodes[episode].tune;
  return mode in TUNES ? TUNES[mode] : 'march';
}

/** Writing the same text again would make some screen readers say it again. */
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
