/* =========================================================
   ☁️ Sky Garden — a cozy farm on the clouds
   by Dat Ta · sound & music: sound.js

   Saving: everything is stored in this browser (localStorage)
   and crops keep growing in real time while the page is closed.
   A backup code (More ⚙️) moves a garden to another device.
   ========================================================= */
(() => {
'use strict';

const { sfx, beep } = window.GameSound;

/* ---------------- helpers ---------------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const nf = n => Math.floor(n).toLocaleString('en-US');

function fmtDur(sec) {
    sec = Math.max(0, Math.ceil(sec));
    if (sec < 60) return sec + 's';
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return `${h}h ${String(m).padStart(2, '0')}m`;
    return `${m}m ${String(s).padStart(2, '0')}s`;
}
const price = (cost, cur) => cur === 'g' ? `💎${nf(cost)}` : `🪙${nf(cost)}`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

let toastTimer = null;
function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
function floaty(parent, text) {
    if (!parent) return;
    const s = document.createElement('span');
    s.className = 'floaty';
    s.textContent = text;
    parent.appendChild(s);
    setTimeout(() => s.remove(), 1000);
}
function confetti() {
    const box = $('#confetti');
    const bits = ['🎉', '✨', '⭐', '🌸', '💖', '🍀', '🎊'];
    for (let i = 0; i < 40; i++) {
        const s = document.createElement('span');
        s.textContent = pick(bits);
        s.style.left = rand(0, 100) + 'vw';
        s.style.animationDelay = rand(0, .6) + 's';
        s.style.animationDuration = rand(1.6, 2.8) + 's';
        s.style.fontSize = rand(16, 30) + 'px';
        box.appendChild(s);
        setTimeout(() => s.remove(), 3600);
    }
}

/* =========================================================
   GAME DATA
   ========================================================= */
// id, name, emoji, category, level, cost, currency, grow(s), regrow(s), harvests, yield, sell, xp, bud colour
const PLANT_ROWS = [
    ['carrot',     'Carrot',         '🥕', 'root',   1,   5, 'c',   30,    0, 1, 2,    6,   2],
    ['potato',     'Potato',         '🥔', 'root',   1,   8, 'c',   60,    0, 1, 3,    5,   3],
    ['tulip',      'Tulip',          '🌷', 'flower', 2,  12, 'c',   90,    0, 1, 1,   30,   4, '#ff8fb1'],
    ['tomato',     'Tomato',         '🍅', 'vine',   2,  15, 'c',  120,   60, 3, 3,    6,   5],
    ['corn',       'Corn',           '🌽', 'vine',   3,  18, 'c',  180,    0, 1, 2,   18,   6],
    ['strawberry', 'Strawberry',     '🍓', 'bush',   3,  20, 'c',  240,  120, 4, 3,    7,   7],
    ['cucumber',   'Cucumber',       '🥒', 'vine',   4,  24, 'c',  300,  150, 3, 3,    9,   8],
    ['sunflower',  'Sunflower',      '🌻', 'flower', 4,  30, 'c',  420,    0, 1, 1,   85,  10, '#ffd76a'],
    ['clover',     'Lucky Clover',   '🍀', 'flower', 5,  45, 'c',  600,    0, 1, 1,  120,  12],
    ['chili',      'Chili',          '🌶️', 'bush',   5,  32, 'c',  360,  180, 4, 4,    6,  10],
    ['eggplant',   'Eggplant',       '🍆', 'vine',   6,  40, 'c',  600,  300, 3, 2,   22,  12],
    ['watermelon', 'Watermelon',     '🍉', 'vine',   6,  55, 'c',  900,    0, 1, 1,  160,  16],
    ['rose',       'Rose',           '🌹', 'flower', 7,  60, 'c', 1200,    0, 1, 1,  190,  18, '#ff5c7a'],
    ['grape',      'Grapes',         '🍇', 'vine',   8,  70, 'c', 1200,  600, 5, 2,   30,  20],
    ['starbloom',  'Starbloom',      '⭐', 'magic',  8,   3, 'g', 1800,    0, 1, 1,  500,  40],
    ['pumpkin',    'Pumpkin',        '🎃', 'vine',   9,  80, 'c', 1800,    0, 1, 1,  300,  24],
    ['hydrangea',  'Hydrangea',      '💠', 'flower',10,  95, 'c', 2100,    0, 1, 1,  330,  27],
    ['pineapple',  'Pineapple',      '🍍', 'bush',  10,  90, 'c', 2400,    0, 1, 1,  380,  28],
    ['hyacinth',   'Hyacinth',       '🪻', 'flower',11, 100, 'c', 2700,    0, 1, 1,  420,  30, '#b18cff'],
    ['apple',      'Apple Tree',     '🍎', 'tree',  12, 150, 'c', 3600, 1800, 6, 3,   40,  36],
    ['moonbell',   'Moonbell',       '🌙', 'magic', 12,   5, 'g', 3600,    0, 1, 1, 1100,  70],
    ['orange',     'Orange Tree',    '🍊', 'tree',  13, 170, 'c', 3600, 1800, 6, 3,   46,  38],
    ['orchid',     'Orchid',         '🌺', 'flower',13, 130, 'c', 3000,    0, 1, 1,  560,  40],
    ['cherry',     'Cherry Tree',    '🍒', 'tree',  14, 200, 'c', 4800, 2400, 6, 3,   55,  42],
    ['blossom',    'Cherry Blossom', '🌸', 'flower',15, 220, 'c', 5400,    0, 1, 1,  900,  46, '#ffc0d6'],
    ['peach',      'Peach Tree',     '🍑', 'tree',  16, 260, 'c', 6000, 3000, 6, 3,   70,  50],
    ['rainbowrose','Rainbow Rose',   '🌈', 'magic', 16,   8, 'g', 5400,    0, 1, 1, 1800, 100],
    ['blueberry',  'Blueberry',      '🫐', 'bush',  17, 240, 'c', 4200, 2100, 5, 4,   30,  48],
    ['lotus',      'Sky Lotus',      '🪷', 'flower',18, 300, 'c', 7200,    0, 1, 1, 1300,  60, '#ffb3d1'],
    ['crystal',    'Crystal Fern',   '💎', 'magic', 20,  12, 'g', 7200,    0, 1, 1,    0, 150],
];
const PLANTS = PLANT_ROWS.map(r => ({
    id: r[0], name: r[1], e: r[2], cat: r[3], lv: r[4], cost: r[5], cur: r[6],
    grow: r[7], regrow: r[8] || r[7], harvests: r[9], yld: r[10], sell: r[11], xp: r[12], c: r[13],
    gemYield: r[0] === 'crystal' ? 2 : 0,
}));
const PLANT = Object.fromEntries(PLANTS.map(p => [p.id, p]));
const CATS = [
    ['all', 'All'], ['root', '🥕 Roots'], ['bush', '🍓 Bushes'], ['vine', '🍅 Vines'],
    ['flower', '🌷 Flowers'], ['tree', '🍎 Trees'], ['magic', '✨ Magic'],
];

// pots: colours = [body, rim]
const POTS = [
    { id: 'clay',    name: 'Terracotta',   lv: 1,  cost: 20,  cur: 'c', colors: ['#e48a5a', '#f2a070'], speed: 0,   yld: 0, water: 0,   xp: 0 },
    { id: 'sky',     name: 'Sky Glaze',    lv: 2,  cost: 90,  cur: 'c', colors: ['#8ec9ff', '#b9ddff'], speed: .10, yld: 0, water: 0,   xp: 0 },
    { id: 'sakura',  name: 'Sakura Dots',  lv: 3,  cost: 160, cur: 'c', colors: ['#ffb6cb', '#ffd3e0'], speed: 0,   yld: 0, water: 0,   xp: .25 },
    { id: 'mint',    name: 'Mint Stripes', lv: 4,  cost: 220, cur: 'c', colors: ['#9fe5cf', '#c6f2e3'], speed: .05, yld: 0, water: .6,  xp: 0 },
    { id: 'sunny',   name: 'Sunny Smile',  lv: 6,  cost: 380, cur: 'c', colors: ['#ffd66b', '#ffe69c'], speed: .15, yld: 0, water: 0,   xp: .1 },
    { id: 'ocean',   name: 'Ocean Swirl',  lv: 7,  cost: 450, cur: 'c', colors: ['#3c7fe0', '#cfe7ff'], speed: .10, yld: 0, water: .5,  xp: 0 },
    { id: 'lilac',   name: 'Starry Lilac', lv: 8,  cost: 560, cur: 'c', colors: ['#c4b0ff', '#ddd0ff'], speed: .05, yld: 1, water: 0,   xp: 0 },
    { id: 'panda',   name: 'Panda Buddy',  lv: 10, cost: 760, cur: 'c', colors: ['#ffffff', '#f1f1f1'], speed: .10, yld: 0, water: .3,  xp: .3 },
    { id: 'frog',    name: 'Froggy',       lv: 11, cost: 12,  cur: 'g', colors: ['#8fd96a', '#aee68e'], speed: .15, yld: 0, water: 1,   xp: .1 },
    { id: 'royal',   name: 'Royal Gold',   lv: 12, cost: 20,  cur: 'g', colors: ['#ffcf4a', '#ffe28a'], speed: .25, yld: 1, water: .3,  xp: .1 },
    { id: 'jade',    name: 'Jade Cloud',   lv: 14, cost: 28,  cur: 'g', colors: ['#3fc28c', '#e3fff2'], speed: .30, yld: 1, water: .5,  xp: .2 },
    { id: 'rainbow', name: 'Rainbow',      lv: 15, cost: 35,  cur: 'g', colors: ['#ffffff', '#ffffff'], speed: .30, yld: 1, water: 1,   xp: .2 },
    { id: 'starry',  name: 'Night Sky',    lv: 16, cost: 40,  cur: 'g', colors: ['#2b2f7a', '#7f8bff'], speed: .35, yld: 1, water: 1,   xp: .3 },
    { id: 'moss',    name: 'Glow Moss',    lv: 99, cost: 0,   cur: 'c', colors: ['#5fd640', '#eaff9a'], speed: .25, yld: 0, water: 0,   xp: .1, hidden: true },
    { id: 'crystal', name: 'Crystal',      lv: 18, cost: 50,  cur: 'g', colors: ['#bff3ff', '#e0fbff'], speed: .40, yld: 2, water: 1,   xp: .5 },
];
const POT = Object.fromEntries(POTS.map(p => [p.id, p]));

const DECOR = [
    { id: 'mushroom', e: '🍄', name: 'Mushroom',      lv: 1,  cost: 60,  cur: 'c', charm: 1 },
    { id: 'lantern',  e: '🏮', name: 'Lantern',       lv: 2,  cost: 120, cur: 'c', charm: 2 },
    { id: 'chime',    e: '🎐', name: 'Wind Chime',    lv: 3,  cost: 150, cur: 'c', charm: 2 },
    { id: 'snowman',  e: '⛄', name: 'Snowman',       lv: 4,  cost: 200, cur: 'c', charm: 3 },
    { id: 'xmas',     e: '🎄', name: 'Pine Tree',     lv: 5,  cost: 260, cur: 'c', charm: 3 },
    { id: 'kite',     e: '🪁', name: 'Kite',          lv: 6,  cost: 320, cur: 'c', charm: 4 },
    { id: 'cottage',  e: '🏡', name: 'Cottage',       lv: 7,  cost: 450, cur: 'c', charm: 5 },
    { id: 'fountain', e: '⛲', name: 'Fountain',      lv: 9,  cost: 650, cur: 'c', charm: 6 },
    { id: 'carousel', e: '🎠', name: 'Carousel',      lv: 11, cost: 900, cur: 'c', charm: 8 },
    { id: 'rainbow',  e: '🌈', name: 'Rainbow',       lv: 12, cost: 10,  cur: 'g', charm: 10 },
    { id: 'castle',   e: '🏰', name: 'Sky Castle',    lv: 15, cost: 25,  cur: 'g', charm: 15 },
    { id: 'unicorn',  e: '🦄', name: 'Unicorn',       lv: 18, cost: 30,  cur: 'g', charm: 18 },
];
const DEC = Object.fromEntries(DECOR.map(d => [d.id, d]));
const MAX_CHARM = 80;

// hanging ornaments: 9 hooks under every cloud floor
const HANGS = [
    { id: 'chime',     e: '🎐', name: 'Wind Chime',       lv: 1,  cost: 80,  cur: 'c', charm: 1 },
    { id: 'heart',     e: '💗', name: 'Sweet Heart',      lv: 2,  cost: 120, cur: 'c', charm: 1 },
    { id: 'clover',    e: '🍀', name: 'Golden Clover',    lv: 3,  cost: 180, cur: 'c', charm: 2 },
    { id: 'pclover',   e: '💜', name: 'Lilac Clover',     lv: 4,  cost: 220, cur: 'c', charm: 2 },
    { id: 'star',      e: '⭐', name: 'Wishing Star',     lv: 5,  cost: 280, cur: 'c', charm: 2 },
    { id: 'lantern',   e: '🏮', name: 'Paper Lantern',    lv: 7,  cost: 380, cur: 'c', charm: 3 },
    { id: 'butterfly', e: '🦋', name: 'Crystal Butterfly',lv: 9,  cost: 520, cur: 'c', charm: 3 },
    { id: 'moon',      e: '🌙', name: 'Sleepy Moon',      lv: 11, cost: 10,  cur: 'g', charm: 4 },
    { id: 'bell',      e: '🔔', name: 'Golden Bell',      lv: 13, cost: 15,  cur: 'g', charm: 4 },
    { id: 'gem',       e: '💎', name: 'Rainbow Gem',      lv: 15, cost: 22,  cur: 'g', charm: 5 },
];
const HANG = Object.fromEntries(HANGS.map(h => [h.id, h]));
const PETS = ['squirrel', 'bluebird', 'hen', 'canary', 'bunny', 'cardinal'];
const GROTTO_SLOTS = 8;

const FLOORS = [
    { name: 'Cotton Cloud',  lv: 1,  cost: 0,    cur: 'c', deck: '#ffffff' },
    { name: 'Peach Cloud',   lv: 3,  cost: 400,  cur: 'c', deck: '#ffe2d2' },
    { name: 'Lilac Cloud',   lv: 6,  cost: 1500, cur: 'c', deck: '#ece1ff' },
    { name: 'Mint Cloud',    lv: 9,  cost: 4000, cur: 'c', deck: '#d6f6ea' },
    { name: 'Golden Cloud',  lv: 13, cost: 40,   cur: 'g', deck: '#fff0b8' },
    { name: 'Rainbow Cloud', lv: 17, cost: 80,   cur: 'g', deck: 'rainbow' },
];
const SLOTS_PER_FLOOR = 9;
const sprinklerCost = f => 250 * (f + 1);
const ladybugCost   = f => 150 * (f + 1);
const GOLD_CAN = { cost: 600, lv: 4 };

const NPCS = ['🐰 Bunny', '🐻 Bear', '🐱 Kitty', '🦊 Fox', '🐼 Panda', '🐧 Penguin', '🐸 Froggy', '🐷 Piggy', '🐨 Koala', '🦔 Hedgy', '🐹 Hammy', '🦉 Owlie'];

const GOALS = [
    { id: 'h10',   name: 'First basket',      desc: 'Harvest 10 times',              stat: 'harvest',  n: 10,    gems: 2 },
    { id: 'h100',  name: 'Busy farmer',       desc: 'Harvest 100 times',             stat: 'harvest',  n: 100,   gems: 5 },
    { id: 'h500',  name: 'Harvest hero',      desc: 'Harvest 500 times',             stat: 'harvest',  n: 500,   gems: 15 },
    { id: 'p25',   name: 'Green thumb',       desc: 'Plant 25 seeds',                stat: 'plant',    n: 25,    gems: 2 },
    { id: 'p200',  name: 'Seed whisperer',    desc: 'Plant 200 seeds',               stat: 'plant',    n: 200,   gems: 8 },
    { id: 'o5',    name: 'Good neighbour',    desc: 'Complete 5 orders',             stat: 'orders',   n: 5,     gems: 3 },
    { id: 'o30',   name: 'Town favourite',    desc: 'Complete 30 orders',            stat: 'orders',   n: 30,    gems: 10 },
    { id: 'b10',   name: 'Bug catcher',       desc: 'Catch 10 bugs',                 stat: 'bugs',     n: 10,    gems: 2 },
    { id: 'e1k',   name: 'Piggy bank',        desc: 'Earn 1,000 coins',              stat: 'earned',   n: 1000,  gems: 3 },
    { id: 'e20k',  name: 'Cloud tycoon',      desc: 'Earn 20,000 coins',             stat: 'earned',   n: 20000, gems: 12 },
    { id: 'f2',    name: 'Higher & higher',   desc: 'Unlock 2 cloud floors',         stat: 'floors',   n: 2,     gems: 3 },
    { id: 'f4',    name: 'Sky scraper',       desc: 'Unlock 4 cloud floors',         stat: 'floors',   n: 4,     gems: 10 },
    { id: 'd3',    name: 'Interior designer', desc: 'Place 3 decorations',           stat: 'decor',    n: 3,     gems: 3 },
    { id: 'pt5',   name: 'Pot collector',     desc: 'Own 5 different pot styles',    stat: 'potTypes', n: 5,     gems: 5 },
    { id: 'lv10',  name: 'Sky master',        desc: 'Reach level 10',                stat: 'level',    n: 10,    gems: 10 },
    { id: 'fi10',  name: 'Little angler',     desc: 'Catch 10 fish in the grotto',   stat: 'fish',     n: 10,    gems: 3 },
    { id: 'sp5',   name: 'Lucky royal',       desc: 'Spin the castle wheel 5 times', stat: 'spins',    n: 5,     gems: 3 },
    { id: 'r3',    name: 'Rain dancer',       desc: 'Enjoy 3 sky showers',           stat: 'rain',     n: 3,     gems: 2 },
];

const xpNeed = lv => Math.round(25 * Math.pow(lv, 1.45));

/* =========================================================
   STATE  (load · save · offline growth)
   ========================================================= */
const KEY = 'cloudyAcres.v2';

function newFloor() { return { slots: Array(SLOTS_PER_FLOOR).fill(null), decor: [null, null], hang: Array(SLOTS_PER_FLOOR).fill(null), sprinkler: false, ladybug: false }; }
// the grotto: plants grow straight in glowing moss, fed by an underground spring (never thirsty)
function newGrotto() { return { slots: Array.from({ length: GROTTO_SLOTS }, () => ({ pot: 'moss', p: null })), decor: [null, null], hang: [], sprinkler: true, ladybug: false }; }
function newState() {
    const f = newFloor();
    f.slots[0] = { pot: 'clay', p: { id: 'carrot', g: 30000, w: 20000, h: 0, bug: false } };   // ready to harvest
    f.slots[1] = { pot: 'clay', p: { id: 'carrot', g: 12000, w: 20000, h: 0, bug: false } };
    f.slots[2] = { pot: 'clay', p: null };
    f.slots[3] = { pot: 'clay', p: null };
    f.slots[4] = { pot: 'clay', p: null };
    f.decor[0] = 'mushroom';
    return {
        v: 2, coins: 120, gems: 5, xp: 0, level: 1,
        floors: [f],
        inv: { pots: { clay: 1 }, decor: {}, hang: {}, fert: 3, produce: {} },
        grotto: newGrotto(),
        upgrades: { goldCan: false },
        orders: [], goals: {},
        stats: { harvest: 0, plant: 0, earned: 0, orders: 0, bugs: 0, rain: 0, fish: 0, spins: 0 },
        lastSeed: 'carrot', lastDaily: '', notify: false,
        created: Date.now(), saved: Date.now(), tutorial: true,
    };
}
function valid(s) {
    return s && typeof s === 'object' && Array.isArray(s.floors) && s.floors.length >= 1 &&
           typeof s.coins === 'number' && s.inv && typeof s.inv === 'object';
}
function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    if (!valid(s)) s = newState();
    // fill in anything missing (older saves)
    const d = newState();
    for (const k of Object.keys(d)) if (s[k] === undefined) s[k] = d[k];
    for (const k of Object.keys(d.inv)) if (s.inv[k] === undefined) s.inv[k] = d.inv[k];
    for (const k of Object.keys(d.stats)) if (s.stats[k] === undefined) s.stats[k] = 0;
    // floors now hold one row of 9 pots: extra pots go to storage, plants on them are refunded
    s.floors.forEach(f => {
        if (!Array.isArray(f.slots)) f.slots = [];
        f.slots.slice(SLOTS_PER_FLOOR).forEach(sl => {
            if (!sl) return;
            if (POT[sl.pot]) s.inv.pots[sl.pot] = (s.inv.pots[sl.pot] || 0) + 1;
            if (sl.p && PLANT[sl.p.id]) { const d = PLANT[sl.p.id]; if (d.cur === 'g') s.gems += d.cost; else s.coins += d.cost; }
        });
        while (f.slots.length < SLOTS_PER_FLOOR) f.slots.push(null);
        f.slots.length = SLOTS_PER_FLOOR;
        if (!Array.isArray(f.decor)) f.decor = [null, null];
        if (!Array.isArray(f.hang)) f.hang = Array(SLOTS_PER_FLOOR).fill(null);
        f.hang = f.hang.slice(0, SLOTS_PER_FLOOR).map(h => (h && HANG[h]) ? h : null);
        while (f.hang.length < SLOTS_PER_FLOOR) f.hang.push(null);
    });
    if (!s.grotto || !Array.isArray(s.grotto.slots)) s.grotto = newGrotto();
    s.grotto.slots = s.grotto.slots.slice(0, GROTTO_SLOTS).map(sl => ({ pot: 'moss', p: sl && sl.p && PLANT[sl.p.id] ? sl.p : null }));
    while (s.grotto.slots.length < GROTTO_SLOTS) s.grotto.slots.push({ pot: 'moss', p: null });
    s.grotto.sprinkler = true;
    if (!s.inv.hang) s.inv.hang = {};
    // drop anything unknown (e.g. a plant removed in an update)
    s.floors.forEach(f => f.slots.forEach((sl, i) => {
        if (sl && !POT[sl.pot]) f.slots[i] = null;
        else if (sl && sl.p && !PLANT[sl.p.id]) sl.p = null;
    }));
    return s;
}
let S = load();
let saveOk = true, saveLocked = false;
function save() {
    if (saveLocked) return;
    S.saved = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; }
    catch (e) { saveOk = false; }
}

