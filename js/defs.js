'use strict';

/* ==========================================================================
   Shared game data: unit / building / tech definitions and small helpers.
   This file is the single source of truth. The simulation lives in C
   (c/game.c); `node tools/gen_defs.js` turns these tables into c/defs.h so
   the C code and the UI always agree on stats.
   ========================================================================== */

const MAP_W = 72, MAP_H = 72;
const TILE_W = 64, TILE_H = 32;
const MAX_POP = 120;
const T_GRASS = 0, T_WATER = 1, T_SAND = 2, T_CLIFF = 3, T_HILL = 4, T_MARSH = 5;
const FARM_RATE = 0.7;       // food per second per builder on a farm
const FARM_SLOTS = 3;        // builders per farm

const TEAMS = [
  { id: 0, name: 'Green',  color: '#3fae49', dark: '#1f6b2a', light: '#9af0a6' },
  { id: 1, name: 'Yellow', color: '#ebc83c', dark: '#9a7410', light: '#fff2a8' },
];

const RES_ICON = { food: '🌾', wood: '🪵', gold: '🪙', stone: '🪨' };
const RES_LIST = ['food', 'wood', 'gold', 'stone'];
const ATK_TYPES = ['melee', 'pierce', 'siege'];
const CLASSES = ['worker', 'infantry', 'spear', 'archer', 'cavalry', 'ship', 'siege', 'mage'];

const NODE_DEFS = {
  tree:  { name: 'Tree',         res: 'wood',  amt: 100, rate: 1.0 },
  gold:  { name: 'Gold Mine',    res: 'gold',  amt: 500, rate: 0.8 },
  stone: { name: 'Stone Quarry', res: 'stone', amt: 400, rate: 0.8 },
  berries: { name: 'Berry Bush',  res: 'food',  amt: 180, rate: 1.1 },
};

