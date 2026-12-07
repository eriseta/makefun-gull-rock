// main.js — the game's boot and frame loop: the canvas and its letterbox, the mouse and
// keyboard, Mina's walking (she goes to what you clicked, then acts), and the drawing order —
// scene, cat, keeper, goal banner, dialogue, inventory strip, and the cursor that names what
// answers back. The rules of the room are in puzzles.js; the words are in story.js.

import { createState, goalKey } from './state.js';
import { drawScene, SCENE_W, SCENE_H } from './paint.js';
import { drawMina, drawPesto } from './actors.js';
import { Dialogue } from './dialogue.js';
import { drawInventory, itemAt, ITEMS, STRIP_Y } from './inventory.js';
import { HOTSPOTS, hotspotAt, interact, useSelectedOn } from './puzzles.js';
import { GOALS, OPENING } from './story.js';
import { stageShot } from './shots.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = { state: createState(), dialogue: new Dialogue() };
// Exposed for the maker's own play-tests (and harmless in play).
window.__gullrock = game;

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot, game);
else game.dialogue.say(OPENING);

// ---- view: the scene is 1280x800, letterboxed into whatever window it is given ----

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / SCENE_W, canvas.height / SCENE_H);
  view = { scale, ox: (canvas.width - SCENE_W * scale) / 2, oy: (canvas.height - SCENE_H * scale) / 2 };
}
window.addEventListener('resize', resize);
resize();

function toScene(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

// ---- walking ----

const WALK_SPEED = 300;
function walkTo(x, pending) {
  const m = game.state.mina;
  m.targetX = Math.max(56, Math.min(SCENE_W - 56, x));
  m.face = m.targetX >= m.x ? 1 : -1;
  m.pending = pending;
  m.walking = Math.abs(m.targetX - m.x) > 6;
  if (!m.walking && pending) {
    m.pending = null;
    pending();
  }
}

function updateWalk(dt) {
  const m = game.state.mina;
  if (!m.walking) return;
  const dx = m.targetX - m.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    m.x = m.targetX;
    m.walking = false;
    const pending = m.pending;
    m.pending = null;
    if (pending) pending();
  } else {
    m.x += Math.sign(dx) * step;
    m.stepPhase += dt * 11;
  }
}

// ---- input ----

canvas.addEventListener('mousemove', (event) => {
  const p = toScene(event.clientX, event.clientY);
  game.state.mouse = { x: p.x, y: p.y, inside: true };
});
canvas.addEventListener('mouseleave', () => {
  game.state.mouse.inside = false;
  game.state.hover = null;
});

canvas.addEventListener('click', (event) => {
  const { state, dialogue } = game;
  const p = toScene(event.clientX, event.clientY);
  sfx.click();
  if (state.ended && !dialogue.active) {
    const b = state.endButton;
    if (b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) restart();
    return;
  }
  if (dialogue.active) {
    dialogue.advance();
    return;
  }
  if (p.y >= STRIP_Y) {
    const id = itemAt(state, p.x, p.y);
    if (id) {
      state.selected = state.selected === id ? null : id;
      if (state.selected) sfx.take();
    }
    return;
  }
  const spot = hotspotAt(p.x, p.y);
  if (!spot) {
    if (p.y > 480) walkTo(p.x, null);
    return;
  }
  walkTo(spot.standX, () => {
    if (state.selected) useSelectedOn(game, spot);
    else interact(game, spot);
  });
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  game.state.selected = null;
});
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    if (game.dialogue.active) game.dialogue.advance();
  }
  if (event.code === 'Escape') game.state.selected = null;
});

function restart() {
  game.state = createState();
  game.dialogue = new Dialogue();
  game.dialogue.say(OPENING);
  window.__gullrock = game;
}

// ---- drawing ----

function drawGoalBanner(c) {
  const text = GOALS[goalKey(game.state)];
  c.font = '600 17px Georgia, serif';
  const w = c.measureText(text).width + 44;
  c.fillStyle = 'rgba(14,16,26,0.78)';
  c.beginPath(); c.roundRect((SCENE_W - w) / 2, 14, w, 34, 17); c.fill();
  c.strokeStyle = 'rgba(201,168,106,0.7)';
  c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#e9d9ae';
  c.textAlign = 'center';
  c.fillText(text, SCENE_W / 2, 37);
  c.textAlign = 'left';
}

