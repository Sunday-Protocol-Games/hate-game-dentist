# How it works

In the early 1990s, home computers couldn't draw a building in three dimensions while you walked through it. A few games
looked as if they did. The trick is that the building isn't in three dimensions at all: it's a flat floor plan, and the
picture is 320 narrow strips. This is a guide to that trick, and to the parts around it.

## 1. A building made of letters

A floor is a list of rows, in [`content/levels/`](../content/levels/):

```js
'#@..q......D..u......#.$..?.e*.#',
```

`#` is a wall, `@` is where he comes in, `D` is a door, `u` is somebody behind a counter, and `?` is a wall that isn't one.
[`src/game/plan.js`](../src/game/plan.js) turns each letter into a cell, and answers questions such as "could somebody stand
here?" Every wall fills a whole square. That sounds like a limitation, and it's the reason that the rest is fast.

## 2. One column at a time

The screen is 320 columns wide. For each of them, [`src/picture/raycaster.js`](../src/picture/raycaster.js) sends a straight
line out from his eyes across the floor plan, until it meets a wall:

```
  # # # # # # # #
  # . . . . / . #
  # . . . / . . #
  # . . / . . . #
  # . @ . . . . #
  # # # # # # # #
```

Then it draws that column of the wall. The farther the line went, the shorter the wall:

```js
const height = FOCUS / hit.distance;
```

That one division is the whole of the perspective.

Finding the wall is quick, because walls only stand on the lines between squares. `castRay()` never has to creep along in
small steps. It jumps from one line to the next, asking "is that a wall?" at each, and usually needs a dozen or so
questions.

There is one trap. If each column used the true distance from his eyes, a flat wall would bulge toward him, because its
edges really are farther away than its middle. So the distance is measured straight ahead, and not along the line.

## 3. Doors, floors and angels

**A door** stands in the middle of its square. When a line reaches one, it goes half a square farther. If the door has slid
far enough to one side, the line misses it, and goes on into the next room.

**The floor and the ceiling** are drawn in rows. Everything in a row is equally far away, so the distance is worked out once,
and then it's a walk across the floor plan in 320 equal steps.

**Whatever stands on the floor** is flat, and always turns to face him. Each angel is drawn from the farthest to the
nearest. A list of how far away the wall is in each column says which parts of it are hidden.

## 4. Pictures without pictures

There are no image files. The artists in [`content/art/`](../content/art/) are functions, which draw with curves:

```js
art.path('M24 38H40L38 61H26Z', '#f4efe4'); // a paper cup
```

[`src/picture/squares.js`](../src/picture/squares.js) draws each picture six times too large, shrinks it to 64 squares, and
rounds off the colors. It happens when something is first seen, and is too quick to notice.

The first version rounded red, green and blue apart, and turned the gray walls pink. Now it rounds the brightness, and
changes all three by the same amount.

## 5. The rules

[`src/game/floor.js`](../src/game/floor.js) is one floor of the building, sixty ticks a second. It knows nothing about a
screen, so a test can play it without one.

An angel that can see him walks at him. One that can't needs a way round, so `stepsTo()` floods the floor plan with numbers:
0 where he stands, 1 beside that, and so on. Every angel in the building uses the same numbers, and only has to step to the
lowest one next to it.

The three bosses are in [`bosses.js`](../src/game/bosses.js). Each has a rule that has to be understood before a stapler is
any use. All of them have the same few methods, so the floor doesn't need to know which one is in the room.

## 6. Making sure that it can be won

It's easy to draw a floor whose key is behind the door that it opens. [`test/plan.test.js`](../test/plan.test.js) explores
each of the 21, picking up copies as it finds them, and fails if the lift, a bell or a locked door can't be reached. It
found that the second episode had no way to its secret floor.

Then [a bot](../test/bot.js) plays the whole game on all three settings, which takes three seconds. It walks the shortest
way, turns no faster than a person could, and is slow to notice things. It taught us two things: that a boss threw notices
faster than anybody could answer them, and that a bot can be carried round and round by a conveyor belt for five minutes
without minding.

## 7. The glass

The picture is ready when it's 320 squares by 240. [`src/glass/`](../src/glass/) then shows it on a television from the
same years: a bulge, lines, colors that don't quite meet, and a little glow. It holds still for anybody whose computer asks
for less motion, and there is a switch that turns it off.
