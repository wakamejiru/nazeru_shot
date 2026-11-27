// ゲームプレイ画面

import { CustomButton } from "../Buttons/ButtonBase.js";
import { ImageAssetPaths } from '../game_status.js'; 
import { BaseScreen, FRAME_DURATION, SCREEN_STATE, MapIndex, CharaIndex, SetLastResult} from './BaseScreen.js';
import {PlayerType1} from "../Player/Type1Player.js";
import {EnemyType1} from "../Enemy/EnemyType1.js";
import {EnemyType2} from "../Enemy/EnemyType2.js";
import {EnemyType3} from "../Enemy/EnemyType3.js";
import {EnemyType4} from "../Enemy/EnemyType4.js";
import {EnemyType5} from "../Enemy/EnemyType5.js";
import {EnemyType6} from "../Enemy/EnemyType6.js";
import {EnemyType7} from "../Enemy/EnemyType7.js";
import { BackgroundManager } from '../BackgroundManager.js';
import { EffectsManager } from '../EffectsManager.js';
import { BOSS_THEMES } from '../VisualAssets.js';
import { preloadUiVisualAssets, getUiVisualTexture, isPixiV8, makeStrokeOpt } from '../UiVisualAssets.js';

// ボタンはない
const ButtonID = Object.freeze({
});

const ButtonLabel = Object.freeze({
});

const ButtonSizeWidth = 150;
const ButtonSizeHeight = 150;


export const ScreenImages = [
  "GameBgScreen",
  "ShootingScreen",
  "LogoImage",
  "ULTBgImg",
  "ScoreBgImg",
  "ULTPointImageOn",
  "ULTPointImageOff",
];

// 実際のゲーム画面を設計する
export class GameScreen extends BaseScreen{
		/**
		 * コンストラクタ
		 * @param {PIXI.Application} App - メインPixiインスタンス
		 * @param {SCREEN_STATE} ScreenState - このインスタンスがどの画面を指すか
		 */
		constructor(App, ScreenState){
			super(App, ScreenState);
			this.ScreenTextures = [];
			this.ScreenBackgroundImage = null;
			this.buttons = [];

			
			// ゲーム中の必要なパラメータはここで宣言する
			this.NowULTPoint = 3;
			this.NowScore = 0;
			this.IsGameOver = false;
			this.IsGameClear = false;
			// プレイヤーと敵のインスタンス	
			this.PlayerInstance = null;
			this.EnemyInstance = null;
			this.PlayerBulletInstances = [];
			this.EnemyBulletInstances = [];
			this.IsEffectPaused = false;
			this.BackgroundManager = null;
			this.EffectsManager = null;
			this.ShakeTimer = 0;
			this.ShakeIntensity = 0;
			
		}

