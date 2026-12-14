// Heads-up display and panels: big readable numbers, the tension meter,
// the catch banner, title / help / pause, the tackle shop and the catch log.

import { W, H } from './scene.js';
import { SPOTS, RARITY_COLOUR } from './species.js';

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export function panel(ctx, x, y, w, h, fill = 'rgba(4,47,72,0.88)') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

export function text(ctx, str, x, y, size, colour = '#ffffff', align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2.4, size / 11);
  ctx.strokeStyle = 'rgba(3,37,58,0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

export function coinIcon(ctx, x, y, r = 13) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
  g.addColorStop(0, '#fff3b0'); g.addColorStop(0.7, '#ffd60a'); g.addColorStop(1, '#e09f00');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b97e00'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, '$', x, y + 1, r * 1.25, '#8a5a00', 'center', 900);
}

// Top bar: coins, catch count, goal progress, day timer, spot, buttons.
export function drawTopBar(ctx, s) {
  panel(ctx, 14, 12, 812, 64);
  coinIcon(ctx, 48, 44, 17);
  text(ctx, `${s.coins}`, 74, 45, 34, '#ffd60a');
  text(ctx, 'COINS', 74 + ctx.measureText(`${s.coins}`).width + 14, 52, 15, '#bfe9ff');
  text(ctx, `CATCH #${s.catches.length}`, 300, 45, 30, '#ffffff');
  // goal progress
  const gx = 520, gw = 190;
  text(ctx, `GOAL ${s.goal}`, gx, 30, 15, '#bfe9ff', 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(gx, 44, gw, 16, 8); ctx.fill();
  ctx.fillStyle = s.coins >= s.goal ? '#7bf1a8' : '#ffd60a';
  ctx.beginPath();
  ctx.roundRect(gx, 44, Math.max(16, gw * Math.min(1, s.coins / s.goal)), 16, 8);
  ctx.fill();
  // day timer as a sun arc
  const frac = Math.max(0, s.timeLeft / s.dayLength);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(762, 44, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = frac < 0.18 ? '#ef476f' : '#ffd60a';
  ctx.beginPath(); ctx.arc(762, 44, 21, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
  text(ctx, `${Math.ceil(s.timeLeft)}s`, 762, 45, 17, '#ffffff', 'center');
}

export const BUTTONS = [
  { id: 'shop', label: 'SHOP', key: 'B', x: 842, y: 12, w: 128, h: 64, colour: '#ef476f' },
  { id: 'log', label: 'LOG', key: 'L', x: 982, y: 12, w: 128, h: 64, colour: '#118ab2' },
  { id: 'help', label: 'HELP', key: 'H', x: 1122, y: 12, w: 70, h: 64, colour: '#06d6a0' },
  { id: 'mute', label: '♪', key: 'M', x: 1202, y: 12, w: 64, h: 64, colour: '#7209b7' },
];

export function drawButtons(ctx, muted) {
  for (const b of BUTTONS) {
    ctx.fillStyle = b.colour;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.4; ctx.stroke();
    const label = b.id === 'mute' ? (muted ? '✕♪' : '♪') : b.label;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 - 6, b.id === 'mute' ? 30 : 25, '#ffffff', 'center', 900);
    text(ctx, `[${b.key}]`, b.x + b.w / 2, b.y + b.h - 13, 13, 'rgba(255,255,255,0.9)', 'center', 700);
  }
}

// Cast power: a tall meter beside the angler with the three spot bands marked.
export function drawPowerMeter(ctx, power) {
  const x = 396, y = 150, w = 40, h = 300;
  panel(ctx, x - 12, y - 44, w + 118, h + 96, 'rgba(4,47,72,0.82)');
  text(ctx, 'POWER', x + w / 2, y - 24, 19, '#ffffff', 'center', 900);
  const bands = [
    { to: 0.42, colour: '#37d5c8', label: 'Shallows ×1' },
    { to: 0.74, colour: '#ffb703', label: 'Reef ×1.5' },
    { to: 1.0, colour: '#ef476f', label: 'Deep ×2.2' },
  ];
  let from = 0;
  for (const band of bands) {
    const yTop = y + h * (1 - band.to);
    const yBot = y + h * (1 - from);
    ctx.fillStyle = band.colour;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(x, yTop, w, yBot - yTop);
    ctx.globalAlpha = 1;
    text(ctx, band.label, x + w + 10, (yTop + yBot) / 2, 16, band.colour, 'left', 800);
    from = band.to;
  }
  const g = ctx.createLinearGradient(0, y + h, 0, y);
  g.addColorStop(0, '#7bf1a8'); g.addColorStop(0.6, '#ffd60a'); g.addColorStop(1, '#ef476f');
  ctx.fillStyle = g;
  ctx.fillRect(x, y + h * (1 - power), w, h * power);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  text(ctx, `${Math.round(power * 100)}%`, x + w / 2, y + h + 26, 24, '#ffd60a', 'center', 900);
}

// Tension: the fight meter. Green is safe, red snaps, blue lets it slip away.
export function drawTensionMeter(ctx, tension, fishName, distFrac) {
  const x = 340, y = 146, w = 600, h = 40;
  panel(ctx, x - 18, y - 52, w + 36, h + 108, 'rgba(4,47,72,0.85)');
  text(ctx, `FIGHTING: ${fishName}`, x + w / 2, y - 28, 26, '#ffd60a', 'center', 900);
  const zones = [
    { to: 0.22, colour: '#4cc9f0', label: 'SLACK' },
    { to: 0.72, colour: '#2ee66b', label: 'KEEP IT HERE' },
    { to: 0.9, colour: '#ffb703', label: 'DANGER' },
    { to: 1.0, colour: '#ef233c', label: 'SNAP!' },
  ];
  let from = 0;
  for (const z of zones) {
    ctx.fillStyle = z.colour;
    ctx.fillRect(x + w * from, y, w * (z.to - from), h);
    text(ctx, z.label, x + w * (from + z.to) / 2, y + h / 2 + 1, z.label.length > 8 ? 17 : 15, '#06283d', 'center', 900);
    from = z.to;
  }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  // needle
  const nx = x + w * Math.max(0, Math.min(1, tension));
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 14); ctx.lineTo(nx - 11, y - 30); ctx.lineTo(nx + 11, y - 30);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 3, y - 12, 6, h + 12);
  // distance-to-pier bar
  text(ctx, 'REEL IT IN', x, y + h + 26, 16, '#bfe9ff');
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(x + 118, y + h + 17, w - 118, 18, 9); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.roundRect(x + 118, y + h + 17, Math.max(18, (w - 118) * (1 - distFrac)), 18, 9);
  ctx.fill();
}

