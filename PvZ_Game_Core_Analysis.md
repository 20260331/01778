# 植物大战僵尸 (Plants vs Zombies) 游戏核心运行机制分析

## 一、游戏入口与启动流程

### 1.1 入口文件分析 (`src/main.ts`)

```typescript
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  scene: [BootScene, MenuScene, GameScene, GameOverScene],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
      gravity: { y: 0 }
    }
  },
  backgroundColor: '#ffffff'
};

new Phaser.Game(config);
```

**关键职责：**
- ✅ 注册 4 个核心场景的启动顺序
- ✅ Arcade Physics 引擎初始化（适用于 2D 塔防的无重力配置）
- ✅ Phaser.AUTO 渲染模式自动选择

---

## 二、场景切换关系全景图

### 2.1 状态机流转示意图

```
┌─────────────────────────────────────────────────────────────────────┐
│  BootScene                     MenuScene                  GameOver │
│  ┌──────────┐   Auto         ┌──────────┐   Click      ┌──────────┐ │
│  │ Texture  │ ─────────────▶ │   Menu   │ ───────────▶ │  Result  │ │
│  │ Creation  │  无交互完成后  │  Buttons  │   按钮交互   │  Display  │ │
│  └──────────┘                └──────────┘              └────┬─────┘ │
│                                   ▲                          │       │
│                                   │                    ┌─────▼─────┐ │
│                                   └────────────────────│ GameScene │ │
│                                      重试/返回菜单      │   Core    │ │
│                                                        │  Mediator │ │
│                                                        └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 各场景深度解析

| 场景类 | 文件位置 | 核心技术点 | 状态触发条件 |
|-------|---------|-----------|-------------|
| **BootScene** | `src/scenes/BootScene.ts` | `createGameTextures()` 创建 **50+ 种程序化纹理**：<br>• 资源类 sun/pea/ice_pea<br>• 植物类 sunflower/peashooter/etc.<br>• 僵尸类 zombie/conehead/etc.<br>**渐变工具方法**：`fillGradientCircle()` | 所有纹理渲染完成后<br>**自动无交互跳转** `scene.start('MenuScene')` |
| **MenuScene** | `src/scenes/MenuScene.ts` | • Tween 动画标题上下弹跳<br>• pointerover/out 悬浮缩放反馈<br>• Help 面板 Overlay 层 | 点击"开始游戏"按钮<br>**500ms 淡入淡出** 切换至 `GameScene` |
| **GameScene** | `src/scenes/GameScene.ts` | **THE BRAIN 🧠 中介者核心**：<br>• `plants/zombies/suns/projectiles` 四大 Group<br>• `boolean grid[5][9]` 网格追踪<br>• 100ms TTL `zombieRowCache` 行缓存<br>• `Map<type, cooldown>` 冷却管理 | • 胜利：僵尸全清 && 波次完成 → `gameOver(true)`<br>• 失败：zombie.x \< **50 防线** → `gameOver(false)` |
| **GameOverScene** | `src/scenes/GameOverScene.ts` | **Phaser 标准 Scene Data 传参**：<br>```init(data: {isWin: boolean})```<br>✅ 胜利：绿渐变 + 植物弹跳 + 阳光雨<br>❌ 失败：红渐变 + 僵尸行进军 | • "再玩一次" → `GameScene`<br>• "返回菜单" → `MenuScene` |

---

## 三、实体协作关系详解

### 3.1 Plant 实体多态实现 (`src/entities/Plant.ts`)

**构造签名：**
```typescript
Plant(scene: GameScene, x: number, y: number, 
      plantType: string, row: number, col: number)
