import Phaser from 'phaser';
import { ZOMBIE_CONFIG, GAME_CONFIG } from '../config/gameConfig';
import { GameScene } from '../scenes/GameScene';
import { Plant } from './Plant';

export class Zombie extends Phaser.GameObjects.Image {
  public scene: GameScene;
  public zombieType: string;
  public row: number;
  public health: number;
  public maxHealth: number;
  public speed: number;
  public damage: number;
  
  private config: typeof ZOMBIE_CONFIG[string];
  private isEating: boolean = false;
  private targetPlant: Plant | null = null;
  private eatTimer: Phaser.Time.TimerEvent | null = null;
  private slowMultiplier: number = 1;
  private slowTimer: Phaser.Time.TimerEvent | null = null;
  private healthBar: Phaser.GameObjects.Graphics | null = null;
  private isEnraged: boolean = false;
  private animTimer: number = 0;
  private baseY: number;
  private isDead: boolean = false;
  private lastHealthForBar: number = -1;

  constructor(scene: GameScene, x: number, y: number, zombieType: string, row: number) {
    super(scene, x, y, `zombie_${zombieType}`);
    
    this.scene = scene;
    this.zombieType = zombieType;
    this.row = row;
    this.config = ZOMBIE_CONFIG[zombieType];
    this.health = this.config.health;
    this.maxHealth = this.config.health;
    this.speed = this.config.speed;
    this.damage = this.config.damage;
    this.baseY = y;
    
    scene.add.existing(this);
    this.setScale(1);
    this.setOrigin(0.5, 0.5);
    
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(40, 60);
    body.setOffset(12, 10);
    
    this.healthBar = scene.add.graphics();
  }

  private updateHealthBar(): void {
    if (!this.healthBar || !this.active || this.isDead) return;
    
    // 只在血量变化时重绘
    if (this.health === this.lastHealthForBar) return;
    this.lastHealthForBar = this.health;
    
    this.healthBar.clear();
    
    if (this.health >= this.maxHealth) return;
    
    const width = 50;
    const height = 5;
    const barX = this.x - width / 2;
    const barY = this.y - 48;
    
    this.healthBar.fillStyle(0x000000, 0.5);
    this.healthBar.fillRect(barX, barY, width, height);
    
    const healthPercent = Math.max(0, this.health / this.maxHealth);
    const color = healthPercent > 0.5 ? 0xFF5252 : healthPercent > 0.25 ? 0xFF9800 : 0x8B0000;
    this.healthBar.fillStyle(color, 1);
    this.healthBar.fillRect(barX + 1, barY + 1, (width - 2) * healthPercent, height - 2);
  }

  update(_time: number, delta: number): void {
    if (!this.active || this.isDead) return;
    
    this.updateHealthBar();
    this.animTimer += delta;
    
    const walkBob = Math.sin(this.animTimer * 0.008) * 2;
    this.y = this.baseY + walkBob;
    
    if (this.isEating) {
      // 检查目标植物是否还存在
      if (!this.targetPlant || !this.targetPlant.active) {
        this.stopEating();
      }
      return;
    }
    
    const actualSpeed = this.speed * this.slowMultiplier * (delta / 1000);
    this.x -= actualSpeed;
    
    this.checkPlantCollision();
  }

  private checkPlantCollision(): void {
    if (this.isDead) return;
    
    const col = Math.floor((this.x - GAME_CONFIG.gridOffsetX) / GAME_CONFIG.cellWidth);
    
    if (col >= 0 && col < GAME_CONFIG.gridCols) {
      const plant = this.scene.getPlantAt(this.row, col);
      
      if (plant && plant.active && Math.abs(this.x - plant.x) < 30) {
        this.startEating(plant);
      }
    }
  }

  private startEating(plant: Plant): void {
    if (this.isEating || this.isDead) return;
    
    this.isEating = true;
    this.targetPlant = plant;
    
    this.clearEatTimer();
    
    this.eatTimer = this.scene.time.addEvent({
      delay: 1000,
      callback: () => {
        if (this.isDead || !this.active) {
          this.stopEating();
          return;
        }
        if (this.targetPlant && this.targetPlant.active) {
          this.targetPlant.takeDamage(this.damage);
        } else {
          this.stopEating();
        }
      },
      loop: true
    });
  }

  private clearEatTimer(): void {
    if (this.eatTimer) {
      this.eatTimer.destroy();
      this.eatTimer = null;
    }
  }

  private clearSlowTimer(): void {
    if (this.slowTimer) {
      this.slowTimer.destroy();
      this.slowTimer = null;
    }
  }

  private stopEating(): void {
    this.isEating = false;
    this.targetPlant = null;
    this.clearEatTimer();
  }

  public takeDamage(damage: number): void {
    if (this.isDead) return;
    
    this.health -= damage;
    
    this.setTint(0xFF6666);
    
    // 100ms 后恢复正常颜色（考虑减速和狂暴状态）
    this.scene.time.delayedCall(100, () => {
      if (!this.isDead && this.active) {
        if (this.isEnraged) {
          this.setTint(0xFFAAAA);
        } else if (this.slowMultiplier < 1) {
          this.setTint(0x88CCFF);
        } else {
          this.clearTint();
        }
      }
    });
    
    if (this.zombieType === 'newspaper' && !this.isEnraged) {
      if (this.health <= (this.config.enrageHealth || 100)) {
        this.enrage();
      }
    }
    
    if (this.health <= 0) {
      this.die();
    }
  }

  private enrage(): void {
    if (this.isDead) return;
    this.isEnraged = true;
    this.speed = this.config.enrageSpeed || this.speed * 2;
    this.setTint(0xFFAAAA);
  }

  public applySlow(slowPercent: number): void {
    if (this.isDead) return;
    
    this.slowMultiplier = slowPercent;
    if (!this.isEnraged) {
      this.setTint(0x88CCFF);
    }
    
    this.clearSlowTimer();
    
    this.slowTimer = this.scene.time.delayedCall(3000, () => {
      if (!this.isDead && this.active) {
        this.slowMultiplier = 1;
        if (!this.isEnraged) {
          this.clearTint();
        }
      }
      this.slowTimer = null;
    });
  }

  private die(): void {
    if (this.isDead) return;
    this.isDead = true;
    
    this.stopEating();
    this.clearSlowTimer();
    
    if (this.healthBar) {
      this.healthBar.destroy();
      this.healthBar = null;
    }
    
    this.destroy();
  }

  destroy(fromScene?: boolean): void {
    this.isDead = true;
    this.clearEatTimer();
    this.clearSlowTimer();
    
    if (this.healthBar) {
      this.healthBar.destroy();
      this.healthBar = null;
    }
    
    super.destroy(fromScene);
  }
}
