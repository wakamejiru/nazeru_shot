// MapScreen.js
// ドンキーコング式ジグザグ昇塔ステージ選択画面（SVG背景・鉄骨・ハシゴ・上下選択・詳細HUD）

import { ImageAssetPaths, MusicOrVoicePaths } from '../game_status.js';
import { BaseScreen, SCREEN_STATE, ChangeMapIndex, DifficultyLevel, ClearedStages, MapIndex } from './BaseScreen.js';
import { BOSS_THEMES, ADD_BLEND, getVisualTexture } from '../VisualAssets.js';
import { STAGE_METADATA, getPhaseCountForStage, preloadMapVisualAssets, getMapVisualTexture } from '../MapVisualAssets.js';

export const ScreenImages = [];

const BASE_W = 1920;
const BASE_H = 1080;

const VIEWPORT_X = 36;
const VIEWPORT_Y = 114;
const VIEWPORT_W = 1200;
const VIEWPORT_H = 888;

const MAP_W = 1200;
const MAP_H = 1620;

const HUD_X = 1262;
const HUD_Y = 114;
const HUD_W = 622;
const HUD_H = 888;

const DIFFICULTY_LABELS = Object.freeze([
    { text: 'EASY', color: 0x3399ff },
    { text: 'NORMAL', color: 0x22cc77 },
    { text: 'HARD', color: 0xff4455 },
    { text: 'LUNATIC', color: 0xaa55ff },
]);

function isPixiV8() {
    return typeof PIXI !== 'undefined' && PIXI.VERSION && parseInt(PIXI.VERSION, 10) >= 8;
}

function createTilingSprite(texture, width, height) {
    if (isPixiV8()) {
        return new PIXI.TilingSprite({ texture, width, height });
    }
    return new PIXI.TilingSprite(texture, width, height);
}

function makeStrokeOpt(color, width) {
    return isPixiV8()
        ? { stroke: { color, width } }
        : { stroke: color, strokeThickness: width };
}

function fillRect(g, x, y, w, h, color, alpha = 1) {
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.rect(x, y, w, h).fill({ color, alpha });
    } else {
        g.beginFill(color, alpha);
        g.drawRect(x, y, w, h);
        g.endFill();
    }
}

function drawRoundedPanel(g, x, y, w, h, radius, fillColor, fillAlpha, borderWidth, borderColor, borderAlpha) {
    g.clear();
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.roundRect(x, y, w, h, radius)
            .fill({ color: fillColor, alpha: fillAlpha });
        if (borderWidth > 0) {
            g.roundRect(x, y, w, h, radius)
                .stroke({ width: borderWidth, color: borderColor, alpha: borderAlpha });
        }
    } else {
        if (borderWidth > 0) {
            g.lineStyle(borderWidth, borderColor, borderAlpha);
        }
        g.beginFill(fillColor, fillAlpha);
        g.drawRoundedRect(x, y, w, h, radius);
        g.endFill();
    }
}

function strokeLine(g, x1, y1, x2, y2, width, color, alpha = 1) {
    if (typeof g.stroke === 'function' && isPixiV8()) {
        g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width, color, alpha });
    } else {
        g.lineStyle(width, color, alpha);
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
    }
}

function makeInteractive(displayObj) {
    if ('eventMode' in displayObj) {
        displayObj.eventMode = 'static';
    }
    displayObj.interactive = true;
    displayObj.cursor = 'pointer';
}

/**
 * ドンキーコング式ジグザグ昇塔レイアウトの純粋座標計算
 * @returns {{ floors: Array, ladders: Array }}
 */
export function computeTowerLayout() {
    const FLOOR_COUNT = STAGE_METADATA.length; // 7
    const FLOOR_SPACING = 195;
    const BASE_Y_BOTTOM = 1440;
    const TILT_HALF = 24;
    const GIRDER_LEFT_X = 160;
    const GIRDER_RIGHT_X = 1040;
    const NODE_OFFSET_Y = 46;

    const floors = [];
    for (let i = 0; i < FLOOR_COUNT; i++) {
        const baseY = BASE_Y_BOTTOM - i * FLOOR_SPACING;
        let x1, y1, x2, y2, nodeX;

        if (i === FLOOR_COUNT - 1) {
            // 最終ボス最上段：左のハシゴ接続位置から中央頂上玉座まで伸びる水平鉄骨
            x1 = 180;
            y1 = baseY;
            x2 = 680;
            y2 = baseY;
            nodeX = 600;
        } else if (i % 2 === 0) {
            // 偶数段：左端がステージ、右端に向かって上り傾斜
            x1 = GIRDER_LEFT_X;
            y1 = baseY + TILT_HALF;
            x2 = GIRDER_RIGHT_X;
            y2 = baseY - TILT_HALF;
            nodeX = 240;
        } else {
            // 奇数段：右端がステージ、左端に向かって上り傾斜
            x1 = GIRDER_RIGHT_X;
            y1 = baseY + TILT_HALF;
            x2 = GIRDER_LEFT_X;
            y2 = baseY - TILT_HALF;
            nodeX = 960;
        }

        const girderYAt = (x) => {
            const t = (x - x1) / ((x2 - x1) || 1);
            return y1 + (y2 - y1) * t;
        };

        const length = Math.hypot(x2 - x1, y2 - y1);
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const nodeY = girderYAt(nodeX) - NODE_OFFSET_Y - (i === FLOOR_COUNT - 1 ? 10 : 0);

        floors.push({
            index: i,
            x1,
            y1,
            x2,
            y2,
            centerX: (x1 + x2) / 2,
            centerY: (y1 + y2) / 2,
            length,
            angle,
            nodeX,
            nodeY,
            girderYAt,
            altX: (i === FLOOR_COUNT - 1) ? 132 : (i % 2 === 0 ? 115 : 1085),
            altY: (i === FLOOR_COUNT - 1) ? baseY : y1,
        });
    }

    const ladders = [];
    for (let i = 0; i < FLOOR_COUNT - 1; i++) {
        const lower = floors[i];
        const upper = floors[i + 1];
        const ladderX = (i % 2 === 0) ? 935 : 265;
        const bottomY = lower.girderYAt(ladderX) - 6;
        const topY = upper.girderYAt(ladderX) - 6;
        ladders.push({
            fromIndex: i,
            toIndex: i + 1,
            x: ladderX,
            topY,
            bottomY,
            height: bottomY - topY,
        });
    }

    return { floors, ladders };
}