// The counted catch: number, species, weight, coins, rarity — huge and proud.
export function drawCatchBanner(ctx, c, scale) {
  ctx.save();
  ctx.translate(W / 2 + 120, 250);
  ctx.scale(scale, scale);
  panel(ctx, -330, -108, 660, 216, 'rgba(4,47,72,0.92)');
  text(ctx, `CATCH #${c.n}!`, 0, -66, 54, '#ffd60a', 'center', 900);
  text(ctx, c.species.name, 0, -8, 44, '#ffffff', 'center', 900);
  text(ctx, `${c.kg.toFixed(1)} kg`, -150, 52, 36, '#7bf1a8', 'center', 900);
  coinIcon(ctx, 36, 52, 20);
  text(ctx, `+${c.coins}`, 128, 52, 38, '#ffd60a', 'center', 900);
  const rc = RARITY_COLOUR[c.species.rarity];
  ctx.fillStyle = rc;
  ctx.beginPath(); ctx.roundRect(-110, 78, 220, 34, 17); ctx.fill();
  text(ctx, c.species.rarity.toUpperCase(), 0, 96, 21, '#06283d', 'center', 900);
  ctx.restore();
}

export function drawPrompt(ctx, str, sub, t) {
  const bob = Math.sin(t * 3) * 4;
  panel(ctx, W / 2 - 330, H - 118 + bob, 660, sub ? 92 : 66, 'rgba(4,47,72,0.85)');
  text(ctx, str, W / 2, H - 118 + bob + (sub ? 30 : 34), 30, '#ffffff', 'center', 900);
  if (sub) text(ctx, sub, W / 2, H - 118 + bob + 66, 19, '#bfe9ff', 'center', 700);
}

