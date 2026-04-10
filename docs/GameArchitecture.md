# 植物大战僵尸 - 核心运行机制梳理

## 一、游戏启动流程

### 1. 入口文件 [main.ts](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/main.ts)

```typescript
// 游戏配置
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,           // 自动选择渲染器
  width: GAME_CONFIG.width,    // 900
  height: GAME_CONFIG.height,  // 600
  parent: 'game-container',
  backgroundColor: '#87CEEB',
  scene: [BootScene, MenuScene, GameScene, GameOverScene],  // 场景注册顺序
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },  // 无重力
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

new Phaser.Game(config);
```

**启动流程：**
1. 创建 Phaser.Game 实例
2. 按照 scene 数组顺序，第一个场景 `BootScene` 自动启动
3. 所有场景共享同一个物理引擎实例

---

## 二、场景切换关系

### 场景流转图

```
┌─────────────┐     preload/create      ┌─────────────┐
│             │ ──────────────────────> │             │
│  BootScene  │   加载资源、生成纹理     │  MenuScene  │
│   (启动)     │                        │  (主菜单)    │
│             │ <────────────────────── │             │
└─────────────┘   返回菜单 (fadeOut)     └──────┬──────┘
       ▲                                        │
       │                                        │ 点击"开始游戏"
       │                                        ▼
       │                               ┌─────────────┐
       │                               │             │
       │                               │  GameScene  │
       │                               │  (游戏主场景) │
       │                               │             │
       │                               └──────┬──────┘
       │                                      │
       │              游戏结束                 │
       │         (胜利/失败)                  │
       │              │                       │
       │              ▼                       │
       │     ┌─────────────┐                 │
       │     │             │                 │
       └─────┤ GameOverScene│ <───────────────┘
             │ (游戏结束)   │   fadeOut + start
             │             │
             └─────────────┘
```

### 各场景职责

| 场景 | 类名 | 职责 |
|------|------|------|
| 启动场景 | [BootScene](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/scenes/BootScene.ts) | 预加载资源、程序化生成所有游戏纹理、显示加载进度条 |
| 菜单场景 | [MenuScene](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/scenes/MenuScene.ts) | 显示主菜单、游戏标题、开始按钮、帮助说明 |
| 游戏场景 | [GameScene](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/scenes/GameScene.ts) | 核心游戏逻辑、实体管理、碰撞检测、游戏状态 |
| 结束场景 | [GameOverScene](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/scenes/GameOverScene.ts) | 显示胜利/失败结果、重新开始或返回菜单 |

### 场景切换代码示例

```typescript
// BootScene -> MenuScene
this.scene.start('MenuScene');

// MenuScene -> GameScene (带淡入淡出效果)
this.cameras.main.fadeOut(500, 0, 0, 0);
this.time.delayedCall(500, () => {
  this.scene.start('GameScene');
});

// GameScene -> GameOverScene
this.scene.start('GameOverScene', { isWin: true });

// GameOverScene -> MenuScene
this.scene.start('MenuScene');
```

---

## 三、核心实体类协作关系

### 实体类图

```
┌─────────────────────────────────────────────────────────────────────┐
│                           GameScene                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │   plants    │  │   zombies   │  │    suns     │  │ projectiles │ │
│  │ (Group)     │  │ (Group)     │  │ (Group)     │  │ (Group)     │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘ │
│         │                │                │                │        │
│         ▼                ▼                ▼                ▼        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │    Plant    │  │    Zombie   │  │     Sun     │  │ Projectile  │ │
│  │  (植物基类)  │  │  (僵尸基类)  │  │   (阳光)     │  │   (子弹)     │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                      WaveManager                             │   │
│  │                    (波次管理器)                               │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

### 1. 植物系统 [Plant.ts](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/entities/Plant.ts)

```typescript
export class Plant extends Phaser.GameObjects.Image {
  public scene: GameScene;
  public plantType: string;      // 植物类型
  public row: number;            // 所在行
  public col: number;            // 所在列
  public health: number;         // 当前生命值
  public maxHealth: number;      // 最大生命值
  
