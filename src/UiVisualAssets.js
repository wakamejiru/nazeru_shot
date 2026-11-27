// UiVisualAssets.js
// 東方・幻想和風UI用のプロシージャルSVGテクスチャおよび画面メタデータ管理

export const DIFFICULTY_METADATA = Object.freeze([
    {
        id: 'easy_button',
        label: 'Easy',
        level: 0,
        jpTitle: '初級・静夜',
        badge: 'BEGINNER',
        stars: 1,
        accentColor: 0x3399ff,
        accentHex: '#3399ff',
        crestKey: 'ui_diff_crest_0',
        hpMult: '×0.4',
        density: '穏やか (×1.0)',
        phases: '2段階',
        description: '最も攻撃が少なく、穏やかな難易度です.',
    },
    {
        id: 'normal_button',
        label: 'Normal',
        level: 1,
        jpTitle: '中級・紅霧',
        badge: 'STANDARD',
        stars: 2,
        accentColor: 0x22cc77,
        accentHex: '#22cc77',
        crestKey: 'ui_diff_crest_1',
        hpMult: '×1.0',
        density: '標準 (×1.5)',
        phases: '2〜3段階',
        description: '標準的な難易度です。\nEazyModeが許されるのはSTG未経験者までだよね～ww',
    },
    {
        id: 'hard_button',
        label: 'Hard',
        level: 2,
        jpTitle: '上級・紅蓮',
        badge: 'VETERAN',
        stars: 4,
        accentColor: 0xff4455,
        accentHex: '#ff4455',
        crestKey: 'ui_diff_crest_2',
        hpMult: '×1.6',
        density: '激しい (×2.0)',
        phases: '3段階',
        description: '割と自慢できる難易度です。演出を愉しむ余裕など要らないね。',
    },
    {
        id: 'lunactic_button',
        label: 'Lunatic',
        level: 3,
        jpTitle: '最上級・狂月',
        badge: 'EXTREME',
        stars: 5,
        accentColor: 0xaa55ff,
        accentHex: '#aa55ff',
        crestKey: 'ui_diff_crest_3',
        hpMult: '×2.2',
        density: '極限 (×2.5)',
        phases: '3〜4段階',
        description: 'いつもの難易度です。意味が分からなければ遊ばない。',
    },
    {
        id: 'back_button',
        label: 'Back',
        level: -1,
        jpTitle: '表題へ帰還',
        badge: 'RETURN',
        stars: 0,
        accentColor: 0xc9a96e,
        accentHex: '#c9a96e',
        crestKey: 'ui_diff_crest_back',
        hpMult: '—',
        density: '—',
        phases: '—',
        description: 'タイトル画面に戻ります。',
    },
]);

export const CHARA_METADATA = Object.freeze([
    {
        index: 0,
        code: 'TYPE 1 — 仮面の巫女',
        name: '巫女・零式',
        enName: 'Kamen no Miko',
        usePortraitKey: 'CharaSelect1',
        svgKey: null,
        accentColor: 0xe84d3d,
        accentHex: '#e84d3d',
        statusLabel: '実装済・主力機体',
        isPrototype: false,
        tagline: '紅月の鳥居を守る仮面の巫女。3WAY拡散と追尾弾の安定型。',
    },
    {
        index: 1,
        code: 'TYPE 2 — 蒼符の陰陽師',
        name: '陰陽師・蒼符',
        enName: 'Onmyoji Soufu',
        usePortraitKey: null,
        svgKey: 'ui_chara_silhouette_1',
        accentColor: 0x44aaff,
        accentHex: '#44aaff',
        statusLabel: '試作枠（Type 1 機体仕様で出撃）',
        isPrototype: true,
        tagline: '式神と蒼き護符を操る陰陽道の名手。静謐なる結界で弾幕を祓う。',
    },
    {
        index: 2,
        code: 'TYPE 3 — 宵月の星詠み',
        name: '星詠み・宵月',
        enName: 'Hoshiyomi Yoitsuki',
        usePortraitKey: null,
        svgKey: 'ui_chara_silhouette_2',
        accentColor: 0xbb77ff,
        accentHex: '#bb77ff',
        statusLabel: '試作枠（Type 1 機体仕様で出撃）',
        isPrototype: true,
        tagline: '禁書と星辰の魔導を紡ぐ夜の賢者。月影に煌めく星弾を放つ。',
    },
    {
        index: 3,
        code: 'TYPE 4 — 雪風の抜刀剣士',
        name: '蒼刃・雪風',
        enName: 'Soujin Yukikaze',
        usePortraitKey: null,
        svgKey: 'ui_chara_silhouette_3',
        accentColor: 0x44ddaa,
        accentHex: '#44ddaa',
        statusLabel: '試作枠（Type 1 機体仕様で出撃）',
        isPrototype: true,
        tagline: '寒風を切り裂く双刀の使い手。舞い散る雪華のごとき鋭利な一閃。',
    },
    {
        index: 4,
        code: 'TYPE 5 — 紅月の銀弓手',
        name: '月兎・銀弓',
        enName: 'Getto Ginkyuu',
        usePortraitKey: null,
        svgKey: 'ui_chara_silhouette_4',
        accentColor: 0xffcc55,
        accentHex: '#ffcc55',
        statusLabel: '試作枠（Type 1 機体仕様で出撃）',
        isPrototype: true,
        tagline: '月都より遣わされし白銀の弓手。狂気と調和の弦音で貫く。',
    },
]);

