// Copyright 2026 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The angels of the audit department, and whoever stands behind a counter. Each is 64 squares each
// way, faces us, and has its feet at the bottom.
//
// The poses: `stand`, `left` and `right` (a step with each foot), `reach` (about to do something),
// `flinch`, and `denied`.

const OUTLINE = '#2b2530';

function wings(art, { color = '#ffffff', edge = '#8fa3bd', lift = 0, size = 1 }) {
  for (const side of [-1, 1]) {
    art.within(
      { x: 32 + side * 5, y: 27, turn: side * lift, wide: side * size, tall: size },
      () => {
        art.path(
          'M0 0Q8 -15 20 -14Q25 -12 24 -6Q24 2 21 8Q19 15 15 20Q12 16 9 15Q5 13 0 12Z',
          color,
          edge,
          1,
        );
        art.line('M6 1Q14 -6 22 -5M7 6Q14 2 21 3M8 11Q13 9 18 12', edge, 1);
      },
    );
  }
}

function halo(art, y, color = '#ffd34a') {
  art.oval(32, y, 7.5, 2.2, null, '#8a6220', 2.8);
  art.oval(32, y, 7.5, 2.2, null, color, 1.7);
}

function legs(art, pose, { robe, dark, shoe = '#6b4a2c' }) {
  const [left, right] = { left: [-2.4, 1], right: [1, -2.4] }[pose] ?? [0, 0];
  art.oval(26.5, 60.5 + left, 4, 2, shoe, OUTLINE, 0.7);
  art.oval(37.5, 60.5 + right, 4, 2, shoe, OUTLINE, 0.7);
  art.path(
    `M24 27Q32 24 40 27L44 ${57 + right * 0.5}Q32 61 20 ${57 + left * 0.5}Z`,
    robe,
    OUTLINE,
    0.9,
  );
  art.line(`M28 40L26.5 ${57 + left * 0.5}M36 40L37.5 ${57 + right * 0.5}`, dark, 1);
}

/** A sleeve from the shoulder to a hand, which is a fist, or is behind what it holds. */
function arm(art, side, x, y, sleeve, skin) {
  const shoulder = 32 + side * 8;
  art.line(`M${shoulder} 30Q${shoulder + side * 6} ${(30 + y) / 2 + 2} ${x} ${y}`, OUTLINE, 6.6);
  art.line(`M${shoulder} 30Q${shoulder + side * 6} ${(30 + y) / 2 + 2} ${x} ${y}`, sleeve, 5);
  art.oval(x, y, 2.6, 2.6, skin, OUTLINE, 0.7);
}

function head(art, pose, { skin, hair, bald, glasses, smile, long, beard }) {
  if (long) art.path('M23 12Q23 6 32 6T41 12V24H23Z', hair, OUTLINE, 0.8);
  art.oval(32, 16, 7.4, 8.4, skin, OUTLINE, 0.9);
  if (!bald) art.path('M24.4 16Q23 7 32 7T39.6 16Q38 11 32 11T24.4 16Z', hair);
  else art.path('M24.4 17Q23.4 13 25.6 11L26.6 16ZM39.6 17Q40.6 13 38.4 11L37.4 16Z', hair);
  if (beard) art.path('M25 18Q26 27 32 28Q38 27 39 18Q36 22 32 21.4Q28 22 25 18Z', hair);
  if (pose === 'flinch') {
    art.line('M27.4 14.6L30 16L27.4 17.2M36.6 14.6L34 16L36.6 17.2', OUTLINE, 1.1);
    art.oval(32, 21, 1.7, 1.9, '#5a1b1b');
    return;
  }
  if (glasses) {
    for (const x of [28.6, 35.4]) art.oval(x, 15.6, 2.7, 2.3, '#eaf6ff', OUTLINE, 0.9);
    art.line('M31.2 15.4H32.8', OUTLINE, 0.9);
  }
  if (glasses !== 'dark') for (const x of [28.8, 35.2]) art.oval(x, 15.8, 0.9, 1.1, OUTLINE);
  else for (const x of [28.6, 35.4]) art.oval(x, 15.6, 2.7, 2.2, OUTLINE);
  if (pose === 'denied') art.line('M29.6 21.8Q32 19.8 34.4 21.8', '#5a1b1b', 1.1);
  else if (smile || pose === 'reach')
    art.path('M28.6 19.6H35.4Q34 23 32 23T28.6 19.6Z', '#fff', '#5a1b1b', 0.8);
  else art.line('M29.8 21H34.2', '#5a1b1b', 1.1);
}

function clipboard(art, x, y, size = 1) {
  art.within({ x, y, turn: -0.12, wide: size }, () => {
    art.path('M-6 -8H6V8H-6Z', '#8a5c34', OUTLINE, 0.8);
    art.box(-4.6, -6, 9.2, 12.6, '#fff');
    art.line('M-3 -2H3M-3 1H3M-3 4H1', '#7d8a99', 0.9);
    art.box(-2.4, -8.8, 4.8, 2.4, '#cfd5da');
  });
}

