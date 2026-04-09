import Phaser from 'phaser';
import { PLANT_CONFIG } from '../config/gameConfig';
import { GameScene } from '../scenes/GameScene';
import { Projectile } from './Projectile';

export class Plant extends Phaser.GameObjects.Image {
  public scene: GameScene;
  public plantType: string;
  public row: number;
  public col: number;
  public health: number;
  public maxHealth: number;
  
  private config: typeof PLANT_CONFIG[string];
  private lastFireTime: number = 0;
  private lastSunTime: number = 0;
  private isArmed: boolean = false;
  private armTimer: Phaser.Time.TimerEvent | null = null;
  private healthBar: Phaser.GameObjects.Graphics | null = null;
  private baseX: number;
  private baseY: number;
  private animTimer: number = 0;
  private isDead: boolean = false;
  private lastHealthForBar: number = -1; // 用于检测血量是否变化

  constructor(scene: GameScene, x: number, y: number, plantType: string, row: number, col: number) {
    super(scene, x, y, plantType);
    
    this.scene = scene;
    this.plantType = plantType;
    this.row = row;
    this.col = col;
    this.config = PLANT_CONFIG[plantType];
    this.health = this.config.health;
    this.maxHealth = this.config.health;
    this.baseX = x;
    this.baseY = y;
    
    scene.add.existing(this);
    this.setScale(1);
    this.setOrigin(0.5, 0.5);
    
    scene.physics.add.existing(this);
    (this.body as Phaser.Physics.Arcade.Body).setImmovable(true);
    
    this.initSpecialPlant();
    this.createHealthBar();
  }

  private initSpecialPlant(): void {
    switch (this.plantType) {
      case 'potatomine':
        this.setAlpha(0.5);
        this.armTimer = this.scene.time.delayedCall(this.config.armTime || 14000, () => {
          if (!this.isDead && this.active) {
            this.isArmed = true;
            this.setAlpha(1);
          }
          this.armTimer = null;
        });
        break;
        
      case 'cherrybomb':
        this.scene.time.delayedCall(800, () => {
          if (!this.isDead && this.active) {
            this.explode();
          }
        });
        break;
        
      case 'jalapeno':
        this.scene.time.delayedCall(800, () => {
          if (!this.isDead && this.active) {
            this.rowExplosion();
          }
        });
        break;
    }
  }

  private createHealthBar(): void {
    this.healthBar = this.scene.add.graphics();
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
    const barY = this.y - 38;
    
    this.healthBar.fillStyle(0x000000, 0.5);
    this.healthBar.fillRect(barX, barY, width, height);
    
    const healthPercent = Math.max(0, this.health / this.maxHealth);
    const color = healthPercent > 0.5 ? 0x00FF00 : healthPercent > 0.25 ? 0xFFFF00 : 0xFF0000;
    this.healthBar.fillStyle(color, 1);
    this.healthBar.fillRect(barX + 1, barY + 1, (width - 2) * healthPercent, height - 2);
  }

  update(time: number, delta: number): void {
    if (!this.active || this.isDead) return;
    
    this.animTimer += delta;
    
    switch (this.plantType) {
      case 'sunflower':
        this.x = this.baseX + Math.sin(this.animTimer * 0.003) * 2;
        this.y = this.baseY + Math.sin(this.animTimer * 0.005) * 1;
        this.updateSunflower(time);
        break;
        
      case 'peashooter':
      case 'repeater':
      case 'snowpea':
        this.x = this.baseX + Math.sin(this.animTimer * 0.002) * 1;
        this.updateShooter(time);
        break;
        
      case 'potatomine':
        if (this.isArmed) {
          this.x = this.baseX + Math.sin(this.animTimer * 0.01) * 1;
        }
        this.updatePotatoMine();
        break;
        
      default:
        this.y = this.baseY + Math.sin(this.animTimer * 0.002) * 1;
    }
    
    this.updateHealthBar();
  }

  private updateSunflower(time: number): void {
    if (this.isDead) return;
    if (time - this.lastSunTime >= (this.config.sunInterval || 24000)) {
      this.lastSunTime = time;
      this.scene.createSunAtPosition(this.x, this.y - 10);
    }
  }

  private updateShooter(time: number): void {
    if (this.isDead) return;
    
    const zombiesInRow = this.scene.getZombiesInRow(this.row);
    const hasZombieAhead = zombiesInRow.some(z => z.active && z.x > this.x);
    
    if (hasZombieAhead && time - this.lastFireTime >= (this.config.fireRate || 1500)) {
      this.lastFireTime = time;
      this.fire();
    }
  }

  private fire(): void {
    if (this.isDead) return;
    
    // 限制同时存在的子弹数量，防止性能问题
    if (this.scene.projectiles.getLength() > 100) return;
    
    const shotsPerFire = this.config.shotsPerFire || 1;
    const isIce = this.plantType === 'snowpea';
    
    for (let i = 0; i < shotsPerFire; i++) {
      this.scene.time.delayedCall(i * 150, () => {
        if (this.isDead || !this.active) return;
        if (this.scene.projectiles.getLength() > 100) return;
        
        const projectile = new Projectile(
          this.scene,
          this.x + 25,
          this.y - 5,
          this.config.damage || 20,
          isIce,
          isIce ? (this.config.slowEffect || 0.5) : 0
        );
        this.scene.projectiles.add(projectile);
      });
    }
  }

  private updatePotatoMine(): void {
    if (!this.isArmed || this.isDead) return;
    
    const zombies = this.scene.getZombiesInRow(this.row);
    for (const zombie of zombies) {
      if (zombie.active && Math.abs(zombie.x - this.x) < 35) {
        this.explode();
        break;
      }
    }
  }

  private explode(): void {
    if (this.isDead) return;
    const radius = this.config.explosionRadius || 1;
    this.scene.createExplosion(this.x, this.y, radius);
    this.die();
  }

  private rowExplosion(): void {
    if (this.isDead) return;
    this.scene.createRowExplosion(this.row);
    this.die();
  }

  public takeDamage(damage: number): void {
    if (this.isDead) return;
    
    this.health -= damage;
    this.setTint(0xFF6666);
    
    // 100ms 后恢复正常颜色
    this.scene.time.delayedCall(100, () => {
      if (!this.isDead && this.active) {
        this.clearTint();
      }
    });
    
    if (this.health <= 0) {
      this.die();
    }
  }

  private die(): void {
    if (this.isDead) return;
    this.isDead = true;
    
    if (this.armTimer) {
      this.armTimer.destroy();
      this.armTimer = null;
    }
    
    if (this.healthBar) {
      this.healthBar.destroy();
      this.healthBar = null;
    }
    
    this.scene.removePlant(this.row, this.col);
    this.destroy();
  }

  destroy(fromScene?: boolean): void {
    this.isDead = true;
    
    if (this.armTimer) {
      this.armTimer.destroy();
      this.armTimer = null;
    }
    
    if (this.healthBar) {
      this.healthBar.destroy();
      this.healthBar = null;
    }
    
    super.destroy(fromScene);
  }
}