  // 不同植物的特有逻辑
  update(time: number, delta: number): void {
    switch (this.plantType) {
      case 'sunflower':
        this.updateSunflower(time);    // 定时产生阳光
        break;
      case 'peashooter':
      case 'repeater':
      case 'snowpea':
        this.updateShooter(time);      // 检测僵尸并射击
        break;
      case 'potatomine':
        this.updatePotatoMine();       // 检测接触爆炸
        break;
    }
  }
}
```

**植物类型与行为：**

| 植物 | 类型ID | 核心行为 | 特殊机制 |
|------|--------|----------|----------|
| 向日葵 | sunflower | 每24秒产生25阳光 | 无攻击能力 |
| 豌豆射手 | peashooter | 检测同行僵尸，每1.5秒发射1颗豌豆 | 基础攻击单位 |
| 双发射手 | repeater | 每次发射2颗豌豆 | shotsPerFire=2 |
| 寒冰射手 | snowpea | 发射冰豌豆，附带50%减速 | slowEffect=0.5 |
| 坚果墙 | wallnut | 高血量阻挡僵尸 | health=4000 |
| 土豆雷 | potatomine | 14秒武装后，接触僵尸爆炸 | armTime=14000ms |
| 樱桃炸弹 | cherrybomb | 放置0.8秒后3x3范围爆炸 | explosionRadius=1 |
| 火爆辣椒 | jalapeno | 放置0.8秒后整行爆炸 | rowExplosion() |

### 2. 僵尸系统 [Zombie.ts](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/entities/Zombie.ts)

```typescript
export class Zombie extends Phaser.GameObjects.Image {
  public scene: GameScene;
  public zombieType: string;     // 僵尸类型
  public row: number;            // 所在行
  public health: number;         // 生命值
  public speed: number;          // 移动速度
  public damage: number;         // 攻击力
  
  private isEating: boolean = false;      // 是否正在吃植物
  private slowMultiplier: number = 1;     // 减速倍率
  private isEnraged: boolean = false;     // 是否狂暴(报纸僵尸)
  
  update(_time: number, delta: number): void {
    // 行走动画
    const walkBob = Math.sin(this.animTimer * 0.008) * 2;
    this.y = this.baseY + walkBob;
    
    if (this.isEating) {
      // 检查目标植物是否还存在
      return;
    }
    
    // 移动 (考虑减速效果)
    const actualSpeed = this.speed * this.slowMultiplier * (delta / 1000);
    this.x -= actualSpeed;
    
    // 检测与植物碰撞
    this.checkPlantCollision();
  }
}
```

**僵尸类型属性：**

| 僵尸 | 类型ID | 生命值 | 速度 | 特殊机制 |
|------|--------|--------|------|----------|
| 普通僵尸 | normal | 100 | 15 | 无 |
| 路障僵尸 | conehead | 200 | 15 | 更高血量 |
| 铁桶僵尸 | buckethead | 400 | 15 | 最高血量 |
| 报纸僵尸 | newspaper | 150 | 15 | 血量<100时狂暴，速度翻倍 |
| 旗帜僵尸 | flag | 100 | 18 | 速度稍快 |

### 3. 阳光系统 [Sun.ts](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/entities/Sun.ts)

```typescript
export class Sun extends Phaser.GameObjects.Image {
  private targetY: number = 0;       // 下落目标位置
  private isFalling: boolean;        // 是否正在下落
  private lifetime: number = 10000;  // 存在时间10秒
  
  update(time: number, _delta: number): void {
    // 下落逻辑
    if (this.isFalling && !this.hasLanded) {
      this.y += 1.5;
    }
    
    // 浮动动画
    if (this.hasLanded) {
      this.y = this.originalY + Math.sin(this.floatTimer) * 3;
    }
    
    // 超时闪烁和消失
    if (elapsed > this.lifetime - 2000) {
      // 闪烁警告
    }
    if (elapsed > this.lifetime) {
      this.destroy();
    }
  }
  
