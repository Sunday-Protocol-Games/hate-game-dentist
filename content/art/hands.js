// Copyright 2026 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// His own hand, and what is in it, as he sees them. Each is 120 by 96 squares, and stands on the
// bottom of the screen. `used` is true for the moment that he uses it.

const SKIN = '#eaa679';
const LINE = '#7a4226';
const SLEEVE = '#4a5a3a';
const CUFF = '#f1ead6';

/**
 * His right hand, from behind, closed around something that points away from him. The fingers go over
 * the far side, so only the knuckles show, and the thumb is on the left.
 */
function grip(art, x, y, size = 1) {
  art.within({ x, y, wide: size }, () => {
    art.path('M-13 17H15L21 64H-13Z', SLEEVE, '#26301d', 1.4);
    art.path('M-13 14H15L16 23H-14Z', CUFF, '#8c8476', 1);
    art.path('M-11 15Q-16 4 -15 -8Q-14 -13 -8 -13H10Q16 -13 16 -7Q17 5 12 15Z', SKIN, LINE, 1.4);
    for (let finger = 0; finger < 4; finger++) {
      art.path(`M${-14 + finger * 7.6} -7v-5q0 -4 3.7 -4t3.7 4v5`, SKIN, LINE, 1.2);
    }
    art.line('M-4 -3L-3 5M4 -3L4 5', '#d08a5e', 1.1);
    art.path('M-10 11Q-19 7 -20 -3Q-21 -11 -17 -12Q-13 -12 -13 -6Q-12 0 -7 4Z', SKIN, LINE, 1.3);
    art.line('M-18 -9.6Q-16.4 -10.6 -15.4 -8.6', '#fbd7b4', 1.3);
  });
}

export const hands = {
  stamp(art, used) {
    const y = used ? 58 : 74;
    art.path(`M52 ${y}L55 ${y - 34}H67L70 ${y}Z`, '#a9652f', '#4a260c', 1.4);
    art.line(`M57.5 ${y - 32}L56 ${y - 14}`, '#e0a468', 1.8);
    art.path(`M34 ${y - 46}H88V${y - 32}H34Z`, '#c47a3c', '#4a260c', 1.4);
    art.box(36, y - 45, 50, 2, '#eab274');
    art.path(`M36 ${y - 52}H86V${y - 46}H36Z`, '#d8322b', '#5a100d', 1.3);
    grip(art, 61, y, 1.05);
  },
  stapler(art, used) {
    const kick = used ? 6 : 0;
    art.path(`M48 ${76 + kick}L53 ${26 + kick}H71L76 ${76 + kick}Z`, '#c8322b', '#5a100d', 1.6);
    art.path(`M53 ${66 + kick}L57 ${30 + kick}H61L59 ${66 + kick}Z`, '#ff8a7a');
    art.path(`M53 ${26 + kick}H71V${20 + kick}H53Z`, '#cfd5da', '#5b646c', 1.2);
    art.box(58, 21 + kick, 8, 3, '#26262b');
    if (used) art.path('M62 2L65 12L74 10L67 16L62 15L57 16L50 10L59 12Z', '#fff3b5', '#f0a52c', 1);
    grip(art, 62, 76 + kick);
  },
  punch(art, used) {
    const down = used ? 9 : 0;
    art.path('M22 50H98V66H22Z', '#7f8791', '#33363d', 1.6);
    art.box(24, 52, 72, 3, '#b9c1ca');
    for (const x of [34, 60, 86]) {
      art.box(x - 5, 54, 10, 12, '#33363d');
      art.oval(x, 60, 2.6, 2.6, used ? '#fff3b5' : '#111');
    }
    art.path(
      `M18 ${38 + down}Q60 ${18 + down} 102 ${38 + down}L98 ${48 + down}H22Z`,
      '#4a90e0',
      '#17365c',
      1.6,
    );
    art.path(`M30 ${36 + down}Q60 ${23 + down} 90 ${36 + down}`, null, '#a8d0f7', 2);
    if (used) for (const x of [34, 60, 86]) art.oval(x, 12, 4, 4, '#fff', '#b9b2a4', 1);
    art.path('M46 66H74L78 98H44Z', SLEEVE, '#26301d', 1.4);
    art.path('M45 74H76L77 82H45Z', CUFF, '#8c8476', 1);
    art.path(`M44 ${44 + down}Q60 ${36 + down} 77 ${44 + down}L75 76H46Z`, SKIN, LINE, 1.4);
    for (let finger = 0; finger < 4; finger++) {
      art.path(`M${46 + finger * 7} ${46 + down}v-12q0 -3.6 3.2 -3.6t3.2 3.6v12`, SKIN, LINE, 1.2);
    }
    // It's a right hand, so the thumb is on the left.
    art.path(
      `M45 ${64 + down * 0.5}Q36 ${56 + down} 38 ${48 + down}Q41 ${45 + down} 44 ${49 + down}L50 ${58 + down}Z`,
      SKIN,
      LINE,
      1.2,
    );
  },
  blower(art, used) {
    const shake = used ? 2 : 0;
    art.path(`M50 ${40 + shake}L54 8H72L76 ${40 + shake}Z`, '#26262b', '#0d0e11', 1.4);
    art.path(`M54 ${34 + shake}L57 12H61L59 ${34 + shake}Z`, '#5b5b63');
    art.oval(63, 8, 9, 3, '#0d0e11', '#77777f', 1.4);
    art.path(
      `M34 ${62 + shake}Q34 ${36 + shake} 63 ${36 + shake}T92 ${62 + shake}V98H34Z`,
      '#e87a24',
      '#6b2f08',
      1.6,
    );
    art.oval(63, 60 + shake, 13, 11, '#33363d', '#6b2f08', 1.2);
    art.line(`M54 ${60 + shake}H72M63 ${52 + shake}V${68 + shake}`, '#8b949c', 1.8);
    art.box(46, 40 + shake, 34, 9, '#fff'); // a sticker
    art.words('DRILL', 63, 41.4 + shake, '#a5323a', 0.95);
    grip(art, 63, 82, 0.9);
    if (used) art.line('M58 4Q52 -2 46 2M68 4Q74 -2 80 2M63 2V-4', '#dff1ff', 2);
  },
  form(art, used) {
    const up = used ? -14 : 0;
    art.path(
      `M34 ${24 + up}L84 ${18 + up}L90 ${78 + up}L40 ${84 + up}Z`,
      '#fffbe9',
      '#59544a',
      1.6,
    );
    art.within({ x: 61, y: 32 + up, turn: -0.12 }, () => {
      art.words('FORM 27-B', 0, -6, '#a5323a', 0.86);
      art.line('M-20 8H20M-20 14H20M-20 20H20M-20 26H10M-20 32H20', '#8c8674', 1.4);
    });
    art.path(`M46 ${76 + up}H84L88 100H46Z`, SLEEVE, '#26301d', 1.4);
    art.path(`M46 ${76 + up}H84L85 ${84 + up}H46Z`, CUFF, '#8c8476', 1);
    art.path(
      `M50 ${78 + up}Q46 ${62 + up} 58 ${52 + up}Q64 ${50 + up} 64 ${56 + up}L62 ${64 + up}Q78 ${64 + up} 82 ${78 + up}Z`,
      SKIN,
      LINE,
      1.4,
    );
    art.path(`M58 ${54 + up}q3 -2 4 1`, null, '#fbd7b4', 1.4);
  },
};