		/**
		 * 初期化を行う
		 * @param {boolean} Visible - true:ON false:OFF
		 */
		async InitializeScreen(InitialScale){

			// 画面を作成する
			this.ScreenContainer = new PIXI.Container();

			this.NowScale = InitialScale;


			this.App.stage.addChild(this.ScreenContainer); // メインステージに追加

			// 画像の読み込みを行う（プロシージャルSVG UIテクスチャも含む）
			await Promise.all([
				this.LoadcreenAssetsForPixi(),
				preloadUiVisualAssets(),
			]);

			const pickUiOrFallback = (uiKey, fallbackAlias) => {
				const t = getUiVisualTexture(uiKey);
				if (t && (!PIXI?.Texture?.WHITE || t !== PIXI.Texture.WHITE)) {
					return t;
				}
				return PIXI.Texture.from(fallbackAlias);
			};

			// 画像を作成
			const ScreenBgTexture = pickUiOrFallback('ui_game_bg', 'GameBgScreen');
			this.ScreenBackgroundImage = new PIXI.Sprite(ScreenBgTexture);

			// 画像のアンカーを設定
			this.ScreenBackgroundImage.anchor.set(0);// 左上が座標
			this.ScreenBackgroundImage.scale.set(InitialScale); // 初期スケールと画像サイズ調整

			// 画像の位置を調整
			this.ScreenBackgroundImage.x = 0; // 画面の一番左上に合わせる
			this.ScreenBackgroundImage.y = 0;
			// 画像を追加
			this.ScreenContainer.addChild(this.ScreenBackgroundImage);

			// 背景に置くロゴを追加
			this.LogoImage = new PIXI.Sprite(pickUiOrFallback('ui_game_logo', 'LogoImage'));
			this.LogoImage.anchor.set(0.5);// 左上が座標
			this.LogoImage.scale.set(InitialScale); // 初期スケールと画像サイズ調整
			this.LogoImage.x = 0; // 画面の一番左上に合わせる
			this.LogoImage.y = 0;
			// 画像を追加
			this.ScreenContainer.addChild(this.LogoImage);


			// シューティングゲームの操作画面を作成(レイヤー分離でZ-Orderを厳格管理)
			this.ShootingContainer = new PIXI.Container();
			this.BgLayer = new PIXI.Container();
			this.WarningLayer = new PIXI.Container();
			this.PlayerBulletLayer = new PIXI.Container();
			this.EntityLayer = new PIXI.Container();
			this.EffectLayer = new PIXI.Container();
			this.EnemyBulletLayer = new PIXI.Container();
			this.HitboxOverlayLayer = new PIXI.Container();
			this.UIOverlayLayer = new PIXI.Container();

			this.ShootingBackgroundImage = new PIXI.Sprite(PIXI.Texture.from("ShootingScreen"));
			this.ShootingBackgroundImage.anchor.set(0);// 左上が座標
			this.ShootingBackgroundImage.scale.set(InitialScale); // 初期スケールと画像サイズ調整
			this.ShootingBackgroundImage.x = 0; // 画面の一番左上に合わせる
			this.ShootingBackgroundImage.y = 0;
			this.BgLayer.addChild(this.ShootingBackgroundImage);

			this.BackgroundManager = new BackgroundManager(this.BgLayer, this.ShootingBackgroundImage);
			this.EffectsManager = new EffectsManager(this.EffectLayer);

			this.ShootingContainer.addChild(this.BgLayer);
			this.ShootingContainer.addChild(this.WarningLayer);
			this.ShootingContainer.addChild(this.PlayerBulletLayer);
			this.ShootingContainer.addChild(this.EntityLayer);
			this.ShootingContainer.addChild(this.EffectLayer);
			this.ShootingContainer.addChild(this.EnemyBulletLayer);
			this.ShootingContainer.addChild(this.HitboxOverlayLayer);
			this.ShootingContainer.addChild(this.UIOverlayLayer);

			// スコアの背景を追加(コンテナにまとめる)
			this.ScoreContainer = new PIXI.Container();
			// スコア用の文字列と，背景画像
			this.ScoreBackgroundImage = new PIXI.Sprite(pickUiOrFallback('ui_game_panel', 'ScoreBgImg'));
			this.ScoreBackgroundImage.anchor.set(0);// 左上が座標
			this.ScoreBackgroundImage.scale.set(InitialScale); // 初期スケールと画像サイズ調整
			this.ScoreBackgroundImage.x = 0; // 画面の一番左上に合わせる
			this.ScoreBackgroundImage.y = 0;
			this.ScoreContainer.addChild(this.ScoreBackgroundImage);

			// 文字列を追加する
			this.ScoreTextStyle = new PIXI.TextStyle({
				fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
				fontSize: 34,
				fill: '#fff4de',
				align: 'right',
				...makeStrokeOpt('#14081e', 4),
			});
			this.ScoreText = new PIXI.Text('Score: 0', this.ScoreTextStyle);
			this.ScoreText.x = 0;
			this.ScoreText.y = 0;
			this.ScoreText.anchor.set(0, 0.5);
			this.ScoreContainer.addChild(this.ScoreText); // スコアを表示するコンテナに追加

			

			this.hpBarBackground = new PIXI.Graphics(); // HPバーの背景（枠）
			this.hpBarFill = new PIXI.Graphics();       // HPバーの中身（ゲージ）

			this.ScoreContainer.addChild(this.hpBarBackground);
			this.ScoreContainer.addChild(this.hpBarFill);
			this.HPTextStyle = new PIXI.TextStyle({
				fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
				fontSize: 32,
				fill: '#ffd884',
				align: 'right',
				...makeStrokeOpt('#14081e', 4),
			});
			this.HPText = new PIXI.Text("HP", this.HPTextStyle);
			this.HPText.x = 0;
			this.HPText.y = 0;
			this.HPText.anchor.set(0, 0.5);
			this.ScoreContainer.addChild(this.HPText);
			
			// ULTポイント画面を作成する
			// ULTコンテナ内に，ULTONコンテナとULTOFFコンテナを作成，ULTを上にしておいて，非表示にすることでOFF状態を作成する
			this.ULTContainer = new PIXI.Container();
			this.ULTContainerOn = new PIXI.Container();
			this.ULTContainerOff = new PIXI.Container();
			this.UltPointOns=[];
			this.UltPointOffs=[];
			const ultOnTex = pickUiOrFallback('ui_ult_orb_on', 'ULTPointImageOn');
			const ultOffTex = pickUiOrFallback('ui_ult_orb_off', 'ULTPointImageOff');
			for (let i =0; i < 5; ++i){
				this.UltPointOns[i] = new PIXI.Sprite(ultOnTex);
				this.UltPointOns[i].anchor.set(0, 0.5);
				this.UltPointOns[i].scale.set(InitialScale); // 初期スケールと画像サイズ調整
				this.UltPointOns[i].x = 0; // 画面の一番左上に合わせる
				this.UltPointOns[i].y = 0;
				this.ULTContainerOn.addChild(this.UltPointOns[i]);

				this.UltPointOffs[i] = new PIXI.Sprite(ultOffTex);
				this.UltPointOffs[i].anchor.set(0, 0.5);
				this.UltPointOffs[i].scale.set(InitialScale); // 初期スケールと画像サイズ調整
				this.UltPointOffs[i].x = 0; // 画面の一番左上に合わせる
				this.UltPointOffs[i].y = 0;
				this.ULTContainerOff.addChild(this.UltPointOffs[i]);
			}
			
			// ULTの背景を追加
			this.ULTBackgroundImage = new PIXI.Sprite(pickUiOrFallback('ui_game_panel', 'ULTBgImg'));
			this.ULTBackgroundImage.anchor.set(0);// 左上が座標
			this.ULTBackgroundImage.scale.set(InitialScale); // 初期スケールと画像サイズ調整
			this.ULTBackgroundImage.x = 0; // 画面の一番左上に合わせる
			this.ULTBackgroundImage.y = 0;

			this.ULTTextStyle = new PIXI.TextStyle({
				fontFamily: "'DotGothic16', 'Yu Gothic UI', sans-serif",
				fontSize: 32,
				fill: '#ffd884',
				align: 'right',
				...makeStrokeOpt('#14081e', 4),
			});
			this.ULTText = new PIXI.Text("ULT", this.ULTTextStyle);
			this.ULTText.x = 0;
			this.ULTText.y = 0;
			this.ULTText.anchor.set(0, 0.5);

			this.ULTContainer.addChild(this.ULTBackgroundImage);
			this.ULTContainer.addChild(this.ULTContainerOn);
			this.ULTContainer.addChild(this.ULTContainerOff);
			this.ULTContainer.addChild(this.ULTText);

			// シューティング画面用のマスク
			this.ClippingMask = new PIXI.Graphics();
			this.ScreenContainer.addChild(this.ClippingMask);
			this.ShootingContainer.mask = this.ClippingMask;

			this.ScreenContainer.addChild(this.ShootingContainer);
			// シューティング領域の幻想和風二重額縁
			this.ShootingFrameGraphics = new PIXI.Graphics();
			this.ScreenContainer.addChild(this.ShootingFrameGraphics);
			this.ScreenContainer.addChild(this.ScoreContainer);
			this.ScreenContainer.addChild(this.ULTContainer);

			// ゲームオーバー / ゲームクリア用テキストの追加
			this.GameOverTextStyle = new PIXI.TextStyle({
				fontFamily: 'DotGothic16',
				fontSize: 72,
				fill: '#ff0000',
				align: 'center',
				dropShadow: true,
				dropShadowColor: '#000000',
				dropShadowBlur: 4,
				dropShadowAngle: Math.PI / 6,
				dropShadowDistance: 6
			});
			this.GameOverText = new PIXI.Text('GAME OVER\nPress ENTER to Return', this.GameOverTextStyle);
			this.GameOverText.anchor.set(0.5);
			this.GameOverText.visible = false;
			this.ScreenContainer.addChild(this.GameOverText);

			this.GameClearTextStyle = new PIXI.TextStyle({
				fontFamily: 'DotGothic16',
				fontSize: 72,
				fill: '#ffd700',
				align: 'center',
				dropShadow: true,
				dropShadowColor: '#000000',
				dropShadowBlur: 4,
				dropShadowAngle: Math.PI / 6,
				dropShadowDistance: 6
			});
			this.GameClearText = new PIXI.Text('GAME CLEAR!\nPress ENTER to Return', this.GameClearTextStyle);
			this.GameClearText.anchor.set(0.5);
			this.GameClearText.visible = false;
			this.ScreenContainer.addChild(this.GameClearText);

			super.SetScreenVisible(false); // 初期は非表示
		}
	
