// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The floors, and the ceilings, 64 squares each way.

function checks(art, one, other, size = 32) {
  for (let y = 0; y < 64 / size; y++) {
    for (let x = 0; x < 64 / size; x++)
      art.box(x * size, y * size, size, size, (x + y) % 2 ? one : other);
  }
}

function cloudy(art, puffs) {
  for (const [x, y, size, color] of puffs) {
    // Drawn again beyond each edge, so that one square runs on into the next.
    for (const dx of [-64, 0, 64])
      for (const dy of [-64, 0, 64]) art.oval(x + dx, y + dy, size, size * 0.7, color);
  }
}

export const floors = {
  linoleum(art) {
    checks(art, '#a39b82', '#8b8570');
    art.specks(260, '#6f6a5888');
    art.specks(160, '#c2bba288');
    art.line('M12 40q12 -6 20 2', '#5b574899', 1);
  },
  asphalt(art) {
    art.box(0, 0, 64, 64, '#55545a');
    art.specks(400, '#3b3a40');
    art.specks(200, '#74737a');
    art.oval(42, 20, 8, 5, '#2f2e3466');
  },
  tileFloor(art) {
    checks(art, '#c9cfc6', '#6f8f86', 16);
    for (let line = 0; line < 4; line++) {
      art.box(line * 16, 0, 1, 64, '#5b706a');
      art.box(0, line * 16, 64, 1, '#5b706a');
    }
  },
  carpet(art) {
    art.box(0, 0, 64, 64, '#5a1b22');
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++)
        art.path(
          `M${x * 16 + 8} ${y * 16 + 2}l6 6l-6 6l-6 -6Z`,
          (x + y) % 2 ? '#7a2a2c' : '#3a1016',
        );
    }
    art.specks(240, '#2b0a0f66');
    art.specks(140, '#a5483f55');
  },
  concreteFloor(art) {
    art.box(0, 0, 64, 64, '#77706a');
    art.specks(300, '#5b554f');
    art.specks(160, '#938b84');
    art.line('M0 0H64M0 0V64', '#4a4540', 1.6);
  },
  marbleFloor(art) {
    checks(art, '#e4e8ec', '#7d95b5');
    art.line('M3 8Q16 14 29 6M36 44Q48 52 61 42', '#ffffff99', 0.9);
    art.line('M36 12Q48 6 60 16M4 50Q16 44 28 54', '#5b739455', 0.9);
  },
  cloudFloor(art) {
    art.box(0, 0, 64, 64, '#c9dcf0');
    cloudy(art, [
      [10, 12, 13, '#fff'],
      [40, 20, 15, '#f3f8fd'],
      [22, 44, 14, '#fff'],
      [54, 50, 12, '#eaf3fb'],
    ]);
  },
  wax(art) {
    checks(art, '#e7ddb4', '#cfc18c');
    art.path('M4 30L30 4H40L4 40Z', '#ffffffaa');
    art.path('M34 62L62 34V42L42 62Z', '#ffffff88');
  },
  /** Going east. The other three are the same one, turned. */
  belt(art) {
    art.box(0, 0, 64, 64, '#3a3a40');
    for (let slat = 0; slat < 8; slat++) art.box(slat * 8, 0, 1.4, 64, '#26262b');
    for (const x of [8, 40])
      art.path(`M${x} 18L${x + 14} 32L${x} 46V38L${x + 6} 32L${x} 26Z`, '#e3b32c');
    art.box(0, 0, 64, 3, '#77777f');
    art.box(0, 61, 64, 3, '#77777f');
  },
};

export const ceilings = {
  tiles(art) {
    art.box(0, 0, 64, 64, '#b9b5a6');
    art.specks(420, '#8f8b7d');
    art.line('M0 0H64M0 32H64M0 0V64M32 0V64', '#e0dccd', 1.6);
    art.box(35, 3, 26, 26, '#fffbe6');
    art.line('M35 16H61M48 3V29', '#d9d2ae', 1);
  },
  pipes(art) {
    art.box(0, 0, 64, 64, '#4b4a4e');
    art.fade(0, 12, 64, 9, '#8b8a90', '#55545a');
    art.fade(0, 40, 64, 5, '#a8553f', '#6a3223');
    for (const x of [14, 46]) art.box(x, 11, 4, 11, '#6d6c72');
  },
  dark(art) {
    art.box(0, 0, 64, 64, '#2c1a18');
    for (const at of [0, 32]) {
      art.box(at, 0, 5, 64, '#4a2c20');
      art.box(0, at, 64, 5, '#402519');
    }
    art.oval(18.5, 18.5, 5, 5, '#ffcf7a');
    art.oval(50.5, 50.5, 5, 5, '#ffcf7a');
  },
  sky(art) {
    art.fade(0, 0, 64, 64, '#7fb0e4', '#7fb0e4');
    cloudy(art, [
      [14, 14, 11, '#ffffff'],
      [25, 17, 9, '#eef5fc'],
      [48, 44, 12, '#ffffff'],
      [38, 48, 8, '#eef5fc'],
    ]);
  },
};