/* ---------- growth maths ---------- */
const potOf  = sl => POT[sl.pot];
const speedOf = sl => (1 + potOf(sl).speed) * (sl.p && sl.p.bug ? 0.5 : 1);
const waterDur = sl => Math.max(20, PLANT[sl.p.id].grow * 0.45) * 1000 * (1 + potOf(sl).water + (S.upgrades.goldCan ? 0.5 : 0));
const cycleNeed = p => (p.h === 0 ? PLANT[p.id].grow : PLANT[p.id].regrow) * 1000;
const isRipe = p => p && p.g >= cycleNeed(p);
const isDry  = p => p && !isRipe(p) && p.w <= 0;
const msLeft = sl => (cycleNeed(sl.p) - sl.p.g) / speedOf(sl);
const progress = p => clamp(p.g / cycleNeed(p), 0, 1);

function tickSlot(sl, floor, dt) {
    const p = sl && sl.p;
    if (!p || isRipe(p)) return;
    if (floor.sprinkler) p.w = waterDur(sl);
    const wet = Math.min(dt, p.w);
    p.w = Math.max(0, p.w - dt);
    p.g = Math.min(cycleNeed(p), p.g + wet * speedOf(sl));
}
function eachSlot(fn) {
    S.floors.forEach((f, fi) => f.slots.forEach((sl, si) => fn(sl, f, fi, si)));
    S.grotto.slots.forEach((sl, si) => fn(sl, S.grotto, 'g', si));
}
const FL = f => f === 'g' ? S.grotto : S.floors[f];

function counts() {
    let ripe = 0, dry = 0, bugs = 0, growing = 0;
    eachSlot(sl => {
        if (!sl || !sl.p) return;
        if (isRipe(sl.p)) ripe++;
        else { growing++; if (sl.p.w <= 0) dry++; }
        if (sl.p.bug) bugs++;
    });
    return { ripe, dry, bugs, growing };
}

/* ---------- catch up on time spent away ---------- */
const away = Math.max(0, Date.now() - (S.saved || Date.now()));
const before = counts();
if (away > 1000) {
    eachSlot((sl, f) => tickSlot(sl, f, away));
    if (away > 10 * 60 * 1000) {
        eachSlot((sl, f) => { if (sl && sl.p && !isRipe(sl.p) && !f.ladybug && Math.random() < 0.3) sl.p.bug = true; });
    }
}
const after = counts();

/* =========================================================
   DERIVED VALUES
   ========================================================= */
function charm() {
    let c = 0;
    S.floors.forEach(f => (f.hang || []).forEach(h => { if (h && HANG[h]) c += HANG[h].charm; }));
    S.floors.forEach(f => f.decor.forEach(d => { if (d && DEC[d]) c += DEC[d].charm; }));
    return Math.min(MAX_CHARM, c);
}
const sellPrice = id => Math.round(PLANT[id].sell * (1 + charm() / 100));
function statValue(stat) {
    switch (stat) {
        case 'floors': return S.floors.length;
        case 'level': return S.level;
        case 'decor': { let n = 0; S.floors.forEach(f => { f.decor.forEach(d => { if (d) n++; }); (f.hang || []).forEach(h => { if (h) n++; }); }); return n; }
        case 'potTypes': {
            const set = new Set(Object.keys(S.inv.pots).filter(k => S.inv.pots[k] > 0));
            eachSlot(sl => { if (sl) set.add(sl.pot); });
            return set.size;
        }
        default: return S.stats[stat] || 0;
    }
}

