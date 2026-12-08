/* =========================================================
   ☁️ Sky Garden — big scenes: the ground, the crystal grotto
   under it, and the castle hall above all the clouds.
   Same soft-3D SVG technique as farm-art.js.
   ========================================================= */
window.FarmScenes = (() => {
'use strict';

const { sprite, at, leaf, heartLeaf, glint, ball, curl, stem, star5, stops, f, cached } = window.FarmArt.kit;

const lg = (id, cols, attrs = 'x1="0" y1="0" x2="0" y2="1"') =>
    `<linearGradient id="${id}" ${attrs}>${stops(cols.map((c, i) => Array.isArray(c) ? c : [f(i / (cols.length - 1)), c]))}</linearGradient>`;
const rg = (id, cols, attrs = 'cx=".4" cy=".35" r=".75"') =>
    `<radialGradient id="${id}" ${attrs}>${stops(cols.map((c, i) => Array.isArray(c) ? c : [f(i / (cols.length - 1)), c]))}</radialGradient>`;
// a tiny seeded random so scenes look the same every time
function rnd(seed) { let x = seed; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }

/* ---------------- small props ---------------- */
function house(x, y, sz, roof) {
    return at(x, y, `<rect filter="url(#pS)" x="${f(-sz * .5)}" y="${f(-sz * .7)}" width="${f(sz)}" height="${f(sz * .7)}" fill="#fff4e4"/>
        <path filter="url(#pS)" d="M${f(-sz * .64)} ${f(-sz * .64)} L0 ${f(-sz * 1.22)} L${f(sz * .64)} ${f(-sz * .64)}Z" fill="${roof}"/>
        <rect x="${f(-sz * .12)}" y="${f(-sz * .36)}" width="${f(sz * .24)}" height="${f(sz * .36)}" rx="${f(sz * .05)}" fill="#8a5a34"/>
        <rect x="${f(sz * .18)}" y="${f(-sz * .56)}" width="${f(sz * .18)}" height="${f(sz * .16)}" fill="#bfe8ff"/>`);
}
function tree(x, y, sz, col = 'url(#r-leaf)') {
    return at(x, y, `<rect x="${f(-sz * .08)}" y="${f(-sz * .5)}" width="${f(sz * .16)}" height="${f(sz * .5)}" fill="#7a4a24"/>
        <circle filter="url(#pM)" cy="${f(-sz * .75)}" r="${f(sz * .42)}" fill="${col}"/><circle filter="url(#pM)" cx="${f(-sz * .25)}" cy="${f(-sz * .55)}" r="${f(sz * .3)}" fill="${col}"/><circle filter="url(#pM)" cx="${f(sz * .27)}" cy="${f(-sz * .55)}" r="${f(sz * .3)}" fill="${col}"/>`);
}
function puffCloud(x, y, w, fill = '#ffffff') {
    return at(x, y, `<g filter="url(#pC)" fill="${fill}"><circle cx="${f(-w * .3)}" cy="0" r="${f(w * .2)}"/><circle cx="0" cy="${f(-w * .08)}" r="${f(w * .27)}"/><circle cx="${f(w * .3)}" cy="0" r="${f(w * .2)}"/><rect x="${f(-w * .5)}" y="0" width="${f(w)}" height="${f(w * .16)}" rx="${f(w * .08)}"/></g>
        <path d="M${f(-w * .05)} ${f(w * .02)} a${f(w * .05)} ${f(w * .05)} 0 1 1 ${f(w * .08)} ${f(w * .02)} a${f(w * .1)} ${f(w * .1)} 0 1 1 ${f(-w * .18)} ${f(-w * .03)}" fill="none" stroke="#fff" stroke-width="2" opacity=".9" stroke-linecap="round"/>`);
}
function flowerDot(x, y, r, col) {
    let p = '';
    for (let i = 0; i < 5; i++) p += `<circle cx="${f(x + Math.cos(i * 1.257) * r)}" cy="${f(y + Math.sin(i * 1.257) * r)}" r="${f(r * .75)}" fill="${col}"/>`;
    return `<g filter="url(#pS)">${p}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .5)}" fill="#ffd84d"/>`;
}
function tuft(x, y, sz) {
    return leaf(x, y, -120, sz, sz * .18) + leaf(x, y, -90, sz * 1.2, sz * .18, 'url(#l-leaf2)') + leaf(x, y, -60, sz, sz * .18);
}

/* =========================================================
   GROUND — lake, village, snowy mountain, barn, market, board
   W × H, where H is about 1.7 × the ground zone (the top part
   sits behind the first cloud floor).
   ========================================================= */
const GROUND = {
    barn:  { x: .74, y: .83 },
    stall: { x: .52, y: .86 },
    board: { x: .31, y: .84 },
    mill:  { x: .9, y: .47 },
    fish:  { x: .41, y: .655 },
};
function ground(W, H, beanX) {
    W = Math.round(W); H = Math.round(H);
    return cached(`ground|${W}|${H}|${Math.round(beanX)}`, () => {
        const k = Math.min(W / 1000, H / 620), r = rnd(7);
        let s = `<defs>
            ${lg('mt', ['#f3f2ff', '#a9b2f2', '#8f9be6', '#c9d0f6'])}
            ${lg('mt2', ['#f6f6ff', '#c3c9f4', '#dde1f9'])}
            ${lg('hill1', ['#b5ecd2', '#6cbf9c'])}
            ${lg('hill2', ['#b8f29a', '#4caa4e'])}
            ${lg('lake', ['#c4f6ff', '#5cc6f2', '#2a8ae0', '#1c62b8'])}
            ${lg('grass', ['#d6ff8a', '#7ddc4a', '#3aa636', '#22802a'])}
            ${lg('wood', ['#e8b880', '#b0723c', '#7a4620'], 'x1="0" y1="0" x2="1" y2="0"')}
            ${lg('mill', ['#ffffff', '#ffe0ec', '#e9b6cf'], 'x1="0" y1="0" x2="1" y2="0"')}
            ${lg('awn', ['#ff8fb8', '#ff4f8f'])}
        </defs>`;
        // far mountain (right)
        s += `<g filter="url(#pC)"><path d="M${f(.56 * W)} ${f(.6 * H)} C${f(.68 * W)} ${f(.46 * H)} ${f(.74 * W)} ${f(.3 * H)} ${f(.8 * W)} ${f(.27 * H)} C${f(.86 * W)} ${f(.3 * H)} ${f(.94 * W)} ${f(.44 * H)} ${f(1.04 * W)} ${f(.6 * H)}Z" fill="url(#mt2)"/></g>`;
        // big snowy mountain
        const px = .33 * W, py = .09 * H;
        s += `<g filter="url(#pC)"><path d="M${f(.0 * W)} ${f(.6 * H)} C${f(.16 * W)} ${f(.42 * H)} ${f(.25 * W)} ${f(.16 * H)} ${f(px)} ${f(py)} C${f(.41 * W)} ${f(.15 * H)} ${f(.52 * W)} ${f(.4 * H)} ${f(.68 * W)} ${f(.6 * H)}Z" fill="url(#mt)"/></g>`;
        s += `<path filter="url(#pM)" d="M${f(px - .08 * W)} ${f(.27 * H)} C${f(px - .05 * W)} ${f(.2 * H)} ${f(px - .02 * W)} ${f(.12 * H)} ${f(px)} ${f(py)} C${f(px + .025 * W)} ${f(.12 * H)} ${f(px + .055 * W)} ${f(.2 * H)} ${f(px + .075 * W)} ${f(.27 * H)} Q${f(px + .045 * W)} ${f(.235 * H)} ${f(px + .025 * W)} ${f(.29 * H)} Q${f(px)} ${f(.24 * H)} ${f(px - .022 * W)} ${f(.3 * H)} Q${f(px - .05 * W)} ${f(.24 * H)} ${f(px - .08 * W)} ${f(.27 * H)}Z" fill="#ffffff"/>`;
        s += `<path d="M${f(px - .01 * W)} ${f(.13 * H)} Q${f(px - .03 * W)} ${f(.22 * H)} ${f(px - .05 * W)} ${f(.27 * H)}" stroke="#d8ddff" stroke-width="${f(4 * k)}" fill="none" opacity=".8" filter="url(#b1)"/>`;
        // stylised cloud wisps around the mountain
        s += puffCloud(.17 * W, .36 * H, 160 * k, '#e9f6ff') + puffCloud(.52 * W, .27 * H, 120 * k, '#d6efff') + puffCloud(.93 * W, .2 * H, 110 * k, '#ffffff') + puffCloud(.68 * W, .42 * H, 90 * k, '#ffffff');
        // rolling hills
        s += `<g filter="url(#pC)"><path d="M0 ${f(.52 * H)} C${f(.15 * W)} ${f(.44 * H)} ${f(.3 * W)} ${f(.49 * H)} ${f(.46 * W)} ${f(.52 * H)} S${f(.76 * W)} ${f(.45 * H)} ${f(W)} ${f(.5 * H)} L${f(W)} ${f(.6 * H)} L0 ${f(.6 * H)}Z" fill="url(#hill1)"/></g>`;
        s += `<g filter="url(#pC)"><path d="M${f(.6 * W)} ${f(.6 * H)} C${f(.7 * W)} ${f(.45 * H)} ${f(.86 * W)} ${f(.42 * H)} ${f(W)} ${f(.49 * H)} L${f(W)} ${f(.6 * H)}Z" fill="url(#hill2)"/></g>`;
        // windmill (the blades are animated on the page)
        const mx = GROUND.mill.x * W, mb = .58 * H, mt = GROUND.mill.y * H;
        s += `<path filter="url(#pM)" d="M${f(mx - 22 * k)} ${f(mb)} L${f(mx - 13 * k)} ${f(mt + 8 * k)} L${f(mx + 13 * k)} ${f(mt + 8 * k)} L${f(mx + 22 * k)} ${f(mb)}Z" fill="url(#mill)"/>
              <path filter="url(#pS)" d="M${f(mx - 17 * k)} ${f(mt + 10 * k)} L${f(mx)} ${f(mt - 10 * k)} L${f(mx + 17 * k)} ${f(mt + 10 * k)}Z" fill="url(#r-red)"/>
              <rect x="${f(mx - 5 * k)}" y="${f(mb - 16 * k)}" width="${f(10 * k)}" height="${f(16 * k)}" rx="${f(5 * k)}" fill="#8a5a34"/>`;
        // far village + trees
        [[.06, 16, '#ff6a5a'], [.11, 20, '#ff9a3c'], [.165, 15, '#e8505a'], [.42, 17, '#ff7a50'], [.48, 21, '#ff5f6f'], [.54, 15, '#ffa040'], [.62, 18, '#e85a7a'], [.8, 17, '#ff6a5a']]
            .forEach(([x, sz, c]) => { s += house(x * W, .575 * H, sz * k * 1.3, c); });
        [.025, .09, .2, .39, .58, .68, .9, .98].forEach((x, i) => { s += tree(x * W, .58 * H, (26 + (i % 3) * 6) * k, i % 2 ? 'url(#r-leaf2)' : 'url(#r-leaf)'); });
        // lake
        s += `<rect y="${f(.575 * H)}" width="${W}" height="${f(.2 * H)}" fill="url(#lake)"/>`;
        s += `<rect y="${f(.574 * H)}" width="${W}" height="${f(4 * k)}" fill="#ffffff" opacity=".7" filter="url(#b1)"/>`;
        for (let i = 0; i < 46; i++) {
            const x = r() * W, y = (.6 + r() * .13) * H, l = (14 + r() * 50) * k;
            s += `<path d="M${f(x)} ${f(y)} h${f(l)}" stroke="#ffffff" stroke-width="${f(1 + r() * 1.6)}" stroke-linecap="round" opacity="${f(.35 + r() * .45)}"/>`;
        }
        // foreground bank
        const bank = x => H * (.705 - .028 * Math.sin(x / W * Math.PI * 2.2 + .6));
        let bp = `M0 ${f(bank(0))}`;
        for (let x = W / 40; x <= W + 1; x += W / 40) bp += ` L${f(x)} ${f(bank(x))}`;
        bp += ` L${W} ${H} L0 ${H}Z`;
        s += `<g filter="url(#pC)"><path d="${bp}" fill="url(#grass)"/></g>`;
        for (let x = W * .02; x < W; x += W / 15) {
            s += `<ellipse filter="url(#pS)" cx="${f(x + r() * 20 * k)}" cy="${f(bank(x) + 6 * k)}" rx="${f((14 + r() * 12) * k)}" ry="${f((8 + r() * 5) * k)}" fill="url(#r-white)"/>`;
        }
        // little fishing pier
        { const x = GROUND.fish.x * W, top = GROUND.fish.y * H + 6 * k, bot = bank(x) + 14 * k;
          let pl = '';
          for (let y = top; y < bot; y += 9 * k) pl += `<rect x="${f(x - 20 * k)}" y="${f(y)}" width="${f(40 * k)}" height="${f(8 * k)}" rx="${f(2 * k)}" fill="url(#wood)"/>`;
          s += `<g filter="url(#pS)">${pl}</g><rect x="${f(x - 22 * k)}" y="${f(top - 4 * k)}" width="${f(5 * k)}" height="${f(18 * k)}" fill="#7a4620"/><rect x="${f(x + 17 * k)}" y="${f(top - 4 * k)}" width="${f(5 * k)}" height="${f(18 * k)}" fill="#7a4620"/>`; }
        // flowers & grass tufts
        for (let i = 0; i < 40; i++) {
            const x = r() * W, y = bank(x) + (24 + r() * .25 * H) * 1;
            if (y > H - 8) continue;
            s += r() < .55 ? tuft(x, y, (14 + r() * 10) * k) : flowerDot(x, y, (3 + r() * 2.4) * k, ['#ff7fb0', '#ffffff', '#ffd84d', '#b48cff', '#ff6a6a'][i % 5]);
        }
        // beanstalk mound
        const by = bank(beanX) + .09 * H;
        const mr = Math.max(48 * k, beanX * 1.05);
        s += `<ellipse filter="url(#pM)" cx="${f(beanX)}" cy="${f(by)}" rx="${f(mr)}" ry="${f(mr * .32)}" fill="url(#r-brown)"/>` + tuft(beanX - mr * .85, by + 4 * k, 20 * k) + tuft(beanX + mr * .9, by + 4 * k, 18 * k) + flowerDot(beanX + mr * .6, by + mr * .25, 4 * k, '#ff8fc4') + flowerDot(beanX - mr * .5, by + mr * .28, 3.6 * k, '#ffffff');
        // notice board
        { const x = GROUND.board.x * W, y = GROUND.board.y * H, b = 80 * k;
          s += `<rect filter="url(#pS)" x="${f(x - b * .45)}" y="${f(y - b * .9)}" width="${f(b * .08)}" height="${f(b * .9)}" fill="url(#wood)"/><rect filter="url(#pS)" x="${f(x + b * .37)}" y="${f(y - b * .9)}" width="${f(b * .08)}" height="${f(b * .9)}" fill="url(#wood)"/>
                <rect filter="url(#pM)" x="${f(x - b * .55)}" y="${f(y - b * 1.05)}" width="${f(b * 1.1)}" height="${f(b * .62)}" rx="${f(b * .06)}" fill="url(#wood)"/>
                <path filter="url(#pS)" d="M${f(x - b * .62)} ${f(y - b * 1.02)} L${f(x)} ${f(y - b * 1.3)} L${f(x + b * .62)} ${f(y - b * 1.02)}Z" fill="url(#r-red)"/>
                <rect x="${f(x - b * .42)}" y="${f(y - b * .96)}" width="${f(b * .34)}" height="${f(b * .42)}" fill="#fffbe8" transform="rotate(-6 ${f(x - b * .25)} ${f(y - b * .75)})"/>
                <rect x="${f(x + b * .02)}" y="${f(y - b * .94)}" width="${f(b * .36)}" height="${f(b * .38)}" fill="#ffe8f2" transform="rotate(5 ${f(x + b * .2)} ${f(y - b * .75)})"/>
                <circle cx="${f(x - b * .25)}" cy="${f(y - b * .92)}" r="${f(b * .04)}" fill="#ff3b5c"/><circle cx="${f(x + b * .2)}" cy="${f(y - b * .9)}" r="${f(b * .04)}" fill="#3f86ff"/>`; }
        // market stall
        { const x = GROUND.stall.x * W, y = GROUND.stall.y * H, b = 100 * k;
          s += `<rect filter="url(#pS)" x="${f(x - b * .55)}" y="${f(y - b * 1)}" width="${f(b * .07)}" height="${f(b)}" fill="url(#wood)"/><rect filter="url(#pS)" x="${f(x + b * .48)}" y="${f(y - b * 1)}" width="${f(b * .07)}" height="${f(b)}" fill="url(#wood)"/>
                <rect filter="url(#pM)" x="${f(x - b * .6)}" y="${f(y - b * .42)}" width="${f(b * 1.2)}" height="${f(b * .42)}" rx="${f(b * .05)}" fill="url(#wood)"/>`;
          let aw = '';
          for (let i = 0; i < 6; i++) aw += `<path d="M${f(x - b * .66 + i * b * .22)} ${f(y - b * 1.12)} h${f(b * .22)} v${f(b * .2)} a${f(b * .11)} ${f(b * .11)} 0 0 1 ${f(-b * .22)} 0Z" fill="${i % 2 ? '#ffffff' : 'url(#awn)'}"/>`;
          s += `<g filter="url(#pM)">${aw}</g>`;
          s += at(x - b * .35, y - b * .48, ball('red', 7 * k)) + at(x - b * .2, y - b * .5, ball('orange', 7 * k)) + at(x - b * .05, y - b * .48, ball('yellow', 7 * k)) +
               at(x + b * .12, y - b * .5, ball('purple', 7 * k)) + at(x + b * .28, y - b * .48, ball('green', 7 * k)) + at(x + b * .42, y - b * .5, ball('pink', 7 * k)); }
        // barn
        { const x = GROUND.barn.x * W, y = GROUND.barn.y * H, b = 120 * k;
          s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(b * .6)}" ry="${f(b * .08)}" fill="#1a3a10" opacity=".35" filter="url(#b2)"/>
                <path filter="url(#pL)" d="M${f(x - b * .5)} ${f(y)} L${f(x - b * .5)} ${f(y - b * .55)} L${f(x - b * .32)} ${f(y - b * .82)} L${f(x)} ${f(y - b)} L${f(x + b * .32)} ${f(y - b * .82)} L${f(x + b * .5)} ${f(y - b * .55)} L${f(x + b * .5)} ${f(y)}Z" fill="url(#r-red)"/>
                <path filter="url(#pM)" d="M${f(x - b * .6)} ${f(y - b * .5)} L${f(x - b * .37)} ${f(y - b * .87)} L${f(x)} ${f(y - b * 1.1)} L${f(x + b * .37)} ${f(y - b * .87)} L${f(x + b * .6)} ${f(y - b * .5)} L${f(x + b * .5)} ${f(y - b * .5)} L${f(x + b * .31)} ${f(y - b * .8)} L${f(x)} ${f(y - b * .98)} L${f(x - b * .31)} ${f(y - b * .8)} L${f(x - b * .5)} ${f(y - b * .5)}Z" fill="#6e2a24"/>
                <rect x="${f(x - b * .2)}" y="${f(y - b * .44)}" width="${f(b * .4)}" height="${f(b * .44)}" fill="#8a3524" stroke="#fff" stroke-width="${f(3 * k)}"/>
                <path d="M${f(x - b * .2)} ${f(y - b * .44)} L${f(x + b * .2)} ${f(y)} M${f(x + b * .2)} ${f(y - b * .44)} L${f(x - b * .2)} ${f(y)}" stroke="#fff" stroke-width="${f(3 * k)}"/>
                <rect x="${f(x - b * .1)}" y="${f(y - b * .78)}" width="${f(b * .2)}" height="${f(b * .18)}" fill="#ffd84d" stroke="#fff" stroke-width="${f(2.5 * k)}"/>
                <rect filter="url(#pM)" x="${f(x + b * .52)}" y="${f(y - b * .22)}" width="${f(b * .3)}" height="${f(b * .22)}" rx="${f(b * .06)}" fill="url(#r-yellow)"/>` + glint(x - b * .3, y - b * .7, 4 * k); }
        // sparkles over the lake
        for (let i = 0; i < 10; i++) s += glint(r() * W, (.6 + r() * .12) * H, (2 + r() * 3) * k);
        return sprite(`0 0 ${W} ${H}`, W, H, s);
    });
}

/* =========================================================
   GROTTO — a glowing moss garden under the ground
   (plants grow straight in the moss; the mushroom house is a shop)
   ========================================================= */
const UNDER = {
    house: { x: .83, y: .64 },
    plots: { left: .13, right: .79, y: .83 },
};
function crystalCluster(x, y, sc, cols) {
    const prism = (dx, h, w, rot, col) => at(x + dx * sc, y, `<polygon filter="url(#pM)" points="0,${f(-h * sc)} ${f(w * sc)},${f(-h * .72 * sc)} ${f(w * sc)},0 ${f(-w * sc)},0 ${f(-w * sc)},${f(-h * .72 * sc)}" fill="url(#l-${col})" opacity=".95"/>
        <path d="M0 ${f(-h * sc)} L0 0" stroke="#fff" stroke-width="${f(1.2 * sc)}" opacity=".8"/>`, rot);
    return `<ellipse cx="${f(x)}" cy="${f(y - 30 * sc)}" rx="${f(70 * sc)}" ry="${f(60 * sc)}" fill="url(#glowc)"/>` +
        prism(-20, 46, 9, -24, cols[0]) + prism(22, 52, 9, 22, cols[1]) + prism(0, 72, 12, 0, cols[2]) + prism(-34, 26, 6, -40, cols[1]) + prism(34, 30, 6, 38, cols[0]) +
        glint(x + 10 * sc, y - 70 * sc, 5 * sc) + glint(x - 26 * sc, y - 42 * sc, 3 * sc);
}
function shroom(x, y, sz, cap = 'url(#tcap)', glow = 'url(#glowc)') {
    return (glow ? `<ellipse cx="${f(x)}" cy="${f(y - sz * .6)}" rx="${f(sz * 1.4)}" ry="${f(sz)}" fill="${glow}" opacity=".8"/>` : '') +
        at(x, y, `<path filter="url(#pS)" d="M${f(-sz * .18)} 0 Q${f(-sz * .22)} ${f(-sz * .5)} ${f(-sz * .12)} ${f(-sz * .7)} L${f(sz * .12)} ${f(-sz * .7)} Q${f(sz * .22)} ${f(-sz * .5)} ${f(sz * .18)} 0Z" fill="#fff4e0"/>
        <path filter="url(#pM)" d="M${f(-sz * .62)} ${f(-sz * .62)} Q${f(-sz * .6)} ${f(-sz * 1.25)} 0 ${f(-sz * 1.25)} Q${f(sz * .6)} ${f(-sz * 1.25)} ${f(sz * .62)} ${f(-sz * .62)} Q0 ${f(-sz * .5)} ${f(-sz * .62)} ${f(-sz * .62)}Z" fill="${cap}"/>
        <circle cx="${f(-sz * .25)}" cy="${f(-sz * .95)}" r="${f(sz * .1)}" fill="#fff" opacity=".9"/><circle cx="${f(sz * .2)}" cy="${f(-sz * 1.05)}" r="${f(sz * .08)}" fill="#fff" opacity=".9"/><circle cx="${f(sz * .38)}" cy="${f(-sz * .8)}" r="${f(sz * .06)}" fill="#fff" opacity=".9"/>`);
}
function under(W, H, beanX) {
    W = Math.round(W); H = Math.round(H);
    return cached(`under2|${W}|${H}|${Math.round(beanX)}`, () => {
        const k = Math.min(W / 1000, H / 700), r = rnd(11);
        let s = `<defs>
            ${lg('ubg', ['#2a1a4a', '#14301f', '#0f2a1a', '#081a10'])}
            ${lg('rock', ['#5c6a5a', '#2f3d34', '#141d18'])}
            ${lg('root', ['#6b4a34', '#3a2418', '#1c100a'], 'x1="0" y1="0" x2="1" y2="0"')}
            ${lg('usoil', ['#8a5a34', '#5a3518', '#2e1a08'])}
            ${rg('mossfloor', [['0', '#c8ff6a'], ['.35', '#6fe048'], ['.75', '#2a9a32'], ['1', '#0e4a1a']], 'cx=".5" cy=".25" r=".8"')}
            ${rg('tcap', ['#e8fff8', '#4ff0d6', '#0a8a86'])}
            ${rg('pcap', ['#f6e0ff', '#a04cff', '#4a0f9a'])}
            ${rg('ocap', ['#fff0c8', '#ff9a2a', '#b44a00'])}
            ${rg('glowp', [['0', '#e8c8ff', .8], ['.5', '#b98cff', .3], ['1', '#ffffff', 0]], 'cx=".5" cy=".5" r=".5"')}
            ${rg('glowg', [['0', '#f0ffb0', .8], ['.5', '#b8ff6a', .3], ['1', '#ffffff', 0]], 'cx=".5" cy=".5" r=".5"')}
            ${rg('wglow', [['0', '#fff7b0'], ['.6', '#ffb020'], ['1', '#c06a00']])}
            ${lg('door', ['#c98a50', '#8a5228'], 'x1="0" y1="0" x2="1" y2="0"')}
            ${lg('stemh', ['#e8d2b0', '#fff6e6', '#e6c898'], 'x1="0" y1="0" x2="1" y2="0"')}
            ${lg('shaft', [['0', '#e8ffb0', .45], ['1', '#e8ffb0', 0]])}
        </defs>`;
        s += `<rect width="${W}" height="${H}" fill="url(#ubg)"/>`;
        // light shafts from cracks above
        [[.38, .14], [.55, .1], [.68, .16]].forEach(([x, w]) => {
            s += `<path d="M${f(x * W)} ${f(.1 * H)} L${f((x + w * .3) * W)} ${f(.1 * H)} L${f((x + w) * W)} ${f(.75 * H)} L${f((x - w * .4) * W)} ${f(.75 * H)}Z" fill="url(#shaft)" filter="url(#b4)"/>`;
        });
        // cave walls + glowing back arches made of roots
        let rocks = '';
        for (let i = 0; i < 8; i++) rocks += `<circle cx="${f((-.03 + r() * .12) * W)}" cy="${f((.15 + i * .08) * H)}" r="${f((.07 + r() * .05) * W)}"/>`;
        for (let i = 0; i < 8; i++) rocks += `<circle cx="${f((.91 + r() * .12) * W)}" cy="${f((.15 + i * .08) * H)}" r="${f((.07 + r() * .05) * W)}"/>`;
        s += `<g filter="url(#pC)" fill="url(#rock)">${rocks}</g>`;
        [[.22, .5], [.5, .44], [.76, .5]].forEach(([x, top], i) => {
            const cx = x * W, w = .17 * W, t = top * H, bot = .64 * H;
            s += `<path d="M${f(cx - w / 2)} ${f(bot)} L${f(cx - w / 2)} ${f(t + w * .4)} A${f(w / 2)} ${f(w * .5)} 0 0 1 ${f(cx + w / 2)} ${f(t + w * .4)} L${f(cx + w / 2)} ${f(bot)}Z" fill="#c8ff8a" opacity=".16" filter="url(#b4)"/>`;
            s += `<g filter="url(#pB)"><path d="M${f(cx - w * .62)} ${f(bot + .04 * H)} C${f(cx - w * .7)} ${f(t)} ${f(cx - w * .2)} ${f(t - .06 * H)} ${f(cx)} ${f(t - .02 * H)} C${f(cx + w * .2)} ${f(t - .06 * H)} ${f(cx + w * .7)} ${f(t)} ${f(cx + w * .62)} ${f(bot + .04 * H)}" stroke="url(#root)" stroke-width="${f(26 * k)}" fill="none" stroke-linecap="round"/></g>`;
            s += curl(cx - w * .5, t + .1 * H, 14 * k, true, '#5a7a3a') + curl(cx + w * .48, t + .14 * H, 12 * k, false, '#5a7a3a');
        });
        // soil ceiling with the beanstalk's roots
        let sp = `M0 0 H${W} V${f(.1 * H)}`;
        for (let x = W; x >= 0; x -= W / 20) sp += ` L${f(x)} ${f(.1 * H + Math.sin(x / W * 17) * 8 * k + (x / W * 31 % 1) * 6 * k)}`;
        s += `<g filter="url(#pC)"><path d="${sp}Z" fill="url(#usoil)"/></g>`;
        for (let i = 0; i < 26; i++) s += `<ellipse cx="${f(r() * W)}" cy="${f(r() * .09 * H)}" rx="${f((3 + r() * 6) * k)}" ry="${f((2 + r() * 4) * k)}" fill="${r() < .5 ? '#c9a27a' : '#4a2a10'}" opacity=".8"/>`;
        [[0, 0], [-30, 1], [26, 2], [-12, 3]].forEach(([dx, i]) => {
            const x0 = beanX + dx * k, len = (.18 + i * .05) * H;
            s += `<path filter="url(#pS)" d="M${f(x0)} 0 C${f(x0 + (i % 2 ? 30 : -30) * k)} ${f(len * .4)} ${f(x0 + (i % 2 ? -20 : 24) * k)} ${f(len * .7)} ${f(x0 + (i % 2 ? 14 : -10) * k)} ${f(len)}" stroke="#6b8a2a" stroke-width="${f((9 - i * 1.6) * k)}" fill="none" stroke-linecap="round"/>`;
        });
        // hanging glow vines from the ceiling
        for (let i = 0; i < 9; i++) {
            const x = (.12 + i * .1 + r() * .04) * W, len = (.08 + r() * .14) * H;
            s += `<path d="M${f(x)} ${f(.09 * H)} q${f(6 * k)} ${f(len * .5)} 0 ${f(len)}" stroke="#4f9a3a" stroke-width="${f(2 * k)}" fill="none"/>` +
                 `<circle cx="${f(x)}" cy="${f(.09 * H + len)}" r="${f(4 * k)}" fill="#eaffb0"/><circle cx="${f(x)}" cy="${f(.09 * H + len)}" r="${f(12 * k)}" fill="url(#glowg)"/>`;
        }
        // crystals on the walls
        s += crystalCluster(.06 * W, .5 * H, 1.1 * k, ['lilac', 'magenta', 'cyan']) + crystalCluster(.95 * W, .46 * H, 1.2 * k, ['cyan', 'lilac', 'blue']);
        // the glowing moss floor
        let fp = `M0 ${f(.62 * H)}`;
        for (let x = 0; x < W; x += W / 12) fp += ` Q${f(x + W / 24)} ${f(.57 * H + (r() - .5) * 30 * k)} ${f(x + W / 12)} ${f(.61 * H + (r() - .5) * 16 * k)}`;
        s += `<g filter="url(#pC)"><path d="${fp} L${W} ${H} L0 ${H}Z" fill="url(#mossfloor)"/></g>`;
        s += `<ellipse cx="${f(W / 2)}" cy="${f(.72 * H)}" rx="${f(.45 * W)}" ry="${f(.12 * H)}" fill="url(#glowg)" opacity=".6"/>`;
        for (let i = 0; i < 90; i++) {
            const x = r() * W, y = (.62 + r() * .36) * H;
            s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f((.8 + r() * 1.8) * k)}" fill="${r() < .7 ? '#f2ffb8' : '#b8fff0'}" opacity="${f(.5 + r() * .5)}"/>`;
        }
        for (let i = 0; i < 26; i++) { const x = r() * W, y = (.66 + r() * .3) * H; s += leaf(x, y, -120, 12 * k, 2.4 * k) + leaf(x, y, -90, 15 * k, 2.4 * k, 'url(#l-leaf2)') + leaf(x, y, -60, 12 * k, 2.4 * k); }
        // moss balls (left)
        [[.05, .7, 34], [.1, .78, 28], [.03, .84, 30], [.15, .7, 22], [.09, .64, 22]].forEach(([x, y, rr]) => {
            s += `<circle cx="${f(x * W)}" cy="${f(y * H)}" r="${f(rr * k * 1.8)}" fill="url(#glowg)" opacity=".6"/><circle filter="url(#pL)" cx="${f(x * W)}" cy="${f(y * H)}" r="${f(rr * k)}" fill="url(#r-moss)"/>`;
            for (let j = 0; j < 4; j++) s += `<circle cx="${f(x * W + (r() - .5) * rr * k * 1.2)}" cy="${f(y * H + (r() - .5) * rr * k * 1.2)}" r="${f(1.6 * k)}" fill="#f6ffc0"/>`;
        });
        // purple + orange glowing mushrooms (right)
        [[.92, .64, 40, 'pcap'], [.95, .72, 32, 'pcap'], [.74, .72, 30, 'pcap'], [.9, .8, 26, 'ocap'], [.78, .84, 22, 'ocap'], [.97, .58, 24, 'pcap'], [.7, .66, 22, 'pcap']]
            .sort((a, b) => a[1] - b[1]).forEach(([x, y, sz, cap]) => { s += shroom(x * W, y * H, sz * k, `url(#${cap})`, cap === 'pcap' ? 'url(#glowp)' : 'url(#glow)'); });
        [[.2, .66, 18], [.6, .66, 16], [.66, .88, 20], [.24, .9, 18]].forEach(([x, y, sz]) => { s += shroom(x * W, y * H, sz * k); });
        // tiny mushroom house (fairy shop)
        { const x = UNDER.house.x * W, y = UNDER.house.y * H, m = 110 * k;
          s += `<ellipse cx="${f(x)}" cy="${f(y - m * .5)}" rx="${f(m * 1.1)}" ry="${f(m * .9)}" fill="url(#glow)" opacity=".7"/>
                <path filter="url(#pL)" d="M${f(x - m * .36)} ${f(y)} Q${f(x - m * .42)} ${f(y - m * .4)} ${f(x - m * .3)} ${f(y - m * .62)} L${f(x + m * .3)} ${f(y - m * .62)} Q${f(x + m * .42)} ${f(y - m * .4)} ${f(x + m * .36)} ${f(y)}Z" fill="url(#stemh)"/>
                <path filter="url(#pM)" d="M${f(x - m * .13)} ${f(y)} L${f(x - m * .13)} ${f(y - m * .22)} A${f(m * .13)} ${f(m * .13)} 0 0 1 ${f(x + m * .13)} ${f(y - m * .22)} L${f(x + m * .13)} ${f(y)}Z" fill="url(#door)"/>
                <circle filter="url(#pS)" cx="${f(x - m * .22)}" cy="${f(y - m * .4)}" r="${f(m * .07)}" fill="url(#wglow)"/><circle filter="url(#pS)" cx="${f(x + m * .22)}" cy="${f(y - m * .42)}" r="${f(m * .07)}" fill="url(#wglow)"/>
                <path filter="url(#pL)" d="M${f(x - m * .72)} ${f(y - m * .56)} Q${f(x - m * .74)} ${f(y - m * 1.22)} ${f(x)} ${f(y - m * 1.24)} Q${f(x + m * .74)} ${f(y - m * 1.22)} ${f(x + m * .72)} ${f(y - m * .56)} Q${f(x)} ${f(y - m * .42)} ${f(x - m * .72)} ${f(y - m * .56)}Z" fill="url(#r-red)"/>`;
          [[-.4, -.82, .1], [.05, -1.05, .12], [.42, -.8, .09], [-.15, -.68, .07]].forEach(([dx, dy, rr]) => {
              s += `<ellipse filter="url(#pS)" cx="${f(x + dx * m)}" cy="${f(y + dy * m)}" rx="${f(rr * m)}" ry="${f(rr * m * .7)}" fill="#fffdf6"/>`;
          }); }
        for (let i = 0; i < 26; i++) s += glint(r() * W, (.15 + r() * .7) * H, (1.5 + r() * 2.5) * k);
        return sprite(`0 0 ${W} ${H}`, W, H, s);
    });
}

/* =========================================================
   CASTLE HALL — above every cloud floor
   ========================================================= */
const CASTLE = {
    throne: { x: .5, y: .62 },
    wheel:  { x: .2, y: .74 },
    floorY: .7,
};
function castle(W, H) {
    W = Math.round(W); H = Math.round(H);
    return cached(`castle|${W}|${H}`, () => {
        const k = Math.min(W / 1000, H / 700), fy = CASTLE.floorY * H;
        let s = `<defs>
            ${lg('wall', ['#fff6ff', '#efdcff', '#dcc2f7'])}
            ${lg('cfloor', ['#e6d6ff', '#fbf6ff', '#efe2ff'])}
            ${lg('marble', ['#c9b8ee', '#ffffff', '#efe6ff', '#b7a2e2'], 'x1="0" y1="0" x2="1" y2="0"')}
            ${lg('glass', ['#5fb4ff', '#bfe6ff', '#fff4fb'])}
            ${lg('carpet', ['#ff5f8a', '#d0145a', '#8a0a3a'])}
            ${lg('curtain', ['#b01872', '#ff74c0', '#e83c9e', '#ff9ad0', '#a0156a'], 'x1="0" y1="0" x2="1" y2="0"')}
            ${lg('ray', [['0', '#ffffff', .55], ['1', '#ffffff', 0]])}
        </defs>`;
        s += `<rect width="${W}" height="${f(fy)}" fill="url(#wall)"/>`;
        // wallpaper pattern
        for (let y = 30 * k; y < fy; y += 46 * k) for (let x = ((y / (46 * k)) % 2 ? 23 : 0) * k; x < W; x += 46 * k) {
            s += `<path d="M${f(x)} ${f(y - 6 * k)} L${f(x + 5 * k)} ${f(y)} L${f(x)} ${f(y + 6 * k)} L${f(x - 5 * k)} ${f(y)}Z" fill="#d9a8ff" opacity=".35"/>`;
        }
        // arched windows with light rays
        const win = (cx, top, bot, w) => {
            const arch = `M${f(cx - w / 2)} ${f(bot)} L${f(cx - w / 2)} ${f(top + w / 2)} A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(cx + w / 2)} ${f(top + w / 2)} L${f(cx + w / 2)} ${f(bot)}Z`;
            return `<path d="M${f(cx - w * .45)} ${f(bot)} L${f(cx + w * .45)} ${f(bot)} L${f(cx + w * 1.1)} ${f(H)} L${f(cx - w * 1.1)} ${f(H)}Z" fill="url(#ray)" opacity=".5" filter="url(#b4)"/>
                <path d="${arch}" fill="url(#glass)"/>` + puffCloud(cx - w * .15, top + (bot - top) * .45, w * .5) + puffCloud(cx + w * .2, top + (bot - top) * .7, w * .38) +
                `<path d="M${f(cx)} ${f(top)} V${f(bot)} M${f(cx - w / 2)} ${f(top + (bot - top) * .55)} H${f(cx + w / 2)}" stroke="url(#l-metal)" stroke-width="${f(4 * k)}"/>
                <path filter="url(#pM)" d="${arch}" fill="none" stroke="url(#l-metal)" stroke-width="${f(10 * k)}"/>`;
        };
        s += win(.5 * W, .08 * H, .54 * H, .2 * W) + win(.22 * W, .16 * H, .52 * H, .12 * W) + win(.78 * W, .16 * H, .52 * H, .12 * W);
        // curtains
        const curtain = (x, top, bot, w, dir) => `<path filter="url(#pM)" d="M${f(x)} ${f(top)} L${f(x + dir * w)} ${f(top)} Q${f(x + dir * w * .4)} ${f(top + (bot - top) * .45)} ${f(x + dir * w * .15)} ${f(top + (bot - top) * .6)} Q${f(x + dir * w * .7)} ${f(top + (bot - top) * .8)} ${f(x + dir * w * .9)} ${f(bot)} L${f(x)} ${f(bot)}Z" fill="url(#curtain)"/>
            <circle filter="url(#pS)" cx="${f(x + dir * w * .18)}" cy="${f(top + (bot - top) * .6)}" r="${f(7 * k)}" fill="url(#r-gold)"/>`;
        [[.4, .6, .07], [.16, .28, .05], [.72, .84, .05]].forEach(([a, b, w]) => {
            s += curtain(a * W, .05 * H, fy - 10 * k, w * W, -1) + curtain(b * W, .05 * H, fy - 10 * k, w * W, 1);
        });
        // pillars
        [.06, .34, .66, .94].forEach(px => {
            const x = px * W, w = .046 * W;
            s += `<rect filter="url(#pL)" x="${f(x - w / 2)}" y="${f(.06 * H)}" width="${f(w)}" height="${f(fy - .06 * H)}" fill="url(#marble)"/>
                  <rect filter="url(#pM)" x="${f(x - w * .75)}" y="${f(.05 * H)}" width="${f(w * 1.5)}" height="${f(16 * k)}" rx="${f(4 * k)}" fill="url(#l-metal)"/>
                  <rect filter="url(#pM)" x="${f(x - w * .75)}" y="${f(fy - 18 * k)}" width="${f(w * 1.5)}" height="${f(18 * k)}" rx="${f(4 * k)}" fill="url(#l-metal)"/>
                  <path filter="url(#pS)" d="M${f(x - w * .4)} ${f(.14 * H)} h${f(w * .8)} v${f(.14 * H)} l${f(-w * .4)} ${f(-w * .35)} l${f(-w * .4)} ${f(w * .35)}Z" fill="url(#r-purple)"/>` +
                 at(x, .19 * H, star5(7 * k, 3.2 * k, 'url(#r-gold)')) + glint(x - w * .2, .3 * H, 4 * k);
        });
        // floor with perspective tiles
        s += `<rect y="${f(fy)}" width="${W}" height="${f(H - fy)}" fill="url(#cfloor)"/>`;
        const vx = .5 * W, vy = .25 * H;
        for (let i = -12; i <= 12; i++) {
            const bx = vx + i * .11 * W, tx = vx + (bx - vx) * ((fy - vy) / (H - vy));
            s += `<path d="M${f(tx)} ${f(fy)} L${f(bx)} ${f(H)}" stroke="#c7b0f0" stroke-width="1.4" opacity=".7"/>`;
        }
        for (let j = 1; j < 9; j++) { const y = fy + (H - fy) * Math.pow(j / 9, 1.6); s += `<path d="M0 ${f(y)} H${W}" stroke="#c7b0f0" stroke-width="1.2" opacity=".6"/>`; }
        s += `<ellipse cx="${f(.5 * W)}" cy="${f(fy + (H - fy) * .35)}" rx="${f(.35 * W)}" ry="${f((H - fy) * .2)}" fill="#fff" opacity=".45" filter="url(#b4)"/>`;
        // red carpet
        s += `<path filter="url(#pM)" d="M${f(.455 * W)} ${f(fy)} L${f(.545 * W)} ${f(fy)} L${f(.66 * W)} ${f(H)} L${f(.34 * W)} ${f(H)}Z" fill="url(#carpet)"/>
              <path d="M${f(.462 * W)} ${f(fy)} L${f(.355 * W)} ${f(H)} M${f(.538 * W)} ${f(fy)} L${f(.645 * W)} ${f(H)}" stroke="url(#l-metal)" stroke-width="${f(4 * k)}"/>`;
        // throne
        { const x = CASTLE.throne.x * W, y = fy + 6 * k, t = .3 * H;
          s += `<rect filter="url(#pM)" x="${f(x - t * .5)}" y="${f(y - 10 * k)}" width="${f(t)}" height="${f(16 * k)}" rx="${f(6 * k)}" fill="url(#marble)"/>
                <path filter="url(#pL)" d="M${f(x - t * .28)} ${f(y - t * .25)} L${f(x - t * .28)} ${f(y - t * .85)} Q${f(x - t * .28)} ${f(y - t * 1.08)} ${f(x)} ${f(y - t * 1.12)} Q${f(x + t * .28)} ${f(y - t * 1.08)} ${f(x + t * .28)} ${f(y - t * .85)} L${f(x + t * .28)} ${f(y - t * .25)}Z" fill="url(#l-metal)"/>
                <path filter="url(#pM)" d="M${f(x - t * .2)} ${f(y - t * .28)} L${f(x - t * .2)} ${f(y - t * .82)} Q${f(x - t * .2)} ${f(y - t * .98)} ${f(x)} ${f(y - t * 1.0)} Q${f(x + t * .2)} ${f(y - t * .98)} ${f(x + t * .2)} ${f(y - t * .82)} L${f(x + t * .2)} ${f(y - t * .28)}Z" fill="url(#r-red)"/>
                <rect filter="url(#pM)" x="${f(x - t * .34)}" y="${f(y - t * .34)}" width="${f(t * .68)}" height="${f(t * .14)}" rx="${f(t * .05)}" fill="url(#r-red)"/>
                <rect filter="url(#pM)" x="${f(x - t * .38)}" y="${f(y - t * .22)}" width="${f(t * .76)}" height="${f(t * .1)}" rx="${f(t * .03)}" fill="url(#l-metal)"/>
                <rect filter="url(#pS)" x="${f(x - t * .34)}" y="${f(y - t * .12)}" width="${f(t * .07)}" height="${f(t * .12)}" fill="url(#l-metal)"/><rect filter="url(#pS)" x="${f(x + t * .27)}" y="${f(y - t * .12)}" width="${f(t * .07)}" height="${f(t * .12)}" fill="url(#l-metal)"/>
                <polygon filter="url(#pM)" points="${f(x - t * .12)},${f(y - t * 1.1)} ${f(x - t * .12)},${f(y - t * 1.26)} ${f(x - t * .06)},${f(y - t * 1.17)} ${f(x)},${f(y - t * 1.3)} ${f(x + t * .06)},${f(y - t * 1.17)} ${f(x + t * .12)},${f(y - t * 1.26)} ${f(x + t * .12)},${f(y - t * 1.1)}" fill="url(#l-metal)"/>` +
               at(x, y - t * .62, ball('pink', t * .05)) + at(x, y - t * 1.18, ball('red', t * .025)) + glint(x + t * .22, y - t * .95, 6 * k) + glint(x - t * .24, y - t * .5, 4 * k); }
        // chandelier
        { const x = .5 * W, cy = .15 * H, rr = .09 * W;
          s += `<path d="M${f(x)} 0 V${f(cy)}" stroke="url(#l-metal)" stroke-width="${f(4 * k)}"/>
                <ellipse filter="url(#pM)" cx="${f(x)}" cy="${f(cy)}" rx="${f(rr)}" ry="${f(rr * .22)}" fill="none" stroke="url(#l-metal)" stroke-width="${f(7 * k)}"/>
                <ellipse filter="url(#pM)" cx="${f(x)}" cy="${f(cy + 18 * k)}" rx="${f(rr * .55)}" ry="${f(rr * .14)}" fill="none" stroke="url(#l-metal)" stroke-width="${f(5 * k)}"/>`;
          for (let i = 0; i < 7; i++) {
              const a = Math.PI * (i / 6), cx = x + Math.cos(a) * rr * -1, ccy = cy + Math.sin(a) * rr * .22 * -1;
              s += `<circle cx="${f(cx)}" cy="${f(ccy - 16 * k)}" r="${f(16 * k)}" fill="url(#glow)"/><rect x="${f(cx - 3 * k)}" y="${f(ccy - 14 * k)}" width="${f(6 * k)}" height="${f(14 * k)}" rx="${f(2 * k)}" fill="#fffaf0"/>
                    <ellipse cx="${f(cx)}" cy="${f(ccy - 18 * k)}" rx="${f(3 * k)}" ry="${f(5 * k)}" fill="url(#r-orange)"/>
                    <ellipse filter="url(#pS)" cx="${f(cx)}" cy="${f(ccy + 12 * k)}" rx="${f(3 * k)}" ry="${f(6 * k)}" fill="url(#l-cyan)"/>`;
          }
        }
        for (let i = 0; i < 16; i++) s += glint(((i * .618) % 1) * W, (.06 + ((i * .37) % 1) * .6) * H, (2 + (i % 3) * 1.5) * k);
        return sprite(`0 0 ${W} ${H}`, W, H, s);
    });
}

return { ground, under, castle, GROUND, UNDER, CASTLE };
})();
