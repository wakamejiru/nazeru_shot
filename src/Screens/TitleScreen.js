import { MusicOrVoicePaths } from '../game_status.js';
import { BaseScreen, SCREEN_STATE } from './BaseScreen.js';
import { ADD_BLEND, preloadVisualAssets, getVisualTexture } from '../VisualAssets.js';
import {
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

// タイトル画面（互換のためクラス名 TitileScreen を維持）

const BASE_W = 1920;
const BASE_H = 1080;

const ButtonID = Object.freeze({
    Button1: 'Game Start',
    Button2: 'Extra Mode',
    Button3: 'Gallery',
    Button4: 'Audio Room',
    Button5: 'OPTION',
});

export const TitleScreenImages = [
    'titleImageBg',
    'gameLogo',
];

const ButtonDescriptions = {
    game_start: 'メインゲームです．',
    extra_mode: 'メインゲームクリア後に行える、特別なモードです。',
    gallery: 'イラストや動画，開発者の愚痴を鑑賞できます。',
    audio_room: 'ゲーム内で使用されているBGMを聴くことができます。',
    option: '操作方法など，ゲームの各種設定を変更します。',
};

const TITLE_MENU_ITEMS = Object.freeze([
    { id: 'game_start', label: ButtonID.Button1, jpSub: '物語開始', ready: true },
    { id: 'extra_mode', label: ButtonID.Button2, jpSub: '番外挑戦', ready: false },
    { id: 'gallery', label: ButtonID.Button3, jpSub: '幻想画廊', ready: false },
    { id: 'audio_room', label: ButtonID.Button4, jpSub: '音楽室', ready: false },
    { id: 'option', label: ButtonID.Button5, jpSub: '各種設定', ready: false },
]);

export class TitileScreen extends BaseScreen {
    /**
     * コンストラクタ
     * @param {PIXI.Application} App - メインPixiインスタンス
     * @param {SCREEN_STATE} ScreenState - このインスタンスがどの画面を指すか
     */
    constructor(App, ScreenState) {
        super(App, ScreenState);
        this.TitleTextures = [];
        this.TitleBackgroundImage = null;
        this.buttons = [];
        this.descriptionContainer = null;
        this.descriptionBackground = null;
        this.descriptionText = null;

        this.NowSelectButton = ButtonID.Button1;
        this.selectedButtonIndex = 0;
        this.InputCooldown = 0;
        this.COOLDOWN_TIME = 0.18;

        this._elapsed = 0;
        this._mouseConfirmed = false;
        this._toastTimer = 0;
        this._confirmSound = null;
        this.ambientPetals = [];
        this.ambientStars = [];
        this.menuBaseX = 1185;
        this.menuStartY = 185;
        this.menuStepY = 122;
        this.menuWidth = 630;
        this.menuHeight = 102;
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
        this.TitleBackgroundImage = new PIXI.Sprite(getUiVisualTexture('ui_title_bg'));
        this.TitleBackgroundImage.anchor.set(0);
        this.TitleBackgroundImage.width = BASE_W;
        this.TitleBackgroundImage.height = BASE_H;
        this.RootContainer.addChild(this.TitleBackgroundImage);

        // 紅月オーラフレア（脈動）
        this.MoonFlare = new PIXI.Sprite(getVisualTexture('fx_flare'));
        this.MoonFlare.anchor.set(0.5);
        this.MoonFlare.x = 560;
        this.MoonFlare.y = 410;
        this.MoonFlare.width = 640;
        this.MoonFlare.height = 640;
        this.MoonFlare.tint = 0xff4466;
        this.MoonFlare.alpha = 0.24;
        this.MoonFlare.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.MoonFlare);

        // ロゴ背後の二重回転魔法陣
        this.HeroCircleOuter = new PIXI.Sprite(getVisualTexture('magic_circle_boss'));
        this.HeroCircleOuter.anchor.set(0.5);
        this.HeroCircleOuter.x = 560;
        this.HeroCircleOuter.y = 390;
        this.HeroCircleOuter.width = 620;
        this.HeroCircleOuter.height = 620;
        this.HeroCircleOuter.tint = 0xff6677;
        this.HeroCircleOuter.alpha = 0.28;
        this.HeroCircleOuter.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.HeroCircleOuter);

        this.HeroCircleInner = new PIXI.Sprite(getVisualTexture('magic_circle_spell'));
        this.HeroCircleInner.anchor.set(0.5);
        this.HeroCircleInner.x = 560;
        this.HeroCircleInner.y = 390;
        this.HeroCircleInner.width = 450;
        this.HeroCircleInner.height = 450;
        this.HeroCircleInner.tint = 0xffd884;
        this.HeroCircleInner.alpha = 0.22;
        this.HeroCircleInner.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.HeroCircleInner);

        // 浮遊する星屑・桜花びら
        this._buildAmbientParticles();

        // --- 左側：タイトルロゴ＆世界観タグライン ---
        this._buildLeftHeroArea();

        // --- 右側：和風漆塗メニューリスト ---
        this._buildMenuList();

        // --- 下部：説明バナー＆操作ガイド ---
        this._buildDescriptionBanner();

        // --- 未実装項目通知トースト ---
        this._buildToastBanner();

        this.updateButtonSelection();
        this.ResizeScreen(this.App, InitialScale);
        super.SetScreenVisible(false);
    }

    _buildAmbientParticles() {
        const starTex = getVisualTexture('bg_star');
        this.ambientStars = [];
        for (let i = 0; i < 16; i++) {
            const sp = new PIXI.Sprite(starTex);
            sp.anchor.set(0.5);
            const size = 12 + ((i * 11) % 16);
            sp.width = size;
            sp.height = size;
            sp.x = ((i * 211 + 120) % BASE_W);
            sp.y = ((i * 179 + 90) % BASE_H);
            sp.tint = (i % 3 === 0) ? 0xffd884 : (i % 2 === 0 ? 0xff99aa : 0xddeeff);
            sp.blendMode = ADD_BLEND;
            const baseAlpha = 0.22 + (i % 4) * 0.08;
            sp.alpha = baseAlpha;
            this.RootContainer.addChild(sp);
            this.ambientStars.push({
                sprite: sp,
                speedY: 16 + (i % 5) * 7,
                driftX: ((i % 2 === 0) ? 1 : -1) * (5 + (i % 4) * 3),
                phase: i * 0.85,
                baseAlpha,
            });
        }

        this.ambientPetals = createAmbientPetals(this.RootContainer, 26, BASE_W, BASE_H, 'ui_sakura_petal');
    }

    _buildLeftHeroArea() {
        this.LogoHeroContainer = new PIXI.Container();
        this.LogoHeroContainer.x = 560;
        this.LogoHeroContainer.y = 390;
        this.RootContainer.addChild(this.LogoHeroContainer);

        this.LogoImage = new PIXI.Sprite(getUiVisualTexture('ui_title_logo'));
        this.LogoImage.anchor.set(0.5);
        this.LogoImage.width = 920;
        this.LogoImage.height = 320;
        this.LogoHeroContainer.addChild(this.LogoImage);

        // 金飾アクセントライン＆サブコピー
        const ruleG = new PIXI.Graphics();
        strokeLine(ruleG, 150, 576, 970, 576, 2, 0xe6c37a, 0.7);
        this.RootContainer.addChild(ruleG);

        const taglineText = new PIXI.Text('紅月の頂へ至る、七夜の幻想弾幕昇階', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 30,
            letterSpacing: 4,
            fill: '#fff4de',
            ...makeStrokeOpt('#16061a', 4),
        }));
        taglineText.anchor.set(0.5);
        taglineText.x = 560;
        taglineText.y = 620;
        this.RootContainer.addChild(taglineText);

        // プレイアブル版バッジ
        const editionBadge = new PIXI.Graphics();
        drawRoundedPanel(editionBadge, 420, 666, 280, 44, 22, 0x26091e, 0.88, 1.5, 0xffd884, 0.85);
        this.RootContainer.addChild(editionBadge);

        const editionText = new PIXI.Text('PLAYABLE EDITION', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 20,
            letterSpacing: 3,
            fill: '#ffd884',
            ...makeStrokeOpt('#12040a', 3),
        }));
        editionText.anchor.set(0.5);
        editionText.x = 560;
        editionText.y = 688;
        this.RootContainer.addChild(editionText);
    }

    _buildMenuList() {
        this.MenuContainer = new PIXI.Container();
        this.RootContainer.addChild(this.MenuContainer);

        this.buttons = [];
        TITLE_MENU_ITEMS.forEach((item, index) => {
            const btnContainer = new PIXI.Container();
            const baseY = this.menuStartY + index * this.menuStepY;
            btnContainer.x = this.menuBaseX;
            btnContainer.y = baseY;
            btnContainer.id = item.id;
            btnContainer._meta = item;
            btnContainer._targetX = this.menuBaseX;

            const bg = new PIXI.Graphics();
            const bar = new PIXI.Graphics();
            btnContainer.addChild(bg);
            btnContainer.addChild(bar);

            const titleText = new PIXI.Text(item.label, new PIXI.TextStyle({
                fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
                fontSize: 38,
                fontWeight: 'bold',
                letterSpacing: 2,
                fill: '#fff4de',
                ...makeStrokeOpt('#12061a', 4),
            }));
            titleText.anchor.set(0, 0.5);
            titleText.x = 42;
            titleText.y = 40;
            btnContainer.addChild(titleText);

            const subText = new PIXI.Text(`― ${item.jpSub} ―`, new PIXI.TextStyle({
                fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
                fontSize: 20,
                fill: '#d9c5a0',
                ...makeStrokeOpt('#12061a', 3),
            }));
            subText.anchor.set(0, 0.5);
            subText.x = 44;
            subText.y = 77;
            btnContainer.addChild(subText);

            if (!item.ready) {
                const statusPill = new PIXI.Graphics();
                drawRoundedPanel(statusPill, this.menuWidth - 142, 31, 114, 38, 10, 0x26152c, 0.9, 1.5, 0x8b6e99, 0.75);
                btnContainer.addChild(statusPill);

                const statusText = new PIXI.Text('準備中', new PIXI.TextStyle({
                    fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
                    fontSize: 20,
                    fill: '#ccb8d9',
                    ...makeStrokeOpt('#12061a', 2),
                }));
                statusText.anchor.set(0.5);
                statusText.x = this.menuWidth - 85;
                statusText.y = 50;
                btnContainer.addChild(statusText);
            } else {
                const startPill = new PIXI.Graphics();
                drawRoundedPanel(startPill, this.menuWidth - 142, 31, 114, 38, 10, 0x6b1424, 0.95, 1.5, 0xffd884, 0.9);
                btnContainer.addChild(startPill);

                const startText = new PIXI.Text('出撃', new PIXI.TextStyle({
                    fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
                    fontSize: 22,
                    fontWeight: 'bold',
                    fill: '#ffd884',
                    ...makeStrokeOpt('#1a040a', 3),
                }));
                startText.anchor.set(0.5);
                startText.x = this.menuWidth - 85;
                startText.y = 50;
                btnContainer.addChild(startText);
            }

            btnContainer.setSelected = (selected) => {
                btnContainer._isSelected = selected;
                btnContainer._targetX = selected ? this.menuBaseX - 22 : this.menuBaseX;

                if (selected) {
                    const accent = item.ready ? 0xe84d3d : 0xc9a96e;
                    drawOrnateLacquerCard(btnContainer._bg, 0, 0, this.menuWidth, this.menuHeight, 14, accent, 0x28112b, 0.96, 0xffd884);
                    btnContainer._bar.clear();
                    fillRect(btnContainer._bar, 14, 16, 8, this.menuHeight - 32, item.ready ? 0xff6666 : 0xffd884, 1);
                    titleText.style.fill = '#ffd884';
                    subText.style.fill = '#fff4de';
                    btnContainer.alpha = 1.0;
                } else {
                    drawRoundedPanel(btnContainer._bg, 0, 0, this.menuWidth, this.menuHeight, 14, 0x130a1c, 0.84, 1.5, 0x6f5580, 0.55);
                    btnContainer._bar.clear();
                    fillRect(btnContainer._bar, 14, 22, 5, this.menuHeight - 44, item.ready ? 0xc9382e : 0x5c446b, 0.65);
                    titleText.style.fill = item.ready ? '#fff4de' : '#bfb3cc';
                    subText.style.fill = '#9a8ba8';
                    btnContainer.alpha = item.ready ? 0.94 : 0.82;
                }
            };

            btnContainer.triggerClick = () => {
                playSystemSe(this._confirmSound, 0.6);
            };

            btnContainer._bg = bg;
            btnContainer._bar = bar;

            makeInteractive(btnContainer);
            btnContainer.on('pointerover', () => {
                if (this.selectedButtonIndex !== index) {
                    this.selectedButtonIndex = index;
                    this.updateButtonSelection();
                }
            });
            btnContainer.on('pointerdown', () => {
                this.selectedButtonIndex = index;
                this.updateButtonSelection();
                this._mouseConfirmed = true;
            });

            this.MenuContainer.addChild(btnContainer);
            this.buttons.push(btnContainer);
        });

        // スピリットカーソル
        this.MenuCursor = new PIXI.Sprite(getUiVisualTexture('ui_spirit_cursor'));
        this.MenuCursor.anchor.set(0.5);
        this.MenuCursor.width = 58;
        this.MenuCursor.height = 58;
        this.MenuCursor.x = this.menuBaseX - 54;
        this.MenuCursor.y = this.menuStartY + this.menuHeight * 0.5;
        this.MenuContainer.addChild(this.MenuCursor);
    }

    _buildDescriptionBanner() {
        this.descriptionContainer = new PIXI.Container();
        this.RootContainer.addChild(this.descriptionContainer);

        this.descriptionBackground = new PIXI.Graphics();
        drawOrnateLacquerCard(this.descriptionBackground, 70, 868, BASE_W - 140, 126, 16, 0xc9283e, 0x140a1d, 0.93, 0xe6c37a);
        this.descriptionContainer.addChild(this.descriptionBackground);

        this.descriptionText = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 30,
            fill: '#fff4de',
            wordWrap: true,
            wordWrapWidth: 1120,
            ...makeStrokeOpt('#100516', 3),
        }));
        this.descriptionText.anchor.set(0, 0.5);
        this.descriptionText.x = 115;
        this.descriptionText.y = 931;
        this.descriptionContainer.addChild(this.descriptionText);

        const guideText = new PIXI.Text('[↑/↓ / W/S] 選択   [Enter / Z / Space / Click] 決定', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 22,
            fill: '#e6c37a',
            align: 'right',
            ...makeStrokeOpt('#100516', 3),
        }));
        guideText.anchor.set(1, 0.5);
        guideText.x = BASE_W - 115;
        guideText.y = 931;
        this.descriptionContainer.addChild(guideText);
    }

    _buildToastBanner() {
        this.ToastContainer = new PIXI.Container();
        this.ToastContainer.x = BASE_W * 0.5;
        this.ToastContainer.y = 815;
        this.ToastContainer.alpha = 0;
        this.ToastContainer.visible = false;
        this.RootContainer.addChild(this.ToastContainer);

        const toastBg = new PIXI.Graphics();
        drawRoundedPanel(toastBg, -430, -28, 860, 56, 14, 0x2f0c1d, 0.96, 2, 0xffd884, 0.92);
        this.ToastContainer.addChild(toastBg);

        this.ToastText = new PIXI.Text('このモードは現在準備中です — Game Start から本編をお楽しみください', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 24,
            fill: '#ffd884',
            align: 'center',
            ...makeStrokeOpt('#12040a', 3),
        }));
        this.ToastText.anchor.set(0.5);
        this.ToastContainer.addChild(this.ToastText);
    }

    _showComingSoonToast() {
        if (!this.ToastContainer) return;
        this._toastTimer = 2.2;
        this.ToastContainer.visible = true;
        this.ToastContainer.alpha = 1.0;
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
        this._toastTimer = 0;
        if (this.ToastContainer) {
            this.ToastContainer.visible = false;
            this.ToastContainer.alpha = 0;
        }
        this.InputCooldown = 0.2;
        this.updateButtonSelection();
        super.StartScreen();
    }

    EndScreen() {
        this._mouseConfirmed = false;
        super.EndScreen();
    }

    async LoadTitleScreenAssetsForPixi() {
        await preloadUiVisualAssets();
    }

    /**
     * ポーリング処理
     */
    EventPoll(DeltaTime, InputCurrentState) {
        super.EventPoll(DeltaTime, InputCurrentState);

        const dt = Math.min(DeltaTime || 0.016, 0.05);
        this._elapsed += dt;

        // アニメーション更新
        if (this.HeroCircleOuter) this.HeroCircleOuter.rotation += 0.16 * dt;
        if (this.HeroCircleInner) this.HeroCircleInner.rotation -= 0.24 * dt;
        if (this.MoonFlare) {
            const pulse = 1.0 + 0.06 * Math.sin(this._elapsed * 1.9);
            this.MoonFlare.width = 640 * pulse;
            this.MoonFlare.height = 640 * pulse;
            this.MoonFlare.alpha = 0.21 + 0.06 * Math.sin(this._elapsed * 1.9);
        }
        if (this.LogoHeroContainer) {
            this.LogoHeroContainer.y = 390 + Math.sin(this._elapsed * 1.8) * 6;
        }
        if (this.MenuCursor) {
            const targetY = this.menuStartY + this.selectedButtonIndex * this.menuStepY + this.menuHeight * 0.5;
            this.MenuCursor.y += (targetY - this.MenuCursor.y) * Math.min(1, 16 * dt);
            this.MenuCursor.x = (this.menuBaseX - 58) + Math.sin(this._elapsed * 5.0) * 5;
            this.MenuCursor.rotation = Math.sin(this._elapsed * 2.5) * 0.18;
        }
        for (const btn of this.buttons) {
            btn.x += (btn._targetX - btn.x) * Math.min(1, 14 * dt);
        }
        for (const s of this.ambientStars) {
            s.sprite.y -= s.speedY * dt;
            s.sprite.x += s.driftX * dt;
            s.sprite.alpha = s.baseAlpha * (0.65 + 0.35 * Math.sin(this._elapsed * 2.6 + s.phase));
            if (s.sprite.y < -20) s.sprite.y = BASE_H + 20;
            if (s.sprite.x < -20) s.sprite.x = BASE_W + 20;
            if (s.sprite.x > BASE_W + 20) s.sprite.x = -20;
        }
        updateAmbientPetals(this.ambientPetals, dt, this._elapsed, BASE_W, BASE_H);

        if (this._toastTimer > 0) {
            this._toastTimer -= dt;
            if (this._toastTimer <= 0) {
                this.ToastContainer.visible = false;
                this.ToastContainer.alpha = 0;
            } else if (this._toastTimer < 0.45) {
                this.ToastContainer.alpha = Math.max(0, this._toastTimer / 0.45);
            }
        }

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
                if (pad.confirm) {
                    confirmed = true;
                }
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
                }
            }
        }

        if (selectionChanged) {
            this.updateButtonSelection();
            this.InputCooldown = this.COOLDOWN_TIME;
        } else if (confirmed) {
            const selectedButton = this.buttons[this.selectedButtonIndex];
            if (selectedButton) {
                selectedButton.triggerClick();
                this.InputCooldown = this.COOLDOWN_TIME;
                if (selectedButton.id === 'game_start') {
                    NextScreen = SCREEN_STATE.DIFFICULTY_SELECT;
                } else {
                    this._showComingSoonToast();
                }
            }
        }

        return NextScreen;
    }

    Sound() {}

    /**
     * ボタンの選択状態と説明文を更新する
     */
    updateButtonSelection() {
        if (!this.buttons || this.buttons.length === 0) return;

        this.buttons.forEach((button, index) => {
            const isSelected = (index === this.selectedButtonIndex);
            button.setSelected(isSelected);
        });

        const selectedButton = this.buttons[this.selectedButtonIndex];
        if (selectedButton && this.descriptionText) {
            this.descriptionText.text = ButtonDescriptions[selectedButton.id] || '';
        }
    }
}
