import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);
    
    const progressBar = this.add.graphics();
    
    const loadingText = this.add.text(width / 2, height / 2 - 50, '加载中...', {
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x4CAF50, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    this.createGameTextures();
  }

  create(): void {
    this.scene.start('MenuScene');
  }

  private createGameTextures(): void {
    this.createLawnTextures();
    this.createSunTexture();
    this.createPeaTextures();
    this.createSunflowerTexture();
    this.createPeashooterTexture();
    this.createRepeaterTexture();
    this.createSnowPeaTexture();
    this.createWallnutTexture();
    this.createPotatoMineTexture();
    this.createCherryBombTexture();
    this.createJalapenoTexture();
    this.createZombieTextures();
    this.createExplosionTexture();
    this.createUITextures();
  }

  // 辅助方法：绘制渐变圆
  private fillGradientCircle(g: Phaser.GameObjects.Graphics, cx: number, cy: number, radius: number, colorTop: number, colorBottom: number): void {
    const steps = 20;
    for (let i = steps; i >= 0; i--) {
      const ratio = i / steps;
      const r = radius * ratio;
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(colorTop),
        Phaser.Display.Color.ValueToColor(colorBottom),
        100,
        Math.floor((1 - ratio) * 100)
      );
      g.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
      g.fillCircle(cx, cy, r);
    }
  }

  // 辅助方法：绘制渐变椭圆
  private fillGradientEllipse(g: Phaser.GameObjects.Graphics, cx: number, cy: number, w: number, h: number, colorTop: number, colorBottom: number): void {
    const steps = 15;
    for (let i = steps; i >= 0; i--) {
      const ratio = i / steps;
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(colorTop),
        Phaser.Display.Color.ValueToColor(colorBottom),
        100,
        Math.floor((1 - ratio) * 100)
      );
      g.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
      g.fillEllipse(cx, cy, w * ratio, h * ratio);
    }
  }

  private createLawnTextures(): void {
    // 深色草坪 - 丰富的绿色渐变
    let g = this.make.graphics({});
    // 底色
    g.fillStyle(0x4A7C29);
    g.fillRect(0, 0, 80, 100);
    // 上部高光
    g.fillStyle(0x5D9A32, 0.6);
    g.fillRect(0, 0, 80, 40);
    // 草丛细节
    g.fillStyle(0x3D6B22);
    for (let i = 0; i < 8; i++) {
      const x = 5 + i * 10;
      g.fillTriangle(x, 100, x + 5, 85, x + 10, 100);
    }
    // 光斑
    g.fillStyle(0x7DBF4A, 0.3);
    g.fillCircle(20, 30, 15);
    g.fillCircle(60, 50, 12);
    g.generateTexture('lawn_dark', 80, 100);
    g.destroy();
    
    // 浅色草坪 - 明亮的黄绿色
    g = this.make.graphics({});
    g.fillStyle(0x6BBF3A);
    g.fillRect(0, 0, 80, 100);
    g.fillStyle(0x8ADF5A, 0.6);
    g.fillRect(0, 0, 80, 40);
    g.fillStyle(0x5AAF2A);
    for (let i = 0; i < 8; i++) {
      const x = 5 + i * 10;
      g.fillTriangle(x, 100, x + 5, 85, x + 10, 100);
    }
    g.fillStyle(0xAAFF7A, 0.3);
    g.fillCircle(25, 35, 15);
    g.fillCircle(55, 55, 12);
    g.generateTexture('lawn_light', 80, 100);
    g.destroy();
  }

  private createSunTexture(): void {
    const g = this.make.graphics({});
    const cx = 30, cy = 30;
    
    // 外发光
    g.fillStyle(0xFFE082, 0.3);
    g.fillCircle(cx, cy, 28);
    
    // 光芒 - 鲜艳的橙黄色
    g.fillStyle(0xFFB300);
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI * 2) / 10;
      const x1 = cx + Math.cos(angle) * 10;
      const y1 = cy + Math.sin(angle) * 10;
      const x2 = cx + Math.cos(angle - 0.2) * 26;
      const y2 = cy + Math.sin(angle - 0.2) * 26;
      const x3 = cx + Math.cos(angle + 0.2) * 26;
      const y3 = cy + Math.sin(angle + 0.2) * 26;
      g.fillTriangle(x1, y1, x2, y2, x3, y3);
    }
    
    // 主体渐变 - 金黄色
    this.fillGradientCircle(g, cx, cy, 14, 0xFFEE58, 0xFFB300);
    
    // 轮廓
    g.lineStyle(2, 0xFF8F00);
    g.strokeCircle(cx, cy, 14);
    
    // 高光
    g.fillStyle(0xFFFFFF, 0.7);
    g.fillCircle(cx - 4, cy - 5, 4);
    
    // 眼睛 - 可爱风格
    g.fillStyle(0x333333);
    g.fillCircle(cx - 4, cy - 1, 2.5);
    g.fillCircle(cx + 4, cy - 1, 2.5);
    // 眼睛高光
    g.fillStyle(0xFFFFFF);
    g.fillCircle(cx - 5, cy - 2, 1);
    g.fillCircle(cx + 3, cy - 2, 1);
    
    // 微笑 - 红润
    g.fillStyle(0xFF6B6B, 0.5);
    g.fillCircle(cx - 6, cy + 3, 2);
    g.fillCircle(cx + 6, cy + 3, 2);
    g.lineStyle(2, 0x8B4513);
    g.beginPath();
    g.arc(cx, cy + 2, 5, 0.2, Math.PI - 0.2);
    g.strokePath();
    
    g.generateTexture('sun', 60, 60);
    g.destroy();
  }

  private createPeaTextures(): void {
    // 普通豌豆 - 鲜绿色渐变
    let g = this.make.graphics({});
    this.fillGradientCircle(g, 10, 10, 8, 0x8AEF5A, 0x4CAF50);
    g.lineStyle(1.5, 0x2E7D32);
    g.strokeCircle(10, 10, 8);
    // 高光
    g.fillStyle(0xC5FF8A, 0.8);
    g.fillCircle(7, 7, 3);
    g.generateTexture('pea', 22, 22);
    g.destroy();
    
    // 冰豌豆 - 冰蓝色渐变
    g = this.make.graphics({});
    this.fillGradientCircle(g, 10, 10, 8, 0x81D4FA, 0x29B6F6);
    g.lineStyle(1.5, 0x0288D1);
    g.strokeCircle(10, 10, 8);
    g.fillStyle(0xE1F5FE, 0.9);
    g.fillCircle(7, 7, 3);
    // 冰晶效果
    g.fillStyle(0xFFFFFF, 0.6);
    g.fillTriangle(13, 3, 11, 7, 15, 7);
    g.generateTexture('ice_pea', 22, 22);
    g.destroy();
  }

  private createSunflowerTexture(): void {
    const g = this.make.graphics({});
    const cx = 32, cy = 30;
    
    // 茎 - 深绿渐变
    g.fillStyle(0x558B2F);
    g.fillRect(29, 44, 6, 20);
    g.fillStyle(0x7CB342, 0.5);
    g.fillRect(29, 44, 3, 20);
    
    // 叶子 - 鲜绿
    g.fillStyle(0x8BC34A);
    g.fillEllipse(20, 54, 12, 6);
    g.fillEllipse(44, 54, 12, 6);
    g.fillStyle(0xAED581, 0.6);
    g.fillEllipse(19, 53, 6, 3);
    g.fillEllipse(43, 53, 6, 3);
    
    // 外层花瓣 - 鲜艳橙黄
    g.fillStyle(0xFFB300);
    for (let i = 0; i < 14; i++) {
      const angle = (i * Math.PI * 2) / 14;
      const px = cx + Math.cos(angle) * 18;
      const py = cy + Math.sin(angle) * 18;
      g.save();
      this.fillGradientEllipse(g, px, py, 10, 6, 0xFFD54F, 0xFFA000);
      g.restore();
    }
    // 花瓣轮廓
    g.lineStyle(1, 0xE65100, 0.5);
    for (let i = 0; i < 14; i++) {
      const angle = (i * Math.PI * 2) / 14;
      const px = cx + Math.cos(angle) * 18;
      const py = cy + Math.sin(angle) * 18;
      g.strokeEllipse(px, py, 10, 6);
    }
    
    // 花心 - 深棕色渐变
    this.fillGradientCircle(g, cx, cy, 11, 0x8D6E63, 0x5D4037);
    g.lineStyle(2, 0x3E2723);
    g.strokeCircle(cx, cy, 11);
    
    // 花心纹理
    g.fillStyle(0x4E342E, 0.4);
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      g.fillCircle(cx + Math.cos(angle) * 5, cy + Math.sin(angle) * 5, 2);
    }
    
    // 眼睛
    g.fillStyle(0x1A1A1A);
    g.fillCircle(cx - 3, cy - 1, 2.5);
    g.fillCircle(cx + 3, cy - 1, 2.5);
    g.fillStyle(0xFFFFFF);
    g.fillCircle(cx - 4, cy - 2, 1);
    g.fillCircle(cx + 2, cy - 2, 1);
    
    // 微笑
    g.lineStyle(1.5, 0x1A1A1A);
    g.beginPath();
    g.arc(cx, cy + 2, 4, 0.3, Math.PI - 0.3);
    g.strokePath();
    
    g.generateTexture('sunflower', 64, 64);
    g.destroy();
  }

  private createPeashooterTexture(): void {
    const g = this.make.graphics({});
    
    // 茎
    g.fillStyle(0x558B2F);
    g.fillRect(28, 44, 8, 20);
    g.fillStyle(0x7CB342, 0.5);
    g.fillRect(28, 44, 4, 20);
    
    // 叶子
    g.fillStyle(0x8BC34A);
    g.fillEllipse(20, 54, 12, 6);
    g.fillEllipse(44, 54, 12, 6);
    g.fillStyle(0xAED581, 0.6);
    g.fillEllipse(19, 53, 6, 3);
    
    // 头部 - 鲜绿渐变
    this.fillGradientCircle(g, 32, 28, 17, 0x8BC34A, 0x4CAF50);
    g.lineStyle(2, 0x33691E);
    g.strokeCircle(32, 28, 17);
    
    // 嘴巴/发射管 - 深绿
    g.fillStyle(0x689F38);
    g.fillEllipse(50, 28, 12, 8);
    this.fillGradientCircle(g, 55, 28, 5, 0x33691E, 0x1B5E20);
    g.lineStyle(1.5, 0x1B5E20);
    g.strokeEllipse(50, 28, 12, 8);
    
    // 嘴唇
    g.fillStyle(0x558B2F);
    g.fillEllipse(50, 32, 10, 3);
    g.fillEllipse(50, 24, 10, 3);
    
    // 眼睛 - 大而有神
    g.fillStyle(0xFFFFFF);
    g.fillEllipse(27, 24, 7, 9);
    g.lineStyle(1.5, 0x333333);
    g.strokeEllipse(27, 24, 7, 9);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(29, 25, 3.5);
    g.fillStyle(0xFFFFFF);
    g.fillCircle(27, 23, 1.5);
    
    g.generateTexture('peashooter', 64, 64);
    g.destroy();
  }

  private createRepeaterTexture(): void {
    const g = this.make.graphics({});
    
    // 茎 - 更深的绿色
    g.fillStyle(0x33691E);
    g.fillRect(28, 44, 8, 20);
    g.fillStyle(0x558B2F, 0.5);
    g.fillRect(28, 44, 4, 20);
    
    // 叶子
    g.fillStyle(0x689F38);
    g.fillEllipse(20, 54, 12, 6);
    g.fillEllipse(44, 54, 12, 6);
    
    // 头部 - 深绿渐变
    this.fillGradientCircle(g, 32, 28, 17, 0x7CB342, 0x388E3C);
    g.lineStyle(2, 0x1B5E20);
    g.strokeCircle(32, 28, 17);
    
    // 双发射管
    g.fillStyle(0x558B2F);
    g.fillEllipse(50, 23, 11, 6);
    g.fillEllipse(50, 33, 11, 6);
    this.fillGradientCircle(g, 55, 23, 4, 0x33691E, 0x1B5E20);
    this.fillGradientCircle(g, 55, 33, 4, 0x33691E, 0x1B5E20);
    g.lineStyle(1, 0x1B5E20);
    g.strokeEllipse(50, 23, 11, 6);
    g.strokeEllipse(50, 33, 11, 6);
    
    // 眼睛
    g.fillStyle(0xFFFFFF);
    g.fillEllipse(27, 24, 7, 9);
    g.lineStyle(1.5, 0x333333);
    g.strokeEllipse(27, 24, 7, 9);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(29, 25, 3.5);
    g.fillStyle(0xFFFFFF);
    g.fillCircle(27, 23, 1.5);
    
    g.generateTexture('repeater', 64, 64);
    g.destroy();
  }

  private createSnowPeaTexture(): void {
    const g = this.make.graphics({});
    
    // 茎 - 冰蓝色
    g.fillStyle(0x0097A7);
    g.fillRect(28, 44, 8, 20);
    g.fillStyle(0x26C6DA, 0.5);
    g.fillRect(28, 44, 4, 20);
    
    // 叶子 - 青色
    g.fillStyle(0x4DD0E1);
    g.fillEllipse(20, 54, 12, 6);
    g.fillEllipse(44, 54, 12, 6);
    g.fillStyle(0x80DEEA, 0.6);
    g.fillEllipse(19, 53, 6, 3);
    
    // 头部 - 冰蓝渐变
    this.fillGradientCircle(g, 32, 28, 17, 0x4FC3F7, 0x0288D1);
    g.lineStyle(2, 0x01579B);
    g.strokeCircle(32, 28, 17);
    
    // 冰晶装饰
    g.fillStyle(0xE1F5FE, 0.9);
    g.fillTriangle(24, 12, 21, 18, 27, 18);
    g.fillTriangle(40, 12, 37, 18, 43, 18);
    g.fillStyle(0xFFFFFF, 0.7);
    g.fillTriangle(32, 8, 28, 16, 36, 16);
    
    // 发射管 - 冰蓝
    g.fillStyle(0x29B6F6);
    g.fillEllipse(50, 28, 12, 8);
    this.fillGradientCircle(g, 55, 28, 5, 0x0288D1, 0x01579B);
    g.lineStyle(1.5, 0x01579B);
    g.strokeEllipse(50, 28, 12, 8);
    
    // 眼睛
    g.fillStyle(0xFFFFFF);
    g.fillEllipse(27, 24, 7, 9);
    g.lineStyle(1.5, 0x333333);
    g.strokeEllipse(27, 24, 7, 9);
    g.fillStyle(0x0D47A1);
    g.fillCircle(29, 25, 3.5);
    g.fillStyle(0xFFFFFF);
    g.fillCircle(27, 23, 1.5);
    
    g.generateTexture('snowpea', 64, 64);
    g.destroy();
  }

  private createWallnutTexture(): void {
    const g = this.make.graphics({});
    const cx = 32, cy = 36;
    
    // 阴影
    g.fillStyle(0x5D4037, 0.3);
    g.fillEllipse(cx + 2, cy + 2, 26, 24);
    
    // 主体 - 温暖的棕黄渐变
    this.fillGradientEllipse(g, cx, cy, 50, 44, 0xD7CCC8, 0x8D6E63);
    this.fillGradientEllipse(g, cx, cy, 48, 42, 0xFFCC80, 0xA1887F);
    g.lineStyle(2.5, 0x6D4C41);
    g.strokeEllipse(cx, cy, 24, 22);
    
    // 壳纹 - 自然纹理
    g.lineStyle(2, 0x8D6E63, 0.6);
    g.beginPath();
    g.arc(cx, cy - 5, 12, -0.5, 0.5);
    g.strokePath();
    g.beginPath();
    g.arc(cx, cy + 10, 8, -0.3, 0.3);
    g.strokePath();
    
    // 高光
    g.fillStyle(0xFFE0B2, 0.5);
    g.fillEllipse(cx - 8, cy - 8, 8, 6);
    
    // 眼睛 - 坚定表情
    g.fillStyle(0x1A1A1A);
    g.fillEllipse(cx - 6, cy - 2, 3.5, 5);
    g.fillEllipse(cx + 6, cy - 2, 3.5, 5);
    g.fillStyle(0xFFFFFF);
    g.fillCircle(cx - 7, cy - 4, 1.5);
    g.fillCircle(cx + 5, cy - 4, 1.5);
    
    // 眉毛 - 坚毅
    g.lineStyle(2.5, 0x5D4037);
    g.lineBetween(cx - 11, cy - 9, cx - 4, cy - 6);
    g.lineBetween(cx + 11, cy - 9, cx + 4, cy - 6);
    
    // 嘴 - 坚定
    g.lineStyle(3, 0x5D4037);
    g.lineBetween(cx - 5, cy + 8, cx + 5, cy + 8);
    
    g.generateTexture('wallnut', 64, 64);
    g.destroy();
  }

  private createPotatoMineTexture(): void {
    const g = this.make.graphics({});
    
    // 土堆 - 丰富的棕色
    g.fillStyle(0x5D4037);
    g.fillEllipse(32, 56, 30, 12);
    g.fillStyle(0x795548, 0.6);
    g.fillEllipse(32, 54, 20, 6);
    
    // 土豆主体 - 温暖的土豆色
    this.fillGradientEllipse(g, 32, 42, 42, 28, 0xFFCC80, 0xA1887F);
    g.lineStyle(2, 0x6D4C41);
    g.strokeEllipse(32, 42, 21, 14);
    
    // 土豆斑点
    g.fillStyle(0x8D6E63, 0.4);
    g.fillCircle(26, 38, 2);
    g.fillCircle(38, 44, 2);
    g.fillCircle(28, 48, 1.5);
    
    // 叶子 - 鲜绿
    g.fillStyle(0x8BC34A);
    g.fillEllipse(32, 26, 6, 12);
    g.fillEllipse(26, 30, 5, 9);
    g.fillEllipse(38, 30, 5, 9);
    g.fillStyle(0xAED581, 0.6);
    g.fillEllipse(31, 24, 3, 6);
    
    // 眼睛（困倦）
    g.fillStyle(0x1A1A1A);
    g.fillEllipse(28, 42, 4, 2);
    g.fillEllipse(38, 42, 4, 2);
    
    // 腮红
    g.fillStyle(0xFFAB91, 0.4);
    g.fillCircle(24, 46, 3);
    g.fillCircle(42, 46, 3);
    
    g.generateTexture('potatomine', 64, 64);
    g.destroy();
  }

  private createCherryBombTexture(): void {
    const g = this.make.graphics({});
    
    // 茎
    g.lineStyle(4, 0x558B2F);
    g.lineBetween(22, 28, 32, 12);
    g.lineBetween(42, 28, 32, 12);
    
    // 叶子
    g.fillStyle(0x8BC34A);
    g.fillEllipse(32, 13, 10, 5);
    g.fillStyle(0xAED581, 0.6);
    g.fillEllipse(32, 12, 5, 2);
    
    // 左樱桃 - 鲜红渐变
    this.fillGradientCircle(g, 22, 42, 15, 0xEF5350, 0xC62828);
    g.lineStyle(2, 0xB71C1C);
    g.strokeCircle(22, 42, 15);
    // 高光
    g.fillStyle(0xFFCDD2, 0.6);
    g.fillCircle(17, 37, 4);
    
    // 右樱桃
    this.fillGradientCircle(g, 42, 42, 15, 0xE53935, 0xB71C1C);
    g.lineStyle(2, 0x8E0000);
    g.strokeCircle(42, 42, 15);
    g.fillStyle(0xFFCDD2, 0.6);
    g.fillCircle(37, 37, 4);
    
    // 愤怒眼睛 - 左
    g.fillStyle(0xFFFFFF);
    g.fillCircle(18, 40, 4);
    g.fillCircle(26, 40, 4);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(19, 41, 2);
    g.fillCircle(27, 41, 2);
    // 眉毛
    g.lineStyle(2, 0x1A1A1A);
    g.lineBetween(14, 35, 22, 38);
    g.lineBetween(30, 38, 22, 35);
    
    // 愤怒眼睛 - 右
    g.fillStyle(0xFFFFFF);
    g.fillCircle(38, 40, 4);
    g.fillCircle(46, 40, 4);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(39, 41, 2);
    g.fillCircle(47, 41, 2);
    g.lineStyle(2, 0x1A1A1A);
    g.lineBetween(34, 35, 42, 38);
    g.lineBetween(50, 38, 42, 35);
    
    // 导火索效果 - 火花
    g.fillStyle(0xFFEB3B);
    g.fillCircle(32, 8, 3);
    g.fillStyle(0xFF9800);
    g.fillCircle(32, 8, 2);
    
    g.generateTexture('cherrybomb', 64, 64);
    g.destroy();
  }

  private createJalapenoTexture(): void {
    const g = this.make.graphics({});
    
    // 蒂 - 深绿
    g.fillStyle(0x558B2F);
    g.fillRect(27, 8, 10, 10);
    g.fillStyle(0x33691E);
    g.fillRect(29, 6, 6, 6);
    
    // 主体 - 鲜红辣椒（用椭圆+三角形组合）
    this.fillGradientEllipse(g, 32, 36, 22, 36, 0xFF7043, 0xE64A19);
    // 尖端
    g.fillStyle(0xE64A19);
    g.fillTriangle(32, 60, 24, 50, 40, 50);
    // 轮廓
    g.lineStyle(2, 0xBF360C);
    g.strokeEllipse(32, 36, 11, 18);
    
    // 高光条纹
    g.fillStyle(0xFF8A65, 0.5);
    g.fillEllipse(27, 36, 3, 14);
    
    // 眼睛 - 愤怒
    g.fillStyle(0xFFFFFF);
    g.fillEllipse(27, 32, 5, 6);
    g.fillEllipse(37, 32, 5, 6);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(28, 33, 2.5);
    g.fillCircle(38, 33, 2.5);
    g.fillStyle(0xFFFFFF);
    g.fillCircle(27, 31, 1);
    g.fillCircle(37, 31, 1);
    
    // 愤怒眉毛
    g.lineStyle(2, 0x1A1A1A);
    g.lineBetween(22, 26, 30, 29);
    g.lineBetween(42, 26, 34, 29);
    
    // 嘴 - 愤怒大叫
    g.fillStyle(0x1A1A1A);
    g.fillEllipse(32, 42, 5, 4);
    g.fillStyle(0xD32F2F);
    g.fillEllipse(32, 42, 3, 2);
    
    // 火焰效果
    g.fillStyle(0xFFEB3B, 0.8);
    g.fillTriangle(24, 14, 27, 8, 30, 14);
    g.fillTriangle(34, 14, 37, 8, 40, 14);
    g.fillStyle(0xFF9800);
    g.fillTriangle(29, 12, 32, 4, 35, 12);
    
    g.generateTexture('jalapeno', 64, 64);
    g.destroy();
  }

  private createZombieTextures(): void {
    this.createNormalZombie();
    this.createConeheadZombie();
    this.createBucketheadZombie();
    this.createNewspaperZombie();
    this.createFlagZombie();
  }

  private createNormalZombie(): void {
    const g = this.make.graphics({});
    
    // 腿 - 深灰蓝裤子
    g.fillStyle(0x455A64);
    g.fillRect(23, 54, 8, 20);
    g.fillRect(33, 54, 8, 20);
    g.fillStyle(0x546E7A, 0.5);
    g.fillRect(23, 54, 4, 20);
    g.fillRect(33, 54, 4, 20);
    
    // 身体 - 棕色破烂衣服
    g.fillStyle(0x6D4C41);
    g.fillRect(20, 34, 24, 24);
    g.fillStyle(0x8D6E63, 0.6);
    g.fillRect(20, 34, 12, 24);
    // 破洞
    g.fillStyle(0x9CCC65, 0.5);
    g.fillCircle(28, 42, 4);
    
    // 手臂 - 绿色皮肤
    this.fillGradientEllipse(g, 14, 44, 16, 10, 0xAED581, 0x7CB342);
    this.fillGradientEllipse(g, 50, 44, 16, 10, 0xAED581, 0x7CB342);
    
    // 头部 - 绿色僵尸皮肤渐变
    this.fillGradientCircle(g, 32, 24, 15, 0xC5E1A5, 0x8BC34A);
    g.lineStyle(2, 0x558B2F);
    g.strokeCircle(32, 24, 15);
    
    // 眼睛 - 黄色发光
    g.fillStyle(0xFFEB3B);
    g.fillCircle(26, 22, 5);
    g.fillCircle(38, 22, 5);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(27, 23, 2.5);
    g.fillCircle(39, 23, 2.5);
    // 眼袋
    g.fillStyle(0x689F38, 0.5);
    g.fillEllipse(26, 27, 5, 2);
    g.fillEllipse(38, 27, 5, 2);
    
    // 嘴 - 血盆大口
    g.fillStyle(0x5D4037);
    g.fillRect(26, 30, 12, 5);
    g.fillStyle(0xFFFFFF);
    g.fillRect(27, 30, 3, 3);
    g.fillRect(34, 30, 3, 3);
    
    g.generateTexture('zombie_normal', 64, 80);
    g.destroy();
  }

  private createConeheadZombie(): void {
    const g = this.make.graphics({});
    
    // 腿
    g.fillStyle(0x455A64);
    g.fillRect(23, 54, 8, 20);
    g.fillRect(33, 54, 8, 20);
    
    // 身体
    g.fillStyle(0x6D4C41);
    g.fillRect(20, 34, 24, 24);
    
    // 手臂
    this.fillGradientEllipse(g, 14, 44, 16, 10, 0xAED581, 0x7CB342);
    this.fillGradientEllipse(g, 50, 44, 16, 10, 0xAED581, 0x7CB342);
    
    // 头部
    this.fillGradientCircle(g, 32, 24, 15, 0xC5E1A5, 0x8BC34A);
    
    // 路障 - 鲜艳橙色渐变
    g.fillStyle(0xFF9800);
    g.fillTriangle(32, 2, 16, 30, 48, 30);
    g.fillStyle(0xFFB74D, 0.6);
    g.fillTriangle(32, 2, 20, 26, 32, 26);
    g.lineStyle(2, 0xE65100);
    g.strokeTriangle(32, 2, 16, 30, 48, 30);
    // 白色条纹
    g.lineStyle(3, 0xFFFFFF);
    g.lineBetween(20, 20, 44, 20);
    g.lineBetween(24, 12, 40, 12);
    
    // 眼睛
    g.fillStyle(0xFFEB3B);
    g.fillCircle(26, 22, 5);
    g.fillCircle(38, 22, 5);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(27, 23, 2.5);
    g.fillCircle(39, 23, 2.5);
    
    // 嘴
    g.fillStyle(0x5D4037);
    g.fillRect(26, 30, 12, 5);
    
    g.generateTexture('zombie_conehead', 64, 80);
    g.destroy();
  }

  private createBucketheadZombie(): void {
    const g = this.make.graphics({});
    
    // 腿
    g.fillStyle(0x455A64);
    g.fillRect(23, 54, 8, 20);
    g.fillRect(33, 54, 8, 20);
    
    // 身体
    g.fillStyle(0x6D4C41);
    g.fillRect(20, 34, 24, 24);
    
    // 手臂
    this.fillGradientEllipse(g, 14, 44, 16, 10, 0xAED581, 0x7CB342);
    this.fillGradientEllipse(g, 50, 44, 16, 10, 0xAED581, 0x7CB342);
    
    // 头部
    this.fillGradientCircle(g, 32, 26, 14, 0xC5E1A5, 0x8BC34A);
    
    // 铁桶 - 金属质感渐变
    g.fillStyle(0x78909C);
    g.fillRect(16, 4, 32, 24);
    g.fillStyle(0x90A4AE, 0.6);
    g.fillRect(16, 4, 16, 24);
    g.lineStyle(2, 0x455A64);
    g.strokeRect(16, 4, 32, 24);
    // 金属环
    g.fillStyle(0x546E7A);
    g.fillRect(16, 4, 32, 4);
    g.fillRect(16, 24, 32, 4);
    // 高光
    g.fillStyle(0xB0BEC5, 0.5);
    g.fillRect(18, 10, 4, 12);
    // 锈迹
    g.fillStyle(0x795548, 0.3);
    g.fillCircle(38, 16, 4);
    
    // 眼睛
    g.fillStyle(0xFFEB3B);
    g.fillCircle(26, 26, 4);
    g.fillCircle(38, 26, 4);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(27, 27, 2);
    g.fillCircle(39, 27, 2);
    
    // 嘴
    g.fillStyle(0x5D4037);
    g.fillRect(26, 32, 12, 5);
    
    g.generateTexture('zombie_buckethead', 64, 80);
    g.destroy();
  }

  private createNewspaperZombie(): void {
    const g = this.make.graphics({});
    
    // 腿
    g.fillStyle(0x455A64);
    g.fillRect(23, 54, 8, 20);
    g.fillRect(33, 54, 8, 20);
    
    // 身体
    g.fillStyle(0x6D4C41);
    g.fillRect(20, 34, 24, 24);
    
    // 头部
    this.fillGradientCircle(g, 32, 24, 15, 0xC5E1A5, 0x8BC34A);
    g.lineStyle(2, 0x558B2F);
    g.strokeCircle(32, 24, 15);
    
    // 眼睛 - 愤怒
    g.fillStyle(0xFF5722);
    g.fillCircle(26, 22, 5);
    g.fillCircle(38, 22, 5);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(27, 23, 2.5);
    g.fillCircle(39, 23, 2.5);
    
    // 愤怒眉毛
    g.lineStyle(2, 0x33691E);
    g.lineBetween(20, 17, 28, 20);
    g.lineBetween(44, 17, 36, 20);
    
    // 嘴
    g.fillStyle(0x5D4037);
    g.fillRect(26, 30, 12, 5);
    
    // 报纸 - 详细
    g.fillStyle(0xFAFAFA);
    g.fillRect(4, 30, 20, 32);
    g.lineStyle(1, 0x9E9E9E);
    g.strokeRect(4, 30, 20, 32);
    // 报纸内容
    g.fillStyle(0x424242);
    g.fillRect(6, 33, 16, 3);
    g.fillStyle(0x757575);
    for (let i = 0; i < 6; i++) {
      g.fillRect(6, 38 + i * 4, 16, 1);
    }
    // 图片区域
    g.fillStyle(0xBDBDBD);
    g.fillRect(7, 50, 8, 8);
    
    // 右手臂
    this.fillGradientEllipse(g, 50, 44, 16, 10, 0xAED581, 0x7CB342);
    
    g.generateTexture('zombie_newspaper', 64, 80);
    g.destroy();
  }

  private createFlagZombie(): void {
    const g = this.make.graphics({});
    
    // 腿
    g.fillStyle(0x455A64);
    g.fillRect(23, 54, 8, 20);
    g.fillRect(33, 54, 8, 20);
    
    // 身体
    g.fillStyle(0x6D4C41);
    g.fillRect(20, 34, 24, 24);
    
    // 左手臂
    this.fillGradientEllipse(g, 14, 44, 16, 10, 0xAED581, 0x7CB342);
    
    // 头部
    this.fillGradientCircle(g, 32, 24, 15, 0xC5E1A5, 0x8BC34A);
    g.lineStyle(2, 0x558B2F);
    g.strokeCircle(32, 24, 15);
    
    // 眼睛
    g.fillStyle(0xFFEB3B);
    g.fillCircle(26, 22, 5);
    g.fillCircle(38, 22, 5);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(27, 23, 2.5);
    g.fillCircle(39, 23, 2.5);
    
    // 嘴
    g.fillStyle(0x5D4037);
    g.fillRect(26, 30, 12, 5);
    
    // 旗杆 - 木质纹理
    g.fillStyle(0x8D6E63);
    g.fillRect(50, 8, 4, 54);
    g.fillStyle(0xA1887F, 0.5);
    g.fillRect(50, 8, 2, 54);
    
    // 旗帜 - 鲜红飘动
    g.fillStyle(0xE53935);
    g.beginPath();
    g.moveTo(54, 8);
    g.lineTo(68, 12);
    g.lineTo(66, 18);
    g.lineTo(68, 24);
    g.lineTo(54, 24);
    g.closePath();
    g.fillPath();
    g.lineStyle(1, 0xB71C1C);
    g.strokePath();
    // 骷髅图案
    g.fillStyle(0xFFFFFF);
    g.fillCircle(60, 16, 4);
    g.fillStyle(0x1A1A1A);
    g.fillCircle(58, 15, 1);
    g.fillCircle(62, 15, 1);
    g.fillRect(58, 18, 4, 1);
    
    g.generateTexture('zombie_flag', 72, 80);
    g.destroy();
  }

  private createExplosionTexture(): void {
    const g = this.make.graphics({});
    
    // 外层光晕
    g.fillStyle(0xFF5722, 0.2);
    g.fillCircle(50, 50, 48);
    
    // 外圈火焰 - 橙红
    g.fillStyle(0xFF5722, 0.5);
    g.fillCircle(50, 50, 40);
    
    // 中圈 - 橙色
    g.fillStyle(0xFF9800);
    g.fillCircle(50, 50, 32);
    
    // 内圈 - 黄色
    g.fillStyle(0xFFC107);
    g.fillCircle(50, 50, 24);
    
    // 核心 - 白黄
    g.fillStyle(0xFFEB3B);
    g.fillCircle(50, 50, 16);
    
    g.fillStyle(0xFFF9C4);
    g.fillCircle(50, 50, 8);
    
    g.generateTexture('explosion', 100, 100);
    g.destroy();
  }

  private createUITextures(): void {
    // 卡片背景 - 丰富的棕色渐变
    let g = this.make.graphics({});
    // 外框
    g.fillStyle(0x5D4037);
    g.fillRoundedRect(0, 0, 60, 80, 8);
    // 内部渐变
    g.fillStyle(0x8D6E63);
    g.fillRoundedRect(2, 2, 56, 76, 6);
    g.fillStyle(0xA1887F);
    g.fillRoundedRect(4, 4, 52, 38, 4);
    // 金色边框
    g.lineStyle(2, 0xFFCA28);
    g.strokeRoundedRect(1, 1, 58, 78, 8);
    g.generateTexture('card_bg', 60, 80);
    g.destroy();
    
    // 按钮 - 鲜绿渐变
    g = this.make.graphics({});
    g.fillStyle(0x388E3C);
    g.fillRoundedRect(0, 0, 200, 60, 12);
    g.fillStyle(0x4CAF50);
    g.fillRoundedRect(2, 2, 196, 30, 10);
    g.lineStyle(3, 0x1B5E20);
    g.strokeRoundedRect(1, 1, 198, 58, 12);
    // 高光
    g.fillStyle(0x81C784, 0.5);
    g.fillRoundedRect(10, 5, 180, 20, 8);
    g.generateTexture('button', 200, 60);
    g.destroy();
    
    // 冷却遮罩
    g = this.make.graphics({});
    g.fillStyle(0x000000, 0.75);
    g.fillRoundedRect(0, 0, 60, 80, 8);
    g.generateTexture('cooldown_mask', 60, 80);
    g.destroy();
  }
}
