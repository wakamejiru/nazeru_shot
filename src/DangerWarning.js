// DangerWarning.js
// 東方風の視界を遮らない危険線・予告魔法陣エフェクト群
// すべての関数は await 可能な Promise を返す

import { getVisualTexture, ADD_BLEND } from './VisualAssets.js';

const WARNING_COLOR_MAIN = 0xff3355;
const WARNING_COLOR_SUB  = 0xff88aa;
const WARNING_COLOR_CORE = 0xffffff;

function isPixiV8() {
    return typeof PIXI !== 'undefined' && PIXI.VERSION && parseInt(PIXI.VERSION, 10) >= 8;
}

function getWarningTarget(container) {
    const target = container?._warningLayer || container;
    if (!target || target.destroyed) return null;
    return target;
}

function safeCleanupWrapper(wrapper) {
    if (!wrapper) return;
    gsap.killTweensOf(wrapper);
    if (wrapper.children) {
        for (const child of wrapper.children) {
            gsap.killTweensOf(child);
        }
    }
    if (wrapper.parent && !wrapper.parent.destroyed) {
        wrapper.parent.removeChild(wrapper);
    }
    if (!wrapper.destroyed) {
        wrapper.destroy({ children: true });
    }
}

function strokeLine(g, x1, y1, x2, y2, width, color, alpha) {
    if (typeof g.stroke === 'function' && isPixiV8()) {
        g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width, color, alpha });
    } else {
        g.lineStyle(width, color, alpha);
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
    }
}

function strokeCircle(g, cx, cy, r, width, color, alpha) {
    if (typeof g.stroke === 'function' && isPixiV8()) {
        g.circle(cx, cy, r).stroke({ width, color, alpha });
    } else {
        g.lineStyle(width, color, alpha);
        g.drawCircle(cx, cy, r);
    }
}

function fillRect(g, x, y, w, h, color, alpha) {
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.rect(x, y, w, h).fill({ color, alpha });
    } else {
        g.beginFill(color, alpha);
        g.drawRect(x, y, w, h);
        g.endFill();
    }
}

function drawFanShape(g, cx, cy, radius, startAngleRad, endAngleRad, fillColor, fillAlpha, lineWidth, lineColor, lineAlpha) {
    if (typeof g.fill === 'function' && isPixiV8()) {
        g.moveTo(cx, cy)
            .arc(cx, cy, radius, startAngleRad, endAngleRad)
            .lineTo(cx, cy)
            .fill({ color: fillColor, alpha: fillAlpha })
            .stroke({ width: lineWidth, color: lineColor, alpha: lineAlpha });
    } else {
        g.lineStyle(lineWidth, lineColor, lineAlpha);
        g.beginFill(fillColor, fillAlpha);
        g.moveTo(cx, cy);
        g.arc(cx, cy, radius, startAngleRad, endAngleRad);
        g.lineTo(cx, cy);
        g.endFill();
    }
}

/**
 * 東方風 線形レーザー予告線
 * 発射元に魔法陣を展開しつつ、極細の中心発光線と左右から中心へ収束する2本のガイド線を表示
 */