function generateStarfield(prefix, count, width, height, maxY) {
    let out = '';
    for (let i = 0; i < count; i++) {
        const seed = (i + 1) * 97;
        const x = ((seed * 173 + 41) % (width - 40)) + 20;
        const y = ((seed * 251 + 73) % maxY) + 18;
        const r = (i % 5 === 0) ? 2.5 : ((i % 2 === 0) ? 1.6 : 1.0);
        const col = (i % 4 === 0) ? '#ffe4a3' : ((i % 7 === 0) ? '#ffb6c8' : '#ffffff');
        const op = (i % 3 === 0) ? 0.8 : 0.42;
        out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity="${op}"/>`;
    }
    return `<!-- ${prefix} stars -->${out}`;
}

function generateSakuraScatter(count, xMin, xMax, yMin, yMax, seedOffset = 0) {
    let out = '';
    const spanX = Math.max(10, xMax - xMin);
    const spanY = Math.max(10, yMax - yMin);
    for (let i = 0; i < count; i++) {
        const k = i + 1 + seedOffset;
        const x = xMin + ((k * 199 + 53) % spanX);
        const y = yMin + ((k * 277 + 29) % spanY);
        const rot = (k * 43) % 360;
        const sc = (0.7 + ((k % 4) * 0.25)).toFixed(2);
        const op = (0.22 + ((k % 3) * 0.14)).toFixed(2);
        out += `<path d="M0,-8 Q6,-2 5,6 Q0,10 -5,6 Q-6,-2 0,-8 Z" fill="#ffb8d2" fill-opacity="${op}" transform="translate(${x},${y}) rotate(${rot}) scale(${sc})"/>`;
    }
    return out;
}

function svgTitleBg() {
    const stars = generateStarfield('title', 95, 1920, 1080, 740);
    const petals = generateSakuraScatter(26, 60, 1840, 90, 960, 11);

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="tbg_sky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#190517"/>
      <stop offset="40%" stop-color="#120720"/>
      <stop offset="78%" stop-color="#090718"/>
      <stop offset="100%" stop-color="#060410"/>
    </linearGradient>
    <radialGradient id="tbg_moon_halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ff556d" stop-opacity="0.72"/>
      <stop offset="45%" stop-color="#c9283e" stop-opacity="0.34"/>
      <stop offset="80%" stop-color="#5a0c26" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#120720" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tbg_moon_disc" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff0e8"/>
      <stop offset="48%" stop-color="#ff8a9b"/>
      <stop offset="100%" stop-color="#c9283e"/>
    </linearGradient>
    <linearGradient id="tbg_ridge_far" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#281130" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0a0616"/>
    </linearGradient>
    <linearGradient id="tbg_ridge_near" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1b091e"/>
      <stop offset="100%" stop-color="#070410"/>
    </linearGradient>
    <linearGradient id="tbg_right_vignette" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#070410" stop-opacity="0"/>
      <stop offset="52%" stop-color="#070410" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#06030d" stop-opacity="0.78"/>
    </linearGradient>
    <radialGradient id="tbg_lantern_glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffd884" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#e84d3d" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#e84d3d" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect x="0" y="0" width="1920" height="1080" fill="url(#tbg_sky)"/>
  ${stars}

  <!-- Crimson Moon & Faint Shrine Halo -->
  <circle cx="560" cy="410" r="460" fill="url(#tbg_moon_halo)"/>
  <circle cx="560" cy="410" r="218" fill="url(#tbg_moon_disc)" fill-opacity="0.9"/>
  <circle cx="560" cy="410" r="268" fill="none" stroke="#ffd884" stroke-width="1.5" stroke-opacity="0.28" stroke-dasharray="16 10"/>
  <circle cx="560" cy="410" r="326" fill="none" stroke="#ff7a8a" stroke-width="1.2" stroke-opacity="0.22" stroke-dasharray="6 12"/>

  <!-- Subtle Shrine Cloud Bands -->
  <g fill="#260922" fill-opacity="0.58">
    <path d="M120 330 Q210 290 315 322 Q390 298 465 332 Q350 350 135 344 Z"/>
    <path d="M720 495 Q815 458 920 488 Q1010 468 1090 498 Q960 518 730 508 Z"/>
  </g>

  <!-- Distant & Foreground Mountain Ridges -->
  <path d="M0,780 Q240,680 510,745 Q790,655 1110,760 Q1450,695 1920,785 L1920,1080 L0,1080 Z" fill="url(#tbg_ridge_far)"/>
  <path d="M0,860 Q310,790 620,845 Q960,775 1330,855 Q1650,805 1920,865 L1920,1080 L0,1080 Z" fill="url(#tbg_ridge_near)"/>

  <!-- Vermilion Torii Silhouette on Hill Crest -->
  <g transform="translate(260, 560)" opacity="0.9">
    <path d="M-215,18 Q0,-12 215,18 L200,40 Q0,18 -200,40 Z" fill="#8f1e24" stroke="#e6c37a" stroke-width="1.5" stroke-opacity="0.5"/>
    <rect x="-175" y="46" width="350" height="16" rx="4" fill="#6f161c"/>
    <rect x="-132" y="34" width="26" height="280" fill="#521017"/>
    <rect x="106" y="34" width="26" height="280" fill="#521017"/>
    <rect x="-14" y="20" width="28" height="32" fill="#3b0c12"/>
    <rect x="-126" y="314" width="14" height="8" fill="#e6c37a" fill-opacity="0.55"/>
    <rect x="112" y="314" width="14" height="8" fill="#e6c37a" fill-opacity="0.55"/>
  </g>

  <!-- Glowing Stone Lanterns along Approach -->
  <g transform="translate(105, 765)">
    <circle cx="0" cy="-16" r="46" fill="url(#tbg_lantern_glow)"/>
    <rect x="-14" y="0" width="28" height="90" fill="#21122a"/>
    <rect x="-22" y="-34" width="44" height="34" rx="4" fill="#2c1936" stroke="#e6c37a" stroke-opacity="0.5" stroke-width="1.2"/>
    <rect x="-10" y="-26" width="20" height="18" fill="#ffd884" fill-opacity="0.92"/>
    <polygon points="-32,-34 0,-54 32,-34" fill="#3a2042"/>
  </g>
  <g transform="translate(475, 790) scale(0.78)">
    <circle cx="0" cy="-16" r="44" fill="url(#tbg_lantern_glow)"/>
    <rect x="-14" y="0" width="28" height="90" fill="#21122a"/>
    <rect x="-22" y="-34" width="44" height="34" rx="4" fill="#2c1936" stroke="#e6c37a" stroke-opacity="0.5" stroke-width="1.2"/>
    <rect x="-10" y="-26" width="20" height="18" fill="#ffd884" fill-opacity="0.92"/>
    <polygon points="-32,-34 0,-54 32,-34" fill="#3a2042"/>
  </g>

  <!-- Sakura Branches Silhouette Top Left -->
  <g stroke="#2a0f28" stroke-linecap="round" fill="none">
    <path d="M-20,60 Q160,115 350,80 Q470,58 585,95" stroke-width="8"/>
    <path d="M180,96 Q240,145 310,160" stroke-width="5"/>
  </g>
  <g fill="#ff9ec2" fill-opacity="0.48">
    <circle cx="150" cy="88" r="14"/>
    <circle cx="245" cy="94" r="18"/>
    <circle cx="342" cy="78" r="15"/>
    <circle cx="465" cy="72" r="16"/>
    <circle cx="575" cy="96" r="12"/>
    <circle cx="295" cy="156" r="13"/>
  </g>

  ${petals}

  <!-- Dark Right Vignette for Menu Legibility -->
  <rect x="0" y="0" width="1920" height="1080" fill="url(#tbg_right_vignette)"/>

  <!-- Subtle Gold Framing Hairlines -->
  <rect x="24" y="24" width="1872" height="1032" fill="none" stroke="#e6c37a" stroke-width="1.5" stroke-opacity="0.22"/>
  <rect x="34" y="34" width="1852" height="1012" fill="none" stroke="#c9283e" stroke-width="1" stroke-opacity="0.28"/>
</svg>`;
}

function svgTitleLogo() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="320" viewBox="0 0 920 320">
  <defs>
    <radialGradient id="tl_halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ff4c6a" stop-opacity="0.45"/>
      <stop offset="62%" stop-color="#8c1532" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tl_gold_text" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff8e6"/>
      <stop offset="48%" stop-color="#ffd884"/>
      <stop offset="100%" stop-color="#e39d3d"/>
    </linearGradient>
    <linearGradient id="tl_crimson_rule" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#c9283e" stop-opacity="0"/>
      <stop offset="25%" stop-color="#ff6b7d" stop-opacity="0.95"/>
      <stop offset="50%" stop-color="#ffd884" stop-opacity="1"/>
      <stop offset="75%" stop-color="#ff6b7d" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#c9283e" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- Central Sacred Crest Behind Text -->
  <circle cx="460" cy="148" r="145" fill="url(#tl_halo)"/>
  <circle cx="460" cy="148" r="118" fill="none" stroke="#ffd884" stroke-width="2" stroke-opacity="0.5"/>
  <circle cx="460" cy="148" r="102" fill="none" stroke="#ff6b7d" stroke-width="1.5" stroke-opacity="0.45" stroke-dasharray="10 6"/>
  <polygon points="460,26 488,120 582,148 488,176 460,270 432,176 338,148 432,120" fill="none" stroke="#e6c37a" stroke-width="1.8" stroke-opacity="0.45"/>
  <polygon points="460,44 534,74 564,148 534,222 460,252 386,222 356,148 386,74" fill="none" stroke="#ff7a8a" stroke-width="1.2" stroke-opacity="0.35"/>

  <!-- Main Title -->
  <text x="460" y="154" text-anchor="middle" font-family="'Yu Mincho', 'Hiragino Mincho ProN', serif" font-size="94" font-weight="900" letter-spacing="8" fill="#1a0612" stroke="#1a0612" stroke-width="14" stroke-linejoin="round">NAZERU SHOT</text>
  <text x="460" y="150" text-anchor="middle" font-family="'Yu Mincho', 'Hiragino Mincho ProN', serif" font-size="94" font-weight="900" letter-spacing="8" fill="url(#tl_gold_text)" stroke="#5c0d22" stroke-width="3" stroke-linejoin="round">NAZERU SHOT</text>

  <!-- Ornamental Rule -->
  <rect x="110" y="180" width="700" height="3" fill="url(#tl_crimson_rule)"/>
  <polygon points="460,173 469,181.5 460,190 451,181.5" fill="#ffd884"/>

  <!-- Subtitle -->
  <text x="460" y="232" text-anchor="middle" font-family="'Yu Mincho', 'Hiragino Mincho ProN', serif" font-size="34" font-weight="700" letter-spacing="10" fill="#140410" stroke="#140410" stroke-width="7" stroke-linejoin="round">― 幻想弾幕昇階 ―</text>
  <text x="460" y="232" text-anchor="middle" font-family="'Yu Mincho', 'Hiragino Mincho ProN', serif" font-size="34" font-weight="700" letter-spacing="10" fill="#fff4de">― 幻想弾幕昇階 ―</text>

  <!-- Hanko Stamp Seal -->
  <g transform="translate(806, 198) rotate(-5)">
    <rect x="0" y="0" width="48" height="48" rx="6" fill="#9c1927" fill-opacity="0.92" stroke="#ffd884" stroke-width="1.8"/>
    <text x="24" y="34" text-anchor="middle" font-family="serif" font-size="30" font-weight="900" fill="#fff4de">弾</text>
  </g>
</svg>`;
}

function svgDiffBg() {
    const stars = generateStarfield('diff', 85, 1920, 1080, 920);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="dbg_sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0d081c"/>
      <stop offset="55%" stop-color="#0a0a1e"/>
      <stop offset="100%" stop-color="#060410"/>
    </linearGradient>
    <radialGradient id="dbg_moon_neutral" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="50%" stop-color="#8899cc" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#0a0a1e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="1920" height="1080" fill="url(#dbg_sky)"/>
  ${stars}
  <circle cx="1310" cy="400" r="420" fill="url(#dbg_moon_neutral)"/>
  <path d="M0,900 Q440,810 920,880 Q1420,805 1920,895 L1920,1080 L0,1080 Z" fill="#0d0818" fill-opacity="0.92"/>
  <rect x="24" y="24" width="1872" height="1032" fill="none" stroke="#e6c37a" stroke-width="1.5" stroke-opacity="0.22"/>
</svg>`;
}