		/**
	     * リサイズ処理を行う
	     * @param {PIXI.Application} App - メインPixiインスタンス
		 * @param {number} CurrentOverallScale 現在のメイン画面倍率
	     */
		ResizeScreen(App, CurrentOverallScale){
			if (!this.ScreenContainer) return;
			this.NowScale = CurrentOverallScale;	
			let BaseTextureWidth = this.ScreenBackgroundImage.texture.orig?.width || this.ScreenBackgroundImage.texture.width || 1920;
			let BaseTextureHeight = this.ScreenBackgroundImage.texture.orig?.height || this.ScreenBackgroundImage.texture.height || 1080;
			const DisplaySizeWidth = this.App.screen.width;
			const DisplaySizeheight = this.App.screen.height;
			const newTitleSize = this.CalculateAspectRatioFit(BaseTextureWidth, BaseTextureHeight, DisplaySizeWidth, DisplaySizeheight);
			this.ScreenBackgroundImage.width = newTitleSize.width;
			this.ScreenBackgroundImage.height = newTitleSize.height;

			// 一番左上を合わせる
			const ScreenStartPointWidth = (App.screen.width  - this.ScreenBackgroundImage.width)  /2;
			const ScreenStartPointheight = (App.screen.height - this.ScreenBackgroundImage.height) / 2;
			this.ScreenBackgroundImage.x = ScreenStartPointWidth;
			this.ScreenBackgroundImage.y = ScreenStartPointheight;

			// ここからはAppのサイズは当てにならないので，バックグラウンドの画像で判断を付ける(バックグラウンドが実質画面サイズ)
			const NowImageSizeWidth = this.ScreenBackgroundImage.width;
			const NowImageSizeHeight = this.ScreenBackgroundImage.height;
			const NowStartPointX = this.ScreenBackgroundImage.x;
			const NowStartPointY = this.ScreenBackgroundImage.y;

			// ロゴ画像を右サイドバー下部にフィットさせる
			BaseTextureWidth = this.LogoImage.texture.orig?.width || this.LogoImage.texture.width || 480;
			BaseTextureHeight = this.LogoImage.texture.orig?.height || this.LogoImage.texture.height || 180;
			const logoFit = this.CalculateAspectRatioFit(
				BaseTextureWidth,
				BaseTextureHeight,
				NowImageSizeWidth * 0.28,
				NowImageSizeHeight * 0.22
			);
			this.LogoImage.width = logoFit.width;
			this.LogoImage.height = logoFit.height;
			this.LogoImage.x = NowStartPointX + NowImageSizeWidth*0.8;
			this.LogoImage.y = NowStartPointY + NowImageSizeHeight*0.77;

			// シューティング画面をリサイズ
			// 画面は7割区域までもっていく 左余白は2割で幅は5割固定
			this.ShootingBackgroundImage.width = NowImageSizeWidth*0.5;
			this.ShootingBackgroundImage.height = NowImageSizeHeight*0.9;
			this.ShootingBackgroundImage.x = NowStartPointX + NowImageSizeWidth*0.1;
			this.ShootingBackgroundImage.y = NowStartPointY + NowImageSizeHeight*0.05;

			this.ClippingMask.clear();
			this.ClippingMask.beginFill(0xFFFFFF);
			// マスクの位置とサイズを前景コンテナと完全に一致させる
			this.ClippingMask.drawRect(this.ShootingBackgroundImage.x, this.ShootingBackgroundImage.y, this.ShootingBackgroundImage.width, this.ShootingBackgroundImage.height);
			this.ClippingMask.endFill();

			// プレイ領域の和風二重金赤額縁
			if (this.ShootingFrameGraphics) {
				const fx = this.ShootingBackgroundImage.x;
				const fy = this.ShootingBackgroundImage.y;
				const fw = this.ShootingBackgroundImage.width;
				const fh = this.ShootingBackgroundImage.height;
				this.ShootingFrameGraphics.clear();
				if (typeof this.ShootingFrameGraphics.stroke === 'function' && isPixiV8()) {
					this.ShootingFrameGraphics.rect(fx - 4, fy - 4, fw + 8, fh + 8).stroke({ width: 3 * CurrentOverallScale, color: 0xe6c37a, alpha: 0.9 });
					this.ShootingFrameGraphics.rect(fx - 1, fy - 1, fw + 2, fh + 2).stroke({ width: 1.5 * CurrentOverallScale, color: 0xc9283e, alpha: 0.85 });
				} else {
					this.ShootingFrameGraphics.lineStyle(3 * CurrentOverallScale, 0xe6c37a, 0.9);
					this.ShootingFrameGraphics.drawRect(fx - 4, fy - 4, fw + 8, fh + 8);
					this.ShootingFrameGraphics.lineStyle(1.5 * CurrentOverallScale, 0xc9283e, 0.85);
					this.ShootingFrameGraphics.drawRect(fx - 1, fy - 1, fw + 2, fh + 2);
					this.ShootingFrameGraphics.lineStyle(0);
				}
			}

			if (this.BackgroundManager) {
				this.BackgroundManager.resize(
					this.ShootingBackgroundImage.x,
					this.ShootingBackgroundImage.y,
					this.ShootingBackgroundImage.width,
					this.ShootingBackgroundImage.height,
					CurrentOverallScale
				);
			}


			// スコアの表示個所を作る
			this.ScoreBackgroundImage.width = NowImageSizeWidth * 0.3;
			this.ScoreBackgroundImage.height = NowImageSizeHeight * 0.2;
    	  	this.ScoreBackgroundImage.x = this.ShootingBackgroundImage.x + this.ShootingBackgroundImage.width + NowImageSizeWidth*0.05;
	      	this.ScoreBackgroundImage.y = this.ShootingBackgroundImage.y + NowImageSizeHeight * 0.1;

			// スコアの文字列を背景に収める（定数基準でリサイズ蓄積を防止）
			this.ScoreText.style.fontSize = 34 * CurrentOverallScale;
			this.ScoreText.x = this.ScoreBackgroundImage.x + this.ScoreBackgroundImage.width*0.075;
			this.ScoreText.y = this.ScoreBackgroundImage.y + this.ScoreBackgroundImage.height*0.28;

			this.HPText.style.fontSize = 32 * CurrentOverallScale;
			this.HPText.x = this.ScoreText.x;
			this.HPText.y = this.ScoreBackgroundImage.y + this.ScoreBackgroundImage.height*0.72;

			// スコア背景の幅を基準にマージンを設定
			const HPMargin = (this.ScoreBackgroundImage.width * 0.075);
			const hpBarMaxWidth = this.ScoreBackgroundImage.width * 0.72 - HPMargin;
			const hpBarMarginX = this.ScoreBackgroundImage.width - hpBarMaxWidth - HPMargin;
			const hpBarHeight = this.ScoreBackgroundImage.height * 0.22; // HPバーの高さ
			
			// HPバーの座標を計算
			const hpBarX = this.ScoreBackgroundImage.x + hpBarMarginX;
			const hpBarY = this.ScoreBackgroundImage.y + this.ScoreBackgroundImage.height * 0.72;

			// HPバーの背景を描画（暗い色）
			this.hpBarBackground.clear();
			this.hpBarBackground.beginFill(0x22102c, 0.88);
			this.hpBarBackground.drawRoundedRect(hpBarX, hpBarY - (hpBarHeight * 0.5), hpBarMaxWidth, hpBarHeight, 5 * CurrentOverallScale);
			this.hpBarBackground.endFill();

			// HPバーの中身を描画（緑色） - 初期状態は満タン
			this.hpBarFill.clear();
			this.hpBarFill.beginFill(0x00FF00); // 色:緑
			this.hpBarFill.drawRoundedRect(hpBarX, hpBarY - (hpBarHeight * 0.5), hpBarMaxWidth, hpBarHeight, 5 * CurrentOverallScale);
			this.hpBarFill.endFill();
			
			// 後で更新に使うため、HPバーの寸法を保存しておく
			this.hpBarRect = { x: hpBarX, y: hpBarY, width: hpBarMaxWidth, height: hpBarHeight, cornerRadius: 5 * CurrentOverallScale };


			// ULT用の背景を作成
			this.ULTBackgroundImage.width = this.ScoreBackgroundImage.width;
			this.ULTBackgroundImage.height = NowImageSizeHeight * 0.15;
			this.ULTBackgroundImage.x = this.ScoreBackgroundImage.x;
			this.ULTBackgroundImage.y = this.ScoreBackgroundImage.y + this.ScoreBackgroundImage.height + NowImageSizeHeight * 0.1;

			this.ULTText.style.fontSize = 32 * CurrentOverallScale;
			this.ULTText.x = this.ULTBackgroundImage.x + this.ULTBackgroundImage.width*0.075;
			this.ULTText.y = this.ULTBackgroundImage.y + this.ULTBackgroundImage.height*0.5;

			const ULTPointAreaWidht = this.ULTBackgroundImage.width*0.66;
			const ULTPointAreaStartX = this.ULTBackgroundImage.x + this.ULTBackgroundImage.width - ULTPointAreaWidht - (this.ULTBackgroundImage.width * 0.05);
			const ultSlotW = ULTPointAreaWidht / 5;
			const ultOrbSize = Math.min(ultSlotW - 4 * CurrentOverallScale, this.ULTBackgroundImage.height * 0.62);
			for (let i =0; i < 5; ++i){
				this.UltPointOns[i].scale.set(CurrentOverallScale);
				this.UltPointOns[i].width = ultOrbSize;
				this.UltPointOns[i].height = ultOrbSize;
				this.UltPointOns[i].x = ULTPointAreaStartX + (i * ultSlotW) + (ultSlotW - ultOrbSize) * 0.5;
				this.UltPointOns[i].y = this.ULTBackgroundImage.y + this.ULTBackgroundImage.height / 2;
				this.ULTContainerOn.addChild(this.UltPointOns[i]);

				this.UltPointOffs[i].scale.set(CurrentOverallScale);
				this.UltPointOffs[i].width = ultOrbSize;
				this.UltPointOffs[i].height = ultOrbSize;
				this.UltPointOffs[i].x = ULTPointAreaStartX + (i * ultSlotW) + (ultSlotW - ultOrbSize) * 0.5;
				this.UltPointOffs[i].y = this.ULTBackgroundImage.y + this.ULTBackgroundImage.height / 2;
				this.ULTContainerOff.addChild(this.UltPointOffs[i]);
			}

			// キャラの更新を行う
			if(this.PlayerInstance){
				this.PlayerInstance.updateScale(CurrentOverallScale, this.ShootingBackgroundImage.x, this.ShootingBackgroundImage.y,
					this.ShootingBackgroundImage.width, this.ShootingBackgroundImage.height)
			}

			if(this.EnemyInstance){
				this.EnemyInstance.updateScale(CurrentOverallScale, this.ShootingBackgroundImage.x, this.ShootingBackgroundImage.y,
					this.ShootingBackgroundImage.width, this.ShootingBackgroundImage.height)
			}

			// テキストの位置を調整
			if (this.GameOverText) {
				this.GameOverText.x = this.ShootingBackgroundImage.x + this.ShootingBackgroundImage.width / 2;
				this.GameOverText.y = this.ShootingBackgroundImage.y + this.ShootingBackgroundImage.height / 2;
				this.GameOverText.style.fontSize = 64 * CurrentOverallScale;
			}
			if (this.GameClearText) {
				this.GameClearText.x = this.ShootingBackgroundImage.x + this.ShootingBackgroundImage.width / 2;
				this.GameClearText.y = this.ShootingBackgroundImage.y + this.ShootingBackgroundImage.height / 2;
				this.GameClearText.style.fontSize = 64 * CurrentOverallScale;
			}
		}
	
