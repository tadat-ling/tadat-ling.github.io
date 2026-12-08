/* =========================================================
   ☁️ Sky Garden — soft 3D sprite art
   Every pot, plant, cloud and the beanstalk is drawn in SVG,
   lit with SVG lighting filters (puffy 3D shading + gloss),
   then turned into a cached image so the page stays smooth.
   ========================================================= */
window.FarmArt = (() => {
'use strict';

const f = n => Math.round(n * 10) / 10;

/* ---------------- palettes: [light, base, dark] ---------------- */
const PAL = {
    red:     ['#ffd0c8', '#ff2d4a', '#9a0a2e'],
    orange:  ['#ffe9b8', '#ff9418', '#b44a00'],
    yellow:  ['#fffbd8', '#ffd81f', '#c98400'],
    gold:    ['#fffbe0', '#ffcc2a', '#a86400'],
    green:   ['#eaffc8', '#5fd03a', '#1f6a18'],
    lime:    ['#f7ffd8', '#b8ea56', '#5c9a1c'],
    purple:  ['#f3dcff', '#a24cf0', '#4a0f96'],
    blue:    ['#dff0ff', '#3f86ff', '#16309a'],
    pink:    ['#ffe6f3', '#ff5fac', '#b0105e'],
    lpink:   ['#fff6fb', '#ffb3d6', '#d9579a'],
    magenta: ['#ffdcf8', '#e831cf', '#780a78'],
    white:   ['#ffffff', '#f6f1ff', '#bfb0e6'],
    cyan:    ['#f0ffff', '#4fe6ff', '#0b78ad'],
    brown:   ['#f6d6ae', '#b06d34', '#5a2f0c'],
    peach:   ['#fff2df', '#ffaa78', '#d4572e'],
    lilac:   ['#f8f0ff', '#b99aff', '#6340c4'],
    melon:   ['#dcf8b0', '#3fa82e', '#164d12'],
};
const POTPAL = {
    clay:    ['#ffcfaa', '#e67e4a', '#8f3a16'],
    sky:     ['#e8f5ff', '#76b6ff', '#2a5cc0'],
    sakura:  ['#fff4f8', '#ffa2c2', '#c94a7e'],
    mint:    ['#effffa', '#7fe0c0', '#1f8a68'],
    sunny:   ['#fffadb', '#ffd244', '#c98500'],
    ocean:   ['#d7ecff', '#3a7ce6', '#11307f'],
    lilac:   ['#f7f0ff', '#b398ff', '#5a3bb8'],
    panda:   ['#ffffff', '#f2f1f8', '#a8a3c4'],
    frog:    ['#ecffd8', '#84d65a', '#2f781c'],
    royal:   ['#fff8c8', '#ffc834', '#9c6200'],
    jade:    ['#e8fff5', '#38c48a', '#0b5a3e'],
    rainbow: ['#ffffff', '#ffffff', '#d6cdf2'],
    starry:  ['#8794ff', '#2a2c86', '#0d0b34'],
    crystal: ['#f6ffff', '#8deeff', '#1f8ec0'],
};
const E = c => (PAL[c] || PAL.green)[2];
const ST = (c, w = .8) => `stroke="${E(c)}" stroke-width="${w}" stroke-opacity=".6"`;
const LEAF_E = '#1a5c18';

/* ---------------- shared definitions (gradients, filters) ---------------- */
const DEF = {};
const stops = s => s.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
const lin = (id, s, a = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${a}>${stops(s)}</linearGradient>`;
const rad = (id, s, a = 'cx=".36" cy=".3" r=".78"') => `<radialGradient id="${id}" ${a}>${stops(s)}</radialGradient>`;
const reg = (id, str) => { DEF[id] = str; };

for (const [k, [a, b, c]] of Object.entries(PAL)) {
    reg(`r-${k}`, rad(`r-${k}`, [[0, a], [.5, b], [1, c]]));
    reg(`l-${k}`, lin(`l-${k}`, [[0, a], [.5, b], [1, c]]));
}
reg('l-leaf',  lin('l-leaf',  [[0, '#e2ffb0'], [.45, '#64d444'], [1, '#1d7a22']]));
reg('l-leaf2', lin('l-leaf2', [[0, '#d2ffd8'], [.45, '#3fc276'], [1, '#106a3a']]));
reg('l-mleaf', lin('l-mleaf', [[0, '#fbf5ff'], [.45, '#b594ff'], [1, '#5330b8']]));
reg('r-leaf',  rad('r-leaf',  [[0, '#e2ffb0'], [.5, '#5ccc42'], [1, '#1b641c']]));
reg('r-leaf2', rad('r-leaf2', [[0, '#d2ffd8'], [.5, '#3cbb70'], [1, '#0f5c34']]));
reg('l-bark',  lin('l-bark',  [[0, '#5e3214'], [.35, '#cf9560'], [.7, '#8a5126'], [1, '#4f2a10']], 'x1="0" y1="0" x2="1" y2="0"'));
reg('l-stem',  lin('l-stem',  [[0, '#2c8a24'], [.4, '#9be86c'], [1, '#237a1e']], 'x1="0" y1="0" x2="1" y2="0"'));
reg('soil',    rad('soil',    [[0, '#a87650'], [.6, '#6b4428'], [1, '#3c2412']], 'cx=".5" cy=".3" r=".75"'));
reg('l-metal', lin('l-metal', [[0, '#fffbe6'], [.22, '#ffe066'], [.48, '#c88a00'], [.62, '#ffe680'], [.85, '#d69a10'], [1, '#8a5600']]));
reg('glow',    rad('glow',    [[0, '#fffbe0', .85], [.45, '#fff3b0', .3], [1, '#ffffff', 0]], 'cx=".5" cy=".5" r=".5"'));
reg('r-moss',  rad('r-moss',  [[0, '#eaff9a'], [.45, '#5fd640'], [1, '#14581c']]));
reg('glowm',   rad('glowm',   [[0, '#e6ff9a', .7], [.5, '#a8ff6a', .25], [1, '#ffffff', 0]], 'cx=".5" cy=".5" r=".5"'));
reg('glowc',   rad('glowc',   [[0, '#e8fdff', .85], [.45, '#bff6ff', .3], [1, '#ffffff', 0]], 'cx=".5" cy=".5" r=".5"'));
reg('shine',   lin('shine',   [[0, '#ffffff', .95], [1, '#ffffff', 0]]));
for (const [k, [a, b, c]] of Object.entries(POTPAL)) {
    reg(`pb-${k}`, lin(`pb-${k}`, [[0, c], [.16, b], [.36, a], [.6, b], [.9, c], [1, c]], 'x1="0" y1="0" x2="1" y2="0"'));
    reg(`pr-${k}`, lin(`pr-${k}`, [[0, a], [.55, b], [1, c]]));
}

/* puffy 3D lighting: blur the shape's alpha into a height map, light it,
   tint the shape by the light and add a glossy specular highlight */
function puff(id, blur, scale, km = .62, sm = .85, se = 24, elev = 52) {
    return `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
      <feDiffuseLighting in="b" surfaceScale="${scale}" diffuseConstant="1" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="${elev}"/></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="${km}" k2="${f(1 - km * .76)}" k3="0" k4="0" result="lit"/>
      <feSpecularLighting in="b" surfaceScale="${scale}" specularConstant="1" specularExponent="${se}" lighting-color="#fff" result="s"><feDistantLight azimuth="225" elevation="36"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="si"/>
      <feComposite in="lit" in2="si" operator="arithmetic" k1="0" k2="1" k3="${sm}" k4="0" result="o"/>
      <feComposite in="o" in2="SourceAlpha" operator="in"/>
    </filter>`;
}
reg('pS', puff('pS', 1, 2.2));
reg('pM', puff('pM', 1.8, 2.8));
reg('pL', puff('pL', 3, 3.6, .58, .75));
reg('pB', puff('pB', 4.5, 4.5, .6, .7));
reg('pC', puff('pC', 9, 7, .5, .45, 14, 56));
reg('pT', puff('pT', 7, 6, .6, .8, 20));
reg('b1', '<filter id="b1" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1"/></filter>');
reg('b2', '<filter id="b2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter>');
reg('b4', '<filter id="b4" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>');

const POT_BODY = 'M15 20 L85 20 C84 36 81 52 76 62 Q74 67 67 67 L33 67 Q26 67 24 62 C19 52 16 36 15 20Z';
reg('potclip', `<clipPath id="potclip"><path d="${POT_BODY}"/></clipPath>`);

/* a self-contained SVG image (only the definitions it uses) as a data URL */
function sprite(vb, w, h, body) {
    const ids = new Set();
    const re = /url\(#([\w-]+)\)/g;
    let m;
    while ((m = re.exec(body))) ids.add(m[1]);
    let d = '';
    ids.forEach(id => { if (DEF[id]) d += DEF[id]; });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${f(w)}" height="${f(h)}"><defs>${d}</defs>${body}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
/* all gradients for inline use on the page (status icons) */
function defs() {
    const keep = Object.keys(DEF).filter(k => k.startsWith('r-') || k.startsWith('l-'));
    return `<svg id="art-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${keep.map(k => DEF[k]).join('')}</defs></svg>`;
}

/* ---------------- building blocks ---------------- */
const at = (x, y, inner, rot = 0, sc = 1) =>
    `<g transform="translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''}${sc !== 1 ? ` scale(${f(sc)})` : ''}">${inner}</g>`;
const hl = (s, k = 1) => `<ellipse cx="${f(-s * .3)}" cy="${f(-s * .38)}" rx="${f(s * .34)}" ry="${f(s * .2)}" transform="rotate(-35 ${f(-s * .3)} ${f(-s * .38)})" fill="#fff" opacity="${.75 * k}" filter="url(#b1)"/>
    <circle cx="${f(-s * .38)}" cy="${f(-s * .46)}" r="${f(Math.max(.6, s * .09))}" fill="#fff" opacity="${.95 * k}"/>`;
const glint = (x, y, r) => `<path d="M${f(x)} ${f(y - r)} Q${f(x + r * .16)} ${f(y - r * .16)} ${f(x + r)} ${f(y)} Q${f(x + r * .16)} ${f(y + r * .16)} ${f(x)} ${f(y + r)} Q${f(x - r * .16)} ${f(y + r * .16)} ${f(x - r)} ${f(y)} Q${f(x - r * .16)} ${f(y - r * .16)} ${f(x)} ${f(y - r)}Z" fill="#fff"/>`;
const pf = s => s > 11 ? 'pM' : 'pS';

function leaf(x, y, deg, len, w, fill = 'url(#l-leaf)') {
    return at(x, y, `<path filter="url(#pM)" d="M0 0 Q${f(len * .45)} ${f(-w)} ${f(len)} 0 Q${f(len * .45)} ${f(w)} 0 0Z" fill="${fill}" stroke="${LEAF_E}" stroke-width=".7" stroke-opacity=".55"/>
        <path d="M${f(len * .08)} 0 Q${f(len * .5)} ${f(-w * .14)} ${f(len * .86)} 0" fill="none" stroke="#f4ffe0" stroke-width=".9" opacity=".75"/>`, deg);
}
function heartLeaf(x, y, deg, s, fill = 'url(#l-leaf)') {
    return at(x, y, `<path filter="url(#pM)" d="M0 0 C${f(-s * .95)} ${f(-s * .25)} ${f(-s * .9)} ${f(-s * 1.15)} 0 ${f(-s * .82)} C${f(s * .9)} ${f(-s * 1.15)} ${f(s * .95)} ${f(-s * .25)} 0 0Z" fill="${fill}" stroke="${LEAF_E}" stroke-width=".7" stroke-opacity=".55"/>
        <path d="M0 -1 L0 ${f(-s * .74)}" stroke="#f4ffe0" stroke-width=".9" opacity=".7"/>`, deg);
}
function stem(d, w = 3, col = '#55c040', hi = '#c8ff9a') {
    return `<g filter="url(#pS)"><path d="${d}" fill="none" stroke="#1d6a1a" stroke-width="${f(w + 1.4)}" stroke-linecap="round"/>
            <path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/></g>
            <path d="${d}" fill="none" stroke="${hi}" stroke-width="${f(w * .3)}" stroke-linecap="round" opacity=".8" transform="translate(${f(-w * .22)} 0)"/>`;
}
function curl(x, y, s, flip, col = '#3fa82e') {
    const k = flip ? -1 : 1;
    return `<path d="M${f(x)} ${f(y)} c${f(k * s * .6)} ${f(-s * .2)} ${f(k * s * .9)} ${f(-s * .9)} ${f(k * s * .3)} ${f(-s * 1.1)} c${f(-k * s * .45)} ${f(-s * .1)} ${f(-k * s * .5)} ${f(s * .4)} ${f(-k * s * .1)} ${f(s * .45)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`;
}
function calyx(s, y) {
    let p = '';
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        p += `<path d="M0 ${f(y)} L${f(Math.cos(a) * s)} ${f(y + Math.sin(a) * s * .7)}" stroke="#2e9a28" stroke-width="${f(s * .34)}" stroke-linecap="round"/>`;
    }
    return `<g filter="url(#pS)">${p}</g>`;
}
function star5(r, inner, fill, edge = '#a86400') {
    let pts = '';
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? inner : r;
        pts += `${f(Math.cos(a) * rr)},${f(Math.sin(a) * rr)} `;
    }
    return `<polygon filter="url(#${pf(r)})" points="${pts}" fill="${fill}" stroke="${edge}" stroke-width=".8" stroke-opacity=".6" stroke-linejoin="round"/>`;
}
const ball = (c, r) => `<circle filter="url(#${pf(r)})" r="${f(r)}" fill="url(#r-${c})" ${ST(c)}/>` + hl(r);

