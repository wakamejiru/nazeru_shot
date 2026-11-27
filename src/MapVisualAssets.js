// MapVisualAssets.js
// 東方・幻想和風ジグザグ昇階ステージ選択マップ専用のSVGアセット・ステージメタデータ管理

export const STAGE_METADATA = Object.freeze([
    {
        index: 0,
        code: 'STAGE 01',
        shortLabel: '1',
        alt: '壱ノ段',
        layerName: '紅霧の麓',
        bossName: '紅蓮の射手',
        subTitle: 'ENEMY 1 — Crimson Shooter',
        desc: '正統派の扇形弾幕と予告レーザーを放つ序盤の守護者。',
        threat: 1,
        isFinal: false,
    },
    {
        index: 1,
        code: 'STAGE 02',
        shortLabel: '2',
        alt: '弐ノ段',
        layerName: '響音の社',
        bossName: '光響の奏者',
        subTitle: 'ENEMY 2 — Sonic Beam',
        desc: '極太の薙ぎ払いビームと反射レーザーが交錯する音光の舞台。',
        threat: 2,
        isFinal: false,
    },
    {
        index: 2,
        code: 'STAGE 03',
        shortLabel: '3',
        alt: '参ノ段',
        layerName: '星見の廻廊',
        bossName: '双使役の力学師',
        subTitle: 'ENEMY 3 — Orbital Mechanics',
        desc: '2体の使い魔が連携し、振り子軌道と重力追尾で包囲する。',
        threat: 3,
        isFinal: false,
    },
    {
        index: 3,
        code: 'STAGE 04',
        shortLabel: '4',
        alt: '肆ノ段',
        layerName: '幾何の庭園',
        bossName: '幾何学の設計者',
        subTitle: 'ENEMY 4 — Sacred Geometry',
        desc: '正多角形陣とペンローズ予告、モアレ干渉弾幕が展開する。',
        threat: 3,
        isFinal: false,
    },
    {
        index: 4,
        code: 'STAGE 05',
        shortLabel: '5',
        alt: '伍ノ段',
        layerName: '刻止めの楼',
        bossName: '刻の支配者',
        subTitle: 'ENEMY 5 — Chronos Weaver',
        desc: '時間凍結・倍速加速・逆再生を操る難関フロア。',
        threat: 4,
        isFinal: false,
    },
    {
        index: 5,
        code: 'EX STAGE 1',
        shortLabel: 'EX1',
        alt: '裏ノ段',
        layerName: '星雲の奥宮',
        bossName: '銀河螺旋の主',
        subTitle: 'ENEMY 6 — Spiral Singularity',
        desc: '二重螺旋と加加速弾が渦巻く超高密度の星雲領域。',
        threat: 4,
        isFinal: false,
    },
    {
        index: 6,
        code: 'FINAL STAGE',
        shortLabel: '終',
        alt: '終ノ段',
        layerName: '紅月の頂',
        bossName: '鏡界の最終審判',
        subTitle: 'ENEMY 7 — Prism Sovereign',
        desc: '塔の最上階に君臨する最終ボス。壁面乱反射と格子迷宮を制せよ。',
        threat: 5,
        isFinal: true,
    },
]);

export function getPhaseCountForStage(stageIndex, difficultyLevel) {
    if (stageIndex <= 4) {
        return (difficultyLevel < 1) ? 2 : (difficultyLevel <= 2) ? 3 : 4;
    }
    return (difficultyLevel < 2) ? 2 : 3;
}

