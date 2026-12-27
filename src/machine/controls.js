// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Every way to say the same few things: keys, a mouse, a stick on the screen, and two buttons.

const HELD = {
  arrowup: 'ahead',
  w: 'ahead',
  arrowdown: 'back',
  s: 'back',
  arrowleft: 'left',
  arrowright: 'right',
  a: 'a',
  d: 'd',
  ',': 'sideLeft',
  '.': 'sideRight',
  ' ': 'fire',
};
const PRESSED = { e: 'use', enter: 'use', q: 'next', m: 'plan' };
const TYPED = { enter: '\n', backspace: '\b' };
const TOOL_KEYS = ['stamp', 'stapler', 'punch', 'blower', 'form'];
/** What the held controls mean in a menu. */
const MENU = {
  ahead: 'up',
  back: 'down',
  left: 'left',
  right: 'right',
  a: 'left',
  d: 'right',
  fire: 'fire',
  use: 'use',
};

const DEAD_ZONE = 0.09; // how far a thumb may be from the middle of the stick, and mean nothing
const FULL_LEAN = 0.32;
const MENU_LEAN = 0.2;
const MOUSE_TURN = 0.0024; // radians for each pixel
const THUMB_AIM = 0.05; // how much a thumb is forgiven

/**
 * `onPress` is told about each press, and may return false to keep it from the game. `onLetter` is told
 * about each letter, for the codes, and while `isTyping` about enter and backspace too. `onPoint` is told how far down
 * the glass a free mouse is, from 0 to 1, and `onMouseLost` when the browser has taken the mouse back, which is what
 * Escape does. While `isHeld`, nothing is heard. All listeners end when `signal` is aborted.
 */
export class Controls {
  #held = {};
  #tapped = {};
  #pressed = [];
  #tool = null;
  #lean = { x: 0, y: 0 };
  #look = 0;
  #leaning = null;
  #thumb = false;
  #freeing = false;

  constructor(
    { screen, stick, knob, fire, second },
    { onPress, onLetter, onSecond, onPoint, onMouseLost, canTurn, isTyping, isHeld, signal },
  ) {
    Object.assign(this, { screen, stick, knob, onPress, onLetter, onSecond, canTurn });
    Object.assign(this, { onPoint, onMouseLost, isTyping, isHeld, signal });
    this.#listenToKeys();
    this.#listenToMouse();
    this.#listenToStick();
    this.#listenToButton(fire, () => 'fire');
    this.#listenToButton(second, () => this.onSecond());
  }

  get mouseTurns() {
    return document.pointerLockElement === this.screen;
  }

