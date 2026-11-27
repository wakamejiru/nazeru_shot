// BackgroundManager.js
// 東方Project風の通常背景スクロール・暗幕コントラスト調整・スペルカード宣言時の背景推移を管理

import { BOSS_THEMES, ADD_BLEND, getVisualTexture } from './VisualAssets.js';

function isPixiV8() {
    return typeof PIXI !== 'undefined' && PIXI.VERSION && parseInt(PIXI.VERSION, 10) >= 8;
}

function createTilingSprite(texture, width, height) {
    if (isPixiV8()) {
        return new PIXI.TilingSprite({ texture, width, height });
    }
    return new PIXI.TilingSprite(texture, width, height);
}

function drawFilledRect(g, x, y, w, h, color, alpha = 1) {
    g.clear();
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.rect(x, y, w, h).fill({ color, alpha });
    } else {
        g.beginFill(color, alpha);
        g.drawRect(x, y, w, h);
        g.endFill();
    }
}

function colorToCssHex(num) {
    return `#${(num & 0xffffff).toString(16).padStart(6, '0')}`;
}

function createVerticalGradientTexture(topColor, bottomColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, colorToCssHex(topColor));
    grad.addColorStop(1, colorToCssHex(bottomColor));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
    return PIXI.Texture.from(canvas);
}

export class BackgroundManager {
    constructor(bgLayerContainer, shootingBgSprite) {
        this.container = bgLayerContainer;
        this.shootingBgSprite = shootingBgSprite;

        this.areaX = 0;
        this.areaY = 0;
        this.areaW = 960;
        this.areaH = 972;
        this.scaleFactor = 1.0;

        this.currentTheme = BOSS_THEMES[0];
        this.isSpellMode = false;
        this.elapsed = 0;
        this.phaseProgress = 0;

        // 1. 通常背景上の暗幕ベール（弾の視認性確保用）
        this.darkVeil = new PIXI.Graphics();
        this.container.addChild(this.darkVeil);

        // 2. 通常背景のパララックス星屑パーティクル
        this.normalParticleContainer = new PIXI.Container();
        this.container.addChild(this.normalParticleContainer);
        this.particles = [];
        this._initParticles();

        // 3. スペルカード展開時の背景コンテナ
        this.spellContainer = new PIXI.Container();
        this.spellContainer.alpha = 0;
        this.spellContainer.visible = false;
        this.container.addChild(this.spellContainer);

        this.spellGradTexture = createVerticalGradientTexture(
            this.currentTheme.spellBgTop,
            this.currentTheme.spellBgBottom
        );
        this.spellBgSprite = new PIXI.Sprite(this.spellGradTexture);
        this.spellContainer.addChild(this.spellBgSprite);

        const defaultTileTex = getVisualTexture(this.currentTheme.tileKey) || PIXI.Texture.WHITE;
        this.spellTileBack = createTilingSprite(defaultTileTex, this.areaW, this.areaH);
        this.spellTileBack.alpha = 0.14;
        this.spellTileBack.blendMode = ADD_BLEND;
        this.spellContainer.addChild(this.spellTileBack);

        this.spellTileFront = createTilingSprite(defaultTileTex, this.areaW, this.areaH);
        this.spellTileFront.alpha = 0.09;
        this.spellTileFront.blendMode = ADD_BLEND;
        this.spellContainer.addChild(this.spellTileFront);

        const spellCircleTex = getVisualTexture('magic_circle_spell') || PIXI.Texture.EMPTY;
        this.spellMagicCircle = new PIXI.Sprite(spellCircleTex);
        this.spellMagicCircle.anchor.set(0.5);
        this.spellMagicCircle.alpha = 0.16;
        this.spellMagicCircle.blendMode = ADD_BLEND;
        this.spellContainer.addChild(this.spellMagicCircle);

        // 左右端の東方風スペル帯ライン
        this.spellSideDecor = new PIXI.Graphics();
        this.spellSideDecor.alpha = 0.25;
        this.spellContainer.addChild(this.spellSideDecor);

        // 4. 宣言・ブレイク時の短い画面フラッシュ
        this.flashOverlay = new PIXI.Graphics();
        this.flashOverlay.alpha = 0;
        this.flashOverlay.visible = false;
        this.container.addChild(this.flashOverlay);
    }

