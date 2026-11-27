// PlayerBase.js
// Playerの規定クラス
// ここから各キャラごとに派生クラスを作成し制御する

// 必要なインポート
import { 
    main_bulled_info_list, 
    sub_bulled_info_list, 
    MainBulletEnum, 
    SubBulletEnum ,
    SkillTypeEnum,
    ImageAssetPaths} from '../game_status.js';
import { Bullet } from '../bullet.js'; // Bulletクラスもインポート
import { getVisualTexture, ADD_BLEND } from '../VisualAssets.js';

export class PlayerBase {    
    /**
 	 * コンストラクタ
     * @param {CharacterConfig} CharacterConfig -キャラクターの情報
	 * @param {PixiJS Container} GameScreenContainer - ゲーム操作画面のコンテナ
     * @param {number} StartShootingX シューティング画面の設置サイズのXポジション
     * @param {number} StartShootingY シューティング画面の設置サイズのYポジション
     * @param {number} StartShootingWidth シューティング画面の設置サイズの幅
     * @param {number} StartShootingHeight シューティング画面の設置サイズの高さ
	 */
    constructor(GameScreenContainer, StartShootingX, StartShootingY, StartShootingWidth, StartShootingHeight, CharacterConfig) {
        this.x = StartShootingX + StartShootingWidth/2;
        this.y = StartShootingY + StartShootingHeight*0.8;
        this.GameScreenContainer = GameScreenContainer;

        this.CharacterConfigBase = CharacterConfig;
        // キャラクターは自分のコンテナを所有しており、そこに描画する
        this.CharacterContainer = new PIXI.Container();
        this.CurrentScaleFactor = 1.0;

        // IDも所有しておく
        this.CharacterTypeID = CharacterConfig.CharacterTypeID;

        // キャラクターの定義を行う
        this.CharacterName = CharacterConfig.charachter_name;
        this.AvatorImageKey = CharacterConfig.avatar_image_key;
    
        this.CharacterImage = null;

        this.HitPointRadius = CharacterConfig.hitpoint_radius;
        // 画像で追加
        this.HitPointImageKey = CharacterConfig.hitpoint_image_key;
        this.HitPointImage = null;

        this.BaseSpeed = CharacterConfig.character_speed;
        this.NowSpeed = this.BaseSpeed;
        this.SlowMoveFactor = CharacterConfig.slowMoveFactor; // 一律で半分

        this.MaxHP = CharacterConfig.character_maxhp;
        this.NowHP = this.MaxHP;
        
        // スキル/攻撃パターン管理
        this.BasetrackingStrengthPower = 0.0;
        this.trackingStrengthPower =  0.0; // 追尾性能 
        this.CharacterSkillType1 = CharacterConfig.character_skill1;
        this.CharacterSkillType2 = CharacterConfig.character_skill2;
        this.CharacterULTType = CharacterConfig.character_ULT;
        this.PussivSkillKey = CharacterConfig.passiv_skill;
        this.WakeUpULT = false;
        this.PassiveSkillDemageCut = 0.0;
        this.InvincibleTimer = 0; // 被弾後の無敵時間
        this.IsSlowMoving = false;

        // 移動用
        this.dx = 0;
        this.dy = 0;

        // 移動時に移動する量(デバフでここを反転する等もあり)
        this.MoveLengthX = 1;
        this.MoveLengthY = 1;

        // 現在のplaySizeもここに書く
        this.NowPlayAreaWidth = StartShootingWidth;
        this.NowPlayAreaHeight = StartShootingHeight;
        this.StartAreaX = StartShootingX;
        this.StartAreaY = StartShootingY;

        // 弾のinfoを引き出す
        this.MBulletKey = this.CharacterConfigBase.character_m_bullet;
        this.SBulletKey = this.CharacterConfigBase.character_s_bullet;
		this.MainBulletInfo = this.GetBulletInfo(this.MBulletKey, true);
		this.SubBulletInfo = this.GetBulletInfo(this.SBulletKey, false);
        this.MainBulletWaitTime = 0;
        this.SubBulletWaitTime = 0;

        this.GameScreenContainer.addChild(this.CharacterContainer);
    }

