// EffectsManager.js
// SVGテクスチャを用いた軽量・派手・視認性配慮型のバトルエフェクト管理クラス

import { getVisualTexture, ADD_BLEND } from './VisualAssets.js';

const MAX_ACTIVE_EFFECTS = 180;

export class EffectsManager {
    constructor(effectLayerContainer) {
        this.container = effectLayerContainer;
        this.effects = [];
    }

    _addEffect({
        textureKey,
        x,
        y,
        vx = 0,
        vy = 0,
        drag = 3.0,
        startSize = 24,
        endSize = 48,
        startAlpha = 0.8,
        endAlpha = 0,
        duration = 0.25,
        tint = 0xffffff,
        rotation = 0,
        rotSpeed = 0,
        addBlend = true,
    }) {
        if (!this.container || this.container.destroyed) return;

        // 上限を超えたら最古のエフェクトを破棄して60fpsを維持
        if (this.effects.length >= MAX_ACTIVE_EFFECTS) {
            const oldest = this.effects.shift();
            if (oldest?.sprite) {
                if (oldest.sprite.parent) oldest.sprite.parent.removeChild(oldest.sprite);
                if (!oldest.sprite.destroyed) oldest.sprite.destroy();
            }
        }

        const tex = getVisualTexture(textureKey);
        if (!tex) return;

        const sprite = new PIXI.Sprite(tex);
        sprite.anchor.set(0.5);
        sprite.x = x;
        sprite.y = y;
        sprite.width = startSize;
        sprite.height = startSize;
        sprite.alpha = startAlpha;
        sprite.tint = tint;
        sprite.rotation = rotation;
        if (addBlend) {
            sprite.blendMode = ADD_BLEND;
        }

        this.container.addChild(sprite);
        this.effects.push({
            sprite,
            vx,
            vy,
            drag,
            startSize,
            endSize,
            startAlpha,
            endAlpha,
            duration: Math.max(0.02, duration),
            age: 0,
            rotSpeed,
        });
    }