function svgDiffCrest0() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="dc0_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#77ddff" stop-opacity="0.7"/>
      <stop offset="65%" stop-color="#2266cc" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="136" fill="url(#dc0_g)"/>
  <circle cx="150" cy="150" r="106" fill="none" stroke="#88ddff" stroke-width="2" stroke-opacity="0.75"/>
  <circle cx="150" cy="150" r="88" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-opacity="0.45" stroke-dasharray="8 8"/>
  <!-- Crescent Moon -->
  <path d="M168,84 A68,68 0 1,0 202,202 A52,52 0 1,1 168,84 Z" fill="#ccf4ff" stroke="#55bbff" stroke-width="2"/>
  <!-- Calm Sakura Petals -->
  <path d="M0,-10 Q7,-3 5,7 Q0,11 -5,7 Q-7,-3 0,-10 Z" fill="#ffd0e4" transform="translate(188,125) rotate(25)"/>
  <path d="M0,-8 Q6,-2 4,6 Q0,9 -4,6 Q-6,-2 0,-8 Z" fill="#a8e6ff" transform="translate(170,172) rotate(-35)"/>
  <circle cx="195" cy="148" r="5" fill="#ffffff" fill-opacity="0.85"/>
</svg>`;
}

function svgDiffCrest1() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="dc1_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#77ffaa" stop-opacity="0.65"/>
      <stop offset="65%" stop-color="#118855" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="136" fill="url(#dc1_g)"/>
  <circle cx="150" cy="150" r="110" fill="none" stroke="#55ee99" stroke-width="2.2" stroke-opacity="0.8"/>
  <circle cx="150" cy="150" r="92" fill="none" stroke="#ffd884" stroke-width="1.4" stroke-opacity="0.6" stroke-dasharray="12 6"/>
  <!-- Eight-Petal Sacred Mirror -->
  <polygon points="150,58 176,124 242,150 176,176 150,242 124,176 58,150 124,124" fill="#22cc77" fill-opacity="0.28" stroke="#99ffcc" stroke-width="2.2"/>
  <rect x="104" y="104" width="92" height="92" fill="none" stroke="#ffd884" stroke-width="2" transform="rotate(45 150 150)"/>
  <circle cx="150" cy="150" r="28" fill="#123828" stroke="#ffd884" stroke-width="2.5"/>
  <circle cx="150" cy="150" r="12" fill="#99ffcc"/>
</svg>`;
}

