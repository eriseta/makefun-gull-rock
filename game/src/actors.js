// actors.js — the two living things in the room: Mina the keeper, who walks to whatever the
// player clicks, and Pesto the cat, who mostly sleeps on the rug and remembers everything.
// Both are drawn from shapes with a clear silhouette: Mina by her yellow oilskin coat and red
// scarf, Pesto by his round orange bulk and striped tail.

/** Mina, standing or walking at state.mina.x, feet on the floor line state.mina.y. */
export function drawMina(ctx, state, t) {
  const m = state.mina;
  const x = m.x;
  const feet = m.y;
  const bob = m.walking ? Math.abs(Math.sin(m.stepPhase)) * 4 : Math.sin(t * 1.6) * 1.2;
  const top = feet - 148 + bob;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(m.face, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, feet + 4, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Legs and boots, scissoring while she walks.
  const stride = m.walking ? Math.sin(m.stepPhase) * 13 : 0;
  ctx.strokeStyle = '#26313d';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, feet - 52); ctx.lineTo(-6 + stride, feet - 6);
  ctx.moveTo(5, feet - 52); ctx.lineTo(7 - stride, feet - 6);
  ctx.stroke();
  ctx.fillStyle = '#191919';
  ctx.fillRect(-16 + stride, feet - 10, 20, 9);
  ctx.fillRect(-3 - stride, feet - 10, 20, 9);
  // The yellow oilskin coat, flaring to the knee.
  const coat = ctx.createLinearGradient(0, top + 30, 0, feet - 40);
  coat.addColorStop(0, '#e0ac3c');
  coat.addColorStop(1, '#b07f24');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-13, top + 34);
  ctx.bezierCurveTo(-24, feet - 70, -27, feet - 56, -29, feet - 42);
  ctx.lineTo(29, feet - 42);
  ctx.bezierCurveTo(27, feet - 62, 24, feet - 74, 13, top + 34);
  ctx.closePath(); ctx.fill();
  // Arm, swinging a little as she walks.
  ctx.strokeStyle = '#c1912c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(12, top + 44);
  ctx.lineTo(24, feet - 74 + (m.walking ? Math.sin(m.stepPhase) * 6 : 0));
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(25, feet - 70 + (m.walking ? Math.sin(m.stepPhase) * 6 : 0), 6, 0, Math.PI * 2); ctx.fill();
  // Head, hair bun, and the red scarf that reads across the room.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(0, top + 20, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2e1c';
  ctx.beginPath(); ctx.arc(0, top + 12, 15.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(11, top + 2, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#20242c';
  ctx.beginPath(); ctx.arc(6, top + 21, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8433a';
  ctx.beginPath();
  ctx.moveTo(-13, top + 32); ctx.lineTo(13, top + 32); ctx.lineTo(9, top + 44); ctx.lineTo(-9, top + 44);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, top + 40); ctx.lineTo(20, top + 58); ctx.lineTo(11, top + 60); ctx.lineTo(4, top + 44);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Pesto, asleep or awake on the rug at (872..972, ~612..652). He breathes; his tail keeps time. */
export function drawPesto(ctx, state, t) {
  const awake = state.flags.catTalks > 0 && !state.flags.lampLit;
  const breathe = Math.sin(t * 1.8) * 2;
  ctx.save();
  ctx.translate(905, 574);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 14, 56, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Tail, curled round the body, tip twitching.
  ctx.strokeStyle = '#c96f2e';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(38, 8);
  ctx.quadraticCurveTo(66, 6, 62 + Math.sin(t * 2.2) * 4, -14);
  ctx.stroke();
  ctx.strokeStyle = '#8a4a1c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(52, 2); ctx.lineTo(58, -2); ctx.stroke();
  // Body: one round orange loaf.
  ctx.fillStyle = '#d97c33';
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 26 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(138,74,28,0.6)';
  ctx.lineWidth = 4;
  for (const sx of [-24, -6, 14]) {
    ctx.beginPath(); ctx.moveTo(sx, -22); ctx.quadraticCurveTo(sx + 4, 0, sx, 20); ctx.stroke();
  }
  // Head, tucked at the front.
  ctx.fillStyle = '#e08a3e';
  ctx.beginPath(); ctx.arc(-40, -8, 19, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-54, -22); ctx.lineTo(-50, -36); ctx.lineTo(-40, -25);
  ctx.moveTo(-28, -25); ctx.lineTo(-22, -37); ctx.lineTo(-16, -23);
  ctx.closePath(); ctx.fill();
  // Face: closed eyes asleep, open and judging when spoken to.
  ctx.strokeStyle = '#5f3410';
  ctx.lineWidth = 2.2;
  if (awake) {
    ctx.fillStyle = '#2c4a22';
    ctx.beginPath(); ctx.ellipse(-46, -9, 3.4, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-33, -9, 3.4, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-50, -9); ctx.quadraticCurveTo(-46, -6, -42, -9);
    ctx.moveTo(-37, -9); ctx.quadraticCurveTo(-33, -6, -29, -9);
    ctx.stroke();
    // The occasional dreamt "z".
    const ph = (t % 4) / 4;
    if (ph < 0.6) {
      ctx.font = `700 ${10 + ph * 8}px Georgia, serif`;
      ctx.fillStyle = `rgba(230,220,200,${0.75 - ph})`;
      ctx.fillText('z', -52 + ph * 10, -38 - ph * 16);
    }
  }
  ctx.fillStyle = '#b85c50';
  ctx.beginPath(); ctx.moveTo(-41, -3); ctx.lineTo(-37, -3); ctx.lineTo(-39, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
