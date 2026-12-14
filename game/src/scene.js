// The sunny pier scene: sky, sea, boats, the boardwalk and everything alive in it.
// Pure canvas painting — every shape is drawn from code, no images are loaded.

export const W = 1280;
export const H = 720;
export const WATER_Y = 392;          // the surface line
export const PIER_X = 300;           // right edge of the boardwalk
export const ROD_TIP = { x: 356, y: 218 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, '#1d9bf0');
  g.addColorStop(0.55, '#57c7f7');
  g.addColorStop(1, '#c9f2ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y);

  // sun with rays, top right
  const sx = 1120, sy = 92;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(t * 0.05);
  ctx.fillStyle = 'rgba(255,214,64,0.5)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(52, -9); ctx.lineTo(96, 0); ctx.lineTo(52, 9);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 58);
  sg.addColorStop(0, '#fff9c4'); sg.addColorStop(0.7, '#ffd60a'); sg.addColorStop(1, '#ffb703');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, 54, 0, Math.PI * 2); ctx.fill();

  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  const clouds = [[180, 74, 1.1], [520, 52, 0.8], [830, 110, 1.25], [1060, 190, 0.7], [350, 150, 0.65]];
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + t * 9 * s) % (W + 260)) - 130;
    ctx.beginPath();
    ctx.ellipse(x, cy, 74 * s, 26 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 46 * s, cy + 8 * s, 48 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 50 * s, cy + 9 * s, 52 * s, 21 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 4 * s, cy - 18 * s, 46 * s, 24 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // gulls: two arcs flapping
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = ((i * 230 + t * (26 + i * 4)) % (W + 120)) - 60;
    const by = 66 + (i % 3) * 44 + Math.sin(t * 1.4 + i * 2.1) * 9;
    const flap = Math.sin(t * 7 + i * 1.7) * 9;
    ctx.beginPath();
    ctx.moveTo(bx - 17, by + flap);
    ctx.quadraticCurveTo(bx - 6, by - 8, bx, by);
    ctx.quadraticCurveTo(bx + 6, by - 8, bx + 17, by + flap);
    ctx.stroke();
  }

  // far islands with palms
  drawIsland(ctx, 905, WATER_Y, 1.0);
  drawIsland(ctx, 1185, WATER_Y, 0.62);
}

function drawIsland(ctx, cx, baseY, s) {
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 4, 150 * s, 34 * s, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4e3b2';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 6, 158 * s, 16 * s, 0, 0, Math.PI);
  ctx.fill();
  for (const dx of [-62, 8, 66]) {
    const px = cx + dx * s, py = baseY - 16 * s;
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + 8 * s, py - 34 * s, px + 20 * s, py - 52 * s);
    ctx.stroke();
    ctx.strokeStyle = '#1b9e57';
    ctx.lineWidth = 5 * s;
    for (let i = 0; i < 6; i++) {
      const a = -0.3 - i * 0.5;
      ctx.beginPath();
      ctx.moveTo(px + 20 * s, py - 52 * s);
      ctx.quadraticCurveTo(
        px + 20 * s + Math.cos(a) * 30 * s, py - 52 * s + Math.sin(a) * 22 * s - 8 * s,
        px + 20 * s + Math.cos(a) * 48 * s, py - 52 * s + Math.sin(a) * 34 * s + 12 * s);
      ctx.stroke();
    }
  }
}

export function drawBoats(ctx, t) {
  drawBoat(ctx, 700 + Math.sin(t * 0.22) * 26, WATER_Y - 6 + Math.sin(t * 1.3) * 3, 1, '#ef476f', '#ffd166');
  drawBoat(ctx, 1035 + Math.cos(t * 0.16) * 34, WATER_Y - 2 + Math.cos(t * 1.1) * 3, 0.72, '#118ab2', '#ffffff');
}

