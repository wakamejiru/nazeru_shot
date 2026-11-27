import {
    ImageAssetPaths,
    MusicOrVoicePaths,
    CharacterTypeEnum,
    character_info_list,
    MainBulletEnum,
    main_bulled_info_list,
    SubBulletEnum,
    sub_bulled_info_list,
} from '../game_status.js';
import {
    BaseScreen,
    SCREEN_STATE,
    MapIndex,
    DifficultyLevel,
    ChangeCharaIndex,
} from './BaseScreen.js';
import { STAGE_METADATA } from '../MapVisualAssets.js';
import { ADD_BLEND, preloadVisualAssets, getVisualTexture } from '../VisualAssets.js';
import {
    CHARA_METADATA,
    DIFFICULTY_METADATA,
    preloadUiVisualAssets,
    getUiVisualTexture,
    isPixiV8,
    makeStrokeOpt,
    fillRect,
    drawRoundedPanel,
    drawOrnateLacquerCard,
    strokeLine,
    makeInteractive,
    createAmbientPetals,
    updateAmbientPetals,
    loadSystemSe,
    playSystemSe,
    fitLogicalRoot,
} from '../UiVisualAssets.js';

const BASE_W = 1920;
const BASE_H = 1080;

const CharaImagePath = Object.freeze({
    CharaSelect1: 'CharaSelect1',
    CharaSelect2: 'CharaSelect2',
    CharaSelect3: 'CharaSelect3',
    CharaSelect4: 'CharaSelect4',
    CharaSelect5: 'CharaSelect5',
});

export const ScreenImages = [
    'CharaBgScreen',
    'InfomationBgScreen1',
    'InfomationBgScreen2',
    'ArrowImageDown',
    'ArrowImageUp',
    ...Object.values(CharaImagePath),
];

export const InfomationBulletTexts = Object.freeze({
    RateOfFire: '発射速度',
    BulletSpeed: '弾の速度',
    MainBulleName1: 'メインバレット1',
    MainBulleName2: 'メインバレット2',
});

function drawCircleMask(g, radius) {
    g.clear();
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.circle(0, 0, radius).fill({ color: 0xffffff, alpha: 1 });
    } else {
        g.beginFill(0xffffff, 1);
        g.drawCircle(0, 0, radius);
        g.endFill();
    }
}

export class CharaSelectScreen extends BaseScreen {
    /**
     * コンストラクタ
     * @param {PIXI.Application} App - メインPixiインスタンス
     * @param {SCREEN_STATE} ScreenState - このインスタンスがどの画面を指すか
     */
    constructor(App, ScreenState) {
        super(App, ScreenState);
        this.ScreenTextures = [];
        this.ScreenBackgroundImage = null;
        this.buttons = [];
        this.scrollSpeed = 8;

        this.selectedCharaIndex = 0;
        this.InputCooldown = 0;
        this.COOLDOWN_TIME = 0.2;
        this.RotationCharaNow = false;

        this._elapsed = 0;
        this._mouseConfirmed = false;
        this._mouseCancelled = false;
        this._confirmSound = null;
        this.ambientPetals = [];
        this.medallions = [];
    }

    /**
     * 初期化を行う
     */
    async InitializeScreen(InitialScale) {
        this.NowScale = InitialScale;
        await Promise.all([
            preloadUiVisualAssets(),
            preloadVisualAssets(),
            this.LoadScreenAssetsForPixi(),
        ]);

        this._confirmSound = loadSystemSe(MusicOrVoicePaths.system45);

        this.ScreenContainer = new PIXI.Container();
        this.App.stage.addChild(this.ScreenContainer);

        this.LetterboxBg = new PIXI.Graphics();
        this.ScreenContainer.addChild(this.LetterboxBg);

        this.RootContainer = new PIXI.Container();
        this.ScreenContainer.addChild(this.RootContainer);

        // --- 背景レイヤー ---
        this.ScreenBackgroundImage = new PIXI.Sprite(getUiVisualTexture('ui_chara_bg'));
        this.ScreenBackgroundImage.anchor.set(0);
        this.ScreenBackgroundImage.width = BASE_W;
        this.ScreenBackgroundImage.height = BASE_H;
        this.RootContainer.addChild(this.ScreenBackgroundImage);

        this.BgCircleOuter = new PIXI.Sprite(getVisualTexture('magic_circle_boss'));
        this.BgCircleOuter.anchor.set(0.5);
        this.BgCircleOuter.x = 1430;
        this.BgCircleOuter.y = 540;
        this.BgCircleOuter.width = 680;
        this.BgCircleOuter.height = 680;
        this.BgCircleOuter.tint = 0xe84d3d;
        this.BgCircleOuter.alpha = 0.26;
        this.BgCircleOuter.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.BgCircleOuter);