    /**
     * 自機弾のヒットスパーク（控えめサイズで視界を遮らない）
     */
    spawnHitSpark(x, y, tint = 0x66eeff) {
        const count = 2 + (Math.random() > 0.5 ? 1 : 0);
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 70 + Math.random() * 110;
            this._addEffect({
                textureKey: 'fx_spark',
                x: x + (Math.random() - 0.5) * 12,
                y: y + (Math.random() - 0.5) * 12,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                drag: 5.5,
                startSize: 16,
                endSize: 4,
                startAlpha: 0.55,
                endAlpha: 0,
                duration: 0.16,
                tint,
                rotation: Math.random() * Math.PI,
                rotSpeed: (Math.random() - 0.5) * 8,
            });
        }
    }

    /**
     * 弾消しエフェクト（小リング＋小スパーク）
     */
    spawnBulletCancel(x, y, tint = 0xff6688) {
        this._addEffect({
            textureKey: 'fx_ring',
            x,
            y,
            startSize: 14,
            endSize: 46,
            startAlpha: 0.72,
            endAlpha: 0,
            duration: 0.24,
            tint,
        });
        this._addEffect({
            textureKey: 'fx_spark',
            x,
            y,
            vx: (Math.random() - 0.5) * 40,
            vy: -30 - Math.random() * 40,
            drag: 2.0,
            startSize: 18,
            endSize: 6,
            startAlpha: 0.7,
            endAlpha: 0,
            duration: 0.22,
            tint: 0xffffff,
            rotation: Math.random() * Math.PI,
            rotSpeed: 4,
        });
    }

    /**
     * スペル宣言・ゲージ破壊時の多層衝撃波＋光粒バースト
     */
    spawnShockwave(x, y, tint = 0xff4466, isMajor = false) {
        const scale = isMajor ? 1.4 : 1.0;
        // 中心フレア
        this._addEffect({
            textureKey: 'fx_flare',
            x,
            y,
            startSize: 60 * scale,
            endSize: 220 * scale,
            startAlpha: 0.75,
            endAlpha: 0,
            duration: 0.35,
            tint: 0xffffff,
        });
        // 外側衝撃波リング2重
        this._addEffect({
            textureKey: 'fx_ring',
            x,
            y,
            startSize: 36 * scale,
            endSize: 360 * scale,
            startAlpha: 0.85,
            endAlpha: 0,
            duration: 0.42,
            tint,
        });
        this._addEffect({
            textureKey: 'fx_ring',
            x,
            y,
            startSize: 24 * scale,
            endSize: 250 * scale,
            startAlpha: 0.75,
            endAlpha: 0,
            duration: 0.32,
            tint: 0xffffff,
        });

        // 放射スパーク
        const sparkCount = isMajor ? 20 : 12;
        for (let i = 0; i < sparkCount; i++) {
            const a = (Math.PI * 2 * i / sparkCount) + (Math.random() - 0.5) * 0.25;
            const spd = (180 + Math.random() * 240) * scale;
            this._addEffect({
                textureKey: 'fx_spark',
                x,
                y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                drag: 3.2,
                startSize: (22 + Math.random() * 12) * scale,
                endSize: 4,
                startAlpha: 0.88,
                endAlpha: 0,
                duration: 0.42 + Math.random() * 0.16,
                tint: i % 2 === 0 ? tint : 0xffffff,
                rotation: a,
                rotSpeed: (Math.random() - 0.5) * 6,
            });
        }
    }

    /**
     * 東方風ピチュン（被弾時）エフェクト
     */
    spawnPlayerHit(x, y) {
        // 収束リング
        this._addEffect({
            textureKey: 'fx_ring',
            x,
            y,
            startSize: 150,
            endSize: 16,
            startAlpha: 0.85,
            endAlpha: 0.1,
            duration: 0.18,
            tint: 0xff3355,
        });
        // 拡散リング2重
        this._addEffect({
            textureKey: 'fx_ring',
            x,
            y,
            startSize: 18,
            endSize: 210,
            startAlpha: 0.9,
            endAlpha: 0,
            duration: 0.36,
            tint: 0xffffff,
        });
        this._addEffect({
            textureKey: 'fx_ring',
            x,
            y,
            startSize: 18,
            endSize: 170,
            startAlpha: 0.85,
            endAlpha: 0,
            duration: 0.30,
            tint: 0xff2244,
        });
        for (let i = 0; i < 8; i++) {
            const a = Math.PI * 2 * i / 8;
            const spd = 220;
            this._addEffect({
                textureKey: 'fx_spark',
                x,
                y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                drag: 3.5,
                startSize: 24,
                endSize: 4,
                startAlpha: 0.9,
                endAlpha: 0,
                duration: 0.34,
                tint: i % 2 === 0 ? 0xff4466 : 0xffffff,
                rotation: a,
                rotSpeed: 5,
            });
        }
    }

    /**
     * ULT発動時の黄金〜シアン結界波
     */
    spawnUltWave(x, y) {
        this._addEffect({
            textureKey: 'ult_barrier',
            x,
            y,
            startSize: 40,
            endSize: 380,
            startAlpha: 0.9,
            endAlpha: 0,
            duration: 0.5,
            tint: 0xffffff,
            rotSpeed: 2.5,
        });
        this._addEffect({
            textureKey: 'fx_flare',
            x,
            y,
            startSize: 50,
            endSize: 240,
            startAlpha: 0.75,
            endAlpha: 0,
            duration: 0.35,
            tint: 0xffdd66,
        });
        for (let i = 0; i < 16; i++) {
            const a = Math.PI * 2 * i / 16;
            const spd = 240 + Math.random() * 140;
            this._addEffect({
                textureKey: 'fx_spark',
                x,
                y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                drag: 2.8,
                startSize: 26,
                endSize: 4,
                startAlpha: 0.9,
                endAlpha: 0,
                duration: 0.45,
                tint: i % 2 === 0 ? 0xffdd55 : 0x66eeff,
                rotation: a,
                rotSpeed: 6,
            });
        }
    }

    /**
     * ボス撃破時の豪華多段バースト
     */
    spawnBossDefeat(x, y, tint = 0xffaa44) {
        this.spawnShockwave(x, y, tint, true);
        this._addEffect({
            textureKey: 'magic_circle_spell',
            x,
            y,
            startSize: 90,
            endSize: 520,
            startAlpha: 0.75,
            endAlpha: 0,
            duration: 0.75,
            tint,
            rotSpeed: 1.5,
        });
        for (let i = 0; i < 12; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 260 + Math.random() * 260;
            this._addEffect({
                textureKey: 'fx_spark',
                x,
                y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                drag: 2.2,
                startSize: 30,
                endSize: 6,
                startAlpha: 0.95,
                endAlpha: 0,
                duration: 0.6 + Math.random() * 0.2,
                tint: i % 2 === 0 ? 0xffffff : tint,
                rotation: a,
                rotSpeed: (Math.random() - 0.5) * 8,
            });
        }
    }

    update(deltaTime) {
        if (!deltaTime || this.effects.length === 0) return;

        for (let i = this.effects.length - 1; i >= 0; i--) {
            const fx = this.effects[i];
            fx.age += deltaTime;
            const t = Math.min(1, fx.age / fx.duration);

            if (fx.sprite && !fx.sprite.destroyed) {
                const damp = Math.exp(-fx.drag * deltaTime);
                fx.vx *= damp;
                fx.vy *= damp;
                fx.sprite.x += fx.vx * deltaTime;
                fx.sprite.y += fx.vy * deltaTime;
                fx.sprite.rotation += fx.rotSpeed * deltaTime;

                const easeOut = 1 - Math.pow(1 - t, 2);
                const size = fx.startSize + (fx.endSize - fx.startSize) * easeOut;
                fx.sprite.width = size;
                fx.sprite.height = size;
                fx.sprite.alpha = fx.startAlpha + (fx.endAlpha - fx.startAlpha) * t;
            }

            if (t >= 1 || !fx.sprite || fx.sprite.destroyed) {
                if (fx.sprite && !fx.sprite.destroyed) {
                    if (fx.sprite.parent) fx.sprite.parent.removeChild(fx.sprite);
                    fx.sprite.destroy();
                }
                this.effects.splice(i, 1);
            }
        }
    }

    clear() {
        for (const fx of this.effects) {
            if (fx.sprite && !fx.sprite.destroyed) {
                if (fx.sprite.parent) fx.sprite.parent.removeChild(fx.sprite);
                fx.sprite.destroy();
            }
        }
        this.effects.length = 0;
    }
}