    /**
 	 * 非同期の初期化メソッドを追加
	 */
    async Initialize() {
        // 1. 必要な画像を読み込む
        await this.LoadScreenAssetsForPixi();
       
        // 2. 読み込み完了後、テクスチャを取得してSpriteを生成する
        const CharacterTexture = PIXI.Texture.from(this.AvatorImageKey);
        this.CharacterImage = new PIXI.Sprite(CharacterTexture);
        
        // 3. Spriteの各種設定を行う
        this.CharacterImage.anchor.set(0.5);
        this.CharacterImage.scale.set(this.CurrentScaleFactor);
        this.CharacterImage.x = this.x;
        this.CharacterImage.y = this.y;
        this.CharacterImage.width = this.CharacterConfigBase.sprite_base_draw_width * this.CurrentScaleFactor;
        this.CharacterImage.height = this.CharacterConfigBase.sprite_base_draw_height * this.CurrentScaleFactor;

        // 4. コンテナに追加
        this.CharacterContainer.addChild(this.CharacterImage);

        // 最前面の当たり判定・魔法陣レイヤー
        const hitboxLayer = this.CharacterContainer._hitboxLayer || this.CharacterContainer;

        // 低速移動時の回転魔法陣
        const slowCircleTex = getVisualTexture('magic_circle_player');
        if (slowCircleTex) {
            this.SlowMagicCircle = new PIXI.Sprite(slowCircleTex);
            this.SlowMagicCircle.anchor.set(0.5);
            this.SlowMagicCircle.x = this.x;
            this.SlowMagicCircle.y = this.y;
            this.SlowMagicCircle.width = this.CharacterImage.width * 1.85;
            this.SlowMagicCircle.height = this.CharacterImage.height * 1.85;
            this.SlowMagicCircle.alpha = 0.7;
            this.SlowMagicCircle.blendMode = ADD_BLEND;
            this.SlowMagicCircle.visible = false;
            hitboxLayer.addChild(this.SlowMagicCircle);
        }

        // ULT無敵時の結界リング
        const ultBarrierTex = getVisualTexture('ult_barrier');
        if (ultBarrierTex) {
            this.UltBarrierSprite = new PIXI.Sprite(ultBarrierTex);
            this.UltBarrierSprite.anchor.set(0.5);
            this.UltBarrierSprite.x = this.x;
            this.UltBarrierSprite.y = this.y;
            this.UltBarrierSprite.width = this.CharacterImage.width * 2.3;
            this.UltBarrierSprite.height = this.CharacterImage.height * 2.3;
            this.UltBarrierSprite.alpha = 0.85;
            this.UltBarrierSprite.blendMode = ADD_BLEND;
            this.UltBarrierSprite.visible = false;
            hitboxLayer.addChild(this.UltBarrierSprite);
        }

        // 当たり判定の画像を作成（SVG版を優先使用）
        const HitpointTexture = getVisualTexture('player_hitbox_core') || PIXI.Texture.from(this.HitPointImageKey);
        this.HitPointImage = new PIXI.Sprite(HitpointTexture);

        // 画像の各種設定を行う（外周グロー込みのため半径*2.8で白コアが実判定と一致）
        this.HitPointImage.anchor.set(0.5);
        this.HitPointImage.x = this.x;
        this.HitPointImage.y = this.y;
        this.HitPointImage.width = this.HitPointRadius * 2.8;
        this.HitPointImage.height = this.HitPointRadius * 2.8;
        this.HitPointImage.visible = false;
        hitboxLayer.addChild(this.HitPointImage);

    }

    /**
 	 * Bulletのデータをもらう
     * @param {number} BulletKey -弾情報のキー
	 * @param {boolean} IsMainSub - ture:Main false:Sub
	 */
	GetBulletInfo(BulletKey, IsMainSub)
	{
		const BulletDefinition = (IsMainSub) ? main_bulled_info_list[BulletKey] : sub_bulled_info_list[BulletKey];

        if(!BulletKey)
        {
            return null;
        }
		return { ...BulletDefinition };
	}

    /**
 	 * 弾があるかどうかを判断する
     * @return {boolean} true:情報アリ false情報なし
	 */
	isvalidbulled(bullet_info)
	{
		return bullet_info !== null;
	}

