// VisualAssets.js
// プロシージャルSVGによる弾・魔法陣・エフェクト・東方風背景タイルの生成とテクスチャキャッシュ

export const ADD_BLEND = (typeof PIXI !== 'undefined')
    ? ((PIXI.VERSION && parseInt(PIXI.VERSION, 10) >= 8)
        ? 'add'
        : (PIXI.BLEND_MODES?.ADD ?? 'add'))
    : 'add';

export const BOSS_THEMES = Object.freeze([
    {
        // 0: EnemyType1 (紅・金・藍 - 一般的シューター)
        primaryColor: 0xff3355,
        secondaryColor: 0xffbb33,
        accentColor: 0x4488ff,
        spellBgTop: 0x1e050d,
        spellBgBottom: 0x090212,
        tileKey: 'spell_tile_0',
        defaultOrb: 'orb_red',
        defaultNeedle: 'needle_red',
        defaultStar: 'star_gold',
        defaultDiamond: 'diamond_red',
        defaultLaser: 'laser_red',
    },
    {
        // 1: EnemyType2 (シアン・マゼンタ・金 - ビーム＋音)
        primaryColor: 0x00e5ff,
        secondaryColor: 0xff33cc,
        accentColor: 0xffdd44,
        spellBgTop: 0x041626,
        spellBgBottom: 0x12041c,
        tileKey: 'spell_tile_1',
        defaultOrb: 'orb_cyan',
        defaultNeedle: 'needle_cyan',
        defaultStar: 'star_magenta',
        defaultDiamond: 'diamond_cyan',
        defaultLaser: 'laser_cyan',
    },
    {
        // 2: EnemyType3 (エメラルド・紫・橙 - 使役＋力学)
        primaryColor: 0x33ee88,
        secondaryColor: 0xaa55ff,
        accentColor: 0xff8833,
        spellBgTop: 0x051c12,
        spellBgBottom: 0x100520,
        tileKey: 'spell_tile_2',
        defaultOrb: 'orb_green',
        defaultNeedle: 'needle_green',
        defaultStar: 'star_purple',
        defaultDiamond: 'diamond_gold',
        defaultLaser: 'laser_gold',
    },
    {
        // 3: EnemyType4 (アクア・マゼンタ・金 - 幾何学)
        primaryColor: 0x33ddff,
        secondaryColor: 0xff44aa,
        accentColor: 0xffcc33,
        spellBgTop: 0x081329,
        spellBgBottom: 0x1d0618,
        tileKey: 'spell_tile_3',
        defaultOrb: 'orb_cyan',
        defaultNeedle: 'needle_magenta',
        defaultStar: 'star_gold',
        defaultDiamond: 'diamond_cyan',
        defaultLaser: 'laser_magenta',
    },
    {
        // 4: EnemyType5 (深紫・紅・銀 - 時間操作)
        primaryColor: 0x9944ff,
        secondaryColor: 0xff2244,
        accentColor: 0xcceeff,
        spellBgTop: 0x140626,
        spellBgBottom: 0x05020d,
        tileKey: 'spell_tile_4',
        defaultOrb: 'orb_purple',
        defaultNeedle: 'needle_purple',
        defaultStar: 'star_red',
        defaultDiamond: 'diamond_purple',
        defaultLaser: 'laser_red',
    },
    {
        // 5: EnemyType6 (コバルト・紅・シアン - 螺旋・加速)
        primaryColor: 0x3388ff,
        secondaryColor: 0xff3377,
        accentColor: 0x33ffee,
        spellBgTop: 0x040d29,
        spellBgBottom: 0x180412,
        tileKey: 'spell_tile_5',
        defaultOrb: 'orb_blue',
        defaultNeedle: 'needle_cyan',
        defaultStar: 'star_magenta',
        defaultDiamond: 'diamond_cyan',
        defaultLaser: 'laser_cyan',
    },
    {
        // 6: EnemyType7 (ネオンシアン・アンバー・ピンク - 反射・格子)
        primaryColor: 0x22eeff,
        secondaryColor: 0xffaa22,
        accentColor: 0xff4488,
        spellBgTop: 0x061922,
        spellBgBottom: 0x1b0b08,
        tileKey: 'spell_tile_6',
        defaultOrb: 'orb_cyan',
        defaultNeedle: 'needle_red',
        defaultStar: 'star_gold',
        defaultDiamond: 'diamond_cyan',
        defaultLaser: 'laser_cyan',
    },
]);

