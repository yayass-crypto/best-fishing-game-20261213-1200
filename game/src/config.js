// Prism Shoal — tuning, species and shop stock. One job: data.
export const W = 1280, H = 720;
export const WATER_Y = 300;          // surface line
export const DOCK_X = 300;           // end of the dock
export const DAY_START = 6 * 60;     // 06:00 in minutes
export const DAY_END = 18 * 60;      // 18:00 — market closes
export const DAYS = 3;
export const TARGET_COINS = 320;     // earn this across 3 days to win
export const START_COINS = 40;

export const ZONES = [
  { id: 'shallows', name: 'Shallows', key: '1', y0: 316, y1: 432, tint: 'rgba(94,234,212,0.10)', cast: [430, 700] },
  { id: 'midwater', name: 'Midwater', key: '2', y0: 432, y1: 556, tint: 'rgba(56,189,248,0.10)', cast: [640, 950] },
  { id: 'deep', name: 'The Deep', key: '3', y0: 556, y1: 700, tint: 'rgba(99,102,241,0.14)', cast: [850, 1180] },
];

// rarity: weight in the draw; price: coins per kg; fight: tension-duel strength
export const SPECIES = [
  { id:'minnow',  name:'Paper Minnow',    zone:0, rarity:34, kg:[0.1,0.4], price:6, fight:0.55, body:'#fde68a', fin:'#f59e0b', stripe:'#fff7ed', len:34 },
  { id:'darter',  name:'Coral Darter',    zone:0, rarity:26, kg:[0.3,0.9], price:9, fight:0.75, body:'#fb7185', fin:'#e11d48', stripe:'#ffe4e6', len:46 },
  { id:'perch',   name:'Sunband Perch',   zone:0, rarity:18, kg:[0.6,1.6], price:12, fight:0.95, body:'#facc15', fin:'#ca8a04', stripe:'#713f12', len:58 },
  { id:'koi',     name:'Prism Koi',       zone:0, rarity:6,  kg:[1.2,3.0], price:30, fight:1.25, body:'#ffffff', fin:'#f97316', stripe:'#fb923c', len:72 },
  { id:'trout',   name:'Glass Trout',     zone:1, rarity:30, kg:[0.8,2.2], price:14, fight:1.05, body:'#7dd3fc', fin:'#0284c7', stripe:'#e0f2fe', len:66 },
  { id:'bass',    name:'Jade Bass',       zone:1, rarity:24, kg:[1.0,3.2], price:17, fight:1.2,  body:'#34d399', fin:'#047857', stripe:'#064e3b', len:76 },
  { id:'eel',     name:'Ribbon Eel',      zone:1, rarity:14, kg:[0.7,2.0], price:22, fight:1.35, body:'#a78bfa', fin:'#7c3aed', stripe:'#ede9fe', len:92 },
  { id:'salmon',  name:'Ember Salmon',    zone:1, rarity:8,  kg:[2.0,5.0], price:27, fight:1.5,  body:'#fca5a5', fin:'#dc2626', stripe:'#7f1d1d', len:88 },
  { id:'catfish', name:'Mossback Catfish',zone:2, rarity:28, kg:[2.0,6.0], price:19, fight:1.45, body:'#64748b', fin:'#334155', stripe:'#cbd5e1', len:96 },
  { id:'sturgeon',name:'Slate Sturgeon',  zone:2, rarity:20, kg:[3.0,8.0], price:24, fight:1.65, body:'#94a3b8', fin:'#475569', stripe:'#f1f5f9', len:108 },
  { id:'lantern', name:'Lantern Angler',  zone:2, rarity:10, kg:[1.5,4.0], price:40, fight:1.7,  body:'#312e81', fin:'#6366f1', stripe:'#fde047', len:84 },
  { id:'levi',    name:'Shoal Leviathan', zone:2, rarity:3,  kg:[8.0,16.0],price:55,fight:2.1,  body:'#0f766e', fin:'#134e4a', stripe:'#5eead4', len:138 },
];

export const BAITS = [
  { id:'worm',  name:'Garden Worm', cost:0,  rareBoost:1.0, biteSpeed:1.0, desc:'Free. Honest.' },
  { id:'shrimp',name:'Pink Shrimp', cost:6,  rareBoost:1.9, biteSpeed:1.25, desc:'Rare fish notice.' },
  { id:'glow',  name:'Glow Lure',   cost:14, rareBoost:3.2, biteSpeed:1.1, desc:'The deep looks up.' },
];

export const RODS = [
  { name:'Bamboo Rod', cost:0,   power:1.0 },
  { name:'Cedar Rod',  cost:60,  power:1.3 },
  { name:'Prism Rod',  cost:150, power:1.65 },
];