export function showLineWarning(container, fromX, fromY, toX, toY, beamWidth = 30, beamLength = 600, holdDuration = 0.7) {
    const target = getWarningTarget(container);
    if (!target) return Promise.resolve();

    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);
    const dur = Math.max(0.18, holdDuration);

    return new Promise(resolve => {
        const wrapper = new PIXI.Container();
        wrapper.x = fromX;
        wrapper.y = fromY;
        wrapper.rotation = angle;
        wrapper.alpha = 0;
        target.addChild(wrapper);

        // 1. ごく薄い帯グロー（視界を塞がない alpha <= 0.14）
        const glowBand = new PIXI.Graphics();
        fillRect(glowBand, 0, -beamWidth * 0.35, beamLength, beamWidth * 0.7, WARNING_COLOR_MAIN, 0.12);
        wrapper.addChild(glowBand);

        // 2. 中心の極細レーザー予告芯線（赤グロー＋白芯）
        const centerLine = new PIXI.Graphics();
        strokeLine(centerLine, 0, 0, beamLength, 0, 4, WARNING_COLOR_MAIN, 0.45);
        strokeLine(centerLine, 0, 0, beamLength, 0, 1.4, WARNING_COLOR_CORE, 0.92);
        centerLine.blendMode = ADD_BLEND;
        wrapper.addChild(centerLine);

        // 3. 左右から中心へ収束する2本の極細ガイドライン
        const guideOffset = Math.max(10, beamWidth * 0.85);
        const guideTop = new PIXI.Graphics();
        strokeLine(guideTop, 0, 0, beamLength, 0, 1.5, WARNING_COLOR_SUB, 0.75);
        guideTop.y = -guideOffset;
        guideTop.blendMode = ADD_BLEND;
        wrapper.addChild(guideTop);

        const guideBottom = new PIXI.Graphics();
        strokeLine(guideBottom, 0, 0, beamLength, 0, 1.5, WARNING_COLOR_SUB, 0.75);
        guideBottom.y = guideOffset;
        guideBottom.blendMode = ADD_BLEND;
        wrapper.addChild(guideBottom);

        // 4. 発射元の回転スポット魔法陣
        const spotTex = getVisualTexture('warning_spot');
        let spotSprite = null;
        if (spotTex) {
            spotSprite = new PIXI.Sprite(spotTex);
            spotSprite.anchor.set(0.5);
            spotSprite.tint = WARNING_COLOR_MAIN;
            spotSprite.blendMode = ADD_BLEND;
            const spotSize = Math.max(26, Math.min(48, beamWidth * 1.6));
            spotSprite.width = spotSize * 1.4;
            spotSprite.height = spotSize * 1.4;
            wrapper.addChild(spotSprite);
            gsap.to(spotSprite, {
                rotation: Math.PI * 1.5,
                width: spotSize,
                height: spotSize,
                duration: dur,
                ease: 'power2.out',
            });
        }

        const tl = gsap.timeline({
            onComplete: () => {
                safeCleanupWrapper(wrapper);
                resolve();
            }
        });

        tl.to(wrapper, { alpha: 1, duration: 0.1, ease: 'power1.out' }, 0)
          .to(guideTop, { y: -1.5, duration: dur * 0.78, ease: 'power2.in' }, 0)
          .to(guideBottom, { y: 1.5, duration: dur * 0.78, ease: 'power2.in' }, 0)
          .to(centerLine, { alpha: 1, duration: 0.08 }, Math.max(0, dur - 0.14))
          .to(wrapper, { alpha: 0, duration: 0.12, ease: 'power2.out' }, Math.max(0.05, dur - 0.08));
    });
}

/**
 * 東方風 円形チャージ／発動予告魔法陣
 * 塗りつぶしを廃し、回転するSVG魔法陣と外側から中心へ収束する二重リングで演出
 */
export function showBurstWarning(container, cx, cy, radius, holdDuration = 0.8) {
    const target = getWarningTarget(container);
    if (!target) return Promise.resolve();

    const dur = Math.max(0.2, holdDuration);
    const r = Math.max(20, radius);

    return new Promise(resolve => {
        const wrapper = new PIXI.Container();
        wrapper.x = cx;
        wrapper.y = cy;
        wrapper.alpha = 0;
        target.addChild(wrapper);

        const circleTex = getVisualTexture('warning_circle');
        if (circleTex) {
            const magic = new PIXI.Sprite(circleTex);
            magic.anchor.set(0.5);
            magic.tint = WARNING_COLOR_MAIN;
            magic.blendMode = ADD_BLEND;
            magic.alpha = 0.78;
            magic.width = r * 2.1;
            magic.height = r * 2.1;
            wrapper.addChild(magic);
            gsap.to(magic, {
                rotation: Math.PI * 1.2,
                width: r * 1.9,
                height: r * 1.9,
                duration: dur,
                ease: 'power1.out',
            });
        }

        // 外側から中心へ収束するチャージリング
        const ringG = new PIXI.Graphics();
        strokeCircle(ringG, 0, 0, r * 1.25, 2.2, WARNING_COLOR_SUB, 0.75);
        strokeCircle(ringG, 0, 0, r * 0.9, 1.4, WARNING_COLOR_CORE, 0.65);
        ringG.blendMode = ADD_BLEND;
        wrapper.addChild(ringG);

        gsap.fromTo(ringG.scale, { x: 1.3, y: 1.3 }, { x: 0.25, y: 0.25, duration: dur * 0.88, ease: 'power2.in' });

        gsap.timeline({
            onComplete: () => {
                safeCleanupWrapper(wrapper);
                resolve();
            }
        })
        .to(wrapper, { alpha: 1, duration: 0.14, ease: 'power1.out' })
        .to(wrapper, { alpha: 0.85, duration: Math.max(0.05, dur - 0.28), ease: 'none' })
        .to(wrapper, { alpha: 0, duration: 0.16, ease: 'power2.out' });
    });
}

