import { GameScene } from '../scenes/GameScene';
import { GAME_CONFIG } from '../config/gameConfig';

interface WaveConfig {
  zombies: { type: string; count: number }[];
  spawnInterval: number;
}

export class WaveManager {
  private scene: GameScene;
  private currentWave: number = 0;
  private isActive: boolean = false;
  private waveTimer: Phaser.Time.TimerEvent | null = null;
  private spawnQueue: { type: string; row: number }[] = [];
  private totalSpawned: number = 0;
  private totalToSpawn: number = 0;
  private waveInProgress: boolean = false;
  
  private waves: WaveConfig[] = [
    { zombies: [{ type: 'normal', count: 2 }], spawnInterval: 12000 },
    { zombies: [{ type: 'normal', count: 3 }], spawnInterval: 10000 },
    { zombies: [{ type: 'normal', count: 2 }, { type: 'conehead', count: 1 }], spawnInterval: 10000 },
    { zombies: [{ type: 'normal', count: 3 }, { type: 'conehead', count: 1 }], spawnInterval: 9000 },
    { zombies: [{ type: 'normal', count: 3 }, { type: 'conehead', count: 2 }, { type: 'buckethead', count: 1 }], spawnInterval: 8000 },
    { zombies: [{ type: 'normal', count: 4 }, { type: 'conehead', count: 2 }, { type: 'buckethead', count: 1 }, { type: 'newspaper', count: 1 }], spawnInterval: 7500 },
    { zombies: [{ type: 'normal', count: 4 }, { type: 'conehead', count: 3 }, { type: 'buckethead', count: 2 }, { type: 'newspaper', count: 1 }], spawnInterval: 7000 },
    { zombies: [{ type: 'flag', count: 1 }, { type: 'normal', count: 5 }, { type: 'conehead', count: 3 }, { type: 'buckethead', count: 2 }, { type: 'newspaper', count: 2 }], spawnInterval: 6000 }
  ];

  constructor(scene: GameScene) {
    this.scene = scene;
  }

  public startWaves(): void {
    this.isActive = true;
    this.currentWave = 0;
    this.waveInProgress = false;
    this.startNextWave();
  }

  public stop(): void {
    this.isActive = false;
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.waveTimer) {
      this.waveTimer.destroy();
      this.waveTimer = null;
    }
  }

  public update(): void {
    if (!this.isActive) return;
    
    // 波次进行中，检查是否需要生成下一个僵尸
    if (this.waveInProgress) {
      // 如果还有僵尸要生成，由 timer 处理
      // 检查是否所有僵尸都死了且都生成了
      if (this.totalSpawned >= this.totalToSpawn && this.scene.zombies.getLength() === 0) {
        this.waveInProgress = false;
        this.clearTimer();
        this.onWaveComplete();
      }
      return;
    }
  }

  private onWaveComplete(): void {
    if (this.currentWave >= this.waves.length) {
      // 所有波次完成，游戏胜利
      this.isActive = false;
      this.scene.time.delayedCall(1500, () => {
        this.scene.gameOver(true);
      });
    } else {
      // 等待后开始下一波
      this.scene.time.delayedCall(3000, () => {
        if (this.isActive) {
          this.startNextWave();
        }
      });
    }
  }

  private startNextWave(): void {
    if (this.currentWave >= this.waves.length || !this.isActive) return;
    
    this.clearTimer();
    
    const wave = this.waves[this.currentWave];
    this.currentWave++;
    
    this.showWaveNotice();
    
    // 构建生成队列
    this.spawnQueue = [];
    wave.zombies.forEach(z => {
      for (let i = 0; i < z.count; i++) {
        const row = Phaser.Math.Between(0, GAME_CONFIG.gridRows - 1);
        this.spawnQueue.push({ type: z.type, row });
      }
    });
    
    // 打乱顺序
    for (let i = this.spawnQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.spawnQueue[i], this.spawnQueue[j]] = [this.spawnQueue[j], this.spawnQueue[i]];
    }
    
    this.totalToSpawn = this.spawnQueue.length;
    this.totalSpawned = 0;
    this.waveInProgress = true;
    
    // 立即生成第一个
    this.spawnNext();
    
    // 设置定时器生成剩余的
    if (this.spawnQueue.length > 0) {
      this.waveTimer = this.scene.time.addEvent({
        delay: wave.spawnInterval,
        callback: () => this.spawnNext(),
        loop: true
      });
    }
  }

  private spawnNext(): void {
    if (!this.isActive || this.spawnQueue.length === 0) {
      this.clearTimer();
      return;
    }
    
    const zombie = this.spawnQueue.shift()!;
    this.scene.spawnZombie(zombie.type, zombie.row);
    this.totalSpawned++;
    
    // 如果队列空了，停止定时器
    if (this.spawnQueue.length === 0) {
      this.clearTimer();
    }
  }

  private showWaveNotice(): void {
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;
    
    const isFinal = this.currentWave === this.waves.length;
    const text = isFinal ? '🚨 最终波次！' : `第 ${this.currentWave} / ${this.waves.length} 波`;
    
    const notice = this.scene.add.text(width / 2, height / 2, text, {
      fontSize: isFinal ? '48px' : '40px',
      fontFamily: 'Arial Black',
      color: isFinal ? '#FF4444' : '#FFEB3B',
      stroke: '#000000',
      strokeThickness: 5
    }).setOrigin(0.5).setAlpha(0).setDepth(1000);
    
    this.scene.tweens.add({
      targets: notice,
      alpha: 1,
      duration: 400,
      yoyo: true,
      hold: 1500,
      onComplete: () => notice.destroy()
    });
  }
}