const UNIT_DEFS = {
  builder: {
    name: 'Builder', icon: '👷', cls: 'worker', role: 'worker', domain: 'land',
    hp: 40, speed: 2.1, atk: 3, atkType: 'melee', range: 0.9, cd: 1.5,
    armor: { melee: 0, pierce: 1, siege: 0 }, cost: { food: 50 }, time: 12, pop: 1, sight: 7, carry: 12,
    desc: 'Gathers wood, food, gold and stone, builds and repairs. Weak in a fight.',
  },
  swordsman: {
    name: 'Swordsman', icon: '🗡️', cls: 'infantry', role: 'soldier', domain: 'land',
    hp: 75, speed: 1.9, atk: 9, atkType: 'melee', range: 0.9, cd: 1.1,
    armor: { melee: 2, pierce: 1, siege: 0 }, cost: { food: 60, gold: 25 }, time: 16, pop: 1, sight: 6,
    desc: 'Sturdy melee infantry. Strong against spearmen and buildings, weak to archers.',
  },
  spearman: {
    name: 'Spearman', icon: '🔱', cls: 'spear', role: 'soldier', domain: 'land',
    hp: 60, speed: 1.9, atk: 5, atkType: 'melee', range: 1.3, cd: 1.2, bonus: { cavalry: 14 },
    armor: { melee: 1, pierce: 3, siege: 0 }, cost: { food: 50, wood: 25 }, time: 14, pop: 1, sight: 6,
    desc: 'Cheap infantry with a long reach. Devastating against cavalry; loses to swordsmen.',
  },
  archer: {
    name: 'Archer', icon: '🏹', cls: 'archer', role: 'soldier', domain: 'land',
    hp: 35, speed: 1.9, atk: 6, atkType: 'pierce', range: 5.5, cd: 1.4,
    armor: { melee: 0, pierce: 0, siege: 0 }, cost: { wood: 40, gold: 30 }, time: 17, pop: 1, sight: 7,
    desc: 'Ranged attacker that shreds infantry from a distance. Fragile and weak to cavalry.',
  },
  cavalry: {
    name: 'Cavalry', icon: '🐎', cls: 'cavalry', role: 'soldier', domain: 'land',
    hp: 110, speed: 3.4, atk: 10, atkType: 'melee', range: 1.0, cd: 1.3, bonus: { archer: 8, worker: 5 },
    armor: { melee: 2, pierce: 3, siege: 0 }, cost: { food: 80, gold: 60 }, time: 24, pop: 2, sight: 7, big: true,
    desc: 'Fast mounted knight. Runs down archers and builders; spearmen are its nightmare.',
  },
  warship: {
    name: 'Warship', icon: '⛵', cls: 'ship', role: 'soldier', domain: 'water',
    hp: 160, speed: 2.4, atk: 14, atkType: 'siege', range: 7.5, cd: 2.2,
    armor: { melee: 3, pierce: 6, siege: 0 }, cost: { wood: 120, gold: 60 }, time: 30, pop: 3, sight: 8, big: true,
    desc: 'Lake warship with a heavy catapult. Bombards shorelines and enemy ships.',
  },
  /* faction units (see FACTIONS): only the named faction can train them */
  warden: {
    name: 'Warden', icon: '🌿', cls: 'archer', role: 'soldier', domain: 'land', faction: 'rangers',
    hp: 45, speed: 2.5, atk: 5, atkType: 'pierce', range: 4.5, cd: 1.2, bonus: { cavalry: 6 },
    armor: { melee: 0, pierce: 2, siege: 0 }, cost: { food: 40, wood: 40, gold: 30 }, time: 16, pop: 1, sight: 7,
    desc: 'Ironwood skirmisher (Hunters Lodge). Fast, hardy and good against cavalry; shorter reach than an archer.',
  },
  catapult: {
    name: 'Catapult', icon: '🪨', cls: 'siege', role: 'soldier', domain: 'land', faction: 'legion',
    hp: 120, speed: 1.8, atk: 30, atkType: 'siege', range: 8, cd: 3.0,
    armor: { melee: 1, pierce: 8, siege: 0 }, cost: { wood: 100, gold: 60 }, time: 28, pop: 2, sight: 7, big: true,
    desc: 'Sunhold siege engine (Siege Camp). Hurls boulders at buildings and troops from afar; slow and helpless up close.',
  },
  wizard: {
    name: 'Wizard', icon: '🧙', cls: 'mage', role: 'soldier', domain: 'land',
    hp: 40, speed: 1.9, atk: 8, atkType: 'pierce', range: 6, cd: 1.6, spell: 'fireball',
    armor: { melee: 0, pierce: 1, siege: 0 }, cost: { food: 50, gold: 110 }, time: 24, pop: 2, sight: 8,
    desc: 'Frail spellcaster (Wizard Tower). Hurls magic bolts and can cast Fireball, an area blast, from far away.',
  },
  treant: {
    name: 'Treant', icon: '🌳', cls: 'infantry', role: 'soldier', domain: 'land', faction: 'rangers',
    hp: 210, speed: 1.4, atk: 12, atkType: 'melee', range: 1.3, cd: 1.6,
    armor: { melee: 4, pierce: 7, siege: 0 }, cost: { food: 80, wood: 110, gold: 45 }, time: 30, pop: 3, sight: 6, big: true,
    desc: 'Ironwood forest guardian (Hunters Lodge). A slow, towering bruiser that shrugs off arrows; spearmen and siege handle it best.',
  },
  paladin: {
    name: 'Paladin', icon: '🛡️', cls: 'cavalry', role: 'soldier', domain: 'land', faction: 'legion',
    hp: 160, speed: 3.0, atk: 14, atkType: 'melee', range: 1.0, cd: 1.3, bonus: { archer: 6 },
    armor: { melee: 4, pierce: 5, siege: 0 }, cost: { food: 100, gold: 100 }, time: 30, pop: 3, sight: 7, big: true,
    desc: 'Sunhold heavy cavalry (Stable). Golden plate makes it a charging wall of steel; spearmen are still its bane.',
  },
};

