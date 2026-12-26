// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The man himself, 48 by 56 squares. It is the author, and he asked for it.
//
// A face this small is made of light, not of lines. It's lit from above, a little to the left: the
// forehead, the cheekbones and the nose catch it, and the sockets and the cheeks don't. The outline
// says very little about who he is. The hair, the gray at the sides and the white chin say the rest.

// From the lightest to the darkest, for each stage of needing a coffee.
const SKINS = [
  ['#ffc794', '#e09a66', '#b06a40', '#74402a'],
  ['#f4c097', '#d2946a', '#a26748', '#6b402f'],
  ['#e2bb9d', '#bd9078', '#8e6857', '#5d4139'],
  ['#cdb9a6', '#a59083', '#786860', '#4d413f'],
];
const HAIR = ['#b57a45', '#7a4826', '#4a2816', '#27130b'];
const GRAY = ['#d9d2c6', '#a39a8e'];
const INK = '#1c0d08';
const WHITE = '#f1ece2';
const IRIS = '#3f8fd0';
const EYES = [17.5, 31.25]; // both fall on a whole square, so that they match
const LIPS = '#a4523f';

/**
 * `lid` is how far the lids are down, from 0 to 1. `look` is -1, 0 or 1. `tilt` is worried below 0 and
 * angry above it. `hair` is how far it stands up. `pale` goes from 0 to 3.
 */
const moods = {
  wired: { eye: 5, pupil: 0.7, brow: -2.6, mouth: 'teeth', hair: 2 },
  ready: { brow: -0.6, mouth: 'smile', tilt: 0.8 },
  fine: { lid: 0.12 },
  tired: { lid: 0.36, bags: 1, brow: 0.6, pale: 1 },
  bad: { lid: 0.52, bags: 2, brow: 1, mouth: 'frown', tilt: -0.9, pale: 2, hair: -0.6 },
  barely: { lid: 0.7, bags: 2, brow: 1.4, mouth: 'drool', tilt: -1.1, pale: 3, hair: -1 },
  asleep: { lid: 1, bags: 2, brow: 1.6, mouth: 'drool', tilt: -1.1, pale: 3, hair: -1.4 },
  hit: { brow: -1.8, mouth: 'ow', eye: 4.8, pupil: 0.9, hair: 1 },
  pleased: { brow: -1.6, mouth: 'grin', eye: 4.7, tilt: 0.9 },
  ashamed: { lid: 0.3, look: 1, mouth: 'frown', brow: -0.6, tilt: -1.1 },
};

const mouths = {
  flat: (art) => art.box(19.5, 43.2, 9, 1.5, INK),
  smile(art) {
    art.line('M18.6 42.6q5.4 3.2 11 -0.6', INK, 1.6);
    art.line('M21 45.2h6', LIPS, 1.2);
  },
  frown: (art) => art.line('M19 45q5 -3 10 0', INK, 1.6),
  grin(art) {
    art.path('M16.4 41.4H31.6L29.4 46.6H18.6Z', WHITE, INK, 1.2);
    art.line('M20.2 42v4M24 42v4.4M27.8 42v4', '#a89a8c', 0.7);
  },
  teeth(art) {
    art.path('M17 41.6H31V46.6H17Z', WHITE, INK, 1.2);
    art.line('M17.6 44.1h12.8M20.6 42v4.4M24 42v4.4M27.4 42v4.4', '#6d5348', 0.7);
  },
  ow(art) {
    art.oval(24, 45, 4.4, 4, '#2d0b0a', INK, 1);
    art.box(21.4, 41.8, 5.2, 1.5, WHITE);
    art.oval(24, 47.4, 2.4, 1.2, '#c4574d');
  },
  drool(art) {
    art.line('M19.6 43.8h8.6', INK, 1.7);
    art.line('M27.6 44.4v6.6', '#a9d8ee', 1.5);
  },
};

function drawHair(art, up) {
  const [light, middle, dark, darkest] = HAIR;
  // The back of it first: swept up from the forehead, in waves, and out over the ears.
  art.path(
    `M9 34L${5 - up} 32L6 28L${1.6 - up} 26L4.6 22L${1 - up} 18.6L4.4 15L${2 - up} ${9.6 - up}L7.6 9L${7.6 - up} ${3.4 - up}` +
      `L14 5L${17 - up} ${0.6 - up}L23 3L${28 + up} ${0.4 - up}L32 3.4L${38 + up} ${1.4 - up}L38.6 6L${45 + up} ${7 - up}` +
      `L42.6 11.6L${47.4 + up} 15.6L43.6 19L${46.6 + up} 24L42.4 26L${44 + up} 31L39 34Z`,
    darkest,
  );
  // Each lock goes up, rolls over, and comes down again somewhere that he didn't choose.
  art.line('M8 29Q3.6 24 7 19Q4 14 8.6 10.6M40 29Q44.6 24 41.4 19Q45 14 40 10', dark, 3);
  art.line('M11 16Q9 9 15 7Q20 5 21 9M19 11Q19 4 27 4.4M27 11Q28 5 34 5.6Q38 6.4 36 10M36 14Q41 11 42 16', middle, 2.6);
  art.line('M11.6 11Q13 7.6 16.6 7.4M21 7.4Q23 5 26.6 5M29.6 8Q31.6 6 34.6 7', light, 1.4);
  art.line('M13.4 13.6Q14 10 17 9.6M24 9.6Q25 7.4 27.6 7', GRAY[1], 0.9);
}

function drawSides(art) {
  const [light, middle] = GRAY;
  art.path('M8 17L12.6 14L12 21L11 29L7.6 27Z', middle);
  art.path('M40 17L35.4 14L36 21L37 29L40.4 27Z', middle);
  art.line('M9 18L8.6 24M11.4 16L10.4 22M39 18L39.4 24', light, 1.2);
}