        this.BgCircleInner = new PIXI.Sprite(getVisualTexture('magic_circle_spell'));
        this.BgCircleInner.anchor.set(0.5);
        this.BgCircleInner.x = 1430;
        this.BgCircleInner.y = 540;
        this.BgCircleInner.width = 480;
        this.BgCircleInner.height = 480;
        this.BgCircleInner.tint = 0xffd884;
        this.BgCircleInner.alpha = 0.2;
        this.BgCircleInner.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.BgCircleInner);

        this.ambientPetals = createAmbientPetals(this.RootContainer, 18, BASE_W, BASE_H, 'ui_sakura_petal');

        // --- 上部ヘッダー（自機選択 ＋ 選択中ステージ・難易度表示） ---
        this._buildHeader();

        // --- 左：自機プロフィール・装備・スキル詳細パネル ---
        this._buildInfoPanels();

        // --- 右：回転式メダリオンホイール ---
        this._buildRotaryWheel();

        this._refreshMissionContext();
        this._refreshCharacterInfo();
        this._updateMedallionTargets(true);
        this.ResizeScreen(this.App, InitialScale);
        super.SetScreenVisible(false);
    }

    _buildHeader() {
        const bg = new PIXI.Graphics();
        drawOrnateLacquerCard(bg, 64, 28, BASE_W - 128, 88, 14, 0xc9283e, 0x12091d, 0.92, 0xe6c37a);
        this.RootContainer.addChild(bg);

        const title = new PIXI.Text('CHARACTER SELECT', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 40,
            fontWeight: 'bold',
            letterSpacing: 3,
            fill: '#ffd884',
            ...makeStrokeOpt('#120518', 4),
        }));
        title.anchor.set(0, 0.5);
        title.x = 104;
        title.y = 72;
        this.RootContainer.addChild(title);

        const jpSub = new PIXI.Text('― 自機選択 ―', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 28,
            letterSpacing: 4,
            fill: '#fff4de',
            ...makeStrokeOpt('#120518', 3),
        }));
        jpSub.anchor.set(0, 0.5);
        jpSub.x = 610;
        jpSub.y = 72;
        this.RootContainer.addChild(jpSub);

        this.MissionTargetText = new PIXI.Text('壱ノ段 — 紅霧の麓  |  NORMAL', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 24,
            fill: '#ffdd88',
            align: 'right',
            ...makeStrokeOpt('#120518', 3),
        }));
        this.MissionTargetText.anchor.set(1, 0.5);
        this.MissionTargetText.x = BASE_W - 104;
        this.MissionTargetText.y = 72;
        this.RootContainer.addChild(this.MissionTargetText);
    }

    _buildInfoPanels() {
        const leftX = 64;
        const leftW = 970;

        // 1. キャラクタープロフィール & 機体性能カード
        this.ProfileCardBg = new PIXI.Graphics();
        this.RootContainer.addChild(this.ProfileCardBg);

        this.CharaCodeText = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 22,
            letterSpacing: 2,
            fill: '#e6c37a',
        }));
        this.CharaCodeText.x = leftX + 36;
        this.CharaCodeText.y = 166;
        this.RootContainer.addChild(this.CharaCodeText);

        this.CharaNameText = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 48,
            fontWeight: 'bold',
            fill: '#fff4de',
            ...makeStrokeOpt('#120518', 4),
        }));
        this.CharaNameText.x = leftX + 36;
        this.CharaNameText.y = 200;
        this.RootContainer.addChild(this.CharaNameText);

        this.CharaStatusBg = new PIXI.Graphics();
        this.RootContainer.addChild(this.CharaStatusBg);

        this.CharaStatusText = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 20,
            fill: '#fff4de',
        }));
        this.CharaStatusText.anchor.set(1, 0.5);
        this.CharaStatusText.x = leftX + leftW - 44;
        this.CharaStatusText.y = 198;
        this.RootContainer.addChild(this.CharaStatusText);

        this.CharaTaglineText = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 24,
            fill: '#e8d9c5',
            wordWrap: true,
            wordWrapWidth: leftW - 72,
        }));
        this.CharaTaglineText.x = leftX + 36;
        this.CharaTaglineText.y = 266;
        this.RootContainer.addChild(this.CharaTaglineText);

        // 実スペック取得（Type1ベース）
        const type1 = character_info_list[CharacterTypeEnum.TYPE_1] || {};
        const mainB = main_bulled_info_list[MainBulletEnum.M_BULLET_1] || {};
        const subB = sub_bulled_info_list[SubBulletEnum.S_BULLET_1] || {};

        const specs = [
            { label: '最大体力', val: `${type1.character_maxhp ?? 250}`, ratio: 0.78, color: 0x33dd88 },
            { label: '移動速度', val: `${type1.character_speed ?? 450}`, ratio: 0.72, color: 0x44bbff },
            { label: '当たり判定', val: `${(type1.hitpoint_radius ?? 6.0).toFixed(1)} px`, ratio: 0.35, color: 0xff77aa },
        ];

        const barStartY = 330;
        specs.forEach((sp, i) => {
            const by = barStartY + i * 44;
            const lbl = new PIXI.Text(sp.label, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 22,
                fill: '#d9c5a0',
            }));
            lbl.x = leftX + 36;
            lbl.y = by;
            this.RootContainer.addChild(lbl);

            const track = new PIXI.Graphics();
            drawRoundedPanel(track, leftX + 190, by + 4, 570, 20, 6, 0x0c0614, 0.95, 1, 0x5c446b, 0.6);
            this.RootContainer.addChild(track);

            const bar = new PIXI.Graphics();
            drawRoundedPanel(bar, leftX + 192, by + 6, Math.round(566 * sp.ratio), 16, 5, sp.color, 0.92, 0, 0, 0);
            this.RootContainer.addChild(bar);

            const vTxt = new PIXI.Text(sp.val, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 22,
                fill: '#fff4de',
                align: 'right',
            }));
            vTxt.anchor.set(1, 0);
            vTxt.x = leftX + leftW - 40;
            vTxt.y = by;
            this.RootContainer.addChild(vTxt);
        });

        // 2. 武器・スキル詳細パネル
        const weaponBg = new PIXI.Graphics();
        drawOrnateLacquerCard(weaponBg, leftX, 490, leftW, 388, 16, 0xe6c37a, 0x150a1e, 0.93, 0xe6c37a);
        this.RootContainer.addChild(weaponBg);

        const secTitle1 = new PIXI.Text('装備武装  //  WEAPONS', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 24,
            fill: '#ffd884',
            ...makeStrokeOpt('#100414', 3),
        }));
        secTitle1.x = leftX + 36;
        secTitle1.y = 514;
        this.RootContainer.addChild(secTitle1);

        const weaponRows = [
            {
                name: `主砲 (${mainB.bullet_number ?? 3}WAY 扇状弾)`,
                speed: `弾速 ${mainB.y_speed ?? 1500}`,
                power: `威力 ${mainB.damage ?? 25}`,
                rate: `間隔 ${mainB.rate ?? 0.2}s`,
            },
            {
                name: `副砲 (${subB.bullet_number ?? 6}連拡散弾)`,
                speed: `弾速 ${subB.y_speed ?? 1200}`,
                power: `威力 ${subB.damage ?? 7}`,
                rate: `間隔 ${subB.rate ?? 0.2}s`,
            },
        ];

        weaponRows.forEach((w, idx) => {
            const ry = 556 + idx * 46;
            const rowBg = new PIXI.Graphics();
            drawRoundedPanel(rowBg, leftX + 34, ry, leftW - 68, 38, 8, 0x20102b, 0.85, 1, 0x7a5c8a, 0.5);
            this.RootContainer.addChild(rowBg);

            const nTxt = new PIXI.Text(w.name, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 21,
                fill: '#fff4de',
            }));
            nTxt.x = leftX + 52;
            nTxt.y = ry + 7;
            this.RootContainer.addChild(nTxt);

            const statTxt = new PIXI.Text(`${w.speed}   |   ${w.power}   |   ${w.rate}`, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 20,
                fill: '#99ddff',
                align: 'right',
            }));
            statTxt.anchor.set(1, 0);
            statTxt.x = leftX + leftW - 54;
            statTxt.y = ry + 8;
            this.RootContainer.addChild(statTxt);
        });

        const div = new PIXI.Graphics();
        strokeLine(div, leftX + 36, 664, leftX + leftW - 36, 664, 1.5, 0xe6c37a, 0.45);
        this.RootContainer.addChild(div);

        const secTitle2 = new PIXI.Text('固有霊術  //  SKILLS & ULT', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 24,
            fill: '#ffd884',
            ...makeStrokeOpt('#100414', 3),
        }));
        secTitle2.x = leftX + 36;
        secTitle2.y = 678;
        this.RootContainer.addChild(secTitle2);

        const skillLines = [
            { tag: 'SKILL 1', color: '#77ddff', desc: '15秒ごとに4秒間、射撃が敵を追尾する誘導弾へと変化' },
            { tag: 'SKILL 2', color: '#77ffaa', desc: '7秒ごとに霊力を紡ぎ、自機の体力を自動回復する' },
            { tag: 'ULT [X/Space]', color: '#ffbb55', desc: '一定時間 完全無敵化＋高密度追尾強化（霊玉消費）' },
        ];

        skillLines.forEach((sk, idx) => {
            const sy = 720 + idx * 46;
            const tagTxt = new PIXI.Text(sk.tag, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 21,
                fontWeight: 'bold',
                fill: sk.color,
            }));
            tagTxt.x = leftX + 40;
            tagTxt.y = sy;
            this.RootContainer.addChild(tagTxt);

            const descTxt = new PIXI.Text(sk.desc, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 21,
                fill: '#f0e6d2',
            }));
            descTxt.x = leftX + 245;
            descTxt.y = sy;
            this.RootContainer.addChild(descTxt);
        });

        // 3. 左下アクションボタン群（戻る ＆ 出撃）
        this.BackBtn = new PIXI.Container();
        this.BackBtn.x = leftX;
        this.BackBtn.y = 906;
        const backBg = new PIXI.Graphics();
        drawRoundedPanel(backBg, 0, 0, 320, 76, 14, 0x24132e, 0.94, 2, 0xe6c37a, 0.78);
        this.BackBtn.addChild(backBg);
        const backTxt = new PIXI.Text('← マップへ戻る', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 26,
            fill: '#e6c37a',
            ...makeStrokeOpt('#100414', 3),
        }));
        backTxt.anchor.set(0.5);
        backTxt.x = 160;
        backTxt.y = 38;
        this.BackBtn.addChild(backTxt);
        makeInteractive(this.BackBtn);
        this.BackBtn.on('pointerdown', () => {
            this._mouseCancelled = true;
        });
        this.RootContainer.addChild(this.BackBtn);

        this.SortieBtn = new PIXI.Container();
        this.SortieBtn.x = leftX + 344;
        this.SortieBtn.y = 906;
        this.SortieBg = new PIXI.Graphics();
        drawOrnateLacquerCard(this.SortieBg, 0, 0, leftW - 344, 76, 14, 0xff5555, 0x5c1124, 0.97, 0xffd884);
        this.SortieBtn.addChild(this.SortieBg);
        const sortieTxt = new PIXI.Text('出撃 — SORTIE  [Enter / Z]', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 30,
            fontWeight: 'bold',
            letterSpacing: 2,
            fill: '#ffd884',
            ...makeStrokeOpt('#18040c', 4),
        }));
        sortieTxt.anchor.set(0.5);
        sortieTxt.x = (leftW - 344) * 0.5;
        sortieTxt.y = 38;
        this.SortieBtn.addChild(sortieTxt);
        makeInteractive(this.SortieBtn);
        this.SortieBtn.on('pointerdown', () => {
            this._mouseConfirmed = true;
        });
        this.RootContainer.addChild(this.SortieBtn);

        this._profileBounds = { leftX, py: 142, leftW, ph: 328 };
    }

    _buildRotaryWheel() {
        this.WheelContainer = new PIXI.Container();
        this.RootContainer.addChild(this.WheelContainer);

        this.medallions = CHARA_METADATA.map((meta, idx) => {
            const c = new PIXI.Container();
            c._index = idx;
            c._targetX = 1430;
            c._targetY = 540;
            c._targetScale = 1.0;
            c._targetAlpha = 1.0;

            // 中身ポートレートまたは霊紋SVG
            let portraitTex = null;
            if (meta.usePortraitKey) {
                try {
                    const t = PIXI.Texture.from(meta.usePortraitKey);
                    if (t && t.width > 1) portraitTex = t;
                } catch (e) {
                    portraitTex = null;
                }
            }
            if (!portraitTex) {
                portraitTex = getUiVisualTexture(meta.svgKey || 'ui_chara_silhouette_1');
            }

            const portrait = new PIXI.Sprite(portraitTex);
            portrait.anchor.set(0.5);
            // ui_chara_frame(360)の内金枠(r=149)にぴったり収める
            const imgScale = 298 / Math.max(1, Math.min(portrait.texture?.width || 298, portrait.texture?.height || 298));
            portrait.width = (portrait.texture?.width || 298) * imgScale;
            portrait.height = (portrait.texture?.height || 298) * imgScale;

            const circleMask = new PIXI.Graphics();
            drawCircleMask(circleMask, 148);
            portrait.mask = circleMask;
            c.addChild(circleMask);
            c.addChild(portrait);

            // 漆金装飾フレーム
            const frame = new PIXI.Sprite(getUiVisualTexture('ui_chara_frame'));
            frame.anchor.set(0.5);
            frame.width = 360;
            frame.height = 360;
            c.addChild(frame);

            // メダリオン下部の簡易ネームプレート
            const pill = new PIXI.Graphics();
            drawRoundedPanel(pill, -120, 152, 240, 38, 12, 0x160b1d, 0.94, 1.5, meta.accentColor, 0.9);
            c.addChild(pill);

            const nameTxt = new PIXI.Text(meta.name, new PIXI.TextStyle({
                fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
                fontSize: 22,
                fontWeight: 'bold',
                fill: '#fff4de',
                ...makeStrokeOpt('#100414', 3),
            }));
            nameTxt.anchor.set(0.5);
            nameTxt.y = 171;
            c.addChild(nameTxt);

            makeInteractive(c);
            c.on('pointerdown', () => {
                if (this.selectedCharaIndex === idx) {
                    this._mouseConfirmed = true;
                } else {
                    this.selectedCharaIndex = idx;
                    this._refreshCharacterInfo();
                    this._updateMedallionTargets(false);
                    playSystemSe(this._confirmSound, 0.45);
                }
            });

            this.WheelContainer.addChild(c);
            return c;
        });

        // クリック可能な上下ナビゲーション矢印
        this.ArrowUpBtn = this._createNavArrow(1415, 210, true, () => this._stepSelection(-1));
        this.ArrowDownBtn = this._createNavArrow(1415, 870, false, () => this._stepSelection(1));
        this.RootContainer.addChild(this.ArrowUpBtn);
        this.RootContainer.addChild(this.ArrowDownBtn);

        // 右下操作ガイド
        const wheelGuide = new PIXI.Text('[↑/↓ / W/S] 機体切替   [Esc / Backspace] 戻る', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 22,
            fill: '#e6c37a',
            align: 'center',
            ...makeStrokeOpt('#100414', 3),
        }));
        wheelGuide.anchor.set(0.5);
        wheelGuide.x = 1430;
        wheelGuide.y = 974;
        this.RootContainer.addChild(wheelGuide);
    }

    _createNavArrow(x, y, isUp, onClick) {
        const container = new PIXI.Container();
        container.x = x;
        container.y = y;
        container._baseY = y;

        const g = new PIXI.Graphics();
        drawRoundedPanel(g, -46, -24, 92, 48, 12, 0x1a0b24, 0.9, 2, 0xe6c37a, 0.85);
        container.addChild(g);

        const sym = new PIXI.Text(isUp ? '▲' : '▼', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 26,
            fill: '#ffd884',
        }));
        sym.anchor.set(0.5);
        container.addChild(sym);

        makeInteractive(container);
        container.on('pointerdown', onClick);
        return container;
    }

    _stepSelection(delta) {
        const len = CHARA_METADATA.length;
        this.selectedCharaIndex = (this.selectedCharaIndex + delta + len) % len;
        this._refreshCharacterInfo();
        this._updateMedallionTargets(false);
        playSystemSe(this._confirmSound, 0.45);
    }

    _updateMedallionTargets(immediate = false) {
        const len = this.medallions.length;
        if (len === 0) return;

        const sorted = [];
        for (let i = 0; i < len; i++) {
            let diff = i - this.selectedCharaIndex;
            if (diff > Math.floor(len / 2)) diff -= len;
            if (diff < -Math.floor(len / 2)) diff += len;

            const absD = Math.abs(diff);
            const targetX = 1415 + absD * absD * 68;
            const targetY = 540 + diff * 210;
            const targetScale = (diff === 0) ? 1.0 : (absD === 1 ? 0.56 : 0.36);
            const targetAlpha = (diff === 0) ? 1.0 : (absD === 1 ? 0.72 : 0.36);

            const m = this.medallions[i];
            m._targetX = targetX;
            m._targetY = targetY;
            m._targetScale = targetScale;
            m._targetAlpha = targetAlpha;

            if (immediate) {
                m.x = targetX;
                m.y = targetY;
                m.scale.set(targetScale);
                m.alpha = targetAlpha;
            }
            sorted.push({ absD, m });
        }

        // 奥行き順に並び替え（選択中が最前面）
        sorted.sort((a, b) => b.absD - a.absD);
        for (const item of sorted) {
            this.WheelContainer.addChild(item.m);
        }
    }

    _refreshCharacterInfo() {
        const meta = CHARA_METADATA[this.selectedCharaIndex] || CHARA_METADATA[0];
        if (this.ProfileCardBg && this._profileBounds) {
            const { leftX, py, leftW, ph } = this._profileBounds;
            drawOrnateLacquerCard(this.ProfileCardBg, leftX, py, leftW, ph, 16, meta.accentColor, 0x160b20, 0.94, 0xe6c37a);
        }
        if (this.CharaCodeText) {
            this.CharaCodeText.text = meta.code;
            this.CharaCodeText.style.fill = meta.accentHex;
        }
        if (this.CharaNameText) {
            this.CharaNameText.text = meta.name;
        }
        if (this.CharaStatusBg && this._profileBounds) {
            const { leftX, leftW } = this._profileBounds;
            const pillW = meta.isPrototype ? 356 : 204;
            drawRoundedPanel(
                this.CharaStatusBg,
                leftX + leftW - 30 - pillW,
                178,
                pillW,
                40,
                10,
                meta.isPrototype ? 0x2c1b0e : 0x0f2e20,
                0.92,
                1.5,
                meta.isPrototype ? 0xffcc77 : 0x77ffaa,
                0.85
            );
        }
        if (this.CharaStatusText) {
            this.CharaStatusText.text = meta.statusLabel;
            this.CharaStatusText.style.fill = meta.isPrototype ? '#ffcc77' : '#77ffaa';
        }
        if (this.CharaTaglineText) {
            this.CharaTaglineText.text = meta.tagline;
        }
        if (this.BgCircleOuter) {
            this.BgCircleOuter.tint = meta.accentColor;
        }
    }

    _refreshMissionContext() {
        const stage = STAGE_METADATA[MapIndex] || STAGE_METADATA[0];
        const diff = DIFFICULTY_METADATA[DifficultyLevel] || DIFFICULTY_METADATA[1];
        if (this.MissionTargetText) {
            this.MissionTargetText.text = `${stage.alt}・${stage.layerName}   |   ${diff.label.toUpperCase()}`;
        }
    }

    /**
     * リサイズ処理を行う
     */
    ResizeScreen(App, CurrentOverallScale) {
        if (!this.ScreenContainer) return;
        this.NowScale = CurrentOverallScale;
        fitLogicalRoot(this, this.LetterboxBg, this.RootContainer, App, BASE_W, BASE_H, 0x060410);
    }

    /**
     * 画面の開始を行う
     */
    StartScreen() {
        this._mouseConfirmed = false;
        this._mouseCancelled = false;
        this.InputCooldown = 0.2;
        this._refreshMissionContext();
        this._refreshCharacterInfo();
        this._updateMedallionTargets(true);
        super.StartScreen();
    }

    EndScreen() {
        this._mouseConfirmed = false;
        this._mouseCancelled = false;
        super.EndScreen();
    }

    async LoadScreenAssetsForPixi() {
        try {
            if (ImageAssetPaths.CharaSelect1) {
                await PIXI.Assets.load({ alias: 'CharaSelect1', src: ImageAssetPaths.CharaSelect1 });
                this.ScreenTextures.push(PIXI.Texture.from('CharaSelect1'));
            }
        } catch (e) {
            console.warn('CharaSelect1 load fallback to SVG emblem:', e);
        }
    }

    /**
     * ポーリングにて行う各画面の処理
     */
    EventPoll(DeltaTime, InputCurrentState) {
        super.EventPoll(DeltaTime, InputCurrentState);

        const dt = Math.min(DeltaTime || 0.016, 0.05);
        this._elapsed += dt;

        // アニメーション更新
        if (this.BgCircleOuter) this.BgCircleOuter.rotation += 0.16 * dt;
        if (this.BgCircleInner) this.BgCircleInner.rotation -= 0.24 * dt;
        if (this.SortieBg) {
            this.SortieBg.alpha = 0.88 + 0.12 * Math.sin(this._elapsed * 4.0);
        }
        if (this.ArrowUpBtn) {
            this.ArrowUpBtn.y = this.ArrowUpBtn._baseY - Math.sin(this._elapsed * 3.5) * 5;
        }
        if (this.ArrowDownBtn) {
            this.ArrowDownBtn.y = this.ArrowDownBtn._baseY + Math.sin(this._elapsed * 3.5) * 5;
        }
        for (const m of this.medallions) {
            const k = Math.min(1, 14 * dt);
            m.x += (m._targetX - m.x) * k;
            m.y += (m._targetY - m.y) * k;
            const curS = m.scale.x;
            m.scale.set(curS + (m._targetScale - curS) * k);
            m.alpha += (m._targetAlpha - m.alpha) * k;
        }
        updateAmbientPetals(this.ambientPetals, dt, this._elapsed, BASE_W, BASE_H);

        if (this.InputCooldown > 0) {
            this.InputCooldown -= DeltaTime;
        }

        const mouseConfirmed = this._mouseConfirmed;
        const mouseCancelled = this._mouseCancelled;
        this._mouseConfirmed = false;
        this._mouseCancelled = false;

        if ((!InputCurrentState && !mouseConfirmed && !mouseCancelled) || this.InputCooldown > 0) {
            return this.ScreenState;
        }

        let moveDelta = 0;
        let confirmed = mouseConfirmed;
        let cancelled = mouseCancelled;

        if (!confirmed && !cancelled && InputCurrentState) {
            if (InputCurrentState.gamepad) {
                const pad = InputCurrentState.gamepad;
                if (pad.dpad.up) moveDelta = -1;
                else if (pad.dpad.down) moveDelta = 1;
                if (pad.confirm) confirmed = true;
                if (pad.cancel) cancelled = true;
            } else {
                const keys = InputCurrentState.keys;
                if (keys.has('ArrowUp') || keys.has('KeyW')) moveDelta = -1;
                else if (keys.has('ArrowDown') || keys.has('KeyS')) moveDelta = 1;
                else if (keys.has('Enter') || keys.has('KeyZ') || keys.has('Space')) confirmed = true;
                else if (keys.has('Escape') || keys.has('Backspace')) cancelled = true;
            }
        }

        if (cancelled) {
            playSystemSe(this._confirmSound, 0.5);
            this.InputCooldown = this.COOLDOWN_TIME;
            return SCREEN_STATE.STAGE_SELECT;
        }

        if (moveDelta !== 0) {
            this.InputCooldown = this.COOLDOWN_TIME;
            this._stepSelection(moveDelta);
        } else if (confirmed) {
            playSystemSe(this._confirmSound, 0.65);
            this.InputCooldown = this.COOLDOWN_TIME;
            ChangeCharaIndex(this.selectedCharaIndex);
            return SCREEN_STATE.GAMEPLAY;
        }

        return this.ScreenState;
    }

    Sound() {}

    updateButtonSelection() {}

    UpdateBulletSkillInfomation() {
        this._refreshCharacterInfo();
    }
}