export class MapScreen extends BaseScreen {
    constructor(App, ScreenState) {
        super(App, ScreenState);
        this.buttons = []; // BaseScreen互換維持
        this.selectedButtonIndex = 0;
        this.InputCooldown = 0;
        this.COOLDOWN_TIME = 0.18;

        this.layoutData = computeTowerLayout();
        this.floorVisuals = [];
        this.ladderVisuals = [];
        this.nodeVisuals = [];
        this.ambientParticles = [];

        this.elapsed = 0;
        this._mouseConfirmed = false;
        this._navSound = null;
        this._confirmSound = null;
        this._currentScrollY = 0;
        this._minScrollY = VIEWPORT_H - MAP_H;
    }

    async InitializeScreen(InitialScale) {
        await preloadMapVisualAssets();

        // SEロード（失敗してもゲーム進行を止めない）
        try {
            if (PIXI.sound?.Sound && MusicOrVoicePaths.system45) {
                this._confirmSound = PIXI.sound.Sound.from(MusicOrVoicePaths.system45);
            }
        } catch (e) {
            this._confirmSound = null;
        }

        this.ScreenContainer = new PIXI.Container();
        this.App.stage.addChild(this.ScreenContainer);

        // ウィンドウ全体の暗いベース背景
        this.WindowBg = new PIXI.Graphics();
        this.ScreenContainer.addChild(this.WindowBg);

        // 1920x1080 基準のルートコンテナ
        this.RootContainer = new PIXI.Container();
        this.ScreenContainer.addChild(this.RootContainer);

        // 論理画面背景
        const rootBg = new PIXI.Graphics();
        fillRect(rootBg, 0, 0, BASE_W, BASE_H, 0x060916, 1);
        this.RootContainer.addChild(rootBg);

        // --- 上部ヘッダーバー ---
        this._buildHeaderBar();

        // --- 左：ジグザグ昇塔マップビューポート ---
        this._buildMapViewport();

        // --- 右：ステージ詳細 HUD パネル ---
        this._buildHudPanel();

        // --- 下部フッター操作ガイド ---
        this._buildFooterBar();

        this._refreshDifficultyAndCleared();
        this.updateSelectionVisuals(true);
        this.ResizeScreen(this.App, InitialScale);
        super.SetScreenVisible(false);
    }