const BUILDING_DEFS = {
  towncenter: {
    name: 'Town Center', icon: '🏰', w: 3, h: 3, hp: 1600, cost: { wood: 300, stone: 200 }, time: 90, pop: 10,
    drop: true, trains: ['builder', 'spearman'], atk: 8, atkType: 'pierce', range: 6.5, cd: 1.5, height: 44,
    desc: 'Heart of your realm. Trains builders and spearmen, stores resources, +10 population, shoots arrows.',
  },
  house: {
    name: 'House', icon: '🏠', w: 2, h: 2, hp: 350, cost: { wood: 40 }, time: 20, pop: 5, height: 20,
    desc: 'Adds +5 population capacity.',
  },
  farm: {
    name: 'Farm', icon: '🌾', w: 2, h: 2, hp: 200, cost: { wood: 60 }, time: 15, farm: true, height: 2,
    desc: 'Endless food for up to 3 builders. Build it close to a Town Center or Storehouse.',
  },
  storehouse: {
    name: 'Storehouse', icon: '📦', w: 2, h: 2, hp: 400, cost: { wood: 80 }, time: 20, drop: true, height: 18,
    desc: 'Drop-off point for all resources. Build it next to forests, mines and farms.',
  },
  barracks: {
    name: 'Barracks', icon: '⚔️', w: 3, h: 3, hp: 900, cost: { wood: 150, stone: 50 }, time: 40,
    trains: ['swordsman'], height: 28,
    desc: 'Trains Swordsmen.',
  },
  archery: {
    name: 'Bowyer', icon: '🎯', w: 3, h: 3, hp: 800, cost: { wood: 175 }, time: 40,
    trains: ['archer'], height: 26,
    desc: 'Trains Archers.',
  },
  stable: {
    name: 'Stable', icon: '🐴', w: 3, h: 3, hp: 900, cost: { wood: 175, stone: 50 }, time: 45,
    trains: ['cavalry', 'paladin'], height: 26,
    desc: 'Trains Cavalry. Sunhold also trains Paladins here.',
  },
  blacksmith: {
    name: 'Blacksmith', icon: '🔨', w: 3, h: 3, hp: 800, cost: { wood: 150, gold: 50 }, time: 40,
    research: ['weapons', 'armor'], height: 26,
    desc: 'Researches weapon and armor upgrades for all your soldiers.',
  },
  port: {
    name: 'Port', icon: '⚓', w: 3, h: 3, hp: 1000, cost: { wood: 200, stone: 75 }, time: 50,
    trains: ['warship'], shore: true, height: 24,
    desc: 'Must be built on the lake shore. Trains Warships.',
  },
  tower: {
    name: 'Watch Tower', icon: '🗼', w: 2, h: 2, hp: 700, cost: { wood: 80, stone: 120 }, time: 40,
    atk: 11, atkType: 'pierce', range: 7.5, cd: 1.6, height: 54,
    desc: 'Defensive tower that shoots arrows at nearby enemies.',
  },
  lodge: {
    name: 'Hunters Lodge', icon: '🌿', w: 3, h: 3, hp: 800, cost: { wood: 200, stone: 30 }, time: 40, faction: 'rangers',
    trains: ['warden', 'treant'], research: ['fletching', 'stride'], height: 26,
    desc: 'Ironwood only. Trains Wardens and Treants; researches Ironwood upgrades.',
  },
  siegecamp: {
    name: 'Siege Camp', icon: '🪨', w: 3, h: 3, hp: 1000, cost: { wood: 200, stone: 100 }, time: 50, faction: 'legion',
    trains: ['catapult'], research: ['siegecraft', 'discipline'], height: 24,
    desc: 'Sunhold only. Builds Catapults; researches Sunhold upgrades.',
  },
  wizardtower: {
    name: 'Wizard Tower', icon: '🔮', w: 3, h: 3, hp: 700, cost: { wood: 150, stone: 100, gold: 150 }, time: 60,
    trains: ['wizard'], height: 52,
    desc: 'Trains Wizards, who hurl fireballs from afar.',
  },
};
for (const k in BUILDING_DEFS) BUILDING_DEFS[k].armor = { melee: 4, pierce: 12, siege: 0 };
for (const k in UNIT_DEFS) UNIT_DEFS[k].id = k;
for (const k in BUILDING_DEFS) BUILDING_DEFS[k].id = k;

// Upgrades. cost/time grow linearly with the level being researched.
function techDef(o) {
  o.cost = (lvl) => ({ food: o.base.food + o.step.food * lvl, gold: o.base.gold + o.step.gold * lvl });
  o.time = (lvl) => o.tbase + o.tstep * lvl;
  return o;
}
const TECHS = {
  weapons: techDef({ name: 'Forged Weapons', icon: '⚔️', max: 2, desc: '+2 attack for all soldiers (per level).',
    base: { food: 150, gold: 100 }, step: { food: 100, gold: 75 }, tbase: 40, tstep: 15 }),
  armor: techDef({ name: 'Plate Armor', icon: '🛡️', max: 2, desc: '+1 melee and pierce armor for all soldiers (per level).',
    base: { food: 150, gold: 100 }, step: { food: 100, gold: 75 }, tbase: 40, tstep: 15 }),
  /* faction upgrades, researched at the faction's own building (Hunters Lodge / Siege Camp) */
  fletching: techDef({ name: 'Ironwood Fletching', icon: '🏹', max: 2, desc: 'Rangers: +15% damage for archers and wardens (per level).',
    base: { food: 120, gold: 80 }, step: { food: 80, gold: 60 }, tbase: 40, tstep: 15 }),
  stride: techDef({ name: 'Woodland Stride', icon: '👢', max: 2, desc: 'Rangers: +8% movement speed for all soldiers (per level).',
    base: { food: 100, gold: 60 }, step: { food: 75, gold: 50 }, tbase: 35, tstep: 15 }),
  siegecraft: techDef({ name: 'Siegecraft', icon: '⚙️', max: 2, desc: 'Legion: +20% damage for catapults and warships (per level).',
    base: { food: 150, gold: 100 }, step: { food: 100, gold: 75 }, tbase: 40, tstep: 15 }),
  discipline: techDef({ name: 'Legion Discipline', icon: '🦅', max: 2, desc: 'Legion: +10% damage for swordsmen, spearmen, cavalry and paladins (per level).',
    base: { food: 130, gold: 90 }, step: { food: 90, gold: 70 }, tbase: 40, tstep: 15 }),
};