/* =========================================================
   ECONOMY
   ========================================================= */
function canPay(cost, cur) { return cur === 'g' ? S.gems >= cost : S.coins >= cost; }
function pay(cost, cur) {
    if (!canPay(cost, cur)) {
        sfx.nope();
        toast(cur === 'g' ? `Not enough gems 💎 (need ${cost})` : `Not enough coins 🪙 (need ${nf(cost)})`);
        return false;
    }
    if (cur === 'g') S.gems -= cost; else S.coins -= cost;
    return true;
}
function earn(coins) { S.coins += coins; S.stats.earned += coins; }

function addXp(n) {
    S.xp += Math.round(n);
    let ups = [];
    while (S.xp >= xpNeed(S.level)) {
        S.xp -= xpNeed(S.level);
        S.level++;
        ups.push(S.level);
    }
    if (ups.length) levelUp(ups);
}
function levelUp(levels) {
    let coins = 0, gems = 0;
    levels.forEach(l => { coins += 40 * l; gems += l % 5 === 0 ? 3 : 1; });
    earn(coins); S.gems += gems;
    const L = S.level;
    const news = [
        ...PLANTS.filter(p => levels.includes(p.lv)).map(p => `${p.e} ${p.name}`),
        ...POTS.filter(p => levels.includes(p.lv)).map(p => `🪴 ${p.name} pot`),
        ...DECOR.filter(d => levels.includes(d.lv)).map(d => `${d.e} ${d.name}`),
        ...FLOORS.filter(f => levels.includes(f.lv)).map(f => `☁️ ${f.name} floor`),
    ];
    setTimeout(() => {
        sfx.win(); confetti();
        openModal(`🎉 Level ${L}!`, `
            <div class="levelup">
              <div class="big-emoji">🏅</div>
              <p>You reached <b>level ${L}</b>! Reward: <b>🪙${nf(coins)}</b> and <b>💎${gems}</b></p>
              ${news.length ? `<p class="muted">Now available:</p><div class="chips">${news.map(n => `<span class="chip">${n}</span>`).join('')}</div>` : ''}
              <button type="button" class="btn btn-big" data-close>Yay! 🌱</button>
            </div>`);
    }, 300);
}

/* =========================================================
   ART (drawn in farm-art.js)
   ========================================================= */
const ART = window.FarmArt;
document.body.insertAdjacentHTML('afterbegin', ART.defs());
const potArt = id => ART.pot(id);
const plantArt = (def, stage, ripe) => ART.plant(def.id, stage, ripe);
function stageOf(p) {
    if (isRipe(p)) return 3;
    const pr = progress(p);
    if (p.h > 0) return pr < .5 ? 2 : 3;   // regrowing plants stay leafy
    return pr < .12 ? 0 : pr < .4 ? 1 : pr < .7 ? 2 : 3;
}

/* =========================================================
   RENDER: floors & slots
   ========================================================= */
const floorsEl = $('#floors');
const garden = $('#garden'), world = $('#world');
const SC = window.FarmScenes;
const slotCache = new Map();

function floorBonus(fl) {
    let c = 0;
    fl.decor.forEach(d => { if (d && DEC[d]) c += DEC[d].charm; });
    (fl.hang || []).forEach(h => { if (h && HANG[h]) c += HANG[h].charm; });
    return c;
}
function bonusTags(fl) {
    const b = floorBonus(fl);
    return [b ? `<span class="bonus">+${b}% 🪙</span>` : '', fl.sprinkler ? '<span class="bonus" title="Sprinkler: never thirsty">💦 auto</span>' : '', fl.ladybug ? '<span class="bonus" title="Ladybug house: no bugs">🐞 safe</span>' : ''].join('');
}
const slotHTML = (f, s) => `<div class="slot" data-f="${f}" data-s="${s}" role="button" tabindex="0" aria-label="${f === 'g' ? 'Moss plot' : 'Pot'} ${s + 1}">
    <div class="plant"></div><div class="pot"></div><div class="hit"></div><div class="bubble"></div><div class="timer"></div></div>`;
function petsFor(fi) {
    // two little friends per floor, always the same ones for a floor
    const a = PETS[(fi * 2) % PETS.length], b = PETS[(fi * 2 + 3) % PETS.length];
    const xa = fi % 2 ? 31 : 20, xb = fi % 2 ? 76 : 64;
    return [[a, xa, fi % 2], [b, xb, (fi + 1) % 2]].map(([k, x, flip]) =>
        `<button type="button" class="pet pet-${k}${flip ? ' flip' : ''}" data-pet="${k}" style="left:${x}%" aria-label="${k}"><img alt="" src="${ART.critter(k)}"></button>`).join('');
}
function buildGrotto() {
    $('#grotto-slots').innerHTML = Array.from({ length: GROTTO_SLOTS }, (_, i) => slotHTML('g', i)).join('');
}
function bindSlots(root) {
    $$('.slot', root).forEach(el => {
        const f = el.dataset.f === 'g' ? 'g' : +el.dataset.f, s = +el.dataset.s;
        el.addEventListener('click', () => onSlot(f, s));
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSlot(f, s); } });
    });
}
function buildFloors() {
    slotCache.clear();
    let html = '';
    const n = S.floors.length;
    if (n < FLOORS.length) {
        const F = FLOORS[n];
        html += `<div class="floor floor-locked" data-theme="${n}" data-zone="f${n + 1}">
            <div class="deck">
              <div class="cloud" data-theme="${n}"></div>
              <div class="floor-label">🔒 ${n + 1} · ${F.name}</div>
              <div class="unlock-box">
                <p>${S.level >= F.lv ? '✨ Ready to unlock!' : `Unlocks at level ${F.lv}`}</p>
                <button type="button" class="btn" data-unlock-floor ${S.level < F.lv ? 'disabled' : ''}>☁️ Unlock · ${price(F.cost, F.cur)}</button>
              </div>
            </div>
          </div>`;
    }
    for (let fi = n - 1; fi >= 0; fi--) {
        const F = FLOORS[fi], fl = S.floors[fi];
        html += `<div class="floor" data-f="${fi}" data-theme="${fi}" data-zone="f${fi + 1}">
            <div class="deck">
              <div class="cloud" data-theme="${fi}"></div>
              <div class="floor-label">${fi + 1} · ${F.name}</div>
              <div class="floor-bonus">${bonusTags(fl)}</div>
              <button type="button" class="decor-spot" data-f="${fi}" data-d="0" title="Decoration"></button>
              <button type="button" class="decor-spot" data-f="${fi}" data-d="1" title="Decoration"></button>
              <div class="slots">${Array.from({ length: SLOTS_PER_FLOOR }, (_, si) => slotHTML(fi, si)).join('')}</div>
              <div class="pets">${petsFor(fi)}</div>
              <div class="hang-row">${Array.from({ length: SLOTS_PER_FLOOR }, (_, hi) =>
                  `<button type="button" class="hang" data-f="${fi}" data-h="${hi}" aria-label="Ornament hook ${hi + 1}"></button>`).join('')}</div>
            </div>
          </div>`;
    }
    floorsEl.innerHTML = html;
    buildGrotto();
    bindSlots(floorsEl);
    bindSlots($('#grotto-slots'));
    $$('.hang', floorsEl).forEach(el => el.addEventListener('click', () => openHangPicker(+el.dataset.f, +el.dataset.h)));
    $$('.pet', floorsEl).forEach(el => el.addEventListener('click', e => { e.stopPropagation(); petHello(el); }));
    $$('.decor-spot', floorsEl).forEach(el => el.addEventListener('click', () => openDecorPicker(+el.dataset.f, +el.dataset.d)));
    const ub = $('[data-unlock-floor]', floorsEl);
    if (ub) ub.addEventListener('click', unlockFloor);
    renderDecor();
    updateSlots();
    buildMinimap();
    layout();
}
function renderDecor() {
    $$('.decor-spot', floorsEl).forEach(el => {
        const d = S.floors[+el.dataset.f].decor[+el.dataset.d];
        el.innerHTML = d && DEC[d] ? `<span class="decor-item">${DEC[d].e}</span>` : '<span class="decor-empty">＋</span>';
        el.classList.toggle('filled', !!d);
    });
    $$('.hang', floorsEl).forEach(el => {
        const h = S.floors[+el.dataset.f].hang[+el.dataset.h];
        el.innerHTML = h && HANG[h] ? `<img alt="" draggable="false" src="${ART.ornament(h)}">` : '<span class="hang-empty"></span>';
        el.classList.toggle('filled', !!h);
        el.title = h && HANG[h] ? `${HANG[h].name} · +${HANG[h].charm}% coins` : 'Hang an ornament';
    });
    $$('.floor[data-f]', floorsEl).forEach(fe => { const box = $('.floor-bonus', fe); if (box) box.innerHTML = bonusTags(S.floors[+fe.dataset.f]); });
}
function petHello(el) {
    const k = el.dataset.pet;
    const tunes = { squirrel: [900, 1200], hen: [500, 420, 520], bunny: [1300, 1500], bluebird: [1800, 2200, 1900], canary: [2000, 2400, 2100, 2500], cardinal: [1600, 1300, 1700] };
    (tunes[k] || [1500]).forEach((fq, i) => beep({ f: fq, to: fq * 1.15, d: .09, type: 'sine', v: .07, delay: i * .1 }));
    el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
    floaty(el, pick(['💗', '💕', '✨', '🎵']));
}

/* =========================================================
   CAMERA: the world is a tall column — grotto, ground, cloud
   floors, castle — and the view shows at most two floors.
   ========================================================= */
let VH = 0, FH = 0, DOCKH = 0, WORLDH = 0, BW = 110;
let STOPS = [], camId = 'ground', camBusy = 0;
const floorSections = () => S.floors.length + (S.floors.length < FLOORS.length ? 1 : 0);