/**
 * 東方風 矩形エリア警告
 * 全面ベタ塗りを廃し、極薄赤ティント＋四隅のL字ブラケット＋走査線で視認性を維持
 */
export function showAreaWarning(container, x, y, w, h, holdDuration = 0.7) {
    const target = getWarningTarget(container);
    if (!target) return Promise.resolve();

    const dur = Math.max(0.2, holdDuration);

    return new Promise(resolve => {
        const wrapper = new PIXI.Container();
        wrapper.alpha = 0;
        target.addChild(wrapper);

        const g = new PIXI.Graphics();
        // 極薄背景（alpha 0.08 で弾を見えなくしない）
        fillRect(g, x, y, w, h, WARNING_COLOR_MAIN, 0.08);

        // 細枠＋四隅ブラケット
        const bLen = Math.min(28, w * 0.25, h * 0.25);
        strokeLine(g, x, y, x + w, y, 1.2, WARNING_COLOR_MAIN, 0.55);
        strokeLine(g, x, y + h, x + w, y + h, 1.2, WARNING_COLOR_MAIN, 0.55);
        strokeLine(g, x, y, x, y + h, 1.2, WARNING_COLOR_MAIN, 0.55);
        strokeLine(g, x + w, y, x + w, y + h, 1.2, WARNING_COLOR_MAIN, 0.55);

        // 四隅の強調L字
        strokeLine(g, x, y, x + bLen, y, 2.8, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, x, y, x, y + bLen, 2.8, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, x + w - bLen, y, x + w, y, 2.8, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, x + w, y, x + w, y + bLen, 2.8, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, x, y + h, x + bLen, y + h, 2.8, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, x, y + h - bLen, x, y + h, 2.8, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, x + w - bLen, y + h, x + w, y + h, 2.8, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, x + w, y + h - bLen, x + w, y + h, 2.8, WARNING_COLOR_CORE, 0.85);
        wrapper.addChild(g);

        // 走査光線
        const scanLine = new PIXI.Graphics();
        strokeLine(scanLine, x, 0, x + w, 0, 2, WARNING_COLOR_SUB, 0.75);
        scanLine.blendMode = ADD_BLEND;
        scanLine.y = y;
        wrapper.addChild(scanLine);

        gsap.to(scanLine, { y: y + h, duration: dur * 0.85, ease: 'power1.inOut' });

        gsap.timeline({
            onComplete: () => {
                safeCleanupWrapper(wrapper);
                resolve();
            }
        })
        .to(wrapper, { alpha: 1, duration: 0.12, ease: 'power1.out' })
        .to(wrapper, { alpha: 0.75, duration: Math.max(0.05, dur - 0.24), ease: 'none' })
        .to(wrapper, { alpha: 0, duration: 0.14, ease: 'power2.out' });
    });
}

/**
 * 東方風 スポット出現予告（回転照準魔法陣＋中心スパーク）
 */
