// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The three people he has come to see. Each has a rule of its own, which it breaks for nobody.

const MOST_HELPERS = 4;

function helpers(floor) {
  return floor.angels.filter((angel) => !angel.boss && angel.canBeStamped).length;
}

/** She has to be asked for, with the bell. Then she is out of her meeting for a little while. */
class Supervisor {
  size = 1.2;
  #out = 0;
  #calls = 5;

  canBeReached(floor) {
    if (this.#out > 0) return true;
    floor.shrug('inMeeting');
    return false;
  }

  get isShut() {
    return this.#out <= 0;
  }

  bell(floor) {
    this.#out = 14;
    floor.tell('bellRung');
    return true;
  }

  changed() {}

  step(floor, seconds) {
    if (this.#out > 0) {
      this.#out -= seconds;
      if (this.#out <= 0) floor.tell('backInMeeting');
    }
    this.#calls -= seconds;
    if (this.#calls > 0) return;
    this.#calls = 9;
    if (helpers(floor) < MOST_HELPERS) floor.send('intern', 2);
  }
}

/** Every time it is nearly understood, it changes. */
class Reorganization {
  size = 1.25;
  isShut = false;
  shape = 0;
  static shapes = [
    { attack: 'spread', every: 1.7, speed: 2, size: 1.25 },
    { attack: 'ring', every: 2.2, speed: 1.4, size: 1.45 },
    { attack: 'notice', every: 0.75, speed: 3, size: 1 },
    { attack: 'fan', every: 1.5, speed: 2.4, size: 1.35 },
  ];

  constructor(angel) {
    this.angel = angel;
  }

  canBeReached() {
    return true;
  }

  bell() {
    return false;
  }

  changed(floor) {
    const { shapes } = Reorganization;
    const left = this.angel.patience / this.angel.mostPatience;
    const shape = Math.min(shapes.length - 1, Math.floor((1 - left) * shapes.length));
    if (shape === this.shape) return;
    this.shape = shape;
    Object.assign(this.angel, shapes[shape]);
    floor.tell(`reorganized${shape}`);
    floor.happen('change');
    if (helpers(floor) < MOST_HELPERS) floor.send(shape === 2 ? 'intern' : 'auditor', 2);
  }

  step() {}
}

/** He takes nothing but the exact amount: a ten and four ones, at five windows. */
class Archangel {
  size = 1.4;
  paid = 0;
  #sends = 12;

  constructor(angel) {
    this.angel = angel;
  }

  canBeReached(floor) {
    if (this.paid >= 5) return true;
    floor.shrug('exactChange');
    return false;
  }

  get isShut() {
    return this.paid < 5;
  }

  /** Each window takes one payment. */
  bell(floor) {
    this.paid++;
    floor.tell(this.paid < 5 ? `paid${this.paid}` : 'paidInFull');
    return false;
  }

  changed(floor) {
    const { angel } = this;
    if (angel.attack === 'ring' || angel.patience > angel.mostPatience / 2) return;
    Object.assign(angel, { attack: 'ring', every: 1.3 });
    floor.tell('halfPaid');
  }

  step(floor, seconds) {
    this.#sends -= seconds;
    if (this.#sends > 0) return;
    this.#sends = 14;
    if (helpers(floor) < MOST_HELPERS) floor.send('auditor', 2);
  }
}

export const bosses = {
  supervisor: Supervisor,
  reorganization: Reorganization,
  archangel: Archangel,
};