		/**
		 * 画面の開始を行う
		 * @param {boolean} Visible - true:ON false:OFF
		 */
	  	async StartScreen(){
			this.NowULTPoint = 3;
			this.NowScore = 0;
			this.IsGameOver = false;
			this.IsGameClear = false;
			this.IsEffectPaused = false;
			this.ShakeTimer = 0;
			if (this.ShootingContainer) {
				this.ShootingContainer.x = 0;
				this.ShootingContainer.y = 0;
			}
			if (this.EffectsManager) this.EffectsManager.clear();
			if (this.BackgroundManager) this.BackgroundManager.reset();
			if (this.GameOverText) this.GameOverText.visible = false;
			if (this.GameClearText) this.GameClearText.visible = false;
			if (this.ScoreText) this.ScoreText.text = 'Score: 0';
			// ULTの表示を反映
			this.UpdateULTPointVeiw();
			await this.CreateEnemyPlayerInstance();
			this.updateHpBarView();
			super.StartScreen();
		}
		
		/**
 	   * 画面の終了を行う
 	   * @param {boolean} Visible - true:ON false:OFF
 	   */
 	  EndScreen(){
		super.EndScreen();
		this.ShakeTimer = 0;
		if (this.ShootingContainer) {
			this.ShootingContainer.x = 0;
			this.ShootingContainer.y = 0;
		}
		if (this.EffectsManager) this.EffectsManager.clear();
		if (this.BackgroundManager) this.BackgroundManager.reset();

		this.PlayerBulletInstances.forEach(bullet => bullet.destroy());
		this.PlayerBulletInstances = [];
		this.EnemyBulletInstances.forEach(bullet => bullet.destroy());
		this.EnemyBulletInstances = [];
		if (this.PlayerInstance) {
			this.PlayerInstance.Destroy();
			this.PlayerInstance = null;
		}
		if (this.EnemyInstance) {
			this.EnemyInstance.Destroy();
			this.EnemyInstance = null;
		}
		for (const layer of [this.WarningLayer, this.PlayerBulletLayer, this.EnemyBulletLayer, this.HitboxOverlayLayer, this.UIOverlayLayer]) {
			if (layer && layer.children.length > 0) {
				const leftover = layer.removeChildren();
				leftover.forEach(c => { if (c && !c.destroyed) c.destroy({ children: true }); });
			}
		}
 	  }

    /**
     * 画像を読み込み、PixiJSテクスチャを準備する関数
     */
	async LoadcreenAssetsForPixi() {
        const FrameKeysToLoad = ScreenImages.filter(key => ImageAssetPaths[key]);
        const AssetsToLoadForPixi = FrameKeysToLoad.map(key => ({ alias: key, src: ImageAssetPaths[key] }));
        if (AssetsToLoadForPixi.length > 0) {
            await PIXI.Assets.load(AssetsToLoadForPixi);

            FrameKeysToLoad.forEach(key => {
            const texture = PIXI.Texture.from(key);
            this.ScreenTextures.push(texture);
            });
        }
	}
	
