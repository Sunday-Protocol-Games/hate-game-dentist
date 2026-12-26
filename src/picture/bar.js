// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { face } from '../../content/art/face.js';
import { CAFFEINE, TOOL_NAMES } from '../game/rules.js';
import { VIEW_HEIGHT } from './raycaster.js';
import { createAlbum, toSquares } from './squares.js';

const STEEL = ['#4a4f3c', '#8f9676', '#22251a'];
const LABEL = '#d9dcc2';
const VALUE = '#ffe9a0';
const COPIES = { pink: '#f585b0', yellow: '#f5d84a', blue: '#5c9fe8' };
const REACTS_FOR = 0.7;
const GLANCES_EVERY = 2.6;

const faces = createAlbum((name) => {
  const [mood, turned] = name.split(':');
  return toSquares(48, 56, (art) => face(art, mood, Number(turned)), { scale: 0.8 });
});

/** The caffeine is all that he runs on, and it shows. */
const MOODS = [
  [0, 'asleep'],
  [10, 'barely'],
  [30, 'bad'],
  [55, 'tired'],
  [80, 'fine'],
  [CAFFEINE.most, 'ready'],
  [Infinity, 'wired'],
];

export function moodFor(caffeine) {
  return MOODS.find(([most]) => caffeine <= most)[1];
}

export function portrait(mood, turned = 0) {
  return faces(`${mood}:${turned}`);
}

function faceOn(floor) {
  const { player, reaction, time } = floor;
  if (player.isAsleep) return portrait('asleep');
  if (reaction && time - reaction.at < REACTS_FOR)
    return portrait(reaction.kind, reaction.side ?? 0);
  const glance = [0, -1, 0, 1][Math.floor(time / GLANCES_EVERY) % 4];
  return portrait(moodFor(player.caffeine), glance);
}

/** The bar along the bottom, in the green of a filing cabinet. */
export function drawBar(pen, game) {
  const { floor, episode, number } = game;
  const { player } = floor;
  const top = VIEW_HEIGHT;
  const cell = (x, width, label, value, color = VALUE, size = 2) => {
    pen.panel(x, top, width, 48, STEEL);
    pen.centered(label, top + 5, LABEL, 1, x + width / 2);
    pen.centered(value, top + 18, color, size, x + width / 2);
  };

  cell(0, 42, 'FLOOR', `${episode + 1}-${number + 1}`);
  cell(42, 42, game.oldName || game.level.oldName ? 'OWED' : 'COPAY', '$14');
  const caffeine = Math.ceil(player.caffeine);
  const warm = caffeine > 100 ? '#8dff4a' : caffeine > 30 ? '#ffb03b' : '#ff7a5a';
  cell(84, 62, 'CAFFEINE', player.unlimited ? 'MORE' : `${caffeine}%`, warm);
  pen.box(90, top + 38, 50, 5, '#22251a');
  pen.box(91, top + 39, Math.min(48, (48 * caffeine) / CAFFEINE.most), 3, warm);

  pen.panel(146, top, 44, 48, STEEL);
  pen.picture(faceOn(floor), 149, top + 2);

  cell(190, 50, 'STAPLES', player.endless ? 'LOTS' : String(Math.floor(player.staples)));
  pen.centered(`27-B:${player.forms}`, top + 37, LABEL, 1, 215);

  pen.panel(240, top, 18, 48, STEEL);
  for (const [row, [copy, color]] of Object.entries(COPIES).entries()) {
    const has = player.copies.has(copy) || player.allCopies;
    pen.box(243, top + 5 + row * 13, 12, 11, '#22251a');
    if (has) {
      pen.box(244, top + 6 + row * 13, 10, 9, color);
      pen.text(copy[0].toUpperCase(), 247, top + 7 + row * 13, '#23303a');
    }
  }

  pen.panel(258, top, 62, 48, STEEL);
  pen.centered('TOOLS', top + 5, LABEL, 1, 289);
  for (const [slot, tool] of TOOL_NAMES.entries()) {
    const x = 262 + slot * 11;
    const now = tool === player.tool;
    pen.box(x, top + 16, 10, 11, now ? '#ffcf5c' : '#33372a');
    if (player.has(tool)) pen.text(String(slot + 1), x + 3, top + 18, now ? '#23180a' : VALUE);
  }
  pen.centered(String(player.score), top + 34, VALUE, 1, 289);
}