const MIN_WORLD_W = 780;   // on phones the scene is wider than the screen and pans sideways
function layout() {
    const GW = garden.clientWidth, H = garden.clientHeight;
    if (!GW || !H) return;
    const W = Math.max(GW, GW < 760 ? MIN_WORLD_W : 0);
    world.style.width = W + 'px';
    DOCKH = $('#dock').offsetHeight + 14;
    garden.style.setProperty('--dockh', DOCKH + 'px');
    garden.style.setProperty('--vh-g', H + 'px');
    VH = H;
    FH = Math.max(140, Math.round((H - DOCKH) / 2));
    BW = GW < 760 ? 70 : 170;
    world.style.setProperty('--vh', VH + 'px');
    world.style.setProperty('--fh', FH + 'px');
    world.style.setProperty('--bw', BW + 'px');
    const M = floorSections();
    WORLDH = VH + FH + M * FH + VH;
    // stops (how far the world is shifted down so that part is in view)
    STOPS = [{ id: 'under', o: 0 }, { id: 'ground', o: VH - DOCKH }];
    for (let k = 1; k <= M; k++) STOPS.push({ id: 'f' + k, o: Math.min(WORLDH - VH, VH - DOCKH + FH * k) });
    STOPS.push({ id: 'castle', o: WORLDH - VH });
    renderScenes(W);
    requestAnimationFrame(() => { renderClouds(); goTo(STOPS.some(s => s.id === camId) ? camId : 'ground', true); });
}
function renderScenes(W) {
    const k = BW / 2;
    $('#ground-art').src = SC.ground(W, FH * 1.7, k);
    $('#under-art').src = SC.under(W, VH, k);
    $('#castle-art').src = SC.castle(W, VH);
    const M = floorSections();
    const bh = Math.round(M * FH + FH * .85 + 60);
    const bs = $('#beanstalk');
    bs.style.height = bh + 'px';
    bs.style.bottom = Math.round(VH + FH * .15) + 'px';
    bs.innerHTML = `<img alt="" src="${ART.beanstalk(BW, bh)}">` +
        ['canary', 'bluebird', 'cardinal', 'canary', 'bluebird'].slice(0, Math.max(2, M)).map((k, i) =>
            `<button type="button" class="pet bean-bird${i % 2 ? ' flip' : ''}" data-pet="${k}" style="bottom:${Math.round(FH * (.55 + i * 1.02))}px;left:${i % 2 ? 58 : 6}%" aria-label="${k}"><img alt="" src="${ART.critter(k)}"></button>`).join('');
    $$('.bean-bird', bs).forEach(el => el.addEventListener('click', () => petHello(el)));
    // hotspot sizes follow the drawing scale
    const gk = Math.min(W / 1000, FH * 1.7 / 620), uk = Math.min(W / 1000, VH / 700);
    world.style.setProperty('--gk', gk);
    world.style.setProperty('--uk', uk);
    const night = garden.dataset.phase === 'night' || garden.dataset.phase === 'dusk';
    $('#bg-clouds').innerHTML = [[.6, .06, 300], [.04, .34, 240], [.72, .55, 320]]
        .map(([x, y, w], i) => `<img class="bgc bgc${i}" alt="" style="left:${x * 100}%;top:${y * 100}%" src="${ART.bgCloud(w, Math.round(w * .45), night)}">`).join('');
}
function renderClouds() {
    $$('.cloud', floorsEl).forEach(c => {
        const W = Math.round(c.clientWidth), H = Math.round(c.clientHeight);
        if (!W || !H) return;
        if (c.dataset.w == W && c.dataset.h == H) return;
        c.dataset.w = W; c.dataset.h = H;
        c.innerHTML = `<img alt="" src="${ART.cloudDeck(W, H, +c.dataset.theme)}">`;
    });
}
function goTo(id, instant) {
    const i = STOPS.findIndex(s => s.id === id);
    if (i < 0) return;
    camId = id;
    world.classList.toggle('instant', !!instant);
    world.style.transform = `translateY(${STOPS[i].o}px)`;
    garden.dataset.zone = id === 'under' || id === 'castle' ? id : id === 'ground' ? 'ground' : 'sky';
    $('#cam-up').disabled = i >= STOPS.length - 1;
    $('#cam-down').disabled = i <= 0;
    // which parts are on screen
    const vis = id === 'under' ? ['under'] : id === 'castle' ? ['castle'] : id === 'ground' ? ['ground', 'f1'] : [id, 'f' + (+id.slice(1) + 1), +id.slice(1) === floorSections() ? 'castle' : ''];
    $$('.map-item').forEach(b => b.classList.toggle('on', vis.includes(b.dataset.stop)));
    if (!instant) beep({ f: 300, to: i > camIndex ? 900 : 200, d: .35, type: 'sine', v: .06 });
    camIndex = i;
    if (id !== 'ground' && id !== 'under') stopFishing(true);
}
let camIndex = 1;
function camMove(dir) {
    if (!STOPS.length) return;
    const i = clamp(STOPS.findIndex(s => s.id === camId) + dir, 0, STOPS.length - 1);
    goTo(STOPS[i].id);
}
function buildMinimap() {
    const M = floorSections(), items = [['castle', '🏰', 'Castle']];
    for (let k = M; k >= 1; k--) items.push(['f' + k, k > S.floors.length ? '🔒' : '☁️', `Floor ${k}`]);
    items.push(['ground', '🏡', 'Ground'], ['under', '🍄', 'Grotto']);
    $('#cam-map').innerHTML = items.map(([id, ico, name]) =>
        `<button type="button" class="map-item" data-stop="${id}" title="${name}"><span class="mi-ico">${ico}</span><span class="mi-name">${name}</span><i class="mi-dot"></i></button>`).join('');
    $$('.map-item').forEach(b => b.addEventListener('click', () => {
        sfx.click();
        const id = b.dataset.stop;
        goTo(id === 'f1' ? 'ground' : id.startsWith('f') ? 'f' + (+id.slice(1) - 1) : id);
    }));
}
function renderMinimapDots() {
    { const b = $('.map-item[data-stop="under"] .mi-dot');
      if (b) { let ripe = 0, need = 0; S.grotto.slots.forEach(sl => { if (sl && sl.p) { if (isRipe(sl.p)) ripe++; else if (sl.p.bug) need++; } }); b.className = 'mi-dot' + (ripe ? ' ripe' : need ? ' need' : ''); } }
    S.floors.forEach((fl, fi) => {
        const b = $(`.map-item[data-stop="f${fi + 1}"] .mi-dot`);
        if (!b) return;
        let ripe = 0, need = 0;
        fl.slots.forEach(sl => { if (sl && sl.p) { if (isRipe(sl.p)) ripe++; else if (sl.p.bug || sl.p.w <= 0) need++; } });
        b.className = 'mi-dot' + (ripe ? ' ripe' : need ? ' need' : '');
    });
}
$('#cam-up').addEventListener('click', () => camMove(1));
$('#cam-down').addEventListener('click', () => camMove(-1));
let wheelT = 0;
garden.addEventListener('wheel', e => {
    if (!modal.hidden) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // sideways scrolling pans the view
    e.preventDefault();
    if (Date.now() - wheelT < 650 || Math.abs(e.deltaY) < 4) return;
    wheelT = Date.now();
    camMove(e.deltaY < 0 ? 1 : -1);
}, { passive: false });
let touchY = null, touchX = null;
garden.addEventListener('touchstart', e => { if (e.touches.length === 1) { touchY = e.touches[0].clientY; touchX = e.touches[0].clientX; } }, { passive: true });
garden.addEventListener('touchend', e => {
    if (touchY == null) return;
    const t = e.changedTouches[0], dy = t.clientY - touchY, dx = t.clientX - touchX;
    touchY = null;
    if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.3) camMove(dy > 0 ? 1 : -1);
});
document.addEventListener('keydown', e => {
    if (!modal.hidden || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); camMove(1); }
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); camMove(-1); }
});
let resizeT = null;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 200); });

/* ground buildings */
$$('#zone-ground .spot').forEach(b => b.addEventListener('click', () => {
    sfx.click();
    ({ barn: openBarn, stall: () => openShop(), board: openOrders })[b.dataset.spot]();
}));
$('#house-spot').addEventListener('click', () => { sfx.click(); openShop('decor'); });
$('#throne-spot').addEventListener('click', () => { sfx.click(); openGoals(); });

/* =========================================================
   GROTTO: fishing in the glowing pond
   ========================================================= */
const FISH = [
    { e: '🐟', name: 'Sky Minnow',   w: 46, coins: 8,  xp: 2 },
    { e: '🐠', name: 'Rainbow Fish', w: 24, coins: 20, xp: 4 },
    { e: '🐡', name: 'Puff Puff',    w: 12, coins: 35, xp: 6 },
    { e: '🦀', name: 'Crystal Crab', w: 8,  coins: 45, xp: 7 },
    { e: '🦑', name: 'Glow Squid',   w: 7,  coins: 60, xp: 9 },
    { e: '🐚', name: 'Pearl Shell',  w: 2,  gems: 2,   xp: 10 },
    { e: '👢', name: 'Old Boot',     w: 6,  coins: 1,  xp: 1 },
];
let fishState = 'idle', fishT = null, biteT = null;
const bobber = $('#bobber'), bite = $('#bite'), fishBtn = $('#fish-btn');
function stopFishing(silent) {
    clearTimeout(fishT); clearTimeout(biteT);
    fishState = 'idle';
    bobber.hidden = true; bite.hidden = true; bobber.classList.remove('dip');
    fishBtn.textContent = '🎣 Go fishing';
    if (!silent) toast('🎣 You put the rod away');
}
function castLine() {
    fishState = 'wait';
    bobber.hidden = false; bite.hidden = true; bobber.classList.remove('dip');
    fishBtn.textContent = '⏳ Waiting… (tap to stop)';
    sfx.flip(); setTimeout(() => GameSound.noise({ d: .25, f: 1800, to: 600, v: .08 }), 250);
    fishT = setTimeout(() => {
        fishState = 'bite';
        bobber.classList.add('dip'); bite.hidden = false;
        fishBtn.textContent = '❗ REEL IN!';
        beep({ f: 880, d: .08, type: 'square', v: .06 }); beep({ f: 1320, d: .12, type: 'square', v: .06, delay: .09 });
        biteT = setTimeout(() => { if (fishState === 'bite') { sfx.nope(); toast('💨 It got away… try again!'); castLine(); } }, 1300);
    }, rand(1800, 5200));
}
function reel() {
    clearTimeout(biteT);
    const total = FISH.reduce((a, x) => a + x.w, 0);
    let r = Math.random() * total, fish = FISH[0];
    for (const x of FISH) { r -= x.w; if (r <= 0) { fish = x; break; } }
    if (fish.gems) S.gems += fish.gems; else earn(fish.coins);
    S.stats.fish = (S.stats.fish || 0) + 1;
    addXp(fish.xp);
    sfx.water(); setTimeout(sfx.coin, 150);
    floaty($('#pond-spot'), `${fish.e} ${fish.gems ? '+' + fish.gems + '💎' : '+' + fish.coins + '🪙'}`);
    toast(`${fish.e} You caught a ${fish.name}! ${fish.gems ? '+💎' + fish.gems : '+🪙' + fish.coins}`);
    commit();
    stopFishing(true);
}
function fishTap() {
    if (fishState === 'idle') castLine();
    else if (fishState === 'bite') reel();
    else stopFishing();
}
fishBtn.addEventListener('click', fishTap);
$('#pond-spot').addEventListener('click', fishTap);

/* =========================================================
   CASTLE: lucky wheel (one free spin every 6 hours)
   ========================================================= */
const PRIZES = [
    { label: '🪙100', w: 20, give: () => earn(100) },
    { label: '🧪×3',  w: 14, give: () => { S.inv.fert += 3; } },
    { label: '🪙250', w: 14, give: () => earn(250) },
    { label: '💎1',   w: 10, give: () => { S.gems += 1; } },
    { label: '🪙60',  w: 22, give: () => earn(60) },
    { label: '🪴Pot', w: 8,  give: () => { const p = pick(POTS.filter(x => x.cur === 'c' && x.lv <= S.level)); S.inv.pots[p.id] = (S.inv.pots[p.id] || 0) + 1; return `${p.name} pot`; } },
    { label: '🪙500', w: 8,  give: () => earn(500) },
    { label: '💎3',   w: 4,  give: () => { S.gems += 3; } },
];
const SPIN_EVERY = 6 * 3600 * 1000, SPIN_GEMS = 2;
const wheel = $('#wheel');
let wheelRot = 0, spinning = false;
wheel.innerHTML = PRIZES.map((p, i) => `<span class="wl" style="transform:rotate(${i * 45 + 22.5}deg)"><b>${p.label}</b></span>`).join('');
function renderWheelInfo() {
    const left = (S.lastSpin || 0) + SPIN_EVERY - Date.now();
    $('#wheel-btn').textContent = spinning ? '…' : left <= 0 ? 'SPIN!' : `💎${SPIN_GEMS}`;
    $('#wheel-info').textContent = left <= 0 ? '✨ Free spin ready!' : `Free spin in ${fmtDur(left / 1000)}`;
}
$('#wheel-btn').addEventListener('click', () => {
    if (spinning) return;
    const free = (S.lastSpin || 0) + SPIN_EVERY <= Date.now();
    if (!free && !pay(SPIN_GEMS, 'g')) return;
    if (free) S.lastSpin = Date.now();
    spinning = true;
    const total = PRIZES.reduce((a, x) => a + x.w, 0);
    let r = Math.random() * total, idx = 0;
    for (let i = 0; i < PRIZES.length; i++) { r -= PRIZES[i].w; if (r <= 0) { idx = i; break; } }
    const target = 360 - (idx * 45 + 22.5) + rand(-15, 15);
    wheelRot += 360 * 6 + ((target - wheelRot % 360) + 360) % 360;
    wheel.style.transform = `rotate(${wheelRot}deg)`;
    // ticking sound that slows down
    let t = 0, gap = 40;
    while (t < 4000) { const tt = t; setTimeout(() => beep({ f: 1200, d: .025, type: 'square', v: .035 }), tt); t += gap; gap *= 1.09; }
    renderWheelInfo();
    setTimeout(() => {
        spinning = false;
        const p = PRIZES[idx], extra = p.give();
        S.stats.spins = (S.stats.spins || 0) + 1;
        sfx.win(); confetti();
        toast(`🎡 You won ${extra || p.label}!`);
        commit(); renderWheelInfo();
    }, 4300);
});

function slotEl(f, s) { return world.querySelector(`.slot[data-f="${f}"][data-s="${s}"]`); }

function updateSlots() {
    eachSlot((sl, fl, f, s) => {
        const el = slotEl(f, s); if (!el) return;
        const id = `${f}-${s}`;
        let key, timer = '', bubble = '';
        let ripe = false, dry = false, low = false;
        if (!sl) key = 'empty';
        else if (!sl.p) key = `pot|${sl.pot}`;
        else {
            const p = sl.p;
            ripe = isRipe(p); dry = !ripe && p.w <= 0; low = !ripe && p.w > 0 && p.w < waterDur(sl) * 0.15;
            key = `${sl.pot}|${p.id}|${stageOf(p)}|${ripe}`;
            bubble = p.bug ? 'bug' : dry ? 'water' : '';
            timer = ripe ? 'Ready!' : dry ? 'Thirsty' : fmtDur(msLeft(sl) / 1000);
        }
        if (slotCache.get(id) !== key) {
            slotCache.set(id, key);
            el.querySelector('.pot').innerHTML = sl ? `<img alt="" draggable="false" src="${potArt(sl.pot)}">` : '<span class="add-pot">＋</span>';
            el.querySelector('.plant').innerHTML = sl && sl.p ? `<img alt="" draggable="false" src="${ART.plant(sl.p.id, stageOf(sl.p), ripe)}">` : '';
            el.title = !sl ? 'Empty spot — place a pot' : !sl.p ? `${POT[sl.pot].name} pot — tap to plant` : PLANT[sl.p.id].name;
        }
        el.classList.toggle('empty', !sl);
        el.classList.toggle('bare', !!sl && !sl.p);
        el.classList.toggle('ripe', ripe);
        el.classList.toggle('dry', dry);
        el.classList.toggle('low', low);
        const b = el.querySelector('.bubble');
        if (b.dataset.k !== bubble) { b.dataset.k = bubble; b.innerHTML = bubble ? ART.ICON[bubble] : ''; }
        const t = el.querySelector('.timer');
        if (t.textContent !== timer) t.textContent = timer;
    });
    renderMinimapDots();
}

