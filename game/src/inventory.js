// inventory.js — the inventory strip along the bottom of the screen: what Mina carries, the
// little painted icons for each object, which one is in her hand, and the hit-testing the mouse
// uses. Items are drawn, not pictured: every icon is a few canvas shapes in drawItemIcon.

export const ITEMS = {
  key: { name: 'Brass Key', hint: 'It opens the oil cabinet.' },
  oilcan: { name: 'Oil Can', hint: 'Full of sharp-smelling paraffin.' },
  matches: { name: 'Matchbox', hint: 'Strike anywhere, it says.' },
};

export const STRIP_Y = 706;      // top of the inventory strip
export const SLOT = 66;          // one slot, square
export const SLOT_GAP = 12;
export const SLOT_X = 22;

/** The screen rectangle of the i-th inventory slot. */
export function slotRect(index) {
  return { x: SLOT_X + index * (SLOT + SLOT_GAP), y: STRIP_Y + 12, w: SLOT, h: SLOT };
}

/** The item id in the slot under (x, y), or null. */
export function itemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

/** Paint one item's icon centred at (cx, cy), about `s` pixels across. */
export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = Math.max(2, s / 16);
  if (id === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.18, s * 0.17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.06); ctx.lineTo(s * 0.34, s * 0.3);
    ctx.moveTo(s * 0.16, s * 0.12); ctx.lineTo(s * 0.3, s * 0.02);
    ctx.moveTo(s * 0.26, s * 0.22); ctx.lineTo(s * 0.4, s * 0.12);
    ctx.stroke();
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#7d8fa3';
    ctx.strokeStyle = '#3d4a5a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, s * 0.34); ctx.lineTo(-s * 0.28, -s * 0.1);
    ctx.quadraticCurveTo(-s * 0.28, -s * 0.3, -s * 0.05, -s * 0.3);
    ctx.lineTo(s * 0.12, -s * 0.3); ctx.lineTo(s * 0.3, -s * 0.44);
    ctx.lineTo(s * 0.36, -s * 0.36); ctx.lineTo(s * 0.2, -s * 0.16);
    ctx.lineTo(s * 0.24, s * 0.34); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.02, s * 0.02, s * 0.11, 0, Math.PI * 2);
    ctx.strokeStyle = '#e8b64c'; ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#b8433a';
    ctx.strokeStyle = '#5f231e';
    ctx.fillRect(-s * 0.36, -s * 0.16, s * 0.72, s * 0.34);
    ctx.strokeRect(-s * 0.36, -s * 0.16, s * 0.72, s * 0.34);
    ctx.fillStyle = '#f3e3c2';
    ctx.fillRect(-s * 0.36, -s * 0.16, s * 0.72, s * 0.11);
    ctx.fillStyle = '#7a4a21';
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillRect(i * s * 0.18 - s * 0.03, -s * 0.34, s * 0.06, s * 0.2);
      ctx.fillStyle = '#d94f3d';
      ctx.beginPath(); ctx.arc(i * s * 0.18, -s * 0.36, s * 0.055, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a4a21';
    }
  }
  ctx.restore();
}

/** Paint the whole strip: the wooden bar, the slots, the icons and the held item's name. */
export function drawInventory(ctx, state, width) {
  const g = ctx.createLinearGradient(0, STRIP_Y, 0, STRIP_Y + 94);
  g.addColorStop(0, '#4a3421');
  g.addColorStop(0.12, '#5d422a');
  g.addColorStop(1, '#33241a');
  ctx.fillStyle = g;
  ctx.fillRect(0, STRIP_Y, width, 94);
  ctx.fillStyle = '#8a6a44';
  ctx.fillRect(0, STRIP_Y, width, 3);

  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = 'rgba(217,195,154,0.75)';
  ctx.textAlign = 'right';
  ctx.fillText('INVENTORY', width - 24, STRIP_Y + 55);
  ctx.textAlign = 'left';

  for (let i = 0; i < Math.max(4, state.inventory.length); i += 1) {
    const r = slotRect(i);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(217,195,154,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.stroke();
    const id = state.inventory[i];
    if (id) {
      if (state.selected === id) {
        ctx.strokeStyle = '#ffd873';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10); ctx.stroke();
      }
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2, 44);
    }
  }

  ctx.textAlign = 'left';
  if (state.selected) {
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#ffd873';
    ctx.fillText(`Use ${ITEMS[state.selected].name} with…`, 420, STRIP_Y + 55);
  } else if (state.inventory.length > 0) {
    const last = state.inventory[state.inventory.length - 1];
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillStyle = 'rgba(230,214,175,0.85)';
    ctx.fillText(`${ITEMS[last].name} — ${ITEMS[last].hint}`, 420, STRIP_Y + 55);
  }
}