function drawHead(art, [light, middle, shade, dark]) {
  art.path('M7.4 25L11 24V34L9 33Z', shade);
  art.path('M40.6 25L37 24V34L39 33Z', dark);
  const { canvas } = art;
  const across = canvas.createLinearGradient(10, 0, 38, 0);
  [shade, middle, light, middle, shade, dark].forEach((color, index) =>
    across.addColorStop([0, 0.16, 0.4, 0.62, 0.86, 1][index], color),
  );
  art.path('M11 19Q12 11 19 10.4L30 10.4Q36 11 37 19L37.4 34L35 45Q31 53 27 54H21Q17 53 13 45L10.6 34Z', across);
  art.path('M16 12.6Q23 10.8 30 12.6L29 16.4H17Z', light);
}

/** The beard is brown at the sides, and very nearly white at the chin. */
function drawBeard(art) {
  const [, middle, dark, darkest] = HAIR;
  art.path('M10.4 30L13 37L16 40.4H32L35 37L37.6 30L37 41Q35 51 27 54.8H21Q13 51 11 41Z', dark);
  art.path('M11.6 35L14.6 40L15.4 47L12.6 43Z', middle);
  art.path('M36.6 35L33.6 40L33 48L35.6 43Z', darkest);
  art.path('M14.6 45L18.4 48L24 47.4L29.6 48L33.4 45L31 51L27 54.8H21L17 51Z', GRAY[1]);
  art.path('M17 48.6L20.6 50L24 49.4L27 50L30 49L27 53.6H21L17 48.6Z', WHITE);
  art.line('M20 50.4v2.6M24 50v3.4M27.6 50.4v2.2', GRAY[1], 0.7);
}

function drawEye(art, x, look, [, middle, shade, dark]) {
  const { lid = 0, bags = 0, eye: size = 4.4, pupil = 1 } = look;
  const y = 26.25;
  const tall = size * 0.86;
  art.oval(x, y - 0.4, size + 1.5, tall + 1.6, shade); // the socket
  art.oval(x, y, size, tall, WHITE, INK, 0.9);
  const seen = x + (look.look ?? 0) * 1.9;
  art.oval(seen, y + lid, 2.1, 2.1, IRIS, '#1d4d7c', 0.6);
  art.oval(seen, y + lid, pupil, pupil, '#0c0808');
  if (lid > 0) {
    art.canvas.save();
    art.canvas.beginPath();
    art.canvas.ellipse(x, y, size + 0.4, tall + 0.4, 0, 0, Math.PI * 2);
    art.canvas.clip();
    art.box(x - 7, y - 6, 14, 6 - tall + 2 * tall * lid, middle);
    art.box(x - 7, y - tall + 2 * tall * lid - 0.6, 14, 1.4, INK);
    art.canvas.restore();
  }
  if (bags) {
    art.line(`M${x - 3.6} ${y + 4.6}q3.6 ${1 + bags} 7.2 0`, bags > 1 ? '#6b4458' : dark, 0.7 + bags / 2);
  }
}

function drawBrow(art, x, side, { brow = 0, tilt = 0 }) {
  const lean = side * tilt * 1.5;
  const at = `M${x - 5.4} ${20 + brow + lean}Q${x - side} ${16.8 + brow} ${x + 5.4} ${20 + brow - lean}`;
  art.line(at, HAIR[3], 2.7);
  art.line(at, HAIR[2], 1.2);
}

function drawNose(art, [light, , shade, dark]) {
  art.path('M25 23L28.4 34.6L26 36.6L24.6 30Z', shade);
  art.line('M23.6 23.6V32.6', light, 1.9);
  art.oval(24, 34, 3.9, 2.5, shade);
  art.oval(23.4, 33.2, 2.3, 1.6, light);
  art.box(20.8, 35, 1.9, 1.2, dark);
  art.box(25.4, 35, 1.9, 1.2, dark);
}

function drawMustache(art) {
  art.path('M14.8 41.6L16.8 38.2L21 36.4L24 37.2L27 36.4L31.2 38.2L33.2 41.6L29 41.8L24 40.6L19 41.8Z', HAIR[2]);
  art.line('M17.4 39.4L21.4 37.8M26.6 37.8L29.8 39', HAIR[1], 1.3);
}

/** `turned` turns his head, to the left (-1) or the right (1), and his eyes go first. */
export function face(art, mood, turned = 0) {
  const look = { look: turned, ...moods[mood] };
  if (turned) look.look = turned;
  const skin = SKINS[look.pale ?? 0];
  const [light, , shade, dark] = skin;

  art.within({ x: mood === 'hit' ? -turned * 1.6 : 0 }, () => {
    drawHair(art, look.hair ?? 0);
    drawHead(art, skin);
    drawSides(art);
    // When a head turns, what's on the front of it goes farther than the edges do.
    art.within({ x: turned * 1.7 }, () => {
      art.line('M17 14.6h13M18 17h11', shade, 0.8);
      art.path('M12 31L17 32.4L19 36L15 38.4Z', light);
      art.path('M36 31L31 32.4L29.6 36L33 38.4Z', shade);
      art.line('M19 33.6L16 38.4M29 33.6L32 38.4', dark, 0.9);
    });
    drawBeard(art);
    art.within({ x: turned * 1.7 }, () => {
      art.path('M18 41H30L29 47.4H19Z', shade);
      drawEye(art, EYES[0], look, skin);
      drawEye(art, EYES[1], look, skin);
      drawBrow(art, EYES[0], -1, look);
      drawBrow(art, EYES[1], 1, look);
      drawNose(art, skin);
      mouths[look.mouth ?? 'flat'](art);
      drawMustache(art);
    });
  });
}