/* ---------- HUD ---------- */
function renderHud() {
    $('#h-coins').textContent = nf(S.coins);
    $('#h-gems').textContent = nf(S.gems);
    $('#h-level').textContent = S.level;
    $('#h-charm').textContent = charm();
    const need = xpNeed(S.level);
    $('#h-xp').style.width = clamp(S.xp / need * 100, 0, 100) + '%';
    $('#h-xptext').textContent = `${nf(S.xp)}/${nf(need)}`;
    $('#t-fert').textContent = S.inv.fert;

    const prod = Object.values(S.inv.produce).reduce((a, b) => a + b, 0);
    setBadge('#b-barn', prod);
    setBadge('#b-orders', S.orders.filter(canDeliver).length);
    setBadge('#b-goals', GOALS.filter(g => !S.goals[g.id] && statValue(g.stat) >= g.n).length);

    const c = counts();
    let next = '';
    if (c.ripe) next = `🧺 ${c.ripe} ready to harvest!`;
    else if (c.bugs) next = `🐛 ${c.bugs} bug${c.bugs > 1 ? 's' : ''} on your plants!`;
    else if (c.dry) next = `💧 ${c.dry} thirsty plant${c.dry > 1 ? 's' : ''}`;
    else {
        let best = null;
        eachSlot(sl => { if (sl && sl.p && !isRipe(sl.p)) { const t = msLeft(sl); if (!best || t < best.t) best = { t, e: PLANT[sl.p.id].e }; } });
        next = best ? `⏰ Next: ${best.e} in ${fmtDur(best.t / 1000)}` : '🌱 Plant something!';
    }
    $('#h-next').textContent = next;
    document.title = c.ripe ? `(${c.ripe}) 🧺 Sky Garden` : 'Sky Garden - Dat Ta';
}
function setBadge(sel, n) { const b = $(sel); b.textContent = n > 99 ? '99+' : n || ''; b.hidden = !n; }

/* =========================================================
   TOOLS & ACTIONS
   ========================================================= */
let TOOL = 'hand';
$$('.tool').forEach(b => b.addEventListener('click', () => {
    TOOL = b.dataset.tool;
    $$('.tool').forEach(x => x.classList.toggle('active', x === b));
    $('#app').dataset.tool = TOOL;
    sfx.click();
    const tips = { hand: '✋ Hand: does whatever a plant needs', water: '🚿 Tap plants to water them', harvest: '🧺 Tap ripe plants to harvest',
                   fert: `🧪 Fertilizer makes a plant grow much faster (${S.inv.fert} left)`, shovel: '🪏 Remove a plant, or pick up an empty pot' };
    toast(tips[TOOL]);
}));

let shovelArm = null;
function onSlot(f, s) {
    const fl = FL(f), sl = fl.slots[s], el = slotEl(f, s);
    if (!sl) {
        if (TOOL === 'shovel') { sfx.nope(); return; }
        openPotPicker(f, s);
        return;
    }
    const p = sl.p;
    if (TOOL === 'shovel') {
        if (p) {
            const k = `${f}-${s}`;
            if (shovelArm !== k) { shovelArm = k; sfx.flip(); toast(`🪏 Tap again to dig up the ${PLANT[p.id].name}`); setTimeout(() => { if (shovelArm === k) shovelArm = null; }, 3000); return; }
            shovelArm = null;
            sl.p = null; sfx.shovel(); floaty(el, '🪏');
        } else if (sl.pot === 'moss') {
            sfx.nope(); toast('🍄 The glow moss stays in the grotto');
            return;
        } else {
            S.inv.pots[sl.pot] = (S.inv.pots[sl.pot] || 0) + 1;
            fl.slots[s] = null; sfx.shovel(); toast(`🪴 ${POT[sl.pot].name} pot moved to storage`);
        }
        return commit();
    }
    if (!p) {
        if (TOOL === 'hand' || TOOL === 'water') openSeedPicker(f, s);
        else { sfx.nope(); toast('This pot is empty — use ✋ to plant'); }
        return;
    }
    if (p.bug && (TOOL === 'hand' || TOOL === 'harvest' || TOOL === 'water')) return catchBug(f, s);
    const ripe = isRipe(p);
    if (TOOL === 'hand') {
        if (ripe) return harvest(f, s);
        if (p.w <= 0) return water(f, s);
        sfx.flip();
        el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
        const pct = Math.round(progress(p) * 100);
        toast(`${PLANT[p.id].e} ${PLANT[p.id].name}: ${pct}% · ready in ${fmtDur(msLeft(sl) / 1000)} · 💧 ${fmtDur(p.w / 1000)}`);
        return;
    }
    if (TOOL === 'water') { if (ripe) { sfx.nope(); toast('Already ripe — harvest it! 🧺'); return; } return water(f, s); }
    if (TOOL === 'harvest') { if (!ripe) { sfx.nope(); toast(`Not ripe yet · ${fmtDur(msLeft(sl) / 1000)}`); return; } return harvest(f, s); }
    if (TOOL === 'fert') return fertilize(f, s);
}

function water(f, s, quiet) {
    const sl = FL(f).slots[s], p = sl.p, full = waterDur(sl);
    if (p.w > full * 0.85) { if (!quiet) { sfx.flip(); toast('Already well watered 💧'); } return false; }
    p.w = full;
    if (!quiet) { sfx.water(); floaty(slotEl(f, s), '💧'); addXp(1); commit(); }
    return true;
}
function catchBug(f, s, quiet) {
    const p = FL(f).slots[s].p;
    p.bug = false;
    S.stats.bugs++;
    earn(3);
    if (!quiet) { sfx.boing(); floaty(slotEl(f, s), '🐛 +3🪙'); addXp(2); commit(); }
}
function harvest(f, s, quiet) {
    const sl = FL(f).slots[s], p = sl.p, def = PLANT[p.id], pot = potOf(sl);
    const qty = def.yld + pot.yld;
    if (def.gemYield) { S.gems += def.gemYield * qty; }
    else S.inv.produce[def.id] = (S.inv.produce[def.id] || 0) + qty;
    S.stats.harvest++;
    addXp(def.xp * (1 + pot.xp));
    p.h++;
    if (p.h >= def.harvests) sl.p = null;
    else { p.g = 0; p.bug = false; }
    if (!quiet) {
        sfx.coin(); sfx.sparkle();
        floaty(slotEl(f, s), def.gemYield ? `+${def.gemYield * qty}💎` : `+${qty} ${def.e}`);
        if (!sl.p) toast(`${def.e} ×${qty} to the barn 📦`);
        commit();
    }
    return qty;
}
function fertilize(f, s) {
    const sl = FL(f).slots[s], p = sl.p;
    if (isRipe(p)) { sfx.nope(); toast('Already ripe!'); return; }
    if (S.inv.fert <= 0) { sfx.nope(); toast('No fertilizer left — buy more in the 🛒 Shop'); return; }
    S.inv.fert--;
    p.g += (cycleNeed(p) - p.g) * 0.6;
    p.w = waterDur(sl);
    sfx.sparkle(); floaty(slotEl(f, s), '🧪✨');
    commit();
}
function plantSeed(f, s, id, quiet) {
    const sl = FL(f).slots[s], def = PLANT[id];
    if (!sl || sl.p) return false;
    if (S.level < def.lv) { sfx.nope(); toast(`Unlocks at level ${def.lv}`); return false; }
    if (!pay(def.cost, def.cur)) return false;
    sl.p = { id, g: 0, w: 0, h: 0, bug: false };
    sl.p.w = waterDur(sl);
    S.stats.plant++;
    S.lastSeed = id;
    addXp(1);
    if (!quiet) { sfx.plant(); floaty(slotEl(f, s), `${def.e} −${price(def.cost, def.cur)}`); commit(); }
    return true;
}
function placePot(f, s, id) {
    if (FL(f).slots[s]) return;
    FL(f).slots[s] = { pot: id, p: null };
    sfx.plant(); floaty(slotEl(f, s), '🪴');
    commit();
}
function unlockFloor() {
    const n = S.floors.length, F = FLOORS[n];
    if (!F) return;
    if (S.level < F.lv) { sfx.nope(); toast(`Reach level ${F.lv} first`); return; }
    if (!pay(F.cost, F.cur)) return;
    const fl = newFloor();
    fl.slots[0] = { pot: 'clay', p: null };   // a welcome pot
    S.floors.push(fl);
    sfx.win(); confetti();
    toast(`☁️ ${F.name} unlocked! +1 free pot`);
    buildFloors(); commit();
    setTimeout(() => goTo(n === 0 ? 'ground' : 'f' + n), 60);
}

function quickAll() {
    let w = 0, h = 0, b = 0;
    eachSlot((sl, fl, f, s) => {
        if (!sl || !sl.p) return;
        if (sl.p.bug) { catchBug(f, s, true); b++; }
        if (isRipe(sl.p)) { harvest(f, s, true); h++; }
        else if (sl.p && sl.p.w < waterDur(sl) * 0.85) { water(f, s, true); w++; }
    });
    if (!w && !h && !b) { sfx.nope(); toast('Everything is already happy 🌱'); return; }
    if (h) { sfx.coin(); setTimeout(sfx.coin, 120); }
    if (w) sfx.water();
    if (b) sfx.boing();
    addXp(w);
    toast([h && `🧺 ${h} harvested`, w && `💧 ${w} watered`, b && `🐛 ${b} bugs caught`].filter(Boolean).join(' · '));
    commit();
}

function commit() { updateSlots(); renderHud(); save(); if (modalRefresh) modalRefresh(); }

/* =========================================================
   MODALS
   ========================================================= */
const modal = $('#modal');
let modalRefresh = null;
function openModal(title, html, mount, refresh) {
    $('#modal-title').innerHTML = title;
    const body = $('#modal-body');
    body.innerHTML = html;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    $$('[data-close]', body).forEach(b => b.addEventListener('click', closeModal));
    if (mount) mount(body);
    modalRefresh = refresh || null;
}
function closeModal() { modal.hidden = true; modalRefresh = null; document.body.classList.remove('modal-open'); }
$('#modal-x').addEventListener('click', () => { sfx.click(); closeModal(); });
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

/* ---------- seed picker ---------- */
let seedCat = 'all', seedScope = 'one';
function openSeedPicker(f, s) {
    const render = () => {
        const empties = FL(f).slots.filter(sl => sl && !sl.p).length;
        const list = PLANTS.filter(p => seedCat === 'all' || p.cat === seedCat);
        const last = PLANT[S.lastSeed];
        return `
          <div class="seg">
            <button type="button" data-scope="one" class="${seedScope === 'one' ? 'on' : ''}">🪴 This pot</button>
            <button type="button" data-scope="floor" class="${seedScope === 'floor' ? 'on' : ''}">${f === 'g' ? '🍄 All empty moss in the grotto' : `☁️ All empty pots on floor ${f + 1}`} (${empties})</button>
          </div>
          ${last && S.level >= last.lv ? `<button type="button" class="quick-seed" data-seed="${last.id}">⚡ Plant again: ${last.e} ${last.name} · ${price(last.cost, last.cur)}</button>` : ''}
          <div class="cats">${CATS.map(([id, n]) => `<button type="button" data-cat="${id}" class="${seedCat === id ? 'on' : ''}">${n}</button>`).join('')}</div>
          <div class="cards">${list.map(p => {
              const locked = S.level < p.lv;
              return `<button type="button" class="card-item seed ${locked ? 'locked' : ''} ${!locked && !canPay(p.cost, p.cur) ? 'poor' : ''}" data-seed="${p.id}" ${locked ? 'aria-disabled="true"' : ''}>
                  <span class="ci-art plant-art"><img alt="" src="${ART.plant(p.id, 3, true)}"></span>
                  <span class="ci-name">${p.e} ${p.name}</span>
                  ${locked ? `<span class="ci-meta">🔒 Level ${p.lv}</span>` : `
                  <span class="ci-meta">⏱ ${fmtDur(p.grow)}${p.harvests > 1 ? ` · ↻ ${p.harvests}×` : ''}</span>
                  <span class="ci-meta">${p.gemYield ? `🧺 ${p.gemYield}💎 each` : `🧺 ${p.yld} × ${price(sellPrice(p.id), 'c')}`}</span>
                  <span class="ci-price">${price(p.cost, p.cur)}</span>`}
                </button>`;
          }).join('')}</div>`;
    };
    const mount = body => {
        $$('[data-scope]', body).forEach(b => b.addEventListener('click', () => { seedScope = b.dataset.scope; sfx.click(); refresh(); }));
        $$('[data-cat]', body).forEach(b => b.addEventListener('click', () => { seedCat = b.dataset.cat; sfx.click(); refresh(); }));
        $$('[data-seed]', body).forEach(b => b.addEventListener('click', () => {
            const id = b.dataset.seed, def = PLANT[id];
            if (S.level < def.lv) { sfx.nope(); toast(`Unlocks at level ${def.lv}`); return; }
            if (seedScope === 'floor') {
                let n = 0;
                FL(f).slots.forEach((sl, i) => { if (sl && !sl.p && canPay(def.cost, def.cur)) { if (plantSeed(f, i, id, true)) n++; } });
                if (!n) { sfx.nope(); toast('No empty pots, or not enough money'); return; }
                sfx.plant(); toast(`${def.e} planted in ${n} pot${n > 1 ? 's' : ''}!`);
                closeModal(); commit();
            } else if (plantSeed(f, s, id)) closeModal();
        }));
    };
    const refresh = () => { $('#modal-body').innerHTML = render(); mount($('#modal-body')); };
    openModal('🌱 Choose a seed', render(), mount);
}

