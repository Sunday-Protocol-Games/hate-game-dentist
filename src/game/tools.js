// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { TOOLS } from './rules.js';

/** The angle from one way to another, the short way round. */
export function angleBetween(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/** Everybody in front of him within `cone`, nearest first, that he could hit from here. */
function inFront({ player, plan, angels }, { reach, cone }, angle, forgiving) {
  return angels
    .filter((angel) => angel.canBeStamped)
    .map((angel) => {
      const distance = Math.hypot(angel.x - player.x, angel.y - player.y);
      const off = Math.abs(angleBetween(angle, Math.atan2(angel.y - player.y, angel.x - player.x)));
      return { angel, distance, off: off - Math.atan2(angel.radius, distance) };
    })
    .filter(({ distance, off }) => distance - 0.3 <= reach && off <= cone + forgiving)
    .filter(({ angel }) => plan.sees(player, angel))
    .sort((a, b) => a.distance - b.distance);
}

/** What each tool does when he uses it. `floor` is where it happens. */
const USES = {
  stamp: hitFirst,
  stapler: hitFirst,

  punch(floor, tool, angle, forgiving) {
    let hits = 0;
    for (let hole = 0; hole < tool.holes; hole++) {
      const spread = (hole - (tool.holes - 1) / 2) * 0.09;
      hits += hitFirst(floor, tool, angle + spread, forgiving);
    }
    return hits;
  },

  blower(floor, tool, angle, forgiving) {
    const { player } = floor;
    const blown = inFront(floor, tool, angle, forgiving);
    for (const { angel } of blown) {
      angel.push(angel.x - player.x, angel.y - player.y, tool.push);
      angel.take(tool.damage, floor);
    }
    // Whatever was on its way to him goes back to whoever sent it.
    for (const paper of floor.papers) {
      const away = Math.atan2(paper.y - player.y, paper.x - player.x);
      const near = Math.hypot(paper.x - player.x, paper.y - player.y) < tool.reach;
      if (!paper.returned && near && Math.abs(angleBetween(angle, away)) < tool.cone + 0.2) {
        Object.assign(paper, { returned: true, speedX: -paper.speedX, speedY: -paper.speedY });
      }
    }
    return blown.length;
  },

  /** Everybody who can see it has to fill it in. */
  form(floor, tool) {
    const readers = inFront(floor, tool, floor.player.angle, 0);
    for (const { angel } of readers) angel.take(tool.damage, floor);
    floor.papers.length = 0;
    return readers.length;
  },
};

function hitFirst(floor, tool, angle, forgiving) {
  const [first] = inFront(floor, tool, angle, forgiving);
  first?.angel.take(tool.damage, floor);
  return first ? 1 : 0;
}

/** Uses whatever he is holding. `forgiving` widens the aim, for a thumb on glass. */
export function useTool(floor, forgiving = 0) {
  const { player } = floor;
  if (player.waits > 0) return;
  if (!player.has(player.tool)) {
    player.tool = player.bestTool();
    player.waits = 0.25;
    return;
  }
  const name = player.tool;
  const tool = TOOLS[name];
  player.waits = tool.wait;
  player.used = 0;
  if (name === 'form') player.forms--;
  else if (!player.endless) player.staples -= tool.uses;

  const shake = player.isWired ? floor.shake() : 0;
  const hits = USES[name](floor, tool, player.angle + shake, forgiving);
  floor.happen(name);
  if (hits && name === 'stamp') floor.happen('stamped');
  floor.makeNoise();
  if (!player.has(name)) player.tool = player.bestTool();
}