function svgDiffCrest2() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="dc2_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ff6677" stop-opacity="0.72"/>
      <stop offset="65%" stop-color="#aa1128" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="138" fill="url(#dc2_g)"/>
  <circle cx="150" cy="150" r="112" fill="none" stroke="#ff5566" stroke-width="2.5" stroke-opacity="0.85"/>
  <circle cx="150" cy="150" r="94" fill="none" stroke="#ffd884" stroke-width="1.6" stroke-opacity="0.7" stroke-dasharray="14 5"/>
  <!-- Flaming Crimson Star & Crossed Blades -->
  <polygon points="150,48 169,115 236,92 184,142 252,150 184,158 236,208 169,185 150,252 131,185 64,208 116,158 48,150 116,142 64,92 131,115" fill="#ff334d" fill-opacity="0.32" stroke="#ff99a6" stroke-width="2"/>
  <line x1="78" y1="78" x2="222" y2="222" stroke="#ffd884" stroke-width="3" stroke-linecap="round"/>
  <line x1="222" y1="78" x2="78" y2="222" stroke="#ffd884" stroke-width="3" stroke-linecap="round"/>
  <circle cx="150" cy="150" r="24" fill="#3a0a14" stroke="#ffd884" stroke-width="2.8"/>
  <circle cx="150" cy="150" r="10" fill="#ff99a6"/>
</svg>`;
}

function svgDiffCrest3() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="dc3_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#dd77ff" stop-opacity="0.75"/>
      <stop offset="60%" stop-color="#6611aa" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="140" fill="url(#dc3_g)"/>
  <circle cx="150" cy="150" r="116" fill="none" stroke="#cc77ff" stroke-width="2.5" stroke-opacity="0.9"/>
  <circle cx="150" cy="150" r="98" fill="none" stroke="#ff4477" stroke-width="1.8" stroke-opacity="0.7" stroke-dasharray="10 5"/>
  <!-- Hexagram Eclipse -->
  <polygon points="150,52 234,198 66,198" fill="#aa44ff" fill-opacity="0.22" stroke="#e6aaff" stroke-width="2.2"/>
  <polygon points="150,248 234,102 66,102" fill="#ff3366" fill-opacity="0.2" stroke="#ffd884" stroke-width="2.2"/>
  <!-- Sealed Ofuda & Eclipse Eye -->
  <rect x="60" y="138" width="26" height="24" rx="2" fill="#fff4de" fill-opacity="0.9" stroke="#cc2244" stroke-width="1.5"/>
  <rect x="214" y="138" width="26" height="24" rx="2" fill="#fff4de" fill-opacity="0.9" stroke="#cc2244" stroke-width="1.5"/>
  <circle cx="150" cy="150" r="36" fill="#140424" stroke="#ff5588" stroke-width="3"/>
  <ellipse cx="150" cy="150" rx="22" ry="11" fill="#dd77ff" fill-opacity="0.88"/>
  <circle cx="150" cy="150" r="7" fill="#140424"/>
</svg>`;
}

function svgDiffCrestBack() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="dcb_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffd884" stop-opacity="0.55"/>
      <stop offset="65%" stop-color="#8c4820" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="130" fill="url(#dcb_g)"/>
  <circle cx="150" cy="150" r="102" fill="none" stroke="#e6c37a" stroke-width="2" stroke-opacity="0.8"/>
  <circle cx="150" cy="150" r="86" fill="none" stroke="#c9382e" stroke-width="1.5" stroke-opacity="0.65" stroke-dasharray="10 8"/>
  <!-- Minimalist Return Torii -->
  <g transform="translate(150,152)">
    <path d="M-76,-46 Q0,-60 76,-46 L70,-34 Q0,-44 -70,-34 Z" fill="#c9382e" stroke="#ffd884" stroke-width="1.5"/>
    <rect x="-60" y="-22" width="120" height="10" rx="2" fill="#a82820"/>
    <rect x="-46" y="-32" width="13" height="86" fill="#c9382e" stroke="#ffd884" stroke-width="1"/>
    <rect x="33" y="-32" width="13" height="86" fill="#c9382e" stroke="#ffd884" stroke-width="1"/>
    <rect x="-6" y="-40" width="12" height="18" fill="#ffd884"/>
  </g>
</svg>`;
}

function svgWaitingBg() {
    const stars = generateStarfield('wait', 90, 1920, 1080, 960);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="wbg_sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#14071f"/>
      <stop offset="52%" stop-color="#0a081a"/>
      <stop offset="100%" stop-color="#05040d"/>
    </linearGradient>
    <radialGradient id="wbg_center_halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#c9283e" stop-opacity="0.44"/>
      <stop offset="48%" stop-color="#5e1538" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0a081a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="1920" height="1080" fill="url(#wbg_sky)"/>
  ${stars}
  <circle cx="960" cy="540" r="520" fill="url(#wbg_center_halo)"/>
  <path d="M0,920 Q480,840 960,900 Q1440,840 1920,920 L1920,1080 L0,1080 Z" fill="#130820" fill-opacity="0.88"/>
  <!-- Corner Latticework -->
  <g stroke="#e6c37a" stroke-width="2" stroke-opacity="0.45" fill="none">
    <rect x="24" y="24" width="1872" height="1032"/>
    <path d="M24,104 L104,104 L104,24 M1816,24 L1816,104 L1896,104 M24,976 L104,976 L104,1056 M1816,1056 L1816,976 L1896,976"/>
  </g>
</svg>`;
}