/* ---------- pot cards (picker + shop) ---------- */
function potBonus(p) {
    const b = [];
    if (p.speed) b.push(`⚡ +${Math.round(p.speed * 100)}% speed`);
    if (p.yld)   b.push(`🧺 +${p.yld} per harvest`);
    if (p.water) b.push(`💧 +${Math.round(p.water * 100)}% water`);
    if (p.xp)    b.push(`⭐ +${Math.round(p.xp * 100)}% XP`);
    return b.length ? b.join('<br>') : 'Plain & cozy';
}
function potCards(mode) {
    return `<div class="cards">${POTS.filter(p => !p.hidden).map(p => {
        const locked = S.level < p.lv, own = S.inv.pots[p.id] || 0;
        return `<div class="card-item pot-card ${locked ? 'locked' : ''}">
            <span class="ci-art pot-art"><img alt="" src="${potArt(p.id)}"></span>
            <span class="ci-name">${p.name}</span>
            <span class="ci-meta">${locked ? `🔒 Level ${p.lv}` : potBonus(p)}</span>
            ${own ? `<span class="ci-own">In storage: ${own}</span>` : ''}
            <span class="ci-actions">
              ${mode === 'place' && own ? `<button type="button" class="btn btn-sm" data-place="${p.id}">Place</button>` : ''}
              ${!locked ? `<button type="button" class="btn btn-sm btn-buy" data-buy-pot="${p.id}">${mode === 'place' ? 'Buy & place' : 'Buy'} ${price(p.cost, p.cur)}</button>` : ''}
            </span>
          </div>`;
    }).join('')}</div>`;
}
function openPotPicker(f, s) {
    const render = () => `<p class="muted">Every pot has its own little bonus. Pots you dig up go to storage.</p>${potCards('place')}`;
    const mount = body => {
        $$('[data-place]', body).forEach(b => b.addEventListener('click', () => {
            const id = b.dataset.place;
            S.inv.pots[id]--;
            closeModal(); placePot(f, s, id);
        }));
        $$('[data-buy-pot]', body).forEach(b => b.addEventListener('click', () => {
            const p = POT[b.dataset.buyPot];
            if (!pay(p.cost, p.cur)) return;
            sfx.buy(); closeModal(); placePot(f, s, p.id);
        }));
    };
    openModal('🪴 Place a pot', render(), mount);
}

/* ---------- decorations ---------- */
function decorCards(mode) {
    return `<div class="cards">${DECOR.map(d => {
        const locked = S.level < d.lv, own = S.inv.decor[d.id] || 0;
        return `<div class="card-item ${locked ? 'locked' : ''}">
            <span class="ci-art">${d.e}</span>
            <span class="ci-name">${d.name}</span>
            <span class="ci-meta">${locked ? `🔒 Level ${d.lv}` : `💖 +${d.charm}% coins`}</span>
            ${own ? `<span class="ci-own">In storage: ${own}</span>` : ''}
            <span class="ci-actions">
              ${mode === 'place' && own ? `<button type="button" class="btn btn-sm" data-dplace="${d.id}">Place</button>` : ''}
              ${!locked ? `<button type="button" class="btn btn-sm btn-buy" data-dbuy="${d.id}">Buy ${price(d.cost, d.cur)}</button>` : ''}
            </span>
          </div>`;
    }).join('')}</div>`;
}
function openDecorPicker(f, d) {
    const render = () => {
        const cur = S.floors[f].decor[d];
        return `${cur ? `<div class="current-decor"><span class="big-emoji">${DEC[cur].e}</span><div><b>${DEC[cur].name}</b><br><span class="muted">💖 +${DEC[cur].charm}% coins</span></div>
                   <button type="button" class="btn btn-sm" data-dremove>📦 Put away</button></div>` : ''}
                <p class="muted">Decorations add 💖 charm: every sale and order pays a bit more (up to +${MAX_CHARM}%).</p>${decorCards('place')}`;
    };
    const mount = body => {
        const rm = $('[data-dremove]', body);
        if (rm) rm.addEventListener('click', () => {
            const cur = S.floors[f].decor[d];
            S.inv.decor[cur] = (S.inv.decor[cur] || 0) + 1;
            S.floors[f].decor[d] = null;
            sfx.shovel(); renderDecor(); commit(); refresh();
        });
        $$('[data-dplace]', body).forEach(b => b.addEventListener('click', () => {
            const id = b.dataset.dplace, cur = S.floors[f].decor[d];
            if (cur) S.inv.decor[cur] = (S.inv.decor[cur] || 0) + 1;
            S.inv.decor[id]--;
            S.floors[f].decor[d] = id;
            sfx.sparkle(); renderDecor(); closeModal(); commit();
            toast(`${DEC[id].e} placed! Charm is now 💖${charm()}%`);
        }));
        $$('[data-dbuy]', body).forEach(b => b.addEventListener('click', () => {
            const dd = DEC[b.dataset.dbuy];
            if (!pay(dd.cost, dd.cur)) return;
            S.inv.decor[dd.id] = (S.inv.decor[dd.id] || 0) + 1;
            sfx.buy(); commit(); refresh();
        }));
    };
    const refresh = () => { $('#modal-body').innerHTML = render(); mount($('#modal-body')); };
    openModal('🎀 Decoration', render(), mount);
}

/* ---------- hanging ornaments ---------- */
function hangCards(mode) {
    return `<div class="cards">${HANGS.map(h => {
        const locked = S.level < h.lv, own = S.inv.hang[h.id] || 0;
        return `<div class="card-item ${locked ? 'locked' : ''}">
            <span class="ci-art orn-art"><img alt="" src="${ART.ornament(h.id)}"></span>
            <span class="ci-name">${h.name}</span>
            <span class="ci-meta">${locked ? `🔒 Level ${h.lv}` : `💖 +${h.charm}% coins`}</span>
            ${own ? `<span class="ci-own">In storage: ${own}</span>` : ''}
            <span class="ci-actions">
              ${mode === 'place' && own ? `<button type="button" class="btn btn-sm" data-hplace="${h.id}">Hang</button>` : ''}
              ${!locked ? `<button type="button" class="btn btn-sm btn-buy" data-hbuy="${h.id}">${mode === 'place' ? 'Buy & hang' : 'Buy'} ${price(h.cost, h.cur)}</button>` : ''}
            </span>
          </div>`;
    }).join('')}</div>`;
}
function openHangPicker(f, i) {
    const render = () => {
        const cur = S.floors[f].hang[i];
        return `${cur ? `<div class="current-decor"><span class="orn-now"><img alt="" src="${ART.ornament(cur)}"></span><div><b>${HANG[cur].name}</b><br><span class="muted">💖 +${HANG[cur].charm}% coins</span></div>
                   <button type="button" class="btn btn-sm" data-hremove>📦 Take down</button></div>` : ''}
                <p class="muted">Ornaments hang under the clouds and add 💖 charm: every sale and order pays a bit more.</p>${hangCards('place')}`;
    };
    const mount = body => {
        const rm = $('[data-hremove]', body);
        if (rm) rm.addEventListener('click', () => {
            const cur = S.floors[f].hang[i];
            S.inv.hang[cur] = (S.inv.hang[cur] || 0) + 1;
            S.floors[f].hang[i] = null;
            sfx.shovel(); renderDecor(); commit(); refresh();
        });
        const hangIt = id => {
            const cur = S.floors[f].hang[i];
            if (cur) S.inv.hang[cur] = (S.inv.hang[cur] || 0) + 1;
            S.floors[f].hang[i] = id;
            sfx.sparkle(); setTimeout(() => beep({ f: 2093, d: .3, type: 'sine', v: .05 }), 120);
            renderDecor(); closeModal(); commit();
            toast(`${HANG[id].e} ${HANG[id].name} hung up! Charm 💖${charm()}%`);
        };
        $$('[data-hplace]', body).forEach(b => b.addEventListener('click', () => { const id = b.dataset.hplace; S.inv.hang[id]--; hangIt(id); }));
        $$('[data-hbuy]', body).forEach(b => b.addEventListener('click', () => { const h = HANG[b.dataset.hbuy]; if (!pay(h.cost, h.cur)) return; sfx.buy(); hangIt(h.id); }));
    };
    const refresh = () => { $('#modal-body').innerHTML = render(); mount($('#modal-body')); };
    openModal('💫 Hang an ornament', render(), mount);
}

