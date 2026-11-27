// リザルト画面
import { MusicOrVoicePaths } from '../game_status.js';
import {
    BaseScreen,
    SCREEN_STATE,
    MapIndex,
    DifficultyLevel,
    LastScore,
    LastIsGameClear,
} from './BaseScreen.js';
import { STAGE_METADATA } from '../MapVisualAssets.js';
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

const BASE_W = 1920;
const BASE_H = 1080;

export class ResultScreen extends BaseScreen {
    /**
     * コンストラクタ
     * @param {PIXI.Application} App
     * @param {SCREEN_STATE} ScreenState
     */
    constructor(App, ScreenState) {
        super(App, ScreenState);
        this.InputCooldown = 0;
        this.COOLDOWN_TIME = 0.3;
        this._selectedIndex = 0;
        this._elapsed = 0;
        this._scoreAnimTimer = 0;
        this._scoreAnimDuration = 0.8;
        this._mouseConfirmed = false;
        this._confirmSound = null;
        this.ambientParticles = [];
    }

    /**
     * 初期化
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

        // 背景オーバーレイ
        this.BgOverlay = new PIXI.Graphics();
        fillRect(this.BgOverlay, 0, 0, BASE_W, BASE_H, 0x090512, 0.92);
        this.RootContainer.addChild(this.BgOverlay);

        // 浮遊パーティクル（桜／火の粉）
        this.ambientParticles = createAmbientPetals(this.RootContainer, 24, BASE_W, BASE_H, 'ui_sakura_petal');

        // 中央和風カード (450, 140, 1020, 800)
        const cardX = 450;
        const cardY = 140;
        const cardW = 1020;
        const cardH = 800;
        const centerX = BASE_W * 0.5;
        this._cardBounds = { cardX, cardY, cardW, cardH, centerX };

        this.Panel = new PIXI.Graphics();
        this.RootContainer.addChild(this.Panel);

        this.TopGlowBand = new PIXI.Graphics();
        this.RootContainer.addChild(this.TopGlowBand);

        // クレスト背後の回転二重魔法陣
        const crestY = cardY + 130;
        this.CrestCircleOuter = new PIXI.Sprite(getVisualTexture('magic_circle_boss'));
        this.CrestCircleOuter.anchor.set(0.5);
        this.CrestCircleOuter.x = centerX;
        this.CrestCircleOuter.y = crestY;
        this.CrestCircleOuter.width = 270;
        this.CrestCircleOuter.height = 270;
        this.CrestCircleOuter.alpha = 0.34;
        this.CrestCircleOuter.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.CrestCircleOuter);

        this.CrestCircleInner = new PIXI.Sprite(getVisualTexture('magic_circle_spell'));
        this.CrestCircleInner.anchor.set(0.5);
        this.CrestCircleInner.x = centerX;
        this.CrestCircleInner.y = crestY;
        this.CrestCircleInner.width = 200;
        this.CrestCircleInner.height = 200;
        this.CrestCircleInner.alpha = 0.28;
        this.CrestCircleInner.blendMode = ADD_BLEND;
        this.RootContainer.addChild(this.CrestCircleInner);

        // クリア/敗北クレスト
        this.ResultCrest = new PIXI.Sprite(getUiVisualTexture('ui_result_crest_clear'));
        this.ResultCrest.anchor.set(0.5);
        this.ResultCrest.x = centerX;
        this.ResultCrest.y = crestY;
        this.ResultCrest.width = 210;
        this.ResultCrest.height = 210;
        this.RootContainer.addChild(this.ResultCrest);

        // 結果タイトル
        this.ResultTitleText = new PIXI.Text('GAME CLEAR!', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 72,
            fontWeight: 'bold',
            letterSpacing: 4,
            fill: '#ffd884',
            align: 'center',
            ...makeStrokeOpt('#16040e', 6),
        }));
        this.ResultTitleText.anchor.set(0.5);
        this.ResultTitleText.x = centerX;
        this.ResultTitleText.y = cardY + 278;
        this.RootContainer.addChild(this.ResultTitleText);

        this.ResultStampText = new PIXI.Text('― 討伐完了 ―', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 30,
            letterSpacing: 6,
            fill: '#fff4de',
            align: 'center',
            ...makeStrokeOpt('#16040e', 3),
        }));
        this.ResultStampText.anchor.set(0.5);
        this.ResultStampText.x = centerX;
        this.ResultStampText.y = cardY + 338;
        this.RootContainer.addChild(this.ResultStampText);

        // ステージ & 難易度メタ情報
        this.ContextText = new PIXI.Text('壱ノ段・紅霧の麓   |   NORMAL', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
            fontSize: 26,
            fill: '#e6c37a',
            align: 'center',
            ...makeStrokeOpt('#100414', 3),
        }));
        this.ContextText.anchor.set(0.5);
        this.ContextText.x = centerX;
        this.ContextText.y = cardY + 394;
        this.RootContainer.addChild(this.ContextText);

        // 区切り線
        this.Divider = new PIXI.Graphics();
        strokeLine(this.Divider, cardX + 90, cardY + 426, cardX + cardW - 90, cardY + 426, 2, 0xe6c37a, 0.55);
        this.RootContainer.addChild(this.Divider);

        // スコアラベル & 数値
        this.ScoreLabelText = new PIXI.Text('FINAL SCORE', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 26,
            letterSpacing: 4,
            fill: '#d9c5a0',
            align: 'center',
        }));
        this.ScoreLabelText.anchor.set(0.5);
        this.ScoreLabelText.x = centerX;
        this.ScoreLabelText.y = cardY + 468;
        this.RootContainer.addChild(this.ScoreLabelText);

        this.ScoreValueText = new PIXI.Text('0', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 78,
            fontWeight: 'bold',
            fill: '#fff4de',
            align: 'center',
            ...makeStrokeOpt('#120418', 5),
        }));
        this.ScoreValueText.anchor.set(0.5);
        this.ScoreValueText.x = centerX;
        this.ScoreValueText.y = cardY + 536;
        this.RootContainer.addChild(this.ScoreValueText);

        // 戻るボタン（クリック可能）
        const btnW = 540;
        const btnH = 82;
        this.BackButtonGroup = new PIXI.Container();
        this.BackButtonGroup.x = centerX - btnW * 0.5;
        this.BackButtonGroup.y = cardY + 616;
        this.RootContainer.addChild(this.BackButtonGroup);

        this.BackButtonBg = new PIXI.Graphics();
        this.BackButtonGroup.addChild(this.BackButtonBg);

        this.BackButtonText = new PIXI.Text('昇階マップへ戻る', new PIXI.TextStyle({
            fontFamily: "'Noto Serif JP', 'Yu Mincho', serif",
            fontSize: 34,
            fontWeight: 'bold',
            fill: '#fff4de',
            align: 'center',
            ...makeStrokeOpt('#16040e', 4),
        }));
        this.BackButtonText.anchor.set(0.5);
        this.BackButtonText.x = btnW * 0.5;
        this.BackButtonText.y = btnH * 0.5;
        this.BackButtonGroup.addChild(this.BackButtonText);

        makeInteractive(this.BackButtonGroup);
        this.BackButtonGroup.on('pointerdown', () => {
            this._mouseConfirmed = true;
        });

        this._btnDims = { btnW, btnH };

        // 操作ヒント
        this.HintText = new PIXI.Text('[ Enter / Z / Space / Click ] で戻る', new PIXI.TextStyle({
            fontFamily: "'DotGothic16', sans-serif",
            fontSize: 22,
            fill: '#d9c5a0',
            align: 'center',
        }));
        this.HintText.anchor.set(0.5);
        this.HintText.x = centerX;
        this.HintText.y = cardY + 742;
        this.RootContainer.addChild(this.HintText);

        this._applyResultTheme(false);
        this.ResizeScreen(this.App, InitialScale);
        super.SetScreenVisible(false);
    }

    _applyResultTheme(isGameClear) {
        const { cardX, cardY, cardW, cardH } = this._cardBounds;
        const accentColor = isGameClear ? 0xffaa33 : 0xd92644;
        const crestKey = isGameClear ? 'ui_result_crest_clear' : 'ui_result_crest_over';

        drawOrnateLacquerCard(this.Panel, cardX, cardY, cardW, cardH, 22, accentColor, 0x150a1e, 0.96, 0xe6c37a);

        this.TopGlowBand.clear();
        drawRoundedPanel(this.TopGlowBand, cardX + 10, cardY + 10, cardW - 20, 260, 16, accentColor, 0.14, 0, 0, 0);

        if (this.CrestCircleOuter) this.CrestCircleOuter.tint = accentColor;
        if (this.CrestCircleInner) this.CrestCircleInner.tint = isGameClear ? 0xffd884 : 0xff5577;
        if (this.ResultCrest) {
            this.ResultCrest.texture = getUiVisualTexture(crestKey);
        }

        if (this.ResultTitleText) {
            this.ResultTitleText.text = isGameClear ? 'GAME CLEAR!' : 'GAME OVER';
            this.ResultTitleText.style.fill = isGameClear ? '#ffd884' : '#ff5566';
        }
        if (this.ResultStampText) {
            this.ResultStampText.text = isGameClear ? '― 討伐完了 ―' : '― 霊力尽きる ―';
        }

        const stage = STAGE_METADATA[MapIndex] || STAGE_METADATA[0];
        const diff = DIFFICULTY_METADATA[DifficultyLevel] || DIFFICULTY_METADATA[1];
        if (this.ContextText) {
            this.ContextText.text = `${stage.alt}・${stage.layerName}   |   ${diff.label.toUpperCase()}`;
        }

        const { btnW, btnH } = this._btnDims;
        const btnFill = isGameClear ? 0x5c2b10 : 0x4f1022;
        drawOrnateLacquerCard(this.BackButtonBg, 0, 0, btnW, btnH, 14, accentColor, btnFill, 0.96, 0xffd884);

        // クリア時は舞い落ちる桜、ゲームオーバー時は昇り消える紅燼
        for (const p of this.ambientParticles) {
            p.sprite.tint = isGameClear ? 0xffffff : 0xff4455;
            p.vy = isGameClear ? Math.abs(p.vy) : -Math.abs(p.vy) * 1.15;
        }
    }

    /**
     * リサイズ処理
     */
    ResizeScreen(App, CurrentOverallScale) {
        if (!this.ScreenContainer) return;
        this.NowScale = CurrentOverallScale;
        fitLogicalRoot(this, this.LetterboxBg, this.RootContainer, App, BASE_W, BASE_H, 0x06030d);
    }