function notice(art, x, y) {
  art.within({ x, y, turn: 0.3 }, () => {
    art.path('M-4.5 -6H4.5V6H-4.5Z', '#fffdf2', '#8a1c22', 1);
    art.box(-2.6, -4, 5.2, 2, '#c8322b');
  });
}

function stampedDenied(art) {
  art.within({ x: 32, y: 38, turn: -0.18 }, () => {
    art.path('M-23 -7H23V7H-23Z', '#fffdf2ee', '#c8161d', 2.2);
    art.words('DENIED', 0, -4.4, '#c8161d', 1.24);
  });
}

function angel(art, pose, look, extras = () => {}) {
  const lift = { denied: -0.5, flinch: 0.25, reach: -0.25, left: -0.06, right: 0.06 }[pose] ?? 0;
  if (look.pairs === 2) wings(art, { ...look.wings, lift: lift + 0.5, size: 0.9 });
  wings(art, { ...look.wings, lift });
  legs(art, pose, look);
  extras('body');
  const reaches = pose === 'reach';
  arm(art, -1, reaches ? 14 : 27, reaches ? 18 : 40, look.sleeve ?? look.robe, look.skin);
  if (reaches) notice(art, 12, 13);
  arm(art, 1, 38, 40, look.sleeve ?? look.robe, look.skin);
  extras('hands');
  head(art, pose, look);
  halo(art, 4.6);
  extras('head');
  if (pose === 'denied') stampedDenied(art);
}

function tie(art, color) {
  art.path('M30.6 26H33.4L34.6 40L32 43L29.4 40Z', color, OUTLINE, 0.6);
}

