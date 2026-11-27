import { MusicOrVoicePaths } from '../game_status.js';
import { BaseScreen, SCREEN_STATE, DifficultyLevel, ChangeDifficultyLevel } from './BaseScreen.js';
import { ADD_BLEND, preloadVisualAssets, getVisualTexture } from '../VisualAssets.js';
import {
    DIFFICULTY_METADATA,
    preloadUiVisualAssets,
    getUiVisualTexture,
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

export const ScreenImages = [
    'titleImageBg',
];

const BASE_W = 1920;
const BASE_H = 1080;

export class DifficultySelectScreen extends BaseScreen {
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
        this.descriptionContainer = null;
        this.descriptionBackground = null;
        this.descriptionText = null;

        this.NowSelectButton = 'Easy';
        this.selectedButtonIndex = 1;
        this.InputCooldown = 0;
        this.COOLDOWN_TIME = 0.18;

        this._elapsed = 0;
        this._mouseConfirmed = false;
        this._confirmSound = null;
        this._crestPop = 1.0;
        this.ambientPetals = [];

        this.listX = 95;
        this.listStartY = 185;
        this.listStepY = 144;
        this.listWidth = 620;
        this.listHeight = 122;
    }

    /**
     * 初期化を行う
     */
    async InitializeScreen(InitialScale) {
        this.NowScale = InitialScale;
        await Promise.all([
            preloadUiVisualAssets(),
            preloadVisualAssets(),
        ]);

        this._confirmSound = loadSystemSe(MusicOrVoicePaths.system45);

        this.ScreenContainer = new PIXI.Container();
        this.App.stage.addChild(this.ScreenContainer);

        this.LetterboxBg = new PIXI.Graphics();
        this.ScreenContainer.addChild(this.LetterboxBg);

        this.RootContainer = new PIXI.Container();
        this.ScreenContainer.addChild(this.RootContainer);

        // --- 背景レイヤー ---
        this.ScreenBackgroundImage = new PIXI.Sprite(getUiVisualTexture('ui_diff_bg'));
        this.ScreenBackgroundImage.anchor.set(0);
        this.ScreenBackgroundImage.width = BASE_W;
        this.ScreenBackgroundImage.height = BASE_H;
        this.RootContainer.addChild(this.ScreenBackgroundImage);

        this.BgTintWash = new PIXI.Graphics();
        this.RootContainer.addChild(this.BgTintWash);

        this.BgAuraSprite = new PIXI.Sprite(getVisualTexture('fx_flare'));
        this.BgAuraSprite.anchor.set(0.5);
        this.BgAuraSprite.x = 1310;
        this.BgAuraSprite.y = 400;
        this.BgAuraSprite.width = 1120;
        this.BgAuraSprite.height = 1120;
        this.BgAuraSprite.alpha = 0.34;
        this.BgAuraSprite.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.BgAuraSprite);

        this.ambientPetals = createAmbientPetals(this.RootContainer, 22, BASE_W, BASE_H, 'ui_sakura_petal');

        // --- 上部ヘッダー ---
        this._buildHeader();

        // --- 左：難易度リスト ---
        this._buildDifficultyList();

        // --- 右：紋章＆詳細ショーケースパネル ---
        this._buildShowcasePanel();

        // --- 下部操作フッター ---
        this._buildFooterBar();

        this.selectedButtonIndex = Math.max(0, Math.min(3, DifficultyLevel));
        this.updateButtonSelection();
        this.ResizeScreen(this.App, InitialScale);
        super.SetScreenVisible(false);
    }

    _buildHeader() {
        const headerBg = new PIXI.Graphics();
        drawOrnateLacquerCard(headerBg, 70, 32, BASE_W - 140, 96, 14, 0xc9283e, 0x12091d, 0.92, 0xe6c37a);
        this.RootContainer.addChild(headerBg);

        const title = new PIXI.Text('DIFFICULTY SELECT', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 42,
            fontWeight: 'bold',
            letterSpacing: 4,
            fill: '#ffd884',
            ...makeStrokeOpt('#120518', 4),
        }));
        title.anchor.set(0, 0.5);
        title.x = 115;
        title.y = 80;
        this.RootContainer.addChild(title);

        const jpSub = new PIXI.Text('― 難易度選択 ―', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 30,
            letterSpacing: 6,
            fill: '#fff4de',
            ...makeStrokeOpt('#120518', 3),
        }));
        jpSub.anchor.set(0.5);
        jpSub.x = BASE_W * 0.5 + 40;
        jpSub.y = 80;
        this.RootContainer.addChild(jpSub);

        this.HeaderRankBadge = new PIXI.Text('STANDARD', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 24,
            letterSpacing: 3,
            fill: '#22cc77',
            ...makeStrokeOpt('#0f0414', 3),
        }));
        this.HeaderRankBadge.anchor.set(1, 0.5);
        this.HeaderRankBadge.x = BASE_W - 115;
        this.HeaderRankBadge.y = 80;
        this.RootContainer.addChild(this.HeaderRankBadge);
    }

    _buildDifficultyList() {
        this.ListContainer = new PIXI.Container();
        this.RootContainer.addChild(this.ListContainer);

        this.buttons = [];
        DIFFICULTY_METADATA.forEach((meta, index) => {
            const btn = new PIXI.Container();
            btn.x = this.listX;
            btn.y = this.listStartY + index * this.listStepY;
            btn.id = meta.id;
            btn._meta = meta;
            btn._targetX = this.listX;

            const bg = new PIXI.Graphics();
            const bar = new PIXI.Graphics();
            btn.addChild(bg);
            btn.addChild(bar);
            btn._bg = bg;
            btn._bar = bar;

            const enLabel = new PIXI.Text(meta.label, new PIXI.TextStyle({
                fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
                fontSize: 40,
                fontWeight: 'bold',
                letterSpacing: 2,
                fill: '#fff4de',
                ...makeStrokeOpt('#120518', 4),
            }));
            enLabel.anchor.set(0, 0.5);
            enLabel.x = 42;
            enLabel.y = 42;
            btn.addChild(enLabel);

            const jpLabel = new PIXI.Text(meta.jpTitle, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
                fontSize: 22,
                fill: '#d8c5a0',
                ...makeStrokeOpt('#120518', 3),
            }));
            jpLabel.anchor.set(0, 0.5);
            jpLabel.x = 44;
            jpLabel.y = 88;
            btn.addChild(jpLabel);

            // 難易度スター表示またはRETURNタグ
            if (meta.stars > 0) {
                const starsStr = '★'.repeat(meta.stars) + '☆'.repeat(5 - meta.stars);
                const starText = new PIXI.Text(starsStr, new PIXI.TextStyle({
                    fontFamily: "'DotGothic16', sans-serif",
                    fontSize: 24,
                    fill: meta.accentHex,
                    align: 'right',
                    ...makeStrokeOpt('#100414', 3),
                }));
                starText.anchor.set(1, 0.5);
                starText.x = this.listWidth - 32;
                starText.y = 44;
                btn.addChild(starText);

                const badgeText = new PIXI.Text(meta.badge, new PIXI.TextStyle({
                    fontFamily: "'DotGothic16', sans-serif",
                    fontSize: 18,
                    fill: '#b5a8c4',
                    align: 'right',
                }));
                badgeText.anchor.set(1, 0.5);
                badgeText.x = this.listWidth - 32;
                badgeText.y = 88;
                btn.addChild(badgeText);
            } else {
                const retText = new PIXI.Text('RETURN TO TITLE', new PIXI.TextStyle({
                    fontFamily: "'DotGothic16', sans-serif",
                    fontSize: 20,
                    fill: '#e6c37a',
                    align: 'right',
                }));
                retText.anchor.set(1, 0.5);
                retText.x = this.listWidth - 32;
                retText.y = this.listHeight * 0.5;
                btn.addChild(retText);
            }

            btn.setSelected = (selected) => {
                btn._isSelected = selected;
                btn._targetX = selected ? this.listX + 20 : this.listX;
                if (selected) {
                    drawOrnateLacquerCard(btn._bg, 0, 0, this.listWidth, this.listHeight, 14, meta.accentColor, 0x22102c, 0.96, 0xffd884);
                    btn._bar.clear();
                    fillRect(btn._bar, 14, 16, 8, this.listHeight - 32, meta.accentColor, 1);
                    enLabel.style.fill = '#ffd884';
                    jpLabel.style.fill = '#fff4de';
                    btn.alpha = 1.0;
                } else {
                    drawRoundedPanel(btn._bg, 0, 0, this.listWidth, this.listHeight, 14, 0x130a1c, 0.84, 1.5, 0x624d78, 0.55);
                    btn._bar.clear();
                    fillRect(btn._bar, 14, 24, 5, this.listHeight - 48, meta.accentColor, 0.65);
                    enLabel.style.fill = '#e2d7eb';
                    jpLabel.style.fill = '#9a8ba8';
                    btn.alpha = 0.85;
                }
            };

            btn.triggerClick = () => {
                playSystemSe(this._confirmSound, 0.6);
            };

            makeInteractive(btn);
            btn.on('pointerover', () => {
                if (this.selectedButtonIndex !== index) {
                    this.selectedButtonIndex = index;
                    this._crestPop = 1.12;
                    this.updateButtonSelection();
                }
            });
            btn.on('pointerdown', () => {
                this.selectedButtonIndex = index;
                this.updateButtonSelection();
                this._mouseConfirmed = true;
            });

            this.ListContainer.addChild(btn);
            this.buttons.push(btn);
        });

        this.ListCursor = new PIXI.Sprite(getUiVisualTexture('ui_spirit_cursor'));
        this.ListCursor.anchor.set(0.5);
        this.ListCursor.width = 56;
        this.ListCursor.height = 56;
        this.ListCursor.x = this.listX - 38;
        this.ListCursor.y = this.listStartY + this.listHeight * 0.5;
        this.ListContainer.addChild(this.ListCursor);
    }

    _buildShowcasePanel() {
        const px = 780;
        const py = 170;
        const pw = 1070;
        const ph = 758;
        const centerX = px + pw * 0.5;

        this.ShowcaseContainer = new PIXI.Container();
        this.RootContainer.addChild(this.ShowcaseContainer);

        this.ShowcaseCardBg = new PIXI.Graphics();
        this.ShowcaseContainer.addChild(this.ShowcaseCardBg);

        // クレスト背後の二重回転魔法陣
        const crestCenterY = py + 175;
        this.CrestCircleOuter = new PIXI.Sprite(getVisualTexture('magic_circle_boss'));
        this.CrestCircleOuter.anchor.set(0.5);
        this.CrestCircleOuter.x = centerX;
        this.CrestCircleOuter.y = crestCenterY;
        this.CrestCircleOuter.width = 330;
        this.CrestCircleOuter.height = 330;
        this.CrestCircleOuter.alpha = 0.34;
        this.CrestCircleOuter.blendMode = ADD_BLEND;
        this.ShowcaseContainer.addChild(this.CrestCircleOuter);

        this.CrestCircleInner = new PIXI.Sprite(getVisualTexture('magic_circle_spell'));
        this.CrestCircleInner.anchor.set(0.5);
        this.CrestCircleInner.x = centerX;
        this.CrestCircleInner.y = crestCenterY;
        this.CrestCircleInner.width = 250;
        this.CrestCircleInner.height = 250;
        this.CrestCircleInner.alpha = 0.28;
        this.CrestCircleInner.blendMode = ADD_BLEND;
        this.ShowcaseContainer.addChild(this.CrestCircleInner);

        // 難易度SVGクレスト
        this.CrestSprite = new PIXI.Sprite(getUiVisualTexture('ui_diff_crest_1'));
        this.CrestSprite.anchor.set(0.5);
        this.CrestSprite.x = centerX;
        this.CrestSprite.y = crestCenterY;
        this.CrestSprite.width = 256;
        this.CrestSprite.height = 256;
        this.ShowcaseContainer.addChild(this.CrestSprite);

        // ランク名＆和風副題
        this.ShowcaseTitle = new PIXI.Text('Normal', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 54,
            fontWeight: 'bold',
            letterSpacing: 3,
            fill: '#ffd884',
            ...makeStrokeOpt('#120518', 5),
        }));
        this.ShowcaseTitle.anchor.set(0.5);
        this.ShowcaseTitle.x = centerX;
        this.ShowcaseTitle.y = py + 340;
        this.ShowcaseContainer.addChild(this.ShowcaseTitle);

        this.ShowcaseJpSub = new PIXI.Text('― 中級・紅霧 ―', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 28,
            letterSpacing: 5,
            fill: '#fff4de',
            ...makeStrokeOpt('#120518', 3),
        }));
        this.ShowcaseJpSub.anchor.set(0.5);
        this.ShowcaseJpSub.x = centerX;
        this.ShowcaseJpSub.y = py + 394;
        this.ShowcaseContainer.addChild(this.ShowcaseJpSub);

        // ゲームプレイ補正3カード
        this.StatsGroup = new PIXI.Container();
        this.ShowcaseContainer.addChild(this.StatsGroup);
        this.statValueTexts = [];
        const statTitles = ['敵耐久倍率', '弾幕密度・速度', 'スペル段階'];
        const statCardW = 296;
        const statGap = 26;
        const statStartX = centerX - (statCardW * 3 + statGap * 2) * 0.5;

        for (let i = 0; i < 3; i++) {
            const sx = statStartX + i * (statCardW + statGap);
            const sy = py + 432;
            const sg = new PIXI.Graphics();
            drawRoundedPanel(sg, sx, sy, statCardW, 92, 12, 0x100818, 0.9, 1.5, 0x7c628e, 0.65);
            this.StatsGroup.addChild(sg);

            const stLabel = new PIXI.Text(statTitles[i], new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 20,
                fill: '#d9c5a0',
            }));
            stLabel.anchor.set(0.5);
            stLabel.x = sx + statCardW * 0.5;
            stLabel.y = sy + 27;
            this.StatsGroup.addChild(stLabel);

            const stVal = new PIXI.Text('×1.0', new PIXI.TextStyle({
                fontFamily: "'DotGothic16', sans-serif",
                fontSize: 28,
                fontWeight: 'bold',
                fill: '#fff4de',
                ...makeStrokeOpt('#12040a', 3),
            }));
            stVal.anchor.set(0.5);
            stVal.x = sx + statCardW * 0.5;
            stVal.y = sy + 64;
            this.StatsGroup.addChild(stVal);
            this.statValueTexts.push(stVal);
        }

        // 説明文カード
        this.descriptionContainer = new PIXI.Container();
        this.ShowcaseContainer.addChild(this.descriptionContainer);

        this.descriptionBackground = new PIXI.Graphics();
        drawRoundedPanel(this.descriptionBackground, px + 60, py + 542, pw - 120, 108, 12, 0x100718, 0.9, 1.5, 0xe6c37a, 0.55);
        this.descriptionContainer.addChild(this.descriptionBackground);

        this.descriptionText = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 26,
            lineHeight: 38,
            fill: '#fff4de',
            align: 'center',
            wordWrap: true,
            wordWrapWidth: pw - 180,
            ...makeStrokeOpt('#100414', 3),
        }));
        this.descriptionText.anchor.set(0.5);
        this.descriptionText.x = centerX;
        this.descriptionText.y = py + 596;
        this.descriptionContainer.addChild(this.descriptionText);

        // 決定 CTA ボタン
        this.CtaBtn = new PIXI.Container();
        this.CtaBtn.x = centerX - 260;
        this.CtaBtn.y = py + 668;
        this.CtaBg = new PIXI.Graphics();
        this.CtaBtn.addChild(this.CtaBg);

        this.CtaText = new PIXI.Text('この難易度で昇階マップへ', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 28,
            fontWeight: 'bold',
            fill: '#fff4de',
            ...makeStrokeOpt('#16040c', 3),
        }));
        this.CtaText.anchor.set(0.5);
        this.CtaText.x = 260;
        this.CtaText.y = 33;
        this.CtaBtn.addChild(this.CtaText);

        makeInteractive(this.CtaBtn);
        this.CtaBtn.on('pointerdown', () => {
            this._mouseConfirmed = true;
        });
        this.ShowcaseContainer.addChild(this.CtaBtn);

        this._showcaseBounds = { px, py, pw, ph };
    }

    _buildFooterBar() {
        const footerBg = new PIXI.Graphics();
        drawRoundedPanel(footerBg, 70, 956, BASE_W - 140, 68, 12, 0x11081b, 0.9, 1.5, 0x856699, 0.55);
        this.RootContainer.addChild(footerBg);

        const guide = new PIXI.Text('[↑/↓ / W/S] 難易度変更     [Enter / Z / Space / Click] 決定     [Esc / Backspace] タイトルへ戻る', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 25,
            fill: '#e6c37a',
            align: 'center',
            ...makeStrokeOpt('#100414', 3),
        }));
        guide.anchor.set(0.5);
        guide.x = BASE_W * 0.5;
        guide.y = 990;
        this.RootContainer.addChild(guide);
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
        this.InputCooldown = 0.2;
        this.selectedButtonIndex = Math.max(0, Math.min(3, DifficultyLevel));
        this._crestPop = 1.08;
        this.updateButtonSelection();
        super.StartScreen();
    }

    EndScreen() {
        this._mouseConfirmed = false;
        super.EndScreen();
    }

    async LoadScreenAssetsForPixi() {
        await preloadUiVisualAssets();
    }

    /**
     * ポーリングにて行う各画面の処理
     */
    EventPoll(DeltaTime, InputCurrentState) {
        super.EventPoll(DeltaTime, InputCurrentState);

        const dt = Math.min(DeltaTime || 0.016, 0.05);
        this._elapsed += dt;

        // アニメーション更新
        if (this.CrestCircleOuter) this.CrestCircleOuter.rotation += 0.22 * dt;
        if (this.CrestCircleInner) this.CrestCircleInner.rotation -= 0.34 * dt;
        if (this.CrestSprite) {
            this._crestPop += (1.0 - this._crestPop) * Math.min(1, 10 * dt);
            const size = 256 * this._crestPop;
            this.CrestSprite.width = size;
            this.CrestSprite.height = size;
            this.CrestSprite.y = (this._showcaseBounds.py + 175) + Math.sin(this._elapsed * 2.1) * 5;
        }
        if (this.ListCursor) {
            const targetY = this.listStartY + this.selectedButtonIndex * this.listStepY + this.listHeight * 0.5;
            this.ListCursor.y += (targetY - this.ListCursor.y) * Math.min(1, 16 * dt);
            this.ListCursor.x = (this.listX - 36) + Math.sin(this._elapsed * 5.0) * 5;
            this.ListCursor.rotation = Math.sin(this._elapsed * 2.5) * 0.16;
        }
        if (this.CtaBg) {
            this.CtaBg.alpha = 0.85 + 0.15 * Math.sin(this._elapsed * 4.0);
        }
        for (const btn of this.buttons) {
            btn.x += (btn._targetX - btn.x) * Math.min(1, 14 * dt);
        }
        updateAmbientPetals(this.ambientPetals, dt, this._elapsed, BASE_W, BASE_H);

        if (this.InputCooldown > 0) {
            this.InputCooldown -= DeltaTime;
        }

        const mouseTriggered = this._mouseConfirmed;
        this._mouseConfirmed = false;

        if ((!InputCurrentState && !mouseTriggered) || this.InputCooldown > 0) {
            return this.ScreenState;
        }

        let selectionChanged = false;
        let confirmed = mouseTriggered;
        let cancelled = false;
        let NextScreen = this.ScreenState;

        if (!confirmed && InputCurrentState) {
            if (InputCurrentState.gamepad) {
                const pad = InputCurrentState.gamepad;
                if (pad.dpad.up) {
                    this.selectedButtonIndex = (this.selectedButtonIndex - 1 + this.buttons.length) % this.buttons.length;
                    selectionChanged = true;
                } else if (pad.dpad.down) {
                    this.selectedButtonIndex = (this.selectedButtonIndex + 1) % this.buttons.length;
                    selectionChanged = true;
                }
                if (pad.confirm) confirmed = true;
                if (pad.cancel) cancelled = true;
            } else {
                const keys = InputCurrentState.keys;
                if (keys.has('ArrowUp') || keys.has('KeyW')) {
                    this.selectedButtonIndex = (this.selectedButtonIndex - 1 + this.buttons.length) % this.buttons.length;
                    selectionChanged = true;
                } else if (keys.has('ArrowDown') || keys.has('KeyS')) {
                    this.selectedButtonIndex = (this.selectedButtonIndex + 1) % this.buttons.length;
                    selectionChanged = true;
                } else if (keys.has('Enter') || keys.has('KeyZ') || keys.has('Space')) {
                    confirmed = true;
                } else if (keys.has('Escape') || keys.has('Backspace')) {
                    cancelled = true;
                }
            }
        }

        if (cancelled) {
            playSystemSe(this._confirmSound, 0.5);
            this.InputCooldown = this.COOLDOWN_TIME;
            return SCREEN_STATE.GAME_TITLE;
        }

        if (selectionChanged) {
            this._crestPop = 1.12;
            this.updateButtonSelection();
            this.InputCooldown = this.COOLDOWN_TIME;
        } else if (confirmed) {
            const selectedButton = this.buttons[this.selectedButtonIndex];
            const meta = DIFFICULTY_METADATA[this.selectedButtonIndex];
            if (selectedButton && meta) {
                selectedButton.triggerClick();
                this.InputCooldown = this.COOLDOWN_TIME;
                if (meta.id === 'back_button' || meta.level < 0) {
                    NextScreen = SCREEN_STATE.GAME_TITLE;
                } else {
                    ChangeDifficultyLevel(meta.level);
                    NextScreen = SCREEN_STATE.STAGE_SELECT;
                }
            }
        }

        return NextScreen;
    }

    Sound() {}

    /**
     * ボタンの選択状態・右ショーケース・背景オーラを更新する
     */
    updateButtonSelection() {
        if (!this.buttons || this.buttons.length === 0) return;

        this.buttons.forEach((button, index) => {
            button.setSelected(index === this.selectedButtonIndex);
        });

        const meta = DIFFICULTY_METADATA[this.selectedButtonIndex] || DIFFICULTY_METADATA[1];
        this.NowSelectButton = meta.label;

        if (this.BgAuraSprite) {
            this.BgAuraSprite.tint = meta.accentColor;
        }
        if (this.BgTintWash) {
            this.BgTintWash.clear();
            fillRect(this.BgTintWash, 0, 0, BASE_W, BASE_H, meta.accentColor, 0.08);
        }
        if (this.HeaderRankBadge) {
            this.HeaderRankBadge.text = meta.badge;
            this.HeaderRankBadge.style.fill = meta.accentHex;
        }
        if (this.ShowcaseCardBg && this._showcaseBounds) {
            const { px, py, pw, ph } = this._showcaseBounds;
            drawOrnateLacquerCard(this.ShowcaseCardBg, px, py, pw, ph, 18, meta.accentColor, 0x160b20, 0.94, 0xe6c37a);
        }
        if (this.CrestCircleOuter) this.CrestCircleOuter.tint = meta.accentColor;
        if (this.CrestCircleInner) this.CrestCircleInner.tint = meta.accentColor;
        if (this.CrestSprite) {
            this.CrestSprite.texture = getUiVisualTexture(meta.crestKey);
        }
        if (this.ShowcaseTitle) {
            this.ShowcaseTitle.text = meta.label;
            this.ShowcaseTitle.style.fill = meta.accentHex;
        }
        if (this.ShowcaseJpSub) {
            this.ShowcaseJpSub.text = `― ${meta.jpTitle} ―`;
        }
        if (this.StatsGroup) {
            this.StatsGroup.visible = (meta.level >= 0);
            if (this.statValueTexts.length >= 3) {
                this.statValueTexts[0].text = meta.hpMult;
                this.statValueTexts[1].text = meta.density;
                this.statValueTexts[2].text = meta.phases;
            }
        }
        if (this.descriptionText) {
            this.descriptionText.text = meta.description;
        }
        if (this.CtaBg && this.CtaText) {
            const isBack = meta.level < 0;
            const fill = isBack ? 0x3b2616 : 0x5c1124;
            drawRoundedPanel(this.CtaBg, 0, 0, 520, 66, 14, fill, 0.95, 2, isBack ? 0xe6c37a : meta.accentColor, 0.95);
            this.CtaText.text = isBack ? 'タイトルへ戻る' : 'この難易度で昇階マップへ';
        }
    }
}
