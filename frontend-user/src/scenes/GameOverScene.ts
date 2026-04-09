import Phaser from 'phaser';

export class GameOverScene extends Phaser.Scene {
  private isWin: boolean = false;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: { isWin: boolean }): void {
    this.isWin = data?.isWin ?? false;
  }

  shutdown(): void {
    this.tweens.killAll();
    this.time.removeAllEvents();
  }

  create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    // 背景
    const bg = this.add.graphics();
    if (this.isWin) {
      bg.fillGradientStyle(0x228B22, 0x228B22, 0x006400, 0x006400, 1);
    } else {
      bg.fillGradientStyle(0x8B0000, 0x8B0000, 0x4A0000, 0x4A0000, 1);
    }
    bg.fillRect(0, 0, width, height);
    
    // 结果文字
    const resultText = this.isWin ? '胜利!' : '失败...';
    const resultColor = this.isWin ? '#FFD700' : '#FF4444';
    
    const title = this.add.text(width / 2, 200, resultText, {
      fontSize: '72px',
      fontFamily: 'Arial Black',
      color: resultColor,
      stroke: '#000000',
      strokeThickness: 8,
      shadow: {
        offsetX: 4,
        offsetY: 4,
        color: '#000000',
        blur: 8,
        fill: true
      }
    }).setOrigin(0.5);
    
    // 标题动画
    this.tweens.add({
      targets: title,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // 副标题
    const subtitle = this.isWin 
      ? '你成功保卫了你的家园!' 
      : '僵尸入侵了你的房子...';
    
    this.add.text(width / 2, 280, subtitle, {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    // 装饰
    if (this.isWin) {
      // 胜利装饰：植物们
      for (let i = 0; i < 5; i++) {
        const x = 150 + i * 150;
        const plantTypes = ['sunflower', 'peashooter', 'snowpea', 'wallnut', 'cherrybomb'];
        const plant = this.add.image(x, 450, plantTypes[i]).setScale(1.5);
        
        this.tweens.add({
          targets: plant,
          y: 440,
          duration: 500 + Math.random() * 300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
      
      // 阳光飘落
      this.time.addEvent({
        delay: 500,
        callback: () => {
          const sun = this.add.image(
            Phaser.Math.Between(100, 800),
            -50,
            'sun'
          ).setScale(0.6);
          
          this.tweens.add({
            targets: sun,
            y: 650,
            x: sun.x + Phaser.Math.Between(-100, 100),
            rotation: Math.PI * 2,
            duration: 3000,
            onComplete: () => sun.destroy()
          });
        },
        repeat: 10
      });
    } else {
      // 失败装饰：僵尸们
      for (let i = 0; i < 3; i++) {
        const x = 250 + i * 200;
        const zombie = this.add.image(x, 450, 'zombie_normal').setScale(1.3);
        
        this.tweens.add({
          targets: zombie,
          x: zombie.x - 10,
          duration: 300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
    }
    
    // 重新开始按钮
    this.createButton(width / 2, 380, '再玩一次', () => {
      this.cameras.main.fadeOut(500);
      this.time.delayedCall(500, () => {
        this.scene.start('GameScene');
      });
    });
    
    // 返回菜单按钮
    this.createButton(width / 2, 460, '返回菜单', () => {
      this.cameras.main.fadeOut(500);
      this.time.delayedCall(500, () => {
        this.scene.start('MenuScene');
      });
    });
    
    // 淡入效果
    this.cameras.main.fadeIn(500);
  }

  private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // 按钮背景
    const bg = this.add.image(0, 0, 'button');
    
    // 按钮文字
    const buttonText = this.add.text(0, 0, text, {
      fontSize: '24px',
      fontFamily: 'Arial Black',
      color: '#FFFFFF',
      stroke: '#1a4a0a',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    container.add([bg, buttonText]);
    container.setSize(200, 60);
    container.setInteractive({ useHandCursor: true });
    
    // 悬停效果
    container.on('pointerover', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1.1,
        scaleY: 1.1,
        duration: 100
      });
      bg.setTint(0x90EE90);
    });
    
    container.on('pointerout', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 100
      });
      bg.clearTint();
    });
    
    container.on('pointerdown', callback);
    
    return container;
  }
}
