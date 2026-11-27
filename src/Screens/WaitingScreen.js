import { BaseScreen, SCREEN_STATE } from './BaseScreen.js';
import { IsChromeBrowser } from '../utils.js';
import { ADD_BLEND, preloadVisualAssets, getVisualTexture } from '../VisualAssets.js';
import {
    preloadUiVisualAssets,
    getUiVisualTexture,
    makeStrokeOpt,
    fillRect,
    drawOrnateLacquerCard,
    drawRoundedPanel,
    makeInteractive,
    createAmbientPetals,
    updateAmbientPetals,
    fitLogicalRoot,
} from '../UiVisualAssets.js';

export const WatingScreenImages = [
    'waitingImage',
];

const BASE_W = 1920;
const BASE_H = 1080;

// playerにクリックさせて音が出るようにする画面
// 同時に注意書きを表示し、Chrome以外なら先に進めないようにする
export class WaitingScreen extends BaseScreen {
    /**
     * コンストラクタ
     * @param {PIXI.Application} App - メインPixiインスタンス
     * @param {SCREEN_STATE} ScreenState - このインスタンスがどの画面を指すか
     */
    constructor(App, ScreenState) {
        super(App, ScreenState);
        this.WaitingTextures = [];
        this.WaitingBackgroundImage = null;
        this._pointerTriggered = false;
        this._elapsed = 0;
        this.ambientPetals = [];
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

        this.ScreenContainer = new PIXI.Container();
        this.App.stage.addChild(this.ScreenContainer);

        this.LetterboxBg = new PIXI.Graphics();
        this.ScreenContainer.addChild(this.LetterboxBg);

        this.RootContainer = new PIXI.Container();
        this.ScreenContainer.addChild(this.RootContainer);

        // 背景 SVG スプライト
        this.WaitingBackgroundImage = new PIXI.Sprite(getUiVisualTexture('ui_waiting_bg'));
        this.WaitingBackgroundImage.anchor.set(0);
        this.WaitingBackgroundImage.width = BASE_W;
        this.WaitingBackgroundImage.height = BASE_H;
        this.RootContainer.addChild(this.WaitingBackgroundImage);

        // 中央の緩やかに回転する二重魔法陣
        this.MagicCircleOuter = new PIXI.Sprite(getVisualTexture('magic_circle_boss'));
        this.MagicCircleOuter.anchor.set(0.5);
        this.MagicCircleOuter.x = BASE_W * 0.5;
        this.MagicCircleOuter.y = BASE_H * 0.5;
        this.MagicCircleOuter.width = 900;
        this.MagicCircleOuter.height = 900;
        this.MagicCircleOuter.alpha = 0.24;
        this.MagicCircleOuter.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.MagicCircleOuter);