function svgMapSkyBg() {
    // 縦3層に変化する幻想和風の天空背景（下：夜の山並み＆大鳥居、中：蒼夜星雲＆桜、上：紅月＆瑞雲）
    let stars = '';
    for (let i = 0; i < 68; i++) {
        const sx = ((i * 173 + 57) % 980) + 22;
        const sy = ((i * 239 + 89) % 1340) + 36;
        const sr = (i % 4 === 0) ? 2.4 : (i % 2 === 0 ? 1.5 : 1.0);
        const col = (i % 5 === 0) ? '#ffe8a8' : '#ffffff';
        const op = (i % 3 === 0) ? 0.85 : 0.45;
        stars += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${col}" fill-opacity="${op}"/>`;
    }

    let petals = '';
    for (let i = 0; i < 18; i++) {
        const px = ((i * 149 + 90) % 920) + 52;
        const py = 540 + ((i * 193 + 40) % 520);
        const rot = (i * 37) % 360;
        petals += `<path d="M0,-6 Q5,-2 4,5 Q0,8 -4,5 Q-5,-2 0,-6 Z" fill="#ffb8d8" fill-opacity="0.28" transform="translate(${px},${py}) rotate(${rot})"/>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#280619"/>
      <stop offset="24%" stop-color="#1d082a"/>
      <stop offset="52%" stop-color="#0e1233"/>
      <stop offset="78%" stop-color="#0a1630"/>
      <stop offset="100%" stop-color="#070a18"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe6eb" stop-opacity="0.98"/>
      <stop offset="44%" stop-color="#ff335c" stop-opacity="0.78"/>
      <stop offset="70%" stop-color="#990b33" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#280619" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebulaMid" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#4466cc" stop-opacity="0.24"/>
      <stop offset="58%" stop-color="#882277" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#0e1233" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="groundMist" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#141e42" stop-opacity="0"/>
      <stop offset="100%" stop-color="#221e48" stop-opacity="0.72"/>
    </linearGradient>
  </defs>

  <rect x="0" y="0" width="1024" height="1536" fill="url(#skyGrad)"/>

  <!-- 星々・金粉 -->
  ${stars}

  <!-- 上部：紅い満月＆和風瑞雲 -->
  <circle cx="512" cy="230" r="260" fill="url(#moonGlow)"/>
  <circle cx="512" cy="230" r="122" fill="#ffcfd9" fill-opacity="0.94"/>
  <circle cx="512" cy="230" r="158" fill="none" stroke="#ff7799" stroke-width="1.6" stroke-opacity="0.35" stroke-dasharray="14 8"/>
  <circle cx="512" cy="230" r="196" fill="none" stroke="#ffd288" stroke-width="1.2" stroke-opacity="0.24"/>
  <!-- 瑞雲シルエット -->
  <g fill="#2b081d" fill-opacity="0.58">
    <path d="M180 285 Q240 250 320 278 Q390 255 440 288 Q360 302 210 298 Z"/>
    <path d="M600 190 Q665 156 745 182 Q825 164 870 194 Q770 208 615 202 Z"/>
  </g>

  <!-- 中層：蒼夜星雲・和風円環・桜花びら -->
  <ellipse cx="490" cy="760" rx="460" ry="260" fill="url(#nebulaMid)"/>
  <circle cx="512" cy="760" r="280" fill="none" stroke="#99bbff" stroke-width="1.2" stroke-opacity="0.16" stroke-dasharray="6 10"/>
  <ellipse cx="512" cy="760" rx="410" ry="105" fill="none" stroke="#ff99cc" stroke-width="1.2" stroke-opacity="0.15" transform="rotate(-12 512 760)"/>
  ${petals}

  <!-- 下部：夜の山並み・杉木立・山頂の大鳥居シルエット -->
  <path d="M0 1435 L150 1325 L310 1390 L512 1280 L710 1385 L880 1315 L1024 1410 L1024 1536 L0 1536 Z" fill="#0d132b" fill-opacity="0.92"/>
  <path d="M0 1465 L220 1380 L430 1440 L680 1365 L920 1430 L1024 1395 L1024 1536 L0 1536 Z" fill="#080c1e"/>
  <!-- 杉木立シルエット -->
  <g fill="#090e22">
    <polygon points="80,1440 100,1345 120,1440"/>
    <polygon points="125,1440 145,1360 165,1440"/>
    <polygon points="845,1430 868,1330 890,1430"/>
    <polygon points="895,1430 915,1350 935,1430"/>
  </g>
  <!-- 山頂の大鳥居シルエット -->
  <g fill="#1c0d24" stroke="#ff5577" stroke-width="1.2" stroke-opacity="0.35">
    <rect x="476" y="1215" width="9" height="72"/>
    <rect x="539" y="1215" width="9" height="72"/>
    <path d="M454 1210 Q512 1222 570 1210 L566 1220 Q512 1230 458 1220 Z"/>
    <rect x="466" y="1232" width="92" height="6"/>
  </g>
  <rect x="0" y="1260" width="1024" height="276" fill="url(#groundMist)"/>
</svg>`;
}

function svgMapCloud(isNear) {
    const color = isNear ? '#d8a8e8' : '#7aa4e6';
    const op = isNear ? 0.14 : 0.11;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="512" viewBox="0 0 1024 512">
  <defs>
    <radialGradient id="cl_${isNear ? 'n' : 'f'}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${color}" stop-opacity="${op}"/>
      <stop offset="65%" stop-color="${color}" stop-opacity="${op * 0.4}"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="0" cy="240" rx="220" ry="66" fill="url(#cl_${isNear ? 'n' : 'f'})"/>
  <ellipse cx="1024" cy="240" rx="220" ry="66" fill="url(#cl_${isNear ? 'n' : 'f'})"/>
  <ellipse cx="260" cy="180" rx="240" ry="76" fill="url(#cl_${isNear ? 'n' : 'f'})"/>
  <ellipse cx="560" cy="310" rx="280" ry="86" fill="url(#cl_${isNear ? 'n' : 'f'})"/>
  <ellipse cx="820" cy="150" rx="210" ry="64" fill="url(#cl_${isNear ? 'n' : 'f'})"/>
</svg>`;
}

function svgGirderTile(isBoss = false) {
    // 幻想和風：朱塗りの天空廻廊・浮遊石畳参道（64px周期シームレス）
    const h = isBoss ? 56 : 48;
    const midY = h / 2;
    const baseFill = isBoss ? '#240715' : '#4a101b';
    const railFill = isBoss ? '#b81d44' : '#a81e2c';
    const goldCol = isBoss ? '#ffe27a' : '#f4c762';
    const stoneCol = isBoss ? '#4d1930' : '#3d2538';
    const latticeCol = isBoss ? '#ff8866' : '#dd5566';

    let units = '';
    for (let x = 0; x < 256; x += 64) {
        // 菱組子格子と敷石区切り
        units += `
      <rect x="${x + 2}" y="11" width="60" height="${h - 22}" rx="2" fill="${stoneCol}" fill-opacity="0.82"/>
      <path d="M${x + 2} ${midY} L${x + 32} 12 L${x + 62} ${midY} L${x + 32} ${h - 12} Z" fill="none" stroke="${latticeCol}" stroke-width="1.8" stroke-opacity="0.65"/>
      <line x1="${x}" y1="10" x2="${x}" y2="${h - 10}" stroke="${railFill}" stroke-width="3.5"/>
      <!-- 小さな黄金の霊灯または紙垂 -->
      ${isBoss
        ? `<polygon points="${x + 32},14 ${x + 38},24 ${x + 32},34 ${x + 26},24" fill="#ffffff" fill-opacity="0.88" stroke="${goldCol}" stroke-width="1.2"/>`
        : `<circle cx="${x + 32}" cy="${midY}" r="4.5" fill="${goldCol}" fill-opacity="0.9"/><circle cx="${x + 32}" cy="${midY}" r="2" fill="#ffffff"/>`
      }
    `;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="${h}" viewBox="0 0 256 ${h}">
  <rect x="0" y="6" width="256" height="${h - 12}" fill="${baseFill}" fill-opacity="0.95"/>
  ${units}
  <!-- 上部朱塗り欄干＋金箔縁 -->
  <rect x="0" y="2" width="256" height="8" fill="${railFill}"/>
  <rect x="0" y="2" width="256" height="2.4" fill="${goldCol}"/>
  <!-- 下部朱塗り欄干＋影縁 -->
  <rect x="0" y="${h - 10}" width="256" height="8" fill="${railFill}"/>
  <rect x="0" y="${h - 4}" width="256" height="2" fill="#1e050b"/>
</svg>`;
}

function svgLadderTile() {
    // 朱塗り手すりの昇天石階（32px周期シームレス）
    let steps = '';
    for (let y = 12; y < 128; y += 32) {
        steps += `
      <rect x="13" y="${y}" width="38" height="9" rx="2" fill="#b8c8e0"/>
      <rect x="13" y="${y}" width="38" height="3" rx="1" fill="#ffffff" fill-opacity="0.9"/>
      <circle cx="13" cy="${y + 4.5}" r="2.5" fill="#ffd877"/>
      <circle cx="51" cy="${y + 4.5}" r="2.5" fill="#ffd877"/>
    `;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="128" viewBox="0 0 64 128">
  <!-- 中央を貫く淡い霊気導き光 -->
  <rect x="28" y="0" width="8" height="128" fill="#ffe699" fill-opacity="0.16"/>
  <!-- 左右の朱塗り手すり柱 -->
  <rect x="7" y="0" width="9" height="128" fill="#8f1826"/>
  <rect x="9" y="0" width="3.2" height="128" fill="#ff5566"/>
  <rect x="48" y="0" width="9" height="128" fill="#8f1826"/>
  <rect x="50" y="0" width="3.2" height="128" fill="#ff5566"/>
  ${steps}
</svg>`;
}

function svgNodeNormal() {
    // 深藍漆塗り＋金細工二重神紋リング＋四方花弁飾り
    return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <defs>
    <radialGradient id="nnBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1a1d40"/>
      <stop offset="75%" stop-color="#0d1026"/>
      <stop offset="100%" stop-color="#050714"/>
    </radialGradient>
  </defs>
  <circle cx="80" cy="80" r="64" fill="url(#nnBg)" stroke="#c89e48" stroke-width="3.5"/>
  <circle cx="80" cy="80" r="54" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-opacity="0.6" stroke-dasharray="8 6"/>
  <path d="M80 18 L86 30 L80 36 L74 30 Z M80 142 L86 130 L80 124 L74 130 Z M18 80 L30 74 L36 80 L30 86 Z M142 80 L130 74 L124 80 L130 86 Z" fill="#ffdd88" fill-opacity="0.85"/>
  <circle cx="80" cy="80" r="41" fill="#10142e" stroke="#f0c868" stroke-width="1.6" stroke-opacity="0.75"/>
</svg>`;
}

function svgNodeSelected() {
    // 東方風八芒神紋＋四方の御札風照準飾り
    return `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <defs>
    <radialGradient id="nsGlow" cx="50%" cy="50%" r="50%">
      <stop offset="52%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="76%" stop-color="#ffffff" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="96" cy="96" r="92" fill="url(#nsGlow)"/>
  <g fill="none" stroke="#ffffff">
    <circle cx="96" cy="96" r="78" stroke-width="2.8" stroke-opacity="0.95"/>
    <circle cx="96" cy="96" r="68" stroke-width="1.6" stroke-opacity="0.72" stroke-dasharray="10 6"/>
    <polygon points="96,18 151,41 174,96 151,151 96,174 41,151 18,96 41,41" stroke-width="1.4" stroke-opacity="0.5"/>
    <!-- 四方の御札風照準飾り -->
    <polygon points="96,4 103,18 96,26 89,18" fill="#ffffff" fill-opacity="0.95"/>
    <polygon points="96,188 103,174 96,166 89,174" fill="#ffffff" fill-opacity="0.95"/>
    <polygon points="4,96 18,89 26,96 18,103" fill="#ffffff" fill-opacity="0.95"/>
    <polygon points="188,96 174,89 166,96 174,103" fill="#ffffff" fill-opacity="0.95"/>
  </g>
</svg>`;
}

function svgNodeCleared() {
    // 黄金漆枠＋頂上の桜星クリア章
    return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <defs>
    <radialGradient id="ncBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#302312"/>
      <stop offset="75%" stop-color="#17110a"/>
      <stop offset="100%" stop-color="#090704"/>
    </radialGradient>
  </defs>
  <circle cx="80" cy="80" r="64" fill="url(#ncBg)" stroke="#ffcf44" stroke-width="4.2"/>
  <circle cx="80" cy="80" r="54" fill="none" stroke="#ffeaa8" stroke-width="1.6" stroke-opacity="0.8"/>
  <polygon points="80,14 86,28 101,28 89,37 94,51 80,42 66,51 71,37 59,28 74,28" fill="#ffd944" stroke="#ffffff" stroke-width="1.2" transform="translate(0 -6)"/>
  <circle cx="80" cy="80" r="41" fill="#1b140c" stroke="#ffbb33" stroke-width="1.6"/>
</svg>`;
}

function svgNodeBoss() {
    // 紅月オーラ＋朱塗り鳥居笠木＆金冠＋二重六芒神紋の最終ボス玉座
    return `<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224" viewBox="0 0 224 224">
  <defs>
    <radialGradient id="nbGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#440b22"/>
      <stop offset="68%" stop-color="#220514"/>
      <stop offset="86%" stop-color="#ff2255" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#ff2255" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="112" cy="112" r="106" fill="url(#nbGlow)"/>
  <!-- 左右の紙垂飾り -->
  <polygon points="24,112 46,94 38,112 46,130" fill="#ffbb44" stroke="#ffffff" stroke-width="1.4"/>
  <polygon points="200,112 178,94 186,112 178,130" fill="#ffbb44" stroke="#ffffff" stroke-width="1.4"/>
  <circle cx="112" cy="112" r="76" fill="#2a0616" stroke="#ffbb33" stroke-width="4.2"/>
  <circle cx="112" cy="112" r="66" fill="none" stroke="#ff4477" stroke-width="2.4" stroke-dasharray="10 6"/>
  <polygon points="112,46 168,144 56,144" fill="none" stroke="#ffd277" stroke-width="2" stroke-opacity="0.78"/>
  <polygon points="112,178 56,80 168,80" fill="none" stroke="#ffd277" stroke-width="2" stroke-opacity="0.78"/>
  <!-- 鳥居笠木風クラウン -->
  <path d="M68 28 Q112 40 156 28 L152 37 Q112 47 72 37 Z" fill="#dd2244" stroke="#ffdd66" stroke-width="1.5"/>
  <rect x="80" y="40" width="64" height="5" fill="#ffdd66"/>
</svg>`;
}

function svgPlayerCursor() {
    // 紅白の翼／リボンを纏った輝く霊魂・星核マーカー
    return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="pcGlow" cx="50%" cy="54%" r="48%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>
      <stop offset="42%" stop-color="#ff88aa" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#ff2255" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- 下部ホバー霊光輪 -->
  <ellipse cx="64" cy="96" rx="44" ry="13" fill="url(#pcGlow)"/>
  <ellipse cx="64" cy="96" rx="34" ry="8.5" fill="none" stroke="#ffdd88" stroke-width="2" stroke-opacity="0.92"/>
  <!-- 紅白の翼・御札リボン -->
  <path d="M56 58 Q30 42 18 62 Q34 68 54 68 Z" fill="#ff3355" stroke="#ffffff" stroke-width="1.8"/>
  <path d="M72 58 Q98 42 110 62 Q94 68 74 68 Z" fill="#ff3355" stroke="#ffffff" stroke-width="1.8"/>
  <!-- 中央の星核 -->
  <polygon points="64,24 72,48 96,56 72,64 64,88 56,64 32,56 56,48" fill="#ffffff" stroke="#ff6688" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="64" cy="56" r="9" fill="#ffebaa"/>
  <!-- 上向き金ポインタ -->
  <polygon points="64,6 72,17 56,17" fill="#ffdd55"/>
</svg>`;
}

function svgBossEmblem(idx) {
    const colors = [
        ['#ff3355', '#ffbb33'],
        ['#00e5ff', '#ff33cc'],
        ['#33ee88', '#aa55ff'],
        ['#33ddff', '#ff44aa'],
        ['#9944ff', '#ff2244'],
        ['#3388ff', '#ff3377'],
        ['#22eeff', '#ffaa22'],
    ];
    const [c1, c2] = colors[idx] || colors[0];
    let inner = '';
    switch (idx) {
        case 0: // 紅蓮花五芒星
            inner = `
              <polygon points="96,24 114,74 166,74 124,104 140,154 96,124 52,154 68,104 26,74 78,74" fill="${c1}" fill-opacity="0.28" stroke="${c1}" stroke-width="3"/>
              <circle cx="96" cy="96" r="24" fill="${c2}" fill-opacity="0.35" stroke="#ffffff" stroke-width="2.5"/>`;
            break;
        case 1: // 音波共振リング
            inner = `
              <circle cx="96" cy="96" r="64" stroke="${c1}" stroke-width="3"/>
              <circle cx="96" cy="96" r="44" stroke="${c2}" stroke-width="3" stroke-dasharray="10 6"/>
              <path d="M36 96 Q66 56 96 96 T156 96" stroke="#ffffff" stroke-width="3"/>
              <path d="M36 96 Q66 136 96 96 T156 96" stroke="${c1}" stroke-width="2.5"/>`;
            break;
        case 2: // 双軌道振り子
            inner = `
              <ellipse cx="96" cy="96" rx="66" ry="28" stroke="${c1}" stroke-width="2.8" transform="rotate(35 96 96)"/>
              <ellipse cx="96" cy="96" rx="66" ry="28" stroke="${c2}" stroke-width="2.8" transform="rotate(-35 96 96)"/>
              <circle cx="96" cy="96" r="16" fill="#ffffff" fill-opacity="0.9"/>
              <circle cx="50" cy="64" r="9" fill="${c1}" stroke="#ffffff" stroke-width="2"/>
              <circle cx="142" cy="128" r="9" fill="${c2}" stroke="#ffffff" stroke-width="2"/>`;
            break;
        case 3: // ペンローズ幾何学
            inner = `
              <polygon points="96,24 158,132 34,132" stroke="${c1}" stroke-width="3"/>
              <polygon points="96,168 34,60 158,60" stroke="${c2}" stroke-width="3"/>
              <polygon points="96,52 136,120 56,120" fill="${c1}" fill-opacity="0.2" stroke="#ffffff" stroke-width="2"/>`;
            break;
        case 4: // 時の歯車と針
            inner = `
              <circle cx="96" cy="96" r="62" stroke="${c1}" stroke-width="3.5" stroke-dasharray="12 6"/>
              <circle cx="96" cy="96" r="46" stroke="${c2}" stroke-width="2.5"/>
              <line x1="96" y1="96" x2="96" y2="44" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
              <line x1="96" y1="96" x2="132" y2="116" stroke="${c2}" stroke-width="3.5" stroke-linecap="round"/>
              <circle cx="96" cy="96" r="7" fill="#ffffff"/>`;
            break;
        case 5: // 二重銀河渦
            inner = `
              <path d="M96 96 C120 60 160 70 164 106 C168 142 126 168 88 156" stroke="${c1}" stroke-width="3.5"/>
              <path d="M96 96 C72 132 32 122 28 86 C24 50 66 24 104 36" stroke="${c2}" stroke-width="3.5"/>
              <circle cx="96" cy="96" r="18" fill="#ffffff" fill-opacity="0.85"/>`;
            break;
        default: // 6: プリズム鏡結晶
            inner = `
              <polygon points="96,18 156,96 96,174 36,96" fill="${c1}" fill-opacity="0.22" stroke="${c1}" stroke-width="3"/>
              <polygon points="96,36 138,96 96,156 54,96" fill="${c2}" fill-opacity="0.25" stroke="${c2}" stroke-width="2.5"/>
              <line x1="96" y1="18" x2="96" y2="174" stroke="#ffffff" stroke-width="2"/>
              <line x1="36" y1="96" x2="156" y2="96" stroke="#ffffff" stroke-width="2"/>`;
            break;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <defs>
    <radialGradient id="emb_${idx}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.32"/>
      <stop offset="70%" stop-color="${c2}" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="96" cy="96" r="90" fill="url(#emb_${idx})"/>
  <g fill="none">
    <circle cx="96" cy="96" r="80" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.35"/>
    ${inner}
  </g>
</svg>`;
}

export function buildMapSvgMap() {
    const map = {
        map_sky_bg: svgMapSkyBg(),
        map_cloud_far: svgMapCloud(false),
        map_cloud_near: svgMapCloud(true),
        map_girder_tile: svgGirderTile(false),
        map_girder_boss: svgGirderTile(true),
        map_ladder_tile: svgLadderTile(),
        map_node_normal: svgNodeNormal(),
        map_node_selected: svgNodeSelected(),
        map_node_cleared: svgNodeCleared(),
        map_node_boss: svgNodeBoss(),
        map_player_cursor: svgPlayerCursor(),
    };
    for (let i = 0; i < 7; i++) {
        map[`map_boss_emblem_${i}`] = svgBossEmblem(i);
    }
    return map;
}

const mapTextureCache = new Map();
let mapPreloadPromise = null;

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
                resolve(PIXI.Texture.from(canvas));
            } catch (e) {
                console.warn('Map SVG rasterize failed:', e);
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

export async function preloadMapVisualAssets() {
    if (mapPreloadPromise) return mapPreloadPromise;
    mapPreloadPromise = (async () => {
        const svgMap = buildMapSvgMap();
        const entries = Object.entries(svgMap);
        await Promise.all(entries.map(async ([key, svg]) => {
            const tex = await rasterizeSvgToTexture(svg);
            if (tex) {
                mapTextureCache.set(key, tex);
            }
        }));
    })();
    return mapPreloadPromise;
}

export function getMapVisualTexture(key) {
    return mapTextureCache.get(key) || null;
}