    /**
 	 * 大きさを更新する
     * @param {number} NewScaleFactor :新しい画面のスケール
     * @param {number} NewShootingStartX :新しい画面の開始位置
     * @param {number} NewShootingStartY :新しい画面のス開始位置
     * @param {number} NewShootingWidth :新しい画面の幅
     * @param {number} NewShootingHeight :新しい画面の縦の大きさ
	 */
    updateScale(NewScaleFactor, NewShootingStartX, NewShootingStartY, NewShootingWidth, NewShootingHeight) {
        // 古いゲーム画面のサイズをもらう
        const oldEffectiveCanvasWidth = this.NowPlayAreaWidth || 1;
        const oldEffectiveCanvasHeight = this.NowPlayAreaHeight || 1;
        const relativeCenterX = (this.x - this.StartAreaX) / oldEffectiveCanvasWidth;
        const relativeCenterY = (this.y - this.StartAreaY) / oldEffectiveCanvasHeight;

        this.CurrentScaleFactor = NewScaleFactor;
        this.NowSpeed = this.BaseSpeed * this.CurrentScaleFactor;

        // 画像のサイズを合わせる
        this.CharacterImage.width = this.CharacterConfigBase.sprite_base_draw_width * this.CurrentScaleFactor;
        this.CharacterImage.height = this.CharacterConfigBase.sprite_base_draw_height * this.CurrentScaleFactor;


        // 新しいサイズの座標に合わせる
        this.x = NewShootingStartX + relativeCenterX * NewShootingWidth;
        this.y = NewShootingStartY + relativeCenterY * NewShootingHeight;
        this.NowPlayAreaWidth = NewShootingWidth; 
        this.NowPlayAreaHeight = NewShootingHeight;
        this.StartAreaX = NewShootingStartX;
        this.StartAreaY = NewShootingStartY;
        // 当たり判定・魔法陣・結界の描画を変更
        this.HitPointRadius = this.CharacterConfigBase.hitpoint_radius * this.CurrentScaleFactor;
        if (this.HitPointImage) {
            this.HitPointImage.x = this.x;
            this.HitPointImage.y = this.y;
            this.HitPointImage.width = this.HitPointRadius * 2.8;
            this.HitPointImage.height = this.HitPointRadius * 2.8;
        }
        if (this.SlowMagicCircle) {
            this.SlowMagicCircle.x = this.x;
            this.SlowMagicCircle.y = this.y;
            this.SlowMagicCircle.width = this.CharacterImage.width * 1.85;
            this.SlowMagicCircle.height = this.CharacterImage.height * 1.85;
        }
        if (this.UltBarrierSprite) {
            this.UltBarrierSprite.x = this.x;
            this.UltBarrierSprite.y = this.y;
            this.UltBarrierSprite.width = this.CharacterImage.width * 2.3;
            this.UltBarrierSprite.height = this.CharacterImage.height * 2.3;
        }


        // キャラクターの描画位置が範囲外になることを防止する
        this.IsAreaIn();
        
        // Bulletの情報もスケール変更する
        const scalebulletProperties = (BulletInfos, BaseBulletList, BulletKey) => {
            if (!this.isvalidbulled(BulletInfos) || !BulletKey) {
                return;
            }

            const BaseInfo = BaseBulletList[BulletKey];
             if (!BaseInfo) {
                console.warn(`弾の情報がない: ${BulletKey}`);
                return;
            }

            

            BulletInfos.bullet_pointRadius = (BaseInfo.bullet_pointRadius || 0) * this.CurrentScaleFactor;

            BulletInfos.x_speed = (BaseInfo.x_speed || 0) * this.CurrentScaleFactor;
            BulletInfos.y_speed = (BaseInfo.y_speed || 0) * this.CurrentScaleFactor; // Y方向の反転はcreateBulletInstanceで行う
            BulletInfos.accel_x = (BaseInfo.accel_x || 0) * this.CurrentScaleFactor;
            BulletInfos.accel_y = (BaseInfo.accel_y || 0) * this.CurrentScaleFactor; // Y方向の反転はcreateBulletInstanceで行う
            BulletInfos.jeak_x = (BaseInfo.jeak_x || 0) * this.CurrentScaleFactor;
            BulletInfos.jeak_y = (BaseInfo.jeak_y || 0) * this.CurrentScaleFactor;   // Y方向の反転はcreateBulletInstanceで行う
            BulletInfos.bulled_maxSpeed = (BaseInfo.bulled_maxSpeed || 10000) * this.CurrentScaleFactor;
            
            const sizeMultiplier = BaseInfo.bulled_size_mag || 1.0;
            BulletInfos.bullet_width = (BaseInfo.bullet_width || 5) * sizeMultiplier * this.CurrentScaleFactor;
            BulletInfos.bullet_height = (BaseInfo.bullet_height || 5) * sizeMultiplier * this.CurrentScaleFactor;
            BulletInfos.sine_amplitude = (BaseInfo.sine_amplitude || 0) * this.CurrentScaleFactor;
        };

        scalebulletProperties(this.MainBulletInfo, main_bulled_info_list, this.MBulletKey);
        scalebulletProperties(this.SubBulletInfo, sub_bulled_info_list, this.SBulletKey);
    }

