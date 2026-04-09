import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const width = this.cameras.main.width;
    const _height = this.cameras.main.height;
    
    // 创建草坪背景
    this.createBackground();
    
    // 标题
    const title = this.add.text(width / 2, 120, '植物大战僵尸', {
      fontSize: '56px',
      fontFamily: 'Arial Black',
      color: '#FFD700',
      stroke: '#2d5a1b',
      strokeThickness: 8,
      shadow: {
        offsetX: 3,
        offsetY: 3,
        color: '#000000',
        blur: 5,
        fill: true
      }
    }).setOrigin(0.5);
    
    // 标题动画
    this.tweens.add({
      targets: title,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // 副标题
    this.add.text(width / 2, 180, 'Plants vs Zombies', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#90EE90',
      stroke: '#1a4a0a',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    // 开始按钮
    this.createButton(width / 2, 320, '开始游戏', () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.scene.start('GameScene');
      });
    });
    
    // 说明按钮
    this.createButton(width / 2, 400, '游戏说明', () => {
      this.showHelp();
    });
    
    // 添加装饰植物
    this.addDecorations();
    
    // 添加装饰僵尸
    this.addZombieDecorations();
    
    // 淡入效果
    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  private createBackground(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    // 天空渐变
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x87CEEB, 0x87CEEB, 0xB0E0E6, 0xB0E0E6, 1);
    sky.fillRect(0, 0, width, height / 2);
    
    // 草坪
    const lawn = this.add.graphics();
    lawn.fillGradientStyle(0x5D8C3E, 0x5D8C3E, 0x4A7A2E, 0x4A7A2E, 1);
    lawn.fillRect(0, height / 2, width, height / 2);
    
    // 房屋轮廓
    this.drawHouse(50, 200);
  }

  private drawHouse(x: number, y: number): void {
    const house = this.add.graphics();
    
    // 房屋主体
    house.fillStyle(0xD2691E);
    house.fillRect(x, y, 100, 120);
    
    // 屋顶
    house.fillStyle(0x8B0000);
    house.fillTriangle(x - 10, y, x + 110, y, x + 50, y - 50);
    
    // 门
    house.fillStyle(0x4A2811);
    house.fillRect(x + 35, y + 60, 30, 60);
    
    // 窗户
    house.fillStyle(0x87CEEB);
    house.fillRect(x + 15, y + 30, 25, 25);
    house.fillRect(x + 60, y + 30, 25, 25);
    
    // 窗户格子
    house.lineStyle(2, 0x4A2811);
    house.lineBetween(x + 27.5, y + 30, x + 27.5, y + 55);
    house.lineBetween(x + 15, y + 42.5, x + 40, y + 42.5);
    house.lineBetween(x + 72.5, y + 30, x + 72.5, y + 55);
    house.lineBetween(x + 60, y + 42.5, x + 85, y + 42.5);
  }

  private createButton(x: number, y: number, text: string, callback: () => void): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // 按钮背景
    const bg = this.add.image(0, 0, 'button');
    
    // 按钮文字
    const buttonText = this.add.text(0, 0, text, {
      fontSize: '28px',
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

  private addDecorations(): void {
    // 左侧向日葵
    const sunflower1 = this.add.image(100, 480, 'sunflower').setScale(1.5);
    this.addPlantAnimation(sunflower1);
    
    // 右侧豌豆射手
    const peashooter1 = this.add.image(800, 480, 'peashooter').setScale(1.5);
    this.addPlantAnimation(peashooter1);
    
    // 额外装饰
    const wallnut = this.add.image(200, 500, 'wallnut').setScale(1.2);
    this.addPlantAnimation(wallnut);
    
    const snowpea = this.add.image(700, 500, 'snowpea').setScale(1.2);
    this.addPlantAnimation(snowpea);
  }

  private addPlantAnimation(plant: Phaser.GameObjects.Image): void {
    this.tweens.add({
      targets: plant,
      y: plant.y - 5,
      duration: 800 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  private addZombieDecorations(): void {
    // 右边探头的僵尸
    const zombie = this.add.image(870, 400, 'zombie_normal').setScale(1.2);
    
    // 僵尸动画
    this.tweens.add({
      targets: zombie,
      x: 850,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  private showHelp(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    // 半透明背景
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
    overlay.setInteractive();
    
    // 帮助面板
    const panel = this.add.graphics();
    panel.fillStyle(0x2F4F2F, 1);
    panel.fillRoundedRect(100, 80, width - 200, height - 160, 20);
    panel.lineStyle(4, 0xDAA520);
    panel.strokeRoundedRect(100, 80, width - 200, height - 160, 20);
    
    // 标题
    this.add.text(width / 2, 120, '游戏说明', {
      fontSize: '32px',
      fontFamily: 'Arial Black',
      color: '#FFD700'
    }).setOrigin(0.5);
    
    // 说明内容
    const helpContent = [
      '🌻 点击收集阳光，用阳光种植植物',
      '🌱 将植物种在草坪上抵御僵尸入侵',
      '🎯 豌豆射手会自动攻击本行的僵尸',
      '🛡️ 坚果墙可以阻挡僵尸前进',
      '💥 樱桃炸弹和辣椒是范围攻击植物',
      '⚠️ 不要让僵尸到达房屋！',
      '',
      '植物卡片说明：',
      '向日葵(50) - 产生阳光',
      '豌豆射手(100) - 基础攻击单位',
      '寒冰射手(175) - 减速敌人',
      '坚果墙(50) - 高生命值防御'
    ];
    
    helpContent.forEach((line, index) => {
      this.add.text(width / 2, 170 + index * 30, line, {
        fontSize: '18px',
        fontFamily: 'Arial',
        color: '#FFFFFF'
      }).setOrigin(0.5);
    });
    
    // 关闭按钮
    const closeBtn = this.add.text(width / 2, height - 110, '点击任意处关闭', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#90EE90'
    }).setOrigin(0.5);
    
    // 闪烁效果
    this.tweens.add({
      targets: closeBtn,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: -1
    });
    
    // 点击关闭
    overlay.on('pointerdown', () => {
      overlay.destroy();
      panel.destroy();
      closeBtn.destroy();
      this.scene.restart();
    });
  }
}
