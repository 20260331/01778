import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/gameConfig';
import { GameScene } from '../scenes/GameScene';

export class Projectile extends Phaser.GameObjects.Image {
  public scene: GameScene;
  public damage: number;
  public slowEffect: number;
  private speed: number = 350;
  private baseY: number;
  private flyTimer: number = 0;
  private isDestroyed: boolean = false;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    damage: number,
    isIce: boolean = false,
    slowEffect: number = 0
  ) {
    super(scene, x, y, isIce ? 'ice_pea' : 'pea');
    
    this.scene = scene;
    this.damage = damage;
    this.slowEffect = slowEffect;
    this.baseY = y;
    
    scene.add.existing(this);
    this.setScale(1);
    
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(this.speed);
    body.setSize(16, 16);
  }

  update(_time: number, delta: number): void {
    if (!this.active || this.isDestroyed) return;
    
    this.flyTimer += delta * 0.01;
    this.y = this.baseY + Math.sin(this.flyTimer) * 2;
    
    if (this.x > GAME_CONFIG.width + 50) {
      this.safeDestroy();
    }
  }

  private safeDestroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.destroy();
  }

  destroy(fromScene?: boolean): void {
    this.isDestroyed = true;
    super.destroy(fromScene);
  }
}
