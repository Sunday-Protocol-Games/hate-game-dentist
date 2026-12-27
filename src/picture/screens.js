// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { episodes } from '../../content/levels/index.js';
import {
  asleep,
  crew,
  howTo,
  howToMore,
  menu,
  nags,
  skills,
  startup as machine,
  tally,
  title,
  trainer,
} from '../../content/words.js';
import { TRAINER } from '../game/game.js';
import { portrait } from './bar.js';
import { LETTER_WIDTH, LINE_HEIGHT, wrap } from './letters.js';
import { HEIGHT, ink, shade, WIDTH } from './pen.js';
import { thing } from './view.js';

const GOLD = '#ffcf5c';
const CREAM = '#fff3d8';
const MUTED = '#d39a8c';
const DARK = '#22070b';
const UNDER_THE_PAINT = '#87303a';

/** Oxblood, a little lighter at the top. */
function backdrop(pen) {
  const color = ink('#6b1720');
  for (let y = 0; y < HEIGHT; y++)
    pen.memory.fill(shade(color, 256 - y * 0.75), y * WIDTH, (y + 1) * WIDTH);
}

const MENU_TOP = 86;
const MENU_LINE = 22;

/** Which line of the menu is this far down the picture, from 0 to 1. */
export function menuLineAt(down) {
  return Math.floor((down * HEIGHT - MENU_TOP + MENU_LINE / 2 - 4) / MENU_LINE);
}

/** A row of a menu, with a mark beside the one that is chosen. */
function row(pen, text, y, chosen, size = 1) {
  const width = (text.length * LETTER_WIDTH - 1) * size;
  if (chosen) pen.box(WIDTH / 2 - width / 2 - 14, y - 4, width + 28, 7 * size + 8, GOLD);
  pen.centered(text, y, chosen ? DARK : CREAM, size);
}

/** Thick letters, with a side to them. */
function sign(pen, text, y, size, color, side) {
  for (let deep = size; deep > 0; deep--)
    pen.centered(text, y + deep, side, size, WIDTH / 2 + deep);
  pen.centered(text, y, color, size);
}

/** What a dentist wears on his forehead. Nobody asked the man. */
function headMirror(pen) {
  const middle = WIDTH / 2;
  pen.box(middle - 16, 188, 32, 2, '#23303a');
  pen.box(middle - 5, 184, 10, 10, '#8b98a3');
  pen.box(middle - 4, 185, 8, 8, '#eef6fa');
  pen.box(middle - 1, 188, 2, 2, '#23303a');
}

