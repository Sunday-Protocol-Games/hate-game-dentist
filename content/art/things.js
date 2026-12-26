// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Whatever stands on the floor. Each is 64 squares each way, and its feet are at the bottom.

const COPIES = { pink: '#f585b0', yellow: '#f5d84a', blue: '#5c9fe8' };

function shadow(art, across = 16) {
  art.oval(32, 61, across, 2.4, '#00000055');
}

function cup(art, sleeve, word) {
  shadow(art, 9);
  art.path('M24 38H40L38 61H26Z', '#f4efe4', '#8c8476', 0.8);
  art.path('M24.6 44H39.4L38.6 54H25.4Z', sleeve);
  art.path('M22.5 34H41.5V38.5H22.5Z', '#fff', '#8c8476', 0.8);
  if (word) art.words(word, 32, 46, '#fff', 0.75);
  else for (const x of [28, 32, 36]) art.line(`M${x} 31q-2 -3 0 -5t0 -5`, '#ffffffbb', 1.1);
}

function copy(art, color) {
  shadow(art, 10);
  art.within({ x: 32, y: 47, turn: -0.12 }, () => {
    art.box(-11, -14, 22, 27, '#5c5c5c');
    art.box(-10, -13, 20, 25, color);
    art.line('M-7 -8H7M-7 -4H7M-7 0H4M-7 4H7', '#00000088', 1.1);
    art.oval(4, 8, 2.6, 2.6, '#a5323a');
  });
}

