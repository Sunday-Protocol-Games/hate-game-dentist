// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The walls, 64 squares each way. `art` is the brush: see src/picture/squares.js.

function skirting(art, color, light) {
  art.box(0, 57, 64, 7, color);
  art.box(0, 57, 64, 1, light);
}

function bricks(art, colors, mortar, across = 16, down = 8) {
  art.box(0, 0, 64, 64, mortar);
  for (let row = 0; row * down < 64; row++) {
    for (let column = -1; column * across < 64; column++) {
      const x = column * across + (row % 2 ? across / 2 : 0);
      const color =
        colors[
          Math.floor((((row * 7 + ((column + 8) % (64 / across)) * 3) % 11) / 11) * colors.length)
        ];
      art.box(x + 0.5, row * down + 0.5, across - 1, down - 1, color);
      art.box(x + 0.5, row * down + 0.5, across - 1, 1, '#ffffff22');
    }
  }
}

function planks(art, colors, line) {
  for (let plank = 0; plank < 4; plank++) {
    const x = plank * 16;
    art.fade(x, 0, 16, 64, ...(plank % 2 ? colors : [...colors].reverse()));
    for (let grain = 0; grain < 5; grain++) {
      const at = x + 2 + grain * 3;
      art.line(`M${at} 0Q${at + 2 - art.random() * 4} 32 ${at} 64`, `${line}55`, 0.6);
    }
    art.box(x, 0, 1, 64, line);
  }
}

