/* =========================================================
   Shared sound + music for the game pages (game.html, farm.html)
   All sound effects are generated live with the Web Audio API.

   🎶 BACKGROUND MUSIC
   - A page can name its own music file on <body data-music="...">
     (farm.html uses music/a-breath-of-spring.mp3).
   - Pages without one play the built-in chiptune tune.
   Music and sound start OFF; players switch them on with the buttons.
   ========================================================= */
window.GameSound = (() => {
'use strict';

const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};

/* ---------------- sound effects ---------------- */
let ctx = null, sfxBus = null, musicBus = null;
let sfxOn   = store.get('game.sound', false);   // off until the player turns it on
let musicOn = store.get('game.music', false);

function audio() {
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        sfxBus = ctx.createGain();
        sfxBus.gain.value = 0.9;
        sfxBus.connect(ctx.destination);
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
    sparkle: () => [1568, 2093, 2637].forEach((f, i) => beep({ f, d: .12, type: 'triangle', v: .06, delay: i * .05 })),
    shovel: () => { noise({ d: .18, f: 600, to: 200, v: .14 }); beep({ f: 200, to: 120, d: .1, type: 'square', v: .05 }); },
    rain:   () => { for (let i = 0; i < 6; i++) noise({ d: .6, f: rand(2500, 4000), to: 1500, v: .05, delay: i * .4 }); },
    buy:    () => { beep({ f: 784, d: .08, type: 'square', v: .05 }); beep({ f: 1175, d: .08, type: 'square', v: .05, delay: .06 }); beep({ f: 1568, d: .2, type: 'square', v: .05, delay: .12 }); },
};

/* ---------------- background music ---------------- */
// built-in: an original bouncy chiptune loop (C–Am–F–G)
const MIDI = n => 440 * Math.pow(2, (n - 69) / 12);
const BPM = 128, EIGHTH = 60 / BPM / 2;
const MELODY = [
    79, 0, 76, 79, 81, 79, 76, 0,   76, 0, 72, 76, 77, 76, 72, 0,
    74, 0, 77, 81, 79, 77, 74, 72,  74, 76, 74, 71, 67, 0, 0, 0,
    79, 0, 76, 79, 84, 83, 81, 79,  81, 0, 76, 81, 79, 76, 72, 0,
    77, 79, 81, 77, 76, 74, 72, 74, 76, 74, 71, 74, 72, 0, 0, 0,
];
const ROOTS = [48, 45, 41, 43, 48, 45, 41, 43];
const BASS  = [0, null, 12, null, 7, null, 12, null];
function mNote(n, t, dur, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = MIDI(n);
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
    if (m) { mNote(m, t, EIGHTH * 1.5, 'square', 0.16); mNote(m + 12, t, EIGHTH * 0.6, 'triangle', 0.06); }
    const b = BASS[pos];
    if (b != null) mNote(root + b, t, EIGHTH * 0.9, 'triangle', 0.4);
    if (pos === 2 || pos === 6) {
        const third = (bar % 4 === 1) ? 3 : 4;
        [0, third, 7].forEach(iv => mNote(root + 24 + iv, t, EIGHTH * 0.7, 'sine', 0.06));
    }
    if (pos % 2 === 1) mHat(t);
}
let synthTimer = null, nextTime = 0, step = 0;
function synthStart() {
    const c = audio(); if (!c || synthTimer) return;
    nextTime = c.currentTime + 0.1;
    synthTimer = setInterval(() => {
        if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05;
        while (nextTime < ctx.currentTime + 0.15) { scheduleStep(step, nextTime); nextTime += EIGHTH; step++; }
    }, 30);
}
function synthStop() { clearInterval(synthTimer); synthTimer = null; }

// option 1: audio file
let fileAudio = null;
function fileStart() {
    if (!fileAudio) { fileAudio = new Audio(MUSIC_FILE); fileAudio.loop = true; fileAudio.volume = 0.5; }
    fileAudio.play().catch(() => {});
}
function fileStop() { if (fileAudio) fileAudio.pause(); }

// option 2: visible YouTube mini player
let ytPlayer = null, ytReady = false, ytWantPlay = false;
function ytSetup() {
    const box = document.createElement('div');
    box.className = 'yt-radio';
    box.hidden = true;
    box.innerHTML = '<p class="yt-title">🎶 Now playing</p><div class="yt-frame"><div id="yt-player"></div></div>';
    document.body.appendChild(box);
    window.onYouTubeIframeAPIReady = () => {
        ytPlayer = new YT.Player('yt-player', {
            width: '210', height: '210', videoId: MUSIC_YOUTUBE_ID,
            playerVars: { loop: 1, playlist: MUSIC_YOUTUBE_ID, controls: 1, rel: 0, playsinline: 1 },
            events: {
                onReady: () => { ytReady = true; ytPlayer.setVolume(45); if (ytWantPlay) ytPlayer.playVideo(); },
                onError: () => ytFailed()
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

const MUSIC_FILE = (document.body && document.body.dataset.music) || '';
const MUSIC_YOUTUBE_ID = '';
const music = MUSIC_FILE ? { start: fileStart, stop: fileStop }
            : MUSIC_YOUTUBE_ID ? { start: ytStart, stop: ytStop }
            : { start: synthStart, stop: synthStop };
if (!MUSIC_FILE && MUSIC_YOUTUBE_ID) ytSetup();

let musicPlaying = false;
function musicPlay()  { if (!musicPlaying) { music.start(); musicPlaying = true; } }
function musicPause() { if (musicPlaying)  { music.stop();  musicPlaying = false; } }

// sound may only start after a tap/click
document.addEventListener('pointerdown', function first() {
    audio();
    if (musicOn) musicPlay();
    document.removeEventListener('pointerdown', first);
});
document.addEventListener('visibilitychange', () => {
    if (MUSIC_FILE || (MUSIC_YOUTUBE_ID && $('.yt-radio'))) return;
    if (document.hidden) musicPause();
    else if (musicOn && ctx) musicPlay();
});

/* ---------------- on/off buttons (if the page has them) ---------------- */
function renderButtons() {
    const bm = $('#btn-music'), bs = $('#btn-sfx');
    // buttons inside .hud-btns only show an icon
    if (bm) { bm.textContent = bm.closest('.hud-btns') ? '🎶' : (musicOn ? '🎶 Music: on' : '🎶 Music: off'); bm.classList.toggle('on', musicOn); bm.title = musicOn ? 'Music on' : 'Music off'; }
    if (bs) { bs.textContent = bs.closest('.hud-btns') ? (sfxOn ? '🔊' : '🔇') : (sfxOn ? '🔊 Sound: on' : '🔇 Sound: off'); bs.classList.toggle('on', sfxOn); bs.title = sfxOn ? 'Sound on' : 'Sound off'; }
}
function bindButtons() {
    const bm = $('#btn-music'), bs = $('#btn-sfx');
    if (bm) bm.addEventListener('click', () => {
        musicOn = !musicOn; store.set('game.music', musicOn);
        musicOn ? musicPlay() : musicPause();
        renderButtons();
    });
    if (bs) bs.addEventListener('click', () => {
        sfxOn = !sfxOn; store.set('game.sound', sfxOn);
        sfx.click(); renderButtons();
    });
    renderButtons();
}
bindButtons();

return { audio, beep, noise, sfx, sfxOn: () => sfxOn, sfxBus: () => sfxBus };
})();