export function drawTitle(ctx, s, t) {
  ctx.fillStyle = 'rgba(3,37,58,0.34)';
  ctx.fillRect(0, 0, W, H);
  const bob = Math.sin(t * 1.6) * 6;
  panel(ctx, W / 2 - 430, 96 + bob, 860, 300, 'rgba(4,47,72,0.9)');
  text(ctx, 'TROPICAL PIER', W / 2, 168 + bob, 84, '#ffd60a', 'center', 900);
  text(ctx, 'TYCOON', W / 2, 248 + bob, 84, '#37d5c8', 'center', 900);
  text(ctx, 'Cast far, fight hard, sell the day\'s catch!', W / 2, 316 + bob, 27, '#ffffff', 'center', 800);
  text(ctx, `Earn ${s.goal} coins before the sun goes down`, W / 2, 354 + bob, 22, '#bfe9ff', 'center', 700);
  const pulse = 1 + Math.sin(t * 4) * 0.04;
  ctx.save();
  ctx.translate(W / 2, 478);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ef476f';
  ctx.beginPath(); ctx.roundRect(-260, -42, 520, 84, 42); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, '▶  CLICK OR PRESS SPACE', 0, 2, 34, '#ffffff', 'center', 900);
  ctx.restore();
  text(ctx, 'Hold to charge the cast · tap on the bite · hold & release to reel', W / 2, 556, 21, '#ffffff', 'center', 700);
  text(ctx, 'B shop · L log · H help · P pause · M mute', W / 2, 590, 19, '#bfe9ff', 'center', 700);
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(3,37,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 430, 92, 860, 536);
  text(ctx, 'HOW TO FISH', W / 2, 142, 46, '#ffd60a', 'center', 900);
  const lines = [
    ['1  CAST', 'Hold SPACE or the mouse to charge, release to cast.'],
    ['', 'Further casts reach the Reef (×1.5) and Deep Blue (×2.2).'],
    ['2  BITE', 'Watch the bobber. When the big ! pops, tap fast to strike!'],
    ['3  FIGHT', 'Hold to reel in, release to ease off. Keep the needle'],
    ['', 'in the GREEN. Red snaps the line, blue lets it slip away.'],
    ['4  SELL', 'Every catch pays coins. Spend them in the SHOP [B] on'],
    ['', 'rod, line, lure and bait. Check the day in the LOG [L].'],
    ['KEYS', 'SPACE / mouse: cast, strike, reel · B shop · L log'],
    ['', 'H help · P or Esc pause · M mute · R restart the day'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 204 + i * 44;
    if (head) text(ctx, head, W / 2 - 390, y, 25, '#37d5c8', 'left', 900);
    text(ctx, body, W / 2 - 218, y, 24, '#ffffff', 'left', 700);
  });
  text(ctx, 'Press H or click to close', W / 2, 592, 20, '#bfe9ff', 'center', 700);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(3,37,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 280, 240, 560, 220);
  text(ctx, 'PAUSED', W / 2, 308, 60, '#ffd60a', 'center', 900);
  text(ctx, 'The fish are waiting…', W / 2, 362, 24, '#ffffff', 'center', 700);
  text(ctx, 'P / Esc to resume · R restart', W / 2, 408, 20, '#bfe9ff', 'center', 700);
}

export const SHOP_ITEMS = [
  { id: 'rod',  name: 'Rod',  icon: '🎣', desc: 'Cast further, reel faster', costs: [60, 140, 300, 600] },
  { id: 'line', name: 'Line', icon: '🧵', desc: 'Wider green zone, slower snap', costs: [50, 120, 260, 520] },
  { id: 'lure', name: 'Lure', icon: '✨', desc: 'Rarer fish bite, sooner', costs: [70, 160, 340, 680] },
  { id: 'bait', name: 'Bait', icon: '🦐', desc: 'Bigger fish, heavier coins', costs: [55, 130, 280, 560] },
];

export function shopRowRect(i) {
  return { x: W / 2 - 400, y: 196 + i * 104, w: 800, h: 92 };
}

export function drawShop(ctx, s) {
  ctx.fillStyle = 'rgba(3,37,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 440, 78, 880, 564);
  text(ctx, 'TACKLE SHOP', W / 2 - 400, 126, 44, '#ffd60a', 'left', 900);
  coinIcon(ctx, W / 2 + 262, 126, 18);
  text(ctx, `${s.coins}`, W / 2 + 292, 127, 34, '#ffd60a', 'left', 900);
  SHOP_ITEMS.forEach((item, i) => {
    const r = shopRowRect(i);
    const level = s.upgrades[item.id];
    const maxed = level >= item.costs.length;
    const cost = maxed ? null : item.costs[level];
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
    text(ctx, item.icon, r.x + 44, r.y + 47, 42, '#ffffff', 'center');
    text(ctx, item.name, r.x + 92, r.y + 32, 30, '#ffffff', 'left', 900);
    text(ctx, item.desc, r.x + 92, r.y + 66, 19, '#bfe9ff', 'left', 700);
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = p < level ? '#ffd60a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(r.x + 470 + p * 34, r.y + 47, 12, 0, Math.PI * 2); ctx.fill();
    }
    const bx = r.x + r.w - 168;
    ctx.fillStyle = maxed ? '#5b7a8c' : (s.coins >= cost ? '#06d6a0' : '#8c5b5b');
    ctx.beginPath(); ctx.roundRect(bx, r.y + 16, 148, 60, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4; ctx.stroke();
    if (maxed) {
      text(ctx, 'MAX', bx + 74, r.y + 47, 26, '#ffffff', 'center', 900);
    } else {
      coinIcon(ctx, bx + 36, r.y + 47, 15);
      text(ctx, `${cost}`, bx + 92, r.y + 47, 28, '#ffffff', 'center', 900);
    }
    text(ctx, `[${i + 1}]`, bx + 74, r.y + r.h - 2, 14, '#bfe9ff', 'center', 700);
  });
  text(ctx, 'Click a row or press 1–4 to buy · B / Esc to close', W / 2, 614, 20, '#bfe9ff', 'center', 700);
}

