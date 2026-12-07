// paint.js — the painted scene: the lamp room of Gull Rock lighthouse at dusk, drawn fresh every
// frame from shapes and gradients, with a grain pass so flat colour reads as paint. Everything
// the player sees that is not a character lives here: the storm window and the sea beyond it, the
// great lamp, the oil cabinet, Mina's coat on its hook, the table, the rug, and the room itself.

export const SCENE_W = 1280;
export const SCENE_H = 800;
export const FLOOR_Y = 560;   // where the back wall meets the floorboards

// A deterministic little random source, so the grain and the rain are the same on every machine.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let grainPattern = null;
/** A reusable speckle pattern, painted once, that gives the room its gouache grain. */
function grain(ctx) {
  if (grainPattern) return grainPattern;
  const tile = document.createElement('canvas');
  tile.width = 128; tile.height = 128;
  const t = tile.getContext('2d');
  const rnd = seededRandom(20261207);
  for (let i = 0; i < 900; i += 1) {
    const v = Math.floor(rnd() * 255);
    t.fillStyle = `rgba(${v},${v},${v},${rnd() * 0.05})`;
    t.fillRect(rnd() * 128, rnd() * 128, 1.6, 1.6);
  }
  grainPattern = ctx.createPattern(tile, 'repeat');
  return grainPattern;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** The whole room and everything bolted down in it. `t` is seconds since the game started. */
export function drawScene(ctx, state, t) {
  drawRoom(ctx, state, t);
  drawWindow(ctx, state, t);
  drawCoat(ctx, state);
  drawGreatLamp(ctx, state, t);
  drawCabinet(ctx, state);
  drawTable(ctx, state);
  drawRug(ctx);
  // Paint grain and a soft vignette over the room (not over the actors, drawn later).
  ctx.fillStyle = grain(ctx);
  ctx.fillRect(0, 0, SCENE_W, FLOOR_Y + 150);
  const v = ctx.createRadialGradient(640, 380, 340, 640, 400, 880);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(5,4,12,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function drawRoom(ctx, state, t) {
  // Back wall: deep teal-green boards, warmer where the (future) lamplight will fall.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#1d3038');
  wall.addColorStop(0.7, '#274550');
  wall.addColorStop(1, '#2e4a52');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let x = 40; x < SCENE_W; x += 86) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 10, FLOOR_Y); ctx.stroke();
  }
  // A picture rail and a framed chart of the coast.
  ctx.fillStyle = '#101c22';
  ctx.fillRect(0, 64, SCENE_W, 6);
  ctx.fillStyle = '#c9b083';
  roundRect(ctx, 872, 96, 128, 92, 4); ctx.fill();
  ctx.fillStyle = '#e7dcc0';
  ctx.fillRect(880, 104, 112, 76);
  ctx.strokeStyle = '#7d94a6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(884, 158); ctx.bezierCurveTo(920, 128, 950, 168, 988, 132); ctx.stroke();
  ctx.fillStyle = '#b8433a';
  ctx.beginPath(); ctx.arc(952, 138, 5, 0, Math.PI * 2); ctx.fill();

  // Floorboards running away from the wall.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, 706);
  floor.addColorStop(0, '#5d422a');
  floor.addColorStop(1, '#3c2a1a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, SCENE_W, 146);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const y = FLOOR_Y + 8 + i * 17;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_W, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,90,0.05)';
  ctx.fillRect(0, FLOOR_Y, SCENE_W, 10);
}

function drawWindow(ctx, state, t) {
  const x = 236, y = 84, w = 248, h = 244;
  // The sea and sky beyond the glass: slate blue, a paler horizon, the mail boat feeling along.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#33465e');
  sky.addColorStop(0.55, '#5a7186');
  sky.addColorStop(0.56, '#77879a');
  sky.addColorStop(1, '#3d5266');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Waves.
  ctx.strokeStyle = 'rgba(230,238,244,0.5)';
  ctx.lineWidth = 2;
  const rnd = seededRandom(7);
  for (let i = 0; i < 22; i += 1) {
    const wy = y + 150 + rnd() * 84;
    const wx = x + rnd() * (w - 34);
    const ph = Math.sin(t * 1.4 + i * 1.7) * 3;
    ctx.beginPath(); ctx.moveTo(wx, wy + ph); ctx.quadraticCurveTo(wx + 9, wy - 4 + ph, wx + 20, wy + ph); ctx.stroke();
  }
  // The mail boat: a dark hull, one warm window, moving very slowly left to right and back.
  const boatX = x + 30 + (Math.sin(t * 0.05) * 0.5 + 0.5) * (w - 110);
  const boatY = y + 138 + Math.sin(t * 0.9) * 2;
  ctx.fillStyle = '#141a26';
  ctx.beginPath();
  ctx.moveTo(boatX, boatY); ctx.lineTo(boatX + 58, boatY); ctx.lineTo(boatX + 48, boatY + 12); ctx.lineTo(boatX + 8, boatY + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(boatX + 22, boatY - 12, 16, 12);
  ctx.fillStyle = state.flags.lampLit ? '#ffd873' : '#c8d6e2';
  ctx.fillRect(boatX + 27, boatY - 9, 6, 6);
  // Rocks in the foreground of the view — the danger, drawn sharp.
  ctx.fillStyle = '#232c3a';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x + 40, y + h - 44); ctx.lineTo(x + 74, y + h - 18);
  ctx.lineTo(x + 110, y + h - 52); ctx.lineTo(x + 150, y + h); ctx.closePath(); ctx.fill();
  // Rain on the glass: quick diagonal streaks.
  ctx.strokeStyle = 'rgba(210,225,238,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 16; i += 1) {
    const rx = x + ((i * 67 + Math.floor(t * 260)) % w);
    const ry = y + ((i * 41 + Math.floor(t * 390)) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
  }
  // Frame and crossbars.
  ctx.strokeStyle = '#0f171c';
  ctx.lineWidth = 12;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + h - 14); ctx.lineTo(x + w * 0.44, y + 12); ctx.lineTo(x + w * 0.6, y + 12); ctx.lineTo(x + 30, y + h - 14);
  ctx.closePath(); ctx.fill();
}

