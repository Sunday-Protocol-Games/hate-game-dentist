// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { eachBlock, LETTER_WIDTH } from './letters.js';

export const WIDTH = 320;
export const HEIGHT = 240;

/** `#rrggbb` as the number that the screen's memory wants, which is backwards. */
export function ink(hex) {
  const value = parseInt(hex.slice(1), 16);
  return ((255 << 24) | ((value & 255) << 16) | (value & 0xff00) | (value >> 16)) >>> 0;
}

/** `light` goes from 0 to 256. Red and blue are done together, because there's room. */
export function shade(color, light) {
  const redAndBlue = (((color & 0xff00ff) * light) >>> 8) & 0xff00ff;
  const green = (((color & 0xff00) * light) >>> 8) & 0xff00;
  return (0xff000000 | redAndBlue | green) >>> 0;
}

/** Draws on the screen's memory: 320 by 240 squares, one number for each. */
export class Pen {
  constructor() {
    this.image = new ImageData(WIDTH, HEIGHT);
    this.memory = new Uint32Array(this.image.data.buffer);
  }

  clear(color = '#000000') {
    this.memory.fill(ink(color));
  }

  box(x, y, width, height, color) {
    const value = typeof color === 'number' ? color : ink(color);
    const left = Math.max(0, Math.round(x));
    const right = Math.min(WIDTH, Math.round(x + width));
    const bottom = Math.min(HEIGHT, Math.round(y + height));
    for (let row = Math.max(0, Math.round(y)); row < bottom; row++) {
      this.memory.fill(value, row * WIDTH + left, row * WIDTH + Math.max(left, right));
    }
  }

  /** A panel that is pressed in, or stands out. */
  panel(x, y, width, height, [face, light, dark], pressed = false) {
    this.box(x, y, width, height, pressed ? dark : light);
    this.box(x + 1, y + 1, width - 1, height - 1, pressed ? light : dark);
    this.box(x + 1, y + 1, width - 2, height - 2, face);
  }

  dim(x, y, width, height, light) {
    for (let row = Math.max(0, y); row < Math.min(HEIGHT, y + height); row++) {
      for (let column = Math.max(0, x); column < Math.min(WIDTH, x + width); column++) {
        const at = row * WIDTH + column;
        this.memory[at] = shade(this.memory[at], light);
      }
    }
  }

  text(text, x, y, color, size = 1) {
    eachBlock(text, (column, row) => {
      this.box(x + column * size, y + row * size, size, size, color);
    });
  }

  centered(text, y, color, size = 1, middle = WIDTH / 2) {
    this.text(
      text,
      Math.round(middle - ((text.length * LETTER_WIDTH - 1) * size) / 2),
      y,
      color,
      size,
    );
  }

  /** `picture` is what toSquares() returns. */
  picture(picture, x, y, size = 1, light = 256) {
    const { width, height, colors } = picture;
    const left = Math.round(x);
    const top = Math.round(y);
    const across = Math.round(width * size);
    const down = Math.round(height * size);
    for (let row = Math.max(0, -top); row < Math.min(down, HEIGHT - top); row++) {
      const from = Math.floor(row / size) * width;
      for (let column = Math.max(0, -left); column < Math.min(across, WIDTH - left); column++) {
        const color = colors[from + Math.floor(column / size)];
        if (!color) continue;
        this.memory[(top + row) * WIDTH + left + column] =
          light === 256 ? color : shade(color, light);
      }
    }
  }
}