export function drawLog(ctx, s) {
  ctx.fillStyle = 'rgba(3,37,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 440, 78, 880, 564);
  text(ctx, 'CATCH LOG', W / 2 - 400, 126, 44, '#ffd60a', 'left', 900);
  const totalKg = s.catches.reduce((a, c) => a + c.kg, 0);
  text(ctx, `${s.catches.length} fish · ${totalKg.toFixed(1)} kg · ${s.earned} coins earned`,
    W / 2 + 400, 128, 22, '#bfe9ff', 'right', 800);
  if (s.catches.length === 0) {
    text(ctx, 'No fish yet — the pier is waiting!', W / 2, 330, 30, '#ffffff', 'center', 800);
  }
  const rows = s.catches.slice(-8).reverse();
  rows.forEach((c, i) => {
    const y = 196 + i * 50;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.roundRect(W / 2 - 400, y - 22, 800, 44, 10); ctx.fill();
    text(ctx, `#${c.n}`, W / 2 - 376, y, 24, '#ffd60a', 'left', 900);
    ctx.fillStyle = c.species.body;
    ctx.beginPath(); ctx.arc(W / 2 - 300, y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, c.species.name, W / 2 - 272, y, 25, '#ffffff', 'left', 800);
    text(ctx, c.species.rarity, W / 2 + 66, y, 20, RARITY_COLOUR[c.species.rarity], 'left', 800);
    text(ctx, SPOTS[c.spot].name, W / 2 + 178, y, 17, '#bfe9ff', 'left', 700);
    text(ctx, `${c.kg.toFixed(1)} kg`, W / 2 + 338, y, 24, '#7bf1a8', 'right', 900);
    coinIcon(ctx, W / 2 + 352, y, 12);
    text(ctx, `${c.coins}`, W / 2 + 392, y, 24, '#ffd60a', 'right', 900);
  });
  text(ctx, 'L / Esc to close', W / 2, 614, 20, '#bfe9ff', 'center', 700);
}

export function drawSummary(ctx, s) {
  ctx.fillStyle = 'rgba(3,37,58,0.6)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 400, 110, 800, 500);
  const won = s.coins >= s.goal;
  text(ctx, won ? '★ TYCOON DAY! ★' : 'SUNSET AT THE PIER', W / 2, 178, 52, '#ffd60a', 'center', 900);
  text(ctx, won ? `You smashed the ${s.goal}-coin goal!` : `Goal was ${s.goal} coins — so close!`,
    W / 2, 232, 26, '#ffffff', 'center', 800);
  const totalKg = s.catches.reduce((a, c) => a + c.kg, 0);
  const best = s.catches.reduce((a, c) => (!a || c.coins > a.coins ? c : a), null);
  const stats = [
    ['Fish caught', `${s.catches.length}`],
    ['Total weight', `${totalKg.toFixed(1)} kg`],
    ['Coins earned', `${s.earned}`],
    ['Coins in hand', `${s.coins}`],
    ['Best catch', best ? `${best.species.name} · ${best.kg.toFixed(1)} kg · ${best.coins} coins` : '—'],
  ];
  stats.forEach(([k, v], i) => {
    const y = 296 + i * 52;
    text(ctx, k, W / 2 - 340, y, 26, '#bfe9ff', 'left', 800);
    text(ctx, v, W / 2 + 340, y, 28, '#ffffff', 'right', 900);
  });
  ctx.fillStyle = '#ef476f';
  ctx.beginPath(); ctx.roundRect(W / 2 - 220, 536, 440, 62, 31); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '▶  FISH ANOTHER DAY [R]', W / 2, 568, 27, '#ffffff', 'center', 900);
}
