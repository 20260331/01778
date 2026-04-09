import Phaser from 'phaser';
import { GameScene } from '../scenes/GameScene';

export class Sun extends Phaser.GameObjects.Image {
  public scene: GameScene;
  private targetY: number = 0;
  private isFalling: boolean;
  private lifetime: number = 10000;
  private spawnTime: number;
  private isCollected: boolean = false;
  private hasLanded: boolean = false;
  private floatTimer: number = 0;
  private originalY: number = 0;
  private isDestroyed: boolean = false;

  constructor(scene: GameScene, x: number, y: number, isFalling: boolean = true) {
    super(scene, x, y, 'sun');
    
    this.scene = scene;
    this.isFalling = isFalling;
    this.spawnTime = scene.time.now;
    
    scene.add.existing(this);
    this.setScale(1);
    this.setOrigin(0.5, 0.5);
    
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => this.collect());
  }

  public setTargetY(y: number): void {
    this.targetY = y;
    this.originalY = y;
  }

  update(time: number, _delta: number): void {
    if (!this.active || this.isCollected || this.isDestroyed) return;
    
    // 下落
    if (this.isFalling && !this.hasLanded) {
      if (this.y < this.targetY) {
        this.y += 1.5;
      } else {
        this.hasLanded = true;
        this.originalY = this.y;
      }
    }
    
    // 落地后轻微上下浮动
    if (this.hasLanded || !this.isFalling) {
      this.floatTimer += 0.05;
      this.y = this.originalY + Math.sin(this.floatTimer) * 3;
    }
    
    // 超时检测
    const elapsed = time - this.spawnTime;
    if (elapsed > this.lifetime - 2000) {
      // 闪烁警告
      const flash = Math.floor(elapsed / 200) % 2 === 0;
      this.setAlpha(flash ? 1 : 0.4);
    }
    
    // 超时消失
    if (elapsed > this.lifetime) {
      this.safeDestroy();
    }
  }

  private collect(): void {
    if (this.isCollected || this.isDestroyed) return;
    this.isCollected = true;
    this.disableInteractive();
    
    // 简单的收集动画
    this.scene.tweens.add({
      targets: this,
      x: 50,
      y: 45,
      alpha: 0.5,
      duration: 300,
      ease: 'Quad.easeIn',
      onComplete: () => {
        if (!this.isDestroyed) {
          this.scene.updateSunCount(25);
          this.safeDestroy();
        }
      }
    });
  }

  private safeDestroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.destroy();
  }

  destroy(fromScene?: boolean): void {
    this.isDestroyed = true;
    this.isCollected = true;
    super.destroy(fromScene);
  }
}