function svgCharaBg() {
    const stars = generateStarfield('chara', 80, 1920, 1080, 860);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="cbg_sky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a0717"/>
      <stop offset="55%" stop-color="#140924"/>
      <stop offset="100%" stop-color="#22081c"/>
    </linearGradient>
    <radialGradient id="cbg_right_glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e84d3d" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="#6b153a" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#140924" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cbg_beam" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe4b5" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#e84d3d" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="1920" height="1080" fill="url(#cbg_sky)"/>
  ${stars}
  <polygon points="1180,0 1640,0 1920,760 1920,1080 1220,1080" fill="url(#cbg_beam)"/>
  <circle cx="1430" cy="540" r="460" fill="url(#cbg_right_glow)"/>
  <rect x="24" y="24" width="1872" height="1032" fill="none" stroke="#e6c37a" stroke-width="1.5" stroke-opacity="0.24"/>
</svg>`;
}

function svgCharaFrame() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360">
  <circle cx="180" cy="180" r="168" fill="none" stroke="#e6c37a" stroke-width="5"/>
  <circle cx="180" cy="180" r="158" fill="none" stroke="#9c1927" stroke-width="7"/>
  <circle cx="180" cy="180" r="149" fill="none" stroke="#ffd884" stroke-width="2.5"/>
  <circle cx="180" cy="180" r="175" fill="none" stroke="#ffd884" stroke-width="1.4" stroke-opacity="0.55" stroke-dasharray="10 8"/>
  <!-- Cardinal Gold Diamond Clasps -->
  <polygon points="180,3 191,14 180,25 169,14" fill="#ffd884" stroke="#5c0d22" stroke-width="1.5"/>
  <polygon points="180,335 191,346 180,357 169,346" fill="#ffd884" stroke="#5c0d22" stroke-width="1.5"/>
  <polygon points="3,180 14,169 25,180 14,191" fill="#ffd884" stroke="#5c0d22" stroke-width="1.5"/>
  <polygon points="335,180 346,169 357,180 346,191" fill="#ffd884" stroke="#5c0d22" stroke-width="1.5"/>
</svg>`;
}

function svgCharaSilhouette1() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="cs1_bg" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#1e3c78"/>
      <stop offset="100%" stop-color="#0b1024"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="144" fill="url(#cs1_bg)"/>
  <circle cx="150" cy="150" r="110" fill="none" stroke="#44aaff" stroke-width="2" stroke-opacity="0.55"/>
  <!-- Azure Pentagram & Floating Ofuda -->
  <polygon points="150,48 179,192 56,104 244,104 121,192" fill="none" stroke="#77ccff" stroke-width="3" stroke-opacity="0.82"/>
  <rect x="64" y="130" width="26" height="58" rx="3" fill="#fff4de" fill-opacity="0.92" stroke="#2277cc" stroke-width="2" transform="rotate(-12 77 159)"/>
  <rect x="210" y="130" width="26" height="58" rx="3" fill="#fff4de" fill-opacity="0.92" stroke="#2277cc" stroke-width="2" transform="rotate(12 223 159)"/>
  <circle cx="150" cy="148" r="24" fill="#0d2248" stroke="#ffd884" stroke-width="2.5"/>
  <circle cx="150" cy="148" r="9" fill="#99eeff"/>
</svg>`;
}

function svgCharaSilhouette2() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="cs2_bg" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#3c1b66"/>
      <stop offset="100%" stop-color="#10061e"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="144" fill="url(#cs2_bg)"/>
  <circle cx="150" cy="150" r="108" fill="none" stroke="#bb77ff" stroke-width="2" stroke-dasharray="10 6" stroke-opacity="0.65"/>
  <!-- Witch Crescent & Star Grimoire -->
  <path d="M168,70 A64,64 0 1,0 200,196 A48,48 0 1,1 168,70 Z" fill="#e6b8ff" stroke="#ffffff" stroke-width="1.8"/>
  <rect x="148" y="128" width="64" height="54" rx="5" fill="#2c0f44" stroke="#ffd884" stroke-width="2.4" transform="rotate(8 180 155)"/>
  <line x1="180" y1="130" x2="174" y2="180" stroke="#ffd884" stroke-width="2"/>
  <polygon points="110,94 115,108 129,113 115,118 110,132 105,118 91,113 105,108" fill="#ffd884"/>
</svg>`;
}

function svgCharaSilhouette3() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="cs3_bg" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#10443b"/>
      <stop offset="100%" stop-color="#051414"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="144" fill="url(#cs3_bg)"/>
  <circle cx="150" cy="150" r="108" fill="none" stroke="#44ddaa" stroke-width="2" stroke-opacity="0.6"/>
  <!-- Crossed Katana & Snow Petals -->
  <g stroke-linecap="round">
    <line x1="68" y1="224" x2="226" y2="74" stroke="#ccfff0" stroke-width="7"/>
    <line x1="232" y1="224" x2="74" y2="74" stroke="#ccfff0" stroke-width="7"/>
    <line x1="94" y1="198" x2="112" y2="216" stroke="#ffd884" stroke-width="5"/>
    <line x1="206" y1="198" x2="188" y2="216" stroke="#ffd884" stroke-width="5"/>
  </g>
  <polygon points="150,118 164,148 150,178 136,148" fill="#186655" stroke="#ffd884" stroke-width="2"/>
  <circle cx="150" cy="84" r="6" fill="#b8fff0"/>
  <circle cx="150" cy="216" r="6" fill="#b8fff0"/>
</svg>`;
}

function svgCharaSilhouette4() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="cs4_bg" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#4e2e10"/>
      <stop offset="100%" stop-color="#140a08"/>
    </radialGradient>
  </defs>
  <circle cx="150" cy="150" r="144" fill="url(#cs4_bg)"/>
  <circle cx="150" cy="150" r="108" fill="none" stroke="#ffcc55" stroke-width="2" stroke-opacity="0.62"/>
  <!-- Golden Crescent Bow & Light Arrow -->
  <path d="M126,64 Q218,150 126,236" fill="none" stroke="#ffd884" stroke-width="7" stroke-linecap="round"/>
  <line x1="126" y1="68" x2="126" y2="232" stroke="#fff4de" stroke-width="2" stroke-opacity="0.8"/>
  <line x1="82" y1="150" x2="216" y2="150" stroke="#fff8e0" stroke-width="4" stroke-linecap="round"/>
  <polygon points="228,150 202,138 208,150 202,162" fill="#ffd884"/>
</svg>`;
}