  /** What is down now, and whatever went down and up again since the last time this was called. */
  read() {
    const down = (name) => (this.#held[name] || this.#tapped[name] ? 1 : 0);
    const turning = this.mouseTurns;
    const sideways = down('d') - down('a');
    const keys = {
      ahead: clamp(down('ahead') - down('back') - this.#lean.y),
      turn: clamp(down('right') - down('left') + this.#lean.x + (turning ? 0 : sideways)),
      side: clamp(down('sideRight') - down('sideLeft') + (turning ? sideways : 0)),
      look: this.#look,
      fire: Boolean(down('fire')),
      use: Boolean(this.#tapped.use),
      next: Boolean(this.#tapped.next),
      tool: this.#tool,
      forgiving: this.#thumb ? THUMB_AIM : 0,
      pressed: this.#pressed,
    };
    this.#tapped = {};
    this.#pressed = [];
    this.#tool = null;
    this.#look = 0;
    return keys;
  }

  release() {
    this.#held = {};
    this.#tapped = {};
    this.#pressed = [];
    this.#lean = { x: 0, y: 0 };
    this.#look = 0;
  }

  freeMouse() {
    if (!this.mouseTurns || this.#freeing) return;
    this.#freeing = true; // so that it isn't taken for somebody who pressed Escape
    document.exitPointerLock();
  }

  /** Some browsers refuse, and then the keys still work, and so does another click. */
  takeMouse() {
    void Promise.resolve(this.screen.requestPointerLock?.()).catch(() => {});
  }

  #press(control) {
    if (this.onPress(control) === false) return;
    if (control in MENU) this.#pressed.push(MENU[control]);
    this.#held[control] = true;
    this.#tapped[control] = true;
  }

  #on(target, types, listener) {
    for (const type of types) {
      const isLettingGo = ['keyup', 'pointerup', 'pointercancel', 'blur'].includes(type);
      const hear = (event) => {
        if (isLettingGo || !this.isHeld()) listener(event);
      };
      target.addEventListener(type, hear, { signal: this.signal });
    }
  }

  #listenToKeys() {
    this.#on(window, ['keydown'], (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      // On a button or a link, the space bar and the enter key already have a job.
      if ((key === ' ' || key === 'enter') && event.target.closest?.('button, a')) return;
      if (this.isTyping()) {
        const letter = TYPED[key] ?? (/^[a-z0-9]$/.test(key) ? key : null);
        if (letter) {
          event.preventDefault();
          if (!event.repeat) this.onLetter(letter);
          return;
        }
      }
      if (/^[a-z0-9]$/.test(key) && !event.repeat) this.onLetter(key);
      // In a menu, the enter key chooses.
      const isChoosing = key === 'enter' && !this.canTurn();
      const control = isChoosing ? 'fire' : (HELD[key] ?? PRESSED[key]);
      const tool = TOOL_KEYS[Number(key) - 1];
      if (tool) this.#tool = tool;
      if (!control) return;
      event.preventDefault();
      if (event.repeat) return;
      this.#thumb = false;
      this.#press(control);
      if (isChoosing) this.#held.fire = false;
    });
    this.#on(window, ['keyup'], (event) => {
      this.#held[HELD[event.key.toLowerCase()]] = false;
    });
    // A key let go in another window is never reported here.
    this.#on(window, ['blur'], () => this.release());
  }

  /** A click on the glass lets the mouse turn him, until Escape. A tap of a finger shows the floor plan. */
  #listenToMouse() {
    const { screen } = this;
    this.#on(screen, ['pointerdown'], (event) => {
      if (event.pointerType === 'mouse' && this.canTurn() && !this.mouseTurns) {
        this.takeMouse();
        return;
      }
      this.#point(event);
      if (event.pointerType === 'touch' && this.canTurn()) this.#press('plan');
      else if (event.button === 0) this.#press('fire');
      else if (event.button === 2) this.#press('use');
    });
    this.#on(window, ['pointerup', 'pointercancel'], (event) => {
      if (event.target === screen) this.#held.fire = false;
    });
    this.#on(window, ['mousemove'], (event) => {
      if (this.mouseTurns) this.#look += event.movementX * MOUSE_TURN;
      else if (event.target === screen) this.#point(event);
    });
    // Heard while it's held too, because the mouse can be lost to another window at any time.
    const onChange = () => {
      const wasAsked = this.#freeing;
      this.#freeing = false;
      if (!this.mouseTurns) {
        if (!wasAsked) this.onMouseLost();
      } else if (this.isHeld() || !this.canTurn()) this.freeMouse(); // it was granted too late
    };
    document.addEventListener('pointerlockchange', onChange, { signal: this.signal });
    this.#on(screen, ['contextmenu'], (event) => event.preventDefault());
  }

  #point({ clientY }) {
    const box = this.screen.getBoundingClientRect();
    this.onPoint((clientY - box.y) / box.height);
  }

  #listenToStick() {
    const { stick } = this;
    let thumb = null;
    this.#on(stick, ['pointerdown'], (event) => {
      event.preventDefault();
      thumb = event.pointerId;
      this.#thumb = true;
      stick.setPointerCapture(thumb);
      this.#leanTo(event);
    });
    this.#on(stick, ['pointermove'], (event) => {
      if (event.pointerId === thumb) this.#leanTo(event);
    });
    this.#on(stick, ['pointerup', 'pointercancel'], (event) => {
      if (event.pointerId !== thumb) return;
      thumb = null;
      this.#leaning = null;
      this.#lean = { x: 0, y: 0 };
      this.knob.style.translate = '';
    });
    this.#on(stick, ['contextmenu'], (event) => event.preventDefault());
  }

  /** The farther it leans, the faster he goes. In a menu, each lean is one step. */
  #leanTo(event) {
    const box = this.stick.getBoundingClientRect();
    const x = (event.clientX - box.x) / box.width - 0.5;
    const y = (event.clientY - box.y) / box.height - 0.5;
    const amount = (far) => {
      const past = Math.max(0, Math.abs(far) - DEAD_ZONE) / (FULL_LEAN - DEAD_ZONE);
      return Math.sign(far) * Math.min(1, past);
    };
    this.#lean = { x: amount(x), y: amount(y) };

    let way = null;
    if (Math.max(Math.abs(x), Math.abs(y)) > MENU_LEAN) {
      if (Math.abs(x) > Math.abs(y)) way = x < 0 ? 'left' : 'right';
      else way = y < 0 ? 'ahead' : 'back';
    }
    if (way && way !== this.#leaning && this.onPress(way) !== false) this.#pressed.push(MENU[way]);
    this.#leaning = way;

    const across = Math.max(-0.3, Math.min(0.3, x)) * box.width;
    const down = Math.max(-0.3, Math.min(0.3, y)) * box.height;
    this.knob.style.translate = `${across}px ${down}px`;
  }

  #listenToButton(button, controlNow) {
    let control = null;
    this.#on(button, ['pointerdown'], (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      this.#thumb = true;
      control = controlNow();
      this.#press(control);
    });
    this.#on(button, ['pointerup', 'pointercancel'], () => {
      this.#held[control] = false;
    });
    this.#on(button, ['click'], (event) => {
      // A pointer has been dealt with above. A click without one comes from a keyboard or a switch.
      if (event.detail !== 0) return;
      const pressed = controlNow();
      this.#press(pressed);
      this.#held[pressed] = false;
    });
    this.#on(button, ['contextmenu'], (event) => event.preventDefault());
  }
}

function clamp(value) {
  return Math.max(-1, Math.min(1, value));
}
