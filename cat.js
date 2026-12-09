/* =========================================================
   🐱 Mochi — a little calico cat that lives on every page.
   Walks around, sits, grooms, naps. Click her to feed, play
   or pet. All sounds are made live with the Web Audio API.
   Add to a page with:  <script src="cat.js" defer></script>
   ========================================================= */
(() => {
'use strict';
if (window.__mochi) return;
window.__mochi = true;

/* ---------------- saved state ---------------- */
const KEY = 'mochi.cat';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const st = Object.assign({ full: 70, love: 40, sound: true, hidden: false, t: Date.now() }, load());
// she gets hungry slowly (about 12 points an hour)
st.full = Math.max(0, st.full - (Date.now() - (st.t || Date.now())) / 3600000 * 12);
const save = () => { st.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------------- styles ---------------- */
const css = `
.mochi { position: fixed; bottom: 2px; left: 0; width: 112px; height: 130px; z-index: 900; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.mochi.hide { display: none; }
.mochi .m-flip { width: 100%; height: 100%; transition: transform .25s; }
.mochi.left .m-flip { transform: scaleX(-1); }
.mochi svg { width: 100%; height: 100%; overflow: visible;
  filter: drop-shadow(1.6px 0 0 #fff) drop-shadow(-1.6px 0 0 #fff) drop-shadow(0 1.6px 0 #fff) drop-shadow(0 -1.6px 0 #fff) drop-shadow(0 4px 4px rgba(90, 50, 30, .25)); }
.mochi .whole { transform-box: view-box; transform-origin: 60px 132px; }
.mochi.walk .whole { animation: m-waddle .5s ease-in-out infinite alternate; }
.mochi.run .whole { animation: m-waddle .24s ease-in-out infinite alternate; }
.mochi .torso { transform-box: view-box; transform-origin: 60px 128px; animation: m-breathe 3s ease-in-out infinite; }
.mochi.sleep .torso { animation-duration: 4.6s; }
.mochi .paw { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .25s; }
.mochi.walk .paw.a, .mochi.run .paw.a { animation: m-step .5s ease-in-out infinite alternate; }
.mochi.walk .paw.b, .mochi.run .paw.b { animation: m-step .5s ease-in-out infinite alternate-reverse; }
.mochi.run .paw { animation-duration: .24s !important; }
.mochi.groom .paw.a { transform: translate(6px, -44px) rotate(-20deg); }
.mochi .tail { transform-box: view-box; transform-origin: 82px 118px; animation: m-tail 2s ease-in-out infinite alternate; }
.mochi.walk .tail, .mochi.run .tail { animation-duration: .7s; }
.mochi.sleep .tail { animation-duration: 4s; }
.mochi .head { transform-box: view-box; transform-origin: 60px 82px; transition: transform .35s ease; animation: m-tilt 6s ease-in-out infinite; }
.mochi.walk .head, .mochi.run .head { animation: m-headbob .5s ease-in-out infinite alternate; }
.mochi.sleep .head { animation: none; transform: translateY(8px) rotate(-10deg); }
.mochi.eat .head { animation: m-eat .35s ease-in-out infinite alternate; }
.mochi.pet .head { animation: none; transform: rotate(-10deg); }
.mochi.groom .head { animation: none; transform: rotate(8deg) translateY(2px); }
.mochi .ear { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .2s; }
.mochi.twitch .ear.r { animation: m-ear .22s ease-in-out 2 alternate; }
.mochi.pet .ear { transform: rotate(-8deg) scaleY(.9); }
.mochi .pupils { transform-box: view-box; transition: transform .35s ease; }
.mochi .eyes-closed, .mochi .eyes-happy, .mochi .mouth-open { display: none; }
.mochi.blink .eyes-open, .mochi.sleep .eyes-open, .mochi.eat .eyes-open { display: none; }
.mochi.blink .eyes-closed, .mochi.sleep .eyes-closed, .mochi.eat .eyes-closed { display: inline; }
.mochi.pet .eyes-open, .mochi.groom .eyes-open { display: none; }
.mochi.pet .eyes-happy, .mochi.groom .eyes-happy { display: inline; }
.mochi.pet .eyes-closed, .mochi.groom .eyes-closed { display: none; }
.mochi.talk .mouth-open { display: inline; }
.mochi.talk .mouth-closed { display: none; }
.mochi .nose { transform-box: fill-box; transform-origin: 50% 50%; }
.mochi.sniff .nose { animation: m-sniff .16s ease-in-out 4 alternate; }
.mochi .blush { transition: opacity .3s; opacity: .7; }
.mochi.pet .blush, .mochi.eat .blush { opacity: 1; }
.mochi.pounce .m-flip { animation: m-pounce .5s ease-out; }
.mochi.left.pounce .m-flip { animation: m-pounceL .5s ease-out; }
.mochi-think { position: absolute; bottom: 116px; left: 78px; font-size: 20px; padding: 2px 6px; background: #fff; border: 2px solid #3a2a4a; border-radius: 14px; box-shadow: 2px 2px 0 #3a2a4a; animation: m-float 2s ease-in-out infinite; pointer-events: none; white-space: nowrap; }
.mochi.left .mochi-think { left: auto; right: 78px; }
.mochi-zzz { position: absolute; bottom: 100px; left: 82px; font: 800 16px 'Baloo 2', sans-serif; color: #6a4ac0; pointer-events: none; animation: m-zzz 2.4s ease-in infinite; }
.mochi.left .mochi-zzz { left: 0; }
.mochi-heart { position: fixed; z-index: 901; pointer-events: none; font-size: 18px; animation: m-heart 1.4s ease-out forwards; }
.mochi-menu { position: fixed; z-index: 902; width: 226px; padding: 10px 12px 12px; font-family: 'Nunito', sans-serif; color: #3a2a4a; background: #fffaf2; border: 3px solid #3a2a4a; border-radius: 18px; box-shadow: 4px 4px 0 #3a2a4a; animation: m-pop .2s cubic-bezier(.3,1.5,.6,1); }
.mochi-menu h4 { margin: 0 0 4px; font: 800 18px 'Baloo 2', sans-serif; display: flex; align-items: center; gap: 6px; }
.mochi-menu .meter { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 800; margin: 3px 0; }
.mochi-menu .meter b { flex: 1; height: 10px; border: 2px solid #3a2a4a; border-radius: 999px; overflow: hidden; background: #fff; }
.mochi-menu .meter i { display: block; height: 100%; background: linear-gradient(90deg, #ffb36b, #ff8fb1); }
.mochi-menu .meter.love i { background: linear-gradient(90deg, #ff8fb1, #ff5f8a); }
.mochi-menu .acts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 8px; }
.mochi-menu button { font: 800 12px 'Nunito', sans-serif; color: #3a2a4a; padding: 5px 2px; background: #ffe7b8; border: 2px solid #3a2a4a; border-radius: 12px; box-shadow: 2px 2px 0 #3a2a4a; cursor: pointer; display: flex; flex-direction: column; align-items: center; line-height: 1.2; }
.mochi-menu button span { font-size: 20px; }
.mochi-menu button:active { transform: translate(2px, 2px); box-shadow: none; }
.mochi-menu .small { display: flex; justify-content: space-between; margin-top: 8px; }
.mochi-menu .small button { flex-direction: row; gap: 4px; padding: 3px 8px; background: #fff; font-size: 11px; }
.mochi-menu .small button span { font-size: 14px; }
.mochi-bowl, .mochi-yarn { position: fixed; bottom: 4px; z-index: 899; pointer-events: none; }
.mochi-bowl { width: 46px; animation: m-pop .3s ease-out; }
.mochi-yarn { width: 30px; height: 30px; }
.mochi-yarn svg, .mochi-bowl svg { width: 100%; height: 100%; display: block; }
.mochi-call { position: fixed; right: 12px; bottom: 12px; z-index: 900; width: 46px; height: 46px; font-size: 22px; border: 3px solid #3a2a4a; border-radius: 50%; background: #ffe7b8; box-shadow: 3px 3px 0 #3a2a4a; cursor: pointer; display: none; }
.mochi-call.show { display: block; }
@keyframes m-waddle { from { transform: rotate(-4deg) translateY(0); } to { transform: rotate(4deg) translateY(-3px); } }
@keyframes m-step { from { transform: translateY(0); } to { transform: translateY(-7px); } }
@keyframes m-breathe { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.025, .975); } }
@keyframes m-tail { from { transform: rotate(-12deg); } to { transform: rotate(10deg); } }
@keyframes m-tilt { 0%, 70%, 100% { transform: rotate(0); } 78%, 92% { transform: rotate(-7deg); } }
@keyframes m-headbob { from { transform: translateY(0) rotate(-2deg); } to { transform: translateY(-2px) rotate(2deg); } }
@keyframes m-eat { from { transform: rotate(6deg) translateY(10px); } to { transform: rotate(10deg) translateY(14px); } }
@keyframes m-sniff { from { transform: scale(1); } to { transform: scale(1.35, .8); } }
@keyframes m-ear { from { transform: rotate(0); } to { transform: rotate(-18deg); } }
@keyframes m-pounce { 0% { transform: translateY(0); } 45% { transform: translateY(-34px) rotate(-8deg); } 100% { transform: translateY(0); } }
@keyframes m-pounceL { 0% { transform: scaleX(-1) translateY(0); } 45% { transform: scaleX(-1) translateY(-34px) rotate(-8deg); } 100% { transform: scaleX(-1) translateY(0); } }
@keyframes m-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@keyframes m-zzz { 0% { opacity: 0; transform: translate(0, 0) scale(.6); } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(14px, -30px) scale(1.2); } }
@keyframes m-heart { from { opacity: 1; transform: translate(0, 0) scale(.7); } to { opacity: 0; transform: translate(var(--hx, 0), -60px) scale(1.25); } }
@keyframes m-pop { from { transform: scale(.7); opacity: 0; } to { transform: scale(1); opacity: 1; } }
body.farm-page .mochi { bottom: 100px; }
@media (max-width: 760px) { body.farm-page .mochi { bottom: 150px; } .mochi { width: 90px; height: 104px; } }
@media (prefers-reduced-motion: reduce) { .mochi * { animation: none !important; } }
`;
const styleEl = document.createElement('style');
styleEl.textContent = css;
document.head.appendChild(styleEl);

/* ---------------- the cat (facing right) ---------------- */
const INK = '#3a2a4a';
const LN = '#b9784a';   // soft brown outline, like a sticker drawing
const catSVG = `
<svg viewBox="0 0 120 140" aria-hidden="true">
  <defs>
    <radialGradient id="mc-fur" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#fffdf6"/><stop offset=".65" stop-color="#fff3df"/><stop offset="1" stop-color="#f6dcb8"/></radialGradient>
    <radialGradient id="mc-head" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fffdf6"/><stop offset=".7" stop-color="#fff2dc"/><stop offset="1" stop-color="#f3d6ae"/></radialGradient>
    <linearGradient id="mc-or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc98a"/><stop offset="1" stop-color="#f2a050"/></linearGradient>
    <linearGradient id="mc-dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a5a"/><stop offset="1" stop-color="#4e3a32"/></linearGradient>
    <radialGradient id="mc-eye" cx=".45" cy=".6" r=".65"><stop offset="0" stop-color="#9a6238"/><stop offset=".55" stop-color="#5a3218"/><stop offset="1" stop-color="#2a1406"/></radialGradient>
    <radialGradient id="mc-blush" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9aae" stop-opacity=".9"/><stop offset="1" stop-color="#ff9aae" stop-opacity="0"/></radialGradient>
    <clipPath id="mc-hc"><path d="M20 54 C18 30 36 18 60 18 C84 18 102 30 100 54 C99 74 82 86 60 86 C38 86 21 74 20 54Z"/></clipPath>
    <clipPath id="mc-bc"><path d="M38 128 C30 106 36 82 60 80 C84 82 90 106 82 128Z"/></clipPath>
  </defs>
  <ellipse cx="60" cy="134" rx="40" ry="4.5" fill="#5a3a20" opacity=".14"/>
  <g class="whole">
    <g class="tail">
      <path d="M78 122 C98 124 108 108 104 92 C101 80 92 78 90 86" fill="none" stroke="${LN}" stroke-width="13" stroke-linecap="round"/>
      <path d="M78 122 C98 124 108 108 104 92 C101 80 92 78 90 86" fill="none" stroke="#fff1da" stroke-width="10" stroke-linecap="round"/>
      <path d="M78 122 C98 124 108 108 104 92 C101 80 92 78 90 86" fill="none" stroke="#f6b46a" stroke-width="10" stroke-dasharray="7 9" stroke-dashoffset="-6"/>
      <path d="M90 86 C92 78 101 80 104 92" fill="none" stroke="#f2a050" stroke-width="10" stroke-linecap="round" opacity=".9"/>
    </g>
    <g class="torso">
      <ellipse cx="40" cy="122" rx="15" ry="10" fill="url(#mc-fur)" stroke="${LN}" stroke-width="2"/>
      <ellipse cx="80" cy="122" rx="15" ry="10" fill="url(#mc-fur)" stroke="${LN}" stroke-width="2"/>
      <path d="M38 128 C30 106 36 82 60 80 C84 82 90 106 82 128Z" fill="url(#mc-fur)" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"/>
      <g clip-path="url(#mc-bc)">
        <path d="M74 86 C90 92 92 112 86 128 L70 128 C76 112 74 98 66 90Z" fill="url(#mc-or)" opacity=".85"/>
        <ellipse cx="42" cy="106" rx="9" ry="7" fill="url(#mc-dk)" opacity=".85"/>
        <path d="M80 100 q-6 2 -8 6 M82 110 q-6 2 -8 6" stroke="#e8904a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      </g>
      <path d="M46 86 L50 98 L54 90 L58 102 L62 90 L66 100 L70 90 L74 98 L76 86 C70 92 52 92 46 86Z" fill="#ffffff" stroke="${LN}" stroke-width="1.2" stroke-linejoin="round" opacity=".95"/>
      <g class="paw b"><ellipse cx="68" cy="127" rx="9" ry="7.5" fill="#fffaf0" stroke="${LN}" stroke-width="2"/><path d="M65 129 v-3 M68 129.6 v-3.4 M71 129 v-3" stroke="${LN}" stroke-width="1.2" stroke-linecap="round"/></g>
      <g class="paw a"><ellipse cx="51" cy="127" rx="9" ry="7.5" fill="#fffaf0" stroke="${LN}" stroke-width="2"/><path d="M48 129 v-3 M51 129.6 v-3.4 M54 129 v-3" stroke="${LN}" stroke-width="1.2" stroke-linecap="round"/></g>
    </g>
    <g class="head">
      <g class="ear l"><path d="M26 40 C22 22 24 8 30 4 C38 8 48 16 54 24Z" fill="url(#mc-head)" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M31 34 C29 22 30 14 32 11 C37 15 43 20 47 25Z" fill="#ffb4c4"/><path d="M33 30 q2 -4 6 -6 M35 33 q3 -3 7 -4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".9"/></g>
      <g class="ear r"><path d="M66 24 C72 16 82 8 90 4 C96 8 98 22 94 40Z" fill="url(#mc-or)" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M73 25 C77 20 83 15 88 11 C90 14 91 22 89 34Z" fill="#ffb4c4"/><path d="M85 24 q-3 -1 -6 1 M86 29 q-3 -2 -7 0" stroke="#fff" stroke-width="1.2" fill="none" opacity=".9"/></g>
      <path d="M20 54 C18 30 36 18 60 18 C84 18 102 30 100 54 C99 74 82 86 60 86 C38 86 21 74 20 54Z" fill="url(#mc-head)"/>
      <g clip-path="url(#mc-hc)">
        <path d="M70 16 C92 18 104 34 102 52 C92 46 84 36 72 32Z" fill="url(#mc-or)"/>
        <path d="M16 30 C24 16 40 14 46 20 C40 28 30 34 20 40Z" fill="url(#mc-dk)" opacity=".9"/>
        <path d="M56 20 q2 8 0 14 M62 20 q2 7 1 12 M50 22 q2 6 1 10" stroke="#f2a050" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
      <path d="M20 54 C18 30 36 18 60 18 C84 18 102 30 100 54 C99 74 82 86 60 86 C38 86 21 74 20 54Z" fill="none" stroke="${LN}" stroke-width="2.4"/>
      <path d="M21 60 l-6 2 l5 3 l-5 4 l7 0" fill="#fff6e6" stroke="${LN}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M99 60 l6 2 l-5 3 l5 4 l-7 0" fill="#fff6e6" stroke="${LN}" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse class="blush" cx="32" cy="66" rx="9" ry="6" fill="url(#mc-blush)"/>
      <ellipse class="blush" cx="88" cy="66" rx="9" ry="6" fill="url(#mc-blush)"/>
      <g class="eyes-open">
        <ellipse cx="42" cy="54" rx="10.5" ry="11.5" fill="#fff" stroke="${LN}" stroke-width="1.6"/>
        <ellipse cx="78" cy="54" rx="10.5" ry="11.5" fill="#fff" stroke="${LN}" stroke-width="1.6"/>
        <g class="pupils">
          <ellipse cx="42" cy="55" rx="9" ry="10.2" fill="url(#mc-eye)"/><ellipse cx="78" cy="55" rx="9" ry="10.2" fill="url(#mc-eye)"/>
          <circle cx="38.6" cy="50.4" r="3.8" fill="#fff"/><circle cx="74.6" cy="50.4" r="3.8" fill="#fff"/>
          <circle cx="45.4" cy="59.6" r="1.7" fill="#fff"/><circle cx="81.4" cy="59.6" r="1.7" fill="#fff"/>
          <circle cx="44" cy="51" r="1" fill="#fff" opacity=".8"/><circle cx="80" cy="51" r="1" fill="#fff" opacity=".8"/>
        </g>
      </g>
      <g class="eyes-closed" fill="none" stroke="#6a4028" stroke-width="2.4" stroke-linecap="round">
        <path d="M33 56 Q42 62 51 56"/><path d="M69 56 Q78 62 87 56"/>
        <path d="M33 56 l-3 -2 M87 56 l3 -2" stroke-width="1.6"/>
      </g>
      <g class="eyes-happy" fill="none" stroke="#6a4028" stroke-width="2.6" stroke-linecap="round">
        <path d="M34 58 Q42 48 50 58"/><path d="M70 58 Q78 48 86 58"/>
      </g>
      <path class="nose" d="M57.4 63 Q60 61.8 62.6 63 Q61.6 65.6 60 66.2 Q58.4 65.6 57.4 63Z" fill="#ff8fa8" stroke="#d66a86" stroke-width=".8"/>
      <path class="mouth-closed" d="M53.5 67.5 Q56.5 71 60 67.4 Q63.5 71 66.5 67.5" fill="none" stroke="#8a5030" stroke-width="1.6" stroke-linecap="round"/>
      <g class="mouth-open"><path d="M54 67 Q60 66 66 67 Q65 76 60 77 Q55 76 54 67Z" fill="#c84a62" stroke="#8a5030" stroke-width="1.4"/><ellipse cx="60" cy="74" rx="3.6" ry="2.4" fill="#ff9aae"/></g>
      <g stroke="#c9956a" stroke-width=".9" stroke-linecap="round" opacity=".7">
        <path d="M24 64 L12 62"/><path d="M25 68 L13 70"/><path d="M96 64 L108 62"/><path d="M95 68 L107 70"/>
      </g>
    </g>
  </g>
</svg>`;

const cat = document.createElement('div');
cat.className = 'mochi sit';
cat.setAttribute('role', 'button');
cat.setAttribute('aria-label', 'Mochi the cat — click to play');
cat.title = 'Mochi 🐾';
cat.innerHTML = `<div class="m-flip">${catSVG}</div>`;
const callBtn = document.createElement('button');
callBtn.className = 'mochi-call';
callBtn.type = 'button';
callBtn.title = 'Call Mochi back';
callBtn.textContent = '🐾';

/* ---------------- sounds ---------------- */
let ctx = null;
function audio() {
    if (!st.sound) return null;
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
}
// a meow: a buzzy voice whose pitch rises and falls, shaped by moving "mouth" filters
function voice({ pts, dur, f1 = [700, 1100, 800], f2 = [1700, 2400, 1900], vol = .32, am = 0 }) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + .02;
    const o = c.createOscillator(); o.type = 'sawtooth';
    pts.forEach((p, i) => { const tt = t + dur * i / (pts.length - 1); i ? o.frequency.linearRampToValueAtTime(p, tt) : o.frequency.setValueAtTime(p, tt); });
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * .12);
    g.gain.setValueAtTime(vol, t + dur * .7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const mk = (fr, q) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; fr.forEach((v, i) => { const tt = t + dur * i / (fr.length - 1); i ? b.frequency.linearRampToValueAtTime(v, tt) : b.frequency.setValueAtTime(v, tt); }); return b; };
    const b1 = mk(f1, 5), b2 = mk(f2, 7);
    const mix = c.createGain(); mix.gain.value = 1.6;
    o.connect(b1); o.connect(b2); b1.connect(mix); b2.connect(mix);
    if (am) {   // fluttery "mrrrp"
        const lfo = c.createOscillator(), lg = c.createGain(), amg = c.createGain();
        lfo.frequency.value = am; lg.gain.value = .5; amg.gain.value = .5;
        lfo.connect(lg).connect(amg.gain); mix.connect(amg).connect(g);
        lfo.start(t); lfo.stop(t + dur + .05);
    } else mix.connect(g);
    g.connect(c.destination);
    o.start(t); o.stop(t + dur + .05);
}
const SOUNDS = {
    meow:  () => voice({ pts: [480, 760, 820, 520], dur: .7 }),
    mew:   () => voice({ pts: [780, 980, 860], dur: .28, f1: [900, 1300, 1000], f2: [2200, 2800, 2400], vol: .26 }),
    mrrp:  () => voice({ pts: [380, 420, 640], dur: .42, f1: [600, 700, 1000], f2: [1500, 1700, 2200], am: 28 }),
    mrow:  () => voice({ pts: [360, 560, 600, 330], dur: .95, f1: [600, 1000, 900, 600], f2: [1500, 2100, 2000, 1600], vol: .3 }),
    happy: () => { voice({ pts: [600, 900], dur: .25, f1: [900, 1300], f2: [2200, 2700], vol: .24 }); setTimeout(() => voice({ pts: [700, 1000, 820], dur: .35, f1: [1000, 1300, 1000], f2: [2300, 2700, 2300], vol: .24 }), 260); },
    hungry:() => voice({ pts: [520, 700, 760, 700, 460], dur: 1.1, f1: [700, 1100, 1100, 900, 700], vol: .3 }),
};
function meow(kind) {
    (SOUNDS[kind] || SOUNDS[pick(['meow', 'mew', 'mrrp', 'mrow'])])();
    cat.classList.add('talk'); clearTimeout(meow.t);
    meow.t = setTimeout(() => cat.classList.remove('talk'), kind === 'hungry' || kind === 'mrow' ? 950 : 600);
}
function purr(sec = 2.6) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + .02;
    const len = Math.floor(c.sampleRate * (sec + .2));
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
    const am = c.createGain(); am.gain.value = 0;
    const lfo = c.createOscillator(); lfo.frequency.value = 25; const lg = c.createGain(); lg.gain.value = 1;
    lfo.connect(lg).connect(am.gain);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1.6, t + .4);
    g.gain.setValueAtTime(1.6, t + sec - .5); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    const hum = c.createOscillator(); hum.type = 'sine'; hum.frequency.value = 52; const hg = c.createGain(); hg.gain.value = .25;
    src.connect(lp).connect(am).connect(g).connect(c.destination);
    hum.connect(hg).connect(am);
    src.start(t); lfo.start(t); hum.start(t);
    src.stop(t + sec + .1); lfo.stop(t + sec + .1); hum.stop(t + sec + .1);
}
function nom() {
    const c = audio(); if (!c) return;
    for (let i = 0; i < 3; i++) {
        const t = c.currentTime + i * .16;
        const len = Math.floor(c.sampleRate * .07), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
        for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len);
        const s = c.createBufferSource(); s.buffer = buf;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400 + i * 200; bp.Q.value = 3;
        const g = c.createGain(); g.gain.value = .5;
        s.connect(bp).connect(g).connect(c.destination); s.start(t);
    }
}
function boop() {
    const c = audio(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(260, t + .12);
    g.gain.setValueAtTime(.15, t); g.gain.exponentialRampToValueAtTime(.0001, t + .14);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + .15);
}

