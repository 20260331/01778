import Phaser from 'phaser';
import { GAME_CONFIG, PLANT_CONFIG } from '../config/gameConfig';
import { Plant } from '../entities/Plant';
import { Zombie } from '../entities/Zombie';
import { Sun } from '../entities/Sun';
import { Projectile } from '../entities/Projectile';
import { WaveManager } from '../managers/WaveManager';

interface PlantCard {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Image;
  icon: Phaser.GameObjects.Image;
  costText: Phaser.GameObjects.Text;
  cooldownOverlay: Phaser.GameObjects.Graphics;
  cooldownText: Phaser.GameObjects.Text;
  type: string;
  isOnCooldown: boolean;
  cooldownStartTime: number;
  cooldownDuration: number;
}

export class GameScene extends Phaser.Scene {
  public sunCount: number = 300;
  public selectedPlant: string | null = null;
  public isGameOver: boolean = false;
  
  public plants!: Phaser.GameObjects.Group;
  public zombies!: Phaser.GameObjects.Group;
  public suns!: Phaser.GameObjects.Group;
  public projectiles!: Phaser.GameObjects.Group;
  
  private sunCountText!: Phaser.GameObjects.Text;
  private plantCards: Map<string, PlantCard> = new Map();
  private grid: (Plant | null)[][] = [];
  
  // 性能优化：缓存僵尸行数据
  private zombieRowCache: Map<number, Zombie[]> = new Map();
  private zombieRowCacheTime: number = 0;
  private readonly CACHE_DURATION = 100; // 100ms 缓存
  
