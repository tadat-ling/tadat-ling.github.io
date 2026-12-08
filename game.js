/* =========================================================
   Game Corner — Dat Ta
   All sound effects are generated live with the Web Audio API.

   🎶 BACKGROUND MUSIC — choose ONE (leave both empty to use
   the built-in chiptune tune):

   1) Your own audio file in the repo, e.g. a royalty-free track
      from Pixabay Music saved as  music/farm.mp3
         const MUSIC_FILE = 'music/farm.mp3';

   2) A YouTube video, played in a small visible player.
      Put only the video ID (the part after "v=" in the link):
      https://www.youtube.com/watch?v=XXXXXXXXXXX  →  'XXXXXXXXXXX'
         const MUSIC_YOUTUBE_ID = 'XXXXXXXXXXX';
   ========================================================= */
const MUSIC_FILE = '';
const MUSIC_YOUTUBE_ID = 'yW2udM76yYk';   // "A Breath of Spring" – Ernest Lyons

(() => {
'use strict';

/* ---------- helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};

let toastTimer = null;
function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function floaty(parent, text) {
    const s = document.createElement('span');
    s.className = 'floaty';
    s.textContent = text;
    parent.appendChild(s);
    setTimeout(() => s.remove(), 900);
}

/* =========================================================
   AUDIO: sound effects
   ========================================================= */
let ctx = null, sfxBus = null, musicBus = null;
let sfxOn   = store.get('game.sfxOn', true);
let musicOn = store.get('game.musicOn', true);

function audio() {
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        sfxBus = ctx.createGain();
        sfxBus.gain.value = 0.9;
        sfxBus.connect(ctx.destination);
        // music goes through a soft low-pass so the square waves stay gentle
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3200;
        musicBus = ctx.createGain();
        musicBus.gain.value = 0.2;
        musicBus.connect(lp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
}

function beep({ f = 440, to = null, d = .15, type = 'sine', v = .18, delay = 0 } = {}) {
    if (!sfxOn) return;
    const c = audio(); if (!c) return;
    const t = c.currentTime + delay + 0.005;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(sfxBus);
    o.start(t); o.stop(t + d + 0.03);
}
function noise({ d = .2, f = 1200, to = 400, v = .15, delay = 0 } = {}) {
    if (!sfxOn) return;
    const c = audio(); if (!c) return;
    const t = c.currentTime + delay;
    const len = Math.floor(c.sampleRate * d);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2;
    bp.frequency.setValueAtTime(f, t);
    bp.frequency.exponentialRampToValueAtTime(to, t + d);
    const g = c.createGain();
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(bp).connect(g).connect(sfxBus);
    src.start(t); src.stop(t + d);
}

const sfx = {
    click: () => beep({ f: 660, to: 880, d: .07, type: 'triangle', v: .12 }),
    pop:   () => beep({ f: 380, to: 1200, d: .12, v: .25 }),
    flip:  () => beep({ f: 520, to: 720, d: .06, type: 'triangle', v: .1 }),
    good:  () => [523, 659, 784].forEach((f, i) => beep({ f, d: .16, type: 'triangle', v: .16, delay: i * .07 })),
    nope:  () => [392, 311].forEach((f, i) => beep({ f, d: .14, type: 'triangle', v: .13, delay: i * .1 })),
    bad:   () => beep({ f: 220, to: 100, d: .32, type: 'square', v: .07 }),
    boing: () => beep({ f: 150, to: 620, d: .25, v: .2 }),
    coin:  () => { beep({ f: 988, d: .08, type: 'square', v: .06 }); beep({ f: 1319, d: .25, type: 'square', v: .06, delay: .07 }); },
    plant: () => { beep({ f: 300, to: 170, d: .12, type: 'triangle', v: .2 }); noise({ d: .12, f: 900, to: 300, v: .08 }); },
    water: () => { noise({ d: .45, f: 3000, to: 900, v: .12 }); [0, .12, .24].forEach(dl => beep({ f: rand(900, 1400), to: 500, d: .08, v: .06, delay: dl })); },
    win:   () => [523, 587, 659, 784, 659, 784, 1047].forEach((f, i) => beep({ f, d: .2, type: 'triangle', v: .15, delay: i * .1 })),
    sad:   () => [392, 370, 349, 330].forEach((f, i) => beep({ f, d: .28, type: 'triangle', v: .13, delay: i * .18 })),
};

/* =========================================================
   AUDIO: background music
   ========================================================= */
// --- built-in tune: an original bouncy chiptune loop (8 bars, C–Am–F–G) ---
const MIDI = n => 440 * Math.pow(2, (n - 69) / 12);
const BPM = 128, EIGHTH = 60 / BPM / 2;
const MELODY = [
    79, 0, 76, 79, 81, 79, 76, 0,
    76, 0, 72, 76, 77, 76, 72, 0,
    74, 0, 77, 81, 79, 77, 74, 72,
    74, 76, 74, 71, 67, 0, 0, 0,
    79, 0, 76, 79, 84, 83, 81, 79,
    81, 0, 76, 81, 79, 76, 72, 0,
    77, 79, 81, 77, 76, 74, 72, 74,
    76, 74, 71, 74, 72, 0, 0, 0,
];
const ROOTS = [48, 45, 41, 43, 48, 45, 41, 43];   // C Am F G
const BASS  = [0, null, 12, null, 7, null, 12, null];

function mNote(n, t, dur, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.value = MIDI(n);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(musicBus);
    o.start(t); o.stop(t + dur + 0.02);
}
function mHat(t) {
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
    const g = ctx.createGain(); g.gain.value = 0.25;
    src.connect(hp).connect(g).connect(musicBus);
    src.start(t);
}
function scheduleStep(s, t) {
    const i = s % 64, bar = Math.floor(i / 8), pos = i % 8, root = ROOTS[bar];
    const m = MELODY[i];
    if (m) {
        mNote(m, t, EIGHTH * 1.5, 'square', 0.16);
        mNote(m + 12, t, EIGHTH * 0.6, 'triangle', 0.06);      // sparkle on top
    }
    const b = BASS[pos];
    if (b != null) mNote(root + b, t, EIGHTH * 0.9, 'triangle', 0.4);
    if (pos === 2 || pos === 6) {                               // little chord "plinks"
        const third = (bar % 4 === 1) ? 3 : 4;                   // Am is minor
        [0, third, 7].forEach(iv => mNote(root + 24 + iv, t, EIGHTH * 0.7, 'sine', 0.06));
    }
    if (pos % 2 === 1) mHat(t);
}
let synthTimer = null, nextTime = 0, step = 0;
function synthStart() {
    const c = audio(); if (!c || synthTimer) return;
    nextTime = c.currentTime + 0.1;
    synthTimer = setInterval(() => {
        if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05; // tab was asleep
        while (nextTime < ctx.currentTime + 0.15) {
            scheduleStep(step, nextTime);
            nextTime += EIGHTH;
            step++;
        }
    }, 30);
}
function synthStop() { clearInterval(synthTimer); synthTimer = null; }

// --- option 1: an audio file ---
let fileAudio = null;
function fileStart() {
    if (!fileAudio) {
        fileAudio = new Audio(MUSIC_FILE);
        fileAudio.loop = true;
        fileAudio.volume = 0.5;
    }
    fileAudio.play().catch(() => {});
}
function fileStop() { if (fileAudio) fileAudio.pause(); }

// --- option 2: a visible YouTube mini player ---
let ytPlayer = null, ytReady = false, ytWantPlay = false;
function ytSetup() {
    const box = document.createElement('div');
    box.className = 'yt-radio';
    box.hidden = true;
    box.innerHTML = '<p class="yt-title">🎶 Now playing</p><div class="yt-frame"><div id="yt-player"></div></div>';
    document.body.appendChild(box);
    window.onYouTubeIframeAPIReady = () => {
        ytPlayer = new YT.Player('yt-player', {
            width: '210', height: '210',
            videoId: MUSIC_YOUTUBE_ID,
            playerVars: { loop: 1, playlist: MUSIC_YOUTUBE_ID, controls: 1, rel: 0, playsinline: 1 },
            events: {
                onReady: () => { ytReady = true; ytPlayer.setVolume(45); if (ytWantPlay) ytPlayer.playVideo(); },
                // embedding blocked / video removed → fall back to the built-in tune
                onError: () => { ytFailed(); }
            }
        });
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = ytFailed;
    document.head.appendChild(tag);
}
function ytFailed() {
    const box = $('.yt-radio'); if (box) box.remove();
    music.start = synthStart; music.stop = synthStop;
    if (musicPlaying) synthStart();
}
function ytStart() {
    if (!$('.yt-radio')) return;
    ytWantPlay = true;
    $('.yt-radio').hidden = false;
    if (ytReady) ytPlayer.playVideo();
}
function ytStop() {
    ytWantPlay = false;
    if (!$('.yt-radio')) return;
    if (ytReady) ytPlayer.pauseVideo();
    $('.yt-radio').hidden = true;
}

const music = MUSIC_FILE ? { start: fileStart, stop: fileStop }
            : MUSIC_YOUTUBE_ID ? { start: ytStart, stop: ytStop }
            : { start: synthStart, stop: synthStop };
if (!MUSIC_FILE && MUSIC_YOUTUBE_ID) ytSetup();

let musicPlaying = false;
function musicPlay()  { if (!musicPlaying) { music.start(); musicPlaying = true; } }
function musicPause() { if (musicPlaying)  { music.stop();  musicPlaying = false; } }

// browsers only allow sound after a tap/click, so start on the first one
document.addEventListener('pointerdown', function first() {
    audio();
    if (musicOn) musicPlay();
    document.removeEventListener('pointerdown', first);
});
// pause the built-in tune when the tab is hidden
document.addEventListener('visibilitychange', () => {
    if (MUSIC_FILE || MUSIC_YOUTUBE_ID) return;
    if (document.hidden) musicPause();
    else if (musicOn && ctx) musicPlay();
});

function renderSoundButtons() {
    const bm = $('#btn-music'), bs = $('#btn-sfx');
    bm.textContent = musicOn ? '🎶 Music: on' : '🎶 Music: off';
    bs.textContent = sfxOn ? '🔊 Sound: on' : '🔇 Sound: off';
    bm.classList.toggle('on', musicOn);
    bs.classList.toggle('on', sfxOn);
}
$('#btn-music').addEventListener('click', () => {
    musicOn = !musicOn;
    store.set('game.musicOn', musicOn);
    musicOn ? musicPlay() : musicPause();
    renderSoundButtons();
});
$('#btn-sfx').addEventListener('click', () => {
    sfxOn = !sfxOn;
    store.set('game.sfxOn', sfxOn);
    sfx.click();
    renderSoundButtons();
});
renderSoundButtons();

/* =========================================================
   TABS
   ========================================================= */
const games = {};
function showGame(id) {
    if (!$('#panel-' + id)) id = 'farm';
    $$('.game-tab').forEach(b => b.classList.toggle('active', b.dataset.game === id));
    $$('.game-panel').forEach(p => { p.hidden = p.id !== 'panel-' + id; });
    Object.entries(games).forEach(([k, g]) => { if (k !== id && g.stop) g.stop(); });
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* ignore */ }
}
$$('.game-tab').forEach(b => b.addEventListener('click', () => { sfx.click(); showGame(b.dataset.game); }));

/* =========================================================
   GAME 1 — CLOUDY ACRES (farm)
   ========================================================= */
(() => {
    const SEEDS = [
        { id: 'carrot',     e: '🥕', name: 'Carrot',     lv: 1, cost: 5,  sell: 12,  time: 15,  xp: 2 },
        { id: 'corn',       e: '🌽', name: 'Corn',       lv: 1, cost: 10, sell: 24,  time: 30,  xp: 4 },
        { id: 'strawberry', e: '🍓', name: 'Strawberry', lv: 2, cost: 15, sell: 38,  time: 45,  xp: 6 },
        { id: 'tomato',     e: '🍅', name: 'Tomato',     lv: 3, cost: 20, sell: 55,  time: 60,  xp: 8 },
        { id: 'melon',      e: '🍉', name: 'Watermelon', lv: 4, cost: 30, sell: 90,  time: 90,  xp: 12 },
        { id: 'pumpkin',    e: '🎃', name: 'Pumpkin',    lv: 5, cost: 45, sell: 140, time: 120, xp: 16 },
        { id: 'sunflower',  e: '🌻', name: 'Sunflower',  lv: 6, cost: 60, sell: 200, time: 180, xp: 22 },
    ];
    const SEED = Object.fromEntries(SEEDS.map(s => [s.id, s]));
    const MAX_PLOTS = 12;
    const xpNeed = lv => 20 + lv * 20;
    const landCost = () => 40 * (farm.plots - 5);
    const KEY = 'game.cloudyAcres';

    const emptyCell = () => ({ seed: null, grown: 0, thirstAt: 0, thirsty: false, thirstDone: false, bug: false });
    const newFarm = () => ({ coins: 40, xp: 0, level: 1, plots: 6, selected: 'carrot',
                             cells: Array.from({ length: MAX_PLOTS }, emptyCell), saved: Date.now() });

    let farm = store.get(KEY, null);
    if (!farm || !Array.isArray(farm.cells) || farm.cells.length !== MAX_PLOTS) farm = newFarm();

    const grid = $('#farm-grid');
    const plots = [];

    function grow(c, dt) {
        if (!c.seed || c.thirsty || c.bug) return;
        const need = SEED[c.seed].time * 1000;
        if (c.grown >= need) return;
        let g = c.grown + dt;
        if (!c.thirstDone && g >= c.thirstAt) { g = c.thirstAt; c.thirsty = true; c.thirstDone = true; }
        c.grown = Math.min(g, need);
    }
    const isRipe = c => c.seed && c.grown >= SEED[c.seed].time * 1000;

    // crops keep growing while the page is closed (until they get thirsty)
    const away = Math.max(0, Date.now() - (farm.saved || Date.now()));
    farm.cells.forEach(c => grow(c, away));

    function save() { farm.saved = Date.now(); store.set(KEY, farm); }

    // build plots
    for (let i = 0; i < MAX_PLOTS; i++) {
        const d = document.createElement('div');
        d.className = 'plot';
        d.innerHTML = '<span class="crop"></span><span class="badge"></span><span class="bar"><i></i></span><span class="price"></span>';
        d.addEventListener('click', () => clickPlot(i));
        grid.appendChild(d);
        plots.push(d);
    }

    function renderPlot(i) {
        const d = plots[i], c = farm.cells[i];
        const crop = d.querySelector('.crop'), badge = d.querySelector('.badge'),
              bar = d.querySelector('.bar'), fill = bar.querySelector('i'), price = d.querySelector('.price');
        const locked = i >= farm.plots;
        d.classList.toggle('locked', locked);
        price.textContent = '';
        if (locked) {
            crop.className = 'crop';
            crop.textContent = '🔒';
            badge.textContent = '';
            bar.style.display = 'none';
            d.classList.remove('ripe');
            if (i === farm.plots) price.textContent = '🪙' + landCost();
            d.title = 'Buy more land';
            return;
        }
        if (!c.seed) {
            crop.className = 'crop';
            crop.textContent = '';
            badge.textContent = '';
            bar.style.display = 'none';
            d.classList.remove('ripe');
            d.title = 'Empty plot — tap to plant';
            return;
        }
        const s = SEED[c.seed], p = c.grown / (s.time * 1000);
        const ripe = p >= 1;
        d.classList.toggle('ripe', ripe);
        if (ripe)          { crop.className = 'crop';    crop.textContent = s.e; }
        else if (p < .3)   { crop.className = 'crop s0'; crop.textContent = '🌱'; }
        else if (p < .65)  { crop.className = 'crop s1'; crop.textContent = '🌿'; }
        else               { crop.className = 'crop s2'; crop.textContent = s.e; }
        badge.textContent = c.bug ? '🐛' : c.thirsty ? '💧' : '';
        bar.style.display = ripe ? 'none' : 'block';
        fill.style.width = Math.min(100, p * 100) + '%';
        const left = Math.ceil((s.time * 1000 - c.grown) / 1000);
        d.title = ripe ? `${s.name} is ready!` : c.bug ? 'A bug! Tap to catch it' : c.thirsty ? 'Thirsty! Tap to water' : `${s.name}: ${left}s left`;
    }

    function renderHud() {
        $('#f-coins').textContent = farm.coins;
        $('#f-level').textContent = farm.level;
        const need = xpNeed(farm.level);
        $('#f-xp').style.width = Math.min(100, farm.xp / need * 100) + '%';
        $('#f-xp-text').textContent = `${farm.xp} / ${need} XP`;
        $('#f-land').textContent = farm.plots >= MAX_PLOTS ? '🪴 Max land' : `🪴 Buy land (🪙${landCost()})`;
        $('#f-land').disabled = farm.plots >= MAX_PLOTS;
    }

    const seedBar = $('#seed-bar');
    function renderSeeds() {
        seedBar.innerHTML = '';
        SEEDS.forEach(s => {
            const b = document.createElement('button');
            b.type = 'button';
            const locked = farm.level < s.lv;
            b.className = 'seed-btn' + (farm.selected === s.id ? ' selected' : '') + (locked ? ' locked' : '');
            b.innerHTML = locked
                ? `<span class="e">${s.e}</span><span class="n">${s.name}</span><span>🔒 Lv ${s.lv}</span>`
                : `<span class="e">${s.e}</span><span class="n">${s.name}</span><span>🪙${s.cost} → ${s.sell}</span><span>⏱ ${s.time}s</span>`;
            b.addEventListener('click', () => {
                if (locked) { sfx.nope(); toast(`Reach level ${s.lv} to unlock ${s.name}!`); return; }
                farm.selected = s.id; sfx.click(); renderSeeds(); save();
            });
            seedBar.appendChild(b);
        });
    }

    function renderAll() { for (let i = 0; i < MAX_PLOTS; i++) renderPlot(i); renderHud(); }

    function addXp(n) {
        farm.xp += n;
        let leveled = false;
        while (farm.xp >= xpNeed(farm.level)) {
            farm.xp -= xpNeed(farm.level);
            farm.level++;
            farm.coins += 10 * farm.level;
            leveled = true;
        }
        if (leveled) {
            setTimeout(sfx.win, 250);
            const unlocked = SEEDS.filter(s => s.lv === farm.level).map(s => s.e + ' ' + s.name);
            toast(`🎉 Level ${farm.level}! +${10 * farm.level} coins` + (unlocked.length ? ` · New: ${unlocked.join(', ')}` : ''));
            renderSeeds();
        }
    }

    function harvest(i, quiet) {
        const c = farm.cells[i], s = SEED[c.seed];
        farm.coins += s.sell;
        addXp(s.xp);
        floaty(plots[i], `+${s.sell}🪙`);
        farm.cells[i] = emptyCell();
        if (!quiet) sfx.coin();
        return s.sell;
    }

    function clickPlot(i) {
        audio();
        const c = farm.cells[i], d = plots[i];
        if (i >= farm.plots) { buyLand(); return; }
        if (c.bug) {
            c.bug = false; farm.coins += 3; addXp(1);
            sfx.boing(); floaty(d, '🐛 +3🪙');
        } else if (c.thirsty) {
            c.thirsty = false;
            sfx.water(); floaty(d, '💧');
        } else if (isRipe(c)) {
            harvest(i);
        } else if (c.seed) {
            const left = Math.ceil((SEED[c.seed].time * 1000 - c.grown) / 1000);
            sfx.flip(); toast(`${SEED[c.seed].e} ready in ${left}s`);
            d.classList.remove('wiggle'); void d.offsetWidth; d.classList.add('wiggle');
        } else {
            const s = SEED[farm.selected];
            if (!s || farm.level < s.lv) { sfx.nope(); toast('Pick a seed first!'); return; }
            if (farm.coins < s.cost) { sfx.nope(); toast('Not enough coins 🪙 — harvest something first!'); return; }
            farm.coins -= s.cost;
            const need = s.time * 1000;
            farm.cells[i] = { seed: s.id, grown: 0, thirstAt: need * rand(.3, .6), thirsty: false, thirstDone: false, bug: false };
            sfx.plant(); floaty(d, `${s.e} −${s.cost}`);
        }
        renderPlot(i); renderHud(); save();
    }

    function buyLand() {
        if (farm.plots >= MAX_PLOTS) return;
        const cost = landCost();
        if (farm.coins < cost) { sfx.nope(); toast(`New land costs 🪙${cost}`); return; }
        farm.coins -= cost;
        farm.plots++;
        sfx.good(); toast('🪴 New plot unlocked!');
        renderAll(); save();
    }

    $('#f-land').addEventListener('click', buyLand);
    $('#f-harvest').addEventListener('click', () => {
        let total = 0;
        farm.cells.forEach((c, i) => { if (i < farm.plots && isRipe(c)) total += harvest(i, true); });
        if (total) { sfx.coin(); setTimeout(sfx.coin, 120); toast(`🧺 Harvested 🪙${total}!`); }
        else { sfx.nope(); toast('Nothing is ripe yet 🌱'); }
        renderAll(); save();
    });
    let resetArmed = false;
    $('#f-reset').addEventListener('click', e => {
        if (!resetArmed) {
            resetArmed = true;
            e.target.textContent = '⚠️ Tap again to restart';
            setTimeout(() => { resetArmed = false; e.target.textContent = '🔄 New farm'; }, 3000);
            return;
        }
        resetArmed = false;
        e.target.textContent = '🔄 New farm';
        farm = newFarm();
        sfx.boing(); toast('A fresh new farm in the clouds ☁️');
        renderSeeds(); renderAll(); save();
    });

    // game clock
    let last = performance.now();
    setInterval(() => {
        const now = performance.now(), dt = Math.min(now - last, 5000);
        last = now;
        farm.cells.forEach((c, i) => {
            if (i >= farm.plots) return;
            const wasRipe = isRipe(c);
            grow(c, dt);
            // bugs only visit growing plants
            if (c.seed && !c.bug && !c.thirsty && !isRipe(c) && Math.random() < 0.006) c.bug = true;
            if (!wasRipe && isRipe(c) && !$('#panel-farm').hidden) beep({ f: 1568, d: .12, type: 'triangle', v: .06 });
        });
        renderAll();
    }, 500);
    setInterval(save, 5000);
    window.addEventListener('beforeunload', save);

    renderSeeds();
    renderAll();
    games.farm = {};
})();

/* =========================================================
   GAME 2 — TONE CATCHER
   ========================================================= */
(() => {
    // contour = pitch multipliers over time; path = little SVG drawing
    const TONES = [
        { label: 'mā', desc: 'Tone 1 · level',   pts: [1.55, 1.55],             path: '6,10 68,10' },
        { label: 'má', desc: 'Tone 2 · rising',  pts: [1.1, 1.12, 1.6],         path: '6,32 30,30 68,8' },
        { label: 'mǎ', desc: 'Tone 3 · dipping', pts: [1.0, 0.8, 0.78, 1.25],   path: '6,24 26,40 42,40 68,14' },
        { label: 'mà', desc: 'Tone 4 · falling', pts: [1.65, 0.85],             path: '6,8 68,40' },
    ];
    const ROUNDS = 10;
    let round = 0, score = 0, streak = 0, current = null, base = 170, answered = true, playing = false;

    const opts = $('#t-options'), playBtn = $('#t-play'), msg = $('#t-msg');

    TONES.forEach((t, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tone-opt';
        b.disabled = true;
        b.innerHTML = `<svg viewBox="0 0 74 48" aria-hidden="true">
              <line x1="4" y1="8" x2="70" y2="8" stroke="#e6dff5" stroke-width="2"/>
              <line x1="4" y1="24" x2="70" y2="24" stroke="#e6dff5" stroke-width="2"/>
              <line x1="4" y1="40" x2="70" y2="40" stroke="#e6dff5" stroke-width="2"/>
              <polyline points="${t.path}" fill="none" stroke="#2d2a3e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>${t.label}<small>${t.desc}</small>`;
        b.addEventListener('click', () => choose(i));
        opts.appendChild(b);
    });
    const buttons = $$('.tone-opt', opts);

    // a vowel-ish "ma" voice: sawtooth through two formant filters
    function say(tone, f0) {
        const c = audio(); if (!c || !sfxOn) return;
        const t = c.currentTime + 0.03, d = 0.62;
        const o = c.createOscillator(); o.type = 'sawtooth';
        const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 780; f1.Q.value = 4;
        const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1200; f2.Q.value = 5;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(1.1, t + 0.06);
        g.gain.setValueAtTime(1.1, t + d - 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        const pts = tone.pts;
        o.frequency.setValueAtTime(f0 * pts[0], t);
        pts.forEach((m, i) => { if (i) o.frequency.linearRampToValueAtTime(f0 * m, t + d * i / (pts.length - 1)); });
        o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(sfxBus);
        o.start(t); o.stop(t + d + 0.05);
    }

    function updateBoard() {
        $('#t-round').textContent = round;
        $('#t-score').textContent = score;
        $('#t-streak').textContent = streak;
    }

    function newRound() {
        if (round >= ROUNDS) { finish(); return; }
        round++;
        current = Math.floor(Math.random() * TONES.length);
        base = rand(140, 230);               // a different "speaker" each time
        answered = false;
        buttons.forEach(b => { b.classList.remove('correct', 'wrong'); b.disabled = false; });
        msg.textContent = '👂 Which tone was it?';
        playBtn.textContent = '🔁 Hear again';
        updateBoard();
        setTimeout(() => say(TONES[current], base), 250);
    }

    function choose(i) {
        if (answered || current == null) return;
        answered = true;
        buttons.forEach(b => { b.disabled = true; });
        if (i === current) {
            score++; streak++;
            buttons[i].classList.add('correct');
            sfx.good();
            msg.textContent = streak >= 3 ? `🔥 ${streak} in a row!` : pick(['Yay! 🎉', 'Nice ear! 👂', 'Correct! ✨', 'Perfect! 💯']);
        } else {
            streak = 0;
            buttons[i].classList.add('wrong');
            buttons[current].classList.add('correct');
            sfx.nope();
            msg.textContent = `Oops — it was ${TONES[current].label} (${TONES[current].desc.split(' · ')[1]})`;
        }
        updateBoard();
        setTimeout(newRound, 1300);
    }

    function finish() {
        playing = false; current = null;
        buttons.forEach(b => { b.disabled = true; });
        const best = Math.max(score, store.get('game.toneBest', 0));
        store.set('game.toneBest', best);
        msg.textContent = `You got ${score}/${ROUNDS}! ${score >= 9 ? '🏆 Phonetician level!' : score >= 6 ? '🌟 Great ears!' : '🎧 Keep practising!'} (best ${best})`;
        score >= 6 ? sfx.win() : sfx.sad();
        playBtn.textContent = '▶ Play again';
    }

    playBtn.addEventListener('click', () => {
        audio();
        if (!playing) {
            playing = true; round = 0; score = 0; streak = 0;
            updateBoard();
            sfx.click();
            newRound();
        } else if (current != null && !answered) {
            say(TONES[current], base);
        }
    });

    games.tone = {};
})();

/* =========================================================
   GAME 3 — MEMORY PALS
   ========================================================= */
(() => {
    const EMO = ['🐱', '🐶', '🐰', '🦊', '🐼', '🐸', '🐥', '🦄'];
    const grid = $('#m-grid');
    let first = null, lock = false, moves = 0, found = 0, start = 0, timer = null;

    function renderBest() {
        const b = store.get('game.memoryBest', null);
        $('#m-best').textContent = b ? `${b} moves` : '–';
    }

    function deal() {
        clearInterval(timer); timer = null;
        first = null; lock = false; moves = 0; found = 0; start = 0;
        $('#m-moves').textContent = 0;
        $('#m-time').textContent = 0;
        $('#m-msg').textContent = '';
        grid.innerHTML = '';
        shuffle([...EMO, ...EMO]).forEach(e => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.e = e;
            card.innerHTML = `<div class="card-inner"><div class="card-face card-back">?</div><div class="card-face card-front">${e}</div></div>`;
            card.addEventListener('click', () => flip(card));
            grid.appendChild(card);
        });
        renderBest();
    }

    function flip(card) {
        if (lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
        if (!start) {
            start = Date.now();
            timer = setInterval(() => { $('#m-time').textContent = Math.floor((Date.now() - start) / 1000); }, 500);
        }
        card.classList.add('flipped');
        sfx.flip();
        if (!first) { first = card; return; }
        moves++;
        $('#m-moves').textContent = moves;
        if (first.dataset.e === card.dataset.e) {
            const a = first;
            first = null;
            setTimeout(() => {
                a.classList.add('matched'); card.classList.add('matched');
                sfx.good();
                found++;
                if (found === EMO.length) done();
            }, 250);
        } else {
            lock = true;
            const a = first;
            first = null;
            setTimeout(() => {
                sfx.nope();
                a.classList.remove('flipped'); card.classList.remove('flipped');
                lock = false;
            }, 800);
        }
    }

    function done() {
        clearInterval(timer); timer = null;
        const secs = Math.floor((Date.now() - start) / 1000);
        const best = store.get('game.memoryBest', null);
        const record = !best || moves < best;
        if (record) store.set('game.memoryBest', moves);
        renderBest();
        $('#m-msg').textContent = `🎉 All pairs in ${moves} moves, ${secs}s!` + (record ? ' New record! 🏆' : '');
        setTimeout(sfx.win, 300);
    }

    $('#m-new').addEventListener('click', () => { sfx.click(); deal(); });
    deal();
    games.memory = {};
})();

/* =========================================================
   GAME 4 — BOP THE CLOUD
   ========================================================= */
(() => {
    const CLOUD = `<img alt="cloud" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 76'%3E%3Cpath d='M30 70h62a22 22 0 0 0 2-44 30 30 0 0 0-56-6 24 24 0 0 0-8 50z' fill='%23ffffff' stroke='%232d2a3e' stroke-width='6' stroke-linejoin='round'/%3E%3Ccircle cx='50' cy='46' r='4' fill='%232d2a3e'/%3E%3Ccircle cx='74' cy='46' r='4' fill='%232d2a3e'/%3E%3Cpath d='M56 55q6 6 12 0' fill='none' stroke='%232d2a3e' stroke-width='4' stroke-linecap='round'/%3E%3Ccircle cx='42' cy='54' r='4' fill='%23ff9ebb'/%3E%3Ccircle cx='82' cy='54' r='4' fill='%23ff9ebb'/%3E%3C/svg%3E">`;
    const KINDS = { cloud: { html: CLOUD, pts: 1 }, star: { html: '⭐', pts: 3 }, rain: { html: '🌧️', pts: -2 } };
    const GAME_MS = 30000;
    const grid = $('#b-grid');
    const holes = [];
    let running = false, score = 0, endAt = 0, spawnT = null, clockT = null;

    for (let i = 0; i < 9; i++) {
        const h = document.createElement('div');
        h.className = 'hole';
        h.innerHTML = '<div class="critter"></div>';
        h.addEventListener('pointerdown', e => { e.preventDefault(); hit(h); });
        grid.appendChild(h);
        holes.push(h);
    }
    const renderBest = () => { $('#b-best').textContent = store.get('game.bopBest', 0); };
    renderBest();

    function spawn() {
        if (!running) return;
        const p = 1 - Math.max(0, endAt - performance.now()) / GAME_MS;   // 0 → 1 over the game
        const free = holes.filter(h => !h.classList.contains('up'));
        if (free.length) {
            const h = pick(free);
            const r = Math.random();
            const kind = r < .07 ? 'star' : r < .25 ? 'rain' : 'cloud';
            h.dataset.kind = kind;
            h.firstChild.innerHTML = KINDS[kind].html;
            h.classList.add('up');
            clearTimeout(h._t);
            h._t = setTimeout(() => h.classList.remove('up'), 1100 - 550 * p);
        }
        spawnT = setTimeout(spawn, 700 - 380 * p);
    }

    function hit(h) {
        if (!running || !h.classList.contains('up')) return;
        clearTimeout(h._t);
        h.classList.remove('up');
        const k = KINDS[h.dataset.kind];
        score = Math.max(0, score + k.pts);
        if (h.dataset.kind === 'rain') { sfx.bad(); floaty(h, '−2 ☔'); }
        else if (h.dataset.kind === 'star') { sfx.boing(); sfx.coin(); floaty(h, '+3 ⭐'); }
        else { sfx.pop(); floaty(h, '+1'); }
        $('#b-score').textContent = score;
    }

    function start() {
        audio();
        if (running) return;
        running = true; score = 0;
        endAt = performance.now() + GAME_MS;
        $('#b-score').textContent = 0;
        $('#b-msg').textContent = '';
        $('#b-start').disabled = true;
        sfx.boing();
        spawn();
        let lastSec = 30;
        clockT = setInterval(() => {
            const left = Math.max(0, endAt - performance.now());
            $('#b-bar').style.width = (left / GAME_MS * 100) + '%';
            const sec = Math.ceil(left / 1000);
            $('#b-time').textContent = sec;
            if (sec !== lastSec && sec <= 5 && sec > 0) beep({ f: 1000, d: .05, type: 'square', v: .05 });
            lastSec = sec;
            if (left <= 0) finish();
        }, 100);
    }

    function stop() {
        running = false;
        clearTimeout(spawnT); clearInterval(clockT);
        holes.forEach(h => { clearTimeout(h._t); h.classList.remove('up'); });
        $('#b-start').disabled = false;
    }

    function finish() {
        stop();
        const best = store.get('game.bopBest', 0);
        if (score > best) { store.set('game.bopBest', score); sfx.win(); $('#b-msg').textContent = `🏆 New record: ${score}!`; }
        else { sfx.good(); $('#b-msg').textContent = `Time's up! You bopped ${score} points ☁️`; }
        renderBest();
        $('#b-bar').style.width = '100%';
        $('#b-time').textContent = 30;
    }

    $('#b-start').addEventListener('click', start);
    games.bop = { stop: () => { if (running) { stop(); $('#b-msg').textContent = 'Paused — press ▶ Start to play again'; } } };
})();

/* =========================================================
   GAME 5 — STAR CATCHER
   ========================================================= */
(() => {
    const area = $('#s-area'), basket = $('#s-basket'), overlay = $('#s-overlay');
    let running = false, score = 0, lives = 3, items = [], x = 0.5, t = 0, spawnIn = 0, last = 0, raf = 0;
    const keys = { left: false, right: false };

    const renderBest = () => { $('#s-best').textContent = store.get('game.starsBest', 0); };
    const renderLives = () => { $('#s-lives').textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives); };
    renderBest();

    function setX(v) {
        x = Math.min(0.94, Math.max(0.06, v));
        basket.style.left = (x * 100) + '%';
    }
    area.addEventListener('pointermove', e => {
        if (!running) return;
        const r = area.getBoundingClientRect();
        setX((e.clientX - r.left) / r.width);
    });
    area.addEventListener('pointerdown', e => {
        if (!running) return;
        const r = area.getBoundingClientRect();
        setX((e.clientX - r.left) / r.width);
    });
    document.addEventListener('keydown', e => {
        if (!running) return;
        if (e.key === 'ArrowLeft')  { keys.left = true;  e.preventDefault(); }
        if (e.key === 'ArrowRight') { keys.right = true; e.preventDefault(); }
    });
    document.addEventListener('keyup', e => {
        if (e.key === 'ArrowLeft')  keys.left = false;
        if (e.key === 'ArrowRight') keys.right = false;
    });

    function spawn() {
        const r = Math.random();
        const kind = r < .08 ? 'big' : r < .3 ? 'rain' : 'star';
        const el = document.createElement('div');
        el.className = 'falling';
        el.textContent = kind === 'big' ? '🌟' : kind === 'rain' ? '🌧️' : '⭐';
        area.appendChild(el);
        items.push({ el, kind, x: rand(0.06, 0.94), y: -40, vy: rand(130, 190) + t * 5, spin: rand(-90, 90), rot: 0 });
    }

    function loop(ts) {
        if (!running) return;
        const dt = Math.min(50, ts - (last || ts)) / 1000;
        last = ts;
        t += dt;
        if (keys.left)  setX(x - dt * 0.9);
        if (keys.right) setX(x + dt * 0.9);

        spawnIn -= dt;
        if (spawnIn <= 0) { spawn(); spawnIn = Math.max(0.28, 0.85 - t * 0.012); }

        const W = area.clientWidth, H = area.clientHeight;
        for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            it.y += it.vy * dt;
            it.rot += it.spin * dt;
            it.el.style.transform = `translate(${it.x * W - 17}px, ${it.y}px) rotate(${it.rot}deg)`;
            const caught = it.y > H - 80 && it.y < H - 30 && Math.abs(it.x * W - x * W) < 46;
            if (caught) {
                if (it.kind === 'rain') {
                    lives--; renderLives(); sfx.bad(); floaty(basket, '💔');
                } else {
                    const pts = it.kind === 'big' ? 5 : 1;
                    score += pts;
                    $('#s-score').textContent = score;
                    if (pts > 1) { sfx.coin(); floaty(basket, '+5 🌟'); } else { beep({ f: rand(880, 1320), to: 1760, d: .08, type: 'triangle', v: .12 }); }
                }
                it.el.remove(); items.splice(i, 1);
                if (lives <= 0) { finish(); return; }
            } else if (it.y > H) {
                it.el.remove(); items.splice(i, 1);
            }
        }
        raf = requestAnimationFrame(loop);
    }

    function clear() {
        items.forEach(it => it.el.remove());
        items = [];
        cancelAnimationFrame(raf);
    }

    function start() {
        audio();
        if (running) return;
        clear();
        running = true; score = 0; lives = 3; t = 0; spawnIn = 0.3; last = 0;
        $('#s-score').textContent = 0;
        renderLives();
        setX(0.5);
        overlay.hidden = true;
        $('#s-start').disabled = true;
        sfx.boing();
        raf = requestAnimationFrame(loop);
    }

    function stop(text) {
        running = false;
        clear();
        overlay.hidden = false;
        overlay.textContent = text;
        $('#s-start').disabled = false;
    }

    function finish() {
        const best = store.get('game.starsBest', 0);
        if (score > best) { store.set('game.starsBest', score); sfx.win(); stop(`🏆 New record: ${score} stars!`); }
        else { sfx.sad(); stop(`Game over — ${score} stars ⭐`); }
        renderBest();
    }

    $('#s-start').addEventListener('click', start);
    games.stars = { stop: () => { if (running) stop('Paused — press ▶ Start'); } };
})();

/* ---------- open the game from the URL (#farm, #tone, ...) ---------- */
showGame((location.hash || '#farm').slice(1));

})();