/* ---------------- little effects ---------------- */
function hearts(n = 3, emo = '💗') {
    const r = cat.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
        const h = document.createElement('span');
        h.className = 'mochi-heart';
        h.textContent = Array.isArray(emo) ? pick(emo) : emo;
        h.style.left = (r.left + r.width * (.4 + Math.random() * .4)) + 'px';
        h.style.top = (r.top + 6) + 'px';
        h.style.setProperty('--hx', rand(-30, 30) + 'px');
        h.style.animationDelay = (i * .18) + 's';
        document.body.appendChild(h);
        setTimeout(() => h.remove(), 1800 + i * 200);
    }
}
let thinkEl = null;
function think(emo, ms = 2500) {
    if (thinkEl) thinkEl.remove();
    thinkEl = document.createElement('div');
    thinkEl.className = 'mochi-think';
    thinkEl.textContent = emo;
    cat.appendChild(thinkEl);
    const me = thinkEl;
    setTimeout(() => { if (me === thinkEl) { me.remove(); thinkEl = null; } }, ms);
}
let zzzEl = null;
function zzz(on) {
    if (on && !zzzEl) { zzzEl = document.createElement('div'); zzzEl.className = 'mochi-zzz'; zzzEl.textContent = 'z z z'; cat.appendChild(zzzEl); }
    if (!on && zzzEl) { zzzEl.remove(); zzzEl = null; }
}