    /**
 	 * 移動を行う
     * @param {number} Keys :入力情報
     * @param {number} DeltaTime :経過時間
	 */
    move(InputState, DeltaTime) {
        if (this.InvincibleTimer > 0) {
            this.InvincibleTimer = Math.max(0, this.InvincibleTimer - (DeltaTime || 0));
        }

        // 入力が何かあったときのみ動作する
        if(InputState){
            this.dx = 0;
            this.dy = 0;
            let isAnalogStick = false; // アナログスティックによる移動かどうかのフラグ
            this.IsSlowMoving = false;
            if (this.HitPointImage) this.HitPointImage.visible = false;
            if (this.SlowMagicCircle) this.SlowMagicCircle.visible = false;
            // --- 2. 入力ソースから移動ベクトル(dx, dy)を決定 (ゲームパッド優先) ---
            if (InputState.gamepad) {
                const pad = InputState.gamepad;
                const DEAD_ZONE = 0.25; // アナログスティックの遊び（デッドゾーン）

                // 左アナログスティックの入力を確認
                const stickX = pad.axes[0] || 0;
                const stickY = pad.axes[1] || 0;

                // デッドゾーンを超えた入力があるかチェック
                if (Math.abs(stickX) > DEAD_ZONE || Math.abs(stickY) > DEAD_ZONE) {
                    this.dx = stickX;
                    this.dy = stickY;
                    isAnalogStick = true;
                } else {
                    // スティック入力がない場合はD-Pad(十字キー)を確認
                    if (pad.dpad.up) this.dy = -1;
                    else if (pad.dpad.down) this.dy = 1;
                    
                    if (pad.dpad.left) this.dx = -1;
                    else if (pad.dpad.right) this.dx = 1;
                }
            }
            
            // ゲームパッドの入力がなければキーボードを確認
            // (this.dxとthis.dyが両方0の場合のみ)
            if (this.dx === 0 && this.dy === 0) {
                const keys = InputState.keys;
                if (keys.has('ArrowUp')) this.dy = -this.MoveLengthY;
                else if (keys.has('ArrowDown')) this.dy = this.MoveLengthY;

                if (keys.has('ArrowLeft')) this.dx = -this.MoveLengthX;
                else if (keys.has('ArrowRight')) this.dx = this.MoveLengthX;
            }

            // --- 3. 低速移動の判定 ---
            let currentSpeed = this.NowSpeed;
            // InputManagerはevent.codeを格納するため、'KeyZ'で判定
            const isSlowMoveKeyboard = InputState.keys.has('KeyZ');
            // ゲームパッドのボタン（例：左トリガー B6）でも低速移動を可能にする
            const isSlowMoveGamepad = InputState.gamepad?.buttons[6]?.pressed; 

            if (isSlowMoveKeyboard || isSlowMoveGamepad) {
                currentSpeed = this.NowSpeed * this.SlowMoveFactor;
                this.IsSlowMoving = true;
                if (this.HitPointImage) this.HitPointImage.visible = true;
                if (this.SlowMagicCircle) this.SlowMagicCircle.visible = true;
            }

            // --- 4. 移動量の計算と座標の更新 ---
            const magnitude = Math.sqrt(this.dx * this.dx + this.dy * this.dy);
            if (magnitude > 0) {
                let moveFactor = 1.0;
                // アナログスティックの場合、傾きの大きさを移動量に反映させる（最大1.0）
                if (isAnalogStick) {
                    moveFactor = Math.min(magnitude, 1.0);
                }
                
                // 移動ベクトルを正規化し、移動係数と速度を乗算して座標を更新
                this.x += (this.dx / magnitude) * moveFactor * currentSpeed * DeltaTime;
                this.y += (this.dy / magnitude) * moveFactor * currentSpeed * DeltaTime;
            }

            // --- 5. 座標をプレイエリア内に収める ---
            this.IsAreaIn();
        }
    }