export const people = {
  auditor(art, pose) {
    const look = {
      robe: '#dfe4ea',
      dark: '#9aa7b5',
      skin: '#eec39c',
      hair: '#8a7a68',
      bald: true,
      glasses: true,
    };
    angel(art, pose, look, (layer) => {
      if (layer === 'body') tie(art, '#27457a');
      if (layer === 'hands' && pose !== 'denied') clipboard(art, 33, 40);
    });
  },
  intern(art, pose) {
    const look = {
      robe: '#9fd0a8',
      dark: '#6aa377',
      skin: '#b87a50',
      hair: '#2f1d14',
      smile: true,
    };
    art.within({ x: 7, y: 13, wide: 0.79 }, () => {
      angel(art, pose, look, (layer) => {
        if (layer === 'body') art.line('M27 27L32 38L37 27', '#c8322b', 1.4);
        if (layer !== 'hands') return;
        art.path('M28.5 38H35.5V46H28.5Z', '#fff', OUTLINE, 0.7);
        art.box(30, 40, 4, 1.2, '#c8322b');
      });
    });
  },
  consultant(art, pose) {
    const look = {
      robe: '#474c5c',
      dark: '#2c303c',
      skin: '#f0cba8',
      hair: '#c79a4a',
      glasses: 'dark',
      smile: true,
    };
    angel(art, pose, look, (layer) => {
      if (layer === 'body') {
        art.path('M28 26L32 40L36 26Z', '#fff');
        tie(art, '#c03a8a');
      }
      if (layer === 'hands' && pose !== 'denied') {
        art.path('M25 36H41V46H25Z', '#aeb6c0', OUTLINE, 0.8);
        art.oval(33, 41, 1.4, 1.4, '#fff');
      }
    });
  },
  compliance(art, pose) {
    const look = {
      robe: '#c9d3df',
      dark: '#8d9aab',
      sleeve: '#c9d3df',
      skin: '#dba67c',
      hair: '#4a2c1c',
      wings: { size: 0.78 },
    };
    art.within({ x: -10.5, y: 0, wide: 1.33, tall: 1 }, () => {
      angel(art, pose, look, (layer) => {
        if (layer === 'body') {
          art.path('M24 27Q32 24.4 40 27L41.6 44H22.4Z', '#f07a1e', OUTLINE, 0.8);
          art.box(23, 36, 18.4, 3, '#f7f28a');
          art.path('M27 26.4H29.4V44H26.4ZM34.6 26.4H37L37.6 44H35Z', '#f7f28a');
        }
        if (layer === 'hands' && pose !== 'denied') clipboard(art, 33, 41, 0.9);
        if (layer === 'head') {
          art.path('M24 12Q24 5 32 5T40 12Z', '#f2d23a', OUTLINE, 0.9);
          art.box(22, 11, 20, 2, '#c9a71f');
        }
      });
    });
  },
  supervisor(art, pose) {
    const look = {
      robe: '#8d1c3a',
      dark: '#5a0f24',
      skin: '#f0cba8',
      hair: '#5a2f1a',
      long: true,
      glasses: true,
      shoe: '#26121a',
    };
    angel(art, pose, look, (layer) => {
      if (layer === 'body') {
        art.path('M28 26L32 36L36 26Z', '#fff');
        for (const x of [28, 30.6, 33.4, 36]) art.oval(x, 27.6, 1, 1, '#fff7e4', '#9b8f7a', 0.3);
      }
      if (layer === 'hands' && pose !== 'denied') cupOfTea(art);
      if (layer === 'head') {
        art.line('M24.4 16Q24 9 32 8.6', '#33363d', 1.4);
        art.line('M24.6 17Q25 22 29 22', '#33363d', 1);
      }
    });
  },
  reorganization(art, pose) {
    wings(art, { lift: pose === 'denied' ? -0.5 : pose === 'reach' ? -0.3 : 0, size: 1.1 });
    const sway = { left: -2, right: 2 }[pose] ?? 0;
    const boxes = [
      [32, 9],
      [18, 28],
      [46, 28],
      [12 + sway, 49],
      [28 + sway, 52],
      [44 - sway, 50],
      [56 - sway, 46],
    ];
    const lines =
      'M32 14V20H18V25M32 20H46V25M18 33V41H12V45M18 41H28V47M46 33V41H44V45M46 41H56V42';
    art.line(lines, OUTLINE, 3.4);
    art.line(lines, '#e3b32c', 1.8);
    boxes.forEach(([x, y], index) => {
      const size = index === 0 ? 1.2 : 1;
      art.within({ x, y, wide: size }, () => {
        art.path('M-7 -6H7V6H-7Z', ['#4a90e0', '#e87a24', '#57a55a'][index % 3], OUTLINE, 1);
        art.oval(0, 0, 4.4, 4.8, ['#eec39c', '#b87a50', '#f0cba8'][index % 3], OUTLINE, 0.6);
        if (pose === 'flinch') art.line('M-2.6 -1H-0.8M0.8 -1H2.6', OUTLINE, 0.9);
        else for (const eye of [-1.7, 1.7]) art.oval(eye, -0.8, 0.8, 0.9, OUTLINE);
        art.line(index % 2 ? 'M-1.8 2.4H1.8' : 'M-1.8 2Q0 3.6 1.8 2', '#5a1b1b', 0.8);
      });
    });
    halo(art, 2.6);
    if (pose === 'denied') stampedDenied(art);
  },
  archangel(art, pose) {
    const look = {
      robe: '#f0cf6a',
      dark: '#b08a30',
      skin: '#e0ae84',
      hair: '#f4f1ea',
      beard: true,
      pairs: 2,
      wings: { color: '#fff8e2', edge: '#b9983f' },
      shoe: '#8a6220',
    };
    angel(art, pose, look, (layer) => {
      if (layer === 'body') {
        art.path('M26 27L32 44L38 27L40 28L35 57H29L24 28Z', '#2d5b9a', OUTLINE, 0.6);
        art.words('$', 32, 46, '#ffd34a', 0.9);
      }
      if (layer === 'hands' && pose !== 'denied') {
        art.path('M24 35H42V46H24Z', '#5a2f1a', OUTLINE, 0.8);
        art.box(25.6, 36.4, 14.8, 8.4, '#fffdf2');
        art.line('M33 36.4V44.8', '#b9b2a4', 0.8);
      }
      if (layer === 'head')
        art.path('M24 12.4Q32 8 40 12.4L42.4 15Q32 11 21.6 15Z', '#2f9a5a', OUTLINE, 0.7);
    });
  },

  /** Behind their counters. They're on nobody's side, and they help. */
  clerk: (art) =>
    counter(art, {
      skin: '#d9a57a',
      hair: '#5a4a3a',
      robe: '#6f8f6a',
      dark: '#4a6547',
      glasses: true,
    }),
  demon(art) {
    counter(
      art,
      { skin: '#d8504a', hair: '#2a1216', robe: '#33262c', dark: '#1d1418', smile: true },
      () => {
        art.path(
          'M25.6 11Q21 9 21.6 3Q24 7 28.4 8.4ZM38.4 11Q43 9 42.4 3Q40 7 35.6 8.4Z',
          '#efe0c0',
          OUTLINE,
          0.8,
        );
      },
    );
  },
  cashier: (art) => {
    counter(
      art,
      { skin: '#f0cba8', hair: '#d8b04a', robe: '#f1f4f8', dark: '#a9b4c4', smile: true },
      () => halo(art, 4.6),
      true,
    );
  },
};

function cupOfTea(art) {
  art.path('M28 36H36V41Q32 45 28 41Z', '#fff', OUTLINE, 0.7);
  art.oval(37, 38.6, 1.8, 2, null, '#fff', 1.1);
}

function counter(art, look, extras = () => {}, winged = false) {
  if (winged) wings(art, {});
  legs(art, 'stand', look);
  arm(art, -1, 24, 41, look.robe, look.skin);
  arm(art, 1, 40, 41, look.robe, look.skin);
  head(art, 'stand', look);
  extras();
  art.path('M6 43H58V62H6Z', '#8a5c34', '#3f2412', 1);
  art.box(4, 41, 56, 4, '#c08a55');
  for (const x of [10, 26, 42]) art.path(`M${x} 48h12v11h-12Z`, '#7a4d29', '#5a3518', 0.8);
}