/* ---------------- movement & moods ---------------- */
const W = () => window.innerWidth;
let x = +sessionStorage.getItem('mochi.x') || rand(60, Math.max(80, W() - 160));
let dir = 1, target = null, speed = 55, state = 'sit', until = performance.now() + 2500, busy = null, lastT = performance.now();
const POSES = ['walk', 'run', 'sit', 'sleep', 'eat', 'pet', 'groom'];
function pose(p) { POSES.forEach(c => cat.classList.toggle(c, c === p)); zzz(p === 'sleep'); }
function place() {
    x = Math.max(0, Math.min(W() - 112, x));
    cat.style.transform = `translateX(${x}px)`;
    cat.classList.toggle('left', dir < 0);
}
function walkTo(tx, run = false, then = null) {
    target = Math.max(0, Math.min(W() - 112, tx));
    speed = run ? 190 : 55;
    state = run ? 'run' : 'walk';
    pose(state);
    busy = then;
}
function rest(p, ms) { state = p; target = null; pose(p); until = performance.now() + ms; }
function decide() {
    const r = Math.random();
    if (st.full < 25 && r < .35) { think('🐟', 3000); if (Math.random() < .4) meow('hungry'); }
    if (r < .5) walkTo(rand(10, W() - 112));
    else if (r < .72) rest('sit', rand(3000, 8000));
    else if (r < .84) rest('groom', rand(2000, 3500));
    else rest('sleep', rand(12000, 24000));
}
function tick(now) {
    const dt = Math.min(.05, (now - lastT) / 1000);
    lastT = now;
    if (target != null) {
        const d = target - x;
        dir = d >= 0 ? 1 : -1;
        const step = speed * dt;
        if (Math.abs(d) <= step) {
            x = target; target = null;
            const cb = busy; busy = null;
            if (cb) cb(); else rest('sit', rand(1500, 4000));
        } else x += dir * step;
        place();
    } else if (!activity && now > until) decide();
    if (Math.random() < dt / 4 && !cat.classList.contains('sleep')) { cat.classList.add('blink'); setTimeout(() => cat.classList.remove('blink'), 160); }
    if (Math.random() < dt / 9) { cat.classList.add('twitch'); setTimeout(() => cat.classList.remove('twitch'), 600); }
    if (Math.random() < dt / 7) { cat.classList.add('sniff'); setTimeout(() => cat.classList.remove('sniff'), 700); }
    if (Math.random() < dt / 2.5) {   // look around
        const p = cat.querySelector('.pupils');
        if (p) p.style.transform = Math.random() < .35 ? '' : `translate(${rand(-2.6, 2.6).toFixed(1)}px, ${rand(-1.6, 1.8).toFixed(1)}px)`;
    }
    requestAnimationFrame(tick);
}

