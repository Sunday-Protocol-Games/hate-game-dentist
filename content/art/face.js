// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The man himself, 48 by 56 squares. It is the author, and he asked for it.

const SKIN = ['#f2a873', '#eaa679', '#dda588', '#cfa594'];
const SHADE = ['#c97a4b', '#c07a55', '#b07c68', '#9c7f78'];
const DARK = '#2a120c';
const LIPS = '#3a120e';

/**
 * `lid` is how far the lids are down, from 0 to 1. `look` is -1, 0 or 1. `tilt` is worried below 0 and
 * angry above it. `hair` is how far it stands up. `pale` goes from 0 to 3.
 */
const moods = {
  wired: { eye: 5.6, pupil: 0.9, brow: -3, mouth: 'teeth', hair: 2 },
  ready: { brow: -1, mouth: 'smile', tilt: 0.6 },
  fine: { lid: 0.12 },
  tired: { lid: 0.38, bags: 1, brow: 0.5, pale: 1 },
  bad: { lid: 0.56, bags: 2, brow: 1, mouth: 'frown', tilt: -0.8, pale: 2, hair: -1 },
  barely: { lid: 0.74, bags: 2, brow: 1.6, mouth: 'drool', tilt: -1, pale: 3, hair: -1.5 },
  asleep: { lid: 1, bags: 2, brow: 1.8, mouth: 'drool', tilt: -1, pale: 3, hair: -2 },
  hit: { brow: -2, mouth: 'ow', eye: 5.2, pupil: 1.1, hair: 1 },
  pleased: { brow: -2.4, mouth: 'grin', eye: 5, pupil: 2 },
  ashamed: { lid: 0.3, look: 1, mouth: 'frown', brow: -1, tilt: -1 },
};

const mouths = {
  flat: (art) => art.box(19, 42, 10, 1.6, LIPS),
  smile: (art) => art.line('M18 41.5q6 4.6 12 0', LIPS, 1.8),
  frown: (art) => art.line('M19 44q5 -3.4 10 0', LIPS, 1.8),
  grin(art) {
    art.path('M16 40.6H32L30 46H18Z', '#fff', LIPS, 1);
    art.line('M20 41v5M24 41v5M28 41v5', '#b9a99c', 0.6);
  },
  teeth(art) {
    art.path('M17 41H31V45.4H17Z', '#fff', LIPS, 1);
    art.line('M17 43.2h14M20.5 41v4.4M24 41v4.4M27.5 41v4.4', LIPS, 0.7);
  },
  ow(art) {
    art.oval(24, 44, 4.6, 4.4, '#3a0f0d');
    art.box(21, 40, 6, 1.6, '#fff');
    art.oval(24, 46.6, 2.6, 1.4, '#e0665a');
  },
  drool(art) {
    art.line('M20 42.5h8', LIPS, 1.8);
    art.line('M27 43v7', '#a9d8ee', 1.6);
  },
};

function eye(art, x, { lid = 0, look = 0, bags = 0, eye: size = 4.6, pupil = 1.5 }, shade) {
  art.oval(x, 25, size, size, '#fff', DARK, 1);
  art.oval(x + look * 2.1, 25 + (lid > 0.5 ? 1.6 : 0), pupil, pupil, '#1a0a08');
  if (lid > 0) {
    art.canvas.save();
    art.canvas.beginPath();
    art.canvas.arc(x, 25, size, 0, Math.PI * 2);
    art.canvas.clip();
    art.box(x - 6, 25 - size, 12, 2 * size * lid, shade);
    art.box(x - 6, 24 - size + 2 * size * lid, 12, 1.2, DARK);
    art.canvas.restore();
  }
  if (bags)
    art.line(
      `M${x - 4} 30.5q4 ${1.5 + bags * 1.6} 8 0`,
      bags > 1 ? '#7a4a5c' : shade,
      0.8 + bags * 0.5,
    );
}

/** `turned` moves his eyes, and with a hit his whole head, to the left (-1) or the right (1). */
export function face(art, mood, turned = 0) {
  const look = { look: turned, ...moods[mood] };
  if (turned && mood !== 'ashamed') look.look = turned;
  const { brow = 0, tilt = 0, mouth = 'flat', hair: h = 0, pale = 0 } = look;
  const skin = SKIN[pale];
  const shade = SHADE[pale];

  art.within({ x: mood === 'hit' ? -turned * 1.6 : 0 }, () => {
    art.path(
      `M7 27L${3 - h} ${24 - h}L6 21L${2 - h} ${16 - h}L7 15L${5 - h} ${9 - h}L12 9L${13 - h} ${3 - h * 1.4}L19 5L24 ${1 - h}` +
        `L29 5L${36 + h} ${2 - h * 1.4}L36 8L${43 + h} ${9 - h}L41 15L${46 + h} ${17 - h}L42 21L${45 + h} ${25 - h}L41 28Z`,
      '#4a2414',
    );
    art.line('M14 9L20 6L26 8M31 7L36 11M10 15L13 12', '#8a4a2a', 1.6);
    art.line('M22 10L25 6L29 9', '#e9dcc8', 1.5);
    art.box(6.5, 25, 4, 8, shade);
    art.box(37.5, 25, 4, 8, shade);
    art.path('M10 14Q24 7 38 14V38Q36 52 24 54Q12 52 10 38Z', skin);
    art.path('M10 20L12.5 18V28L10 30ZM38 20L35.5 18V28L38 30Z', '#e9dcc8');

    art.path(
      'M10 33L13 37L14 40L17 39.4L31 39.4L34 40L35 37L38 33V40Q36 53 24 55Q12 53 10 40Z',
      '#6b3a22',
    );
    art.path(
      'M13 43L16 47L19 46.5L22 49L26 49L29 46.5L32 47L35 43L34 48Q30 54 24 55Q18 54 14 48Z',
      '#efe6d4',
    );
    art.path('M16.5 39h15v5.6q-7.5 3.4 -15 0z', skin);

    art.line('M17 13.4h14M18.5 11.4h11', shade, 0.9);
    for (const [x, side] of [
      [17, -1],
      [31, 1],
    ]) {
      const lean = side * tilt * 1.6;
      art.line(
        `M${x - 5.5} ${18 + brow + lean}L${x} ${16 + brow}L${x + 5.5} ${18 + brow - lean}`,
        '#3a1a10',
        2.6,
      );
      eye(art, x, look, shade);
    }
    art.line('M24 26V32', shade, 1.4);
    art.oval(24, 33.4, 4, 2.3, shade);
    art.box(21.6, 33.6, 1.4, 1, '#5a2a1c');
    art.box(25, 33.6, 1.4, 1, '#5a2a1c');
    mouths[mouth](art);
    art.path(
      'M14.5 40L17 36.6L21 35.6L24 36.4L27 35.6L31 36.6L33.5 40L30 40.4L24 39.4L18 40.4Z',
      '#9a4f28',
    );
  });
}