const PALETTES = Object.freeze({
    red:     { main: '#ff2b4d', mid: '#ff7788', glow: '#ff1133', dark: '#550011', tint: 0xff3355 },
    blue:    { main: '#2979ff', mid: '#72b4ff', glow: '#1555ff', dark: '#001a55', tint: 0x3388ff },
    purple:  { main: '#a844ff', mid: '#d08fff', glow: '#8822ee', dark: '#2a0055', tint: 0xaa44ff },
    gold:    { main: '#ffbb22', mid: '#ffe077', glow: '#ff9900', dark: '#553300', tint: 0xffcc33 },
    cyan:    { main: '#00e5ff', mid: '#88f4ff', glow: '#00b8e6', dark: '#003b4d', tint: 0x22eeff },
    green:   { main: '#22ee77', mid: '#88ffbb', glow: '#00cc55', dark: '#004422', tint: 0x33ee88 },
    magenta: { main: '#ff33cc', mid: '#ff8fe6', glow: '#ee11aa', dark: '#4d0038', tint: 0xff44cc },
});

function svgOrb(colorName) {
    const p = PALETTES[colorName];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="og_${colorName}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="36%" stop-color="#ffffff" stop-opacity="0.98"/>
      <stop offset="52%" stop-color="${p.mid}" stop-opacity="0.98"/>
      <stop offset="68%" stop-color="${p.main}" stop-opacity="0.95"/>
      <stop offset="82%" stop-color="${p.glow}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="60" fill="url(#og_${colorName})"/>
  <circle cx="64" cy="64" r="42" fill="none" stroke="${p.dark}" stroke-width="2" stroke-opacity="0.55"/>
  <circle cx="64" cy="64" r="39" fill="none" stroke="${p.main}" stroke-width="4.5"/>
  <circle cx="64" cy="64" r="24" fill="#ffffff" fill-opacity="0.96"/>
  <circle cx="57" cy="57" r="7" fill="#ffffff" fill-opacity="0.8"/>
</svg>`;
}

function svgBigOrb(colorName) {
    const p = PALETTES[colorName];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="bog_${colorName}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="32%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="${p.mid}" stop-opacity="0.9"/>
      <stop offset="74%" stop-color="${p.main}" stop-opacity="0.85"/>
      <stop offset="88%" stop-color="${p.glow}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="62" fill="url(#bog_${colorName})"/>
  <circle cx="64" cy="64" r="46" fill="none" stroke="${p.dark}" stroke-width="2.5" stroke-opacity="0.6"/>
  <circle cx="64" cy="64" r="43" fill="none" stroke="${p.main}" stroke-width="4"/>
  <circle cx="64" cy="64" r="34" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-opacity="0.7" stroke-dasharray="6 4"/>
  <polygon points="64,34 70,58 94,64 70,70 64,94 58,70 34,64 58,58" fill="#ffffff" fill-opacity="0.88"/>
  <circle cx="64" cy="64" r="20" fill="#ffffff"/>
</svg>`;
}

function svgNeedle(colorName) {
    const p = PALETTES[colorName];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="128" viewBox="0 0 64 128">
  <defs>
    <linearGradient id="ng_${colorName}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="40%" stop-color="${p.mid}" stop-opacity="0.95"/>
      <stop offset="85%" stop-color="${p.main}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
    </linearGradient>
    <filter id="nf_${colorName}" x="-35%" y="-15%" width="170%" height="130%">
      <feGaussianBlur stdDeviation="3.5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g filter="url(#nf_${colorName})">
    <path d="M32 8 C43 32 46 66 38 112 L32 120 L26 112 C18 66 21 32 32 8 Z" fill="url(#ng_${colorName})" stroke="${p.main}" stroke-width="2.2"/>
  </g>
  <path d="M32 18 C38 38 39 66 34 98 L32 104 L30 98 C25 66 26 38 32 18 Z" fill="#ffffff" fill-opacity="0.96"/>
</svg>`;
}

function svgStar(colorName) {
    const p = PALETTES[colorName];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <filter id="sf_${colorName}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <circle cx="64" cy="64" r="52" fill="${p.glow}" fill-opacity="0.18"/>
  <g filter="url(#sf_${colorName})">
    <polygon points="64,14 77,46 112,48 84,70 94,104 64,84 34,104 44,70 16,48 51,46"
             fill="${p.main}" stroke="${p.dark}" stroke-width="2.2" stroke-linejoin="round"/>
  </g>
  <polygon points="64,26 73,50 98,51 78,66 85,90 64,76 43,90 50,66 30,51 55,50"
           fill="#ffffff" fill-opacity="0.96" stroke="${p.mid}" stroke-width="1.5" stroke-linejoin="round"/>
</svg>`;
}

function svgDiamond(colorName) {
    const p = PALETTES[colorName];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="128" viewBox="0 0 96 128">
  <defs>
    <filter id="df_${colorName}" x="-30%" y="-20%" width="160%" height="140%">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g filter="url(#df_${colorName})">
    <polygon points="48,10 82,64 48,118 14,64" fill="${p.main}" stroke="${p.dark}" stroke-width="2.2" stroke-linejoin="round"/>
  </g>
  <polygon points="48,22 70,64 48,106 26,64" fill="${p.mid}" fill-opacity="0.9"/>
  <polygon points="48,32 60,64 48,96 36,64" fill="#ffffff" fill-opacity="0.96"/>
  <line x1="48" y1="16" x2="48" y2="112" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.7"/>
  <line x1="20" y1="64" x2="76" y2="64" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.5"/>
</svg>`;
}

function svgLaser(colorName) {
    const p = PALETTES[colorName];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="128" viewBox="0 0 64 128">
  <defs>
    <linearGradient id="lg_${colorName}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.glow}" stop-opacity="0"/>
      <stop offset="22%" stop-color="${p.main}" stop-opacity="0.88"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="78%" stop-color="${p.main}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="${p.glow}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="6" y="4" width="52" height="120" rx="26" fill="url(#lg_${colorName})"/>
  <rect x="21" y="10" width="22" height="108" rx="11" fill="#ffffff" fill-opacity="0.95"/>
</svg>`;
}

function svgPlayerMain() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="128" viewBox="0 0 64 128">
  <defs>
    <linearGradient id="pmg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="55%" stop-color="#7ce8ff" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#3399ff" stop-opacity="0.1"/>
    </linearGradient>
  </defs>
  <path d="M32 6 L48 34 L44 114 L32 122 L20 114 L16 34 Z" fill="url(#pmg)" stroke="#aaeeff" stroke-width="2"/>
  <path d="M32 14 L40 36 L37 104 L27 104 L24 36 Z" fill="#ffffff" fill-opacity="0.92"/>
  <line x1="22" y1="48" x2="42" y2="48" stroke="#3388ff" stroke-width="2" stroke-opacity="0.5"/>
</svg>`;
}

function svgPlayerSub() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <radialGradient id="psg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="48%" stop-color="#88ffdd" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#22ccaa" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="48" cy="48" r="44" fill="url(#psg)"/>
  <polygon points="48,12 58,38 84,48 58,58 48,84 38,58 12,48 38,38" fill="#ffffff" stroke="#55ffcc" stroke-width="2"/>
</svg>`;
}

function svgMagicCircleBoss() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff">
    <circle cx="128" cy="128" r="118" stroke-width="2.5" stroke-opacity="0.85"/>
    <circle cx="128" cy="128" r="108" stroke-width="1.5" stroke-opacity="0.6" stroke-dasharray="8 6"/>
    <circle cx="128" cy="128" r="88" stroke-width="2" stroke-opacity="0.75"/>
    <circle cx="128" cy="128" r="56" stroke-width="1.4" stroke-opacity="0.65"/>
    <polygon points="128,20 221,182 35,182" stroke-width="2" stroke-opacity="0.8"/>
    <polygon points="128,236 35,74 221,74" stroke-width="2" stroke-opacity="0.8"/>
    <polygon points="128,40 144,112 216,128 144,144 128,216 112,144 40,128 112,112" stroke-width="1.5" stroke-opacity="0.7"/>
    <circle cx="128" cy="20" r="6" stroke-width="1.6"/>
    <circle cx="221" cy="182" r="6" stroke-width="1.6"/>
    <circle cx="35" cy="182" r="6" stroke-width="1.6"/>
    <circle cx="128" cy="236" r="6" stroke-width="1.6"/>
    <circle cx="35" cy="74" r="6" stroke-width="1.6"/>
    <circle cx="221" cy="74" r="6" stroke-width="1.6"/>
  </g>
</svg>`;
}

function svgMagicCircleSpell() {
    let ticks = '';
    for (let i = 0; i < 24; i++) {
        const a = (i * 15) * Math.PI / 180;
        const r1 = 216;
        const r2 = (i % 2 === 0) ? 236 : 226;
        const x1 = (256 + r1 * Math.cos(a)).toFixed(1);
        const y1 = (256 + r1 * Math.sin(a)).toFixed(1);
        const x2 = (256 + r2 * Math.cos(a)).toFixed(1);
        const y2 = (256 + r2 * Math.sin(a)).toFixed(1);
        ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${i % 2 === 0 ? 2.2 : 1.2}" stroke-opacity="0.65"/>`;
    }
    const sqPts = (deg) => {
        const r = 186;
        const arr = [];
        for (let i = 0; i < 4; i++) {
            const a = (deg + i * 90) * Math.PI / 180;
            arr.push(`${(256 + r * Math.cos(a)).toFixed(1)},${(256 + r * Math.sin(a)).toFixed(1)}`);
        }
        return arr.join(' ');
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <g fill="none" stroke="#ffffff">
    <circle cx="256" cy="256" r="242" stroke-width="2.5" stroke-opacity="0.75"/>
    <circle cx="256" cy="256" r="214" stroke-width="1.8" stroke-opacity="0.65"/>
    <circle cx="256" cy="256" r="186" stroke-width="1.5" stroke-opacity="0.55" stroke-dasharray="10 8"/>
    <circle cx="256" cy="256" r="128" stroke-width="2" stroke-opacity="0.7"/>
    <circle cx="256" cy="256" r="76" stroke-width="1.4" stroke-opacity="0.6"/>
    ${ticks}
    <polygon points="${sqPts(0)}" stroke-width="1.8" stroke-opacity="0.65"/>
    <polygon points="${sqPts(30)}" stroke-width="1.8" stroke-opacity="0.65"/>
    <polygon points="256,42 441,363 71,363" stroke-width="1.6" stroke-opacity="0.55"/>
    <polygon points="256,470 71,149 441,149" stroke-width="1.6" stroke-opacity="0.55"/>
  </g>
</svg>`;
}

function svgMagicCirclePlayer() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#aeeeff">
    <circle cx="128" cy="128" r="114" stroke-width="2" stroke-opacity="0.85"/>
    <circle cx="128" cy="128" r="102" stroke-width="1.2" stroke-opacity="0.6" stroke-dasharray="5 7"/>
    <circle cx="128" cy="128" r="78" stroke-width="1.5" stroke-opacity="0.75"/>
    <polygon points="128,18 206,206 18,128 206,50" stroke-width="1.3" stroke-opacity="0.45"/>
    <polygon points="128,16 154,102 240,128 154,154 128,240 102,154 16,128 102,102" stroke-width="1.5" stroke-opacity="0.7"/>
  </g>
</svg>`;
}