/* ---------------- activities ---------------- */
let activity = null;
function done(ms = 2500) { activity = null; rest('sit', ms); save(); }

function feed() {
    if (activity) return;
    activity = 'feed';
    const bowl = document.createElement('div');
    bowl.className = 'mochi-bowl';
    bowl.innerHTML = `<svg viewBox="0 0 46 30"><path d="M3 12 h40 l-5 15 h-30z" fill="#7cc3ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="23" cy="12" rx="20" ry="4" fill="#ffe0b0" stroke="${INK}" stroke-width="2"/>
        <path d="M12 9 q6 -6 14 0 l5 -3 v6 l-5 -3 q-8 6 -14 0z" fill="#ff9f5a" stroke="${INK}" stroke-width="1.4"/><circle cx="15" cy="8.5" r="1" fill="${INK}"/><text x="18" y="24" font-size="7" font-weight="800" fill="#fff">MOCHI</text></svg>`;
    const bx = Math.max(10, Math.min(W() - 60, x + (dir > 0 ? 140 : -90)));
    bowl.style.left = bx + 'px';
    document.body.appendChild(bowl);
    meow('mrrp');
    walkTo(bx - (bx > x ? 70 : -40), true, () => {
        dir = bx > x ? 1 : -1; place();
        state = 'eat'; pose('eat');
        let n = 0;
        const iv = setInterval(() => { nom(); if (++n >= 5) clearInterval(iv); }, 520);
        setTimeout(() => {
            bowl.remove();
            st.full = Math.min(100, st.full + 45); st.love = Math.min(100, st.love + 8);
            meow('happy'); hearts(3, ['💗', '😋', '✨']);
            done(3500);
        }, 2900);
    });
}
function play() {
    if (activity) return;
    activity = 'play';
    const yarn = document.createElement('div');
    yarn.className = 'mochi-yarn';
    yarn.innerHTML = `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#ff8fb1" stroke="${INK}" stroke-width="2"/><path d="M5 10 Q15 18 26 9 M4 17 Q15 25 27 16 M9 4 Q12 15 8 26 M17 3 Q22 15 18 27" stroke="#d6457a" stroke-width="1.6" fill="none"/><path d="M27 20 q6 4 2 9" stroke="#ff8fb1" stroke-width="2" fill="none"/></svg>`;
    document.body.appendChild(yarn);
    let yx = Math.max(20, Math.min(W() - 50, x + (dir > 0 ? 220 : -200))), rot = 0, rounds = 0;
    const roll = (to, ms) => new Promise(res => {
        const from = yx, t0 = performance.now();
        const step = now => {
            const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
            yx = from + (to - from) * e; rot += (to - from) / ms * 16;
            yarn.style.transform = `translateX(${yx}px) rotate(${rot}deg)`;
            k < 1 ? requestAnimationFrame(step) : res();
        };
        requestAnimationFrame(step);
    });
    yarn.style.left = '0px';
    yarn.style.transform = `translateX(${yx}px)`;
    meow('mrrp');
    const chase = () => {
        walkTo(yx - (yx > x ? 64 : -34), true, () => {
            cat.classList.remove('pounce'); void cat.offsetWidth; cat.classList.add('pounce');
            meow(pick(['mrrp', 'mew']));
            setTimeout(() => {
                rounds++;
                const to = Math.max(20, Math.min(W() - 50, yx + (Math.random() < .5 ? -1 : 1) * rand(160, 360)));
                boop();
                roll(to, 900).then(() => {
                    if (rounds < 4) chase();
                    else {
                        yarn.remove();
                        st.love = Math.min(100, st.love + 12); st.full = Math.max(0, st.full - 6);
                        meow('happy'); hearts(4, ['💗', '🧶', '✨']);
                        done(4000);
                    }
                });
            }, 260);
        });
    };
    setTimeout(chase, 300);
}
function pet(silentStart) {
    if (activity && activity !== 'pet') return;
    activity = 'pet';
    target = null; busy = null;
    pose('pet');
    if (!silentStart) purr(2.8);
    hearts(4);
    st.love = Math.min(100, st.love + 5);
    clearTimeout(pet.t);
    pet.t = setTimeout(() => { if (Math.random() < .5) meow('mrrp'); done(3000); }, 2900);
}