		/**
	   * ポーリングにて行う各画面の処理を行う
	   * @param {number} DeltaTime - 前回からの変異時間
	   * @param {instance} InputCurrentState - 入力情報
	   * 
	   */
	  EventPoll(DeltaTime, InputCurrentState){
		if (this.BackgroundManager) {
			this.BackgroundManager.update(DeltaTime);
		}
		if (this.EffectsManager) {
			this.EffectsManager.update(DeltaTime);
		}
		if (this.ShakeTimer > 0 && this.ShootingContainer) {
			this.ShakeTimer -= DeltaTime;
			const mag = this.ShakeIntensity * Math.max(0, this.ShakeTimer / 0.25);
			this.ShootingContainer.x = (Math.random() - 0.5) * 2 * mag;
			this.ShootingContainer.y = (Math.random() - 0.5) * 2 * mag;
			if (this.ShakeTimer <= 0) {
				this.ShootingContainer.x = 0;
				this.ShootingContainer.y = 0;
			}
		}

		if (this.IsEffectPaused) { // エフェクト中はキャラと弾の更新を停止
            return this.ScreenState;
        }
		super.EventPoll(DeltaTime, InputCurrentState);
		 if (this.InputCooldown > 0) {
            this.InputCooldown -= DeltaTime;
        }

		if (this.IsGameOver || this.IsGameClear) {
			// ENTERキーまたはゲームパッドの決定ボタンでリザルト画面へ
			let confirmed = false;
			if (InputCurrentState) {
				if (InputCurrentState.gamepad?.confirm || InputCurrentState.keys.has('Enter')) {
					confirmed = true;
				}
			}
			if (confirmed && this.InputCooldown <= 0) {
				this.InputCooldown = this.COOLDOWN_TIME;
				SetLastResult(this.NowScore, this.IsGameClear);
				return SCREEN_STATE.RESULT_SCREEN;
			}
			return this.ScreenState;
		}

		if(this.PlayerInstance){
			// ULT（無敵）発動判定
			if (InputCurrentState) {
				const isUltKeyboard = InputCurrentState.keys.has('KeyX') || InputCurrentState.keys.has('Space');
				const isUltGamepad = InputCurrentState.gamepad?.buttons[1]?.pressed;
				if ((isUltKeyboard || isUltGamepad) && this.NowULTPoint > 0 && !this.PlayerInstance.WakeUpULT) {
					this.NowULTPoint--;
					this.UpdateULTPointVeiw();
					this.PlayerInstance.WakeUpULT = true;
					this.PlayerInstance.ULTNowDuringTime = 0;
					this.PlayerInstance.trackingStrengthPower = 5.0; // ULT中は追尾性能を最高に
					if (this.EffectsManager) {
						this.EffectsManager.spawnUltWave(this.PlayerInstance.x, this.PlayerInstance.y);
					}
					if (this.BackgroundManager) {
						this.BackgroundManager.triggerFlash(0x66eeff, 0.28, 0.25);
					}
				}
			}

			// スキルの判定を行う
			this.PlayerInstance._skillrun(DeltaTime);
			// 移動判定を行う
            this.PlayerInstance.move(InputCurrentState, DeltaTime);
			// 弾の発射を行う
			this.PlayerInstance._shoot(InputCurrentState, this.PlayerBulletInstances, this.EnemyInstance, DeltaTime);
        }

		if(this.EnemyInstance){
			// 移動判定を行う
            this.EnemyInstance.move(DeltaTime);
			// 弾の発射を行う
			this.EnemyInstance._shoot(this.EnemyBulletInstances, this.PlayerInstance,  DeltaTime);

			// Skillの実行を行う
			this.EnemyInstance._skilrun(DeltaTime, this.PlayerInstance, this.EnemyBulletInstances);
        }
		

		// 両方の描画を行う
		if(this.PlayerInstance){
			this.PlayerInstance.DrawPlayerImage();
        }

		if(this.EnemyInstance){
            this.EnemyInstance.DrawEnemyImage();
        }

		// 弾の情報を更新（シューティングエリア内に一部でも残っていれば生存、完全に出たら削除）
		const shootMinX = this.ShootingBackgroundImage.x;
		const shootMaxX = this.ShootingBackgroundImage.x + this.ShootingBackgroundImage.width;
		const shootMinY = this.ShootingBackgroundImage.y;
		const shootMaxY = this.ShootingBackgroundImage.y + this.ShootingBackgroundImage.height;

		const IsBulletXArea = (BulletXPos, BulletWidth) => {
			const halfW = BulletWidth / 2;
			return (shootMinX < (BulletXPos + halfW) && shootMaxX > (BulletXPos - halfW));
		};

		const IsBulletYArea = (BulletYPos, BulletHeight) => {
			const halfH = BulletHeight / 2;
			return (shootMinY < (BulletYPos + halfH) && shootMaxY > (BulletYPos - halfH));
		};

		// ループ中に配列から要素を安全に削除するため、後ろからループする
		for (let i = this.EnemyBulletInstances.length - 1; i >= 0; i--) {
			const bullet = this.EnemyBulletInstances[i];

			if (bullet && bullet.BulletImage) {
				bullet.update(DeltaTime);
				bullet.DrwaUpdate();

				// 弾が生存する条件（ヒットしておらず、エリア内にいる）
				const isAlive = !bullet.isHit && 
								IsBulletXArea(bullet.BulletImage.x, bullet.BulletImage.width) && 
								IsBulletYArea(bullet.BulletImage.y, bullet.BulletImage.height);
				
				// 条件を満たさない（生存していない）場合
				if (!isAlive) {
					bullet.destroy(); // 弾を破棄
					this.EnemyBulletInstances.splice(i, 1); // 配列からこの要素を直接削除
				}
			} else {
				if (bullet) bullet.destroy();
				this.EnemyBulletInstances.splice(i, 1);
			}
		}

		// --- 味方の弾の更新と削除 ---
		for (let i = this.PlayerBulletInstances.length - 1; i >= 0; i--) {
			const bullet = this.PlayerBulletInstances[i];
			if (bullet && bullet.BulletImage) {
				bullet.update(DeltaTime);
				bullet.DrwaUpdate();
				const isAlive = !bullet.isHit && 
								IsBulletXArea(bullet.BulletImage.x, bullet.BulletImage.width) && 
								IsBulletYArea(bullet.BulletImage.y, bullet.BulletImage.height);

				if (!isAlive) {
					bullet.destroy();
					this.PlayerBulletInstances.splice(i, 1);
				}
			} else {
				if (bullet) bullet.destroy();
				this.PlayerBulletInstances.splice(i, 1);
			}
		}

		this.HitJudgment();



		// Keyの入力が何かあったかを判断する
		// ポーズボタンのみ反応
        if (!InputCurrentState || this.InputCooldown > 0) {
            return this.ScreenState;
        }

		let NextScreen = this.ScreenState; // 次のスクリーン情報
        let selectionChanged = false;
        let confirmed = false;

        // ▼▼▼【ここから変更】ゲームパッド優先ロジック ▼▼▼

        // 1. ゲームパッドの入力を優先してチェック
        if (InputCurrentState.gamepad) {
            const pad = InputCurrentState.gamepad;

            // --- 十字キーまたは左スティックの上下 ---
            if (pad.dpad.up) {
                this.selectedButtonIndex--;
                if (this.selectedButtonIndex < 0) {
                    this.selectedButtonIndex = this.buttons.length - 1;
                }
                selectionChanged = true;
            } else if (pad.dpad.down) {
                this.selectedButtonIndex++;
                if (this.selectedButtonIndex >= this.buttons.length) {
                    this.selectedButtonIndex = 0;
                }
                selectionChanged = true;
            }

            // --- 決定ボタン (Aボタンなど) ---
            if (pad.confirm) {
                confirmed = true;
            }
        }
        // 2. ゲームパッドの入力がなければ、キーボードをチェック
        else {
            // --- 上矢印キー ---
            if (InputCurrentState.keys.has('ArrowUp')) {
                this.selectedButtonIndex--;
                if (this.selectedButtonIndex < 0) {
                    this.selectedButtonIndex = this.buttons.length - 1;
                }
                selectionChanged = true;
            }
            // --- 下矢印キー ---
            else if (InputCurrentState.keys.has('ArrowDown')) {
                this.selectedButtonIndex++;
                if (this.selectedButtonIndex >= this.buttons.length) {
                    this.selectedButtonIndex = 0;
                }
                selectionChanged = true;
            }
            // --- エンターキー ---
            else if (InputCurrentState.keys.has('Enter')) {
                confirmed = true;
            }
        }

        // --- 入力後の処理を共通化 ---

        // 選択が変更された場合
        if (selectionChanged) {
            this.updateButtonSelection(); // 見た目を更新
            this.InputCooldown = this.COOLDOWN_TIME; // キーリピートによる高速移動を防ぐ
        }
        // 決定が押された場合
        else if (confirmed) {
            const selectedButton = this.buttons[this.selectedButtonIndex];
            if (selectedButton) {
                selectedButton.triggerClick(); // クリックを発火
                this.InputCooldown = this.COOLDOWN_TIME; // 決定後、少し待つ

				// 押されたボタンに対して遷移先を決定する
				switch(selectedButton.id){
					case "game_start":
						NextScreen = SCREEN_STATE.DIFFICULTY_SELECT;
						break; 
				}
            }
        }
		
		// Keyの入力が何かあったかを判断する
        return NextScreen;
	  }
	
	
	  Sound(){
	
	  }