function svgResultCrestClear() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
  <defs>
    <radialGradient id="rc_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff4cc" stop-opacity="0.92"/>
      <stop offset="45%" stop-color="#ffaa44" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="160" cy="160" r="146" fill="url(#rc_g)"/>
  <polygon points="160,24 184,126 286,96 200,158 296,160 200,182 286,224 184,194 160,296 136,194 34,224 120,182 24,160 120,158 34,96 136,126" fill="#ffd884" fill-opacity="0.28" stroke="#ffe599" stroke-width="2"/>
  <circle cx="160" cy="160" r="98" fill="none" stroke="#ffd884" stroke-width="3"/>
  <circle cx="160" cy="160" r="82" fill="none" stroke="#ff7766" stroke-width="1.8" stroke-dasharray="10 6"/>
  <!-- Gilded Torii & Blossom Crown -->
  <g transform="translate(160,162)">
    <path d="M-64,-40 Q0,-56 64,-40 L58,-28 Q0,-38 -58,-28 Z" fill="#e84d3d" stroke="#ffd884" stroke-width="2"/>
    <rect x="-50" y="-18" width="100" height="9" fill="#c9283e"/>
    <rect x="-38" y="-26" width="12" height="78" fill="#e84d3d" stroke="#ffd884" stroke-width="1.2"/>
    <rect x="26" y="-26" width="12" height="78" fill="#e84d3d" stroke="#ffd884" stroke-width="1.2"/>
    <circle cx="0" cy="-22" r="8" fill="#fff4cc"/>
  </g>
</svg>`;
}

function svgResultCrestOver() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
  <defs>
    <radialGradient id="ro_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ff3355" stop-opacity="0.65"/>
      <stop offset="58%" stop-color="#66081a" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="160" cy="160" r="146" fill="url(#ro_g)"/>
  <circle cx="160" cy="160" r="94" fill="#2a0612" stroke="#cc2244" stroke-width="3"/>
  <circle cx="160" cy="160" r="110" fill="none" stroke="#ff5566" stroke-width="1.5" stroke-opacity="0.55" stroke-dasharray="14 8"/>
  <!-- Fracture Cracks across Crimson Moon -->
  <path d="M138,70 L166,118 L142,158 L174,205 L154,250" fill="none" stroke="#ff99aa" stroke-width="4" stroke-linejoin="round"/>
  <path d="M166,118 L208,136 M142,158 L98,176" fill="none" stroke="#ff6677" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;
}

function svgSakuraPetal() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <defs>
    <radialGradient id="sp_g" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#fff4f9"/>
      <stop offset="65%" stop-color="#ffa8cc"/>
      <stop offset="100%" stop-color="#e85d92"/>
    </radialGradient>
  </defs>
  <path d="M24,4 C34,12 38,24 33,36 C30,41 26,43 24,39 C22,43 18,41 15,36 C10,24 14,12 24,4 Z" fill="url(#sp_g)" stroke="#ffffff" stroke-width="0.8" stroke-opacity="0.55"/>
</svg>`;
}

function svgSpiritCursor() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <defs>
    <radialGradient id="sc_g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="38%" stop-color="#ffd884"/>
      <stop offset="72%" stop-color="#e84d3d" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#c9283e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="32" r="28" fill="url(#sc_g)"/>
  <polygon points="32,8 52,32 32,56 12,32" fill="#ffd884" fill-opacity="0.35" stroke="#fff4de" stroke-width="2"/>
  <polygon points="32,16 45,32 32,48 19,32" fill="#e84d3d" stroke="#ffd884" stroke-width="2"/>
  <circle cx="32" cy="32" r="6" fill="#ffffff"/>
</svg>`;
}

function svgGameBg() {
    const stars = generateStarfield('gamebg', 75, 1920, 1080, 1040);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="gbg_grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0616"/>
      <stop offset="60%" stop-color="#140822"/>
      <stop offset="100%" stop-color="#1e071a"/>
    </linearGradient>
    <radialGradient id="gbg_side_glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#c9283e" stop-opacity="0.38"/>
      <stop offset="65%" stop-color="#4e102c" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#140822" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="1920" height="1080" fill="url(#gbg_grad)"/>
  ${stars}
  <circle cx="1540" cy="820" r="360" fill="url(#gbg_side_glow)"/>
  <!-- Outer Japanese Lacquer Frame Hairlines -->
  <rect x="18" y="18" width="1884" height="1044" fill="none" stroke="#e6c37a" stroke-width="1.6" stroke-opacity="0.28"/>
  <rect x="28" y="28" width="1864" height="1024" fill="none" stroke="#c9283e" stroke-width="1.2" stroke-opacity="0.35"/>
  <!-- Sidebar Accent Ornament Right -->
  <line x1="1220" y1="60" x2="1860" y2="60" stroke="#e6c37a" stroke-width="1.5" stroke-opacity="0.35"/>
  <line x1="1220" y1="1020" x2="1860" y2="1020" stroke="#e6c37a" stroke-width="1.5" stroke-opacity="0.35"/>
</svg>`;
}

function svgGameLogo() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="180" viewBox="0 0 480 180">
  <defs>
    <radialGradient id="gl_h" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e84d3d" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gl_t" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff8e6"/>
      <stop offset="55%" stop-color="#ffd884"/>
      <stop offset="100%" stop-color="#d88e32"/>
    </linearGradient>
  </defs>
  <circle cx="240" cy="88" r="76" fill="url(#gl_h)"/>
  <circle cx="240" cy="88" r="64" fill="none" stroke="#ffd884" stroke-width="1.5" stroke-opacity="0.5"/>
  <circle cx="240" cy="88" r="52" fill="none" stroke="#ff6b7d" stroke-width="1.2" stroke-opacity="0.45" stroke-dasharray="6 4"/>
  <text x="240" y="92" text-anchor="middle" font-family="'Yu Mincho', 'Hiragino Mincho ProN', serif" font-size="48" font-weight="900" letter-spacing="4" fill="#180512" stroke="#180512" stroke-width="9" stroke-linejoin="round">NAZERU SHOT</text>
  <text x="240" y="90" text-anchor="middle" font-family="'Yu Mincho', 'Hiragino Mincho ProN', serif" font-size="48" font-weight="900" letter-spacing="4" fill="url(#gl_t)" stroke="#5c0d22" stroke-width="1.5" stroke-linejoin="round">NAZERU SHOT</text>
  <text x="240" y="132" text-anchor="middle" font-family="'Yu Mincho', 'Hiragino Mincho ProN', serif" font-size="20" font-weight="700" letter-spacing="6" fill="#fff4de">― 幻想弾幕昇階 ―</text>