export const walls = {
  beige(art) {
    art.fade(0, 0, 64, 40, '#d8c79c', '#cbb887');
    art.specks(60, '#b5a27455');
    art.fade(0, 38, 64, 20, '#8d9a78', '#7b8867');
    art.box(0, 37, 64, 3, '#5d674c');
    art.box(0, 37, 64, 1, '#a9b592');
    art.line('M49 0V37', '#b5a27488', 0.8);
    skirting(art, '#4b523d', '#6d7559');
  },
  wood(art) {
    planks(art, ['#9a6234', '#7f4d27'], '#4a2a14');
    art.box(0, 8, 64, 2, '#4a2a14');
    art.box(0, 10, 64, 1, '#b97b45');
    skirting(art, '#4a2a14', '#6d4020');
  },
  cabinets(art) {
    for (const x of [0, 32]) {
      art.fade(x, 0, 32, 64, '#7f8a72', '#5f6953');
      art.box(x, 0, 1, 64, '#3b4333');
      for (let drawer = 0; drawer < 4; drawer++) {
        const y = drawer * 16;
        art.box(x + 2, y + 1, 29, 14, '#8f9b81');
        art.box(x + 3, y + 2, 28, 13, '#6d7860');
        art.box(x + 11, y + 4, 11, 4, '#efe6c8');
        art.box(x + 13, y + 5.4, 3 + art.random() * 5, 1.2, '#5a3b2a');
        art.box(x + 12, y + 10, 9, 2, '#cfd6c4');
        art.box(x + 12, y + 12, 9, 1, '#39402f');
      }
    }
    art.box(43, 14, 7, 6, '#f2ecd8');
  },
  concrete(art) {
    art.fade(0, 0, 64, 64, '#8d8b86', '#73716d');
    art.specks(200, '#5c5a5644');
    art.specks(120, '#b5b2ab55');
    art.line('M0 32H64M32 0V64', '#5c5a56', 0.8);
    art.line('M45 5l3 9l-4 6l3 8', '#4d4b47', 0.7);
    for (const [x, y] of [
      [4, 4],
      [28, 4],
      [36, 28],
      [60, 60],
      [4, 60],
      [36, 36],
    ])
      art.oval(x, y, 1, 1, '#4d4b47');
  },
  stripes(art) {
    walls.concrete(art);
    art.box(0, 36, 64, 20, '#e3b32c');
    for (let stripe = -1; stripe < 5; stripe++)
      art.path(`M${stripe * 16} 56l12 -20h8l-12 20Z`, '#26231d');
    art.words('B2', 32, 10, '#e9e4d6', 2);
  },
  tile(art) {
    art.box(0, 0, 64, 64, '#8fa7a3');
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const green = y === 3 || y === 4;
        art.box(x * 8 + 0.5, y * 8 + 0.5, 7, 7, green ? '#3f7d6d' : '#d9e4de');
        art.box(x * 8 + 0.5, y * 8 + 0.5, 7, 1.2, green ? '#66a392' : '#f3f8f4');
      }
    }
    art.line('M20 40l4 8l-3 7', '#7d8f8a', 0.6);
  },
  vending(art) {
    art.fade(0, 0, 64, 64, '#b3282d', '#7e161c');
    art.box(5, 4, 38, 48, '#1b1a22');
    art.box(6, 5, 36, 46, '#dfe9ef');
    const snacks = ['#e88b2d', '#4b8fd0', '#e3c93a', '#6fb04a', '#c8508c', '#8a5a34'];
    for (let shelf = 0; shelf < 4; shelf++) {
      for (let place = 0; place < 5; place++) {
        art.box(8 + place * 7, 7 + shelf * 11, 5, 8, snacks[(shelf * 5 + place * 2) % 6]);
        art.box(8 + place * 7, 9 + shelf * 11, 5, 2, '#ffffffaa');
      }
      art.box(6, 15.5 + shelf * 11, 36, 1.4, '#6f7a80');
    }
    art.path('M6 40L30 5H38L12 51H6Z', '#ffffff33');
    art.box(47, 6, 13, 7, '#26303a');
    art.words('B4', 53.5, 7, '#7dff9a', 0.7);
    for (let key = 0; key < 9; key++)
      art.box(48 + (key % 3) * 4, 16 + Math.floor(key / 3) * 4, 3, 3, '#e9d9c4');
    art.box(49, 32, 9, 2, '#1b1a22');
    art.box(8, 54, 32, 7, '#1b1a22');
  },

  oxblood(art) {
    art.fade(0, 0, 64, 40, '#6b1720', '#58121a');
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 4; x++) {
        const at = [x * 16 + (y % 2 ? 12 : 4), y * 12 + 7];
        art.path(`M${at[0]} ${at[1] - 4}l3 4l-3 4l-3 -4Z`, '#8d2b31');
        art.oval(...at, 0.9, 0.9, '#d99a54');
      }
    }
    art.fade(0, 38, 64, 20, '#3f2119', '#2c1610');
    for (const x of [3, 35]) {
      art.box(x, 42, 26, 13, '#54301f');
      art.box(x + 1, 43, 25, 12, '#38200f');
    }
    art.box(0, 36, 64, 3, '#7a4a28');
    art.box(0, 36, 64, 1, '#b0763f');
    skirting(art, '#24110c', '#54301f');
  },
  brick(art) {
    bricks(art, ['#8a3a2c', '#7a3026', '#9a4634'], '#3d1c18');
    art.specks(70, '#2d120f55');
  },
  cubicle(art) {
    art.box(0, 0, 64, 64, '#7f7a86');
    for (let y = 0; y < 32; y++)
      for (let x = y % 2; x < 32; x += 2) art.box(x * 2, y * 2, 2, 2, '#8d8894');
    for (const x of [0, 61]) art.box(x, 0, 3, 64, '#4d4a55');
    art.box(0, 0, 64, 4, '#4d4a55');
    art.box(0, 0, 64, 1, '#a5a1ad');
    art.within({ x: 14, y: 14, turn: -0.05 }, () => {
      art.box(0, 0, 13, 16, '#f4f0dd');
      art.line('M2 4h9M2 7h9M2 10h6', '#8c8674', 0.9);
      art.oval(6.5, 1, 1, 1, '#d13b30');
    });
    art.within({ x: 38, y: 12, turn: 0.08 }, () => {
      art.box(0, 0, 12, 11, '#f0d34e');
      art.line('M2 4h8M2 7h5', '#8f7a1e', 0.9);
    });
    skirting(art, '#4d4a55', '#6d6975');
  },
  mail(art) {
    art.box(0, 0, 64, 64, '#5b3a20');
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 4; x++) {
        art.box(x * 16 + 1.5, y * 12 + 3, 13, 9, '#27160b');
        const full = Math.floor(art.random() * 4);
        for (let letter = 0; letter < full; letter++) {
          art.box(
            x * 16 + 2.5,
            y * 12 + 10.6 - letter * 1.9,
            11 - letter,
            1.4,
            ['#f3ead2', '#e6b9a8', '#cfdbe6'][letter % 3],
          );
        }
        art.box(x * 16 + 4, y * 12 + 0.7, 8, 1.7, '#d7b878');
      }
    }
  },
  boardroom(art) {
    planks(art, ['#6e3f27', '#59301c'], '#2f170c');
    art.box(8, 8, 48, 28, '#2f170c');
    art.box(9, 9, 46, 26, '#f1ede2');
    art.line('M14 30L22 24L30 27L38 18L48 13', '#b3282d', 1.6);
    art.line('M13 12V31H51', '#57504a', 1);
    art.words('Q9', 22, 13, '#57504a', 0.8);
    skirting(art, '#2f170c', '#6e3f27');
  },
  switchboard(art) {
    art.fade(0, 0, 64, 64, '#4a2c1c', '#341d11');
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 8; x++) {
        art.oval(x * 8 + 4, y * 7 + 6, 1.9, 1.9, '#d3a14e');
        art.oval(x * 8 + 4, y * 7 + 6, 1, 1, '#1a0d06');
      }
    }
    art.line('M4 13C6 44 20 46 28 27', '#c83a32', 1.5);
    art.line('M20 6C22 40 46 44 52 20', '#e6d9b8', 1.5);
    art.line('M44 27C46 46 58 44 60 13', '#5f9a5a', 1.5);
    art.box(0, 44, 64, 4, '#7a4b2c');
    for (let key = 0; key < 8; key++)
      art.box(key * 8 + 2, 50, 4, 7, key % 3 ? '#e6d9b8' : '#ffcf5c');
    skirting(art, '#24130a', '#4a2c1c');
  },

  marble(art) {
    art.fade(0, 0, 64, 64, '#eef0f2', '#cfd6de');
    art.line('M0 12Q18 6 26 20T64 24', '#a9b4c4', 0.8);
    art.line('M10 64Q18 44 34 46T64 40', '#b7c0cd', 0.9);
    art.line('M40 0Q36 10 46 18', '#bcc5d1', 0.6);
    art.box(0, 0, 64, 4, '#d9b765');
    art.box(0, 4, 64, 1, '#8f6f2c');
    art.line('M32 5V57M0 32H64', '#a3aebd', 0.7);
    skirting(art, '#9fabbb', '#dfe5ec');
  },
  delft(art) {
    art.box(0, 0, 64, 64, '#c3d0de');
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        art.within({ x: x * 16, y: y * 16 }, () => {
          art.box(0.4, 0.4, 15.2, 15.2, '#f3f6f8');
          art.path('M0 0h4L0 4ZM16 0v4L12 0ZM0 16v-4L4 16ZM16 16h-4L16 12Z', '#2d5b9a');
          if ((x + y) % 2) {
            art.line('M8 13V6M8 9L5 7M8 10L11 8', '#2d5b9a', 1);
            art.oval(8, 5, 2, 2, '#5b88c4');
          } else {
            art.path('M4 11Q8 13 12 11L11 9H5Z', '#2d5b9a');
            art.line('M8 9V4L11 8H8', '#5b88c4', 1);
          }
        });
      }
    }
  },
  gold(art) {
    art.fade(0, 0, 64, 64, '#e6bf5e', '#b0812e');
    for (const x of [2, 34]) {
      art.box(x, 6, 28, 50, '#8a6220');
      art.box(x + 1, 7, 27, 49, '#f0d384');
      art.fade(x + 2, 8, 25, 47, '#d3a645', '#c3923a');
      art.path(`M${x + 14} 18l6 13l-6 13l-6 -13Z`, '#f0d384', '#8a6220', 0.8);
    }
    skirting(art, '#7d571b', '#f0d384');
  },
  shelves(art) {
    art.box(0, 0, 64, 64, '#d5dbe3');
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = shelf * 19;
      art.box(0, y + 1, 64, 17, '#7e93ae');
      art.box(0, y + 17, 64, 3, '#f0f3f6');
      art.box(0, y + 19.4, 64, 0.8, '#93a1b3');
    }
    for (let x = 0; x < 6; x++) {
      art.oval(x * 10 + 7, 11, 3.6, 4.6, null, '#f2cf62', 1.6);
      art.path(`M${x * 10 + 4} 36q3 -9 6 0Z`, '#fff');
      art.oval(x * 10 + 7, 27, 1.8, 1.8, '#eec39c');
      art.box(x * 10 + 3, 44, 8, 11, ['#fff', '#f3cf9a', '#c8dcf0'][x % 3]);
      art.words('$', x * 10 + 7, 46, '#a5323a', 0.8);
    }
    skirting(art, '#93a1b3', '#f0f3f6');
  },
  glass(art) {
    walls.marble(art);
    art.path('M14 57V24Q14 8 32 8T50 24V57Z', '#59431c');
    const colors = ['#3e6fc0', '#e8c14a', '#c04a55', '#4fa08c', '#8d6ac0'];
    art.canvas.save();
    art.canvas.clip(new Path2D('M16 55V24Q16 10 32 10T48 24V55Z'));
    for (let pane = 0; pane < 40; pane++) {
      const x = 16 + (pane % 5) * 7;
      const y = 8 + Math.floor(pane / 5) * 6;
      art.path(`M${x} ${y}l7 1l-1 6l-6 -1Z`, colors[(pane * 7) % 5], '#352811', 0.9);
    }
    art.oval(32, 27, 6, 6, '#fff3c4', '#352811', 1);
    art.canvas.restore();
  },
  returns(art) {
    art.box(0, 0, 64, 64, '#a8854b');
    for (let shelf = 0; shelf < 4; shelf++) {
      art.box(0, shelf * 15 + 1, 64, 12.5, '#4d3818');
      for (let x = 0; x < 8; x++) {
        const y = shelf * 15 + 8.6;
        art.oval(x * 8 + 4, y, 3.4, 3.4, ['#f1e7cb', '#e3d4ac', '#d8e0ea'][(x + shelf) % 3]);
        art.oval(x * 8 + 4, y, 1.4, 1.4, '#9b8452');
      }
      art.box(0, shelf * 15 + 13.4, 64, 1.4, '#d8b878');
    }
    skirting(art, '#6d5126', '#d8b878');
  },
  cloud(art) {
    art.fade(0, 0, 64, 64, '#8fb9e6', '#d7e8f7');
    for (const [x, y, size] of [
      [10, 50, 13],
      [30, 56, 15],
      [52, 50, 14],
      [0, 58, 12],
      [64, 58, 12],
    ]) {
      art.oval(x, y, size, size * 0.8, '#ffffff');
    }
    for (const [x, y, size] of [
      [44, 18, 8],
      [53, 20, 7],
      [36, 21, 6],
    ])
      art.oval(x, y, size, size * 0.6, '#f3f8fd');
    art.box(8, 14, 16, 20, '#33445a');
    for (let light = 0; light < 4; light++) {
      art.box(10, 16 + light * 4.4, 12, 3, '#56708f');
      art.box(11, 17 + light * 4.4, 1.6, 1.4, light % 2 ? '#ffcf5c' : '#7dff9a');
    }
  },
};