	  /**
     * ボタンの選択状態と説明文を更新するヘルパー関数
     */
    updateButtonSelection() {
        if (!this.buttons || this.buttons.length === 0) return;

        this.buttons.forEach((button, index) => {
            // 現在のインデックスと一致するかどうかで選択状態を設定
            const isSelected = (index === this.selectedButtonIndex);
            button.setSelected(isSelected);
        });

        // 選択中のボタンの説明文を表示
        const selectedButton = this.buttons[this.selectedButtonIndex];
        if (selectedButton) {
            this.descriptionText.text = ButtonDescriptions[selectedButton.id] || '';
        }
    }

	/**
     * 現在のULTPointの状態を表示に反映させる
     */
	UpdateULTPointVeiw(){
		let nowUltPoint = this.NowULTPoint;
		// いったんすべての表示を解除
		for(let i = 0; i < 5; ++i){
			this.UltPointOffs[i].visible = true;		
		}

		
		for(let i = 0; i < nowUltPoint; ++i){
			this.UltPointOffs[i].visible = false;		
		}
	}

	/**
     * 初期起動時のプレイヤーと敵のインスタンスを生成する
     */
	async CreateEnemyPlayerInstance(){
		const ShootingStartX = this.ShootingBackgroundImage.x;
		const ShootingStartY = this.ShootingBackgroundImage.y;
		const ShootingWidht = this.ShootingBackgroundImage.width;
		const ShootingHeight = this.ShootingBackgroundImage.height;
		this.PlayerInstance =  new PlayerType1(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
		this.PlayerInstance.CharacterContainer._bulletLayer = this.PlayerBulletLayer;
		this.PlayerInstance.CharacterContainer._hitboxLayer = this.HitboxOverlayLayer;
		await this.PlayerInstance.Initialize();
		this.PlayerInstance.updateScale(this.NowScale, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);


		switch(MapIndex){
			case 0:
				this.EnemyInstance = new EnemyType1(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			case 1:
				this.EnemyInstance = new EnemyType2(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			case 2:
				this.EnemyInstance = new EnemyType3(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			case 3:
				this.EnemyInstance = new EnemyType4(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			case 4:
				this.EnemyInstance = new EnemyType5(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			case 5:
				this.EnemyInstance = new EnemyType6(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			case 6:
				this.EnemyInstance = new EnemyType7(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			case 7:
			case 8:
			case 9:
			case 10:
				this.EnemyInstance = new EnemyType1(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;

			default:
				this.EnemyInstance = new EnemyType1(this.EntityLayer, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);
				break;
		}
		
		const themeIndex = (MapIndex >= 0 && MapIndex < BOSS_THEMES.length) ? MapIndex : 0;
		const bossTheme = BOSS_THEMES[themeIndex];
		this.EnemyInstance.EnemyContainer._bulletLayer = this.EnemyBulletLayer;
		this.EnemyInstance.EnemyContainer._warningLayer = this.WarningLayer;
		this.EnemyInstance.EnemyContainer._uiLayer = this.UIOverlayLayer;
		this.EnemyInstance.setBossTheme(bossTheme);
		if (this.BackgroundManager) {
			this.BackgroundManager.setBossTheme(themeIndex);
		}

		await this.EnemyInstance.Initialize();
		this.EnemyInstance.updateScale(this.NowScale, ShootingStartX, ShootingStartY, ShootingWidht, ShootingHeight);

		if (this.EnemyInstance) {
            // ゲージ破壊イベントのリスナー
            this.EnemyInstance.EnemyContainer.on('gaugeBroken', () => {
                if (this.BackgroundManager) {
                    this.BackgroundManager.exitSpellMode();
                    const total = Math.max(1, this.EnemyInstance.MaxEnemyHPGuage);
                    const done = total - Math.max(0, this.EnemyInstance.NowEnemyHPGuage);
                    this.BackgroundManager.setPhaseProgress(done / total);
                }
                if (this.EffectsManager) {
                    this.EffectsManager.spawnShockwave(
                        this.EnemyInstance.x,
                        this.EnemyInstance.y,
                        bossTheme.primaryColor,
                        true
                    );
                }
                this.ShakeTimer = 0.28;
                this.ShakeIntensity = 7 * this.NowScale;
                // 演出ハンドラを呼び出す（弾も消去する）
                this.TriggerEmphasisEffect(true);
            });

            // スキル（スペルカード）発動イベントのリスナー
            this.EnemyInstance.EnemyContainer.on('skillActivated', (ShouldClearBullets = false, FlashInterval = 3, FlashCount = 0.1) => {
                if (this.BackgroundManager) {
                    this.BackgroundManager.enterSpellMode();
                }
                if (this.EffectsManager) {
                    this.EffectsManager.spawnShockwave(
                        this.EnemyInstance.x,
                        this.EnemyInstance.y,
                        bossTheme.secondaryColor,
                        false
                    );
                }
                // 演出ハンドラを呼び出す（弾も消去する）
                this.TriggerEmphasisEffect(ShouldClearBullets, FlashInterval, FlashCount);
            });
        }
	}

	/**
     * プレイヤーの現在HPに応じてHPバーの表示を更新する
     */
	updateHpBarView() {
		if (!this.PlayerInstance || !this.hpBarRect) {
			return; // プレイヤーかHPバーの寸法が未定義なら何もしない
		}

		// HPの割合を計算 (0.0 ～ 1.0)
		const hpRatio = Math.max(0, this.PlayerInstance.NowHP / this.PlayerInstance.MaxHP);
		
		// 割合に応じて中身の幅を計算
		const currentFillWidth = this.hpBarRect.width * hpRatio;

		// HPバーの中身を再描画
		this.hpBarFill.clear();
		if (currentFillWidth > 0) {
			// HP残量に応じた色を選択（例：50%以上で緑、30%以上で黄色、それ未満で赤）
			const fillColor = hpRatio > 0.5 ? 0x00FF00 : hpRatio > 0.3 ? 0xFFFF00 : 0xFF0000;
			this.hpBarFill.beginFill(fillColor);
			this.hpBarFill.drawRoundedRect(this.hpBarRect.x, this.hpBarRect.y - (this.hpBarRect.height * 0.5), currentFillWidth, this.hpBarRect.height, this.hpBarRect.cornerRadius);
			this.hpBarFill.endFill();
		}
	}

	/**
     * 当たり判定を行う
     */
	HitJudgment(){
		if (this.PlayerInstance && this.EnemyBulletInstances) {
			// プレイヤーの中心座標と半径を取得 (プレイヤーは常に円形と仮定)
			const playerCenterX = this.PlayerInstance.x;
			const playerCenterY = this.PlayerInstance.y;
			const playerRadius = this.PlayerInstance.HitPointRadius;

			// 敵の弾の配列を逆順でループ
			for (let i = this.EnemyBulletInstances.length - 1; i >= 0; i--) {
				const enemyBullet = this.EnemyBulletInstances[i];
				if (!enemyBullet || !enemyBullet.BulletImage) continue;

				let isHit = false;

				// 弾の形状に応じて当たり判定を分岐
				switch (enemyBullet.shape) {
					case 'circle': // 円形
						isHit = this.checkCircleCircleCollision(
							playerCenterX, playerCenterY, playerRadius,
							enemyBullet.x, enemyBullet.y, enemyBullet.HitPointRadius || (enemyBullet.BulletImage.width / 2)
						);
						break;
					case 'rectangle': // 矩形
						isHit = this.checkCircleRectCollision(
							playerCenterX, playerCenterY, playerRadius,
							enemyBullet.x, enemyBullet.y, enemyBullet.width, enemyBullet.height, enemyBullet.orientation
						);
						break;
					case 'ellipse': // 楕円 (円形との当たり判定は少し複雑になる)
						isHit = this.checkCircleEllipseCollision(
							playerCenterX, playerCenterY, playerRadius,
							enemyBullet.x, enemyBullet.y, enemyBullet.width / 2, enemyBullet.height / 2, enemyBullet.orientation
						);
						break;
					case 'line': // 棒状 (線分と円の当たり判定)
						// 棒状の始点と終点を計算する必要がある
						// 今回はシンプル化のため、棒状の当たり判定は例示のみで、具体的な実装は要検討
						// 例: this.checkCircleLineCollision(...)
						// 現在は、とりあえず矩形として扱うか、最も近い点との距離で判定することも可能
						isHit = this.checkCircleRectCollision(
							playerCenterX, playerCenterY, playerRadius,
							enemyBullet.x, enemyBullet.y, enemyBullet.width, enemyBullet.height, enemyBullet.orientation
						);
						break;
					default: // 定義されていない形状の場合、デフォルトで矩形として扱うか、エラーを出す
						console.warn(`Unknown bullet shape: ${enemyBullet.shape}. Defaulting to rectangle collision.`);
						isHit = this.checkCircleRectCollision(
							playerCenterX, playerCenterY, playerRadius,
							enemyBullet.x, enemyBullet.y, enemyBullet.width, enemyBullet.height, enemyBullet.orientation
						);
						break;
				}

				if (isHit) {
					// --- ヒットした時の共通処理 ---
					// ULT（無敵）時間中はダメージを受けない
					if (this.PlayerInstance.WakeUpULT) {
						if (this.EffectsManager) {
							this.EffectsManager.spawnBulletCancel(enemyBullet.x, enemyBullet.y, 0xffdd55);
						}
						enemyBullet.destroy();
						this.EnemyBulletInstances.splice(i, 1);
						continue;
					}

					// 被弾直後の無敵時間中はダメージ無効（弾はすり抜け）
					if (this.PlayerInstance.InvincibleTimer > 0) {
						continue;
					}

					let damage = enemyBullet.damage || 10;
					// パッシブダメージ軽減の適用
					if (this.PlayerInstance.PassiveSkillDemageCut > 0) {
						damage *= (1 - this.PlayerInstance.PassiveSkillDemageCut);
					}

					this.PlayerInstance.NowHP -= damage;
					this.PlayerInstance.InvincibleTimer = 0.85;
					this.updateHpBarView();

					if (this.EffectsManager) {
						this.EffectsManager.spawnPlayerHit(playerCenterX, playerCenterY);
					}
					this.ShakeTimer = 0.22;
					this.ShakeIntensity = 6 * this.NowScale;

					// スコア減算
					this.UpdateScores(-100);

					enemyBullet.destroy();
					this.EnemyBulletInstances.splice(i, 1);
					
					if(this.PlayerInstance.NowHP <= 0){
						this.PlayerInstance.NowHP = 0;
						this.updateHpBarView();
						console.log("GAME OVER");
						this.IsGameOver = true;
						this.GameOverText.visible = true;
						if (this.EnemyInstance) this.EnemyInstance.IsDestroyed = true;
						this.EnemyBulletInstances.forEach(b => b.destroy());
						this.EnemyBulletInstances.length = 0;
						break;
					}
				}
			}
		}

		if (!this.IsGameOver && this.EnemyInstance && this.PlayerBulletInstances) {
			// 敵の中心座標と半径を取得 (敵も円形と仮定)
			const enemyRadius = this.EnemyInstance.EnemyHitPointRadius; // 敵インスタンスが持つ当たり判定半径

			// 味方弾の配列を逆順でループ
			for (let i = this.PlayerBulletInstances.length - 1; i >= 0; i--) {
				const playerBullet = this.PlayerBulletInstances[i];
				// 弾が存在し、画像があり、まだヒットしていない弾のみを対象
				if (!playerBullet || !playerBullet.BulletImage || playerBullet.isHit) continue;

				// 弾の中心座標と半径を取得 (弾も円形と仮定)
				const bulletCenterX = playerBullet.x;
				const bulletCenterY = playerBullet.y;
				const bulletRadius = playerBullet.HitPointRadius || (playerBullet.BulletImage.width / 2);

				// 判定対象（本体 ＋ 有効なクローン）のリスト
				const targets = [{ x: this.EnemyInstance.x, y: this.EnemyInstance.y }];
				if (this.EnemyInstance.ActiveClones && this.EnemyInstance.ClonesCollidable) {
					for (const clone of this.EnemyInstance.ActiveClones) {
						targets.push({ x: clone.x, y: clone.y });
					}
				}

				let hit = false;
				for (const target of targets) {
					if (this.checkCircleCircleCollision(
						target.x, target.y, enemyRadius,
						bulletCenterX, bulletCenterY, bulletRadius
					)) {
						hit = true;
						break;
					}
				}

				if (hit) {
					// ヒットした時の処理
					this.EnemyInstance.DamageHit(playerBullet.damage || 10);
					
					if (this.EffectsManager) {
						this.EffectsManager.spawnHitSpark(bulletCenterX, bulletCenterY, 0x66eeff);
					}

					// スコア加算
					this.UpdateScores(10);
					
					playerBullet.destroy();
					this.PlayerBulletInstances.splice(i, 1);
					
					if(this.EnemyInstance.NowEnemyHPGuage <= 0){
						console.log("Enemy Defeated!");
						this.IsGameClear = true;
						this.GameClearText.visible = true;
						this.UpdateScores(1000); // 撃破スコア加算
						if (this.BackgroundManager) {
							this.BackgroundManager.exitSpellMode();
							this.BackgroundManager.triggerFlash(0xffffff, 0.38, 0.35);
						}
						if (this.EffectsManager) {
							this.EffectsManager.spawnBossDefeat(
								this.EnemyInstance.x,
								this.EnemyInstance.y,
								this.EnemyInstance.BossTheme?.primaryColor || 0xffaa44
							);
							const step = Math.max(1, Math.floor(this.EnemyBulletInstances.length / 40));
							this.EnemyBulletInstances.forEach((b, idx) => {
								if (idx % step === 0) {
									this.EffectsManager.spawnBulletCancel(b.x, b.y, b.fxTint || 0xffbb55);
								}
							});
						}
						this.ShakeTimer = 0.35;
						this.ShakeIntensity = 8 * this.NowScale;
						this.EnemyInstance.IsDestroyed = true;
						this.EnemyBulletInstances.forEach(b => b.destroy());
						this.EnemyBulletInstances.length = 0;
						this.PlayerBulletInstances.forEach(b => b.destroy());
						this.PlayerBulletInstances.length = 0;
						break;
					}
				}
			}
		}
	}

    // --- 当たり判定ヘルパー関数 ---

    /**
     * 円と円の当たり判定
     * @returns {boolean} 衝突しているか
     */
    checkCircleCircleCollision(c1x, c1y, r1, c2x, c2y, r2) {
        const dx = c1x - c2x;
        const dy = c1y - c2y;
        const distanceSq = dx * dx + dy * dy;
        const radiiSum = r1 + r2;
        const radiiSumSq = radiiSum * radiiSum;
        return distanceSq <= radiiSumSq;
    }

    /**
     * 円と矩形（回転なし）の当たり判定
     * @param {number} circleX 円の中心X
     * @param {number} circleY 円の中心Y
     * @param {number} circleRadius 円の半径
     * @param {number} rectX 矩形の左上X
     * @param {number} rectY 矩形の左上Y
     * @param {number} rectWidth 矩形の幅
     * @param {number} rectHeight 矩形の高さ
     * @returns {boolean} 衝突しているか
     */
    checkCircleRectCollision(circleX, circleY, circleRadius, rectX, rectY, rectWidth, rectHeight, rectOrientation = 0) {
        // 矩形の中心を基準に、円の中心を矩形のローカル座標系へ逆回転させる
        let localCircleX = circleX - rectX;
        let localCircleY = circleY - rectY;

        if (rectOrientation !== 0) {
            const cos = Math.cos(-rectOrientation);
            const sin = Math.sin(-rectOrientation);
            const rx = localCircleX * cos - localCircleY * sin;
            const ry = localCircleX * sin + localCircleY * cos;
            localCircleX = rx;
            localCircleY = ry;
        }

        const halfW = rectWidth / 2;
        const halfH = rectHeight / 2;

        // ローカル座標系（軸並行矩形）で最も近い点を求める
        const closestX = Math.max(-halfW, Math.min(localCircleX, halfW));
        const closestY = Math.max(-halfH, Math.min(localCircleY, halfH));

        const dx = localCircleX - closestX;
        const dy = localCircleY - closestY;
        const distanceSq = (dx * dx) + (dy * dy);

        return distanceSq < (circleRadius * circleRadius);
    }

    /**
     * 円と楕円の当たり判定 (概略)
     * 楕円を円で近似するか、より複雑な数学が必要になります。
     * ここでは、最も近い点を見つける方法を適用します。
     * 楕円が回転している場合はさらに複雑になります。
     * @param {number} circleX 円の中心X
     * @param {number} circleY 円の中心Y
     * @param {number} circleRadius 円の半径
     * @param {number} ellipseX 楕円の中心X
     * @param {number} ellipseY 楕円の中心Y
     * @param {number} ellipseRadiusX 楕円の横半径
     * @param {number} ellipseRadiusY 楕円の縦半径
     * @param {number} ellipseOrientation 楕円の回転 (ラジアン)
     * @returns {boolean} 衝突しているか
     */
    checkCircleEllipseCollision(circleX, circleY, circleRadius, ellipseX, ellipseY, ellipseRadiusX, ellipseRadiusY, ellipseOrientation = 0) {
        // 楕円を回転させている場合、円の中心点を逆回転させて、回転していない楕円との衝突判定に持ち込む
        // 簡易的な実装のため、回転を考慮しない場合は orientation = 0 として扱う
        let testX = circleX;
        let testY = circleY;

        // 楕円の中心を原点(0,0)に移動
        testX -= ellipseX;
        testY -= ellipseY;

        // 楕円の回転を逆回転させて、円の相対座標を回転後の楕円座標系に変換
        if (ellipseOrientation !== 0) {
            const cos = Math.cos(-ellipseOrientation);
            const sin = Math.sin(-ellipseOrientation);
            const rotatedX = testX * cos - testY * sin;
            const rotatedY = testX * sin + testY * cos;
            testX = rotatedX;
            testY = rotatedY;
        }

        // 楕円の正規化された座標に変換
        const normalizedX = testX / ellipseRadiusX;
        const normalizedY = testY / ellipseRadiusY;

        // 正規化された円の中心が、半径1の円（楕円を正規化したもの）の内部にあるかチェック
        // これは「最も近い点」を探すアルゴリズムよりも簡易的です
        const distanceToNormalizedEllipseCenterSq = (normalizedX * normalizedX) + (normalizedY * normalizedY);
        // 一旦、ここでは楕円の形状を考慮せず、円の中心が楕円の領域に近づいたらヒットとみなす簡易的なロジックとします。
        // 円の半径を考慮して楕円を「拡大」したような形での判定
        const scaledEllipseRadiusX = ellipseRadiusX + circleRadius;
        const scaledEllipseRadiusY = ellipseRadiusY + circleRadius;
        
        // 拡大された楕円との当たり判定
        return (testX * testX) / (scaledEllipseRadiusX * scaledEllipseRadiusX) +
               (testY * testY) / (scaledEllipseRadiusY * scaledEllipseRadiusY) <= 1;
    }

    /**
     * 円と線分の当たり判定 (今回は実装しませんが、概念として記載)
     * @param {number} circleX 円の中心X
     * @param {number} circleY 円の中心Y
     * @param {number} circleRadius 円の半径
     * @param {number} p1x 線分始点X
     * @param {number} p1y 線分始点Y
     * @param {number} p2x 線分終点X
     * @param {number} p2y 線分終点Y
     * @returns {boolean} 衝突しているか
     */
    // checkCircleLineCollision(circleX, circleY, circleRadius, p1x, p1y, p2x, p2y) {
    //     // 線分に最も近い円の中心の点を求める
    //     // その点と円の中心の距離が半径以下であれば衝突
    //     // 詳細は幾何学的な計算が必要
    //     return false;
    // }

	/**
     * スコアの加算・減算処理
     */
	UpdateScores(amount){
		if (this.NowScore === undefined) {
			this.NowScore = 0;
		}
		this.NowScore += amount;
		if (this.NowScore < 0) {
			this.NowScore = 0;
		}
		this.ScoreText.text = `Score: ${this.NowScore}`;
	}

	/**
	 * 敵の強調演出を制御するハンドラ
	 * @param {boolean} ShouldClearBullets - 演出後に弾を消去するかどうか
	 * @param {number} FlashCount - フラッシュ間隔
	 * @param {number} FlashInterval - フラッシュを行う長さ
	 */
    async TriggerEmphasisEffect(ShouldClearBullets = false, FlashCount = 3,  FlashInterval = 0.1) {
        if (!this.EnemyInstance) return;

        // 1. ゲームを一時停止
        this.IsEffectPaused = true;

        // 2. 敵のフラッシュ演出を呼び出し、完了を待つ
        await this.EnemyInstance.PlayEmphasisEffect(FlashCount, FlashInterval);

        // 3. 必要であれば、弾を全消去（弾消しリング演出を間引き発生）
        if (ShouldClearBullets) {
            const step = Math.max(1, Math.floor(this.EnemyBulletInstances.length / 40));
            this.EnemyBulletInstances.forEach((bullet, idx) => {
                if (this.EffectsManager && idx % step === 0) {
                    this.EffectsManager.spawnBulletCancel(bullet.x, bullet.y, bullet.fxTint || 0xff6688);
                }
                bullet.destroy();
            });
            this.EnemyBulletInstances.length = 0;

            this.PlayerBulletInstances.forEach(bullet => bullet.destroy());
            this.PlayerBulletInstances.length = 0;
        }

        // 4. 少しだけ待機（演出の余韻）
        await new Promise(resolve => setTimeout(resolve, 200)); // 0.2秒待機

        // 5. ゲームの停止を解除
        this.IsEffectPaused = false;
    }


}