  private collect(): void {
    // 飞向阳光计数器动画
    // 增加25阳光
    this.scene.updateSunCount(25);
  }
}
```

**阳光产生来源：**
1. **自然掉落**：每10秒从天空随机位置掉落
2. **向日葵产出**：每24秒产生一次，从向日葵位置生成

### 4. 子弹系统 [Projectile.ts](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/entities/Projectile.ts)

```typescript
export class Projectile extends Phaser.GameObjects.Image {
  public damage: number;        // 伤害值
  public slowEffect: number;    // 减速效果(冰豌豆)
  private speed: number = 350;  // 飞行速度
  
  update(_time: number, delta: number): void {
    // 正弦波飞行轨迹
    this.flyTimer += delta * 0.01;
    this.y = this.baseY + Math.sin(this.flyTimer) * 2;
    
    // 超出屏幕销毁
    if (this.x > GAME_CONFIG.width + 50) {
      this.destroy();
    }
  }
}
```

**子弹类型：**
- **普通豌豆**：绿色，damage=20
- **冰豌豆**：蓝色，damage=20，slowEffect=0.5(50%减速)

---

## 四、波次管理系统 [WaveManager.ts](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/managers/WaveManager.ts)

### 波次配置

```typescript
private waves: WaveConfig[] = [
  { zombies: [{ type: 'normal', count: 2 }], spawnInterval: 12000 },      // 第1波
  { zombies: [{ type: 'normal', count: 3 }], spawnInterval: 10000 },      // 第2波
  { zombies: [{ type: 'normal', count: 2 }, { type: 'conehead', count: 1 }], spawnInterval: 10000 },
  // ... 共8波
  { zombies: [{ type: 'flag', count: 1 }, ...], spawnInterval: 6000 }     // 最终波
];
```

### 波次管理流程

```
startWaves()
    │
    ▼
startNextWave() ──> 显示波次提示 ──> 构建生成队列 ──> 打乱顺序
    │
    ▼
spawnNext() ──> 从队列取出一个僵尸 ──> scene.spawnZombie()
    │
    │ (定时器循环)
    ▼
[队列空?] ──否──> 继续spawnNext()
    │是
    ▼
update()检测 ──> 所有僵尸死亡? ──是──> onWaveComplete()
    │
    ▼
[最后一波?] ──是──> gameOver(true) 胜利
    │否
    ▼
3秒后 ──> startNextWave() 下一波
```

---

## 五、核心协作关系详解

### 1. 植物与僵尸的交互

```
┌──────────┐          检测同行僵尸           ┌──────────┐
│  Shooter │ ─────────────────────────────> │  Zombie  │
│  (射手)   │  scene.getZombiesInRow(row)    │  (僵尸)   │
└────┬─────┘                                └────┬─────┘
     │                                           │
     │ fire()                                    │ takeDamage()
     │                                           │
     ▼                                           ▼
┌──────────┐         物理碰撞检测               ┌──────────┐
│Projectile│ <───────────────────────────────> │  Zombie  │
│  (子弹)   │  physics.add.overlap()            │  (受伤)   │
└──────────┘                                    └────┬─────┘
                                                    │
                                                    │ 检测碰撞
                                                    ▼
                                             ┌──────────┐
                                             │  Plant   │
                                             │ startEating()
                                             └──────────┘
```

### 2. 阳光经济系统

```
┌─────────────────────────────────────────────────────────────┐
│                        阳光流向                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   自然掉落 ──────┐                                          │
│   (10秒/次)     │                                          │
│                  ▼                                          │
│   向日葵产出 ──> Sun ──> 点击收集 ──> GameScene.sunCount    │
│   (24秒/次)     (阳光)   (+25阳光)     (阳光计数器)          │
│                              │                              │
│                              ▼                              │
│                        种植植物消耗                          │
│                        (-cost阳光)                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 3. 游戏主循环 update 流程

