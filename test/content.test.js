// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { episodes } from '../content/levels/index.js';
import tunes from '../content/tunes.js';
import * as words from '../content/words.js';
import { cheats } from '../src/game/cheats.js';
import { ANGELS, PICKUPS } from '../src/game/rules.js';
import { hasLetter, wrap } from '../src/picture/letters.js';
import { frequencyOf } from '../src/sound/chip.js';

function textsIn(value) {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value ? Object.values(value).flatMap(textsIn) : [];
}

test('the font has every letter that anybody says', () => {
  const { buttons: _, ...said } = words;
  const stories = episodes.flatMap(({ name, tagline, briefing, ending, floors }) => [
    name,
    tagline,
    ...briefing,
    ...ending,
    ...floors.flatMap((floor) => [
      floor.name.toUpperCase(),
      ...floor.says,
      ...floor.posters.map((text) => text.replaceAll('|', '')),
    ]),
  ]);
  for (const text of [...textsIn(said), ...stories]) {
    for (const letter of text.replaceAll('\n', ''))
      assert.ok(hasLetter(letter), `"${letter}" in "${text}"`);
  }
});

test('whatever is said while playing fits on two lines', () => {
  const said = [
    words.notices,
    words.heckles,
    episodes.map(({ floors }) => floors.map(({ says }) => says)),
  ];
  for (const text of textsIn(said)) assert.ok(wrap(text, 50).length <= 2, text);
});

test('what the machine says while it starts up fits on one line each', () => {
  const { lines, hints, answers, unknown, maker, memory } = words.startup;
  const said = [...lines, ...hints, ...Object.values(answers), unknown, maker, `4096 ${memory}`];
  for (const text of said) assert.ok(text.length <= 52, text);
});

test('every story fits on the screen', () => {
  for (const { briefing, ending } of episodes) {
    for (const story of [briefing, ending]) {
      const lines = wrap(story.join(''), 48);
      const height = lines.reduce((sum, line) => sum + (line ? 10 : 6), 34);
      assert.ok(height <= 222, `${height}: ${story[0]}`);
    }
  }
});

test('everybody and everything has something to say', () => {
  for (const kind of Object.keys(ANGELS)) assert.ok(words.heckles[kind]?.length, kind);
  for (const kind of Object.keys(PICKUPS)) assert.ok(words.notices[kind], kind);
});

test('every tune can be played', () => {
  for (const [name, { step, lead, second = [], bass }] of Object.entries(tunes)) {
    assert.ok(step > 0, name);
    for (const note of [...lead, ...second, ...bass]) {
      if (note !== '.') assert.ok(frequencyOf(note) > 30, `${note} in ${name}`);
    }
  }
});

test('every floor has a tune that exists', () => {
  for (const episode of episodes) {
    for (const { tune } of [episode, ...episode.floors]) if (tune) assert.ok(tunes[tune], tune);
  }
});

test('docs/cheat-codes.md has every code', () => {
  const page = readFileSync(new URL('../docs/cheat-codes.md', import.meta.url), 'utf8');
  for (const code of Object.keys(cheats)) assert.ok(page.includes(code), code);
});
