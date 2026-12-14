// Tropical Pier Tycoon — cast, strike, fight, sell, upgrade, repeat until sunset.
// One canvas, keyboard + mouse, everything drawn and sounded from code.

import {
  W, H, WATER_Y, drawSky, drawBoats, drawWater, drawReef, drawPier,
  drawFishShape, rodTipBent,
} from './scene.js';
import { SPECIES, SPOTS, drawFish } from './species.js';
import {
  drawTopBar, drawButtons, BUTTONS, drawPowerMeter, drawTensionMeter,
  drawCatchBanner, drawPrompt, drawTitle, drawHelp, drawPause,
  drawShop, drawLog, drawSummary, shopRowRect, SHOP_ITEMS, text, panel,
} from './hud.js';
import { audioReady, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const DAY_LENGTH = 240;
const GOAL = 600;

const S = {
  mode: 'title',            // title | idle | charge | cast | wait | bite | fight | caught | summary
  overlay: null,            // shop | log | help | pause
  time: 0,
  timeLeft: DAY_LENGTH,
  dayLength: DAY_LENGTH,
  goal: GOAL,
  coins: 40,
  earned: 0,
  catches: [],
  upgrades: { rod: 0, line: 0, lure: 0, bait: 0 },
  power: 0,
  powerDir: 1,
  bobber: null,             // {x, y, vx, vy, spot}
  waitTimer: 0,
  biteTimer: 0,
  fish: null,               // hooked fish {species, kg, coins, sizeRoll}
  fight: null,              // {dist, maxDist, tension, phase, jumpT, snapT, slackT, x, y}
  banner: null,             // {catch, t}
  message: null,            // {str, sub, t}
  held: false,
  reelTickT: 0,
};

// Ambient fish cruising under the surface, always on show.
const swimmers = [];
for (let i = 0; i < 14; i++) {
  const species = SPECIES[i % SPECIES.length];
  swimmers.push({
    species,
    x: 380 + Math.random() * 860,
    y: WATER_Y + 46 + Math.random() * 210,
    dir: Math.random() < 0.5 ? 1 : -1,
    speed: 22 + Math.random() * 42,
    size: 17 + Math.random() * 26,
    phase: Math.random() * 9,
  });
}

// Splash droplets and sparkle particles.
const particles = [];
function splash(x, y, n, colour = '#ffffff', power = 1) {
  for (let i = 0; i < n; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 260 * power,
      vy: -(90 + Math.random() * 260) * power,
      life: 0.55 + Math.random() * 0.5,
      age: 0,
      r: 2 + Math.random() * 4.4,
      colour,
    });
  }
}
const ripples = [];
function ripple(x, y, big = false) {
  ripples.push({ x, y, r: big ? 14 : 7, age: 0, big });
}

function say(str, sub = '', dur = 2.2) {
  S.message = { str, sub, t: dur };
}

function resetDay() {
  S.mode = 'idle';
  S.overlay = null;
  S.timeLeft = DAY_LENGTH;
  S.coins = 40;
  S.earned = 0;
  S.catches = [];
  S.upgrades = { rod: 0, line: 0, lure: 0, bait: 0 };
  S.bobber = null;
  S.fish = null;
  S.fight = null;
  S.banner = null;
  say('A brand new day at the pier!', 'Hold SPACE or mouse to charge your cast', 3);
}

function spotForPower(power) {
  if (power < 0.42) return 0;
  if (power < 0.74) return 1;
  return 2;
}

function startCharge() {
  S.mode = 'charge';
  S.power = 0;
  S.powerDir = 1;
}

function releaseCast() {
  const tip = rodTipBent(0.4);
  const reach = 0.82 + S.upgrades.rod * 0.09;
  const targetX = 470 + S.power * 700 * reach;
  const flight = 0.85;
  S.bobber = {
    x: tip.x, y: tip.y,
    vx: (targetX - tip.x) / flight,
    vy: (WATER_Y - tip.y) / flight - 0.5 * 980 * flight,
    spot: spotForPower(S.power),
    t: 0,
  };
  S.mode = 'cast';
  sfx.cast();
}

function bobberLands() {
  const b = S.bobber;
  b.y = WATER_Y;
  splash(b.x, WATER_Y, 26, '#eafcff', 0.9);
  ripple(b.x, WATER_Y + 4, true);
  sfx.splash();
  S.mode = 'wait';
  S.waitTimer = Math.max(0.7, 2.6 - S.upgrades.lure * 0.4) * (0.55 + Math.random() * 0.9);
  say(`${SPOTS[b.spot].name}!`, 'Watch the bobber… tap the instant the ! pops', 1.8);
}