/* ---------- shop ---------- */
let shopTab = 'pots';
function openShop(tab) {
    if (tab) shopTab = tab;
    const tabs = [['pots', '🪴 Pots'], ['hang', '💫 Ornaments'], ['decor', '🎀 Decor'], ['items', '🧪 Items'], ['floors', '☁️ Floors'], ['seeds', '🌱 Seeds']];
    const render = () => {
        let inner = '';
        if (shopTab === 'pots') inner = `<p class="muted">Bought pots go to storage — tap an empty spot ＋ on a cloud to place them.</p>${potCards('shop')}`;
        if (shopTab === 'hang') inner = `<p class="muted">Bought ornaments go to storage — tap a hook under a cloud to hang them.</p>${hangCards('shop')}`;
        if (shopTab === 'decor') inner = `<p class="muted">Bought decorations go to storage — tap a ＋ at the edge of a cloud to place them.</p>${decorCards('shop')}`;
        if (shopTab === 'items') inner = `<div class="cards">
            <div class="card-item"><span class="ci-art">🧪</span><span class="ci-name">Fertilizer</span><span class="ci-meta">Skips 60% of the remaining growing time</span><span class="ci-own">You have ${S.inv.fert}</span>
               <span class="ci-actions"><button type="button" class="btn btn-sm btn-buy" data-item="fert1">×1 ${price(25, 'c')}</button><button type="button" class="btn btn-sm btn-buy" data-item="fert5">×5 ${price(2, 'g')}</button></span></div>
            <div class="card-item ${S.level < GOLD_CAN.lv ? 'locked' : ''}"><span class="ci-art">🫖</span><span class="ci-name">Golden Watering Can</span><span class="ci-meta">${S.level < GOLD_CAN.lv ? `🔒 Level ${GOLD_CAN.lv}` : 'All water lasts +50% longer'}</span>
               <span class="ci-actions">${S.upgrades.goldCan ? '<span class="ci-own">✔ Owned</span>' : S.level >= GOLD_CAN.lv ? `<button type="button" class="btn btn-sm btn-buy" data-item="gold">${price(GOLD_CAN.cost, 'c')}</button>` : ''}</span></div>
            <div class="card-item"><span class="ci-art">💱</span><span class="ci-name">Gem Exchange</span><span class="ci-meta">Trade coins for a gem</span>
               <span class="ci-actions"><button type="button" class="btn btn-sm btn-buy" data-item="gem">💎1 for ${price(500, 'c')}</button></span></div>
          </div>`;
        if (shopTab === 'floors') inner = `<div class="floor-list">${FLOORS.map((F, i) => {
            const have = i < S.floors.length, fl = S.floors[i];
            return `<div class="floor-row ${have ? '' : 'locked'}">
                <span class="fr-swatch" style="background:${F.deck === 'rainbow' ? 'linear-gradient(90deg,#ffd0dc,#fff0b8,#d6f6ea,#d6e9ff,#ece1ff)' : F.deck}"></span>
                <span class="fr-name"><b>${i + 1} · ${F.name}</b><br><span class="muted">${have ? 'Unlocked' : `Level ${F.lv} · ${price(F.cost, F.cur)}`}</span></span>
                <span class="fr-actions">${have ? `
                    ${fl.sprinkler ? '<span class="chip">💦 Sprinkler</span>' : `<button type="button" class="btn btn-sm btn-buy" data-spr="${i}" title="Never gets thirsty, even while you're away">💦 Sprinkler ${price(sprinklerCost(i), 'c')}</button>`}
                    ${fl.ladybug ? '<span class="chip">🐞 Ladybugs</span>' : `<button type="button" class="btn btn-sm btn-buy" data-lady="${i}" title="No more bugs on this floor">🐞 Ladybug house ${price(ladybugCost(i), 'c')}</button>`}`
                  : i === S.floors.length ? `<button type="button" class="btn btn-sm btn-buy" data-unlock ${S.level < F.lv ? 'disabled' : ''}>Unlock</button>` : '🔒'}</span>
              </div>`;
        }).join('')}</div>`;
        if (shopTab === 'seeds') inner = `<p class="muted">Seeds are bought when you plant — tap an empty pot. Here's everything you can grow:</p>
            <div class="seed-table">${PLANTS.map(p => `<div class="st-row ${S.level < p.lv ? 'locked' : ''}"><span class="st-e">${p.e}</span><span><b>${p.name}</b><br><span class="muted">Lv ${p.lv} · ${price(p.cost, p.cur)} · ⏱ ${fmtDur(p.grow)}${p.harvests > 1 ? ` · ↻ ${p.harvests} harvests` : ''}</span></span>
                <span class="st-sell">${p.gemYield ? `${p.gemYield}💎` : price(sellPrice(p.id), 'c')}</span></div>`).join('')}</div>`;
        return `<div class="tabs">${tabs.map(([id, n]) => `<button type="button" data-tab="${id}" class="${shopTab === id ? 'on' : ''}">${n}</button>`).join('')}</div>${inner}`;
    };
    const mount = body => {
        $$('[data-tab]', body).forEach(b => b.addEventListener('click', () => { shopTab = b.dataset.tab; sfx.click(); refresh(); }));
        $$('[data-buy-pot]', body).forEach(b => b.addEventListener('click', () => {
            const p = POT[b.dataset.buyPot];
            if (!pay(p.cost, p.cur)) return;
            S.inv.pots[p.id] = (S.inv.pots[p.id] || 0) + 1;
            sfx.buy(); toast(`🪴 ${p.name} pot added to storage`); commit(); refresh();
        }));
        $$('[data-dbuy]', body).forEach(b => b.addEventListener('click', () => {
            const d = DEC[b.dataset.dbuy];
            if (!pay(d.cost, d.cur)) return;
            S.inv.decor[d.id] = (S.inv.decor[d.id] || 0) + 1;
            sfx.buy(); toast(`${d.e} added to storage`); commit(); refresh();
        }));
        $$('[data-hbuy]', body).forEach(b => b.addEventListener('click', () => {
            const h = HANG[b.dataset.hbuy];
            if (!pay(h.cost, h.cur)) return;
            S.inv.hang[h.id] = (S.inv.hang[h.id] || 0) + 1;
            sfx.buy(); toast(`${h.e} ${h.name} added to storage`); commit(); refresh();
        }));
        $$('[data-item]', body).forEach(b => b.addEventListener('click', () => {
            const it = b.dataset.item;
            if (it === 'fert1' && pay(25, 'c')) { S.inv.fert += 1; sfx.buy(); }
            if (it === 'fert5' && pay(2, 'g'))  { S.inv.fert += 5; sfx.buy(); }
            if (it === 'gold' && !S.upgrades.goldCan && pay(GOLD_CAN.cost, 'c')) { S.upgrades.goldCan = true; sfx.win(); toast('🫖 Golden can! Water lasts longer'); }
            if (it === 'gem' && pay(500, 'c')) { S.gems += 1; sfx.sparkle(); }
            commit(); refresh();
        }));
        $$('[data-spr]', body).forEach(b => b.addEventListener('click', () => {
            const i = +b.dataset.spr;
            if (!pay(sprinklerCost(i), 'c')) return;
            S.floors[i].sprinkler = true; sfx.water(); toast(`💦 Floor ${i + 1} waters itself now!`);
            buildFloors(); commit(); refresh();
        }));
        $$('[data-lady]', body).forEach(b => b.addEventListener('click', () => {
            const i = +b.dataset.lady;
            if (!pay(ladybugCost(i), 'c')) return;
            S.floors[i].ladybug = true;
            S.floors[i].slots.forEach(sl => { if (sl && sl.p) sl.p.bug = false; });
            sfx.good(); toast(`🐞 Ladybugs now guard floor ${i + 1}`);
            buildFloors(); commit(); refresh();
        }));
        const u = $('[data-unlock]', body);
        if (u) u.addEventListener('click', () => { unlockFloor(); refresh(); });
    };
    const refresh = () => { $('#modal-body').innerHTML = render(); mount($('#modal-body')); };
    openModal('🛒 Shop', render(), mount);
}

/* ---------- barn ---------- */
function openBarn() {
    const render = () => {
        const items = PLANTS.filter(p => (S.inv.produce[p.id] || 0) > 0);
        const total = items.reduce((a, p) => a + sellPrice(p.id) * S.inv.produce[p.id], 0);
        const pots = POTS.filter(p => (S.inv.pots[p.id] || 0) > 0);
        const decs = DECOR.filter(d => (S.inv.decor[d.id] || 0) > 0);
        const hangs = HANGS.filter(h => (S.inv.hang[h.id] || 0) > 0);
        return `${items.length ? `
            <div class="barn-list">${items.map(p => `
              <div class="barn-row"><span class="br-e">${p.e}</span><span class="br-name"><b>${p.name}</b><br><span class="muted">${price(sellPrice(p.id), 'c')} each</span></span>
                <span class="br-n">×${S.inv.produce[p.id]}</span>
                <span class="br-actions"><button type="button" class="btn btn-sm" data-sell1="${p.id}">Sell 1</button><button type="button" class="btn btn-sm btn-buy" data-sellall="${p.id}">Sell all</button></span>
              </div>`).join('')}</div>
            <div class="center"><button type="button" class="btn btn-big" data-sellevery>💰 Sell everything · ${price(total, 'c')}</button></div>
            <p class="muted center">Tip: 📜 orders pay about 50% more than the market!</p>`
            : '<p class="center muted">The barn is empty. Harvest something! 🧺</p>'}
            ${pots.length || decs.length || hangs.length ? `<h4>📦 Storage</h4><div class="chips">${pots.map(p => `<span class="chip">🪴 ${p.name} ×${S.inv.pots[p.id]}</span>`).join('')}${decs.map(d => `<span class="chip">${d.e} ${d.name} ×${S.inv.decor[d.id]}</span>`).join('')}${hangs.map(h => `<span class="chip">${h.e} ${h.name} ×${S.inv.hang[h.id]}</span>`).join('')}</div>` : ''}`;
    };
    const sell = (id, n) => {
        n = Math.min(n, S.inv.produce[id] || 0);
        if (!n) return 0;
        const c = sellPrice(id) * n;
        S.inv.produce[id] -= n;
        earn(c);
        return c;
    };
    const mount = body => {
        $$('[data-sell1]', body).forEach(b => b.addEventListener('click', () => { sell(b.dataset.sell1, 1); sfx.coin(); commit(); refresh(); }));
        $$('[data-sellall]', body).forEach(b => b.addEventListener('click', () => { const c = sell(b.dataset.sellall, 1e9); sfx.coin(); toast(`+🪙${nf(c)}`); commit(); refresh(); }));
        const all = $('[data-sellevery]', body);
        if (all) all.addEventListener('click', () => {
            let c = 0; PLANTS.forEach(p => { c += sell(p.id, 1e9); });
            sfx.coin(); setTimeout(sfx.coin, 120); setTimeout(sfx.coin, 240);
            toast(`💰 Sold for 🪙${nf(c)}!`); commit(); refresh();
        });
    };
    const refresh = () => { $('#modal-body').innerHTML = render(); mount($('#modal-body')); };
    openModal('📦 Barn', render(), mount);
}

/* ---------- orders ---------- */
function makeOrder() {
    const pool = PLANTS.filter(p => p.lv <= S.level && !p.gemYield && p.cur === 'c');
    const kinds = Math.min(pool.length, randi(1, S.level < 3 ? 2 : 3));
    const chosen = [];
    const avail = [...pool];
    for (let i = 0; i < kinds; i++) {
        // prefer recently unlocked plants a little
        const p = avail.splice(Math.floor(Math.pow(Math.random(), .7) * avail.length), 1)[0];
        const big = p.sell >= 100;
        chosen.push({ id: p.id, n: big ? randi(1, 2) : randi(2, 4 + Math.floor(S.level / 2)) });
    }
    const value = chosen.reduce((a, it) => a + PLANT[it.id].sell * it.n, 0);
    const xp = chosen.reduce((a, it) => a + PLANT[it.id].xp * it.n, 0);
    return { npc: pick(NPCS), items: chosen, coins: Math.round(value * 1.5 + 10), xp: Math.round(xp * 0.7 + 5), gems: Math.random() < 0.2 ? 1 : 0 };
}
function fillOrders() { while (S.orders.length < 3) S.orders.push(makeOrder()); }
const canDeliver = o => o.items.every(it => (S.inv.produce[it.id] || 0) >= it.n);
function openOrders() {
    fillOrders();
    const render = () => `<div class="orders">${S.orders.map((o, i) => `
        <div class="order ${canDeliver(o) ? 'ready' : ''}">
          <div class="order-npc">${o.npc.split(' ')[0]}<small>${o.npc.split(' ')[1]}</small></div>
          <div class="order-items">${o.items.map(it => {
              const have = S.inv.produce[it.id] || 0;
              return `<span class="oi ${have >= it.n ? 'ok' : ''}">${PLANT[it.id].e} ${Math.min(have, it.n)}/${it.n}</span>`;
          }).join('')}</div>
          <div class="order-reward">🪙${nf(Math.round(o.coins * (1 + charm() / 100)))} · ⭐${o.xp}${o.gems ? ' · 💎' + o.gems : ''}</div>
          <div class="order-actions">
            <button type="button" class="btn btn-sm btn-buy" data-deliver="${i}" ${canDeliver(o) ? '' : 'disabled'}>🚚 Deliver</button>
            <button type="button" class="btn btn-sm btn-ghost" data-skip="${i}" title="Get a different order">↻</button>
          </div>
        </div>`).join('')}</div>`;
    const mount = body => {
        $$('[data-deliver]', body).forEach(b => b.addEventListener('click', () => {
            const i = +b.dataset.deliver, o = S.orders[i];
            if (!canDeliver(o)) return;
            o.items.forEach(it => { S.inv.produce[it.id] -= it.n; });
            const c = Math.round(o.coins * (1 + charm() / 100));
            earn(c); S.gems += o.gems; S.stats.orders++;
            addXp(o.xp);
            S.orders.splice(i, 1, makeOrder());
            sfx.coin(); setTimeout(sfx.good, 150);
            toast(`${o.npc.split(' ')[0]} Thank you! +🪙${nf(c)}${o.gems ? ' +💎' + o.gems : ''}`);
            commit(); refresh();
        }));
        $$('[data-skip]', body).forEach(b => b.addEventListener('click', () => {
            S.orders.splice(+b.dataset.skip, 1, makeOrder()); sfx.flip(); commit(); refresh();
        }));
    };
    const refresh = () => { $('#modal-body').innerHTML = render(); mount($('#modal-body')); };
    openModal('📜 Orders from friends', render(), mount);
}

/* ---------- goals ---------- */
function openGoals() {
    const render = () => `<div class="goals">${GOALS.map(g => {
        const v = Math.min(statValue(g.stat), g.n), done = v >= g.n, got = S.goals[g.id];
        return `<div class="goal ${got ? 'got' : done ? 'done' : ''}">
            <span class="g-ico">${got ? '🏅' : done ? '🎁' : '🎯'}</span>
            <span class="g-text"><b>${g.name}</b><br><span class="muted">${g.desc}</span>
              <span class="g-bar"><i style="width:${v / g.n * 100}%"></i></span></span>
            <span class="g-act">${got ? '✔' : done ? `<button type="button" class="btn btn-sm btn-buy" data-claim="${g.id}">Claim 💎${g.gems}</button>` : `${nf(v)}/${nf(g.n)}`}</span>
          </div>`;
    }).join('')}</div>`;
    const mount = body => $$('[data-claim]', body).forEach(b => b.addEventListener('click', () => {
        const g = GOALS.find(x => x.id === b.dataset.claim);
        S.goals[g.id] = true; S.gems += g.gems;
        sfx.win(); confetti(); toast(`🏅 ${g.name}! +💎${g.gems}`);
        commit(); refresh();
    }));
    const refresh = () => { $('#modal-body').innerHTML = render(); mount($('#modal-body')); };
    openModal('🏆 Goals', render(), mount);
}