/* ---------------- fruits (around 0,0, size s) ---------------- */
const FR = {
    round(c, s, o = {}) {
        let x = ball(c, s);
        if (o.calyx) x += calyx(s * .42, -s * .82);
        if (o.stem) x += `<path d="M0 ${f(-s * .85)} q1 -4 3.5 -6" stroke="#6b4a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` + leaf(2, -s * 1.15, -20, s * .85, s * .32);
        return x;
    },
    peach(c, s) {
        return ball('peach', s) + `<path d="M${f(s * .1)} ${f(-s * .9)} Q${f(-s * .35)} 0 ${f(s * .05)} ${f(s * .95)}" stroke="#d4572e" stroke-width="1" fill="none" opacity=".45"/>` + leaf(1, -s * .9, -30, s * .9, s * .34);
    },
    cherry(c, s) {
        return `<path d="M0 ${f(-s * 1.2)} Q${f(-s * .5)} ${f(-s * .4)} ${f(-s * .55)} ${f(s * .1)} M0 ${f(-s * 1.2)} Q${f(s * .3)} ${f(-s * .4)} ${f(s * .5)} ${f(s * .25)}" stroke="#4f8a2a" stroke-width="1.3" fill="none"/>` +
            at(-s * .55, s * .45, ball('red', s * .62)) + at(s * .5, s * .55, ball('red', s * .62)) + leaf(0, -s * 1.2, -40, s * .85, s * .32);
    },
    heart(c, s) {
        let seeds = '';
        [[-.4, -.2], [.35, -.25], [0, .1], [-.3, .42], [.3, .4], [0, .72], [0, -.42]].forEach(([x, y]) => {
            seeds += `<ellipse cx="${f(x * s)}" cy="${f(y * s)}" rx="${f(s * .07)}" ry="${f(s * .11)}" fill="#fff6b0"/>`;
        });
        return `<path filter="url(#${pf(s)})" d="M0 ${f(s * 1.05)} C${f(-s * 1.15)} ${f(s * .1)} ${f(-s * .95)} ${f(-s * .85)} 0 ${f(-s * .6)} C${f(s * .95)} ${f(-s * .85)} ${f(s * 1.15)} ${f(s * .1)} 0 ${f(s * 1.05)}Z" fill="url(#r-${c})" ${ST(c)}/>` +
            seeds + hl(s * .9) + calyx(s * .5, -s * .65);
    },
    long(c, s) {
        return `<path filter="url(#${pf(s)})" d="M0 ${f(-s * 1.1)} C${f(s * .62)} ${f(-s * .9)} ${f(s * .64)} ${f(s * .9)} 0 ${f(s * 1.15)} C${f(-s * .64)} ${f(s * .9)} ${f(-s * .62)} ${f(-s * .9)} 0 ${f(-s * 1.1)}Z" fill="url(#r-${c})" ${ST(c)}/>` +
            `<ellipse cx="${f(-s * .2)}" cy="${f(-s * .25)}" rx="${f(s * .13)}" ry="${f(s * .5)}" fill="#fff" opacity=".7" filter="url(#b1)"/>` + calyx(s * .45, -s * 1.02);
    },
    chili(c, s) {
        return `<path filter="url(#pS)" d="M0 ${f(-s)} C${f(s * .58)} ${f(-s * .6)} ${f(s * .48)} ${f(s * .5)} ${f(-s * .25)} ${f(s * 1.25)} C${f(s * .02)} ${f(s * .3)} ${f(-s * .48)} ${f(-s * .6)} 0 ${f(-s)}Z" fill="url(#r-${c})" ${ST(c)}/>` +
            `<path d="M${f(-s * .08)} ${f(-s * .5)} Q${f(s * .12)} 0 ${f(-s * .08)} ${f(s * .5)}" stroke="#fff" stroke-width="1.1" opacity=".75" fill="none"/>` + calyx(s * .35, -s * .95);
    },
    corn(c, s) {
        let k = '';
        for (let r = -3; r <= 3; r++) for (let q = -1; q <= 1; q++) k += `<circle cx="${f(q * s * .26)}" cy="${f(r * s * .27)}" r="${f(s * .12)}" fill="#fff8c0" opacity=".8"/>`;
        return `<ellipse filter="url(#pM)" rx="${f(s * .46)}" ry="${f(s * 1.05)}" fill="url(#r-yellow)" ${ST('yellow')}/>${k}` + hl(s * .5) +
            leaf(-s * .1, s * 1, -100, s * 1.5, s * .32) + leaf(s * .1, s * 1, -70, s * 1.4, s * .3, 'url(#l-leaf2)');
    },
    cluster(c, s, o = {}) {
        const pts = o.small ? [[-.45, -.2], [.45, -.15], [0, .35], [-.1, -.55]] : [[-.5, -.6], [0, -.68], [.5, -.6], [-.26, -.12], [.26, -.12], [0, .38], [-.52, -.12], [.52, -.12]];
        const r = o.small ? s * .44 : s * .32;
        let x = `<path d="M0 ${f(-s * 1.05)} L0 ${f(-s * .6)}" stroke="#6b4a2a" stroke-width="1.4"/>`;
        pts.sort((a, b) => a[1] - b[1]).forEach(([a, b]) => {
            x += at(a * s, b * s, ball(c, r) + (o.small ? `<path d="M${f(-r * .25)} ${f(-r * .72)} l${f(r * .25)} ${f(r * .2)} l${f(r * .25)} ${f(-r * .2)}" stroke="${E(c)}" stroke-width=".7" fill="none"/>` : ''));
        });
        if (!o.small) x += leaf(0, -s * .95, -35, s * .95, s * .36);
        return x;
    },
    melon(c, s) {
        let st = '';
        [-.75, -.35, .05, .45, .8].forEach(x => { st += `<path d="M${f(x * s * 1.3)} ${f(-s * .95)} q${f(s * .16)} ${f(s * .95)} 0 ${f(s * 1.9)}" stroke="#124a10" stroke-width="${f(s * .13)}" fill="none" opacity=".6"/>`; });
        return `<g filter="url(#pL)"><ellipse rx="${f(s * 1.3)}" ry="${f(s * .92)}" fill="url(#r-melon)"/></g>` +
            `<g clip-path="url(#melclip)">${st}</g>` + hl(s * 1.1) + `<ellipse rx="${f(s * 1.3)}" ry="${f(s * .92)}" fill="none" ${ST('melon')}/>`;
    },
    pumpkin(c, s) {
        const lobe = (cx, rx, ry) => `<ellipse filter="url(#pM)" cx="${f(cx)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#r-orange)" ${ST('orange')}/>`;
        return lobe(-s * .58, s * .62, s * .82) + lobe(s * .58, s * .62, s * .82) + lobe(0, s * .58, s * .9) + hl(s * .8) +
            `<path d="M0 ${f(-s * .85)} q-1 -5 3 -8" stroke="#5a3a1a" stroke-width="${f(s * .2)}" stroke-linecap="round" fill="none"/>` + curl(3, -s * 1.1, s * .5);
    },
    carrot(c, s) {
        return `<path filter="url(#pS)" d="M${f(-s * .55)} 0 Q0 ${f(-s * .55)} ${f(s * .55)} 0 L${f(s * .12)} ${f(s * 2.4)} Q0 ${f(s * 2.6)} ${f(-s * .12)} ${f(s * 2.4)}Z" fill="url(#r-orange)" ${ST('orange')}/>
                <path d="M${f(-s * .3)} ${f(s * .4)} h${f(s * .3)} M${f(s * .05)} ${f(s * .9)} h${f(s * .25)}" stroke="#b44a00" stroke-width="1"/>` + hl(s * .6);
    },
    potato(c, s) {
        return `<ellipse filter="url(#pS)" rx="${f(s)}" ry="${f(s * .72)}" fill="url(#r-brown)" ${ST('brown')}/>
                <circle cx="${f(-s * .3)}" cy="${f(s * .1)}" r="${f(s * .08)}" fill="#6b4422"/><circle cx="${f(s * .35)}" cy="${f(-s * .15)}" r="${f(s * .07)}" fill="#6b4422"/>` + hl(s * .7, .7);
    },
    pineapple(c, s) {
        let grid = '';
        for (let i = -2; i <= 2; i++) grid += `<path d="M${f(i * s * .35 - s)} ${f(-s)} l${f(s * 2)} ${f(s * 2)} M${f(i * s * .35 + s)} ${f(-s)} l${f(-s * 2)} ${f(s * 2)}" stroke="#a85a00" stroke-width=".9" opacity=".6"/>`;
        let crown = '';
        [-40, -65, -90, -115, -140].forEach((a, i) => { crown += leaf(0, -s * .95, a, s * (i === 2 ? 1.35 : 1.05), s * .22, 'url(#l-leaf2)'); });
        return crown + `<ellipse filter="url(#pM)" rx="${f(s * .72)}" ry="${f(s)}" fill="url(#r-orange)" ${ST('orange')}/><g clip-path="url(#pineclip)">${grid}</g>` + hl(s * .7);
    },
};

