// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { createGlass } from './glass/index.js';
import { Machine } from './machine/index.js';

const find = (selector) => document.querySelector(selector);

const machine = new Machine({
  createGlass,
  screen: find('#screen'),
  stick: find('#stick'),
  knob: find('#knob'),
  fire: find('#fire'),
  second: find('#second'),
  status: find('#status'),
});
void machine.power(true);

function connectSwitch(button, change) {
  button.addEventListener('click', () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(on));
    change(on);
  });
}

/** Escape is also how a browser leaves the full screen, and takes the mouse back. The machine allows for that. */
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !event.repeat && machine.menu()) event.preventDefault();
});
find('#menu').addEventListener('click', ({ currentTarget }) => {
  machine.menu();
  currentTarget.blur(); // so that the space bar is the game's again
});

connectSwitch(find('#sound'), (on) => machine.setSound(on));
connectSwitch(find('#glass'), (on) => machine.setGlass(on));

/** Some phones have no full screen for a page, and then there is no button for it. */
function connectFullScreen(button, cabinet) {
  button.hidden = !document.fullscreenEnabled;
  button.addEventListener('click', () => {
    const change = document.fullscreenElement
      ? document.exitFullscreen()
      : cabinet.requestFullscreen({ navigationUI: 'hide' });
    change.catch(() => {});
    button.blur(); // so that the space bar is the game's again
  });
  document.addEventListener('fullscreenchange', () => {
    button.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
  });
}

connectFullScreen(find('#full'), find('main'));