/* ---------- save, backup & settings ---------- */
function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(code) {
    const s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (!valid(s)) throw new Error('bad');
    localStorage.setItem(KEY, JSON.stringify(s));
}
function openMore() {
    const notifSupported = 'Notification' in window;
    const render = () => `
        <h4>💾 Saving</h4>
        <p>Your garden saves automatically in <b>this browser</b> and keeps growing while you're away. ${saveOk ? `Last saved: ${new Date(S.saved).toLocaleTimeString()}.` : '⚠️ This browser is blocking saving (private mode?).'}</p>
        <h4>📤 Backup code</h4>
        <p class="muted">Copy this code to move your garden to another device or browser, or keep it safe.</p>
        <textarea class="code" id="exp" readonly rows="3"></textarea>
        <div class="row"><button type="button" class="btn btn-sm" id="copy">📋 Copy code</button></div>
        <h4>📥 Load a backup</h4>
        <textarea class="code" id="imp" rows="3" placeholder="Paste a backup code here"></textarea>
        <div class="row"><button type="button" class="btn btn-sm btn-buy" id="load">Load garden</button></div>
        <h4>🔔 Reminders</h4>
        ${notifSupported ? `<label class="switch"><input type="checkbox" id="notif" ${S.notify ? 'checked' : ''}> Notify me when crops are ready</label>
        <p class="muted">Works while this page is open (it can be in a background tab). The tab title also shows 🧺 when something is ready.</p>`
        : '<p class="muted">This browser does not support notifications. The tab title shows 🧺 when crops are ready.</p>'}
        <h4>❓ How to play</h4>
        <ul class="howto">
          <li>Tap an empty pot to plant. Tap ＋ to place a pot. Tap ＋ at the cloud's edge for decorations.</li>
          <li>Plants only grow while they have water 💧 — come back to water them, or buy a 💦 sprinkler.</li>
          <li>Catch bugs 🐛 (they slow growth), harvest when ✨ sparkling, then sell in the 📦 Barn or fill 📜 Orders.</li>
          <li>Level up to unlock new seeds, pots, decorations and higher cloud floors. Fruit trees ↻ give many harvests!</li>
          <li>Sometimes a 🌧️ sky shower waters the whole garden. The sky follows your real clock — come visit at night!</li>
        </ul>
        <h4>🔄 Start over</h4>
        <button type="button" class="btn btn-sm btn-ghost" id="reset">Start a new garden</button>`;
    const mount = body => {
        $('#exp', body).value = exportCode();
        $('#copy', body).addEventListener('click', () => {
            const t = $('#exp', body); t.select();
            (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => toast('📋 Copied!')).catch(() => { try { document.execCommand('copy'); toast('📋 Copied!'); } catch (e) { toast('Select the text and copy it'); } });
            sfx.click();
        });
        $('#load', body).addEventListener('click', () => {
            try { importCode($('#imp', body).value); saveLocked = true; sfx.win(); toast('Garden loaded! 🌱'); setTimeout(() => location.reload(), 700); }
            catch (e) { sfx.nope(); toast('That code does not look right 🤔'); }
        });
        const n = $('#notif', body);
        if (n) n.addEventListener('change', () => {
            if (n.checked) {
                Notification.requestPermission().then(r => {
                    S.notify = r === 'granted';
                    n.checked = S.notify;
                    toast(S.notify ? '🔔 Reminders on' : 'Notifications were blocked in the browser');
                    save();
                });
            } else { S.notify = false; save(); }
        });
        let armed = false;
        $('#reset', body).addEventListener('click', e => {
            if (!armed) { armed = true; e.target.textContent = '⚠️ Tap again — this deletes your garden'; sfx.nope(); return; }
            S = newState(); save(); saveLocked = true; location.reload();
        });
    };
    openModal('⚙️ Save & settings', render(), mount);
}

/* ---------- quick actions ---------- */
function openQuick() {
    const c = counts();
    openModal('⚡ Quick actions', `
        <p>Take care of the whole garden at once:</p>
        <div class="chips"><span class="chip">🧺 ${c.ripe} ripe</span><span class="chip">💧 ${c.dry} thirsty</span><span class="chip">🐛 ${c.bugs} bugs</span></div>
        <div class="center"><button type="button" class="btn btn-big" id="qa">✨ Water · harvest · catch bugs</button></div>`,
        body => $('#qa', body).addEventListener('click', () => { closeModal(); quickAll(); }));
}

$$('.menu-btn').forEach(b => b.addEventListener('click', () => {
    sfx.click();
    ({ all: openQuick, shop: () => openShop(), barn: openBarn, orders: openOrders, goals: openGoals, more: openMore })[b.dataset.open]();
}));

/* =========================================================
   WORLD: clock, weather, bugs, notifications
   ========================================================= */
function updateClock() {
    const d = new Date(), h = d.getHours();
    const phase = h < 5 ? 'night' : h < 7 ? 'dawn' : h < 17 ? 'day' : h < 19 ? 'dusk' : 'night';
    if (garden.dataset.phase !== phase) { garden.dataset.phase = phase; if (VH) renderScenes(world.offsetWidth); }
    const ico = { night: '🌙', dawn: '🌅', day: '☀️', dusk: '🌇' }[phase];
    $('#h-clock').textContent = `${ico} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}${garden.classList.contains('raining') ? ' · 🌧️' : ''}`;
}

let nextRain = Date.now() + rand(3, 7) * 60000;
function rain() {
    garden.classList.add('raining');
    sfx.rain();
    eachSlot(sl => { if (sl && sl.p && !isRipe(sl.p)) sl.p.w = waterDur(sl); });
    S.stats.rain++;
    toast('🌧️ A sky shower! Your whole garden got watered');
    commit();
    setTimeout(() => { garden.classList.remove('raining'); updateClock(); }, 12000);
}

let lastNotify = 0;
function notifyRipe(def) {
    if (!S.notify || !('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
    if (Date.now() - lastNotify < 60000) return;
    lastNotify = Date.now();
    try { new Notification('☁️ Sky Garden', { body: `${def.e} ${def.name} is ready to harvest!` }); } catch (e) { /* ignore */ }
}

let last = performance.now();
function tick() {
    const now = performance.now(), dt = Math.max(0, now - last);
    last = now;
    eachSlot((sl, fl) => {
        if (!sl || !sl.p) return;
        const was = isRipe(sl.p);
        tickSlot(sl, fl, dt);
        if (!was && isRipe(sl.p)) { notifyRipe(PLANT[sl.p.id]); if (!document.hidden) beep({ f: 1568, d: .1, type: 'triangle', v: .05 }); }
        if (!isRipe(sl.p) && !sl.p.bug && !fl.ladybug && sl.p.w > 0 && Math.random() < Math.min(0.3, dt / 1000 * 0.003)) sl.p.bug = true;
    });
    if (Date.now() > nextRain && !document.hidden) { nextRain = Date.now() + rand(4, 9) * 60000; rain(); }
    updateSlots();
    renderHud();
    if (camId === 'castle') renderWheelInfo();
}
setInterval(tick, 1000);
setInterval(updateClock, 15000);
setInterval(save, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else tick(); });
window.addEventListener('pagehide', save);
// the same garden opened in another tab: stop this one so they don't overwrite each other
window.addEventListener('storage', e => {
    if (e.key !== KEY || saveLocked) return;
    saveLocked = true;
    openModal('☁️ Garden opened elsewhere', `
        <div class="levelup"><div class="big-emoji">🪟</div>
        <p>Your garden was just changed in another tab or window. Reload to continue here with the latest version.</p>
        <button type="button" class="btn btn-big" id="reload-here">🔄 Reload</button></div>`,
        body => $('#reload-here', body).addEventListener('click', () => location.reload()));
});
window.addEventListener('beforeunload', save);

/* =========================================================
   START
   ========================================================= */
$('#app').dataset.tool = TOOL;
const tBtn = $('#btn-timers');
function renderTimerBtn() { $('#app').classList.toggle('show-timers', !!S.showTimers); tBtn.classList.toggle('on', !!S.showTimers); }
tBtn.addEventListener('click', () => { S.showTimers = !S.showTimers; renderTimerBtn(); sfx.click(); save(); });
renderTimerBtn();
$('#glitter').innerHTML = Array.from({ length: 22 }, () =>
    `<i style="left:${rand(3, 95).toFixed(1)}%;top:${rand(6, 88).toFixed(1)}%;animation-delay:${rand(-4, 0).toFixed(1)}s;animation-duration:${rand(2.2, 4.6).toFixed(1)}s;width:${rand(7, 14).toFixed(0)}px;height:${rand(7, 14).toFixed(0)}px"></i>`).join('');
// drifting petals, butterflies and mist
(() => {
    const petal = c => `<svg viewBox="0 0 20 20"><path d="M10 1 C16 5 15 13 10 19 C5 13 4 5 10 1Z" fill="url(#l-${c})"/><path d="M10 4 Q11 10 10 16" stroke="#fff" stroke-width=".8" opacity=".7" fill="none"/></svg>`;
    const fly = (a, b) => `<svg viewBox="0 0 40 30"><g class="wing"><ellipse cx="12" cy="11" rx="10" ry="8" fill="url(#r-${a})"/><ellipse cx="13" cy="21" rx="7" ry="5" fill="url(#r-${b})"/></g>
        <g class="wing wing-r"><ellipse cx="28" cy="11" rx="10" ry="8" fill="url(#r-${a})"/><ellipse cx="27" cy="21" rx="7" ry="5" fill="url(#r-${b})"/></g>
        <ellipse cx="20" cy="16" rx="2" ry="9" fill="#4a1d6e"/><path d="M19 8 q-3 -5 -6 -5 M21 8 q3 -5 6 -5" stroke="#4a1d6e" stroke-width="1" fill="none"/></svg>`;
    let html = '';
    for (let i = 0; i < 16; i++) html += `<i class="petal" style="left:${rand(0, 100).toFixed(1)}%;animation-delay:${rand(-16, 0).toFixed(1)}s;animation-duration:${rand(11, 19).toFixed(1)}s;--sz:${rand(10, 18).toFixed(0)}px;--dx:${rand(-120, 120).toFixed(0)}px">${petal(pick(['lpink', 'lpink', 'pink', 'white']))}</i>`;
    [['pink', 'lilac'], ['cyan', 'blue'], ['yellow', 'orange'], ['lilac', 'pink']].forEach(([a, b], i) => { html += `<i class="bfly bfly${i}">${fly(a, b)}</i>`; });
    for (let i = 0; i < 3; i++) html += `<i class="mist mist${i}"></i>`;
    $('#ambient').innerHTML = html;
})();
fillOrders();
updateClock();
buildFloors();
if (garden.clientWidth < 760) garden.insertAdjacentHTML('beforeend', '<div class="swipe-hint">↔ Swipe sideways to see the whole cloud</div>');
renderHud();
renderWheelInfo();

// welcome back / daily gift / first-time tutorial
(() => {
    const parts = [];
    let gift = null;
    if (S.lastDaily !== today()) {
        gift = { coins: 50 + S.level * 10, gems: 1 };
        S.lastDaily = today();
        earn(gift.coins); S.gems += gift.gems;
    }
    if (S.tutorial) {
        S.tutorial = false;
        openModal('☁️ Welcome to Sky Garden!', `
            <div class="levelup">
              <div class="big-emoji">🧑‍🌾☁️</div>
              <p>Your little garden floats high above the clouds. A carrot is already ripe — tap it to harvest! 🥕</p>
              <ul class="howto">
                <li>✋ <b>Hand</b> does what a plant needs: plant, water 💧, catch bugs 🐛, harvest ✨</li>
                <li>📦 Sell in the <b>Barn</b> or fill animal friends' 📜 <b>Orders</b></li>
                <li>Level up for new seeds, cute pots and new ☁️ cloud floors</li>
                <li>Your garden is <b>saved automatically</b> and keeps growing while you're away</li>
              </ul>
              ${gift ? `<p>🎁 Daily gift: <b>🪙${gift.coins}</b> + <b>💎${gift.gems}</b></p>` : ''}
              <button type="button" class="btn btn-big" data-close>Let's grow! 🌱</button>
            </div>`);
        save();
        return;
    }
    if (away > 60000) {
        parts.push(`You were away for <b>${fmtDur(away / 1000)}</b>.`);
        const newly = after.ripe - before.ripe;
        if (after.ripe) parts.push(`🧺 <b>${after.ripe}</b> plant${after.ripe > 1 ? 's are' : ' is'} ready to harvest${newly > 0 ? ` (${newly} new)` : ''}.`);
        if (after.dry) parts.push(`💧 <b>${after.dry}</b> plant${after.dry > 1 ? 's are' : ' is'} thirsty.`);
        if (after.bugs) parts.push(`🐛 <b>${after.bugs}</b> bug${after.bugs > 1 ? 's' : ''} sneaked in!`);
        if (!after.ripe && !after.dry && after.growing) parts.push('🌱 Everything is growing nicely.');
    }
    if (gift || parts.length) {
        openModal(gift ? '🎁 Welcome back!' : '☁️ Welcome back!', `
            <div class="levelup">
              <div class="big-emoji">${gift ? '🎁' : '🌤️'}</div>
              ${parts.map(p => `<p>${p}</p>`).join('')}
              ${gift ? `<p>Daily gift: <b>🪙${gift.coins}</b> + <b>💎${gift.gems}</b></p>` : ''}
              <button type="button" class="btn btn-big" data-close>To the garden! 🌱</button>
            </div>`, () => { if (gift) setTimeout(sfx.win, 200); });
    }
    renderHud();
    save();
})();

})();