        this.MagicCircleInner = new PIXI.Sprite(getVisualTexture('magic_circle_spell'));
        this.MagicCircleInner.anchor.set(0.5);
        this.MagicCircleInner.x = BASE_W * 0.5;
        this.MagicCircleInner.y = BASE_H * 0.5;
        this.MagicCircleInner.width = 660;
        this.MagicCircleInner.height = 660;
        this.MagicCircleInner.alpha = 0.18;
        this.MagicCircleInner.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.MagicCircleInner);

        // 漂う桜の花びらパーティクル
        this.ambientPetals = createAmbientPetals(this.RootContainer, 18, BASE_W, BASE_H, 'ui_sakura_petal');

        // 中央 漆・金縁カード
        const cardX = 440;
        const cardY = 250;
        const cardW = 1040;
        const cardH = 580;

        this.CardFrame = new PIXI.Graphics();
        drawOrnateLacquerCard(this.CardFrame, cardX, cardY, cardW, cardH, 20, 0xc9283e, 0x150a1e, 0.92, 0xe6c37a);
        this.RootContainer.addChild(this.CardFrame);

        // カード上部ロゴクレスト
        this.MiniLogoSprite = new PIXI.Sprite(getUiVisualTexture('ui_game_logo'));
        this.MiniLogoSprite.anchor.set(0.5);
        this.MiniLogoSprite.x = BASE_W * 0.5;
        this.MiniLogoSprite.y = cardY + 95;
        this.MiniLogoSprite.width = 410;
        this.MiniLogoSprite.height = 154;
        this.RootContainer.addChild(this.MiniLogoSprite);

        // Chrome案内バッジ
        this.ChromeBadgeBg = new PIXI.Graphics();
        drawRoundedPanel(this.ChromeBadgeBg, BASE_W * 0.5 - 270, cardY + 186, 540, 58, 12, 0x3b0c1a, 0.9, 2, 0xff6655, 0.85);
        this.RootContainer.addChild(this.ChromeBadgeBg);

        this.redText = new PIXI.Text('※Chromeでプレイして♡', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 34,
            fill: '#ff7766',
            align: 'center',
            ...makeStrokeOpt('#12040a', 4),
        }));
        this.redText.anchor.set(0.5);
        this.redText.x = BASE_W * 0.5;
        this.redText.y = cardY + 215;
        this.RootContainer.addChild(this.redText);

        // Chrome以外の環境で表示する補足警告
        this.browserWarnText = new PIXI.Text('※現在 Chrome 以外のブラウザを検出しています（Google Chrome で開いてください）', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 22,
            fill: '#ffcb66',
            align: 'center',
            ...makeStrokeOpt('#12040a', 3),
        }));
        this.browserWarnText.anchor.set(0.5);
        this.browserWarnText.x = BASE_W * 0.5;
        this.browserWarnText.y = cardY + 266;
        this.browserWarnText.visible = !IsChromeBrowser();
        this.RootContainer.addChild(this.browserWarnText);

        // メイン案内文
        this.normalText = new PIXI.Text('何か入力して開始\n(コントローラ(USB)接続でもOK)  ♪ 音が出ます', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 38,
            lineHeight: 54,
            fill: '#fff4de',
            align: 'center',
            ...makeStrokeOpt('#12061c', 4),
        }));
        this.normalText.anchor.set(0.5);
        this.normalText.x = BASE_W * 0.5;
        this.normalText.y = cardY + 356;
        this.RootContainer.addChild(this.normalText);

        // 点滅するゴールド帯プロンプト
        this.PromptStrip = new PIXI.Graphics();
        drawRoundedPanel(this.PromptStrip, BASE_W * 0.5 - 320, cardY + 455, 640, 66, 12, 0x2b1428, 0.9, 2, 0xffd884, 0.88);
        this.RootContainer.addChild(this.PromptStrip);

        this.PromptText = new PIXI.Text('PRESS ANY KEY  /  CLICK TO START', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 28,
            fontWeight: 'bold',
            letterSpacing: 3,
            fill: '#ffd884',
            align: 'center',
            ...makeStrokeOpt('#140618', 3),
        }));
        this.PromptText.anchor.set(0.5);
        this.PromptText.x = BASE_W * 0.5;
        this.PromptText.y = cardY + 488;
        this.RootContainer.addChild(this.PromptText);

        // 画面全体の透明ヒットエリア（クリックでも開始可能に）
        const hitLayer = new PIXI.Graphics();
        fillRect(hitLayer, 0, 0, BASE_W, BASE_H, 0x000000, 0.001);
        makeInteractive(hitLayer);
        hitLayer.on('pointerdown', () => {
            this._pointerTriggered = true;
        });
        this.RootContainer.addChild(hitLayer);

        this.ResizeScreen(this.App, InitialScale);
        super.SetScreenVisible(false);
    }

    /**
     * リサイズ処理を行う
     */
    ResizeScreen(App, CurrentOverallScale) {
        if (!this.ScreenContainer) return;
        this.NowScale = CurrentOverallScale;
        fitLogicalRoot(this, this.LetterboxBg, this.RootContainer, App, BASE_W, BASE_H, 0x05040d);
    }

    /**
     * 画面の開始を行う
     */
    StartScreen() {
        this._pointerTriggered = false;
        this._elapsed = 0;
        if (this.browserWarnText) {
            this.browserWarnText.visible = !IsChromeBrowser();
        }
        super.StartScreen();
    }

    /**
     * 画面の終了を行う
     */
    EndScreen() {
        this._pointerTriggered = false;
        super.EndScreen();
    }

    /**
     * 互換維持用（UI SVGアセットは起動時に一括生成済み）
     */
    async LoadWaitScreenAssetsForPixi() {
        await preloadUiVisualAssets();
    }

    /**
     * ポーリングにて行う各画面の処理を行う
     */
    EventPoll(DeltaTime, InputCurrentState) {
        super.EventPoll(DeltaTime, InputCurrentState);

        const dt = Math.min(DeltaTime || 0.016, 0.05);
        this._elapsed += dt;

        if (this.MagicCircleOuter) {
            this.MagicCircleOuter.rotation += 0.14 * dt;
        }
        if (this.MagicCircleInner) {
            this.MagicCircleInner.rotation -= 0.22 * dt;
        }
        updateAmbientPetals(this.ambientPetals, dt, this._elapsed, BASE_W, BASE_H);

        if (this.PromptStrip && this.PromptText) {
            const pulse = 0.72 + 0.28 * Math.sin(this._elapsed * 4.2);
            this.PromptStrip.alpha = pulse;
            this.PromptText.alpha = 0.78 + 0.22 * Math.sin(this._elapsed * 4.2);
        }

        // Chrome環境かつ何らかの入力・クリックがあれば次画面へ進む
        if ((this.AnyKeyInput === true || this._pointerTriggered === true) && IsChromeBrowser() === true) {
            this._pointerTriggered = false;
            return SCREEN_STATE.LOGO_SCREEN;
        }
        this._pointerTriggered = false;

        return this.ScreenState;
    }

    Sound() {}
}