function drawBoat(ctx, x, y, s, hull, sail) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 16, 66, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(40, 20); ctx.lineTo(-40, 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-58, -6, 116, 7);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -74); ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(4, -72); ctx.lineTo(4, -12); ctx.lineTo(46, -12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-4, -66); ctx.lineTo(-4, -12); ctx.lineTo(-34, -12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ef476f';
  ctx.beginPath();
  ctx.moveTo(0, -74); ctx.lineTo(20, -68); ctx.lineTo(0, -62);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawWater(ctx, t) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, '#19c2d8');
  g.addColorStop(0.35, '#0e9bb5');
  g.addColorStop(0.75, '#0877a8');
  g.addColorStop(1, '#055a87');
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // sun glitter path
  ctx.fillStyle = 'rgba(255,240,170,0.5)';
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 12 + i * 12;
    const wob = Math.sin(t * 2.4 + i * 1.9) * 26;
    const len = 26 + (i % 5) * 14;
    rr(ctx, 1090 + wob - len / 2, y, len, 4, 2);
    ctx.fill();
  }
  // light rays under the surface
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 190 + Math.sin(t * 0.5 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 60, WATER_Y);
    ctx.lineTo(x + 150, H); ctx.lineTo(x + 30, H);
    ctx.closePath(); ctx.fill();
  }
  // rolling surface waves
  for (let row = 0; row < 3; row++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.55 - row * 0.16})`;
    ctx.lineWidth = 3 - row * 0.6;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = WATER_Y + 4 + row * 15 + Math.sin(x * 0.02 + t * 2.2 + row * 1.7) * 3.4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // sandy floor
  ctx.fillStyle = '#e9d8a6';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H - 26 - Math.sin(x * 0.008 + 2) * 12);
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
}

export function drawReef(ctx, t) {
  // seaweed clumps swaying
  const weeds = [380, 470, 620, 760, 905, 1040, 1180];
  for (let i = 0; i < weeds.length; i++) {
    const x = weeds[i];
    for (let b = 0; b < 4; b++) {
      const bx = x + (b - 1.5) * 11;
      const hgt = 66 + ((i * 37 + b * 23) % 52);
      const sway = Math.sin(t * 1.6 + i + b) * 13;
      ctx.strokeStyle = b % 2 ? '#0b8a4b' : '#12b76a';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, H - 22);
      ctx.quadraticCurveTo(bx + sway * 0.4, H - 22 - hgt * 0.6, bx + sway, H - 22 - hgt);
      ctx.stroke();
    }
  }
  // corals and rocks
  const corals = [[545, '#ff70a6'], [845, '#ff9770'], [1120, '#c77dff'], [665, '#ffd670']];
  for (const [x, colour] of corals) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath();
      ctx.moveTo(x, H - 24);
      ctx.quadraticCurveTo(x + b * 12, H - 52, x + b * 20, H - 66 - Math.abs(2 - Math.abs(b)) * 12);
      ctx.stroke();
    }
    ctx.fillStyle = colour;
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath();
      ctx.arc(x + b * 20, H - 68 - Math.abs(2 - Math.abs(b)) * 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#5b7a8c';
  for (const [x, s] of [[440, 1], [975, 1.3], [730, 0.8]]) {
    ctx.beginPath();
    ctx.ellipse(x, H - 26, 44 * s, 22 * s, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // rising bubbles
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i++) {
    const bx = 360 + ((i * 173) % 880) + Math.sin(t * 2 + i * 3) * 6;
    const by = H - 30 - ((t * (26 + (i % 4) * 9) + i * 67) % 290);
    ctx.beginPath();
    ctx.arc(bx, by, 2.4 + (i % 3) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// One fish, painted side-on. dir = 1 faces right, -1 faces left. size = half-length px.
export function drawFishShape(ctx, x, y, size, species, dir, wiggle, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(wiggle) * 0.07);
  const tailSwing = Math.sin(wiggle * 1.6) * size * 0.16;
  // tail fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.82, 0);
  ctx.lineTo(-size * 1.32, -size * 0.52 + tailSwing);
  ctx.lineTo(-size * 1.18, tailSwing * 0.6);
  ctx.lineTo(-size * 1.32, size * 0.52 + tailSwing);
  ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -size * 0.55, 0, size * 0.55);
  g.addColorStop(0, species.body);
  g.addColorStop(0.62, species.body);
  g.addColorStop(1, species.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.quadraticCurveTo(size * 0.45, -size * 0.58, -size * 0.3, -size * 0.42);
  ctx.quadraticCurveTo(-size * 0.95, -size * 0.2, -size * 0.92, 0);
  ctx.quadraticCurveTo(-size * 0.95, size * 0.2, -size * 0.3, size * 0.42);
  ctx.quadraticCurveTo(size * 0.45, size * 0.58, size, 0);
  ctx.fill();
  // stripes clipped to the body
  ctx.save();
  ctx.clip();
  ctx.fillStyle = species.stripe;
  ctx.globalAlpha = alpha * 0.85;
  for (let i = 0; i < 3; i++) {
    const sx = size * (0.42 - i * 0.42);
    ctx.beginPath();
    ctx.ellipse(sx, 0, size * 0.11, size * 0.6, 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(size * 0.25, -size * 0.44);
  ctx.quadraticCurveTo(-size * 0.1, -size * 0.85, -size * 0.45, -size * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size * 0.28, size * 0.18);
  ctx.quadraticCurveTo(size * 0.02, size * 0.62, -size * 0.24, size * 0.3);
  ctx.closePath(); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = Math.max(1.6, size * 0.045);
  ctx.beginPath();
  ctx.arc(size * 0.52, 0, size * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(size * 0.66, -size * 0.14, size * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(size * 0.7, -size * 0.14, size * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.arc(size * 0.94, size * 0.06, size * 0.1, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

export function drawPier(ctx, t, rodBend, held) {
  // posts into the water
  ctx.fillStyle = '#6d4423';
  for (const px of [36, 128, 220, 288]) ctx.fillRect(px, 356, 17, 250);
  ctx.fillStyle = 'rgba(0,60,90,0.35)';
  for (const px of [36, 128, 220, 288]) ctx.fillRect(px, WATER_Y, 17, 214);
  // deck planks
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#b07a45' : '#c08a52';
    ctx.fillRect(0, 338 + i * 3, PIER_X + 26, 3);
  }
  ctx.fillStyle = '#a06a38';
  ctx.fillRect(0, 330, PIER_X + 26, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 14; x < PIER_X + 20; x += 34) ctx.fillRect(x, 330, 3, 34);
  // railing posts + rope
  ctx.fillStyle = '#7a4a21';
  for (const px of [16, 92, 168]) ctx.fillRect(px, 272, 9, 62);
  ctx.strokeStyle = '#e9d8a6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(20, 282);
  ctx.quadraticCurveTo(58, 300, 96, 282);
  ctx.quadraticCurveTo(134, 300, 172, 282);
  ctx.stroke();

  // market cart with a striped canopy (the tackle shop)
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, 18, 262, 118, 58, 6); ctx.fill();
  ctx.fillStyle = '#5f3d17';
  ctx.beginPath(); ctx.arc(44, 330, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(112, 330, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(44, 330, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(112, 330, 6, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : '#ef476f';
    ctx.beginPath();
    ctx.moveTo(8 + i * 23, 232);
    ctx.lineTo(31 + i * 23, 232);
    ctx.lineTo(26 + i * 23, 262);
    ctx.lineTo(13 + i * 23, 262);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(24, 232, 6, 34);
  ctx.fillRect(126, 232, 6, 34);
  // crates of the day's fish + a bucket
  ctx.fillStyle = '#c08a52';
  rr(ctx, 150, 296, 62, 38, 4); ctx.fill();
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
  ctx.strokeRect(150, 296, 62, 38);
  ctx.beginPath(); ctx.moveTo(150, 315); ctx.lineTo(212, 315); ctx.stroke();
  ctx.fillStyle = '#118ab2';
  ctx.beginPath();
  ctx.moveTo(224, 302); ctx.lineTo(254, 302); ctx.lineTo(249, 334); ctx.lineTo(229, 334);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#caf0f8';
  ctx.beginPath(); ctx.ellipse(239, 302, 15, 4, 0, 0, Math.PI * 2); ctx.fill();

  // beach umbrella behind the angler
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(238, 334); ctx.lineTo(252, 196); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : '#06d6a0';
    ctx.beginPath();
    ctx.moveTo(252, 182);
    const a1 = Math.PI + (i / 6) * Math.PI;
    const a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.lineTo(252 + Math.cos(a1) * 88, 196 + Math.sin(a1) * 30);
    ctx.lineTo(252 + Math.cos(a2) * 88, 196 + Math.sin(a2) * 30);
    ctx.closePath(); ctx.fill();
  }

  drawAngler(ctx, t, rodBend, held);
}

function drawAngler(ctx, t, rodBend, held) {
  const x = 282, deckY = 334;
  const lean = held ? 7 : Math.sin(t * 1.2) * 1.6;
  // legs + shoes
  ctx.strokeStyle = '#264653';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, deckY - 52); ctx.lineTo(x - 9, deckY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, deckY - 52); ctx.lineTo(x + 13, deckY - 4); ctx.stroke();
  ctx.fillStyle = '#ef476f';
  rr(ctx, x - 22, deckY - 9, 24, 9, 4); ctx.fill();
  rr(ctx, x + 4, deckY - 9, 24, 9, 4); ctx.fill();
  // shirt
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.moveTo(x - 15, deckY - 48);
  ctx.lineTo(x + 15, deckY - 48);
  ctx.lineTo(x + 12 + lean, deckY - 102);
  ctx.lineTo(x - 12 + lean, deckY - 102);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fb8500';
  ctx.fillRect(x - 14, deckY - 62, 29, 8);
  // head + straw hat
  ctx.fillStyle = '#f2c094';
  ctx.beginPath(); ctx.arc(x + lean, deckY - 118, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(x + lean + 7, deckY - 120, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#10222e';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(x + lean + 6, deckY - 111, 6, 0.2, 1.7); ctx.stroke();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(x + lean, deckY - 130, 30, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + lean, deckY - 136, 17, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ef476f';
  ctx.fillRect(x + lean - 17, deckY - 136, 34, 5);
  // arms to the rod grip
  const grip = { x: x + 30 + lean, y: deckY - 84 };
  ctx.strokeStyle = '#f2c094';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 8 + lean, deckY - 96); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4 + lean, deckY - 92); ctx.lineTo(grip.x - 8, grip.y + 12); ctx.stroke();
  // the rod, bending under load
  const tip = ROD_TIP;
  const ctrlX = (grip.x + tip.x) / 2 + 26;
  const ctrlY = (grip.y + tip.y) / 2 - 30 + rodBend * 46;
  ctx.strokeStyle = '#5f3d17';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(grip.x - 16, grip.y + 18);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tip.x, tip.y + rodBend * 34);
  ctx.stroke();
  ctx.strokeStyle = '#e9c46a';
  ctx.lineWidth = 2.4;
  for (let i = 1; i <= 4; i++) {
    const u = i / 5;
    const px = (1 - u) * (1 - u) * (grip.x - 16) + 2 * (1 - u) * u * ctrlX + u * u * tip.x;
    const py = (1 - u) * (1 - u) * (grip.y + 18) + 2 * (1 - u) * u * ctrlY + u * u * (tip.y + rodBend * 34);
    ctx.beginPath(); ctx.arc(px, py + 5, 4.4, 0, Math.PI * 2); ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#264653';
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 16, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 16, 4, 0, Math.PI * 2); ctx.fill();
}

export function rodTipBent(rodBend) {
  return { x: ROD_TIP.x, y: ROD_TIP.y + rodBend * 34 };
}