function startBite() {
  S.mode = 'bite';
  S.biteTimer = 1.15;
  splash(S.bobber.x, WATER_Y, 20, '#fff3b0', 1);
  ripple(S.bobber.x, WATER_Y + 4, true);
  sfx.bite();
}

function strike() {
  const spot = S.bobber.spot;
  S.fish = drawFish(spot, S.upgrades.lure, S.upgrades.bait, Math.random);
  S.fish.spot = spot;
  const dist = Math.max(120, S.bobber.x - 360);
  S.fight = {
    dist, maxDist: dist,
    tension: 0.42,
    phase: Math.random() * 9,
    surge: 0, surgeT: 1 + Math.random() * 1.6,
    jumpT: 0, jumpCooldown: 1.6,
    snapT: 0, slackT: 0,
    x: S.bobber.x, y: WATER_Y + 54,
  };
  S.mode = 'fight';
  splash(S.bobber.x, WATER_Y, 34, '#ffffff', 1.25);
  sfx.strike();
  say(`Hooked a ${S.fish.species.name}!`, 'Hold to reel · release to ease the tension', 2);
}

function landFish() {
  const c = {
    n: S.catches.length + 1,
    species: S.fish.species,
    kg: S.fish.kg,
    coins: S.fish.coins,
    spot: S.fish.spot,
  };
  S.catches.push(c);
  S.coins += c.coins;
  S.earned += c.coins;
  S.banner = { catch: c, t: 2.6 };
  S.mode = 'caught';
  splash(372, WATER_Y - 30, 44, '#ffd60a', 1.3);
  splash(372, WATER_Y - 30, 30, '#ffffff', 1);
  sfx.catchFanfare();
  setTimeout(() => sfx.coin(), 420);
  S.fish = null;
  S.fight = null;
  S.bobber = null;
}

function loseFish(reason) {
  if (reason === 'snap') { sfx.snap(); say('SNAP! The line broke!', 'Ease off when the needle hits red', 2.4); }
  else { sfx.escape(); say('It slipped away…', 'Too much slack — keep some tension on', 2.4); }
  if (S.fight) splash(S.fight.x, WATER_Y, 26, '#ffffff', 1);
  S.fish = null;
  S.fight = null;
  S.bobber = null;
  S.mode = 'idle';
}

function buy(item) {
  const level = S.upgrades[item.id];
  if (level >= item.costs.length) { sfx.denied(); return; }
  const cost = item.costs[level];
  if (S.coins < cost) { sfx.denied(); say('Not enough coins yet!', 'Catch a few more fish first', 1.6); return; }
  S.coins -= cost;
  S.upgrades[item.id] += 1;
  sfx.buy();
  say(`${item.name} upgraded to level ${S.upgrades[item.id]}!`, item.desc, 1.8);
}

// ---------------------------------------------------------------- update

function update(dt) {
  S.time += dt;
  for (const f of swimmers) {
    f.x += f.dir * f.speed * dt;
    f.phase += dt * 6;
    if (f.x > W + 70) { f.x = W + 60; f.dir = -1; }
    if (f.x < 340) { f.x = 350; f.dir = 1; }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    p.vy += 760 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.age > p.life) particles.splice(i, 1);
  }
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.age += dt;
    r.r += (r.big ? 90 : 52) * dt;
    if (r.age > 1.1) ripples.splice(i, 1);
  }
  if (S.message) { S.message.t -= dt; if (S.message.t <= 0) S.message = null; }
  if (S.overlay === 'pause' || S.mode === 'title' || S.mode === 'summary') return;

  S.timeLeft -= dt;
  if (S.timeLeft <= 0) {
    S.timeLeft = 0;
    S.mode = 'summary';
    S.overlay = null;
    sfx.catchFanfare();
    return;
  }

  if (S.mode === 'charge') {
    S.power += S.powerDir * dt * 0.85;
    if (S.power >= 1) { S.power = 1; S.powerDir = -1; }
    if (S.power <= 0) { S.power = 0; S.powerDir = 1; }
  } else if (S.mode === 'cast' && S.bobber) {
    const b = S.bobber;
    b.t += dt;
    b.vy += 980 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= WATER_Y && b.vy > 0) bobberLands();
  } else if (S.mode === 'wait' && S.bobber) {
    if (Math.random() < dt * 1.6) ripple(S.bobber.x, WATER_Y + 5);
    S.waitTimer -= dt;
    if (S.waitTimer <= 0) startBite();
  } else if (S.mode === 'bite') {
    S.biteTimer -= dt;
    if (Math.random() < dt * 14) splash(S.bobber.x, WATER_Y, 3, '#ffffff', 0.55);
    if (S.biteTimer <= 0) {
      S.bobber = null;
      S.mode = 'idle';
      say('Too slow — it stole the bait!', 'Tap the instant the ! pops', 2);
      sfx.escape();
    }
  } else if (S.mode === 'fight' && S.fight && S.fish) {
    updateFight(dt);
  } else if (S.mode === 'caught' && S.banner) {
    S.banner.t -= dt;
    if (S.banner.t <= 0) { S.banner = null; S.mode = 'idle'; }
  }
}