  private waveManager!: WaveManager;
  private sunDropTimer!: Phaser.Time.TimerEvent;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    // 重置所有状态
    this.isGameOver = false;
    this.sunCount = 300;
    this.selectedPlant = null;
    this.plantCards.clear();
    this.grid = [];
    this.zombieRowCache.clear();
    this.zombieRowCacheTime = 0;
  }

  create(): void {
    this.isGameOver = false;
    this.sunCount = 300;
    this.selectedPlant = null;
    
    this.plants = this.add.group();
    this.zombies = this.add.group();
    this.suns = this.add.group();
    this.projectiles = this.add.group();
    
    this.initGrid();
    this.createBackground();
    this.createLawn();
    this.createUI();
    
    this.waveManager = new WaveManager(this);
    this.startSunDropping();
    this.setupCollisions();
    
    // 延迟更长时间开始游戏，给玩家准备时间
    this.time.delayedCall(8000, () => {
      this.waveManager.startWaves();
    });
    
    this.cameras.main.fadeIn(500);
  }

  update(time: number, delta: number): void {
    if (this.isGameOver) return;
    
    // 刷新僵尸行缓存（每100ms）
    if (time - this.zombieRowCacheTime > this.CACHE_DURATION) {
      this.refreshZombieRowCache();
      this.zombieRowCacheTime = time;
    }
    
    // 使用 slice 创建副本，避免遍历时修改数组的问题
    const plants = this.plants.getChildren().slice();
    for (const plant of plants) {
      if (plant.active) {
        (plant as Plant).update(time, delta);
      }
    }
    
    const zombies = this.zombies.getChildren().slice();
    for (const zombie of zombies) {
      if (zombie.active) {
        (zombie as Zombie).update(time, delta);
        if ((zombie as Zombie).x < 50) {
          this.gameOver(false);
          return;
        }
      }
    }
    
    const suns = this.suns.getChildren().slice();
    for (const sun of suns) {
      if (sun.active) {
        (sun as Sun).update(time, delta);
      }
    }
    
    const projectiles = this.projectiles.getChildren().slice();
    for (const proj of projectiles) {
      if (proj.active) {
        (proj as Projectile).update(time, delta);
      }
    }
    
    // 更新冷却显示
    this.updateCooldowns(time);
    
    this.waveManager.update();
  }

  private updateCooldowns(time: number): void {
    let hasActiveCooldown = false;
    
    this.plantCards.forEach((card) => {
      if (card.isOnCooldown) {
        hasActiveCooldown = true;
        const elapsed = time - card.cooldownStartTime;
        const remaining = Math.max(0, card.cooldownDuration - elapsed);
        
        if (remaining <= 0) {
          card.isOnCooldown = false;
          card.cooldownOverlay.clear();
          card.cooldownText.setVisible(false);
        } else {
          const progress = remaining / card.cooldownDuration;
          // 每100ms更新一次显示，减少重绘频率
          const seconds = Math.ceil(remaining / 1000);
          const currentText = card.cooldownText.text;
          
          if (currentText !== seconds.toString()) {
            card.cooldownOverlay.clear();
            card.cooldownOverlay.fillStyle(0x000000, 0.7);
            card.cooldownOverlay.fillRect(-27, -37, 54, 74 * progress);
            card.cooldownText.setText(seconds.toString());
            card.cooldownText.setVisible(true);
          }
        }
      }
    });
    
    // 更新卡片可用状态
    this.plantCards.forEach((card, type) => {
      const config = PLANT_CONFIG[type];
      const canUse = this.sunCount >= config.cost && !card.isOnCooldown;
      const targetAlpha = canUse ? 1 : 0.5;
      if (card.container.alpha !== targetAlpha) {
        card.container.setAlpha(targetAlpha);
      }
    });
  }

  private initGrid(): void {
    this.grid = [];
    for (let row = 0; row < GAME_CONFIG.gridRows; row++) {
      this.grid[row] = [];
      for (let col = 0; col < GAME_CONFIG.gridCols; col++) {
        this.grid[row][col] = null;
      }
    }
  }

  private createBackground(): void {
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x87CEEB, 0x87CEEB, 0xB0E0E6, 0xB0E0E6, 1);
    sky.fillRect(0, 0, GAME_CONFIG.width, 100);
    
    this.drawHouse();
  }

  private drawHouse(): void {
    const house = this.add.graphics();
    const x = 10, y = 150;
    
    house.fillStyle(0xD2691E);
    house.fillRect(x, y, 60, 350);
    house.fillStyle(0x8B0000);
    house.fillTriangle(x - 5, y, x + 65, y, x + 30, y - 30);
    house.fillStyle(0x4A2811);
    house.fillRect(x + 20, y + 280, 25, 70);
    
    for (let i = 0; i < 3; i++) {
      house.fillStyle(0x87CEEB);
      house.fillRect(x + 15, y + 40 + i * 80, 30, 30);
      house.lineStyle(2, 0x4A2811);
      house.lineBetween(x + 30, y + 40 + i * 80, x + 30, y + 70 + i * 80);
      house.lineBetween(x + 15, y + 55 + i * 80, x + 45, y + 55 + i * 80);
    }
  }

  private createLawn(): void {
    for (let row = 0; row < GAME_CONFIG.gridRows; row++) {
      for (let col = 0; col < GAME_CONFIG.gridCols; col++) {
        const x = GAME_CONFIG.gridOffsetX + col * GAME_CONFIG.cellWidth;
        const y = GAME_CONFIG.gridOffsetY + row * GAME_CONFIG.cellHeight;
        
        const texture = (row + col) % 2 === 0 ? 'lawn_dark' : 'lawn_light';
        const cell = this.add.image(x + GAME_CONFIG.cellWidth / 2, y + GAME_CONFIG.cellHeight / 2, texture);
        
        cell.setInteractive({ useHandCursor: true });
        cell.on('pointerdown', () => this.onCellClick(row, col));
        cell.on('pointerover', () => {
          if (this.selectedPlant && !this.grid[row][col]) {
            cell.setTint(0xAAFFAA);
          }
        });
        cell.on('pointerout', () => {
          cell.clearTint();
        });
      }
    }
  }

  private createUI(): void {
    const uiBg = this.add.graphics();
    uiBg.fillStyle(0x5D4037, 0.95);
    uiBg.fillRect(0, 0, GAME_CONFIG.width, 90);
    uiBg.lineStyle(3, 0x8D6E63);
    uiBg.lineBetween(0, 90, GAME_CONFIG.width, 90);
    
    // 阳光图标和计数背景
    const sunBg = this.add.graphics();
    sunBg.fillStyle(0x3E2723, 0.8);
    sunBg.fillRoundedRect(10, 20, 130, 50, 10);
    sunBg.lineStyle(2, 0xFFCA28);
    sunBg.strokeRoundedRect(10, 20, 130, 50, 10);
    
    this.add.image(40, 45, 'sun').setScale(0.7);
    this.sunCountText = this.add.text(70, 45, this.sunCount.toString(), {
      fontSize: '26px',
      fontFamily: 'Arial Black',
      color: '#FFEB3B',
      stroke: '#000000',
      strokeThickness: 3,
      fixedWidth: 65,
      align: 'center'
    }).setOrigin(0, 0.5);
    
    this.createPlantCards();
  }

  private createPlantCards(): void {
    const plants = ['sunflower', 'peashooter', 'repeater', 'snowpea', 'wallnut', 'potatomine', 'cherrybomb', 'jalapeno'];
    const startX = 180;
    
    plants.forEach((plantType, index) => {
      const x = startX + index * 72;
      const card = this.createPlantCard(x, 45, plantType);
      this.plantCards.set(plantType, card);
    });
  }

  private createPlantCard(x: number, y: number, plantType: string): PlantCard {
    const config = PLANT_CONFIG[plantType];
    
    const container = this.add.container(x, y);
    
    // 卡片背景
    const bg = this.add.image(0, 0, 'card_bg');
    
    // 植物图标
    const icon = this.add.image(0, -10, plantType).setScale(0.75);
    
    // 费用文字（带阳光图标风格）
    const costBg = this.add.graphics();
    costBg.fillStyle(0x000000, 0.5);
    costBg.fillRoundedRect(-20, 22, 40, 18, 4);
    
    const costText = this.add.text(0, 31, config.cost.toString(), {
      fontSize: '14px',
      fontFamily: 'Arial Black',
      color: '#FFEB3B',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);
    
    // 冷却遮罩（从上往下消失）
    const cooldownOverlay = this.add.graphics();
    
    // 冷却时间文字
    const cooldownText = this.add.text(0, 0, '', {
      fontSize: '20px',
      fontFamily: 'Arial Black',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setVisible(false);
    
    container.add([bg, icon, costBg, costText, cooldownOverlay, cooldownText]);
    container.setSize(54, 74);
    container.setInteractive({ useHandCursor: true });
    
    container.on('pointerdown', () => {
      const card = this.plantCards.get(plantType)!;
      if (this.sunCount >= config.cost && !card.isOnCooldown) {
        this.selectPlant(plantType);
      }
    });
    
    container.on('pointerover', () => {
      const card = this.plantCards.get(plantType);
      if (card && this.sunCount >= config.cost && !card.isOnCooldown) {
        container.setScale(1.1);
      }
    });
    
    container.on('pointerout', () => {
      container.setScale(1);
    });
    
    return {
      container,
      bg,
      icon,
      costText,
      cooldownOverlay,
      cooldownText,
      type: plantType,
      isOnCooldown: false,
      cooldownStartTime: 0,
      cooldownDuration: config.cooldown
    };
  }

  private selectPlant(plantType: string): void {
    this.plantCards.forEach((card) => {
      card.bg.clearTint();
    });
    
    if (this.selectedPlant === plantType) {
      this.selectedPlant = null;
    } else {
      this.selectedPlant = plantType;
      const card = this.plantCards.get(plantType);
      if (card) {
        card.bg.setTint(0x88FF88);
      }
    }
  }

  private onCellClick(row: number, col: number): void {
    if (!this.selectedPlant || this.grid[row][col]) return;
    
    const config = PLANT_CONFIG[this.selectedPlant];
    const card = this.plantCards.get(this.selectedPlant);
    
    if (!card || this.sunCount < config.cost || card.isOnCooldown) return;
    
    this.updateSunCount(-config.cost);
    
    const x = GAME_CONFIG.gridOffsetX + col * GAME_CONFIG.cellWidth + GAME_CONFIG.cellWidth / 2;
    const y = GAME_CONFIG.gridOffsetY + row * GAME_CONFIG.cellHeight + GAME_CONFIG.cellHeight / 2;
    
    const plant = new Plant(this, x, y, this.selectedPlant, row, col);
    this.grid[row][col] = plant;
    this.plants.add(plant);
    
    // 启动冷却
    this.startCooldown(this.selectedPlant);
    
    // 取消选择
    card.bg.clearTint();
    this.selectedPlant = null;
  }

  private startCooldown(plantType: string): void {
    const card = this.plantCards.get(plantType);
    if (!card) return;
    
    card.isOnCooldown = true;
    card.cooldownStartTime = this.time.now;
  }

  private startSunDropping(): void {
    this.sunDropTimer = this.time.addEvent({
      delay: 10000,
      callback: () => {
        if (!this.isGameOver) {
          this.dropSun();
        }
      },
      loop: true
    });
    
    this.time.delayedCall(3000, () => {
      if (!this.isGameOver) {
        this.dropSun();
      }
    });
  }

  private dropSun(): void {
    // 限制同时存在的阳光数量
    if (this.suns.getLength() > 30) return;
    
    const x = Phaser.Math.Between(120, 780);
    const targetY = Phaser.Math.Between(150, 450);
    
    const sun = new Sun(this, x, -50, true);
    sun.setTargetY(targetY);
    this.suns.add(sun);
  }

  public createSunAtPosition(x: number, y: number): void {
    // 限制同时存在的阳光数量
    if (this.suns.getLength() > 30) return;
    
    const sun = new Sun(this, x, y - 20, false);
    sun.setTargetY(y + 30);
    this.suns.add(sun);
  }

  public updateSunCount(amount: number): void {
    this.sunCount = Math.max(0, this.sunCount + amount);
    this.sunCountText.setText(this.sunCount.toString());
  }

  private setupCollisions(): void {
    this.physics.add.overlap(
      this.projectiles,
      this.zombies,
      (proj, zombie) => {
        this.onProjectileHitZombie(proj as Projectile, zombie as Zombie);
      }
    );
  }

  private onProjectileHitZombie(projectile: Projectile, zombie: Zombie): void {
    zombie.takeDamage(projectile.damage);
    
    if (projectile.slowEffect) {
      zombie.applySlow(projectile.slowEffect);
    }
    
    projectile.destroy();
  }

  public spawnZombie(type: string, row: number): void {
    const x = GAME_CONFIG.width + 50;
    const y = GAME_CONFIG.gridOffsetY + row * GAME_CONFIG.cellHeight + GAME_CONFIG.cellHeight / 2;
    
    const zombie = new Zombie(this, x, y, type, row);
    this.zombies.add(zombie);
  }

  public removePlant(row: number, col: number): void {
    this.grid[row][col] = null;
  }

  private refreshZombieRowCache(): void {
    this.zombieRowCache.clear();
    const children = this.zombies.getChildren();
    for (let i = 0; i < children.length; i++) {
      const zombie = children[i] as Zombie;
      if (zombie.active) {
        let arr = this.zombieRowCache.get(zombie.row);
        if (!arr) {
          arr = [];
          this.zombieRowCache.set(zombie.row, arr);
        }
        arr.push(zombie);
      }
    }
  }

  public getZombiesInRow(row: number): Zombie[] {
    return this.zombieRowCache.get(row) || [];
  }

  public getPlantAt(row: number, col: number): Plant | null {
    if (row >= 0 && row < GAME_CONFIG.gridRows && col >= 0 && col < GAME_CONFIG.gridCols) {
      return this.grid[row][col];
    }
    return null;
  }

  public createExplosion(x: number, y: number, radius: number = 1): void {
    const explosion = this.add.image(x, y, 'explosion').setScale(0).setDepth(100);
    
    this.tweens.add({
      targets: explosion,
      scaleX: 1.5 * radius,
      scaleY: 1.5 * radius,
      alpha: 0,
      duration: 500,
      onComplete: () => explosion.destroy()
    });
    
    const cellWidth = GAME_CONFIG.cellWidth;
    const cellHeight = GAME_CONFIG.cellHeight;
    
    this.zombies.getChildren().forEach((z) => {
      const zombie = z as Zombie;
      const dx = Math.abs(zombie.x - x);
      const dy = Math.abs(zombie.y - y);
      
      if (dx < cellWidth * (radius + 0.5) && dy < cellHeight * (radius + 0.5)) {
        zombie.takeDamage(1800);
      }
    });
  }

  public createRowExplosion(row: number): void {
    const y = GAME_CONFIG.gridOffsetY + row * GAME_CONFIG.cellHeight + GAME_CONFIG.cellHeight / 2;
    
    // 火焰效果 - 从左到右横扫整行
    for (let i = 0; i < 12; i++) {
      const x = 50 + i * 75;
      const flame = this.add.image(x, y, 'explosion').setTint(0xFF4500).setScale(0.2).setDepth(100);
      
      this.tweens.add({
        targets: flame,
        scaleX: 1.2,
        scaleY: 1.2,
        alpha: 0,
        duration: 500,
        delay: i * 30,
        onComplete: () => flame.destroy()
      });
    }
    
    // 先收集所有该行的僵尸，避免遍历时修改数组
    const zombiesInRow: Zombie[] = [];
    this.zombies.getChildren().forEach((z) => {
      const zombie = z as Zombie;
      if (zombie.row === row && zombie.active) {
        zombiesInRow.push(zombie);
      }
    });
    
    // 对所有收集到的僵尸造成伤害
    zombiesInRow.forEach((zombie) => {
      if (zombie.active) {
        zombie.takeDamage(1800);
      }
    });
  }

  public gameOver(isWin: boolean): void {
    if (this.isGameOver) return;
    
    this.isGameOver = true;
    
    if (this.sunDropTimer) {
      this.sunDropTimer.destroy();
    }
    this.waveManager.stop();
    
    this.time.delayedCall(1000, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.cleanup();
        this.scene.start('GameOverScene', { isWin });
      });
    });
  }

  private cleanup(): void {
    // 清理所有实体
    this.plants.clear(true, true);
    this.zombies.clear(true, true);
    this.suns.clear(true, true);
    this.projectiles.clear(true, true);
    
    // 清理定时器
    if (this.sunDropTimer) {
      this.sunDropTimer.destroy();
    }
    
    // 停止所有 tweens
    this.tweens.killAll();
    
    // 清理定时事件
    this.time.removeAllEvents();
  }

  shutdown(): void {
    this.cleanup();
  }
}
