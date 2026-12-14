// The ten fish of the pier: name, colours, size, value, rarity and where they bite.
// spot: 0 = Sunny Shallows, 1 = Coral Reef, 2 = The Deep Blue. weight drives the draw.

export const SPOTS = [
  { name: 'Sunny Shallows', bonus: 1.0, tint: '#37d5c8' },
  { name: 'Coral Reef',     bonus: 1.5, tint: '#ffb703' },
  { name: 'The Deep Blue',  bonus: 2.2, tint: '#ef476f' },
];

export const SPECIES = [
  { id: 'sardine',   name: 'Silver Sardine',  rarity: 'Common',    spot: 0, weight: 30, kg: [0.2, 0.9],   coins: 6,   fight: 0.35, body: '#cfe8f5', belly: '#ffffff', fin: '#7fb3d5', stripe: '#5d8aa8' },
  { id: 'clown',     name: 'Clownfish',       rarity: 'Common',    spot: 0, weight: 22, kg: [0.3, 1.2],   coins: 10,  fight: 0.42, body: '#ff7b1c', belly: '#fff3e0', fin: '#e65100', stripe: '#ffffff' },
  { id: 'parrot',    name: 'Parrotfish',      rarity: 'Uncommon',  spot: 1, weight: 18, kg: [0.8, 3.4],   coins: 22,  fight: 0.55, body: '#06d6a0', belly: '#d8f7ec', fin: '#118ab2', stripe: '#ffd166' },
  { id: 'snapper',   name: 'Red Snapper',     rarity: 'Uncommon',  spot: 1, weight: 16, kg: [1.0, 4.5],   coins: 30,  fight: 0.62, body: '#ef476f', belly: '#ffe5ec', fin: '#c9184a', stripe: '#ffb3c6' },
  { id: 'mackerel',  name: 'King Mackerel',   rarity: 'Uncommon',  spot: 2, weight: 15, kg: [1.5, 6.0],   coins: 38,  fight: 0.7,  body: '#4361ee', belly: '#e0e7ff', fin: '#3a0ca3', stripe: '#4cc9f0' },
  { id: 'grouper',   name: 'Goliath Grouper', rarity: 'Rare',      spot: 1, weight: 9,  kg: [4.0, 14.0],  coins: 75,  fight: 0.85, body: '#8a5a2b', belly: '#e8d5b5', fin: '#5f3d17', stripe: '#3d2b12' },
  { id: 'mahi',      name: 'Mahi-Mahi',       rarity: 'Rare',      spot: 2, weight: 9,  kg: [3.0, 12.0],  coins: 90,  fight: 0.92, body: '#ffd60a', belly: '#fff9db', fin: '#06d6a0', stripe: '#118ab2' },
  { id: 'tuna',      name: 'Yellowfin Tuna',  rarity: 'Epic',      spot: 2, weight: 6,  kg: [8.0, 28.0],  coins: 160, fight: 1.1,  body: '#023e8a', belly: '#caf0f8', fin: '#ffd60a', stripe: '#00b4d8' },
  { id: 'marlin',    name: 'Blue Marlin',     rarity: 'Epic',      spot: 2, weight: 4,  kg: [15.0, 55.0], coins: 280, fight: 1.3,  body: '#3a0ca3', belly: '#e0e7ff', fin: '#7209b7', stripe: '#4cc9f0' },
  { id: 'koi',       name: 'Golden Koi',      rarity: 'Legendary', spot: 1, weight: 2,  kg: [2.0, 7.0],   coins: 500, fight: 1.0,  body: '#ffb703', belly: '#fff3d6', fin: '#fb8500', stripe: '#ffffff' },
];

export const RARITY_COLOUR = {
  Common: '#e8f6ff', Uncommon: '#7bf1a8', Rare: '#4cc9f0',
  Epic: '#c77dff', Legendary: '#ffd60a',
};

// Draw one fish from a spot pool. lureLevel lifts rare weights, baitLevel lifts size.
export function drawFish(spotIndex, lureLevel, baitLevel, rand) {
  const pool = SPECIES.filter((s) => s.spot === spotIndex || rand() < 0.18);
  let total = 0;
  const weights = pool.map((s) => {
    const rareBoost = s.rarity === 'Common' ? 1 : 1 + lureLevel * 0.45;
    const w = s.weight * rareBoost;
    total += w;
    return w;
  });
  let roll = rand() * total;
  let species = pool[0];
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { species = pool[i]; break; }
  }
  const sizeRoll = Math.min(1, Math.pow(rand(), 1.6) + baitLevel * 0.07);
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * sizeRoll;
  const coins = Math.round(species.coins * (0.7 + sizeRoll * 0.9) * SPOTS[spotIndex].bonus);
  return { species, kg, coins, sizeRoll };
}