function updateFight(dt) {
  const f = S.fight;
  const strength = S.fish.species.fight * (0.75 + S.fish.sizeRoll * 0.6);
  f.phase += dt * (4 + strength * 3);

  // The fish surges in bursts; between surges it tires.
  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    f.surge = f.surge > 0 ? 0 : 0.7 + Math.random() * 0.8;
    if (f.surge > 0) { splash(f.x, WATER_Y, 12, '#ffffff', 0.8); sfx.splash(); }
    f.surgeT = f.surge > 0 ? 0.9 + Math.random() * 1.1 : 1.1 + Math.random() * 1.4;
  }
  const pull = strength * (0.55 + f.surge);

  if (S.held) {
    f.tension += dt * (0.27 + pull * 0.27) * (1 - S.upgrades.line * 0.07);
    const reelSpeed = (98 + S.upgrades.rod * 20) * (f.tension > 0.72 ? 0.5 : 1);
    f.dist -= reelSpeed * dt * (1.15 - pull * 0.35);
    S.reelTickT -= dt;
    if (S.reelTickT <= 0) { sfx.reelTick(); S.reelTickT = 0.07; }
  } else {
    f.tension -= dt * 0.62;
    f.dist += pull * 30 * dt;
  }
  f.tension = Math.max(0, Math.min(1.05, f.tension));
  f.dist = Math.min(f.maxDist, f.dist);

  // Danger clocks: red snaps, slack escapes. A better line buys time.
  if (f.tension > 0.9) f.snapT += dt; else f.snapT = Math.max(0, f.snapT - dt * 2);
  if (f.tension < 0.1) f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt * 2);
  if (f.snapT > 0.55 + S.upgrades.line * 0.22) return loseFish('snap');
  if (f.slackT > 1.5) return loseFish('slack');

  // Position: distance maps to x; the fish darts and leaps.
  f.x = 372 + f.dist;
  const dart = Math.sin(f.phase * 0.9) * 26;
  f.jumpCooldown -= dt;
  if (f.jumpT <= 0 && f.jumpCooldown <= 0 && f.tension > 0.5 && Math.random() < dt * 0.85) {
    f.jumpT = 0.72;
    f.jumpCooldown = 2.4 + Math.random() * 2;
    splash(f.x, WATER_Y, 30, '#ffffff', 1.2);
    sfx.jump();
  }
  if (f.jumpT > 0) {
    f.jumpT -= dt;
    const u = 1 - Math.max(0, f.jumpT) / 0.72;
    f.y = WATER_Y - Math.sin(u * Math.PI) * 118;
    if (f.jumpT <= 0) splash(f.x, WATER_Y, 30, '#eafcff', 1.15);
  } else {
    f.y = WATER_Y + 46 + Math.sin(f.phase) * 15;
    if (Math.random() < dt * 7) ripple(f.x + dart * 0.4, WATER_Y + 4);
    if (f.tension > 0.78 && Math.random() < dt * 10) splash(f.x, WATER_Y, 4, '#ffffff', 0.7);
  }
  f.dart = dart;

  if (f.dist <= 6) landFish();
}

// ---------------------------------------------------------------- drawing