    /**
 	 * 弾の作成を行う
     * @param {number} InputCurrentState :現在のキーの入力情報
     * @param {number} PlayerBulletInstances :プレイヤーの放出した弾の配列
     * @param {number} EnemyInstance :敵エネミーの情報
     * @param {number} BulletInfo :弾 の情報
     * @param {number} DeltaTime :現在の経過時間
     * @param {number} NowWaitTime :現在のクール時間タイマ
     * @return {number} 現在のクールタイム時間
	 */
    createBulletInstance(InputCurrentState, PlayerBulletInstances, EnemyInstance, BulletInfo, DeltaTime, NowWaitTime)
    {

        // 球のクールタイム計算
        if (NowWaitTime > 0) { // クールダウン中かチェック
            NowWaitTime -= DeltaTime; // クールダウンタイマーを減算
            if (NowWaitTime < 0) NowWaitTime = 0;
            return NowWaitTime;
        }

        // 弾が出る基準点の中心を計算する
        const StartDrawX = this.x;
        const StartDrawY = this.y;
        
        // 各角度を計算する
        // OneThingの角度を計算する

        function getonethingangle(BulletNumber, SettingFullAngle) {
            if (BulletNumber <= 1) {
                return { OneThingPointRadius: 0, StartAngle: 90 };
            }
            const OneThingPointRadius = SettingFullAngle / (BulletNumber - 1);
            const StartAngle = 90 - ((BulletNumber - 1) / 2) * OneThingPointRadius;
            return { OneThingPointRadius, StartAngle };
        }

        // メインの弾から計算する
        const BulletNumber =  BulletInfo.bullet_number;
        // 半径(低速モード時は倍率をかける)
        const IsSlowMove = (InputCurrentState)
            ? (InputCurrentState.keys.has('KeyZ') || Boolean(InputCurrentState.gamepad?.buttons[6]?.pressed))
            : false;
        const BulletPointRadius =  BulletInfo.bullet_pointRadius * (IsSlowMove ? BulletInfo.z_bullet_pointRadius_mag : 1.0);
        // 一射の角度を計算(ここ再確認)
        const BulletPointAngleFull = BulletInfo.bullet_pointAngle;
        const ResultPointAngle = getonethingangle(BulletNumber, BulletPointAngleFull);
        const OneStepBulletPointAngle = ResultPointAngle.OneThingPointRadius;
        // 最初に書く角度
        const StartPointAngleNumber = ResultPointAngle.StartAngle;

        // 打ち出し角度
        // 打ち出し角度により，横方向の速度を変更する必要がある
        // 基本位置と計算は同じ
        // 一射の角度を計算(ここ再確認)(低速モード時は倍率をかける)
        const ShotBulletAngleFull = BulletInfo.Bullet_Angle * (IsSlowMove ? BulletInfo.z_bullet_angle_mag : 1.0);
        const ResultShotAngle = getonethingangle(BulletNumber, ShotBulletAngleFull);


        const ShotOneStepBulletAngle = ResultShotAngle.OneThingPointRadius;
        // 最初に書く角度
        const ShotStartAngleNumber = ResultShotAngle.StartAngle;


        // 弾の個数をだけ作成
        for (let i = 0; i < BulletNumber; i++){
            // 打ち出し位置を計算する
            const PointAngleDeg = StartPointAngleNumber + i * OneStepBulletPointAngle;
            const PointAngleRad = PointAngleDeg * Math.PI / 180;
            const StartShiftPosX = BulletPointRadius * Math.cos(PointAngleRad);
            const StartShiftPosY = BulletPointRadius * Math.sin(PointAngleRad);
            const StartPointX = StartDrawX + StartShiftPosX;
            const StartPointY = StartDrawY + StartShiftPosY;

            const ShotAngleDeg = ShotStartAngleNumber + i * ShotOneStepBulletAngle;
            const ShotAngleRad = ShotAngleDeg * Math.PI / 180;
            const ShiftShotXspped = BulletInfo.x_speed + BulletInfo.y_speed * Math.cos(ShotAngleRad);
            const ShiftShotYspeed = -BulletInfo.y_speed * Math.sin(ShotAngleRad);
            const ShiftShotXaccelX = BulletInfo.accel_x + BulletInfo.accel_y * Math.cos(ShotAngleRad);
            const ShiftShotYaccelY = -BulletInfo.accel_y * Math.sin(ShotAngleRad);
            const ShiftShotXjeakX = BulletInfo.jeak_x + BulletInfo.jeak_y * Math.cos(ShotAngleRad);
            const ShiftShotYjeakY = -BulletInfo.jeak_y * Math.sin(ShotAngleRad);
            
            // 上記処理を加速度，加加速度にも行う
            
             // 1. 分割代入を使い、BulletInfoからプロパティを抽出・リネームする
            const {
                ball_image_key: BulletImageKey, // ball_image_key を BulletImageKey にリネーム
                ball_shape: shape,               // ball_shape を shape にリネーム
                bullet_width: width,             // ...以下同様
                bullet_height: height,
                bulled_life: life,
                bulled_maxSpeed: maxSpeed,
                // リネーム不要なプロパティや、後で計算に使うプロパティも抽出
                orientation,
                color,
                damage,
                sine_wave_enabled,
                sine_amplitude,
                sine_angular_frequency,
                sine_phase_offset,
                sine_axis = "x", // デフォルト値もここで設定可能
                sine_decay_rate,
            } = BulletInfo;

            // 2. 抽出したプロパティと計算結果を結合してbulletOptionsを生成する
            const bulletOptions = {
                // 抽出・リネームしたプロパティをまとめる
                ...{ BulletImageKey, shape, width, height, life, maxSpeed, orientation, color, damage, sine_wave_enabled, sine_amplitude, sine_angular_frequency, sine_phase_offset, sine_axis, sine_decay_rate },
                
                // 動的に計算される値や、外部から設定する値を設定
                vx: ShiftShotXspped,
                vy: ShiftShotYspeed,
                ax: ShiftShotXaccelX,
                ay: ShiftShotYaccelY,
                jx: ShiftShotXjeakX,
                jy: ShiftShotYjeakY,
                
                target: EnemyInstance,
                trackingStrength: this.trackingStrengthPower,
                globalAlpha: 0.55,
                isPlayerBullet: true,
                bulletStyle: (BulletInfo === this.MainBulletInfo) ? 'player_main' : 'player_sub',
            };

            // 作ったインスタンスをpushする
            PlayerBulletInstances.push(new Bullet( this.CharacterContainer, StartPointX, StartPointY, bulletOptions));
        }

        return BulletInfo.rate; // クールダウン再セット
    }
    