const screens = {
  /** It scrolls by, or is all there at once for whoever asks for less motion. The cursor doesn't blink. */
  startup(pen, { startup }, { calm }) {
    const GRAY = '#b9bdb4';
    pen.clear('#050605');
    const line = (row, words, color = GRAY) => pen.text(words, 6, 8 + row * LINE_HEIGHT, color);
    line(0, machine.maker, '#f0f2ea');
    line(1, `${Math.floor((calm ? 1 : startup.counted) * 64) * 64} ${machine.memory}`);
    const shown = calm ? startup.lines.length : startup.linesShown;
    for (const [row, words] of startup.lines.slice(0, shown).entries()) line(row + 2, words);
    if (startup.atPrompt) {
      let row = startup.lines.length + 3;
      for (const { command, answer } of startup.said) {
        line(row++, machine.prompt + command);
        line(row++, answer, GOLD);
      }
      const words = machine.prompt + startup.typed;
      line(row, words, '#f0f2ea');
      pen.box(6 + words.length * LETTER_WIDTH, 8 + row * LINE_HEIGHT, 5, 7, GRAY);
    }
    pen.centered(machine.skip, 229, '#8b9088');
  },

  /** Bars that slide, stars that pass, and a line of words that never ends. */
  intro(pen, { time, oldName }, { calm, started }) {
    const now = calm ? 2 : time;
    pen.clear('#06040f');
    for (let star = 0; star < 90; star++) {
      const layer = 1 + (star % 3);
      const x = (((star * 97.3 - now * 14 * layer) % WIDTH) + WIDTH) % WIDTH;
      pen.box(x, (star * 53.7) % HEIGHT, 1, 1, ['#4a4470', '#8a84b8', '#e8e4ff'][layer - 1]);
    }
    for (const [bar, color] of ['#c8322b', '#e8a03a', '#3f9a8c'].entries()) {
      const middle = 58 + Math.sin(now * 1.1 + bar * 0.9) * 30;
      for (let line = -5; line <= 5; line++) {
        pen.box(0, middle + line, WIDTH, 1, shade(ink(color), 256 - Math.abs(line) * 40));
      }
    }
    sign(pen, crew.name, 32, 7, '#f4f0ff', '#5a4ab8');
    pen.centered(crew.boast, 100, GOLD);
    pen.centered(crew.cracked, 116, '#a9a2dc');
    pen.centered((oldName ? title.was : title.name).join(' '), 136, CREAM, 2);

    const text = crew.scroll;
    const along = now * 62;
    const first = Math.floor(along / 12);
    for (let place = 0; place < 29; place++) {
      const x = place * 12 - (along % 12);
      pen.text(
        text[(first + place) % text.length],
        x,
        172 + Math.sin(x * 0.03 + now * 2) * 7,
        '#8dffc0',
        2,
      );
    }
    for (const [line, words] of crew.plain.entries())
      pen.centered(words, 203 + line * LINE_HEIGHT, CREAM);
    pen.centered(started ? 'PRESS THE RED BUTTON, OR SPACE' : 'PRESS ANYTHING TO START', 228, GOLD);
  },

  title(pen, { choice, oldName }) {
    backdrop(pen);
    pen.picture(thing('archangel:reach'), 2, 118, 0.82, 170);
    pen.picture(thing('auditor:stand'), 236, 124, 1.2, 170);
    if (!oldName) {
      // It was painted over, once, on a Friday.
      pen.centered(title.was[0], 5, UNDER_THE_PAINT, 6);
      pen.centered(title.was[1], 53, UNDER_THE_PAINT, 6);
    }
    const [first, second] = oldName ? title.was : title.name;
    sign(pen, first, 14, 5, GOLD, '#7a3a12');
    sign(pen, second, 56, 5, GOLD, '#7a3a12');
    pen.centered(title.kind, 104, CREAM, 1, oldName ? WIDTH / 2 : 114);
    for (const [index, text] of title.menu.entries())
      row(pen, oldName && index === 0 ? title.wasPlay : text, 126 + index * 19, index === choice);
    pen.picture(portrait('fine'), WIDTH / 2 - 19, 178);
    if (!oldName) {
      headMirror(pen);
      pen.panel(226, 88, 88, 25, [CREAM, '#ffffff', '#8a2a32']);
      for (const [line, words] of title.sticker.entries())
        pen.centered(words, 92 + line * LINE_HEIGHT, '#a5323a', 1, 270);
    }
    const small = oldName ? title.wasSmall : title.small;
    for (const [line, words] of small.entries()) pen.centered(words, 222 + line * 9, MUTED);
  },

  trainer(pen, { choice, help }) {
    pen.clear('#06040f');
    sign(pen, trainer.name, 22, 3, '#f4f0ff', '#5a4ab8');
    const values = TRAINER.map((name) =>
      name === 'floor' ? String(help.floor + 1) : help[name] ? 'ON' : 'OFF',
    );
    for (const [index, text] of trainer.options.entries()) {
      row(
        pen,
        `${text.padEnd(20, '.')}${values[index].padStart(4, '.')}`,
        74 + index * 24,
        index === choice,
      );
    }
    row(pen, trainer.back, 74 + trainer.options.length * 24, choice === trainer.options.length);
    pen.centered('THERE ARE ALSO WORDS TO TYPE.', 208, '#a9a2dc');
    pen.centered('WE HAVE WRITTEN THEM ON THE WALL.', 220, '#a9a2dc');
  },

  /** Over the building, or over whatever else he was looking at. */
  menu(pen, { choice, menuOptions }) {
    sign(pen, menu.name, 34, 4, GOLD, '#7a3a12');
    for (const [index, does] of menuOptions.entries())
      row(pen, menu.options[does][0], MENU_TOP + index * MENU_LINE, index === choice);
    pen.centered(menu.options[menuOptions[choice]][1], 173, GOLD);
    pen.centered(menu.kept, 185, CREAM);
  },

  help(pen) {
    backdrop(pen);
    sign(pen, 'HOW TO DO THIS', 14, 3, GOLD, '#7a3a12');
    for (const [index, [keys, does]] of howTo.entries()) {
      pen.text(keys, 26, 54 + index * 14, GOLD);
      pen.text(does, 168, 54 + index * 14, CREAM);
    }
    for (const [index, line] of howToMore.entries()) pen.centered(line, 152 + index * 12, CREAM);
    row(pen, 'ALL RIGHT', 216, true);
  },

  episodes(pen, { choice, finished }) {
    backdrop(pen);
    pen.centered('WHICH OF THESE IS TODAY?', 14, CREAM);
    for (const [index, { name, tagline }] of episodes.entries()) {
      const y = 34 + index * 64;
      const chosen = index === choice;
      pen.panel(
        14,
        y,
        292,
        56,
        chosen ? [GOLD, '#fff0b8', '#7a4a12'] : ['#4a0f16', '#8a2a32', '#26060a'],
      );
      const color = chosen ? DARK : CREAM;
      pen.text(`EPISODE ${index + 1}`, 70, y + 9, color);
      if (finished.has(index)) pen.text('DONE', 270, y + 9, color);
      pen.text(name, 70, y + 21, color, 2);
      pen.text(tagline, 70, y + 42, color);
      pen.picture(thing(['clerk', 'demon', 'cashier'][index]), 16, y + 2, 0.82);
    }
  },

  skills(pen, { choice }) {
    backdrop(pen);
    pen.centered(skills.question, 22, CREAM);
    // A small, a medium and a large.
    for (const [index, size] of [0.9, 1.3, 1.8].entries()) {
      const x = 62 + index * 98;
      const lit = index === choice;
      if (lit) pen.box(x - 44, 42, 88, 90, '#4a0f16');
      pen.picture(thing('coffee'), x - 32 * size, 130 - 62 * size, size, lit ? 256 : 120);
    }
    for (const [index, name] of skills.names.entries())
      row(pen, name, 146 + index * 19, index === choice);
    pen.centered(skills.notes[choice], 216, GOLD);
  },

  briefing: story,
  ending: story,

  asleep(pen, { time }) {
    pen.dim(0, 0, WIDTH, HEIGHT, 60);
    pen.picture(portrait('asleep'), WIDTH / 2 - 57, 14, 3);
    pen.box(WIDTH / 2 - 66, 112, 132, 42, '#8a4a2a');
    for (let stripe = 0; stripe < 11; stripe++)
      pen.box(WIDTH / 2 - 66 + stripe * 12, 112, 5, 42, '#c98a4a');
    pen.text('Z', 214, 56 - ((time * 4) % 12), CREAM, 2);
    pen.text('Z', 230, 36 - ((time * 4) % 12), CREAM, 3);
    sign(pen, asleep.name, 164, 2, GOLD, '#7a3a12');
    for (const [line, words] of asleep.lines.entries()) pen.centered(words, 184 + line * 11, CREAM);
    row(pen, asleep.again, 224, true);
  },

  tally(pen, game) {
    const { floor, level, hadHelp, episode, number } = game;
    backdrop(pen);
    pen.centered(level.name.toUpperCase(), 14, CREAM);
    sign(pen, tally.name, 28, 3, GOLD, '#7a3a12');
    const { counts, totals } = floor;
    const part = (some, all) => (all ? `${Math.min(100, Math.floor((some / all) * 100))}%` : '-');
    const values = [
      clock(floor.time),
      clock(level.par),
      part(counts.denied, totals.angels),
      part(counts.secrets, totals.secrets),
      part(counts.treasure, totals.treasure),
    ];
    for (const [index, name] of tally.rows.entries()) {
      const y = 66 + index * 16;
      pen.text(name.padEnd(34, '.'), 36, y, CREAM);
      pen.box(238, y - 1, 60, 9, '#4a0f16');
      pen.text(values[index].padStart(7), 242, y, GOLD);
    }
    pen.centered(`${tally.score}: ${floor.player.score}`, 154, CREAM, 2);
    const full =
      counts.denied >= totals.angels &&
      counts.secrets >= totals.secrets &&
      counts.treasure >= totals.treasure;
    if (hadHelp) pen.centered(tally.helped, 180, MUTED);
    else if (full) pen.centered(tally.perfect, 180, GOLD);
    else if (floor.time < level.par) pen.centered(tally.underPar, 180, GOLD);
    pen.panel(18, 192, 284, 27, ['#d9d4c4', '#ffffff', '#6f6a58']);
    const nag = nags[(episode * 2 + number) % nags.length];
    for (const [line, words] of nag.entries())
      pen.centered(words, 197 + line * LINE_HEIGHT, '#23303a');
    pen.centered(tally.next, 226, CREAM);
  },
};

function clock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

/** Green letters, one after another. */
function story(pen, game) {
  pen.clear('#0a0f0a');
  const { name } = episodes[game.episode];
  pen.text(`EPISODE ${game.episode + 1}: ${name}`, 16, 14, '#4a9a5a');
  pen.box(16, 25, WIDTH - 32, 1, '#2a5a34');
  let left = game.lettersShown;
  let y = 34;
  for (const line of wrap(game.story.join(''), 48)) {
    if (left <= 0) break;
    pen.text(line.slice(0, left), 16, y, '#8dffa8');
    left -= line.length;
    y += line ? LINE_HEIGHT : 6;
  }
  if (left > 0)
    pen.centered(
      (game.under?.mode ?? game.mode) === 'ending'
        ? 'PRESS THE RED BUTTON'
        : 'PRESS THE RED BUTTON, AND GO IN',
      226,
      GOLD,
    );
}

export function drawScreen(pen, mode, game, options) {
  screens[mode](pen, game, options);
}