function drawLineAndBobber() {
  const bend = S.mode === 'fight' && S.fight ? 0.25 + S.fight.tension * 0.75
    : S.mode === 'charge' ? 0.3 + S.power * 0.4 : 0.12;
  const tip = rodTipBent(bend);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.2;
  if (S.mode === 'cast' && S.bobber) {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + S.bobber.x) / 2, Math.min(tip.y, S.bobber.y) - 46, S.bobber.x, S.bobber.y);
    ctx.stroke();
    drawBobber(S.bobber.x, S.bobber.y);
  } else if ((S.mode === 'wait' || S.mode === 'bite') && S.bobber) {
    const bobY = WATER_Y + Math.sin(S.time * 3.2) * 3 + (S.mode === 'bite' ? 7 : 0);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + S.bobber.x) / 2, tip.y + 66, S.bobber.x, bobY);
    ctx.stroke();
    drawBobber(S.bobber.x, bobY);
    if (S.mode === 'bite') {
      const pulse = 1 + Math.sin(S.time * 16) * 0.16;
      ctx.save();
      ctx.translate(S.bobber.x, bobY - 74);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ef233c';
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
      text(ctx, '!', 0, 3, 52, '#ffffff', 'center', 900);
      ctx.restore();
      text(ctx, 'STRIKE!', S.bobber.x, bobY - 128, 34, '#ffd60a', 'center', 900);
    }
  } else if (S.mode === 'fight' && S.fight && S.fish) {
    const f = S.fight;
    const mouthX = f.x - fishSize() * 0.92;
    const sag = f.tension < 0.22 ? 90 : 14 - f.tension * 10;
    const shake = f.tension > 0.72 ? (f.tension - 0.72) * 26 : 0;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    for (let i = 1; i <= 12; i++) {
      const u = i / 12;
      const px = tip.x + (mouthX - tip.x) * u;
      const py = tip.y + (f.y - tip.y) * u + Math.sin(u * Math.PI) * sag
        + Math.sin(S.time * 46 + u * 14) * shake * Math.sin(u * Math.PI);
      ctx.lineTo(px, py);
    }
    ctx.strokeStyle = f.tension > 0.9 ? '#ffb3c6' : 'rgba(255,255,255,0.92)';
    ctx.stroke();
  } else if (S.mode === 'idle' || S.mode === 'charge' || S.mode === 'title') {
    const lureX = tip.x + 16 + Math.sin(S.time * 1.8) * 5;
    const lureY = tip.y + 92 + Math.cos(S.time * 2.3) * 4;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(lureX, lureY);
    ctx.stroke();
    drawBobber(lureX, lureY);
  }
  return bend;
}

function drawBobber(x, y) {
  ctx.fillStyle = '#ef233c';
  ctx.beginPath(); ctx.arc(x, y, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(3,37,58,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath(); ctx.arc(x, y - 13, 4, 0, Math.PI * 2); ctx.fill();
}

function fishSize() {
  if (!S.fish) return 60;
  return 46 + S.fish.sizeRoll * 58 + Math.min(26, S.fish.kg * 0.7);
}

function draw() {
  const t = S.time;
  drawSky(ctx, t);
  drawBoats(ctx, t);
  drawWater(ctx, t);
  drawReef(ctx, t);
  // ambient swimmers under the surface
  for (const f of swimmers) {
    drawFishShape(ctx, f.x, f.y + Math.sin(f.phase * 0.7) * 7, f.size, f.species, f.dir, f.phase, 0.88);
  }
  // ripples on the surface
  for (const r of ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - r.age / 1.1)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // the hooked fish, big and fighting
  if (S.mode === 'fight' && S.fight && S.fish) {
    const f = S.fight;
    const jumping = f.jumpT > 0;
    drawFishShape(ctx, f.x + (f.dart || 0) * 0.35, f.y, fishSize(), S.fish.species, -1, f.phase * 1.7, 1);
    if (jumping) {
      text(ctx, `${S.fish.species.name} · ${S.fish.kg.toFixed(1)} kg`, f.x, f.y - fishSize() - 34, 27, '#ffffff', 'center', 900);
    }
  }
  // splash particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  const bend = S.mode === 'fight' && S.fight ? 0.25 + S.fight.tension * 0.75
    : S.mode === 'charge' ? 0.3 + S.power * 0.4 : 0.12;
  drawPier(ctx, t, bend, S.held);
  drawLineAndBobber();

  // spot markers on the water while aiming
  if (S.mode === 'idle' || S.mode === 'charge') {
    const marks = [
      { x: 640, label: 'Shallows ×1', colour: '#37d5c8' },
      { x: 880, label: 'Reef ×1.5', colour: '#ffb703' },
      { x: 1110, label: 'Deep ×2.2', colour: '#ef476f' },
    ];
    for (const m of marks) {
      ctx.strokeStyle = m.colour;
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 8]);
      ctx.beginPath();
      ctx.ellipse(m.x, WATER_Y + 8, 96, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, m.label, m.x, WATER_Y + 40, 19, m.colour, 'center', 900);
    }
  }

  if (S.mode !== 'title') {
    drawTopBar(ctx, S);
    drawButtons(ctx, isMuted());
  }
  if (S.mode === 'charge') drawPowerMeter(ctx, S.power);
  if (S.mode === 'fight' && S.fight && S.fish) {
    drawTensionMeter(ctx, S.fight.tension,
      `${S.fish.species.name} · ${S.fish.kg.toFixed(1)} kg`,
      S.fight.dist / S.fight.maxDist);
  }
  if (S.mode === 'caught' && S.banner) {
    const age = 2.6 - S.banner.t;
    const scale = age < 0.22 ? 0.6 + (age / 0.22) * 0.48 : 1.08 - Math.min(0.08, (age - 0.22) * 0.2);
    drawCatchBanner(ctx, S.banner.catch, scale);
    drawFishShape(ctx, W / 2 + 120, 508, 62 + Math.min(30, S.banner.catch.kg), S.banner.catch.species, 1, t * 7, 1);
  }
  if (S.message && S.mode !== 'title' && !S.overlay) {
    drawPrompt(ctx, S.message.str, S.message.sub, t);
  } else if (S.mode === 'idle' && !S.overlay) {
    drawPrompt(ctx, 'Hold SPACE or mouse — release to cast!', 'Further = rarer fish and bigger coin bonuses', t);
  } else if (S.mode === 'wait' && !S.overlay) {
    drawPrompt(ctx, 'Waiting for a bite…', `${SPOTS[S.bobber.spot].name} · bonus ×${SPOTS[S.bobber.spot].bonus}`, t);
  }

  if (S.mode === 'title') drawTitle(ctx, S, t);
  if (S.overlay === 'help') drawHelp(ctx);
  if (S.overlay === 'pause') drawPause(ctx);
  if (S.overlay === 'shop') drawShop(ctx, S);
  if (S.overlay === 'log') drawLog(ctx, S);
  if (S.mode === 'summary') drawSummary(ctx, S);
}