function drawCoat(ctx, state) {
  // Hook and Mina's yellow storm coat, left wall. The pocket bulges until the key is taken.
  ctx.fillStyle = '#0f171c';
  ctx.fillRect(96, 158, 74, 10);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(158, 163, 6, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(90, 168, 180, 440);
  g.addColorStop(0, '#d9a83e');
  g.addColorStop(1, '#b07f24');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(118, 170);
  ctx.bezierCurveTo(96, 240, 88, 330, 92, 428);
  ctx.lineTo(176, 428);
  ctx.bezierCurveTo(180, 330, 172, 240, 152, 170);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,10,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(135, 176); ctx.lineTo(135, 420); ctx.stroke();
  // The pocket, and the key's tell-tale bulge while it is still inside.
  ctx.fillStyle = '#a8741f';
  roundRect(ctx, 140, 318, 34, 42, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,10,0.7)';
  ctx.stroke();
  if (!state.flags.hasKey) {
    ctx.fillStyle = 'rgba(90,58,10,0.35)';
    ctx.beginPath(); ctx.ellipse(157, 339, 13, 16, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(100, 200, 12, 210);
}

function drawGreatLamp(ctx, state, t) {
  const cx = 685;
  // Brass pedestal and gallery.
  ctx.fillStyle = '#6d5326';
  ctx.fillRect(cx - 92, 452, 184, 16);
  ctx.fillStyle = '#8a6a34';
  ctx.beginPath();
  ctx.moveTo(cx - 58, 452); ctx.lineTo(cx + 58, 452); ctx.lineTo(cx + 34, 372); ctx.lineTo(cx - 34, 372);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#54401d';
  ctx.fillRect(cx - 40, 386, 80, 10);
  // The oil tank at the base of the lens — its gauge fills when the lamp is filled.
  ctx.fillStyle = '#3d4a5a';
  roundRect(ctx, cx - 30, 402, 60, 48, 6); ctx.fill();
  ctx.fillStyle = state.flags.lampFilled ? '#e8a33c' : '#222a33';
  roundRect(ctx, cx - 22, 410, 44, 32, 4); ctx.fill();
  // The lens: concentric glass rings around the burner.
  const lit = state.flags.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 268, 10, cx, 268, 260);
    glow.addColorStop(0, 'rgba(255,214,110,0.85)');
    glow.addColorStop(0.35, 'rgba(255,180,70,0.35)');
    glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 270, 0, 540, 540);
    // The sweeping beam, out through the room's fourth wall, toward the player and the sea.
    ctx.save();
    ctx.translate(cx, 268);
    ctx.rotate(Math.sin(state.beamAngle) * 0.5);
    const beam = ctx.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, 'rgba(255,224,140,0.5)');
    beam.addColorStop(1, 'rgba(255,224,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(620, -86); ctx.lineTo(620, 86); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = lit ? 'rgba(255,240,200,0.92)' : 'rgba(168,196,214,0.30)';
  ctx.beginPath(); ctx.ellipse(cx, 268, 86, 104, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7d6430';
  ctx.lineWidth = 5;
  for (const rx of [30, 52, 74]) {
    ctx.beginPath(); ctx.ellipse(cx, 268, rx, rx * 1.22, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(cx, 268, 86, 104, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#54401d'; ctx.lineWidth = 7; ctx.stroke();
  // The burner and wick.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(cx - 13, 316, 26, 58);
  const flame = lit ? 1 + Math.sin(t * 11) * 0.12 : 0;
  if (lit) {
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.moveTo(cx, 316 - 44 * flame);
    ctx.bezierCurveTo(cx + 15, 316 - 16, cx + 10, 316, cx, 316);
    ctx.bezierCurveTo(cx - 10, 316, cx - 15, 316 - 16, cx, 316 - 44 * flame);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.ellipse(cx, 300, 5.5, 11 * flame, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#14141a';
    ctx.fillRect(cx - 4, 296, 8, 20);
  }
  // Cap and vent.
  ctx.fillStyle = '#54401d';
  ctx.beginPath();
  ctx.moveTo(cx - 96, 168); ctx.lineTo(cx + 96, 168); ctx.lineTo(cx + 40, 128); ctx.lineTo(cx - 40, 128);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(cx - 12, 104, 24, 26);
}

function drawCabinet(ctx, state) {
  const x = 1046, y = 286, w = 176, h = 272;
  ctx.fillStyle = '#4a3421';
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#5d422a';
  roundRect(ctx, x + 14, y + 16, w - 28, h - 32, 4); ctx.fill();
  if (state.flags.cabinetOpen) {
    // Open door, swung to the right, and the shelves inside.
    ctx.fillStyle = '#241a10';
    ctx.fillRect(x + 18, y + 20, w - 60, h - 40);
    ctx.strokeStyle = '#6d5326'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 18, y + 130); ctx.lineTo(x + w - 42, y + 130); ctx.stroke();
    if (!state.flags.hasOil) {
      // The oil can waiting on the top shelf, drawn small (its icon is in inventory.js).
      ctx.fillStyle = '#7d8fa3';
      ctx.fillRect(x + 56, y + 84, 40, 44);
      ctx.fillStyle = '#3d4a5a';
      ctx.fillRect(x + 88, y + 74, 16, 14);
    } else {
      ctx.fillStyle = '#8a6a44';
      ctx.beginPath(); ctx.ellipse(x + 76, y + 196, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5d422a';
      ctx.fillRect(x + 60, y + 176, 32, 16);
    }
    ctx.save();
    ctx.translate(x + w - 8, y + 10);
    ctx.rotate(0.5);
    ctx.fillStyle = '#4a3421';
    ctx.fillRect(0, 0, 26, h - 20);
    ctx.strokeStyle = '#2c1e12'; ctx.strokeRect(0, 0, 26, h - 20);
    ctx.restore();
  } else {
    // The hasp and padlock that want the brass key.
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(x + w / 2 - 8, y + 118, 16, 42);
    ctx.fillStyle = '#c9a86a';
    roundRect(ctx, x + w / 2 - 17, y + 148, 34, 30, 5); ctx.fill();
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 160, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + 160, 4, 9);
  }
  ctx.fillStyle = '#c9b083';
  ctx.font = '600 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', x + w / 2, y - 10);
  ctx.textAlign = 'left';
}

function drawTable(ctx, state) {
  const x = 268, y = 452;
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(x, y, 268, 18);
  ctx.fillStyle = '#3c2a1a';
  ctx.fillRect(x + 14, y + 18, 16, 104);
  ctx.fillRect(x + 238, y + 18, 16, 104);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(x, y, 268, 5);
  // The matchbox, until Mina takes it.
  if (!state.flags.hasMatches) {
    ctx.fillStyle = '#b8433a';
    ctx.fillRect(x + 36, y - 15, 58, 15);
    ctx.fillStyle = '#f3e3c2';
    ctx.fillRect(x + 36, y - 15, 58, 5);
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x + 52, y - 26, 5, 12);
    ctx.fillStyle = '#d94f3d';
    ctx.beginPath(); ctx.arc(x + 54, y - 27, 4, 0, Math.PI * 2); ctx.fill();
  }
  // The logbook: a heavy green ledger, always there to be read.
  ctx.fillStyle = '#274435';
  roundRect(ctx, x + 168, y - 20, 76, 20, 3); ctx.fill();
  ctx.fillStyle = '#e7dcc0';
  ctx.fillRect(x + 174, y - 17, 64, 14);
  ctx.strokeStyle = '#7d94a6'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 178, y - 11); ctx.lineTo(x + 234, y - 11); ctx.stroke();
  // A mug, for the keeper's cold tea.
  ctx.fillStyle = '#8a3324';
  roundRect(ctx, x + 116, y - 22, 30, 22, 4); ctx.fill();
  ctx.strokeStyle = '#8a3324'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 150, y - 11, 8, -1.2, 1.2); ctx.stroke();
}

function drawRug(ctx) {
  ctx.fillStyle = '#6e2f28';
  ctx.beginPath(); ctx.ellipse(905, 578, 128, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(905, 578, 106, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(905, 578, 74, 17, 0, 0, Math.PI * 2); ctx.stroke();
}