    /**
 	 * 弾の発射を行う
     * @param {number} InputCurrentState :現在のキーの入力情報
     * @param {number} PlayerBulletInstances :プレイヤーの放出した弾の配列
     * @param {number} EnemyInstance :敵エネミーの情報
     * @param {number} DeltaTime :現在の経過時間
	 */
    _shoot(InputCurrentState, PlayerBulletInstances, EnemyInstance, DeltaTime) {
        // 大体はこちらで設計可能

       
        this.MainBulletWaitTime = this.createBulletInstance(InputCurrentState, PlayerBulletInstances, EnemyInstance, this.MainBulletInfo, DeltaTime, this.MainBulletWaitTime);
            
        // サブに対して処理を行う
        this.SubBulletWaitTime = this.createBulletInstance(InputCurrentState, PlayerBulletInstances, EnemyInstance, this.SubBulletInfo, DeltaTime, this.SubBulletWaitTime);
                
    }

    /**
 	 * スキルの発動を行う
	 */
    _skillrun()
    {
        // 中身は各クラスで作成する
    }

    /**
 	 * スキル1の発動を行う
	 */
    _skillrun1()
    {
        // 中身は各クラスで作成する
    }

    /**
 	 * スキル2の発動を行う
	 */
    _skillrun2()
    {
        // 中身は各クラスで作成する
    }