```typescript
// GameScene.update(time, delta)
update(time: number, delta: number): void {
  if (this.isGameOver) return;
  
  // 1. 刷新僵尸行缓存(每100ms)
  if (time - this.zombieRowCacheTime > this.CACHE_DURATION) {
    this.refreshZombieRowCache();
  }
  
  // 2. 更新所有植物
  for (const plant of this.plants.getChildren()) {
    (plant as Plant).update(time, delta);
  }
  
  // 3. 更新所有僵尸
  for (const zombie of this.zombies.getChildren()) {
    (zombie as Zombie).update(time, delta);
    if (zombie.x < 50) {  // 到达房屋
      this.gameOver(false);
    }
  }
  
  // 4. 更新所有阳光
  for (const sun of this.suns.getChildren()) {
    (sun as Sun).update(time, delta);
  }
  
  // 5. 更新所有子弹
  for (const proj of this.projectiles.getChildren()) {
    (proj as Projectile).update(time, delta);
  }
  
  // 6. 更新卡片冷却
  this.updateCooldowns(time);
  
  // 7. 更新波次管理器
  this.waveManager.update();
}
```

### 4. 碰撞检测系统

```typescript
// 在 GameScene.create() 中设置
private setupCollisions(): void {
  this.physics.add.overlap(
    this.projectiles,    // 子弹组
    this.zombies,        // 僵尸组
    (proj, zombie) => {
      this.onProjectileHitZombie(proj as Projectile, zombie as Zombie);
    }
  );
}

// 碰撞回调
private onProjectileHitZombie(projectile: Projectile, zombie: Zombie): void {
  zombie.takeDamage(projectile.damage);
  if (projectile.slowEffect) {
    zombie.applySlow(projectile.slowEffect);
  }
  projectile.destroy();
}
```

### 5. 网格系统

```typescript
// 5行9列的网格系统
grid: (Plant | null)[][] = [];

// 网格参数
GAME_CONFIG = {
  gridRows: 5,        // 行数
  gridCols: 9,        // 列数
  cellWidth: 80,      // 单元格宽
  cellHeight: 100,    // 单元格高
  gridOffsetX: 80,    // 网格起始X
  gridOffsetY: 100    // 网格起始Y
}

// 坐标转换
const x = GAME_CONFIG.gridOffsetX + col * GAME_CONFIG.cellWidth + GAME_CONFIG.cellWidth / 2;
const y = GAME_CONFIG.gridOffsetY + row * GAME_CONFIG.cellHeight + GAME_CONFIG.cellHeight / 2;
```

---

## 六、配置系统 [gameConfig.ts](file:///d:/code/trae/20260408-GSB/01778/Kimi-K2.5/frontend-user/src/config/gameConfig.ts)

### 植物配置

| 属性 | 说明 |
|------|------|
| name | 显示名称 |
| cost | 阳光消耗 |
| health | 生命值 |
| cooldown | 冷却时间(ms) |
| damage | 攻击力 |
| fireRate | 射击间隔(ms) |
| sunInterval | 产阳光间隔(ms) |
| slowEffect | 减速效果(0-1) |
| armTime | 武装时间(ms) |
| explosionRadius | 爆炸范围(格) |

### 僵尸配置

| 属性 | 说明 |
|------|------|
| name | 显示名称 |
| health | 生命值 |
| speed | 移动速度(像素/秒) |
| damage | 吃植物伤害/秒 |
| enrageHealth | 狂暴触发血量 |
| enrageSpeed | 狂暴后速度 |

---

## 七、关键设计模式

### 1. 组件模式
- 每个实体(植物/僵尸/子弹/阳光)都是独立的 Phaser.GameObjects.Image 子类
- 各自管理自己的状态、渲染和更新逻辑

### 2. 观察者模式
- Phaser 的 EventEmitter 用于场景切换、碰撞检测
- 定时器事件驱动游戏逻辑

### 3. Group 管理模式
- 使用 Phaser.GameObjects.Group 管理实体
- Group 仅作为容器的集合管理功能，不涉及对象池复用
- 实体通过 `new` 创建，通过 `destroy()` 销毁

### 4. 状态机模式
- 植物有不同的行为状态(射击、产阳光、爆炸等)
- 僵尸有行走、吃植物、减速、狂暴等状态

---

## 八、性能优化点

1. **僵尸行缓存**：每100ms刷新一次，避免每帧遍历所有僵尸
2. **子弹数量限制**：最多100颗子弹同时存在
3. **阳光数量限制**：最多30个阳光同时存在
4. **血条优化**：只在血量变化时重绘
5. **冷却显示优化**：每秒更新一次文字，而不是每帧
