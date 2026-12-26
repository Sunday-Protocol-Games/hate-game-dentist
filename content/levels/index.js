// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

import exactChange from './exact-change.js';
import noManLeftOnHold from './no-man-left-on-hold.js';
import theDependent from './the-dependent.js';

// The letters of a floor plan:
//
//   # W V  walls, in the three patterns of the episode      @  where he comes in
//   Q      a wall with a poster on it, in reading order     .  floor
//   ?      a wall that isn't one                            ~  a waxed floor
//   D      a door      P Y B  one that wants a copy         > < ^ v  a belt, and which way
//   X      the lift    Z  the other lift    N  a bell, or a window that takes money
//
//   a  auditor   i  intern   k  consultant   m  compliance   S R A  somebody's boss
//   c  coffee    o  donut    e  energy drink d  decaf        s z  staples, and a box of them
//   f  Form 27-B p y b  the pink, yellow and blue copies     2 3 4  a stapler, a punch, a blower
//   $  a pen     g  a mug    *  a gold star                  r  a chair with wheels
//   t  desk   n  plant   h  water cooler   x  cabinet   q  post   u  somebody   T  the printer

export const episodes = [exactChange, noManLeftOnHold, theDependent];