</svg>`;
}

function svgGamePanel() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="580" height="220" viewBox="0 0 580 220">
  <defs>
    <linearGradient id="gp_fill" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e0d2a" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="#12071b" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="572" height="212" rx="14" fill="url(#gp_fill)" stroke="#e6c37a" stroke-width="3"/>
  <rect x="12" y="12" width="556" height="196" rx="9" fill="none" stroke="#c9283e" stroke-width="1.6" stroke-opacity="0.78"/>
  <!-- Gold Corner Brackets -->
  <path d="M16,38 L16,16 L38,16 M542,16 L564,16 L564,38 M16,182 L16,204 L38,204 M542,204 L564,204 L564,182" fill="none" stroke="#ffd884" stroke-width="2.5"/>
</svg>`;
}

function svgUltOrbOn() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <defs>
    <radialGradient id="uon_g" cx="38%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="32%" stop-color="#ffe699"/>
      <stop offset="68%" stop-color="#33ddff"/>
      <stop offset="100%" stop-color="#0d4a8a"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="32" r="24" fill="url(#uon_g)" stroke="#ffd884" stroke-width="2.5"/>
  <polygon points="32,14 48,32 32,50 16,32" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.72"/>
  <circle cx="25" cy="24" r="5" fill="#ffffff" fill-opacity="0.88"/>
</svg>`;
}

function svgUltOrbOff() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <!-- Must be opaque across full r=27 so UltPointOffs hides UltPointOns underneath -->
  <circle cx="32" cy="32" r="27" fill="#12091c" fill-opacity="1" stroke="#5c446b" stroke-width="2.5"/>
  <circle cx="32" cy="32" r="19" fill="#0b0512" fill-opacity="1" stroke="#7d5c8e" stroke-width="1.2" stroke-opacity="0.65" stroke-dasharray="4 4"/>
  <line x1="20" y1="20" x2="44" y2="44" stroke="#7d5c8e" stroke-width="2" stroke-opacity="0.55"/>
  <line x1="44" y1="20" x2="20" y2="44" stroke="#7d5c8e" stroke-width="2" stroke-opacity="0.55"/>
</svg>`;
}

export const UI_SVG_TEMPLATES = Object.freeze({
    ui_title_bg: svgTitleBg(),
    ui_title_logo: svgTitleLogo(),
    ui_diff_bg: svgDiffBg(),
    ui_diff_crest_0: svgDiffCrest0(),
    ui_diff_crest_1: svgDiffCrest1(),
    ui_diff_crest_2: svgDiffCrest2(),
    ui_diff_crest_3: svgDiffCrest3(),
    ui_diff_crest_back: svgDiffCrestBack(),
    ui_waiting_bg: svgWaitingBg(),
    ui_chara_bg: svgCharaBg(),
    ui_chara_frame: svgCharaFrame(),
    ui_chara_silhouette_1: svgCharaSilhouette1(),
    ui_chara_silhouette_2: svgCharaSilhouette2(),
    ui_chara_silhouette_3: svgCharaSilhouette3(),
    ui_chara_silhouette_4: svgCharaSilhouette4(),
    ui_result_crest_clear: svgResultCrestClear(),
    ui_result_crest_over: svgResultCrestOver(),
    ui_sakura_petal: svgSakuraPetal(),
    ui_spirit_cursor: svgSpiritCursor(),
    ui_game_bg: svgGameBg(),
    ui_game_logo: svgGameLogo(),
    ui_game_panel: svgGamePanel(),
    ui_ult_orb_on: svgUltOrbOn(),
    ui_ult_orb_off: svgUltOrbOff(),
});

const uiTextureCache = new Map();
let uiPreloadPromise = null;

function rasterizeUiSvgToTexture(svgText) {
    if (
        typeof document === 'undefined' ||
        typeof Image === 'undefined' ||
        typeof Blob === 'undefined' ||
        typeof PIXI === 'undefined'
    ) {
        return Promise.resolve(null);
    }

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
                resolve(PIXI.Texture.from(canvas));
            } catch (e) {
                console.warn('UI SVG rasterize failed:', e);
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

export function preloadUiVisualAssets() {
    if (uiPreloadPromise) return uiPreloadPromise;
    if (
        typeof document === 'undefined' ||
        typeof Image === 'undefined' ||
        typeof PIXI === 'undefined'
    ) {
        uiPreloadPromise = Promise.resolve();
        return uiPreloadPromise;
    }

    uiPreloadPromise = (async () => {
        const entries = Object.entries(UI_SVG_TEMPLATES);
        await Promise.all(entries.map(async ([key, svg]) => {
            const tex = await rasterizeUiSvgToTexture(svg);
            if (tex) {
                uiTextureCache.set(key, tex);
            }
        }));
    })();
    return uiPreloadPromise;
}

export function getUiVisualTexture(key) {
    const cached = uiTextureCache.get(key);
    if (cached) return cached;
    if (typeof PIXI !== 'undefined' && PIXI.Texture) {
        return PIXI.Texture.WHITE;
    }
    return null;
}

export function getUiSvgKeys() {
    return Object.keys(UI_SVG_TEMPLATES);
}

// =========================================================================
// PixiJS v7 / v8 互換UIヘルパー群（各画面で共通利用）
// =========================================================================

export function isPixiV8() {
    return typeof PIXI !== 'undefined' && PIXI.VERSION && parseInt(PIXI.VERSION, 10) >= 8;
}

export function makeStrokeOpt(color, width) {
    return isPixiV8()
        ? { stroke: { color, width } }
        : { stroke: color, strokeThickness: width };
}

export function makeDropShadowOpt(color = '#000000', blur = 6, distance = 4, angle = Math.PI / 4, alpha = 0.85) {
    if (isPixiV8()) {
        return { dropShadow: { color, blur, angle, distance, alpha } };
    }
    return {
        dropShadow: true,
        dropShadowColor: color,
        dropShadowBlur: blur,
        dropShadowAngle: angle,
        dropShadowDistance: distance,
    };
}

export function fillRect(g, x, y, w, h, color, alpha = 1) {
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.rect(x, y, w, h).fill({ color, alpha });
    } else {
        g.beginFill(color, alpha);
        g.drawRect(x, y, w, h);
        g.endFill();
    }
}