/* ---------------- menu ---------------- */
let menu = null;
function closeMenu() { if (menu) { menu.remove(); menu = null; } }
function openMenu() {
    closeMenu();
    menu = document.createElement('div');
    menu.className = 'mochi-menu';
    const face = st.full < 25 ? '😿' : st.love > 70 ? '😻' : '😺';
    menu.innerHTML = `<h4>${face} Mochi <small style="font:700 11px Nunito,sans-serif;opacity:.7">calico cat</small></h4>
        <div class="meter"><span>🍗</span><b><i style="width:${Math.round(st.full)}%"></i></b></div>
        <div class="meter love"><span>💗</span><b><i style="width:${Math.round(st.love)}%"></i></b></div>
        <div class="acts">
          <button type="button" data-a="feed"><span>🐟</span>Feed</button>
          <button type="button" data-a="play"><span>🧶</span>Play</button>
          <button type="button" data-a="pet"><span>🤚</span>Pet</button>
        </div>
        <div class="small">
          <button type="button" data-a="sound"><span>${st.sound ? '🔊' : '🔇'}</span>${st.sound ? 'Sound on' : 'Sound off'}</button>
          <button type="button" data-a="hide"><span>🙈</span>Hide</button>
        </div>`;
    document.body.appendChild(menu);
    const r = cat.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(W() - 240, r.left + r.width / 2 - 113)) + 'px';
    menu.style.bottom = (window.innerHeight - r.top + 8) + 'px';
    menu.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        e.stopPropagation();
        const a = b.dataset.a;
        if (a === 'sound') { st.sound = !st.sound; save(); openMenu(); if (st.sound) meow('mew'); return; }
        closeMenu();
        if (a === 'feed') feed();
        if (a === 'play') play();
        if (a === 'pet') pet();
        if (a === 'hide') { st.hidden = true; save(); cat.classList.add('hide'); callBtn.classList.add('show'); }
    });
}
cat.addEventListener('click', e => {
    e.stopPropagation();
    if (menu) { closeMenu(); return; }
    if (cat.classList.contains('sleep')) { zzz(false); cat.classList.add('twitch'); meow('mrow'); rest('sit', 2500); }
    else meow();
    openMenu();
});
document.addEventListener('click', e => { if (menu && !menu.contains(e.target)) closeMenu(); });
// stroking her with the mouse is petting too
let strokes = 0, strokeT = 0;
cat.addEventListener('mousemove', () => {
    if (activity && activity !== 'pet') return;
    const now = Date.now();
    if (now - strokeT < 120) return;
    strokeT = now;
    if (++strokes > 10) { strokes = 0; pet(activity === 'pet'); if (activity !== 'pet') purr(2.8); }
});
cat.addEventListener('mouseleave', () => { strokes = 0; });
callBtn.addEventListener('click', () => {
    st.hidden = false; save();
    cat.classList.remove('hide'); callBtn.classList.remove('show');
    x = W() - 180; place(); meow('mew'); hearts(2);
});

/* ---------------- start ---------------- */
function start() {
    document.body.appendChild(cat);
    document.body.appendChild(callBtn);
    if (st.hidden) { cat.classList.add('hide'); callBtn.classList.add('show'); }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('pagehide', () => { try { sessionStorage.setItem('mochi.x', Math.round(x)); } catch (e) { /* ignore */ } save(); });
    setInterval(() => { st.full = Math.max(0, st.full - .2); save(); }, 60000);
    requestAnimationFrame(tick);
}
if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