    _buildHeaderBar() {
        const header = new PIXI.Container();
        this.RootContainer.addChild(header);

        const bg = new PIXI.Graphics();
        drawRoundedPanel(bg, 36, 20, BASE_W - 72, 76, 12, 0x100b1e, 0.92, 2, 0x993355, 0.75);
        header.addChild(bg);

        const titleText = new PIXI.Text('STAGE SELECT  //  幻想昇階', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 34,
            fill: '#ffffff',
            ...makeStrokeOpt('#000000', 4),
        }));
        titleText.anchor.set(0, 0.5);
        titleText.x = 64;
        titleText.y = 58;
        header.addChild(titleText);

        this.HeaderAltitudeText = new PIXI.Text('壱ノ段 — 紅霧の麓', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 28,
            fill: '#ffdd88',
            ...makeStrokeOpt('#000000', 3),
        }));
        this.HeaderAltitudeText.anchor.set(0, 0.5);
        this.HeaderAltitudeText.x = 740;
        this.HeaderAltitudeText.y = 58;
        header.addChild(this.HeaderAltitudeText);

        this.HeaderDiffBg = new PIXI.Graphics();
        header.addChild(this.HeaderDiffBg);

        this.HeaderDiffText = new PIXI.Text('NORMAL', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 24,
            fill: '#ffffff',
            ...makeStrokeOpt('#000000', 3),
        }));
        this.HeaderDiffText.anchor.set(0.5);
        this.HeaderDiffText.x = 1345;
        this.HeaderDiffText.y = 58;
        header.addChild(this.HeaderDiffText);

        this.HeaderClearedText = new PIXI.Text('撃破  0 / 7', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 28,
            fill: '#ffdd66',
            ...makeStrokeOpt('#000000', 3),
        }));
        this.HeaderClearedText.anchor.set(1, 0.5);
        this.HeaderClearedText.x = BASE_W - 64;
        this.HeaderClearedText.y = 58;
        header.addChild(this.HeaderClearedText);
    }

    _buildMapViewport() {
        this.MapViewportContainer = new PIXI.Container();
        this.MapViewportContainer.x = VIEWPORT_X;
        this.MapViewportContainer.y = VIEWPORT_Y;
        this.RootContainer.addChild(this.MapViewportContainer);

        this.ClippingMask = new PIXI.Graphics();
        fillRect(this.ClippingMask, VIEWPORT_X, VIEWPORT_Y, VIEWPORT_W, VIEWPORT_H, 0xffffff, 1);
        this.RootContainer.addChild(this.ClippingMask);
        this.MapViewportContainer.mask = this.ClippingMask;

        // 1. パララックス天空背景 (SVG)
        const skyTex = getMapVisualTexture('map_sky_bg') || PIXI.Texture.WHITE;
        this.SkyBgSprite = new PIXI.Sprite(skyTex);
        this.SkyBgSprite.width = VIEWPORT_W;
        this.SkyBgSprite.height = 1480;
        this.SkyBgSprite.x = 0;
        this.SkyBgSprite.y = -(this.SkyBgSprite.height - VIEWPORT_H);
        this.MapViewportContainer.addChild(this.SkyBgSprite);

        // 2. パララックス雲海レイヤー (SVG)
        const cloudFarTex = getMapVisualTexture('map_cloud_far') || PIXI.Texture.EMPTY;
        this.CloudFarSprite = createTilingSprite(cloudFarTex, VIEWPORT_W, VIEWPORT_H * 1.35);
        this.CloudFarSprite.y = -120;
        this.MapViewportContainer.addChild(this.CloudFarSprite);

        const cloudNearTex = getMapVisualTexture('map_cloud_near') || PIXI.Texture.EMPTY;
        this.CloudNearSprite = createTilingSprite(cloudNearTex, VIEWPORT_W, VIEWPORT_H * 1.35);
        this.CloudNearSprite.y = -80;
        this.MapViewportContainer.addChild(this.CloudNearSprite);

        // 3. 舞い上がる霊光・桜色パーティクル
        const starTex = getVisualTexture('bg_star') || PIXI.Texture.WHITE;
        const pColors = [0xffbbdd, 0xffe699, 0x99ddff];
        for (let i = 0; i < 24; i++) {
            const sp = new PIXI.Sprite(starTex);
            sp.anchor.set(0.5);
            sp.blendMode = ADD_BLEND;
            const size = (i % 3 === 0) ? 14 : 8;
            sp.width = size;
            sp.height = size;
            sp.alpha = 0.25 + (i % 4) * 0.08;
            sp.tint = pColors[i % pColors.length];
            this.MapViewportContainer.addChild(sp);
            this.ambientParticles.push({
                sprite: sp,
                x: (i * 197 + 40) % VIEWPORT_W,
                y: (i * 131 + 20) % VIEWPORT_H,
                speedY: 20 + (i % 5) * 9,
                driftX: ((i % 2 === 0) ? 1 : -1) * (6 + (i % 3) * 4),
                baseAlpha: sp.alpha,
            });
        }

        // 4. 昇塔タワー本体（縦スクロールコンテナ）
        this.TowerWorldContainer = new PIXI.Container();
        this.MapViewportContainer.addChild(this.TowerWorldContainer);

        // 社殿の朱漆柱シルエット＆金縁ライン
        const pillars = new PIXI.Graphics();
        fillRect(pillars, 134, 210, 14, MAP_H - 240, 0x3b0d19, 0.78);
        fillRect(pillars, 1052, 410, 14, MAP_H - 440, 0x3b0d19, 0.78);
        strokeLine(pillars, 148, 210, 148, MAP_H - 30, 1.8, 0xffcc66, 0.32);
        strokeLine(pillars, 1052, 410, 1052, MAP_H - 30, 1.8, 0xffcc66, 0.32);
        this.TowerWorldContainer.addChild(pillars);

        // 頂上ボスの背後に回る大型SVG魔法陣
        const bossSpellTex = getVisualTexture('magic_circle_spell');
        if (bossSpellTex) {
            const topFloor = this.layoutData.floors[this.layoutData.floors.length - 1];
            this.BossBgCircle = new PIXI.Sprite(bossSpellTex);
            this.BossBgCircle.anchor.set(0.5);
            this.BossBgCircle.x = topFloor.nodeX;
            this.BossBgCircle.y = topFloor.nodeY - 12;
            this.BossBgCircle.width = 360;
            this.BossBgCircle.height = 360;
            this.BossBgCircle.alpha = 0.24;
            this.BossBgCircle.tint = BOSS_THEMES[6].primaryColor;
            this.BossBgCircle.blendMode = ADD_BLEND;
            this.TowerWorldContainer.addChild(this.BossBgCircle);
        }

        // 4a. 昇天石階（廻廊の背面に接続）
        const ladderTex = getMapVisualTexture('map_ladder_tile') || PIXI.Texture.WHITE;
        for (const lad of this.layoutData.ladders) {
            const container = new PIXI.Container();
            container.x = lad.x;
            container.y = lad.topY;

            const ladderSprite = createTilingSprite(ladderTex, 56, lad.height);
            ladderSprite.anchor.set(0.5, 0);
            container.addChild(ladderSprite);

            // 上端の小さな朱塗り鳥居笠木アクセント
            const toriiCap = new PIXI.Graphics();
            fillRect(toriiCap, -36, -6, 72, 7, 0xb81d33, 0.95);
            fillRect(toriiCap, -32, 1, 64, 3, 0xffcc66, 0.85);
            container.addChild(toriiCap);

            // クリア済みルート用オーバーレイ発光線（金桜色）
            const glowLine = new PIXI.Graphics();
            strokeLine(glowLine, 0, 0, 0, lad.height, 4, 0xffdd77, 0.78);
            glowLine.blendMode = ADD_BLEND;
            glowLine.visible = false;
            container.addChild(glowLine);

            this.TowerWorldContainer.addChild(container);
            this.ladderVisuals.push({ ...lad, container, ladderSprite, glowLine });
        }

        // 4b. 朱塗りの天空廻廊生成
        const girderTex = getMapVisualTexture('map_girder_tile') || PIXI.Texture.WHITE;
        const bossGirderTex = getMapVisualTexture('map_girder_boss') || girderTex;
        for (const fl of this.layoutData.floors) {
            const isBossFloor = fl.index === this.layoutData.floors.length - 1;
            const container = new PIXI.Container();
            container.x = fl.centerX;
            container.y = fl.centerY;
            container.rotation = fl.angle;

            const girderH = isBossFloor ? 56 : 48;
            const girderSprite = createTilingSprite(isBossFloor ? bossGirderTex : girderTex, fl.length, girderH);
            girderSprite.anchor.set(0.5, 0.5);
            container.addChild(girderSprite);

            // 廻廊両端の朱塗り＆金箔柱頭キャップ（擬宝珠風）
            const caps = new PIXI.Graphics();
            const capMain = isBossFloor ? 0xb81d44 : 0x991928;
            const capGold = 0xffd266;
            fillRect(caps, -fl.length / 2 - 5, -girderH / 2 - 4, 13, girderH + 8, capMain, 1);
            fillRect(caps, -fl.length / 2 - 5, -girderH / 2 - 7, 13, 4, capGold, 1);
            fillRect(caps, fl.length / 2 - 8, -girderH / 2 - 4, 13, girderH + 8, capMain, 1);
            fillRect(caps, fl.length / 2 - 8, -girderH / 2 - 7, 13, 4, capGold, 1);
            container.addChild(caps);

            // クリア済み発光ルートライン
            const clearedRail = new PIXI.Graphics();
            strokeLine(clearedRail, -fl.length / 2, -girderH / 2 + 2, fl.length / 2, -girderH / 2 + 2, 4, 0xffdd77, 0.92);
            clearedRail.blendMode = ADD_BLEND;
            clearedRail.visible = false;
            container.addChild(clearedRail);

            this.TowerWorldContainer.addChild(container);

            // 階層プレート (壱ノ段, 弐ノ段, ...)
            const meta = STAGE_METADATA[fl.index];
            const altText = new PIXI.Text(meta.alt, new PIXI.TextStyle({
                fontFamily: 'DotGothic16',
                fontSize: 21,
                fill: isBossFloor ? '#ffdd66' : '#f2d8aa',
                ...makeStrokeOpt('#000000', 4),
            }));
            altText.anchor.set(0.5);
            altText.x = fl.altX;
            altText.y = fl.altY;
            this.TowerWorldContainer.addChild(altText);

            this.floorVisuals.push({ ...fl, container, girderSprite, clearedRail });
        }

        // 4c. ステージノード生成（各鉄骨の端に設置）
        const texNormal = getMapVisualTexture('map_node_normal') || PIXI.Texture.WHITE;
        const texSelected = getMapVisualTexture('map_node_selected') || PIXI.Texture.EMPTY;
        const texCleared = getMapVisualTexture('map_node_cleared') || texNormal;
        const texBoss = getMapVisualTexture('map_node_boss') || texNormal;

        for (const fl of this.layoutData.floors) {
            const meta = STAGE_METADATA[fl.index];
            const theme = BOSS_THEMES[fl.index] || BOSS_THEMES[0];
            const nodeContainer = new PIXI.Container();
            nodeContainer.x = fl.nodeX;
            nodeContainer.y = fl.nodeY;
            makeInteractive(nodeContainer);

            // 選択中リング
            const selectedRing = new PIXI.Sprite(texSelected);
            selectedRing.anchor.set(0.5);
            const selSize = meta.isFinal ? 196 : 150;
            selectedRing.width = selSize;
            selectedRing.height = selSize;
            selectedRing.tint = theme.primaryColor;
            selectedRing.blendMode = ADD_BLEND;
            selectedRing.visible = false;
            nodeContainer.addChild(selectedRing);

            // 台座メダル
            const baseSprite = new PIXI.Sprite(meta.isFinal ? texBoss : texNormal);
            baseSprite.anchor.set(0.5);
            const baseSize = meta.isFinal ? 164 : 114;
            baseSprite.width = baseSize;
            baseSprite.height = baseSize;
            nodeContainer.addChild(baseSprite);

            // ラベル
            const labelText = new PIXI.Text(meta.shortLabel, new PIXI.TextStyle({
                fontFamily: 'DotGothic16',
                fontSize: meta.isFinal ? 30 : (meta.shortLabel.length > 2 ? 26 : 36),
                fill: meta.isFinal ? '#ffdd55' : '#ffffff',
                ...makeStrokeOpt('#000000', 4),
            }));
            labelText.anchor.set(0.5);
            labelText.y = meta.isFinal ? 4 : 0;
            nodeContainer.addChild(labelText);

            // ノード下の小さなステージ名タグ
            const subTag = new PIXI.Text(meta.bossName, new PIXI.TextStyle({
                fontFamily: 'DotGothic16',
                fontSize: 18,
                fill: '#d8e6ff',
                ...makeStrokeOpt('#000000', 4),
            }));
            subTag.anchor.set(0.5, 0);
            subTag.y = baseSize * 0.48;
            nodeContainer.addChild(subTag);

            nodeContainer.on('pointerover', () => {
                if (this.selectedButtonIndex !== fl.index) {
                    this._selectIndex(fl.index, false);
                }
            });
            nodeContainer.on('pointertap', () => {
                if (this.selectedButtonIndex !== fl.index) {
                    this._selectIndex(fl.index, false);
                }
                this._mouseConfirmed = true;
            });

            this.TowerWorldContainer.addChild(nodeContainer);
            this.nodeVisuals.push({
                index: fl.index,
                container: nodeContainer,
                selectedRing,
                baseSprite,
                labelText,
                subTag,
                texNormal,
                texCleared,
                texBoss,
                baseSize,
                selSize,
            });
        }

        // 4d. 自機カーソル（SVG）
        const cursorTex = getMapVisualTexture('map_player_cursor') || PIXI.Texture.WHITE;
        this.PlayerCursor = new PIXI.Sprite(cursorTex);
        this.PlayerCursor.anchor.set(0.5);
        this.PlayerCursor.width = 76;
        this.PlayerCursor.height = 76;
        const firstFloor = this.layoutData.floors[0];
        this.PlayerCursor.x = firstFloor.nodeX;
        this.PlayerCursor.y = firstFloor.nodeY - 58;
        this.TowerWorldContainer.addChild(this.PlayerCursor);

        // ビューポート枠フレーム（和風金朱縁）
        const frame = new PIXI.Graphics();
        drawRoundedPanel(frame, VIEWPORT_X, VIEWPORT_Y, VIEWPORT_W, VIEWPORT_H, 4, 0x000000, 0, 2.5, 0xaa3855, 0.85);
        this.RootContainer.addChild(frame);
    }

    _buildHudPanel() {
        const hud = new PIXI.Container();
        hud.x = HUD_X;
        hud.y = HUD_Y;
        this.RootContainer.addChild(hud);

        this.HudPanelBg = new PIXI.Graphics();
        hud.addChild(this.HudPanelBg);

        // 内側の極細二重枠線＆四隅和風コーナー飾り
        this.HudPanelInnerDecor = new PIXI.Graphics();
        drawRoundedPanel(this.HudPanelInnerDecor, 10, 10, HUD_W - 20, HUD_H - 20, 8, 0x000000, 0, 1, 0xffdd88, 0.25);
        const cLen = 22;
        strokeLine(this.HudPanelInnerDecor, 14, 14, 14 + cLen, 14, 2.5, 0xffdd88, 0.75);
        strokeLine(this.HudPanelInnerDecor, 14, 14, 14, 14 + cLen, 2.5, 0xffdd88, 0.75);
        strokeLine(this.HudPanelInnerDecor, HUD_W - 14 - cLen, 14, HUD_W - 14, 14, 2.5, 0xffdd88, 0.75);
        strokeLine(this.HudPanelInnerDecor, HUD_W - 14, 14, HUD_W - 14, 14 + cLen, 2.5, 0xffdd88, 0.75);
        strokeLine(this.HudPanelInnerDecor, 14, HUD_H - 14, 14 + cLen, HUD_H - 14, 2.5, 0xffdd88, 0.75);
        strokeLine(this.HudPanelInnerDecor, 14, HUD_H - 14 - cLen, 14, HUD_H - 14, 2.5, 0xffdd88, 0.75);
        strokeLine(this.HudPanelInnerDecor, HUD_W - 14 - cLen, HUD_H - 14, HUD_W - 14, HUD_H - 14, 2.5, 0xffdd88, 0.75);
        strokeLine(this.HudPanelInnerDecor, HUD_W - 14, HUD_H - 14 - cLen, HUD_W - 14, HUD_H - 14, 2.5, 0xffdd88, 0.75);
        hud.addChild(this.HudPanelInnerDecor);

        // ステージコード & 階層
        this.HudStageCode = new PIXI.Text('STAGE 01  //  壱ノ段', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 28,
            fill: '#77eeff',
            ...makeStrokeOpt('#000000', 3),
        }));
        this.HudStageCode.x = 34;
        this.HudStageCode.y = 32;
        hud.addChild(this.HudStageCode);

        // クリアステータスバッジ
        this.HudStatusBg = new PIXI.Graphics();
        hud.addChild(this.HudStatusBg);
        this.HudStatusText = new PIXI.Text('CHALLENGE', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 20,
            fill: '#ffffff',
            ...makeStrokeOpt('#000000', 2),
        }));
        this.HudStatusText.anchor.set(0.5);
        this.HudStatusText.x = HUD_W - 104;
        this.HudStatusText.y = 48;
        hud.addChild(this.HudStatusText);

        // 中央ボスエンブレム＋魔法陣
        const emblemBgCircleTex = getVisualTexture('magic_circle_boss') || PIXI.Texture.EMPTY;
        this.HudEmblemCircle = new PIXI.Sprite(emblemBgCircleTex);
        this.HudEmblemCircle.anchor.set(0.5);
        this.HudEmblemCircle.x = HUD_W / 2;
        this.HudEmblemCircle.y = 228;
        this.HudEmblemCircle.width = 250;
        this.HudEmblemCircle.height = 250;
        this.HudEmblemCircle.alpha = 0.35;
        this.HudEmblemCircle.blendMode = ADD_BLEND;
        hud.addChild(this.HudEmblemCircle);

        const defaultEmbTex = getMapVisualTexture('map_boss_emblem_0') || PIXI.Texture.EMPTY;
        this.HudBossEmblem = new PIXI.Sprite(defaultEmbTex);
        this.HudBossEmblem.anchor.set(0.5);
        this.HudBossEmblem.x = HUD_W / 2;
        this.HudBossEmblem.y = 228;
        this.HudBossEmblem.width = 186;
        this.HudBossEmblem.height = 186;
        hud.addChild(this.HudBossEmblem);

        // ボス名・サブタイトル・説明文
        this.HudBossName = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 44,
            fill: '#ffffff',
            align: 'center',
            ...makeStrokeOpt('#000000', 4),
        }));
        this.HudBossName.anchor.set(0.5, 0);
        this.HudBossName.x = HUD_W / 2;
        this.HudBossName.y = 376;
        hud.addChild(this.HudBossName);

        this.HudBossSub = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 20,
            fill: '#99bbff',
            align: 'center',
        }));
        this.HudBossSub.anchor.set(0.5, 0);
        this.HudBossSub.x = HUD_W / 2;
        this.HudBossSub.y = 434;
        hud.addChild(this.HudBossSub);

        this.HudDescText = new PIXI.Text('', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 22,
            fill: '#dde6f5',
            wordWrap: true,
            wordWrapWidth: HUD_W - 76,
            lineHeight: 34,
        }));
        this.HudDescText.x = 38;
        this.HudDescText.y = 486;
        hud.addChild(this.HudDescText);

        // ステータスボックス（脅威度＆フェーズ数）
        const statBox = new PIXI.Graphics();
        drawRoundedPanel(statBox, 32, 600, HUD_W - 64, 146, 10, 0x070b1a, 0.85, 1.5, 0x334d7a, 0.75);
        hud.addChild(statBox);

        const threatLabel = new PIXI.Text('危険度  THREAT', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 22,
            fill: '#e6d2aa',
        }));
        threatLabel.x = 54;
        threatLabel.y = 626;
        hud.addChild(threatLabel);

        this.HudThreatBars = new PIXI.Graphics();
        hud.addChild(this.HudThreatBars);

        const phaseLabel = new PIXI.Text('スペル段階  PHASES', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 22,
            fill: '#e6d2aa',
        }));
        phaseLabel.x = 54;
        phaseLabel.y = 688;
        hud.addChild(phaseLabel);

        this.HudPhaseValue = new PIXI.Text('3 GAUGES', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 26,
            fill: '#ffdd66',
        }));
        this.HudPhaseValue.anchor.set(1, 0);
        this.HudPhaseValue.x = HUD_W - 54;
        this.HudPhaseValue.y = 685;
        hud.addChild(this.HudPhaseValue);

        // 出撃CTAボタン
        this.HudLaunchBtn = new PIXI.Container();
        this.HudLaunchBtn.x = 32;
        this.HudLaunchBtn.y = 774;
        makeInteractive(this.HudLaunchBtn);
        this.HudLaunchBtn.on('pointertap', () => {
            this._mouseConfirmed = true;
        });
        hud.addChild(this.HudLaunchBtn);

        this.HudLaunchBg = new PIXI.Graphics();
        this.HudLaunchBtn.addChild(this.HudLaunchBg);

        this.HudLaunchText = new PIXI.Text('[ ENTER ]  出撃する', new PIXI.TextStyle({
            fontFamily: 'DotGothic16',
            fontSize: 30,
            fill: '#ffffff',
            ...makeStrokeOpt('#000000', 4),
        }));
        this.HudLaunchText.anchor.set(0.5);
        this.HudLaunchText.x = (HUD_W - 64) / 2;
        this.HudLaunchText.y = 42;
        this.HudLaunchBtn.addChild(this.HudLaunchText);
    }

    _buildFooterBar() {
        const footer = new PIXI.Graphics();
        drawRoundedPanel(footer, 36, 1014, BASE_W - 72, 46, 8, 0x0b1126, 0.9, 1.5, 0x2c4673, 0.7);
        this.RootContainer.addChild(footer);

        const guideText = new PIXI.Text(
            '[ ↑ / ↓ ] ステージ移動     [ ENTER / Z ] 出撃キャラ選択へ     [ ESC ] 難易度選択へ戻る     (クリック操作対応)',
            new PIXI.TextStyle({
                fontFamily: 'DotGothic16',
                fontSize: 22,
                fill: '#b8cce8',
            })
        );
        guideText.anchor.set(0.5);
        guideText.x = BASE_W / 2;
        guideText.y = 1037;
        this.RootContainer.addChild(guideText);
    }

    ResizeScreen(App, CurrentOverallScale) {
        if (!this.ScreenContainer) return;

        const W = App.screen.width;
        const H = App.screen.height;

        this.WindowBg.clear();
        fillRect(this.WindowBg, 0, 0, W, H, 0x050711, 1);

        const fitted = this.CalculateAspectRatioFit(BASE_W, BASE_H, W, H);
        const scale = fitted.width / BASE_W;

        this.RootContainer.x = (W - fitted.width) / 2;
        this.RootContainer.y = (H - fitted.height) / 2;
        this.RootContainer.scale.set(scale);

        this.updateSelectionVisuals(true);
    }

    StartScreen() {
        this.InputCooldown = 0.25;
        this._mouseConfirmed = false;
        this.selectedButtonIndex = Math.max(0, Math.min(STAGE_METADATA.length - 1, MapIndex || 0));
        this._refreshDifficultyAndCleared();
        this.updateSelectionVisuals(true);
        super.StartScreen();
    }

    EndScreen() {
        gsap.killTweensOf(this.TowerWorldContainer);
        gsap.killTweensOf(this.PlayerCursor);
        super.EndScreen();
    }

    _refreshDifficultyAndCleared() {
        const diff = DIFFICULTY_LABELS[DifficultyLevel] || DIFFICULTY_LABELS[1];
        this.HeaderDiffText.text = diff.text;
        this.HeaderDiffBg.clear();
        drawRoundedPanel(this.HeaderDiffBg, 1275, 36, 140, 44, 8, diff.color, 0.28, 2, diff.color, 0.9);

        this.HeaderClearedText.text = `撃破  ${ClearedStages.size} / ${STAGE_METADATA.length}`;

        // ノード・鉄骨・ハシゴのクリア状態更新
        for (const nv of this.nodeVisuals) {
            const isCleared = ClearedStages.has(nv.index);
            const meta = STAGE_METADATA[nv.index];
            nv.baseSprite.texture = meta.isFinal
                ? nv.texBoss
                : (isCleared ? nv.texCleared : nv.texNormal);
        }
        for (let i = 0; i < this.floorVisuals.length; i++) {
            this.floorVisuals[i].clearedRail.visible = ClearedStages.has(i);
        }
        for (let i = 0; i < this.ladderVisuals.length; i++) {
            this.ladderVisuals[i].glowLine.visible = ClearedStages.has(i);
        }
    }

    _playSe(pitch = 1.0, volume = 0.5) {
        try {
            if (this._confirmSound) {
                this._confirmSound.play({ speed: pitch, volume });
            }
        } catch (e) {
            // 無音環境時は無視
        }
    }

    _selectIndex(nextIndex, playSound = true) {
        const count = STAGE_METADATA.length;
        const normalized = ((nextIndex % count) + count) % count;
        if (normalized === this.selectedButtonIndex) return;

        const prevIndex = this.selectedButtonIndex;
        this.selectedButtonIndex = normalized;
        if (playSound) {
            this._playSe(1.18, 0.35);
        }
        this._animateCursorPath(prevIndex, normalized);
        this.updateSelectionVisuals(false);
    }

    _animateCursorPath(prevIndex, nextIndex) {
        if (!this.PlayerCursor) return;
        gsap.killTweensOf(this.PlayerCursor);

        const prevFl = this.layoutData.floors[prevIndex];
        const nextFl = this.layoutData.floors[nextIndex];
        const targetX = nextFl.nodeX;
        const targetY = nextFl.nodeY - 58;

        // 隣接段ならドンキーコング式に「鉄骨を渡り→ハシゴを昇降→次の鉄骨へ」移動
        if (Math.abs(nextIndex - prevIndex) === 1) {
            const ladderIdx = Math.min(prevIndex, nextIndex);
            const lad = this.layoutData.ladders[ladderIdx];
            const prevRailY = prevFl.girderYAt(lad.x) - 42;
            const nextRailY = nextFl.girderYAt(lad.x) - 42;

            const tl = gsap.timeline();
            tl.to(this.PlayerCursor, { x: lad.x, y: prevRailY, duration: 0.14, ease: 'power1.inOut' })
              .to(this.PlayerCursor, { y: nextRailY, duration: 0.14, ease: 'none' })
              .to(this.PlayerCursor, { x: targetX, y: targetY, duration: 0.12, ease: 'power2.out' });
        } else {
            // 端から端へのループ時はワープ風に素早く移動
            gsap.to(this.PlayerCursor, { x: targetX, y: targetY, duration: 0.28, ease: 'power2.out' });
        }
    }

    updateSelectionVisuals(immediate = false) {
        const idx = this.selectedButtonIndex;
        const meta = STAGE_METADATA[idx] || STAGE_METADATA[0];
        const theme = BOSS_THEMES[idx] || BOSS_THEMES[0];
        const fl = this.layoutData.floors[idx];

        // 1. ノードのハイライト更新
        for (const nv of this.nodeVisuals) {
            const isSel = nv.index === idx;
            nv.selectedRing.visible = isSel;
            nv.container.scale.set(isSel ? 1.1 : 0.96);
            nv.subTag.style.fill = isSel ? '#ffffff' : '#9eb3d6';
        }

        // 2. カメラ（縦スクロール）
        const targetWorldY = Math.max(this._minScrollY, Math.min(0, VIEWPORT_H * 0.52 - fl.nodeY));
        gsap.killTweensOf(this.TowerWorldContainer);
        if (immediate) {
            this.TowerWorldContainer.y = targetWorldY;
            if (this.PlayerCursor) {
                gsap.killTweensOf(this.PlayerCursor);
                this.PlayerCursor.x = fl.nodeX;
                this.PlayerCursor.y = fl.nodeY - 58;
            }
        } else {
            gsap.to(this.TowerWorldContainer, { y: targetWorldY, duration: 0.42, ease: 'power2.out' });
        }

        // 3. ヘッダー階層更新
        this.HeaderAltitudeText.text = `${meta.alt} — ${meta.layerName}`;

        // 4. 右HUDパネル更新
        drawRoundedPanel(this.HudPanelBg, 0, 0, HUD_W, HUD_H, 14, 0x0f0b1c, 0.94, 2.5, theme.primaryColor, 0.85);
        this.HudStageCode.text = `${meta.code}  //  ${meta.alt}`;
        this.HudStageCode.style.fill = `#${(theme.primaryColor & 0xffffff).toString(16).padStart(6, '0')}`;

        const isCleared = ClearedStages.has(idx);
        this.HudStatusBg.clear();
        drawRoundedPanel(
            this.HudStatusBg,
            HUD_W - 180,
            26,
            152,
            44,
            8,
            isCleared ? 0xffbb22 : theme.primaryColor,
            isCleared ? 0.3 : 0.22,
            2,
            isCleared ? 0xffdd55 : theme.primaryColor,
            0.9
        );
        this.HudStatusText.text = isCleared ? '★ 撃破済' : (meta.isFinal ? '最終決戦' : '挑戦');
        this.HudStatusText.style.fill = isCleared ? '#ffea88' : '#ffffff';

        const embTex = getMapVisualTexture(`map_boss_emblem_${idx}`);
        if (embTex) this.HudBossEmblem.texture = embTex;
        this.HudEmblemCircle.tint = theme.primaryColor;

        this.HudBossName.text = meta.bossName;
        this.HudBossSub.text = meta.subTitle;
        this.HudDescText.text = meta.desc;

        // 脅威度バー描画
        this.HudThreatBars.clear();
        for (let t = 0; t < 5; t++) {
            const bx = 250 + t * 62;
            const by = 626;
            const active = t < meta.threat;
            drawRoundedPanel(
                this.HudThreatBars,
                bx,
                by,
                50,
                22,
                4,
                active ? theme.primaryColor : 0x1a2645,
                active ? 0.95 : 0.7,
                1.5,
                active ? 0xffffff : 0x334d7a,
                0.7
            );
        }

        const phases = getPhaseCountForStage(idx, DifficultyLevel);
        this.HudPhaseValue.text = `${phases} GAUGES`;

        // CTAボタン再描画
        drawRoundedPanel(this.HudLaunchBg, 0, 0, HUD_W - 64, 84, 12, theme.primaryColor, 0.34, 2.5, theme.primaryColor, 0.95);
    }

    EventPoll(DeltaTime, InputCurrentState) {
        super.EventPoll(DeltaTime, InputCurrentState);

        this.elapsed += DeltaTime || 0;
        if (this.InputCooldown > 0) {
            this.InputCooldown -= DeltaTime;
        }

        // パララックス背景＆回転アニメーション（毎フレーム）
        this._updateAmbientAnimations(DeltaTime || 0);

        if (this._mouseConfirmed) {
            this._mouseConfirmed = false;
            this._playSe(1.0, 0.65);
            ChangeMapIndex(this.selectedButtonIndex);
            return SCREEN_STATE.CHARACTER_SELECT;
        }

        if (!InputCurrentState || this.InputCooldown > 0) {
            return this.ScreenState;
        }

        let moveDelta = 0;
        let confirmed = false;
        let cancelled = false;

        if (InputCurrentState.gamepad) {
            const pad = InputCurrentState.gamepad;
            if (pad.dpad.up) moveDelta = 1;
            else if (pad.dpad.down) moveDelta = -1;
            if (pad.confirm) confirmed = true;
            if (pad.cancel) cancelled = true;
        } else {
            const keys = InputCurrentState.keys;
            if (keys.has('ArrowUp') || keys.has('KeyW')) moveDelta = 1;
            else if (keys.has('ArrowDown') || keys.has('KeyS')) moveDelta = -1;

            if (keys.has('Enter') || keys.has('KeyZ') || keys.has('Space')) {
                confirmed = true;
            }
            if (keys.has('Escape') || keys.has('Backspace')) {
                cancelled = true;
            }
        }

        if (moveDelta !== 0) {
            this.InputCooldown = this.COOLDOWN_TIME;
            this._selectIndex(this.selectedButtonIndex + moveDelta, true);
        } else if (confirmed) {
            this.InputCooldown = this.COOLDOWN_TIME;
            this._playSe(1.0, 0.65);
            ChangeMapIndex(this.selectedButtonIndex);
            return SCREEN_STATE.CHARACTER_SELECT;
        } else if (cancelled) {
            this.InputCooldown = this.COOLDOWN_TIME;
            return SCREEN_STATE.DIFFICULTY_SELECT;
        }

        return this.ScreenState;
    }

    _updateAmbientAnimations(dt) {
        // スクロール量に応じた天空背景＆雲海パララックス
        const scrollRange = Math.max(1, -this._minScrollY);
        const scrollRatio = Math.max(0, Math.min(1, -this.TowerWorldContainer.y / scrollRange));
        if (this.SkyBgSprite) {
            const skyOverflow = this.SkyBgSprite.height - VIEWPORT_H;
            this.SkyBgSprite.y = -scrollRatio * skyOverflow;
        }
        if (this.CloudFarSprite) {
            this.CloudFarSprite.tilePosition.x += 12 * dt;
            this.CloudFarSprite.y = -scrollRatio * 180;
        }
        if (this.CloudNearSprite) {
            this.CloudNearSprite.tilePosition.x -= 22 * dt;
            this.CloudNearSprite.y = -scrollRatio * 260;
        }

        // 上昇パーティクル
        for (const p of this.ambientParticles) {
            p.y -= p.speedY * dt;
            p.x += p.driftX * dt;
            if (p.y < -15) p.y = VIEWPORT_H + 15;
            if (p.x < -15) p.x = VIEWPORT_W + 15;
            if (p.x > VIEWPORT_W + 15) p.x = -15;
            p.sprite.x = p.x;
            p.sprite.y = p.y;
            p.sprite.alpha = p.baseAlpha * (0.7 + 0.3 * Math.sin(this.elapsed * 3 + p.x * 0.05));
        }

        // ノード選択リング・頂上魔法陣・HUD魔法陣・カーソルホバーのアニメーション
        if (this.BossBgCircle) {
            this.BossBgCircle.rotation += 0.25 * dt;
        }
        if (this.HudEmblemCircle) {
            this.HudEmblemCircle.rotation -= 0.4 * dt;
        }
        if (this.HudBossEmblem) {
            this.HudBossEmblem.y = 228 + Math.sin(this.elapsed * 2.4) * 5;
        }
        if (this.HudLaunchBtn) {
            const pulse = 0.86 + 0.14 * Math.sin(this.elapsed * 4.5);
            this.HudLaunchBg.alpha = pulse;
        }
        for (const nv of this.nodeVisuals) {
            if (nv.selectedRing.visible) {
                nv.selectedRing.rotation += 1.2 * dt;
                const s = 1.0 + 0.06 * Math.sin(this.elapsed * 5);
                nv.selectedRing.width = nv.selSize * s;
                nv.selectedRing.height = nv.selSize * s;
            }
        }
    }

    Sound() {}

    updateButtonSelection() {
        this.updateSelectionVisuals(false);
    }
}