export const things = {
  coffee: (art) => cup(art, '#7a4a28'),
  decaf: (art) => cup(art, '#e07a2c', 'DE'),
  donut(art) {
    shadow(art, 11);
    art.oval(32, 58, 14, 3, '#fff', '#b9b2a4', 0.6);
    art.path('M20 55Q20 44 32 44Q36 44 38 46L34 56Q20 58 20 55Z', '#d79a55', '#7d4f27', 0.8);
    art.path('M20.5 51Q21 44 32 44Q36 44 38 46L36 50Q30 48 28 52Q24 54 20.5 51Z', '#ef7fae');
    for (const [x, y] of [
      [24, 48],
      [28, 46.4],
      [33, 46],
    ])
      art.box(x, y, 1.6, 1, '#fff6b0');
  },
  drink(art) {
    shadow(art, 7);
    art.path('M26 34H38L39 37V58L38 61H26L25 58V37Z', '#23262d', '#0d0e11', 0.8);
    art.path('M33 38L28 49H32L30 58L37 46H33L35 38Z', '#8dff4a');
    art.box(26, 34, 12, 2, '#cfd5da');
  },
  staples(art) {
    shadow(art, 9);
    art.path('M23 52L33 48L42 52L32 57Z', '#d9dee3', '#6f7a84', 0.8);
    art.path('M23 52V57L32 61.5V57ZM42 52V57L32 61.5V57Z', '#9aa5af', '#6f7a84', 0.8);
    art.line('M26 53.4L35 49.6M29 55L38 51', '#6f7a84', 0.7);
  },
  staplesBox(art) {
    shadow(art, 14);
    art.path('M18 44L32 39L46 44L32 50Z', '#e05a4a', '#6b1a16', 0.8);
    art.path('M18 44V56L32 62V50Z', '#c23a30', '#6b1a16', 0.8);
    art.path('M46 44V56L32 62V50Z', '#9a2a24', '#6b1a16', 0.8);
    art.path('M20 48L30 52.4V57L20 52.6Z', '#fff');
  },
  formPad(art) {
    shadow(art, 11);
    art.path('M20 40H42V60H20Z', '#fff', '#59544a', 0.9);
    art.path('M22 42H44V61H22Z', '#fffbe9', '#59544a', 0.9);
    art.words('27B', 33, 45, '#a5323a', 0.95);
    art.line('M25 55H41M25 58H37', '#8c8674', 0.9);
  },
  pen(art) {
    shadow(art, 10);
    art.within({ x: 32, y: 55, turn: -0.35 }, () => {
      art.path('M-13 -2H8L13 0L8 2H-13Z', '#2d5b9a', '#142c4d', 0.7);
      art.box(-6, -2.2, 2, 4.4, '#f2cf62');
      art.line('M-12 -3H-5', '#f2cf62', 1);
    });
  },
  mug(art) {
    shadow(art, 10);
    art.oval(42, 52, 4.4, 4.8, null, '#cfd9e6', 2.4);
    art.path('M22 43H40V59Q31 63 22 59Z', '#f6fafd', '#6b7b90', 0.8);
    art.words('OK', 31, 48, '#2d5b9a', 1);
  },
  star(art) {
    shadow(art, 9);
    art.path(
      'M32 36L35.6 45L45 45.6L37.8 51.8L40.2 61L32 56L23.8 61L26.2 51.8L19 45.6L28.4 45Z',
      '#ffd34a',
      '#8a6220',
      1,
    );
    art.path('M32 40L33.8 47L30 52Z', '#fff3b5');
  },
  pink: (art) => copy(art, COPIES.pink),
  yellow: (art) => copy(art, COPIES.yellow),
  blue: (art) => copy(art, COPIES.blue),
  stapler(art) {
    shadow(art, 17);
    art.path('M14 58H50V61H14Z', '#26262b');
    art.path('M15 55L46 44Q51 44 51 49V53L17 57Z', '#c8322b', '#5a100d', 0.9);
    art.path('M17 57L50 53V55.5L17 59Z', '#cfd5da');
    art.line('M22 51.5L44 44.8', '#ff9a8c', 1.2);
  },
  punch(art) {
    shadow(art, 18);
    art.path('M13 56H51V61H13Z', '#33363d');
    art.path('M16 48H48V56H16Z', '#7f8791', '#33363d', 0.9);
    for (const x of [22, 32, 42]) art.box(x - 2, 50, 4, 6, '#33363d');
    art.path('M14 44Q32 34 50 44L48 48H16Z', '#4a90e0', '#17365c', 0.9);
  },
  blower(art) {
    shadow(art, 20);
    art.path('M10 50L34 46V55L10 57Z', '#26262b', '#0d0e11', 0.8);
    art.oval(42, 49, 11, 11, '#e87a24', '#6b2f08', 1);
    art.oval(42, 49, 5.6, 5.6, '#33363d');
    art.line('M38 49H46M42 45V53', '#8b949c', 1.2);
    art.line('M34 40Q42 30 51 40', '#26262b', 3);
    art.box(12, 48.5, 21, 6.4, '#fff'); // a sticker
    art.words('DRILL', 22.5, 49.6, '#a5323a', 0.62);
  },

  desk(art) {
    shadow(art, 28);
    art.box(5, 46, 5, 15, '#5a3518');
    art.box(54, 46, 5, 15, '#5a3518');
    art.box(38, 46, 17, 13, '#7d4f27');
    art.box(40, 50, 12, 1.4, '#e6d27a');
    art.path('M3 41H61V47H3Z', '#b97b45', '#5a3518', 0.9);
    art.path('M13 24H33V38H13Z', '#cfc7ae', '#6f6a58', 0.9);
    art.box(15, 26, 16, 10, '#17331f');
    art.line('M17 29H26M17 32H23', '#7dff9a', 1);
    art.box(19, 38, 8, 3, '#a39b82');
    for (let sheet = 0; sheet < 4; sheet++)
      art.box(41 + (sheet % 2), 39 - sheet * 1.6, 13, 1.7, sheet % 2 ? '#e3d4ac' : '#fff');
  },
  plant(art) {
    shadow(art, 11);
    for (const [turn, long] of [
      [-1.1, 24],
      [-0.6, 30],
      [-0.2, 34],
      [0.2, 33],
      [0.7, 29],
      [1.1, 23],
    ]) {
      art.within({ x: 32, y: 48, turn }, () => {
        art.path(
          `M0 0Q-5 ${-long * 0.6} 0 ${-long}Q5 ${-long * 0.6} 0 0Z`,
          turn > 0 ? '#3f8a48' : '#57a55a',
          '#1f4f28',
          0.8,
        );
      });
    }
    art.path('M23 47H41L38 61H26Z', '#b5562f', '#5e2814', 0.9);
    art.box(22, 45, 20, 4, '#cf6d41');
  },
  cooler(art) {
    shadow(art, 11);
    art.path('M23 14Q23 9 32 9T41 14V29H23Z', '#8cc8ec', '#3b6f92', 0.9);
    art.path('M26 13V27', null, '#e4f5ff', 2);
    art.path('M22 29H42V61H22Z', '#eef1f0', '#7d8683', 0.9);
    art.box(26, 34, 4, 4, '#3a7fd0');
    art.box(34, 34, 4, 4, '#c8322b');
    art.box(25, 40, 14, 6, '#7d8683');
  },
  cabinet(art) {
    shadow(art, 14);
    art.path('M19 14H45V61H19Z', '#7f8a72', '#333a2b', 1);
    for (let drawer = 0; drawer < 4; drawer++) {
      const y = 16 + drawer * 11.2;
      art.box(21, y, 22, 10, '#93a084');
      art.box(27, y + 1.6, 10, 3, '#f3ead2');
      art.box(28, y + 6.4, 8, 1.6, '#333a2b');
    }
    art.path('M22 14L24 7L41 9L42 14Z', '#fff', '#8c8674', 0.7);
  },
  post(art) {
    shadow(art, 9);
    art.oval(32, 60, 8, 2.6, '#8a6220');
    art.fade(30, 26, 4, 34, '#f2cf62', '#a87c2c');
    art.oval(32, 24, 3.6, 3.6, '#f7df8f', '#8a6220', 0.7);
    art.path(
      'M34 29Q52 46 64 34V38Q52 51 34 33ZM30 29Q12 46 0 34V38Q12 51 30 33Z',
      '#a5222c',
      '#55090f',
      0.7,
    );
  },
  printer(art) {
    shadow(art, 25);
    art.path('M8 34H56V60H8Z', '#d5d0c0', '#6f6a58', 1);
    art.box(10, 46, 44, 3, '#6f6a58');
    art.path('M14 34L18 22H46L50 34Z', '#efeadb', '#6f6a58', 1);
    art.path('M20 26L23 8H42L44 26Z', '#fff', '#8c8674', 0.8);
    art.line('M26 13H39M25.4 17H40M25 21H34', '#33363d', 1.2);
    art.box(34, 38, 16, 5, '#1d2a1c');
    art.words('CYAN', 42, 39, '#7dffff', 0.55);
    art.oval(14, 41, 2, 2, '#ff5a4a');
    art.box(16, 52, 32, 4, '#8b8674');
  },
  chair(art) {
    shadow(art, 14);
    for (const [x, y] of [
      [18, 58],
      [46, 58],
      [26, 60.5],
      [38, 60.5],
    ]) {
      art.line(`M32 52L${x} ${y - 1.5}`, '#33363d', 2.4);
      art.oval(x, y, 2, 2, '#17181b');
    }
    art.box(30.6, 44, 2.8, 9, '#8b949c');
    art.path('M18 40Q32 35 46 40V44Q32 48 18 44Z', '#2f5f8a', '#14304a', 0.9);
    art.path('M20 17Q32 12 44 17L42 35Q32 38 22 35Z', '#3a74a8', '#14304a', 0.9);
  },

  notice(art) {
    art.within({ x: 32, y: 34, turn: 0.2 }, () => {
      art.path('M-10 -12H10V12H-10Z', '#fffdf2', '#8a1c22', 1.4);
      art.line('M-6 -3H6M-6 1H6M-6 5H2', '#57504a', 1.4);
      art.box(-6, -9, 12, 3, '#c8322b');
    });
  },
  noticeReturned(art) {
    art.within({ x: 32, y: 34, turn: -0.4 }, () => {
      art.path('M-10 -12H10V12H-10Z', '#d8ffd6', '#1f6b2c', 1.4);
      art.line('M-5 0L-1 5L6 -6', '#1f6b2c', 2.6);
    });
  },
  coin(art) {
    art.oval(32, 34, 9, 9, '#ffd34a', '#8a6220', 1.6);
    art.words('$', 32, 29, '#8a6220', 1.4);
  },
};