export function showSpotWarning(container, cx, cy, radius = 20, holdDuration = 0.6) {
    const target = getWarningTarget(container);
    if (!target) return Promise.resolve();

    const dur = Math.max(0.18, holdDuration);
    const size = Math.max(24, radius * 2.4);

    return new Promise(resolve => {
        const wrapper = new PIXI.Container();
        wrapper.x = cx;
        wrapper.y = cy;
        wrapper.alpha = 0;
        target.addChild(wrapper);

        const spotTex = getVisualTexture('warning_spot');
        if (spotTex) {
            const spot = new PIXI.Sprite(spotTex);
            spot.anchor.set(0.5);
            spot.tint = WARNING_COLOR_MAIN;
            spot.blendMode = ADD_BLEND;
            spot.width = size * 1.75;
            spot.height = size * 1.75;
            wrapper.addChild(spot);
            gsap.to(spot, {
                width: size,
                height: size,
                rotation: Math.PI,
                duration: dur * 0.85,
                ease: 'power2.out',
            });
        }

        const sparkTex = getVisualTexture('fx_spark');
        if (sparkTex) {
            const spark = new PIXI.Sprite(sparkTex);
            spark.anchor.set(0.5);
            spark.blendMode = ADD_BLEND;
            spark.width = size * 0.45;
            spark.height = size * 0.45;
            wrapper.addChild(spark);
            gsap.to(spark, {
                width: size * 0.9,
                height: size * 0.9,
                rotation: -Math.PI * 0.5,
                duration: dur * 0.85,
                ease: 'power1.in',
            });
        }

        gsap.timeline({
            onComplete: () => {
                safeCleanupWrapper(wrapper);
                resolve();
            }
        })
        .to(wrapper, { alpha: 1, duration: 0.1, ease: 'power1.out' })
        .to(wrapper, { alpha: 0.9, duration: Math.max(0.05, dur - 0.2), ease: 'none' })
        .to(wrapper, { alpha: 0, duration: 0.12, ease: 'power2.out' });
    });
}

/**
 * 東方風 扇形ガイド警告（極薄塗り＋両端エッジ発光線）
 */
export function showFanWarning(container, cx, cy, radius, startAngleRad, endAngleRad, holdDuration = 0.7) {
    const target = getWarningTarget(container);
    if (!target) return Promise.resolve();

    const dur = Math.max(0.18, holdDuration);

    return new Promise(resolve => {
        const wrapper = new PIXI.Container();
        wrapper.alpha = 0;
        target.addChild(wrapper);

        const g = new PIXI.Graphics();
        drawFanShape(g, cx, cy, radius, startAngleRad, endAngleRad, WARNING_COLOR_MAIN, 0.07, 1.8, WARNING_COLOR_MAIN, 0.65);

        const midAngle = (startAngleRad + endAngleRad) / 2;
        strokeLine(g, cx, cy, cx + Math.cos(startAngleRad) * radius, cy + Math.sin(startAngleRad) * radius, 2.0, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, cx, cy, cx + Math.cos(endAngleRad) * radius, cy + Math.sin(endAngleRad) * radius, 2.0, WARNING_COLOR_CORE, 0.85);
        strokeLine(g, cx, cy, cx + Math.cos(midAngle) * radius, cy + Math.sin(midAngle) * radius, 1.2, WARNING_COLOR_SUB, 0.5);
        g.blendMode = ADD_BLEND;
        wrapper.addChild(g);

        gsap.timeline({
            onComplete: () => {
                safeCleanupWrapper(wrapper);
                resolve();
            }
        })
        .to(wrapper, { alpha: 1, duration: 0.12, ease: 'power1.out' })
        .to(wrapper, { alpha: 0.75, duration: Math.max(0.05, dur - 0.24), ease: 'none' })
        .to(wrapper, { alpha: 0, duration: 0.14, ease: 'power2.out' });
    });
}

/**
 * 複数の警告を同時に表示する（並列実行）
 */
export function showWarningsParallel(warningPromises) {
    return Promise.all(warningPromises);
}