export function strokeLine(g, x1, y1, x2, y2, width, color, alpha = 1) {
    if (typeof g.stroke === 'function' && isPixiV8()) {
        g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width, color, alpha });
    } else {
        g.lineStyle(width, color, alpha);
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.lineStyle(0);
    }
}

export function drawRoundedPanel(g, x, y, w, h, radius, fillColor, fillAlpha, borderWidth, borderColor, borderAlpha) {
    g.clear();
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.roundRect(x, y, w, h, radius).fill({ color: fillColor, alpha: fillAlpha });
        if (borderWidth > 0) {
            g.roundRect(x, y, w, h, radius).stroke({ width: borderWidth, color: borderColor, alpha: borderAlpha });
        }
    } else {
        if (borderWidth > 0) {
            g.lineStyle(borderWidth, borderColor, borderAlpha);
        }
        g.beginFill(fillColor, fillAlpha);
        g.drawRoundedRect(x, y, w, h, radius);
        g.endFill();
        g.lineStyle(0);
    }
}

export function drawOrnateLacquerCard(
    g,
    x,
    y,
    w,
    h,
    radius = 16,
    accentColor = 0xe6c37a,
    fillColor = 0x160b1d,
    fillAlpha = 0.94,
    outerGold = 0xe6c37a
) {
    g.clear();
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.roundRect(x, y, w, h, radius)
            .fill({ color: fillColor, alpha: fillAlpha })
            .stroke({ width: 2.5, color: outerGold, alpha: 0.9 });
        const inset = 7;
        if (w > inset * 2 && h > inset * 2) {
            g.roundRect(x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(4, radius - 5))
                .stroke({ width: 1.5, color: accentColor, alpha: 0.72 });
        }
    } else {
        g.lineStyle(2.5, outerGold, 0.9);
        g.beginFill(fillColor, fillAlpha);
        g.drawRoundedRect(x, y, w, h, radius);
        g.endFill();
        const inset = 7;
        if (w > inset * 2 && h > inset * 2) {
            g.lineStyle(1.5, accentColor, 0.72);
            g.drawRoundedRect(x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(4, radius - 5));
        }
        g.lineStyle(0);
    }
    // 隅の黄金菱形飾り
    const cOff = 14;
    const pts = [
        [x + cOff, y + cOff],
        [x + w - cOff, y + cOff],
        [x + cOff, y + h - cOff],
        [x + w - cOff, y + h - cOff],
    ];
    for (const [cx, cy] of pts) {
        if (typeof g.fill === 'function' && isPixiV8()) {
            g.poly([cx, cy - 4, cx + 4, cy, cx, cy + 4, cx - 4, cy]).fill({ color: 0xffd884, alpha: 0.85 });
        } else {
            g.beginFill(0xffd884, 0.85);
            g.drawPolygon([cx, cy - 4, cx + 4, cy, cx, cy + 4, cx - 4, cy]);
            g.endFill();
        }
    }
}

export function makeInteractive(displayObj) {
    if ('eventMode' in displayObj) {
        displayObj.eventMode = 'static';
    }
    displayObj.interactive = true;
    displayObj.cursor = 'pointer';
}

export function createAmbientPetals(container, count = 20, areaW = 1920, areaH = 1080, textureKey = 'ui_sakura_petal') {
    const tex = getUiVisualTexture(textureKey);
    const list = [];
    for (let i = 0; i < count; i++) {
        const sp = new PIXI.Sprite(tex);
        sp.anchor.set(0.5);
        const scale = 0.28 + ((i * 37) % 10) * 0.045;
        sp.scale.set(scale);
        const baseAlpha = 0.28 + ((i * 19) % 5) * 0.1;
        sp.alpha = baseAlpha;
        sp.x = ((i * 193 + 80) % areaW);
        sp.y = ((i * 257 + 40) % areaH);
        sp.rotation = (i * 0.9) % (Math.PI * 2);
        container.addChild(sp);
        list.push({
            sprite: sp,
            vx: -18 - ((i * 13) % 24),
            vy: 26 + ((i * 17) % 34),
            rotSpeed: ((i % 2 === 0 ? 1 : -1) * (0.4 + ((i * 7) % 10) * 0.12)),
            swayPhase: i * 1.1,
            swayAmp: 14 + (i % 4) * 6,
            baseAlpha,
        });
    }
    return list;
}

export function updateAmbientPetals(petals, dt, elapsed, areaW = 1920, areaH = 1080) {
    if (!petals) return;
    for (const p of petals) {
        p.sprite.x += (p.vx + Math.sin(elapsed * 1.6 + p.swayPhase) * p.swayAmp) * dt;
        p.sprite.y += p.vy * dt;
        p.sprite.rotation += p.rotSpeed * dt;
        p.sprite.alpha = p.baseAlpha * (0.72 + 0.28 * Math.sin(elapsed * 2.2 + p.swayPhase));
        if (p.sprite.y > areaH + 30) p.sprite.y = -30;
        if (p.sprite.y < -40) p.sprite.y = areaH + 20;
        if (p.sprite.x < -30) p.sprite.x = areaW + 30;
        if (p.sprite.x > areaW + 40) p.sprite.x = -20;
    }
}

export function loadSystemSe(path) {
    try {
        if (typeof PIXI !== 'undefined' && PIXI.sound?.Sound && path) {
            return PIXI.sound.Sound.from(path);
        }
    } catch (e) {
        return null;
    }
    return null;
}

export function playSystemSe(sound, volume = 0.55) {
    if (!sound) return;
    try {
        sound.play({ volume });
    } catch (e) {
        // Ignore browser autoplay restrictions before user gesture
    }
}

export function fitLogicalRoot(screen, letterboxBg, rootContainer, App, baseW = 1920, baseH = 1080, bgColor = 0x060410) {
    const W = App.screen.width;
    const H = App.screen.height;
    if (letterboxBg) {
        letterboxBg.clear();
        fillRect(letterboxBg, 0, 0, W, H, bgColor, 1);
    }
    if (rootContainer) {
        const fitted = screen.CalculateAspectRatioFit(baseW, baseH, W, H);
        const scale = fitted.width / baseW;
        rootContainer.scale.set(scale);
        rootContainer.x = (W - fitted.width) * 0.5;
        rootContainer.y = (H - fitted.height) * 0.5;
    }
}