function drawHover(c) {
  const { state } = game;
  if (!state.hover || game.dialogue.active) return;
  const spot = HOTSPOTS.find((s) => s.id === state.hover);
  if (!spot) return;
  c.save();
  c.strokeStyle = 'rgba(255,216,115,0.9)';
  c.fillStyle = 'rgba(255,216,115,0.10)';
  c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(spot.x, spot.y, spot.w, spot.h, 10); c.fill(); c.stroke();
  c.restore();
}

function drawCursor(c) {
  const { state } = game;
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  let label = null;
  if (!game.dialogue.active && !state.ended) {
    if (y >= STRIP_Y) {
      const id = itemAt(state, x, y);
      if (id) label = state.selected === id ? `Put back the ${ITEMS[id].name}` : `Take up the ${ITEMS[id].name}`;
    } else {
      const spot = hotspotAt(x, y);
      if (spot) label = state.selected ? `Use ${ITEMS[state.selected].name} on ${spot.name}` : `${spot.verb} ${spot.name}`;
    }
  }
  c.save();
  c.strokeStyle = '#ffd873';
  c.fillStyle = 'rgba(20,18,28,0.85)';
  c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(x, y, 1.8, 0, Math.PI * 2); c.fillStyle = '#ffd873'; c.fill();
  if (label) {
    c.font = '600 16px Georgia, serif';
    const w = c.measureText(label).width + 20;
    const lx = Math.max(8, Math.min(SCENE_W - w - 8, x - w / 2));
    const ly = y < 60 ? y + 18 : y - 44;
    c.fillStyle = 'rgba(20,18,28,0.88)';
    c.beginPath(); c.roundRect(lx, ly, w, 26, 8); c.fill();
    c.fillStyle = '#ffe9b0';
    c.textAlign = 'center';
    c.fillText(label, lx + w / 2, ly + 18);
    c.textAlign = 'left';
  }
  c.restore();
}

function drawEndCard(c) {
  const { state } = game;
  if (!state.ended || game.dialogue.active) return;
  c.save();
  c.fillStyle = 'rgba(6,6,14,0.55)';
  c.fillRect(0, 0, SCENE_W, SCENE_H);
  c.fillStyle = '#f3e9d2';
  c.strokeStyle = '#c9a86a';
  c.lineWidth = 2;
  const x = 390, y = 218, w = 500, h = 264;
  c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); c.stroke();
  c.fillStyle = '#54401d';
  c.textAlign = 'center';
  c.font = '700 40px Georgia, serif';
  c.fillText('THE END', SCENE_W / 2, y + 66);
  c.font = '20px Georgia, serif';
  c.fillStyle = '#3c2a1a';
  c.fillText('Gull Rock shines again, and the mail boat', SCENE_W / 2, y + 116);
  c.fillText('passes the rocks safe and sound.', SCENE_W / 2, y + 144);
  c.font = 'italic 18px Georgia, serif';
  c.fillText('— with one extremely helpful cat —', SCENE_W / 2, y + 182);
  const b = { x: SCENE_W / 2 - 90, y: y + 200, w: 180, h: 44 };
  state.endButton = b;
  c.fillStyle = '#b8433a';
  c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 10); c.fill();
  c.fillStyle = '#fff6d8';
  c.font = '700 19px Georgia, serif';
  c.fillText('Play again', SCENE_W / 2, b.y + 29);
  c.textAlign = 'left';
  c.restore();
}

let lastStatus = '';
function draw(now) {
  const { state } = game;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  drawScene(ctx, state, state.time);
  drawHover(ctx);
  drawPesto(ctx, state, state.time);
  drawMina(ctx, state, state.time);
  drawGoalBanner(ctx);
  game.dialogue.draw(ctx, SCENE_W);
  drawInventory(ctx, state, SCENE_W);
  drawEndCard(ctx);
  drawCursor(ctx);
  const spot = state.hover ? HOTSPOTS.find((s) => s.id === state.hover) : null;
  const text = spot ? `${spot.verb} ${spot.name}` : '';
  if (text !== lastStatus) {
    lastStatus = text;
    status.textContent = text;
  }
}

// ---- the loop ----

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  const { state } = game;
  state.time += dt;
  if (state.flags.lampLit) state.beamAngle += dt * 0.8;
  // Hover follows the mouse while Mina is free to act.
  if (!game.dialogue.active && state.mouse.inside && state.mouse.y < STRIP_Y) {
    const spot = hotspotAt(state.mouse.x, state.mouse.y);
    state.hover = spot ? spot.id : null;
  } else {
    state.hover = null;
  }
  updateWalk(dt);
  game.dialogue.update(dt);
  draw(nowMs);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
