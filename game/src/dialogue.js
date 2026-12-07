// dialogue.js — the dialogue line at the bottom of the scene: a queue of spoken lines, each with
// its speaker, a typewriter reveal, and click (or Space) to hurry it along or move to the next.
// While a line is up, the scene waits: clicks talk to the dialogue, not to the room.

import { CAT } from './story.js';

const BOX_Y = 592;
const BOX_H = 104;

export class Dialogue {
  constructor() {
    this.queue = [];
    this.current = null;
    this.shown = 0;       // characters revealed of the current line
    this.onDone = null;   // runs once, when the last queued line is dismissed
  }

  get active() {
    return this.current !== null;
  }

  /** Queue lines; `onDone` runs after the last one is clicked through. */
  say(lines, onDone = null) {
    for (const line of lines) this.queue.push(line);
    if (onDone) this.onDone = onDone;
    if (!this.current) this.next();
  }

  next() {
    this.current = this.queue.length > 0 ? this.queue.shift() : null;
    this.shown = 0;
    if (!this.current && this.onDone) {
      const done = this.onDone;
      this.onDone = null;
      done();
    }
  }

  /** A click while talking: finish the line at once, or move on to the next. */
  advance() {
    if (!this.current) return;
    if (this.shown < this.current.text.length) this.shown = this.current.text.length;
    else this.next();
  }

  update(dt) {
    if (this.current && this.shown < this.current.text.length) {
      this.shown = Math.min(this.current.text.length, this.shown + dt * 55);
    }
  }

  draw(ctx, width) {
    if (!this.current) return;
    ctx.save();
    ctx.fillStyle = 'rgba(16,14,24,0.88)';
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(90, BOX_Y, width - 180, BOX_H, 12); ctx.fill(); ctx.stroke();

    const isCat = this.current.who === CAT;
    ctx.font = '700 17px Georgia, serif';
    ctx.fillStyle = isCat ? '#ffb35c' : '#8fd0ff';
    ctx.textAlign = 'left';
    ctx.fillText(this.current.who.toUpperCase(), 118, BOX_Y + 30);

    ctx.font = '21px Georgia, serif';
    ctx.fillStyle = '#f3e9d2';
    wrapText(ctx, this.current.text.slice(0, Math.floor(this.shown)), 118, BOX_Y + 60, width - 250, 26);

    if (this.shown >= this.current.text.length) {
      ctx.font = '15px Georgia, serif';
      ctx.fillStyle = 'rgba(243,233,210,0.65)';
      ctx.textAlign = 'right';
      ctx.fillText('click ▸', width - 118, BOX_Y + BOX_H - 12);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  }
}

/** Draw `text` wrapped to `maxWidth`, starting at (x, y), one `lineHeight` per row. */
export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      ctx.fillText(line, x, y + row * lineHeight);
      line = word;
      row += 1;
    } else {
      line = trial;
    }
  }
  if (line !== '') ctx.fillText(line, x, y + row * lineHeight);
}