    _initParticles() {
        const starTex = getVisualTexture('bg_star') || PIXI.Texture.WHITE;
        const count = 28;
        for (let i = 0; i < count; i++) {
            const isNear = i % 3 === 0;
            const sprite = new PIXI.Sprite(starTex);
            sprite.anchor.set(0.5);
            sprite.blendMode = ADD_BLEND;
            const baseSize = isNear ? (10 + Math.random() * 8) : (5 + Math.random() * 6);
            sprite.width = baseSize;
            sprite.height = baseSize;
            sprite.alpha = isNear ? (0.18 + Math.random() * 0.1) : (0.10 + Math.random() * 0.08);
            this.normalParticleContainer.addChild(sprite);

            this.particles.push({
                sprite,
                nx: Math.random(),
                ny: Math.random(),
                speed: isNear ? (65 + Math.random() * 35) : (26 + Math.random() * 20),
                drift: (Math.random() - 0.5) * 10,
                rotSpeed: (Math.random() - 0.5) * 1.4,
                baseSize,
                baseAlpha: sprite.alpha,
            });
        }
    }

    setBossTheme(themeIndex = 0) {
        const theme = BOSS_THEMES[themeIndex] || BOSS_THEMES[0];
        this.currentTheme = theme;

        // グラデーション更新
        const newGradTex = createVerticalGradientTexture(theme.spellBgTop, theme.spellBgBottom);
        if (this.spellBgSprite) {
            const oldTex = this.spellGradTexture;
            this.spellGradTexture = newGradTex;
            this.spellBgSprite.texture = newGradTex;
            if (oldTex && oldTex.destroy) oldTex.destroy(true);
        }

        // タイルテクスチャと着色更新
        const tileTex = getVisualTexture(theme.tileKey);
        if (tileTex) {
            this.spellTileBack.texture = tileTex;
            this.spellTileFront.texture = tileTex;
        }
        this.spellTileBack.tint = theme.primaryColor;
        this.spellTileFront.tint = theme.secondaryColor;
        this.spellMagicCircle.tint = theme.primaryColor;

        // 通常パーティクルもテーマ色に軽く寄せる
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].sprite.tint = (i % 2 === 0) ? theme.accentColor : 0xffffff;
        }
        this._redrawSideDecor();
    }

    setPhaseProgress(ratio = 0) {
        this.phaseProgress = Math.max(0, Math.min(1, ratio));
        this._redrawDarkVeil();
    }

    _redrawDarkVeil() {
        // 残りフェーズが少なくなるほど少し深紅寄りの暗幕へ推移
        const veilColor = this.phaseProgress > 0.5 ? 0x10040c : 0x050712;
        const veilAlpha = 0.50 + this.phaseProgress * 0.10;
        drawFilledRect(this.darkVeil, this.areaX, this.areaY, this.areaW, this.areaH, veilColor, veilAlpha);
    }

    _redrawSideDecor() {
        const g = this.spellSideDecor;
        g.clear();
        const lineOffset = 14 * this.scaleFactor;
        const lineW = Math.max(1.5, 2 * this.scaleFactor);
        const color = this.currentTheme.secondaryColor;

        if (typeof g.stroke === 'function' && isPixiV8()) {
            g.moveTo(this.areaX + lineOffset, this.areaY)
                .lineTo(this.areaX + lineOffset, this.areaY + this.areaH)
                .moveTo(this.areaX + this.areaW - lineOffset, this.areaY)
                .lineTo(this.areaX + this.areaW - lineOffset, this.areaY + this.areaH)
                .stroke({ width: lineW, color, alpha: 0.7 });
        } else {
            g.lineStyle(lineW, color, 0.7);
            g.moveTo(this.areaX + lineOffset, this.areaY);
            g.lineTo(this.areaX + lineOffset, this.areaY + this.areaH);
            g.moveTo(this.areaX + this.areaW - lineOffset, this.areaY);
            g.lineTo(this.areaX + this.areaW - lineOffset, this.areaY + this.areaH);
        }
    }

    enterSpellMode() {
        this.isSpellMode = true;
        gsap.killTweensOf(this.spellContainer);
        gsap.killTweensOf(this.flashOverlay);

        // 短時間フラッシュ（眩しすぎないよう最大0.36）
        drawFilledRect(this.flashOverlay, this.areaX, this.areaY, this.areaW, this.areaH, 0xffffff, 1);
        this.flashOverlay.visible = true;
        gsap.fromTo(
            this.flashOverlay,
            { alpha: 0.36 },
            {
                alpha: 0,
                duration: 0.28,
                ease: 'power2.out',
                onComplete: () => {
                    if (this.flashOverlay) this.flashOverlay.visible = false;
                },
            }
        );

        this.spellContainer.visible = true;
        gsap.to(this.spellContainer, {
            alpha: 1,
            duration: 0.7,
            ease: 'power2.out',
        });
    }

    exitSpellMode() {
        this.isSpellMode = false;
        gsap.killTweensOf(this.spellContainer);
        gsap.to(this.spellContainer, {
            alpha: 0,
            duration: 0.5,
            ease: 'power2.inOut',
            onComplete: () => {
                if (this.spellContainer && !this.isSpellMode) {
                    this.spellContainer.visible = false;
                }
            },
        });
    }

    triggerFlash(color = 0xffffff, peakAlpha = 0.32, duration = 0.24) {
        if (!this.flashOverlay) return;
        gsap.killTweensOf(this.flashOverlay);
        drawFilledRect(this.flashOverlay, this.areaX, this.areaY, this.areaW, this.areaH, color, 1);
        this.flashOverlay.visible = true;
        gsap.fromTo(
            this.flashOverlay,
            { alpha: peakAlpha },
            {
                alpha: 0,
                duration,
                ease: 'power2.out',
                onComplete: () => {
                    if (this.flashOverlay) this.flashOverlay.visible = false;
                },
            }
        );
    }

    resize(x, y, width, height, scaleFactor = 1.0) {
        this.areaX = x;
        this.areaY = y;
        this.areaW = width;
        this.areaH = height;
        this.scaleFactor = scaleFactor;

        this._redrawDarkVeil();

        this.spellBgSprite.x = x;
        this.spellBgSprite.y = y;
        this.spellBgSprite.width = width;
        this.spellBgSprite.height = height;

        this.spellTileBack.x = x;
        this.spellTileBack.y = y;
        this.spellTileBack.width = width;
        this.spellTileBack.height = height;
        if (this.spellTileBack.tileScale) {
            this.spellTileBack.tileScale.set(1.1 * scaleFactor);
        }

        this.spellTileFront.x = x;
        this.spellTileFront.y = y;
        this.spellTileFront.width = width;
        this.spellTileFront.height = height;
        if (this.spellTileFront.tileScale) {
            this.spellTileFront.tileScale.set(0.65 * scaleFactor);
        }

        this.spellMagicCircle.x = x + width * 0.5;
        this.spellMagicCircle.y = y + height * 0.42;
        const circleSize = Math.min(width, height) * 0.88;
        this.spellMagicCircle.width = circleSize;
        this.spellMagicCircle.height = circleSize;

        this._redrawSideDecor();

        for (const p of this.particles) {
            p.sprite.x = x + p.nx * width;
            p.sprite.y = y + p.ny * height;
            p.sprite.width = p.baseSize * scaleFactor;
            p.sprite.height = p.baseSize * scaleFactor;
        }
    }

    update(deltaTime) {
        if (!deltaTime) return;
        this.elapsed += deltaTime;

        // 通常粒子パララックススクロール
        for (const p of this.particles) {
            p.ny += (p.speed * deltaTime) / Math.max(1, this.areaH / this.scaleFactor);
            p.nx += (p.drift * deltaTime) / Math.max(1, this.areaW / this.scaleFactor);
            if (p.ny > 1.04) p.ny = -0.04;
            if (p.nx > 1.02) p.nx = -0.02;
            if (p.nx < -0.02) p.nx = 1.02;

            p.sprite.x = this.areaX + p.nx * this.areaW;
            p.sprite.y = this.areaY + p.ny * this.areaH;
            p.sprite.rotation += p.rotSpeed * deltaTime;
            p.sprite.alpha = p.baseAlpha * (0.75 + 0.25 * Math.sin(this.elapsed * 3 + p.nx * 10));
        }

        // スペル背景の2層斜めスクロール＋魔法陣回転＆呼吸脈動
        if (this.spellContainer.visible && this.spellContainer.alpha > 0.01) {
            this.spellTileBack.tilePosition.x += 22 * this.scaleFactor * deltaTime;
            this.spellTileBack.tilePosition.y += 38 * this.scaleFactor * deltaTime;

            this.spellTileFront.tilePosition.x -= 32 * this.scaleFactor * deltaTime;
            this.spellTileFront.tilePosition.y += 58 * this.scaleFactor * deltaTime;

            this.spellMagicCircle.rotation += 0.16 * deltaTime;
            const pulse = 1.0 + 0.045 * Math.sin(this.elapsed * 1.8);
            const baseCircleSize = Math.min(this.areaW, this.areaH) * 0.88;
            this.spellMagicCircle.width = baseCircleSize * pulse;
            this.spellMagicCircle.height = baseCircleSize * pulse;
        }
    }

    reset() {
        this.isSpellMode = false;
        this.phaseProgress = 0;
        gsap.killTweensOf(this.spellContainer);
        gsap.killTweensOf(this.flashOverlay);
        if (this.spellContainer) {
            this.spellContainer.alpha = 0;
            this.spellContainer.visible = false;
        }
        if (this.flashOverlay) {
            this.flashOverlay.alpha = 0;
            this.flashOverlay.visible = false;
        }
        this._redrawDarkVeil();
    }

    destroy() {
        gsap.killTweensOf(this.spellContainer);
        gsap.killTweensOf(this.flashOverlay);
        if (this.spellGradTexture && this.spellGradTexture.destroy) {
            this.spellGradTexture.destroy(true);
            this.spellGradTexture = null;
        }
    }
}