function svgPlayerHitboxCore() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="phc" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="48%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="68%" stop-color="#ff2244" stop-opacity="0.95"/>
      <stop offset="88%" stop-color="#ff0033" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#ff0033" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="60" fill="url(#phc)"/>
  <circle cx="64" cy="64" r="42" fill="none" stroke="#ff2244" stroke-width="6"/>
  <circle cx="64" cy="64" r="32" fill="#ffffff" stroke="#ff8899" stroke-width="2"/>
  <circle cx="64" cy="64" r="46" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.85"/>
</svg>`;
}

function svgUltBarrier() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <radialGradient id="ubg" cx="50%" cy="50%" r="50%">
      <stop offset="60%" stop-color="#66eeff" stop-opacity="0"/>
      <stop offset="82%" stop-color="#ffdd55" stop-opacity="0.28"/>
      <stop offset="94%" stop-color="#ffffff" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#66eeff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="128" cy="128" r="122" fill="url(#ubg)"/>
  <g fill="none">
    <circle cx="128" cy="128" r="114" stroke="#ffdd55" stroke-width="3" stroke-opacity="0.9"/>
    <circle cx="128" cy="128" r="98" stroke="#66eeff" stroke-width="2" stroke-opacity="0.85" stroke-dasharray="12 6"/>
    <polygon points="128,18 206,50 238,128 206,206 128,238 50,206 18,128 50,50" stroke="#ffffff" stroke-width="1.8" stroke-opacity="0.75"/>
  </g>
</svg>`;
}