/* ---------------- flowers (around 0,0, size s) ---------------- */
function roseArt(s, outer, inner) {
    let p = '';
    for (let i = 0; i < 8; i++) {
        const a = i * Math.PI * 2 / 8, col = Array.isArray(outer) ? outer[i % outer.length] : outer;
        p += `<circle filter="url(#pS)" cx="${f(Math.cos(a) * s * .58)}" cy="${f(Math.sin(a) * s * .55)}" r="${f(s * .48)}" fill="url(#r-${col})" ${ST(col, .6)}/>`;
    }
    p += `<circle filter="url(#pM)" r="${f(s * .62)}" fill="url(#r-${inner})" ${ST(inner, .6)}/>`;
    p += `<path d="M${f(-s * .06)} 0 a${f(s * .1)} ${f(s * .1)} 0 1 1 ${f(s * .16)} ${f(s * .04)} a${f(s * .24)} ${f(s * .24)} 0 1 1 ${f(-s * .38)} ${f(s * .1)} a${f(s * .38)} ${f(s * .38)} 0 1 1 ${f(s * .62)} ${f(-s * .14)}" fill="none" stroke="${E(inner)}" stroke-width="1" opacity=".7"/>`;
    return p + hl(s * .6);
}
const FL = {
    daisy(c, s) {
        let p = `<circle r="${f(s * 1.15)}" fill="url(#glow)"/>`;
        for (let i = 0; i < 16; i++) p += at(0, 0, `<ellipse filter="url(#pS)" cy="${f(-s * .64)}" rx="${f(s * .19)}" ry="${f(s * .42)}" fill="url(#l-${c})" ${ST(c, .5)}/>`, i * 22.5);
        for (let i = 0; i < 16; i++) p += at(0, 0, `<ellipse filter="url(#pS)" cy="${f(-s * .5)}" rx="${f(s * .16)}" ry="${f(s * .33)}" fill="url(#l-${c})" ${ST(c, .5)}/>`, i * 22.5 + 11);
        p += `<circle filter="url(#pM)" r="${f(s * .4)}" fill="url(#r-brown)" ${ST('brown')}/>`;
        for (let i = 0; i < 12; i++) { const a = i * .52, rr = s * (i % 2 ? .14 : .26); p += `<circle cx="${f(Math.cos(a) * rr)}" cy="${f(Math.sin(a) * rr)}" r="${f(s * .045)}" fill="#ffe8a0"/>`; }
        return p + hl(s * .4, .6);
    },
    cup(c, s) {
        const pet = d => `<path filter="url(#pS)" d="${d}" fill="url(#l-${c})" ${ST(c, .6)}/>`;
        return `<ellipse filter="url(#pS)" cy="${f(-s * .15)}" rx="${f(s * .5)}" ry="${f(s * .8)}" fill="url(#l-${c})" ${ST(c, .6)}/>` +
            pet(`M0 ${f(s * .6)} C${f(-s * .95)} ${f(s * .4)} ${f(-s * .85)} ${f(-s * .6)} ${f(-s * .3)} ${f(-s * .88)} C${f(-s * .12)} ${f(-s * .2)} 0 ${f(s * .2)} 0 ${f(s * .6)}Z`) +
            pet(`M0 ${f(s * .6)} C${f(s * .95)} ${f(s * .4)} ${f(s * .85)} ${f(-s * .6)} ${f(s * .3)} ${f(-s * .88)} C${f(s * .12)} ${f(-s * .2)} 0 ${f(s * .2)} 0 ${f(s * .6)}Z`) +
            `<path filter="url(#pM)" d="M0 ${f(s * .68)} C${f(-s * .58)} ${f(s * .4)} ${f(-s * .47)} ${f(-s * .5)} 0 ${f(-s * .74)} C${f(s * .47)} ${f(-s * .5)} ${f(s * .58)} ${f(s * .4)} 0 ${f(s * .68)}Z" fill="url(#r-${c})" ${ST(c, .6)}/>` + hl(s * .55);
    },
    rose(c, s) { return roseArt(s, c, c); },
    rainbow(c, s) {
        return `<circle r="${f(s * 1.35)}" fill="url(#glow)"/>` + roseArt(s, ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink'], 'pink');
    },
    blossom(c, s) {
        let p = '';
        for (let i = 0; i < 5; i++) p += at(0, 0, `<path filter="url(#pS)" d="M0 0 C${f(-s * .58)} ${f(-s * .25)} ${f(-s * .52)} ${f(-s * 1)} ${f(-s * .14)} ${f(-s * 1)} L0 ${f(-s * .82)} L${f(s * .14)} ${f(-s * 1)} C${f(s * .52)} ${f(-s * 1)} ${f(s * .58)} ${f(-s * .25)} 0 0Z" fill="url(#l-${c})" ${ST(c, .5)}/>`, i * 72);
        p += `<circle r="${f(s * .2)}" fill="url(#r-yellow)"/>`;
        for (let i = 0; i < 6; i++) { const a = i * 1.05; p += `<circle cx="${f(Math.cos(a) * s * .32)}" cy="${f(Math.sin(a) * s * .32)}" r="${f(s * .07)}" fill="#ff5f8e"/>`; }
        return p;
    },
    clover(c, s) {
        let p = `<circle r="${f(s * 1.3)}" fill="url(#glow)"/>`;
        for (let i = 0; i < 4; i++) p += at(0, 0, `<path filter="url(#pM)" d="M0 0 C${f(-s * .15)} ${f(-s * .3)} ${f(-s * .8)} ${f(-s * .4)} ${f(-s * .64)} ${f(-s * .88)} C${f(-s * .52)} ${f(-s * 1.14)} ${f(-s * .1)} ${f(-s * 1.08)} 0 ${f(-s * .82)} C${f(s * .1)} ${f(-s * 1.08)} ${f(s * .52)} ${f(-s * 1.14)} ${f(s * .64)} ${f(-s * .88)} C${f(s * .8)} ${f(-s * .4)} ${f(s * .15)} ${f(-s * .3)} 0 0Z" fill="url(#r-${c})" ${ST(c, .6)}/>
            <path d="M0 ${f(-s * .12)} L0 ${f(-s * .7)}" stroke="#fff" stroke-width=".9" opacity=".75"/>`, i * 90 + 45);
        return p + at(0, 0, ball('pink', s * .17)) + glint(s * .55, -s * .7, s * .22);
    },
    lotus(c, s) {
        const pet = (a, len, w, col) => at(0, s * .35, `<path filter="url(#pS)" d="M0 0 Q${f(-w)} ${f(-len * .5)} 0 ${f(-len)} Q${f(w)} ${f(-len * .5)} 0 0Z" fill="url(#l-${col})" ${ST(col, .5)}/><path d="M0 -1 L0 ${f(-len * .8)}" stroke="#fff" stroke-width=".8" opacity=".6"/>`, a);
        let p = `<circle r="${f(s * 1.3)}" fill="url(#glow)"/>`;
        [-80, -56, 56, 80].forEach(a => { p += pet(a, s * 1.05, s * .3, c); });
        [-30, 30].forEach(a => { p += pet(a, s * 1.2, s * .34, c); });
        p += pet(0, s * 1.3, s * .36, 'lpink');
        return p + `<ellipse cy="${f(s * .3)}" rx="${f(s * .35)}" ry="${f(s * .12)}" fill="url(#r-yellow)"/>`;
    },
    spike(c, s) {
        let p = '';
        for (let r = 0; r < 7; r++) {
            const y = -s * 1.1 + r * s * .3, w = s * (.15 + r * .07), n = r < 2 ? 1 : 2 + (r % 2);
            for (let i = 0; i < n; i++) {
                const x = n === 1 ? 0 : -w + i * (2 * w / (n - 1));
                p += at(x, y, `<circle filter="url(#pS)" r="${f(s * .21)}" fill="url(#r-${c})" ${ST(c, .5)}/><circle cx="${f(-s * .06)}" cy="${f(-s * .06)}" r="${f(s * .06)}" fill="#fff" opacity=".9"/>`);
            }
        }
        return p;
    },
    bells(c, s) {
        return `<circle cy="${f(s * .1)}" r="${f(s * 1.1)}" fill="url(#glowc)"/>
            <path filter="url(#pS)" d="M${f(-s * .55)} ${f(s * .4)} C${f(-s * .6)} ${f(-s * .7)} ${f(s * .6)} ${f(-s * .7)} ${f(s * .55)} ${f(s * .4)} Q${f(s * .28)} ${f(s * .22)} 0 ${f(s * .44)} Q${f(-s * .28)} ${f(s * .22)} ${f(-s * .55)} ${f(s * .4)}Z" fill="url(#r-${c})" ${ST(c, .6)}/>
            <circle cy="${f(s * .52)}" r="${f(s * .13)}" fill="#fff8b0"/>` + hl(s * .5);
    },
    orchid(c, s) {
        let p = '';
        [-90, 30, 150].forEach(a => { p += at(0, 0, `<ellipse filter="url(#pS)" cy="${f(-s * .56)}" rx="${f(s * .23)}" ry="${f(s * .56)}" fill="url(#l-white)" ${ST('white', .5)}/>`, a + 90); });
        [-35, 35].forEach(a => { p += at(0, 0, `<ellipse filter="url(#pS)" cy="${f(-s * .5)}" rx="${f(s * .4)}" ry="${f(s * .54)}" fill="url(#l-${c})" ${ST(c, .5)}/>`, a); });
        p += `<path filter="url(#pS)" d="M0 ${f(s * .05)} C${f(-s * .58)} ${f(s * .2)} ${f(-s * .42)} ${f(s * .88)} 0 ${f(s * .72)} C${f(s * .42)} ${f(s * .88)} ${f(s * .58)} ${f(s * .2)} 0 ${f(s * .05)}Z" fill="url(#r-${c})" ${ST(c, .5)}/>`;
        return p + at(0, 0, ball('yellow', s * .14));
    },
    puff(c, s, sp) {
        let p = '';
        const pts = [[-.3, -.62], [.3, -.62], [-.55, -.2], [.55, -.2], [0, -.3], [0, 0], [-.25, .2], [.25, .2], [-.6, .32], [.6, .32], [0, .55]];
        pts.forEach(([x, y], i) => {
            const col = i % 3 === 0 ? (sp.c2 || c) : c, r = s * .21;
            let fl = '';
            for (let k = 0; k < 4; k++) fl += `<circle filter="url(#pS)" cx="${f(Math.cos(k * 1.57) * r * .7)}" cy="${f(Math.sin(k * 1.57) * r * .7)}" r="${f(r * .62)}" fill="url(#r-${col})" ${ST(col, .4)}/>`;
            p += at(x * s, y * s, fl + `<circle r="${f(r * .2)}" fill="#fff"/>`);
        });
        return p;
    },
    star(c, s) {
        return `<circle r="${f(s * 1.5)}" fill="url(#glow)"/>` + star5(s, s * .52, 'url(#r-gold)') +
            `<circle cx="${f(-s * .18)}" cy="${f(-s * .05)}" r="${f(s * .08)}" fill="#3a1d0a"/><circle cx="${f(s * .18)}" cy="${f(-s * .05)}" r="${f(s * .08)}" fill="#3a1d0a"/>
             <circle cx="${f(-s * .16)}" cy="${f(-s * .08)}" r="${f(s * .03)}" fill="#fff"/><circle cx="${f(s * .2)}" cy="${f(-s * .08)}" r="${f(s * .03)}" fill="#fff"/>
             <path d="M${f(-s * .1)} ${f(s * .12)} Q0 ${f(s * .22)} ${f(s * .1)} ${f(s * .12)}" stroke="#3a1d0a" stroke-width=".9" fill="none" stroke-linecap="round"/>
             <ellipse cx="${f(-s * .32)}" cy="${f(s * .12)}" rx="${f(s * .09)}" ry="${f(s * .05)}" fill="#ff8fb1"/><ellipse cx="${f(s * .32)}" cy="${f(s * .12)}" rx="${f(s * .09)}" ry="${f(s * .05)}" fill="#ff8fb1"/>` +
            glint(s * .8, -s * .8, s * .25) + glint(-s * .9, -s * .3, s * .16);
    },
    crystal(c, s) {
        const prism = (x, h, w, rot, col) => at(x, 0, `<polygon filter="url(#pS)" points="0,${f(-h)} ${f(w)},${f(-h * .7)} ${f(w)},${f(h * .4)} 0,${f(h * .55)} ${f(-w)},${f(h * .4)} ${f(-w)},${f(-h * .7)}" fill="url(#l-${col})" ${ST(col, .5)} opacity=".95"/>
             <path d="M0 ${f(-h)} L0 ${f(h * .55)} M${f(-w)} ${f(-h * .7)} L0 ${f(-h * .35)} L${f(w)} ${f(-h * .7)}" stroke="#fff" stroke-width=".8" opacity=".8" fill="none"/>`, rot);
        return `<circle r="${f(s * 1.4)}" fill="url(#glowc)"/>` + prism(-s * .5, s * .8, s * .25, -25, 'lilac') + prism(s * .5, s * .85, s * .25, 25, 'cyan') + prism(0, s * 1.15, s * .32, 0, c) +
            glint(s * .7, -s * .9, s * .25) + glint(-s * .2, -s * .6, s * .14);
    },
};

/* ---------------- what each plant looks like ---------------- */
const SPEC = {
    carrot:     { form: 'root',   fruit: 'carrot', c: 'orange', n: 1 },
    potato:     { form: 'root',   fruit: 'potato', c: 'brown', n: 3 },
    tulip:      { form: 'stem',   fl: 'cup', c: 'red', n: 3 },
    tomato:     { form: 'vine',   fruit: 'round', c: 'red', calyx: true, n: 5 },
    corn:       { form: 'tall',   fruit: 'corn', c: 'yellow', n: 2 },
    strawberry: { form: 'bush',   fruit: 'heart', c: 'red', n: 5 },
    cucumber:   { form: 'vine',   fruit: 'long', c: 'green', n: 3 },
    sunflower:  { form: 'stem',   fl: 'daisy', c: 'yellow', n: 1, big: true },
    clover:     { form: 'stem',   fl: 'clover', c: 'gold', n: 3 },
    chili:      { form: 'bush',   fruit: 'chili', c: 'red', n: 6 },
    eggplant:   { form: 'vine',   fruit: 'long', c: 'purple', n: 3 },
    watermelon: { form: 'ground', fruit: 'melon', c: 'melon', n: 1 },
    rose:       { form: 'stem',   fl: 'rose', c: 'red', n: 3 },
    grape:      { form: 'vine',   fruit: 'cluster', c: 'purple', n: 3 },
    starbloom:  { form: 'magic',  fl: 'star', c: 'gold', n: 1 },
    pumpkin:    { form: 'ground', fruit: 'pumpkin', c: 'orange', n: 1 },
    hydrangea:  { form: 'stem',   fl: 'puff', c: 'blue', c2: 'lilac', n: 3 },
    pineapple:  { form: 'spiky',  fruit: 'pineapple', c: 'yellow', n: 1 },
    hyacinth:   { form: 'stem',   fl: 'spike', c: 'purple', n: 1, big: true },
    apple:      { form: 'tree',   fruit: 'round', c: 'red', stem: true, n: 6 },
    moonbell:   { form: 'magic',  fl: 'bells', c: 'cyan', n: 3 },
    orange:     { form: 'tree',   fruit: 'round', c: 'orange', n: 6 },
    orchid:     { form: 'stem',   fl: 'orchid', c: 'magenta', n: 3 },
    cherry:     { form: 'tree',   fruit: 'cherry', c: 'red', n: 5 },
    blossom:    { form: 'tree',   fl: 'blossom', c: 'lpink', n: 7 },
    peach:      { form: 'tree',   fruit: 'peach', c: 'peach', n: 6 },
    rainbowrose:{ form: 'magic',  fl: 'rainbow', c: 'pink', n: 1 },
    blueberry:  { form: 'bush',   fruit: 'cluster', c: 'blue', small: true, n: 5 },
    lotus:      { form: 'lotus',  fl: 'lotus', c: 'pink', n: 1 },
    crystal:    { form: 'magic',  fl: 'crystal', c: 'cyan', n: 1 },
};
const SIZE = { round: 10.5, heart: 10, long: 11, chili: 8.5, corn: 12, cluster: 12, melon: 19, pumpkin: 18, carrot: 11, potato: 9, pineapple: 16, cherry: 10, peach: 10.5,
               daisy: 26, cup: 16, rose: 17.5, rainbow: 22, blossom: 9.5, clover: 16, lotus: 25, spike: 20, bells: 12.5, orchid: 16, puff: 17.5, star: 23, crystal: 20 };

/* ---------------- plant bodies ---------------- */
const FORMS = {
    root(sp) {
        let s = '';
        [-154, -132, -110, -90, -70, -48, -26].forEach((a, i) => { s += leaf(50, 99, a, 28 + (i % 3) * 6, 6.5, i % 2 ? 'url(#l-leaf2)' : 'url(#l-leaf)'); });
        return { svg: s, spots: sp.fruit === 'potato' ? [[34, 99], [65, 100], [50, 96]] : [[50, 93]] };
    },
    bush() {
        let s = '';
        [[-170, 32], [-146, 38], [-122, 40], [-98, 38], [-74, 40], [-50, 38], [-24, 32], [-134, 26], [-60, 26], [-90, 24]].forEach(([a, l], i) => {
            s += leaf(50, 100, a, l, 11, i % 2 ? 'url(#l-leaf2)' : 'url(#l-leaf)');
        });
        return { svg: s, spots: [[31, 75], [68, 71], [49, 60], [75, 88], [25, 90], [55, 84]] };
    },
    vine() {
        let s = `<rect filter="url(#pS)" x="66" y="8" width="5" height="92" rx="2.5" fill="url(#l-bark)"/>
                 <path d="M64 40 h9 M64 70 h9" stroke="#f0d2a6" stroke-width="2"/>`;
        s += stem('M50 100 C38 82 64 72 52 56 S38 30 56 12', 3.4);
        [[47, 86, -60], [56, 70, 50], [46, 58, -55], [52, 42, 40], [46, 30, -45], [56, 16, 30]].forEach(([x, y, a], i) => { s += heartLeaf(x, y, a, 15, i % 2 ? 'url(#l-leaf2)' : 'url(#l-leaf)'); });
        s += curl(58, 60, 9) + curl(44, 36, 8, true) + curl(57, 22, 7);
        return { svg: s, spots: [[35, 42], [63, 52], [37, 68], [64, 80], [44, 25]] };
    },
    tall() {
        let s = stem('M50 100 L50 14', 4.4);
        [[-150, 90], [-30, 80], [-150, 66], [-30, 54], [-140, 40], [-40, 30]].forEach(([a, y], i) => { s += leaf(50, y, a, 34, 5.2, i % 2 ? 'url(#l-leaf2)' : 'url(#l-leaf)'); });
        s += `<path d="M50 14 l-4 -8 M50 14 l0 -10 M50 14 l4 -8" stroke="#e0b84a" stroke-width="1.8" stroke-linecap="round"/>`;
        return { svg: s, spots: [[60, 54], [40, 66]] };
    },
    ground() {
        let s = '';
        [[20, 93, 0, 20], [80, 93, 0, 20], [33, 80, -30, 18], [67, 80, 30, 18], [50, 72, 0, 17]].forEach(([x, y, a, sz], i) => { s += heartLeaf(x, y, a, sz, i % 2 ? 'url(#r-leaf2)' : 'url(#r-leaf)'); });
        s += curl(12, 98, 9, true) + curl(88, 98, 9) + curl(28, 70, 7, true);
        return { svg: s, spots: [[50, 85]] };
    },
    spiky() {
        let s = '';
        [-160, -140, -120, -100, -80, -60, -40, -20].forEach((a, i) => { s += leaf(50, 100, a, 32 + (i % 2) * 8, 4.6, i % 2 ? 'url(#l-leaf2)' : 'url(#l-leaf)'); });
        return { svg: s, spots: [[50, 64]] };
    },
    tree() {
        let s = `<path filter="url(#pM)" d="M42 100 C45 80 46 66 47 50 L53 50 C54 66 55 80 58 100Z" fill="url(#l-bark)"/>
                 <path d="M48 66 L35 53 M52 60 L65 47" stroke="#8a5a30" stroke-width="3.2" stroke-linecap="round"/>`;
        [[28, 46, 18, 'url(#r-leaf2)'], [72, 44, 18, 'url(#r-leaf2)'], [50, 54, 17, 'url(#r-leaf2)'], [37, 29, 19, 'url(#r-leaf)'], [63, 27, 19, 'url(#r-leaf)'], [50, 15, 17, 'url(#r-leaf)'], [50, 36, 18, 'url(#r-leaf)']]
            .forEach(([x, y, r, fl]) => { s += `<circle filter="url(#pL)" cx="${x}" cy="${y}" r="${r}" fill="${fl}"/>`; });
        s += `<path d="M38 20 q5 -5 11 -3 M58 18 q5 -3 8 1" stroke="#f0ffd8" stroke-width="1.8" fill="none" opacity=".85" stroke-linecap="round" filter="url(#b1)"/>`;
        return { svg: s, spots: [[33, 36], [65, 31], [50, 18], [40, 52], [67, 49], [24, 50], [56, 41]] };
    },
    stem(sp) {
        let s = '';
        if (sp.n >= 2) s += stem('M50 78 Q36 64 30 48', 2.2);
        if (sp.n >= 3) s += stem('M50 70 Q64 58 70 44', 2.2);
        s += stem('M50 100 Q46 62 50 24', 3.4);
        s += leaf(49, 90, -150, 28, 7) + leaf(50, 82, -32, 26, 7, 'url(#l-leaf2)') + leaf(48, 64, -145, 20, 6, 'url(#l-leaf2)');
        const sm = (SIZE[sp.fl] || 12) * .78;
        return { svg: s, spots: sp.big ? [[50, 20]] : [[50, 20], [29, 44, sm], [71, 40, sm]] };
    },
    lotus() {
        let s = `<ellipse filter="url(#pM)" cx="29" cy="95" rx="21" ry="7.5" fill="url(#r-leaf)"/><ellipse filter="url(#pM)" cx="71" cy="96" rx="20" ry="7" fill="url(#r-leaf2)"/>
                 <path d="M29 95 L42 92 M71 96 L58 93" stroke="#1a5c18" stroke-width="1" opacity=".6"/>`;
        s += stem('M50 100 Q48 84 50 72', 3.2);
        return { svg: s, spots: [[50, 63]] };
    },
    magic(sp) {
        let s = stem('M50 100 Q42 64 50 28', 3.4, '#58c8f0', '#e8fdff');
        [[50, 86, -150], [50, 74, -30], [49, 58, -145], [50, 46, -35]].forEach(([x, y, a]) => { s += leaf(x, y, a, 20, 7, 'url(#l-mleaf)'); });
        s += glint(26, 60, 4) + glint(76, 72, 3) + glint(30, 36, 2.6);
        if (sp.fl === 'bells') { s += stem('M50 40 Q40 34 37 42', 1.8, '#58c8f0', '#e8fdff') + stem('M50 34 Q60 26 65 36', 1.8, '#58c8f0', '#e8fdff'); return { svg: s, spots: [[50, 28], [36, 48], [66, 42]] }; }
        return { svg: s, spots: [[50, 24]] };
    },
};

function sprout() {
    return stem('M50 100 Q48 94 50 87', 2.8) + leaf(50, 88, -150, 12, 5) + leaf(50, 88, -30, 12, 5, 'url(#l-leaf2)');
}
function bud(sp, s) {
    if (sp.fl) {
        const c = sp.fl === 'rainbow' ? 'pink' : sp.c;
        return `<ellipse filter="url(#pS)" cy="${f(-s * .25)}" rx="${f(s * .44)}" ry="${f(s * .72)}" fill="url(#l-${c})" ${ST(c, .6)}/>` + calyx(s * .42, s * .3);
    }
    let p = '';
    for (let i = 0; i < 5; i++) p += `<circle filter="url(#pS)" cx="${f(Math.cos(i * 1.257) * s * .42)}" cy="${f(Math.sin(i * 1.257) * s * .42)}" r="${f(s * .34)}" fill="url(#r-white)"/>`;
    return p + `<circle r="${f(s * .2)}" fill="url(#r-yellow)"/>`;
}
function fruitArt(sp, s, unripe) {
    const c = unripe ? (sp.fruit === 'carrot' ? 'orange' : sp.fruit === 'potato' ? 'brown' : 'lime') : sp.c;
    return FR[sp.fruit](c, unripe ? s * .72 : s, sp);
}

/* ---------------- sprite caches ---------------- */
const cache = new Map();
function cached(key, make) {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
}

const PLANT_VB = '-15 -20 130 125';
function plantSVGBody(id, stage, ripe) {
    const sp = SPEC[id];
    if (!sp) return '';
    if (stage === 0) return sprout();
    const k = [0, .55, .8, 1][stage];
    const F = FORMS[sp.form](sp);
    const spots = F.spots.slice(0, sp.n || F.spots.length);
    let top = '', back = '';
    if (ripe) back = `<ellipse cx="50" cy="52" rx="62" ry="58" fill="url(#${sp.form === 'magic' && sp.c === 'cyan' ? 'glowc' : 'glow'})" opacity=".8"/>`;
    if (stage >= 2) {
        spots.forEach(([x, y, sz0], i) => {
            const sz = sz0 || SIZE[sp.fruit || sp.fl] || 9;
            if (stage === 2) { if (i < 2 && sp.form !== 'root') top += at(x, y, bud(sp, Math.min(sz, 11) * .5)); }
            else if (!ripe) {
                if (sp.fl) top += at(x, y, bud(sp, Math.min(sz, 13) * .7));
                else if (sp.fruit !== 'potato') top += at(x, y, fruitArt(sp, sz, true));
            } else {
                top += at(x, y, sp.fl ? FL[sp.fl](sp.c, sz, sp, i) : fruitArt(sp, sz, false), sp.fruit === 'corn' ? (i ? -14 : 14) : 0);
            }
        });
        if (ripe) {
            spots.slice(0, 3).forEach(([x, y], i) => { top += glint(x + (i % 2 ? 9 : -8), y - 9, 2.6 + (i % 2)); });
        }
    }
    const clips = `<clipPath id="melclip"><ellipse rx="${f(SIZE.melon * 1.3)}" ry="${f(SIZE.melon * .92)}"/></clipPath><clipPath id="pineclip"><ellipse rx="${f(SIZE.pineapple * .72)}" ry="${f(SIZE.pineapple)}"/></clipPath>`;
    const needClip = sp.fruit === 'melon' || sp.fruit === 'pineapple';
    return (needClip && ripe ? clips : '') + back + `<g transform="translate(50 100) scale(${k}) translate(-50 -100)">${F.svg}${top}</g>`;
}
function plant(id, stage, ripe) {
    return cached(`p|${id}|${stage}|${ripe}`, () => sprite(PLANT_VB, 130, 125, plantSVGBody(id, stage, ripe)));
}

/* ---------------- pots ---------------- */
const POT_VB = '-6 -16 112 96';
function potBody(id) {
    let pre = '', deco = '', post = '', bodyOp = 1;
    const gold = ['royal', 'jade', 'starry', 'ocean', 'rainbow', 'crystal'].includes(id);
    const ink = '#3a1d4e';
    const face = y => `<circle cx="40" cy="${y}" r="3.6" fill="${ink}"/><circle cx="60" cy="${y}" r="3.6" fill="${ink}"/>
        <circle cx="41.3" cy="${y - 1.3}" r="1.3" fill="#fff"/><circle cx="61.3" cy="${y - 1.3}" r="1.3" fill="#fff"/>
        <ellipse cx="31" cy="${y + 6}" rx="5" ry="2.8" fill="#ff7fa8" opacity=".75" filter="url(#b1)"/><ellipse cx="69" cy="${y + 6}" rx="5" ry="2.8" fill="#ff7fa8" opacity=".75" filter="url(#b1)"/>
        <path d="M45 ${y + 6} Q50 ${y + 11} 55 ${y + 6}" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
    const cloud = (x, y, s = 1) => `<g fill="#fff" filter="url(#pS)"><circle cx="${x - 7 * s}" cy="${y}" r="${5 * s}"/><circle cx="${x}" cy="${y - 3 * s}" r="${6.5 * s}"/><circle cx="${x + 7 * s}" cy="${y}" r="${5 * s}"/><rect x="${x - 12 * s}" y="${y}" width="${24 * s}" height="${5 * s}" rx="${2.5 * s}"/></g>`;
    const spiral = (x, y, r, col) => `<path d="M${x} ${y} a${r * .3} ${r * .3} 0 1 1 ${r * .5} ${r * .2} a${r * .6} ${r * .6} 0 1 1 ${-r * 1.1} ${-r * .2} a${r} ${r} 0 1 1 ${r * 1.9} ${-r * .1}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`;
    switch (id) {
        case 'clay':
            deco = `<rect y="31" width="100" height="5" fill="#ffd8bc" opacity=".55"/><path d="M15 45 Q22 41 29 45 T43 45 T57 45 T71 45 T85 45" stroke="#fff3e6" stroke-width="2" fill="none" opacity=".7"/>`;
            break;
        case 'sky':      deco = cloud(34, 40) + cloud(64, 54, .9) + cloud(77, 31, .6); break;
        case 'sakura':
            for (let y = 27; y < 70; y += 10) for (let x = (y % 20 ? 18 : 23); x < 90; x += 11) deco += `<circle cx="${x}" cy="${y}" r="2.3" fill="#fff" opacity=".9"/>`;
            deco += at(50, 43, FL.blossom('pink', 10));
            break;
        case 'mint':
            for (let x = 17; x < 90; x += 12) deco += `<rect x="${x}" y="0" width="5" height="80" fill="#fff" opacity=".55"/>`;
            break;
        case 'sunny':    deco = face(40); break;
        case 'ocean':
            deco = `<path d="M10 40 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/>
                    <path d="M4 52 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#bfe0ff" stroke-width="3" fill="none" opacity=".85"/>` + spiral(30, 40, 5, '#fff') + spiral(66, 50, 5, '#fff') +
                   `<rect y="60" width="100" height="4" fill="url(#l-metal)"/>`;
            break;
        case 'lilac':
            deco = at(30, 34, star5(5.5, 2.5, 'url(#r-gold)')) + at(62, 46, star5(7, 3.2, 'url(#r-gold)')) + at(44, 58, star5(4, 1.8, '#fff')) + at(74, 30, star5(3.5, 1.6, '#fff'));
            break;
        case 'panda':
            pre = `<circle filter="url(#pM)" cx="14" cy="6" r="9.5" fill="#2e2a44"/><circle filter="url(#pM)" cx="86" cy="6" r="9.5" fill="#2e2a44"/>`;
            deco = `<ellipse cx="38" cy="40" rx="7" ry="9" transform="rotate(-25 38 40)" fill="#2e2a44"/><ellipse cx="62" cy="40" rx="7" ry="9" transform="rotate(25 62 40)" fill="#2e2a44"/>
                    <circle cx="39" cy="39" r="2.4" fill="#fff"/><circle cx="61" cy="39" r="2.4" fill="#fff"/>
                    <ellipse cx="50" cy="49" rx="3.5" ry="2.5" fill="#2e2a44"/><path d="M46 54 Q50 57 54 54" fill="none" stroke="#2e2a44" stroke-width="2" stroke-linecap="round"/>
                    <ellipse cx="28" cy="52" rx="4.5" ry="2.6" fill="#ff8fb1" filter="url(#b1)"/><ellipse cx="72" cy="52" rx="4.5" ry="2.6" fill="#ff8fb1" filter="url(#b1)"/>`;
            break;
        case 'frog':
            post = [30, 70].map(x => `<circle filter="url(#pM)" cx="${x}" cy="3" r="9.5" fill="url(#pr-frog)"/><circle cx="${x}" cy="3" r="5.8" fill="#fff"/><circle cx="${x + 1}" cy="3.6" r="3" fill="${ink}"/><circle cx="${x - .4}" cy="2" r="1.1" fill="#fff"/>`).join('');
            deco = `<path d="M34 40 Q50 52 66 40" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="27" cy="44" rx="5" ry="3" fill="#ff8fb1" filter="url(#b1)"/><ellipse cx="73" cy="44" rx="5" ry="3" fill="#ff8fb1" filter="url(#b1)"/>`;
            break;
        case 'royal':
            pre = `<polygon filter="url(#pM)" points="10,9 18,-7 26,9 34,-3 42,9 50,-11 58,9 66,-3 74,9 82,-7 90,9" fill="url(#l-metal)" stroke-linejoin="round"/>` +
                  at(50, -10, ball('red', 3.4)) + at(18, -6, ball('blue', 2.4)) + at(82, -6, ball('blue', 2.4));
            deco = at(50, 44, ball('red', 7.5)) + at(30, 42, ball('blue', 4.8)) + at(70, 42, ball('blue', 4.8)) + `<rect y="57" width="100" height="3.5" fill="url(#l-metal)"/>`;
            break;
        case 'jade':
            deco = spiral(30, 42, 6, '#ffe066') + spiral(62, 38, 7, '#ffe066') + spiral(46, 56, 5, '#fff2a8') + `<rect y="26" width="100" height="3" fill="url(#l-metal)"/><rect y="60" width="100" height="3" fill="url(#l-metal)"/>`;
            break;
        case 'rainbow':
            ['#ff7f9a', '#ffb862', '#ffe066', '#7ee09e', '#7cc3ff', '#bfa0ff'].forEach((c, i) => { deco += `<rect x="0" y="${20 + i * 8}" width="100" height="8.5" fill="${c}"/>`; });
            break;
        case 'starry':
            for (let i = 0; i < 16; i++) deco += `<circle cx="${18 + (i * 37) % 66}" cy="${26 + (i * 23) % 36}" r="${i % 3 ? .9 : 1.6}" fill="#fff"/>`;
            deco += `<path filter="url(#pS)" d="M62 32 a9 9 0 1 0 8 14 a7 7 0 1 1 -8 -14z" fill="url(#r-gold)"/>` + at(34, 48, star5(4.5, 2, 'url(#r-gold)')) + glint(48, 30, 3) + `<rect y="60" width="100" height="3" fill="url(#l-metal)"/>`;
            break;
        case 'moss':
            return mossBody();
        case 'crystal':
            bodyOp = .9;
            deco = `<path d="M30 20 L42 68 M58 20 L50 68 M74 20 L64 68 M14 34 L86 30" stroke="#fff" stroke-width="2.5" opacity=".85"/>` + glint(66, 32, 4) + glint(34, 52, 3);
            post = glint(90, -4, 5);
            break;
    }
    const rimFill = gold ? 'url(#l-metal)' : `url(#pr-${id})`;
    const sparkle = gold ? glint(22, 8, 2.6) + glint(80, 10, 2) : '';
    return `<ellipse cx="50" cy="73" rx="38" ry="6" fill="#1a0f33" opacity=".35" filter="url(#b2)"/>${pre}
        <g filter="url(#pL)"><rect x="30" y="62" width="40" height="9" rx="4" fill="url(#pb-${id})"/><path d="${POT_BODY}" fill="url(#pb-${id})" opacity="${bodyOp}"/></g>
        <g clip-path="url(#potclip)">${deco}
           <path d="M25 24 Q27 46 34 61" stroke="url(#shine)" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7" filter="url(#b1)"/>
           <path d="M73 26 Q72 44 68 58" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".35" filter="url(#b1)"/>
           <rect y="19" width="100" height="7" fill="#1a0f33" opacity=".22" filter="url(#b1)"/></g>
        <path d="${POT_BODY}" fill="none" stroke="${(POTPAL[id] || POTPAL.clay)[2]}" stroke-width=".9" stroke-opacity=".6"/>
        <rect filter="url(#pM)" x="6" y="4" width="88" height="16" rx="8" fill="${rimFill}"/>
        <path d="M15 8 H85" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8" filter="url(#b1)"/>
        <ellipse cx="50" cy="10.2" rx="36" ry="3.9" fill="url(#soil)"/>
        <ellipse cx="50" cy="9.2" rx="34" ry="2.2" fill="#000" opacity=".18" filter="url(#b1)"/>${post}${sparkle}`;
}
function mossBody() {
    let s = `<ellipse cx="50" cy="70" rx="46" ry="8" fill="#0a2a10" opacity=".45" filter="url(#b2)"/>
        <ellipse cx="50" cy="50" rx="52" ry="26" fill="url(#glowm)"/>
        <path filter="url(#pL)" d="M2 44 C6 18 30 8 50 8 C70 8 94 18 98 44 C98 60 80 70 50 70 C20 70 2 60 2 44Z" fill="url(#r-moss)"/>
        <ellipse cx="50" cy="12" rx="34" ry="5" fill="url(#soil)"/>`;
    [[14, 40, 9], [30, 52, 11], [52, 56, 10], [72, 50, 11], [88, 40, 8], [40, 30, 8], [64, 30, 9]].forEach(([x, y, r]) => {
        s += `<circle filter="url(#pS)" cx="${x}" cy="${y}" r="${r}" fill="url(#r-moss)"/>`;
    });
    [[22, 46], [46, 60], [70, 56], [84, 34], [34, 36], [58, 40]].forEach(([x, y], i) => {
        s += `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.2}" fill="#eaffb0"/><circle cx="${x}" cy="${y}" r="5" fill="#d8ff8a" opacity=".25"/>`;
    });
    s += at(10, 38, `<path d="M-2 0 Q-2 -5 0 -6 Q2 -5 2 0Z" fill="#fff4e0"/><path filter="url(#pS)" d="M-6 -5 Q0 -12 6 -5 Q0 -3 -6 -5Z" fill="url(#r-magenta)"/>`) +
         at(92, 36, `<path d="M-2 0 Q-2 -5 0 -6 Q2 -5 2 0Z" fill="#fff4e0"/><path filter="url(#pS)" d="M-5 -5 Q0 -11 5 -5 Q0 -3 -5 -5Z" fill="url(#r-cyan)"/>`);
    return s + glint(26, 24, 3) + glint(78, 28, 2.4);
}
function pot(id) { return cached(`pot|${id}`, () => sprite(POT_VB, 112, 96, potBody(id))); }

/* ---------------- hanging ornaments (charms under the clouds) ---------------- */
const ORN_VB = '0 0 60 130';
const string = (to = 66) => `<path d="M30 0 Q33 ${to * .35} 29 ${to * .65} T30 ${to}" stroke="#3fa82e" stroke-width="2" fill="none"/>
    ${leaf(30, to * .3, -20, 9, 3.2)}${leaf(30, to * .55, -160, 8, 3)}`;
function ornamentBody(id) {
    switch (id) {
        case 'chime': {
            let t = `<path d="M30 0 V52" stroke="#c88a00" stroke-width="1.6"/><ellipse filter="url(#pM)" cx="30" cy="54" rx="18" ry="5" fill="url(#l-bark)"/>`;
            [[16, 70, 'cyan'], [23, 80, 'pink'], [30, 88, 'gold'], [37, 80, 'lilac'], [44, 70, 'cyan']].forEach(([x, len, c]) => {
                t += `<path d="M${x} 57 V${len - 18}" stroke="#a88a60" stroke-width=".8"/><rect filter="url(#pS)" x="${x - 2.6}" y="${len - 18}" width="5.2" height="22" rx="2.6" fill="url(#l-${c})"/>`;
            });
            t += `<path d="M30 57 V100" stroke="#a88a60" stroke-width=".8"/>` + at(30, 104, ball('red', 4.5)) +
                 `<path filter="url(#pS)" d="M24 110 L30 104 L36 110 L33 124 L27 124Z" fill="url(#l-red)"/>`;
            return t + glint(46, 60, 3);
        }
        case 'clover': return string(60) + at(30, 84, FL.clover('gold', 17));
        case 'pclover': return string(60) + at(30, 84, FL.clover('lilac', 17));
        case 'heart':
            return string(62) + at(30, 88, `<path filter="url(#pM)" d="M0 18 C-26 4 -22 -18 -10 -18 C-4 -18 0 -12 0 -8 C0 -12 4 -18 10 -18 C22 -18 26 4 0 18Z" fill="url(#r-pink)"/>`) +
                   at(30, 84, `<ellipse cx="-7" cy="-6" rx="5" ry="3" fill="#fff" opacity=".85" filter="url(#b1)"/>`) + glint(44, 74, 3.4) +
                   `<circle cx="30" cy="66" r="3" fill="none" stroke="url(#l-metal)" stroke-width="2"/>`;
        case 'star':
            return string(60) + at(30, 86, `<circle r="26" fill="url(#glow)"/>` + star5(19, 9, 'url(#r-gold)')) +
                   `<circle cx="25" cy="84" r="1.8" fill="#3a1d0a"/><circle cx="35" cy="84" r="1.8" fill="#3a1d0a"/><path d="M27 90 Q30 93 33 90" stroke="#3a1d0a" stroke-width="1" fill="none"/>` +
                   glint(50, 70, 3) + glint(10, 100, 2.4);
        case 'butterfly': {
            const w = (dx, dy, rx, ry, rot, c) => `<ellipse filter="url(#pS)" cx="${30 + dx}" cy="${84 + dy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${30 + dx} ${84 + dy})" fill="url(#r-${c})" opacity=".92"/>`;
            return string(64) + `<circle cx="30" cy="84" r="26" fill="url(#glowc)"/>` +
                   w(-12, -8, 12, 9, -30, 'cyan') + w(12, -8, 12, 9, 30, 'cyan') + w(-9, 8, 8, 6, 25, 'lilac') + w(9, 8, 8, 6, -25, 'lilac') +
                   `<ellipse filter="url(#pS)" cx="30" cy="84" rx="2.6" ry="12" fill="url(#l-purple)"/><path d="M29 72 q-4 -6 -7 -6 M31 72 q4 -6 7 -6" stroke="#4a0f96" stroke-width="1" fill="none"/>` + glint(46, 72, 3);
        }
        case 'lantern': {
            let r = `<rect filter="url(#pS)" x="22" y="58" width="16" height="6" rx="2" fill="url(#l-metal)"/>
                     <ellipse filter="url(#pM)" cx="30" cy="80" rx="17" ry="16" fill="url(#r-red)"/><ellipse cx="30" cy="80" rx="22" ry="20" fill="url(#glow)" opacity=".6"/>`;
            [-10, -4, 4, 10].forEach(x => { r += `<path d="M${30 + x} 66 Q${30 + x * 1.5} 80 ${30 + x} 94" stroke="#ffd84d" stroke-width=".8" fill="none" opacity=".8"/>`; });
            r += `<rect filter="url(#pS)" x="22" y="94" width="16" height="6" rx="2" fill="url(#l-metal)"/><path d="M27 100 L30 120 L33 100" fill="url(#l-gold)"/>`;
            return string(58) + r + glint(42, 72, 3);
        }
        case 'moon':
            return string(58) + `<circle cx="30" cy="86" r="28" fill="url(#glow)"/>` +
                   `<path filter="url(#pM)" d="M38 64 A22 22 0 1 0 44 104 A17 17 0 1 1 38 64Z" fill="url(#r-gold)"/>` +
                   `<path d="M22 86 q3 2 6 0" stroke="#3a1d0a" stroke-width="1.2" fill="none"/><ellipse cx="21" cy="92" rx="3" ry="1.8" fill="#ff8fb1"/>` + glint(48, 70, 3.4) + glint(46, 100, 2.4);
        case 'gem': {
            const fac = (pts, c) => `<polygon filter="url(#pS)" points="${pts}" fill="url(#l-${c})"/>`;
            return string(60) + `<circle cx="30" cy="86" r="26" fill="url(#glowc)"/>` +
                   fac('14,74 30,66 46,74 30,80', 'cyan') + fac('14,74 30,80 30,108', 'purple') + fac('46,74 30,80 30,108', 'pink') +
                   `<path d="M14 74 L30 108 L46 74 M30 66 L30 80" stroke="#fff" stroke-width=".8" opacity=".85" fill="none"/>` + glint(42, 70, 3.4);
        }
        case 'bell':
            return string(56) + `<path filter="url(#pS)" d="M22 60 Q30 54 38 60 L36 64 L24 64Z" fill="url(#r-red)"/>` +
                   `<path filter="url(#pM)" d="M14 98 C14 74 20 64 30 64 C40 64 46 74 46 98 Q30 104 14 98Z" fill="url(#l-metal)"/>` +
                   at(30, 102, ball('gold', 4)) + glint(40, 74, 3);
    }
    return '';
}
function ornament(id) { return cached(`orn|${id}`, () => sprite(ORN_VB, 60, 130, ornamentBody(id))); }

/* ---------------- little critters that live on the clouds ---------------- */
const PET_VB = '0 0 80 70';
function critterBody(kind) {
    const eye = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d1030"/><circle cx="${x - r * .35}" cy="${y - r * .4}" r="${r * .38}" fill="#fff"/>`;
    const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2" fill="#ff8fb1" opacity=".8" filter="url(#b1)"/>`;
    const shadow = `<ellipse cx="40" cy="66" rx="24" ry="4" fill="#2a1460" opacity=".3" filter="url(#b1)"/>`;
    const bird = (c, belly, crest) => shadow +
        (crest ? `<path filter="url(#pS)" d="M40 18 L36 6 L44 14 L46 4 L48 16Z" fill="url(#r-${c})"/>` : '') +
        `<path filter="url(#pM)" d="M58 44 L74 36 L70 48Z" fill="url(#l-${c})"/>
         <ellipse filter="url(#pL)" cx="42" cy="42" rx="22" ry="20" fill="url(#r-${c})"/>
         <ellipse filter="url(#pS)" cx="38" cy="50" rx="13" ry="10" fill="url(#r-${belly})"/>
         <path filter="url(#pS)" d="M48 38 Q60 40 58 54 Q50 52 46 44Z" fill="url(#l-${c})"/>
         <path filter="url(#pS)" d="M20 36 L10 38 L20 42Z" fill="url(#r-orange)"/>` + eye(29, 34) + blush(28, 42) +
        `<path d="M36 62 v4 M44 62 v4" stroke="#e08a2a" stroke-width="2" stroke-linecap="round"/>`;
    switch (kind) {
        case 'bluebird': return bird('blue', 'white', false);
        case 'canary':   return bird('yellow', 'white', false);
        case 'cardinal': return bird('red', 'peach', true);
        case 'squirrel':
            return shadow + `<path filter="url(#pL)" d="M50 58 C74 58 80 30 66 16 C56 6 44 14 52 24 C60 32 56 44 48 46Z" fill="url(#r-orange)"/>
                <path d="M66 18 C60 12 54 16 56 22" stroke="#fff3d6" stroke-width="3" fill="none" opacity=".8"/>
                <ellipse filter="url(#pL)" cx="36" cy="48" rx="16" ry="15" fill="url(#r-orange)"/>
                <ellipse filter="url(#pS)" cx="33" cy="52" rx="9" ry="9" fill="url(#r-white)"/>
                <circle filter="url(#pL)" cx="30" cy="30" r="13" fill="url(#r-orange)"/>
                <path filter="url(#pS)" d="M22 22 L20 10 L28 18Z M34 18 L38 8 L40 20Z" fill="url(#r-orange)"/>` + eye(26, 29) + eye(35, 29) + blush(22, 35) + blush(38, 35) +
                `<ellipse cx="30" cy="35" rx="2" ry="1.4" fill="#5a2f0c"/>` + at(28, 54, ball('brown', 4));
        case 'hen':
            return shadow + `<path filter="url(#pM)" d="M60 40 Q74 26 70 46 Q66 52 58 50Z" fill="url(#l-gold)"/>
                <ellipse filter="url(#pL)" cx="40" cy="46" rx="24" ry="18" fill="url(#r-gold)"/>
                <path filter="url(#pS)" d="M40 46 Q50 38 60 48 Q50 56 40 46Z" fill="url(#l-gold)"/>
                <circle filter="url(#pL)" cx="24" cy="30" r="11" fill="url(#r-gold)"/>
                <path filter="url(#pS)" d="M18 20 Q20 12 24 18 Q26 11 30 19Z" fill="url(#r-red)"/>
                <path filter="url(#pS)" d="M13 30 L6 32 L13 35Z" fill="url(#r-orange)"/><ellipse filter="url(#pS)" cx="15" cy="38" rx="2.4" ry="3.6" fill="url(#r-red)"/>` +
                eye(21, 28) + blush(20, 34) + glint(52, 34, 3) + glint(30, 50, 2.4);
        case 'bunny':
            return shadow + `<ellipse filter="url(#pM)" cx="30" cy="16" rx="5" ry="14" transform="rotate(-12 30 16)" fill="url(#r-white)"/><ellipse filter="url(#pM)" cx="42" cy="15" rx="5" ry="14" transform="rotate(10 42 15)" fill="url(#r-white)"/>
                <ellipse cx="30" cy="17" rx="2" ry="9" transform="rotate(-12 30 17)" fill="#ffc0d6"/><ellipse cx="42" cy="16" rx="2" ry="9" transform="rotate(10 42 16)" fill="#ffc0d6"/>
                <ellipse filter="url(#pL)" cx="40" cy="50" rx="20" ry="16" fill="url(#r-white)"/><circle filter="url(#pS)" cx="60" cy="52" r="6" fill="url(#r-white)"/>
                <circle filter="url(#pL)" cx="36" cy="34" r="13" fill="url(#r-white)"/>` + eye(31, 33) + eye(41, 33) + blush(27, 39) + blush(45, 39) +
                `<path d="M34 39 q2 2 4 0" stroke="#c94a7e" stroke-width="1.2" fill="none"/>`;
    }
    return '';
}
function critter(kind) { return cached(`pet|${kind}`, () => sprite(PET_VB, 80, 70, critterBody(kind))); }

/* ---------------- cloud floors (drawn to their pixel size) ---------------- */
const CLOUD_THEMES = [
    ['#ffffff', '#ece8ff', '#a99ef0'],   // cotton
    ['#fffaf4', '#ffdcc9', '#e8957a'],   // peach
    ['#fefbff', '#e6d6ff', '#9a7ce6'],   // lilac
    ['#f8fffc', '#cff6e6', '#6cc4a4'],   // mint
    ['#fffef4', '#ffefb0', '#e0a830'],   // golden
    ['#fffaff', '#ffd9f2', '#a78cff'],   // rainbow
];
function cloudDeck(W, H, ti, night) {
    W = Math.max(50, Math.round(W)); H = Math.max(40, Math.round(H));
    return cached(`cloud2|${W}|${H}|${ti}|${night ? 1 : 0}`, () => {
        const th = CLOUD_THEMES[ti] || CLOUD_THEMES[0];
        const sc = Math.min(1, W / 900), k = Math.max(sc, .55);
        const g = `<linearGradient id="cg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">${stops([[0, '#ffffff'], [.35, th[0]], [.62, th[1]], [1, th[2]]])}</linearGradient>`;
        const top = H * .24, bodyB = H * .72;
        let shapes = '';
        const nb = Math.max(6, Math.round(W / (90 * k)));
        for (let i = 0; i <= nb; i++) {
            const x = W * .04 + i * (W * .92 / nb), r = H * (.18 + (i % 3) * .035), y = bodyB + (i % 2 ? H * .03 : -H * .02);
            shapes += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
        }
        shapes += `<path d="M${f(W * .03)} ${f(H * .5)} C${f(W * .0)} ${f(top)} ${f(W * .1)} ${f(top - H * .05)} ${f(W * .2)} ${f(top)} L${f(W * .8)} ${f(top)} C${f(W * .9)} ${f(top - H * .05)} ${f(W)} ${f(top)} ${f(W * .97)} ${f(H * .5)} C${f(W)} ${f(H * .72)} ${f(W * .9)} ${f(bodyB + H * .06)} ${f(W * .5)} ${f(bodyB + H * .06)} C${f(W * .1)} ${f(bodyB + H * .06)} 0 ${f(H * .72)} ${f(W * .03)} ${f(H * .5)}Z"/>`;
        const nt = Math.max(7, Math.round(W / (55 * k)));
        for (let i = 0; i <= nt; i++) {
            const t = i / nt, x = W * .05 + t * W * .9, y = top - Math.sin(Math.PI * t) * H * .06 + (i % 2) * H * .02, r = H * (.1 + (i % 3) * .025);
            shapes += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
        }
        // side lumps for a rounder, fluffier silhouette
        [[.02, .52, .17], [.98, .52, .17], [.08, .36, .14], [.92, .36, .14]].forEach(([x, y, r]) => { shapes += `<circle cx="${f(x * W)}" cy="${f(y * H)}" r="${f(r * H)}"/>`; });

        let s = `<defs>${g}</defs>`;
        s += `<ellipse cx="${f(W / 2)}" cy="${f(H * .95)}" rx="${f(W * .44)}" ry="${f(H * .1)}" fill="#2a1460" opacity=".25" filter="url(#b4)"/>`;
        s += `<g filter="url(#b4)" fill="#ffffff" opacity=".8">${shapes}</g>`;
        s += `<g filter="url(#pC)" fill="url(#cg)">${shapes}</g>`;
        s += `<g filter="url(#b2)" fill="#ffffff" opacity=".35">${shapes.replace(/r="([\d.]+)"/g, (m, r) => `r="${f(r * .55)}"`)}</g>`;
        // inner swirls (soft shading + bright edge)
        const sw = (x, y, r) => `<path d="M${f(x)} ${f(y)} a${f(r * .3)} ${f(r * .3)} 0 1 1 ${f(r * .5)} ${f(r * .2)} a${f(r * .6)} ${f(r * .6)} 0 1 1 ${f(-r * 1.1)} ${f(-r * .2)} a${f(r)} ${f(r)} 0 1 1 ${f(r * 1.9)} ${f(-r * .1)}" fill="none" stroke="${th[2]}" stroke-width="${f(5 * k)}" stroke-linecap="round" opacity=".45" filter="url(#b1)"/>
            <path d="M${f(x - 1)} ${f(y - 2)} a${f(r * .3)} ${f(r * .3)} 0 1 1 ${f(r * .5)} ${f(r * .2)} a${f(r * .6)} ${f(r * .6)} 0 1 1 ${f(-r * 1.1)} ${f(-r * .2)} a${f(r)} ${f(r)} 0 1 1 ${f(r * 1.9)} ${f(-r * .1)}" fill="none" stroke="#fff" stroke-width="${f(2.4 * k)}" stroke-linecap="round" opacity=".95"/>`;
        const sr = H * .075;
        s += sw(W * .1, H * .6, sr) + sw(W * .88, H * .58, sr) + sw(W * .5, H * .82, sr * .9) + sw(W * .3, H * .86, sr * .7) + sw(W * .7, H * .86, sr * .7);
        // soft glowing top where the pots stand
        s += `<ellipse cx="${f(W / 2)}" cy="${f(top + H * .1)}" rx="${f(W * .44)}" ry="${f(H * .12)}" fill="#fff" opacity=".7" filter="url(#b4)"/>`;
        // vines along the front
        let vp = `M${f(W * .04)} ${f(H * .66)}`;
        const nv = Math.max(4, Math.round(W / 120));
        for (let i = 1; i <= nv; i++) { const x = W * .04 + i * (W * .92 / nv); vp += ` Q${f(x - W * .46 / nv)} ${f(H * (i % 2 ? .76 : .6))} ${f(x)} ${f(H * .68)}`; }
        s += `<g filter="url(#pS)"><path d="${vp}" fill="none" stroke="#1d6a1a" stroke-width="${f(5 * k)}" stroke-linecap="round"/><path d="${vp}" fill="none" stroke="#5ccf3f" stroke-width="${f(3 * k)}" stroke-linecap="round"/></g>`;
        for (let i = 0; i < nv * 2; i++) {
            const x = W * .06 + i * (W * .88 / (nv * 2)), y = H * (.67 + (i % 2 ? .05 : -.02));
            s += leaf(x, y, i % 2 ? 30 : -150, 15 * k, 6 * k, i % 3 ? 'url(#l-leaf)' : 'url(#l-leaf2)');
            if (i % 3 === 1) s += curl(x, y, 11 * k, i % 2);
        }
        // sparkles
        for (let i = 0; i < Math.round(W / 70); i++) s += glint(W * (.05 + ((i * 0.618) % 1) * .9), H * (.35 + ((i * 0.37) % 1) * .45), (2 + (i % 3)) * k);
        return sprite(`0 0 ${W} ${H}`, W, H, s);
    });
}

/* ---------------- the giant beanstalk: three twisting stalks ---------------- */
function beanstalk(W, H) {
    W = Math.round(W); H = Math.round(H);
    return cached(`bean2|${W}|${H}`, () => {
        const s = W / 170, cx = W * .5, amp = W * .17, per = 230 * s, sw = W * .25;
        const strand = ph => { let d = ''; for (let y = H + 20; y >= 24; y -= 6) { const x = cx + amp * Math.sin(y / per * Math.PI + ph); d += (d ? ' L' : 'M') + f(x) + ' ' + f(y); } return d; };
        const xAt = (y, ph = 0) => cx + amp * Math.sin(y / per * Math.PI + ph);
        const d0 = strand(0), d1 = strand(2.1), d2 = strand(4.2);
        let body = `<g filter="url(#pT)">
              <path d="${d1}" stroke="#2c8a2a" stroke-width="${f(sw * .78)}" fill="none" stroke-linecap="round"/>
              <path d="${d2}" stroke="#38a032" stroke-width="${f(sw * .84)}" fill="none" stroke-linecap="round"/></g>
            <g filter="url(#pT)"><path d="${d0}" stroke="#4cc23a" stroke-width="${f(sw)}" fill="none" stroke-linecap="round"/></g>
            <path d="${d0}" stroke="#e2ffb8" stroke-width="${f(sw * .16)}" fill="none" stroke-linecap="round" opacity=".6" transform="translate(${f(-sw * .22)} 0)" filter="url(#b2)"/>
            <path d="${d1}" stroke="#c8ff9a" stroke-width="${f(sw * .1)}" fill="none" stroke-linecap="round" opacity=".45" transform="translate(${f(-sw * .18)} 0)" filter="url(#b1)"/>`;
        let leaves = '', i = 0;
        for (let y = H - 60 * s; y > 80; y -= 105 * s, i++) {
            const side = i % 2, x = xAt(y) + (side ? 1 : -1) * sw * .35;
            const big = 52 * s * (i % 3 === 0 ? 1.15 : 1);
            leaves += heartLeaf(x, y, side ? 58 + (i % 3) * 6 : -58 - (i % 3) * 6, big, side ? 'url(#r-leaf)' : 'url(#r-leaf2)');
            if (i % 2 === 0) leaves += heartLeaf(x + (side ? -1 : 1) * sw * .3, y - 34 * s, side ? -40 : 40, 26 * s, 'url(#r-leaf)');
            leaves += curl(xAt(y - 50 * s, 2.1) + (side ? -1 : 1) * sw * .4, y - 50 * s, 22 * s, !side, '#3fa82e');
            if (i % 3 === 1) {   // a hanging bean pod
                const px = xAt(y - 20 * s) + (side ? -1 : 1) * sw * .5, py = y - 20 * s;
                leaves += `<path d="M${f(px)} ${f(py)} q${f((side ? -1 : 1) * 6 * s)} ${f(8 * s)} ${f((side ? -1 : 1) * 4 * s)} ${f(16 * s)}" stroke="#3fa82e" stroke-width="${f(2 * s)}" fill="none"/>` +
                          at(px + (side ? -1 : 1) * 4 * s, py + 30 * s, `<path filter="url(#pM)" d="M0 ${f(-16 * s)} C${f(9 * s)} ${f(-12 * s)} ${f(9 * s)} ${f(12 * s)} 0 ${f(18 * s)} C${f(-9 * s)} ${f(12 * s)} ${f(-9 * s)} ${f(-12 * s)} 0 ${f(-16 * s)}Z" fill="url(#r-lime)"/>` + hl(6 * s), side ? 12 : -12);
            }
            if (i % 3 === 2) leaves += at(xAt(y + 30 * s, 4.2), y + 30 * s, FL.blossom(i % 2 ? 'lpink' : 'white', 8 * s));
            if (i % 2 === 1) leaves += glint(x + (side ? 1 : -1) * 28 * s, y - 20 * s, 4 * s);
        }
        // a crown of leaves at the very top
        const topX = xAt(30);
        leaves += heartLeaf(topX - 6 * s, 50, -40, 40 * s, 'url(#r-leaf)') + heartLeaf(topX + 6 * s, 50, 40, 38 * s, 'url(#r-leaf2)') + heartLeaf(topX, 46, 0, 30 * s, 'url(#r-leaf)');
        return sprite(`0 0 ${W} ${H}`, W, H, body + leaves);
    });
}

/* ---------------- background clouds ---------------- */
function bgCloud(w, h, night) {
    return cached(`bg2|${w}|${h}|${night ? 1 : 0}`, () => {
        const c1 = night ? '#e6dcff' : '#ffffff', c2 = night ? '#7d6cd0' : '#cfe0ff';
        const blobs = [[.2, .62, .2], [.38, .45, .28], [.58, .5, .25], [.76, .6, .2], [.5, .7, .22], [.3, .72, .18], [.7, .74, .18]]
            .map(([x, y, r]) => `<circle cx="${f(x * w)}" cy="${f(y * h)}" r="${f(r * w * .6)}"/>`).join('');
        let s = `<defs><linearGradient id="bgg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${h}">${stops([[0, c1], [1, c2]])}</linearGradient></defs>
            <g filter="url(#b4)" fill="${c1}" opacity=".7">${blobs}</g><g filter="url(#pC)" fill="url(#bgg)">${blobs}</g>`;
        s += `<path d="M${f(w * .62)} ${f(h * .6)} a${f(w * .04)} ${f(w * .04)} 0 1 1 ${f(w * .06)} ${f(h * .03)} a${f(w * .08)} ${f(w * .08)} 0 1 1 ${f(-w * .15)} ${f(-h * .03)}" fill="none" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/>`;
        s += `<path d="M${f(w * .35)} ${f(h * .55)} a${f(w * .03)} ${f(w * .03)} 0 1 1 ${f(w * .05)} ${f(h * .02)} a${f(w * .06)} ${f(w * .06)} 0 1 1 ${f(-w * .11)} ${f(-h * .02)}" fill="none" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/>`;
        return sprite(`0 0 ${w} ${h}`, w, h, s);
    });
}

/* ---------------- little status icons (inline, use page gradients) ---------------- */
const ICON = {
    water: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 C12 2 4.5 11 4.5 15.5 A7.5 7.5 0 0 0 19.5 15.5 C19.5 11 12 2 12 2Z" fill="url(#r-blue)" stroke="#16309a" stroke-width=".8"/><ellipse cx="9.2" cy="14.5" rx="1.8" ry="3" fill="#fff" opacity=".85"/></svg>`,
    bug: `<svg viewBox="0 0 28 24" aria-hidden="true"><circle cx="5" cy="16" r="4" fill="url(#r-lime)"/><circle cx="10.5" cy="15" r="4.5" fill="url(#r-green)"/><circle cx="16" cy="15.5" r="4.5" fill="url(#r-lime)"/>
          <circle cx="21.5" cy="12" r="5.5" fill="url(#r-green)"/><circle cx="20" cy="11" r="1.3" fill="#1d1030"/><circle cx="23.5" cy="11" r="1.3" fill="#1d1030"/><path d="M20.5 14.5 q1.2 1 2.4 0" stroke="#1d1030" stroke-width=".9" fill="none"/>
          <path d="M20 7 l-1.5 -4 M23 7 l1.5 -4" stroke="#1d1030" stroke-width="1"/><circle cx="18.5" cy="3" r="1.1" fill="#ff7fa6"/><circle cx="24.5" cy="3" r="1.1" fill="#ff7fa6"/></svg>`,
};

const kit = { sprite, at, leaf, heartLeaf, glint, ball, curl, stem, star5, stops, f, cached, hl, critter };
return { defs, pot, plant, ornament, critter, cloudDeck, beanstalk, bgCloud, ICON, SPEC, CLOUD_THEMES, kit };
})();