// ---------------------------------------------------------------- input

function pressAction() {
  audioReady();
  if (S.overlay) return;
  if (S.mode === 'title') { resetDay(); return; }
  if (S.mode === 'summary') { resetDay(); return; }
  if (S.mode === 'idle') startCharge();
  else if (S.mode === 'bite') strike();
}

function releaseAction() {
  if (S.overlay) return;
  if (S.mode === 'charge') releaseCast();
}

function toggleOverlay(name) {
  if (S.mode === 'title' || S.mode === 'summary') return;
  S.overlay = S.overlay === name ? null : name;
  sfx.click();
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') {
    e.preventDefault();
    if (!S.held) { S.held = true; pressAction(); }
  } else if (k === 'b') { audioReady(); toggleOverlay('shop'); }
  else if (k === 'l') { audioReady(); toggleOverlay('log'); }
  else if (k === 'h') { audioReady(); toggleOverlay('help'); }
  else if (k === 'p' || k === 'escape') {
    audioReady();
    if (S.overlay && S.overlay !== 'pause') S.overlay = null;
    else toggleOverlay('pause');
  } else if (k === 'm') { audioReady(); toggleMute(); }
  else if (k === 'r') { audioReady(); if (S.mode !== 'title') resetDay(); }
  else if (S.overlay === 'shop' && ['1', '2', '3', '4'].includes(k)) {
    buy(SHOP_ITEMS[Number(k) - 1]);
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') {
    S.held = false;
    releaseAction();
  }
});

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (W / rect.width),
    y: (e.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousedown', (e) => {
  audioReady();
  const p = canvasPos(e);
  if (S.mode !== 'title') {
    for (const b of BUTTONS) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        if (b.id === 'mute') toggleMute();
        else toggleOverlay(b.id);
        return;
      }
    }
  }
  if (S.overlay === 'shop') {
    SHOP_ITEMS.forEach((item, i) => {
      const r = shopRowRect(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) buy(item);
    });
    return;
  }
  if (S.overlay) { S.overlay = null; return; }
  if (!S.held) { S.held = true; pressAction(); }
});

window.addEventListener('mouseup', () => {
  if (S.held) { S.held = false; releaseAction(); }
});

// A read-only window for play-testing: mode, coins, catches, fight state.
window.__pier = S;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
