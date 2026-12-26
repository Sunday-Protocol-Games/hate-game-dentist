// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

/** A sound for each event in the game. Every one is given the chip and the time to start. */
export const effects = {
  stamp(chip, time) {
    chip.noise(time, 0.05, 0.4, { pitch: 900 });
  },
  stamped(chip, time) {
    chip.beep(120, time, 0.12, 1, { to: 45, wave: 'triangle' });
    chip.noise(time, 0.09, 1.2, { pitch: 500 });
  },
  stapler(chip, time) {
    chip.noise(time, 0.035, 1.4, { pitch: 3200 });
    chip.beep(300, time, 0.05, 0.5, { to: 110 });
    chip.noise(time + 0.045, 0.03, 0.8, { pitch: 1800 });
  },
  punch(chip, time) {
    chip.beep(95, time, 0.2, 1.2, { to: 38, wave: 'triangle' });
    chip.noise(time, 0.13, 1.6, { pitch: 700 });
    chip.noise(time + 0.3, 0.06, 0.8, { pitch: 2200 });
  },
  blower(chip, time) {
    chip.noise(time, 0.12, 0.8, { pitch: 900, wide: 1.6 });
    chip.beep(105, time, 0.11, 0.35, { wave: 'sawtooth', soft: 700 });
  },
  form(chip, time) {
    chip.noise(time, 0.5, 1, { pitch: 1400 });
    for (let page = 0; page < 6; page++) chip.beep(660 - page * 70, time + page * 0.07, 0.09, 0.6);
  },

  noticed(chip, time) {
    chip.beep(523, time, 0.07, 0.35, { wave: 'triangle' });
    chip.beep(784, time + 0.08, 0.12, 0.35, { wave: 'triangle' });
  },
  throw(chip, time) {
    chip.noise(time, 0.14, 0.5, { pitch: 1900 });
  },
  coins(chip, time) {
    for (let coin = 0; coin < 5; coin++)
      chip.beep(1800 + coin * 130, time + coin * 0.035, 0.07, 0.3, { soft: 6000 });
  },
  question(chip, time) {
    chip.beep(420, time, 0.16, 0.6, { to: 880, wave: 'sawtooth' });
  },
  hit(chip, time) {
    chip.beep(190, time, 0.18, 0.9, { to: 95, wave: 'sawtooth', soft: 1200 });
    chip.noise(time, 0.08, 0.6, { pitch: 600 });
  },
  denied(chip, time) {
    // A harp, going up. It's an appeal.
    for (const [index, note] of [523, 659, 784, 1047, 1319].entries()) {
      chip.beep(note, time + 0.12 + index * 0.07, 0.3, 0.35, { wave: 'triangle' });
    }
  },
  change(chip, time) {
    for (let part = 0; part < 6; part++)
      chip.beep(part % 2 ? 220 : 311, time + part * 0.08, 0.08, 0.6, { wave: 'sawtooth' });
  },

  door(chip, time) {
    chip.noise(time, 0.3, 0.45, { pitch: 500, wide: 1.4 });
    chip.beep(80, time, 0.28, 0.4, { to: 120, wave: 'triangle' });
  },
  secret(chip, time) {
    chip.noise(time, 0.7, 0.6, { pitch: 260 });
    for (const [index, note] of [440, 554, 659, 880].entries())
      chip.beep(note, time + 0.2 + index * 0.1, 0.2, 0.45);
  },
  bell(chip, time) {
    chip.beep(1568, time, 0.9, 0.7, { wave: 'triangle', soft: 8000 });
    chip.beep(3136, time, 0.5, 0.3, { wave: 'triangle', soft: 9000 });
  },
  lift(chip, time) {
    chip.beep(880, time, 0.35, 0.6, { wave: 'triangle' });
    chip.beep(659, time + 0.25, 0.6, 0.6, { wave: 'triangle' });
  },
  shrug(chip, time) {
    chip.beep(160, time, 0.12, 0.6);
    chip.beep(130, time + 0.14, 0.2, 0.6);
  },
  chair(chip, time) {
    chip.noise(time, 0.8, 0.6, { pitch: 1100 });
    chip.beep(140, time, 0.6, 0.6, { to: 520, wave: 'sawtooth', soft: 1500 });
  },
  talk(chip, time) {
    for (let word = 0; word < 5; word++)
      chip.beep(210 + ((word * 53) % 90), time + word * 0.09, 0.06, 0.4, { soft: 1100 });
  },

  pickup(chip, time) {
    chip.beep(587, time, 0.06, 0.5);
    chip.beep(880, time + 0.06, 0.1, 0.5);
  },
  treasure(chip, time) {
    for (const [index, note] of [784, 988, 1175].entries())
      chip.beep(note, time + index * 0.06, 0.1, 0.45);
  },
  copy(chip, time) {
    for (const [index, note] of [523, 659, 784, 1047].entries())
      chip.beep(note, time + index * 0.08, 0.13, 0.5);
  },
  tool(chip, time) {
    chip.noise(time, 0.06, 1, { pitch: 2600 });
    for (const [index, note] of [330, 440, 659].entries())
      chip.beep(note, time + 0.08 + index * 0.1, 0.2, 0.55, { wave: 'sawtooth' });
  },

  choose(chip, time) {
    chip.beep(392, time, 0.05, 0.4);
  },
  accept(chip, time) {
    chip.beep(392, time, 0.06, 0.5);
    chip.beep(587, time + 0.06, 0.1, 0.5);
  },
  cheat(chip, time) {
    for (let note = 0; note < 10; note++)
      chip.beep(330 * 2 ** ((note % 5) / 5), time + note * 0.045, 0.05, 0.45);
  },
  asleep(chip, time) {
    chip.beep(220, time, 1.4, 0.7, { to: 70, wave: 'triangle' });
  },
};