    /**
     * 画面開始
     */
    async StartScreen() {
        this.InputCooldown = this.COOLDOWN_TIME;
        this._mouseConfirmed = false;
        this._elapsed = 0;
        this._scoreAnimTimer = 0;

        this._applyResultTheme(Boolean(LastIsGameClear));
        if (this.ScoreValueText) {
            this.ScoreValueText.text = '0';
        }

        super.StartScreen();
    }

    /**
     * 画面終了
     */
    EndScreen() {
        this._mouseConfirmed = false;
        super.EndScreen();
    }

    /**
     * ポーリング処理
     */
    EventPoll(DeltaTime, InputCurrentState) {
        super.EventPoll(DeltaTime, InputCurrentState);

        const dt = Math.min(DeltaTime || 0.016, 0.05);
        this._elapsed += dt;

        if (this.CrestCircleOuter) this.CrestCircleOuter.rotation += 0.2 * dt;
        if (this.CrestCircleInner) this.CrestCircleInner.rotation -= 0.3 * dt;
        updateAmbientPetals(this.ambientParticles, dt, this._elapsed, BASE_W, BASE_H);

        // スコアカウントアップアニメーション
        if (this._scoreAnimTimer < this._scoreAnimDuration) {
            this._scoreAnimTimer = Math.min(this._scoreAnimDuration, this._scoreAnimTimer + dt);
            const t = this._scoreAnimTimer / this._scoreAnimDuration;
            const eased = 1 - Math.pow(1 - t, 3);
            const shown = Math.round((LastScore || 0) * eased);
            if (this.ScoreValueText) {
                this.ScoreValueText.text = shown.toLocaleString();
            }
        } else if (this.ScoreValueText) {
            this.ScoreValueText.text = (LastScore || 0).toLocaleString();
        }

        if (this.BackButtonGroup) {
            this.BackButtonGroup.alpha = 0.86 + 0.14 * Math.sin(this._elapsed * 4.5);
        }

        if (this.InputCooldown > 0) {
            this.InputCooldown -= DeltaTime;
        }

        const mouseTriggered = this._mouseConfirmed;
        this._mouseConfirmed = false;

        if ((!InputCurrentState && !mouseTriggered) || this.InputCooldown > 0) {
            return this.ScreenState;
        }

        let confirmed = mouseTriggered;
        if (!confirmed && InputCurrentState) {
            if (InputCurrentState.gamepad?.confirm) {
                confirmed = true;
            } else if (
                InputCurrentState.keys.has('Enter') ||
                InputCurrentState.keys.has('KeyZ') ||
                InputCurrentState.keys.has('Space')
            ) {
                confirmed = true;
            }
        }

        if (confirmed) {
            playSystemSe(this._confirmSound, 0.6);
            this.InputCooldown = this.COOLDOWN_TIME;
            return SCREEN_STATE.STAGE_SELECT;
        }

        return this.ScreenState;
    }
}
