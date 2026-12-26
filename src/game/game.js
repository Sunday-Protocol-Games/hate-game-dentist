// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { episodes } from '../../content/levels/index.js';
import { CheatListener } from './cheats.js';
import { Floor } from './floor.js';
import { emptyPockets } from './player.js';
import { TICK } from './rules.js';
import { Startup } from './startup.js';

const SECRET_FLOOR = 6;
const LAST_FLOOR = 5;
const REST = 0.5; // so that whatever ended a floor doesn't also skip what comes after it
const LETTERS_PER_SECOND = 45;

/** What the crew's intro offers to change. Everything that is on is called help, at the end. */
export const TRAINER = ['caffeine', 'staples', 'copies', 'floor'];

/**
 * The whole evening: the machine starting up, the intro, the menus, the floors one after another, and what is said between them.
 * `mode` says which of those it is now, and the picture draws that.
 */
export class Game {
  mode = 'intro';
  time = 0; // in this mode
  choice = 0;
  episode = 0;
  skill = 1;
  number = 0; // of the floor, from 0
  floor = null;
  startup = null;
  help = { caffeine: false, staples: false, copies: false, floor: 0 };
  hadHelp = false;
  oldName = false; // see the cheat FOURTEEN
  finished = new Set();
  events = [];
  #cheats = new CheatListener();
  #pockets = emptyPockets();
  #afterSecret = 0;
  #seed = 0;

  constructor({ seed = 1040 } = {}) {
    this.#seed = seed;
  }

  get level() {
    return episodes[this.episode].floors[this.number];
  }

  get story() {
    return this.mode === 'ending' ? episodes[this.episode].ending : episodes[this.episode].briefing;
  }

  /** How many letters of the story have been typed out so far. */
  get lettersShown() {
    return Math.floor(this.time * LETTERS_PER_SECOND);
  }

  /** Starts with the machine itself. Without this, the evening begins at the intro. */
  turnOn(options) {
    this.startup = new Startup(options);
    this.#go('startup');
  }

  step(keys) {
    this.time += TICK;
    if (this.mode === 'startup') {
      this.startup.time += TICK;
      if (this.startup.isDone) this.skipStartup();
      return;
    }
    if (this.mode === 'play') return this.#play(keys);
    if (this.time < REST) return;
    for (const control of keys.pressed ?? []) this.#press(control);
  }

  takeEvents() {
    return [...this.events.splice(0), ...(this.floor?.takeEvents() ?? [])];
  }

  /** Any letter, whether or not it also does something. */
  type(letter) {
    if (this.mode === 'startup') {
      const runs = this.startup.type(letter);
      if (runs === 'runOld') this.oldName = true;
      if (runs) this.skipStartup();
      return;
    }
    if (this.mode !== 'play' || this.floor.ending) return;
    const answer = this.#cheats.hear(letter, this);
    if (!answer) return;
    this.hadHelp = true;
    this.floor.say(answer, 5);
    this.floor.reaction = { kind: 'ashamed', at: this.floor.time };
    this.events.push('cheat');
  }

  /** The cheat that takes the lift. */
  goTo(episode, number) {
    this.#pockets = this.floor.player.pockets;
    this.episode = episode;
    this.#enter(number);
    return 'THE LIFT DOES NOT ASK QUESTIONS.';
  }

  /** The floor plan stops the clock. Nobody minds. */
  togglePlan() {
    if (this.mode === 'play') this.#go('plan');
    else if (this.mode === 'plan') this.#go('play');
  }

  get choices() {
    return { title: 3, trainer: TRAINER.length + 1, episodes: 3, skills: 3 }[this.mode] ?? 1;
  }

  #go(mode, choice = 0) {
    this.mode = mode;
    this.time = 0;
    this.choice = choice;
  }

  #press(control) {
    const { choices } = this;
    if (choices > 1 && (control === 'up' || control === 'down')) {
      this.choice = (this.choice + (control === 'down' ? 1 : choices - 1)) % choices;
      this.events.push('choose');
      return;
    }
    if (this.mode === 'trainer' && (control === 'left' || control === 'right')) {
      return this.#adjust(control === 'right' ? 1 : -1);
    }
    if (control === 'use' && BACK[this.mode]) {
      this.events.push('choose');
      return this.#go(BACK[this.mode]);
    }
    if (control !== 'fire' && control !== 'use') return;
    this.events.push('accept');
    this[ON_FIRE[this.mode]]();
  }

  skipStartup() {
    this.#go('intro');
  }

  skipIntro() {
    this.#go('title');
  }

  pickTitle() {
    this.#go(['episodes', 'trainer', 'help'][this.choice], this.choice === 0 ? this.episode : 0);
  }

  pickTrainer() {
    if (this.choice === TRAINER.length) return this.#go('title', 1);
    this.#adjust(1);
  }

  pickEpisode() {
    this.episode = this.choice;
    this.#go('skills', this.skill);
  }

  pickSkill() {
    this.skill = this.choice;
    this.#pockets = emptyPockets();
    this.hadHelp = false;
    this.#go('briefing');
  }

  readOn() {
    if (this.lettersShown < this.story.join('').length) {
      this.time = 1e3; // all of it, now
      return;
    }
    if (this.mode === 'briefing') return this.#enter(this.help.floor);
    this.finished.add(this.episode);
    this.episode = Math.min(2, this.episode + 1);
    this.#go('episodes', this.episode);
  }

  wakeUp() {
    this.#enter(this.number);
  }

  nextFloor() {
    if (this.floor.ending === 'secret') {
      this.#afterSecret = this.number + 1;
      return this.#enter(SECRET_FLOOR);
    }
    if (this.number === LAST_FLOOR) return this.#go('ending');
    this.#enter(this.number === SECRET_FLOOR ? this.#afterSecret || 1 : this.number + 1);
  }

  closePlan() {
    this.#go('play');
  }

  closeHelp() {
    this.#go('title', 2);
  }

  #adjust(by) {
    const name = TRAINER[this.choice];
    if (!name) return;
    if (name === 'floor') this.help.floor = (this.help.floor + by + 7) % 7;
    else this.help[name] = !this.help[name];
    this.events.push('choose');
  }

  #enter(number) {
    this.number = number;
    this.floor = new Floor(this.level, {
      skill: this.skill,
      pockets: this.#pockets,
      seed: this.#seed + this.episode * 10 + number,
    });
    const { player } = this.floor;
    const { caffeine, staples, copies, floor } = this.help;
    player.unlimited = caffeine;
    player.endless = staples;
    player.allCopies = copies;
    if (staples) player.staples = Math.max(player.staples, 99);
    this.hadHelp ||= caffeine || staples || copies || floor > 0;
    this.#go('play');
    this.events.push('arrive');
  }

  #play(keys) {
    const { floor } = this;
    if (!floor.ending) return floor.step(keys);
    if (floor.ending === 'asleep') return this.#go('asleep');
    // He sleeps between floors, on a chair, and comes back to at least half a cup.
    this.#pockets = floor.player.pockets;
    this.#pockets.caffeine = Math.max(60, Math.min(100, this.#pockets.caffeine));
    this.#go('tally');
  }
}

const ON_FIRE = {
  intro: 'skipIntro',
  title: 'pickTitle',
  trainer: 'pickTrainer',
  help: 'closeHelp',
  episodes: 'pickEpisode',
  skills: 'pickSkill',
  briefing: 'readOn',
  plan: 'closePlan',
  asleep: 'wakeUp',
  tally: 'nextFloor',
  ending: 'readOn',
};
const BACK = { trainer: 'title', help: 'title', episodes: 'title', skills: 'episodes' };