/** The parts of a wall that do something. Each is drawn over the wall of the floor it's on. */
export const fittings = {
  exit(art) {
    art.box(6, 6, 52, 58, '#4a4f55');
    art.fade(9, 14, 22.5, 50, '#c9d0d6', '#8b949c');
    art.fade(32.5, 14, 22.5, 50, '#c9d0d6', '#8b949c');
    art.line('M14 16V62M50 16V62', '#ffffff66', 1.5);
    art.box(16, 5, 32, 9, '#1d2a1c');
    art.words('LIFT', 32, 6, '#7dff9a', 1);
    art.box(59, 34, 4, 9, '#e6d27a');
    art.oval(61, 38, 1.3, 1.3, '#d13b30');
  },
  secretExit(art) {
    art.box(8, 6, 48, 58, '#37302a');
    for (let slat = 0; slat < 9; slat++) art.fade(11, 10 + slat * 6, 42, 5.2, '#a58f70', '#6f5d45');
    art.box(14, 26, 36, 12, '#f3ead2');
    art.words('STAFF', 32, 28.5, '#a5323a', 1);
  },
  bell(art) {
    art.box(6, 6, 52, 40, '#33261b');
    art.fade(8, 8, 48, 34, '#3c5668', '#6d8ea2');
    art.path('M12 40L34 9H42L20 40Z', '#ffffff2a');
    art.box(4, 42, 56, 6, '#8a5c34');
    art.box(4, 42, 56, 1.4, '#c08a55');
    art.path('M25 42Q25 32 32 32T39 42Z', '#f2cf62', '#7d571b', 1);
    art.box(30.5, 29.5, 3, 2.6, '#7d571b');
    art.box(14, 12, 36, 9, '#f3ead2');
    art.words('RING', 32, 13, '#a5323a', 1);
  },
  bellRung(art) {
    fittings.bell(art);
    art.box(14, 12, 36, 9, '#2f6b3a');
    art.words('PAID', 32, 13, '#dfffe0', 1);
  },
  /** What hangs in front of a room that isn't on the plan. Somebody was in a hurry. */
  crooked(art) {
    art.within({ x: 32, y: 22, turn: 0.16 }, () => {
      art.box(-16, -12, 32, 25, '#6b4a1c');
      art.box(-14.5, -10.5, 29, 22, '#e6d27a');
      art.box(-13, -9, 26, 19, '#a9cfe6');
      art.path('M-13 6L-5 -3L1 3L6 -1L13 6V10H-13Z', '#4f7f52');
      art.oval(7, -4, 2.4, 2.4, '#fff3b5');
    });
  },
  poster(art, text) {
    const lines = text.split('|');
    const size = Math.min(1.5, ...lines.map((line) => 40 / (line.length * 6)));
    const high = Math.max(20, lines.length * size * 10 + 8);
    art.box(9, 6, 46, high + 2, '#3a2a1c');
    art.box(10.5, 7.5, 43, high - 1, '#f6f0dc');
    lines.forEach((line, row) => {
      art.words(
        line,
        32,
        7 + (high - lines.length * size * 10) / 2 + row * size * 10 + size,
        row % 2 ? '#8a1c22' : '#23303a',
        size,
      );
    });
  },
};

const FRAMES = { none: '#8a8f86', pink: '#f07aa8', yellow: '#f0cf3a', blue: '#4a90e0' };

/** A door shows from far away which copy it wants. */
export function door(art, copy) {
  const color = FRAMES[copy ?? 'none'];
  art.fade(0, 0, 64, 64, '#a9743f', '#7d4f27');
  for (const y of [6, 36]) {
    art.box(9, y, 46, 23, '#5a3518');
    art.box(10, y + 1, 45, 22, y === 6 ? '#c08a52' : '#93602f');
  }
  art.box(13, 10, 38, 15, '#cfe0e4');
  art.path('M16 25L28 10H34L22 25Z', '#ffffff99');
  art.oval(57, 34, 2.4, 2.4, '#e6d27a', '#5a4a1c', 0.8);
  art.box(0, 0, 64, 4, color);
  art.box(0, 0, 4, 64, color);
  art.box(60, 0, 4, 64, color);
  if (!copy) return;
  art.box(20, 38, 24, 17, color);
  art.box(22, 40, 20, 13, '#ffffff');
  art.words(copy[0].toUpperCase(), 32, 41, '#23303a', 1.5);
}
