# 游戏核心运行机制梳理

> **Workspace:** d:\code\trae\20260408-GSB\01778\Kimi-K2.5

---

## User
梳理当前游戏的核心运行机制，从入口开始，梳理游戏启动流程。再到场景切换关系：Boot、Menu、Game、GameOver，最后在梳理一下梳理植物、僵尸、阳光、子弹、波次管理之间的协作关系，要结合真实文件和真实类名来梳理，将梳理结果输出到一个 md 文档中

## Assistant
我来帮你梳理这个游戏的核心运行机制。首先让我探索项目结构，了解代码组织方式。

让我查看主要的源代码文件，了解游戏的核心机制。

现在让我查看实体类和管理器的实现：

现在我已经完整了解了游戏的代码结构。让我创建一个详细的文档来梳理游戏的核心运行机制。

我已经完成了游戏核心运行机制的梳理，并将结果输出到了文档中。

## 梳理完成

文档已保存至：`docs/GameArchitecture.md`

### 文档内容概览

**1. 游戏启动流程**
- 入口文件 `main.ts` 的配置和初始化
- Phaser 游戏实例创建过程

**2. 场景切换关系**
- 四个场景的流转图：BootScene → MenuScene → GameScene → GameOverScene
- 各场景的职责说明和切换代码示例

**3. 核心实体类协作关系**
- **Plant** (植物)：8种植物的行为逻辑和特殊机制
- **Zombie** (僵尸)：5种僵尸的属性和状态管理
- **Sun** (阳光)：产生、收集和消失机制
- **Projectile** (子弹)：飞行轨迹和碰撞处理

**4. 波次管理系统**
- WaveManager 的8波配置和生成流程

**5. 核心协作关系详解**
- 植物与僵尸的交互流程图
- 阳光经济系统流向图
- 游戏主循环 update 流程
- 碰撞检测系统
- 5行9列网格系统

**6. 配置系统**
- `gameConfig.ts` 中的植物和僵尸配置参数

**7. 关键设计模式**
- 组件模式、观察者模式、对象池模式、状态机模式

**8. 性能优化点**
- 僵尸行缓存、数量限制、血条优化等5个优化策略

## User
代码中始终使用的时 new + destroy()，没有用到对象池模式

## Assistant
你说得对，我重新审视了代码，确实没有使用对象池模式。代码中都是直接使用 `new` 创建对象，然后调用 `destroy()` 销毁。让我更新文档来修正这个错误。

文档已更新，修正了关于对象池模式的错误描述。

**修改说明：**

原文中提到的"对象池模式"是不准确的。实际上代码中使用的是：

1. **`new` 创建对象** - 所有实体（Plant、Zombie、Sun、Projectile）都通过 `new` 直接实例化
   ```typescript
   const plant = new Plant(this, x, y, plantType, row, col);
   const zombie = new Zombie(this, x, y, type, row);
   const sun = new Sun(this, x, y, isFalling);
   const projectile = new Projectile(this, x, y, damage, isIce, slowEffect);
   ```

2. **`destroy()` 销毁对象** - 实体生命周期结束时调用
   ```typescript
   projectile.destroy();
   sun.destroy();
   // Plant 和 Zombie 在 die() 中调用 destroy()
   ```

3. **Phaser.GameObjects.Group 的作用** - 仅作为容器管理实体的集合，提供 `getChildren()`、`add()`、`clear()` 等方法，**不涉及对象的复用**

这种模式在实体频繁创建销毁的场景下会产生较多的内存分配和垃圾回收压力，是一个可以优化的点。