function svgWarningCircle() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff">
    <circle cx="128" cy="128" r="116" stroke-width="3" stroke-opacity="0.92"/>
    <circle cx="128" cy="128" r="102" stroke-width="1.6" stroke-opacity="0.7" stroke-dasharray="10 6"/>
    <circle cx="128" cy="128" r="76" stroke-width="2" stroke-opacity="0.8"/>
    <line x1="128" y1="6" x2="128" y2="34" stroke-width="2.5"/>
    <line x1="128" y1="222" x2="128" y2="250" stroke-width="2.5"/>
    <line x1="6" y1="128" x2="34" y2="128" stroke-width="2.5"/>
    <line x1="222" y1="128" x2="250" y2="128" stroke-width="2.5"/>
    <polygon points="128,26 216,179 40,179" stroke-width="1.4" stroke-opacity="0.55"/>
    <polygon points="128,230 40,77 216,77" stroke-width="1.4" stroke-opacity="0.55"/>
  </g>
</svg>`;
}

function svgWarningSpot() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <g fill="none" stroke="#ffffff">
    <circle cx="64" cy="64" r="52" stroke-width="3" stroke-opacity="0.95"/>
    <circle cx="64" cy="64" r="36" stroke-width="1.8" stroke-opacity="0.75" stroke-dasharray="6 4"/>
    <polygon points="64,12 76,52 116,64 76,76 64,116 52,76 12,64 52,52" stroke-width="2" stroke-opacity="0.9"/>
    <circle cx="64" cy="64" r="7" fill="#ffffff" fill-opacity="0.9"/>
  </g>
</svg>`;
}