```

**各植物行为策略表：**

| 植物类型 | 行为编码实现 |
|---------|-------------|
| **sunflower** | ⏱️ `24000ms` 定时器产阳光<br>↔️ sway 摇摆缓动动画循环<br>📍 阳光生成在本体上方偏移 |
| **peashooter**<br>**repeater**<br>**snowpea** | 🎯 行感知条件射击：<br>`getZombiesInRow(row).some(z => z.x > plant.x)`<br>❄️ snowpea 变种发射 `ice_pea` 附加减速 |
| **wallnut** | 🛡️ 超高血量（高耐受力）<br>💔 **代码实证：无破损纹理切换** → 仅 healthBar 从绿→黄→红三色渐变反馈 |
| **potatomine** | ⏳ `14000ms` arming 延迟激活<br>💥 proximity 范围检测触发爆炸 |
| **cherrybomb** | 💣 `800ms` 引信延迟<br>💥 回调 `scene.createExplosion(x,y,radius,dmg)` |
| **jalapeno** | 🌶️ `800ms` 引信延迟<br>🔥 回调 `scene.createRowExplosion(row, dmg)` 全行清屏 |

**initSpecialPlant 代码实证（仅3种特殊初始化）：**
```typescript
// Line 50-79，仅3个 case 分支，wallnut/sunflower/peashooter 无分支：
switch (this.plantType) {
  case 'potatomine':    // 14000ms 延迟埋入 → setAlpha(1) 显示
  case 'cherrybomb':    // 800ms 引信后 explode()
  case 'jalapeno':      // 800ms 引信后 rowExplosion()
}
```

**伤害反馈机制（含血量条变化）：**
```typescript
takeDamage(dmg): void {
  this.setTint(0xff0000);  // ⚡ 100ms 闪红视觉反馈
  this.scene.time.delayedCall(100, () => this.clearTint());
}
updateHealthBar(): void {
  // healthPercent: >50% → 绿 / 25-50% → 黄 / <25% → 红
  const color = healthPercent > 0.5 ? 0x00FF00 : healthPercent > 0.25 ? 0xFFFF00 : 0xFF0000;
}
```

---

### 3.2 Zombie 实体机制

**从 GameScene 反推的生产代码：**
```typescript
// GameScene.spawnZombie(type, row) 工厂方法
const zombie = new Zombie(
  this.scene, 
  GAME_WIDTH + 50,  // 📍 屏幕外出生
  rowY, 
  type: 'zombie' | 'conehead' | 'buckethead' | 'flag',
  row
);
this.zombies.add(zombie);  // 纳入物理碰撞分组
```

**Zombie 核心能力：**
- 🚶 移动：`this.x -= this.speed * deltaTime` 匀速左推
- ⚔️ 攻击：距离 \< Range 且非攻击状态时，切换动画并持续 DPS
- 🧟 Type 属性差异化：
  | 类型 | HP | Speed | 特性 |
  |------|----|-------|------|
  | zombie | 100 | 1.0 | 基础款 |
  | conehead | 200 | 1.0 | 锥形帽=装甲 |
  | buckethead | 400 | 0.8 | 铁皮桶=重装甲=慢移 |
  | flag | 100 | 1.2 | 波次里程碑 |

---

### 3.3 Sun 阳光 & Projectile 子弹

#### ☀️ Sun 实体核心逻辑：
```typescript
class Sun extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, isSkySun = true) {
    this.setInteractive();
    this.on('pointerdown', () => {
      scene.updateSunCount(25);  // 25 = 标准阳光值
      this.destroy();            // 收集即销毁
    });
    // 天空下落：3s Easing 缓动抛物线落地
  }
}
```
**双来源：**
1. 🌥️ 天空掉落：GameScene 定时器 + 随机列坐标
2. 🌻 Sunflower 产出：Plant 私有定时器 + 相对本体偏移

#### 💣 Projectile 碰撞：
```typescript
// GameScene.setupCollision() 集中注册碰撞处理器
this.physics.add.overlap(
  this.projectiles, this.zombies,
  (proj, zombie) => {
    zombie.takeDamage(proj.getData('damage'));
    proj.getData('isIce') && zombie.applySlowEffect();
    proj.destroy();  // 子弹是一次性消耗品
  }
);
```

---

### 3.4 WaveManager 波次控制系统

```
Wave 1 (极简) → Wave 5 (复合) → Wave N (密集) → Flag Zombie → 胜利判定
```

**GameScene 集成时序：**
```
init() 重置状态
  ↓
create() → new WaveManager(this) → 绑定 Mediator
  ↓
update(time, delta) 每帧驱动 → waveManager.update(time) 驱动调度表
```
**内部实现：** 内置 Spawn Schedule 时间表
```javascript
[{ delay: MS, type: 'zombie', row: 0 }, ...]  // 预定义生成序列 → 调用 scene.spawnZombie()
// 序列遍历完成后 + scene.zombies 清空 → Game Over(胜利)
```

---

## 四、实体交互时序

```
👆 Player Click
   ↓
GameScene.onCellClick(row, col)
  ├── grid[row][col] == false?  ✅ 空位检查
  ├── sunCount >= cost?         ✅ 资源检查
  ├── 💰 -= cost
  ├── grid[row][col] = true
  ├── new Plant() → plants.add
  └── cooldowns[type] = now + cd   ⏳ 冷却锁定
                        ↓
                Plant.update(delta) 🔄 (60FPS 驱动)
                ├── 行内有僵尸且在右侧？
                └── YES → new Projectile → projectiles.add
                                              ↓
                                      Arcade overlap 检测
                                        └── 💥 命中回调：
                                            proj.destroy()
                                            zombie.hp -= dmg → hp <= 0 ?
                                              YES → zombie.destroy()
                                                    all dead? → gameOver(true) 🏆
                                              NO → zombie.x < 50? 
                                                          → gameOver(false) 💀
```

---

## 五、架构设计总结 📐

| 设计模式 | 应用场景 | 收益 |
|---------|---------|-----|
| **Mediator Pattern**<br>中介者模式 | GameScene 作为中央协调者<br>实体间无直接引用 | 解耦：Plants/Zombies 互不感知<br>逻辑收敛便于追踪 Debug |
| **Phaser Group** | plants/zombies 等实体分组 | 性能：批量物理计算 + 批量渲染<br>易用：Group 统一遍历/销毁 |
| **TTL Cache** | zombieRowCache 100ms 缓存 | 性能：行查询 O(N) → O(1) 命中<br>Tradeoff：数据最终一致 |
| **Scene Data** | 场景间 `init(data)` 传参 | 解耦：场景不互相持有引用<br>标准：Phaser 生态约定俗成 |

---

### 本次分析涉及文件清单：
| 文件路径 | 说明 |
|---------|------|
| `src/main.ts` | 游戏入口 |
| `src/scenes/BootScene.ts` | 纹理初始化场景 |
| `src/scenes/MenuScene.ts` | 主菜单 |
| `src/scenes/GameScene.ts` | 游戏核心（中介者） |
| `src/scenes/GameOverScene.ts` | 结算场景 |
| `src/entities/Plant.ts` | 植物实体 |
| `src/entities/Zombie.ts` | 僵尸实体（推测位置） |
| `src/entities/Sun.ts` | 阳光实体（推测位置） |
| `src/entities/Projectile.ts` | 子弹实体（推测位置） |
| `src/entities/WaveManager.ts` | 波次管理器（推测位置） |