    /**
 	 * パッシブスキルの発動
	 */
    _passiveskillrun()
    {

    } 

    /**
 	 * ULTを発動する
	 */
    _playULT(){
        
    }

    /**
 	 * キャラクター情報を取得する
	 */
    _getplayerinfo()
    {
        // キャラクター情報を取得する
        // 中身は各クラスで作成する
    }

    // trueならスキルが有効
    /**
 	 * キャラクター情報を取得する
     * @param {SkillTypeEnum} skilltypekey-スキル情報
     * @return true:あり，false:無し
	 */
    isvalidskill(skilltypekey){
        return (skilltypekey !== SkillTypeEnum.NONE);
    }

	/**
	 * キャラが描画範囲内にあるように調整をする
	 */
   IsAreaIn() {
    const halfWidth = this.CharacterImage.width / 2;
    const halfHeight = this.CharacterImage.height / 2;

    // 正しいX座標の境界（左端と右端）を計算
    const minX = this.StartAreaX + halfWidth;
    const maxX = this.StartAreaX + this.NowPlayAreaWidth - halfWidth;

    // 正しいY座標の境界（上端と下端）を計算
    const minY = this.StartAreaY + halfHeight;
    const maxY = this.StartAreaY + this.NowPlayAreaHeight - halfHeight;

    // プレイヤーの座標(this.x, this.y)を、計算した境界内に収める
    this.x = Math.max(minX, Math.min(this.x, maxX));
    this.y = Math.max(minY, Math.min(this.y, maxY));
    }

    /**
     * 画像を読み込み、PixiJSテクスチャを準備する関数
     */
    async LoadScreenAssetsForPixi() {
        // この処理は非同期で行われる
        this.ScreenImages = [];
        this.ScreenImages.push(this.AvatorImageKey);
        this.ScreenImages.push(this.HitPointImageKey);
        this.ScreenTextures=[];

        const FrameKeysToLoad = this.ScreenImages.filter(key => ImageAssetPaths[key]);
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
 	 * キャラクターの画像を当たり判定の座標軸と一致させる
	 */
    DrawPlayerImage() {
        if (this.NowHP <= 0 || !this.CharacterImage) return;
        const now = Date.now();
        // 描画を反映
        this.CharacterImage.x = this.x;
        this.CharacterImage.y = this.y;
        if (this.HitPointImage) {
            this.HitPointImage.x = this.x;
            this.HitPointImage.y = this.y;
        }
        if (this.SlowMagicCircle) {
            this.SlowMagicCircle.x = this.x;
            this.SlowMagicCircle.y = this.y;
            this.SlowMagicCircle.rotation = now * 0.0025;
        }
        if (this.UltBarrierSprite) {
            this.UltBarrierSprite.x = this.x;
            this.UltBarrierSprite.y = this.y;
            this.UltBarrierSprite.visible = this.WakeUpULT;
            if (this.WakeUpULT) {
                this.UltBarrierSprite.rotation = -now * 0.003;
                const pulse = 1.0 + 0.08 * Math.sin(now * 0.015);
                const baseBarrierSize = this.CharacterImage.width * 2.3;
                this.UltBarrierSprite.width = baseBarrierSize * pulse;
                this.UltBarrierSprite.height = baseBarrierSize * pulse;
            }
        }

        // ULT（無敵）時間中または被弾無敵時間中の明滅演出
        if (this.WakeUpULT || this.InvincibleTimer > 0) {
            this.CharacterImage.alpha = 0.45 + 0.4 * Math.sin(now * 0.025);
        } else {
            this.CharacterImage.alpha = 1.0;
        }
    }

    Destroy() {
        for (const sp of [this.HitPointImage, this.SlowMagicCircle, this.UltBarrierSprite]) {
            if (sp && !sp.destroyed) {
                if (sp.parent && !sp.parent.destroyed) sp.parent.removeChild(sp);
                sp.destroy();
            }
        }
        this.HitPointImage = null;
        this.SlowMagicCircle = null;
        this.UltBarrierSprite = null;
        if (this.CharacterContainer && !this.CharacterContainer.destroyed) {
            this.CharacterContainer.destroy({ children: true });
        }
        this.CharacterContainer = null;
    }
}