function svgFxRing() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="fxrg" cx="50%" cy="50%" r="50%">
      <stop offset="62%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="80%" stop-color="#ffffff" stop-opacity="0.92"/>
      <stop offset="92%" stop-color="#ffffff" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="62" fill="url(#fxrg)"/>
</svg>`;
}

function svgFxSpark() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="fxspg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="46" fill="url(#fxspg)"/>
  <path d="M64 6 Q66 56 122 64 Q66 72 64 122 Q62 72 6 64 Q62 56 64 6 Z" fill="#ffffff"/>
</svg>`;
}

function svgFxFlare() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="fxfg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="35%" stop-color="#ffffff" stop-opacity="0.78"/>
      <stop offset="70%" stop-color="#ffffff" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="62" fill="url(#fxfg)"/>
</svg>`;
}

function svgBgStar() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="24" fill="#ffffff" fill-opacity="0.22"/>
  <path d="M32 6 Q33 30 58 32 Q33 34 32 58 Q31 34 6 32 Q31 30 32 6 Z" fill="#ffffff" fill-opacity="0.92"/>
</svg>`;
}

function svgSpellTile(idx) {
    switch (idx) {
        case 0: // 和柄麻の葉風格子
            return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.75">
    <path d="M0 0 L256 256 M256 0 L0 256 M128 0 L128 256 M0 128 L256 128"/>
    <path d="M128 0 L256 128 L128 256 L0 128 Z"/>
    <circle cx="128" cy="128" r="56" stroke-dasharray="8 6"/>
    <circle cx="0" cy="0" r="44"/><circle cx="256" cy="0" r="44"/>
    <circle cx="0" cy="256" r="44"/><circle cx="256" cy="256" r="44"/>
  </g>
</svg>`;
        case 1: // 音波リング格子
            return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.75">
    <circle cx="128" cy="128" r="36"/><circle cx="128" cy="128" r="76"/><circle cx="128" cy="128" r="116"/>
    <path d="M0 64 Q64 24 128 64 T256 64 M0 192 Q64 152 128 192 T256 192"/>
    <line x1="64" y1="0" x2="64" y2="256" stroke-opacity="0.4"/>
    <line x1="192" y1="0" x2="192" y2="256" stroke-opacity="0.4"/>
  </g>
</svg>`;
        case 2: // 天文軌道
            return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.75">
    <ellipse cx="128" cy="128" rx="110" ry="48" transform="rotate(30 128 128)"/>
    <ellipse cx="128" cy="128" rx="110" ry="48" transform="rotate(-30 128 128)"/>
    <circle cx="128" cy="128" r="88" stroke-dasharray="6 8"/>
    <circle cx="128" cy="128" r="18"/>
    <polygon points="128,8 136,24 120,24" fill="#ffffff" fill-opacity="0.5"/>
  </g>
</svg>`;
        case 3: // ペンローズ多角形
            return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.75">
    <polygon points="128,16 225,86 188,200 68,200 31,86"/>
    <polygon points="128,16 188,200 31,86 225,86 68,200"/>
    <polygon points="128,56 190,164 66,164"/>
    <rect x="0" y="0" width="256" height="256" stroke-opacity="0.35"/>
  </g>
</svg>`;
        case 4: // 時計歯車＆文字盤
            return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.75">
    <circle cx="128" cy="128" r="108"/>
    <circle cx="128" cy="128" r="90" stroke-dasharray="4 10"/>
    <circle cx="128" cy="128" r="44"/>
    <line x1="128" y1="20" x2="128" y2="236"/>
    <line x1="20" y1="128" x2="236" y2="128"/>
    <line x1="52" y1="52" x2="204" y2="204" stroke-opacity="0.45"/>
    <line x1="204" y1="52" x2="52" y2="204" stroke-opacity="0.45"/>
  </g>
</svg>`;
        case 5: // 銀河渦
            return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff" stroke-width="1.6" stroke-opacity="0.75">
    <path d="M128 128 C160 80 220 90 236 144 C248 190 200 240 144 240"/>
    <path d="M128 128 C96 176 36 166 20 112 C8 66 56 16 112 16"/>
    <path d="M128 128 C80 96 90 36 144 20 C190 8 240 56 240 112"/>
    <path d="M128 128 C176 160 166 220 112 236 C66 248 16 200 16 144"/>
    <circle cx="128" cy="128" r="32" stroke-dasharray="5 5"/>
  </g>
</svg>`;
        default: // 6: 結晶プリズム格子
            return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.75">
    <polygon points="128,0 256,64 256,192 128,256 0,192 0,64"/>
    <polygon points="128,36 220,82 220,174 128,220 36,174 36,82"/>
    <line x1="128" y1="0" x2="128" y2="256"/>
    <line x1="0" y1="64" x2="256" y2="192"/>
    <line x1="256" y1="64" x2="0" y2="192"/>
  </g>
</svg>`;
    }
}

export function buildSvgMap() {
    const map = {};
    const orbColors = ['red', 'blue', 'purple', 'gold', 'cyan', 'green', 'magenta'];
    for (const c of orbColors) {
        map[`orb_${c}`] = svgOrb(c);
    }
    const bigOrbColors = ['red', 'purple', 'gold', 'cyan'];
    for (const c of bigOrbColors) {
        map[`bigorb_${c}`] = svgBigOrb(c);
    }
    const needleColors = ['red', 'cyan', 'purple', 'gold', 'magenta', 'green'];
    for (const c of needleColors) {
        map[`needle_${c}`] = svgNeedle(c);
    }
    const starColors = ['gold', 'cyan', 'magenta', 'purple', 'red'];
    for (const c of starColors) {
        map[`star_${c}`] = svgStar(c);
    }
    const diamondColors = ['cyan', 'purple', 'red', 'gold', 'green', 'magenta'];
    for (const c of diamondColors) {
        map[`diamond_${c}`] = svgDiamond(c);
    }
    const laserColors = ['red', 'cyan', 'gold', 'magenta'];
    for (const c of laserColors) {
        map[`laser_${c}`] = svgLaser(c);
    }

    map.player_main = svgPlayerMain();
    map.player_sub = svgPlayerSub();
    map.magic_circle_boss = svgMagicCircleBoss();
    map.magic_circle_spell = svgMagicCircleSpell();
    map.magic_circle_player = svgMagicCirclePlayer();
    map.player_hitbox_core = svgPlayerHitboxCore();
    map.ult_barrier = svgUltBarrier();
    map.warning_circle = svgWarningCircle();
    map.warning_spot = svgWarningSpot();
    map.fx_ring = svgFxRing();
    map.fx_spark = svgFxSpark();
    map.fx_flare = svgFxFlare();
    map.bg_star = svgBgStar();

    for (let i = 0; i <= 6; i++) {
        map[`spell_tile_${i}`] = svgSpellTile(i);
    }
    return map;
}

const textureCache = new Map();
let preloadPromise = null;

function rasterizeSvgToTexture(svgText) {
    return new Promise((resolve) => {
        const wMatch = svgText.match(/\bwidth="(\d+)"/);
        const hMatch = svgText.match(/\bheight="(\d+)"/);
        const w = wMatch ? parseInt(wMatch[1], 10) : 128;
        const h = hMatch ? parseInt(hMatch[1], 10) : 128;

        const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, w, h);
                const texture = PIXI.Texture.from(canvas);
                resolve(texture);
            } catch (e) {
                console.warn('SVG rasterize failed:', e);
                resolve(null);
            } finally {
                URL.revokeObjectURL(url);
            }
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            resolve(null);
        };
        img.src = url;
    });
}

export async function preloadVisualAssets() {
    if (preloadPromise) return preloadPromise;
    preloadPromise = (async () => {
        const svgMap = buildSvgMap();
        const entries = Object.entries(svgMap);
        await Promise.all(entries.map(async ([key, svg]) => {
            const tex = await rasterizeSvgToTexture(svg);
            if (tex) {
                textureCache.set(key, tex);
            }
        }));
    })();
    return preloadPromise;
}

export function getVisualTexture(key) {
    return textureCache.get(key) || null;
}

function getTintForTextureKey(textureKey) {
    if (!textureKey) return 0xffffff;
    if (textureKey.startsWith('player_main')) return 0x66ddff;
    if (textureKey.startsWith('player_sub')) return 0x55ffcc;
    for (const [name, pal] of Object.entries(PALETTES)) {
        if (textureKey.endsWith(`_${name}`)) {
            return pal.tint;
        }
    }
    return 0xffffff;
}

export function getBulletVisualMeta(options = {}) {
    const isPlayer = Boolean(options.isPlayerBullet);
    const width = options.width || 10;
    const height = options.height || 10;
    const shape = options.shape || 'circle';
    let textureKey = options.bulletStyle || null;

    if (!textureKey) {
        if (isPlayer) {
            textureKey = width >= 14 ? 'player_main' : 'player_sub';
        } else if (options.BulletImageKey === 'BulletTypeA' || !options.BulletImageKey) {
            const theme = options.bossTheme || BOSS_THEMES[0];
            const aspect = Math.max(width, height) / Math.max(1, Math.min(width, height));
            if (Math.max(width, height) >= 48 && aspect < 2.0) {
                textureKey = `bigorb_${theme.defaultOrb.split('_')[1] || 'red'}`;
                if (!PALETTES[theme.defaultOrb.split('_')[1]] || !['red', 'purple', 'gold', 'cyan'].includes(theme.defaultOrb.split('_')[1])) {
                    textureKey = 'bigorb_red';
                }
            } else if (shape === 'rectangle' && aspect >= 1.8) {
                textureKey = theme.defaultLaser || 'laser_red';
            } else {
                textureKey = theme.defaultOrb || 'orb_red';
            }
        }
    }

    let visualScaleX = 1.42;
    let visualScaleY = 1.42;
    let rotateMode = 'fixed';
    let spinSpeed = 0;
    let alpha = options.globalAlpha !== undefined ? options.globalAlpha : 0.96;
    let blendAdd = false;

    if (textureKey === 'player_main') {
        visualScaleX = 1.25;
        visualScaleY = 2.15;
        rotateMode = 'velocity';
        alpha = 0.55;
        blendAdd = true;
    } else if (textureKey === 'player_sub') {
        visualScaleX = 1.5;
        visualScaleY = 1.5;
        rotateMode = 'spin';
        spinSpeed = 6.0;
        alpha = 0.48;
        blendAdd = true;
    } else if (textureKey && textureKey.startsWith('needle_')) {
        visualScaleX = 1.35;
        visualScaleY = 2.1;
        rotateMode = 'velocity';
    } else if (textureKey && textureKey.startsWith('laser_')) {
        visualScaleX = 1.55;
        visualScaleY = 1.15;
        rotateMode = options.orientation !== undefined ? 'fixed' : 'velocity';
        blendAdd = true;
    } else if (textureKey && textureKey.startsWith('star_')) {
        visualScaleX = 1.65;
        visualScaleY = 1.65;
        rotateMode = 'spin';
        spinSpeed = 3.8;
    } else if (textureKey && textureKey.startsWith('diamond_')) {
        visualScaleX = 1.35;
        visualScaleY = 1.75;
        rotateMode = 'velocity';
    } else if (textureKey && textureKey.startsWith('bigorb_')) {
        visualScaleX = 1.35;
        visualScaleY = 1.35;
        rotateMode = 'spin';
        spinSpeed = 0.9;
    } else if (textureKey && textureKey.startsWith('orb_')) {
        visualScaleX = 1.45;
        visualScaleY = 1.45;
        rotateMode = 'fixed';
    }

    return {
        textureKey,
        visualScaleX,
        visualScaleY,
        rotateMode,
        spinSpeed,
        alpha,
        blendAdd,
        fxTint: getTintForTextureKey(textureKey),
    };
}
