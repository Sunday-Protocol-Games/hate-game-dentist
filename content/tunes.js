// Copyright 2026 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The music, written for this game. A tune is played a step at a time, and `step` is how many seconds
// one takes. `C#5` is a note, `.` is a rest, and a line ends where a bar does. In the drums, `k` is
// the big one, `s` is the snare, and `h` is the thin one. Each voice starts again when it runs out.

const notes = (...bars) => bars.join(' ').trim().split(/\s+/);

export default {
  /** The crew's. Nobody ever asked how long it took. */
  crack: {
    step: 0.085,
    lead: notes(
      'A4 C5 E5 A5 E5 C5 A4 C5   A4 C5 E5 A5 G5 E5 C5 E5',
      'F4 A4 C5 F5 C5 A4 F4 A4   F4 A4 C5 F5 E5 C5 A4 C5',
      'G4 B4 D5 G5 D5 B4 G4 B4   G4 B4 D5 G5 A5 G5 D5 B4',
      'E4 G#4 B4 E5 B4 G#4 E4 G#4  E5 . D5 . C5 . B4 .',
    ),
    second: notes(
      'E5 . . . . . D5 .  C5 . . . . . . .',
      'A4 . . . . . B4 .  C5 . . . . . . .',
      'D5 . . . . . C5 .  B4 . . . . . . .',
      'G#4 . . . . . . .  B4 . . . . . . .',
    ),
    bass: notes(
      'A2 . A2 A3 . A2 . A3  A2 . A2 A3 . A2 G2 G3',
      'F2 . F2 F3 . F2 . F3  F2 . F2 F3 . F2 F2 F3',
      'G2 . G2 G3 . G2 . G3  G2 . G2 G3 . G2 G2 G3',
      'E2 . E2 E3 . E2 . E3  E2 . E2 E3 . E2 E2 E3',
    ),
    drums: 'k.h.s.h.k.k.s.hh',
  },

  /** Episode 1: a march for one man and an envelope. */
  march: {
    step: 0.16,
    lead: notes(
      'A4 . . A4 C5 . B4 .  A4 . E4 . A4 . . .',
      'A4 . . A4 D5 . C5 .  B4 . G4 . E4 . . .',
      'F4 . A4 . C5 . F5 .  E5 . D5 . C5 . B4 .',
      'E5 . . D5 C5 . B4 .  A4 . G#4 . A4 . . .',
      '. . E5 . E5 . . .  D5 . C5 . D5 . . .',
      '. . D5 . D5 . . .  C5 . B4 . C5 . . .',
      '. . C5 . C5 . A4 .  B4 . C5 . D5 . F5 .',
      'E5 . . . . . D5 .  C5 . B4 . G#4 . . .',
    ),
    bass: notes(
      'A2 . E3 . A2 . E3 .  A2 . E3 . A2 . C3 .',
      'D3 . A2 . D3 . A2 .  E3 . B2 . E3 . D3 .',
      'F2 . C3 . F2 . C3 .  G2 . D3 . G2 . D3 .',
      'E3 . B2 . E3 . B2 .  A2 . E3 . A2 . . .',
      'A2 . E3 . A2 . E3 .  G2 . D3 . G2 . D3 .',
      'G2 . D3 . G2 . D3 .  C3 . G2 . C3 . G2 .',
      'F2 . C3 . F2 . C3 .  D3 . A2 . D3 . A2 .',
      'E3 . B2 . E3 . B2 .  E3 . B2 . E2 . . .',
    ),
    drums: 'k..hs..hk.khs.ss',
  },

  /** Episode 2: it has been on hold since 2019, and has gone a little strange. */
  hold: {
    step: 0.17,
    slow: 1.3,
    lead: notes(
      'E5 . D#5 . E5 . . B4  . . C5 . . . . .',
      'D5 . C#5 . D5 . . A4  . . B4 . . . . .',
      'C5 . B4 . C5 . . G4  . . A4 . B4 . C5 .',
      'B4 . . A#4 . . B4 .  . . . . . . . .',
      'G5 . F#5 . G5 . . E5  . . C5 . . . . .',
      'F#5 . F5 . F#5 . . D5  . . B4 . . . . .',
      'E5 . D5 . C5 . . A4  . . C5 . E5 . D#5 .',
      'E5 . . . . . . .  . . . . B4 . B4 .',
    ),
    second: notes(
      'G4 . . G4 . . G4 .  . . G4 . . G4 . .',
      'F#4 . . F#4 . . F#4 .  . . F#4 . . F#4 . .',
    ),
    bass: notes(
      'C3 . . G2 . . C3 .  A2 . . E3 . . A2 .',
      'D3 . . A2 . . D3 .  G2 . . D3 . . G2 .',
      'C3 . . G2 . . C3 .  F2 . . C3 . . F2 .',
      'B2 . . F#3 . . B2 .  E3 . . B2 . . E2 .',
    ),
    drums: 'k.hh..h.k.hh.sh.',
  },

  /** Episode 3: a hymn, at a trot. There is a deadline. */
  hymn: {
    step: 0.15,
    lead: notes(
      'G4 . . . C5 . . .  E5 . D5 . C5 . . .',
      'A4 . . . D5 . . .  F5 . E5 . D5 . . .',
      'B4 . . . E5 . . .  G5 . F5 . E5 . D5 .',
      'C5 . D5 . E5 . C5 .  D5 . . . . . . .',
      'G5 . . . E5 . . .  C5 . D5 . E5 . . .',
      'F5 . . . D5 . . .  B4 . C5 . D5 . . .',
      'E5 . . . C5 . . .  A4 . B4 . C5 . D5 .',
      'E5 . D5 . C5 . B4 .  C5 . . . . . . .',
    ),
    second: notes(
      'E4 G4 C5 G4 E4 G4 C5 G4  E4 G4 C5 G4 E4 G4 C5 G4',
      'F4 A4 D5 A4 F4 A4 D5 A4  F4 A4 D5 A4 F4 A4 D5 A4',
      'G4 B4 E5 B4 G4 B4 E5 B4  G4 B4 E5 B4 G4 B4 E5 B4',
      'A4 C5 E5 C5 A4 C5 E5 C5  G4 B4 D5 B4 G4 B4 D5 B4',
    ),
    bass: notes(
      'C3 . . . G2 . . .  C3 . . . G2 . . .',
      'D3 . . . A2 . . .  D3 . . . A2 . . .',
      'E3 . . . B2 . . .  E3 . . . B2 . . .',
      'A2 . . . E3 . . .  G2 . . . D3 . . .',
    ),
    drums: 'k...h.h.s...h.hh',
  },

  boss: {
    step: 0.115,
    lead: notes(
      'E4 . E4 F4 . E4 . .  E4 . E4 G4 . F4 . .',
      'E4 . E4 F4 . E4 . .  A#4 . A4 . F4 . D#4 .',
      'E5 . . D#5 . . D5 .  . C#5 . . C5 . B4 .',
      'A#4 . . B4 . . C5 .  . B4 . A#4 . A4 . D#4',
    ),
    bass: notes(
      'E2 E2 . E2 E2 . E2 E2  . E2 E2 . E2 . F2 .',
      'E2 E2 . E2 E2 . E2 E2  . A#2 . A2 . F2 . D#2',
    ),
    drums: 'k.h.s.hkk.h.s.ss',
  },

  tally: {
    step: 0.12,
    once: true,
    lead: notes('C5 . C5 . E5 . G5 .  . E5 . G5 . . . .', 'C5 . . . . . . .'),
    second: notes('E4 . E4 . G4 . C5 .  . G4 . B4 . . . .', 'E4 . . . . . . .'),
    bass: notes('C3 . G2 . C3 . G2 .  C3 . G2 . G2 . . .', 'C3 . . . . . . .'),
    drums: 'k.h.s.h.k.h.s...k.......',
  },

  lullaby: {
    step: 0.3,
    slow: 1.6,
    lead: notes('E5 . D5 . C5 . . .  D5 . C5 . A4 . . .', 'C5 . A4 . G4 . . .  . . . . . . . .'),
    bass: notes('C3 . . . G2 . . .  F2 . . . G2 . . .'),
  },
};