const DIFFS = {
  easy:   { gather: 0.8,  maxB: 16, wave: 10, grow: 3, pace: 1.4,  bonus: 0,   think: 1.0 },
  normal: { gather: 1.0,  maxB: 24, wave: 9,  grow: 4, pace: 1.0,  bonus: 100, think: 0.7 },
  hard:   { gather: 1.05, maxB: 28, wave: 8,  grow: 5, pace: 0.85, bonus: 150, think: 0.55 },
};

// Index orders shared with the C core (the order of the keys above).
const UNIT_KEYS = Object.keys(UNIT_DEFS);
const BUILDING_KEYS = Object.keys(BUILDING_DEFS);
const NODE_KEYS = Object.keys(NODE_DEFS);
const TECH_KEYS = Object.keys(TECHS);
const DIFF_KEYS = Object.keys(DIFFS);
/* Playable factions. Menu index i is core faction i + 1 (0 = classic, used by tests); the AI takes the other one.
   The multipliers live in c/game.c (FAC); keep the descriptions in step with them. */
const FACTIONS = {
  rangers: { name: 'Ironwood Rangers', desc: 'Archers and spearmen cost 15% less, archers hit 20% harder. Unique: Warden skirmisher. Cavalry is frailer.' },
  legion:  { name: 'Sunhold Legion',   desc: 'Swordsmen +15% health and +10% damage, cavalry +10% health and +8% speed. Unique: Catapult siege engine.' },
};
const FACTION_KEYS = Object.keys(FACTIONS);
/* Selectable maps. The order is the index passed to g_set_map in the C core. */
const MAPS = {
  lake:   { name: 'Central Lake',  desc: 'Classic. A big lake splits the middle; build Ports and fight on the water. A few hills and marshes.' },
  plains: { name: 'Open Plains',   desc: 'No water, wide open ground, sparse groves and rolling hills. Wood is scarce, armies move fast.' },
  river:  { name: 'Twin Fords',    desc: 'A winding river with three fords. Hold the crossings or sail the river.' },
  ponds:  { name: 'Pond Country',  desc: 'Scattered ponds and boggy marsh break up the land. Lots of room to expand, lots of detours.' },
  forest: { name: 'Deep Forest',   desc: 'Thick woods fill the map. Lumber is plentiful; only a narrow road links the bases.' },
  highlands: { name: 'Highlands',   desc: 'No water, but rock ridges wall off the land into passes and choke points. Hold the gaps.' },
};
const MAP_KEYS = Object.keys(MAPS);

/* Background music: an original 6/8 dance tune in D Dorian. Notes are [midi, length in eighth notes]; every phrase is
 * four bars of six eighths. `bass` holds one root note per bar. The form plays the phrases in order, then rests. */
const MUSIC = {
  eighth: 0.27,                                   // seconds per eighth note (about 111 bpm dotted-quarter pulse)
  A: { melody: [[62, 2], [65, 1], [69, 3],  [67, 2], [65, 1], [64, 3],  [62, 2], [65, 1], [69, 2], [72, 1],  [71, 2], [69, 1], [69, 3]],
       bass: [50, 50, 55, 57] },
  B: { melody: [[69, 2], [72, 1], [74, 3],  [72, 2], [69, 1], [67, 3],  [65, 2], [67, 1], [69, 2], [65, 1],  [64, 2], [65, 1], [62, 3]],
       bass: [57, 55, 53, 50] },
  form: ['A', 'A', 'B', 'A'],
  rest: 30,                                       // silent eighths between two performances
  drone: [38, 45],                                // D2 and A2 held under the whole piece
};

/* -------------------------------- Helpers -------------------------------- */

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
function canAfford(res, cost) {
  for (const k in cost) if ((res[k] || 0) < cost[k]) return false;
  return true;
}
function missingRes(res, cost) {
  for (const k in cost) if ((res[k] || 0) < cost[k]) return k;
  return null;
}
const centerOf = (e) => (e.kind === 'unit' ? { x: e.x, y: e.y } : { x: e.x + e.w / 2, y: e.y + e.h / 2 });

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MAP_W, MAP_H, TILE_W, TILE_H, MAX_POP, T_GRASS, T_WATER, T_SAND, T_CLIFF, T_HILL, T_MARSH, FARM_RATE, FARM_SLOTS, TEAMS, RES_ICON, RES_LIST,
    ATK_TYPES, CLASSES, NODE_DEFS, UNIT_DEFS, BUILDING_DEFS, TECHS, DIFFS, MAPS, MAP_KEYS, FACTIONS, FACTION_KEYS, MUSIC, UNIT_KEYS, BUILDING_KEYS, NODE_KEYS, TECH_KEYS, DIFF_KEYS,
    clamp, dist, canAfford, missingRes, centerOf,
  };
}
