export const GAME_CONFIG = {
  width: 900,
  height: 600,
  gridRows: 5,
  gridCols: 9,
  cellWidth: 80,
  cellHeight: 100,
  gridOffsetX: 80,
  gridOffsetY: 100
};

export const PLANT_CONFIG: Record<string, PlantData> = {
  sunflower: {
    name: '向日葵',
    cost: 50,
    health: 100,
    cooldown: 7500,
    color: 0xFFD700,
    sunProduction: 25,
    sunInterval: 24000
  },
  peashooter: {
    name: '豌豆射手',
    cost: 100,
    health: 100,
    cooldown: 7500,
    color: 0x32CD32,
    damage: 20,
    fireRate: 1500
  },
  repeater: {
    name: '双发射手',
    cost: 200,
    health: 100,
    cooldown: 7500,
    color: 0x228B22,
    damage: 20,
    fireRate: 1500,
    shotsPerFire: 2
  },
  snowpea: {
    name: '寒冰射手',
    cost: 175,
    health: 100,
    cooldown: 7500,
    color: 0x00BFFF,
    damage: 20,
    fireRate: 1500,
    slowEffect: 0.5
  },
  wallnut: {
    name: '坚果墙',
    cost: 50,
    health: 4000,
    cooldown: 25000,
    color: 0xDEB887
  },
  potatomine: {
    name: '土豆雷',
    cost: 25,
    health: 100,
    cooldown: 30000,
    color: 0x8B4513,
    damage: 1800,
    armTime: 14000
  },
  cherrybomb: {
    name: '樱桃炸弹',
    cost: 150,
    health: 100,
    cooldown: 50000,
    color: 0xFF0000,
    damage: 1800,
    explosionRadius: 1
  },
  jalapeno: {
    name: '火爆辣椒',
    cost: 125,
    health: 100,
    cooldown: 50000,
    color: 0xFF4500,
    damage: 1800
  }
};

export const ZOMBIE_CONFIG: Record<string, ZombieData> = {
  normal: {
    name: '普通僵尸',
    health: 100,
    speed: 15,
    damage: 50,
    color: 0x6B8E23
  },
  conehead: {
    name: '路障僵尸',
    health: 200,
    speed: 15,
    damage: 50,
    color: 0xFF8C00
  },
  buckethead: {
    name: '铁桶僵尸',
    health: 400,
    speed: 15,
    damage: 50,
    color: 0x708090
  },
  newspaper: {
    name: '报纸僵尸',
    health: 150,
    speed: 15,
    damage: 50,
    color: 0xD3D3D3,
    enrageHealth: 100,
    enrageSpeed: 30
  },
  flag: {
    name: '旗帜僵尸',
    health: 100,
    speed: 18,
    damage: 50,
    color: 0xFF0000
  }
};

export interface PlantData {
  name: string;
  cost: number;
  health: number;
  cooldown: number;
  color: number;
  sunProduction?: number;
  sunInterval?: number;
  damage?: number;
  fireRate?: number;
  shotsPerFire?: number;
  slowEffect?: number;
  armTime?: number;
  explosionRadius?: number;
}

export interface ZombieData {
  name: string;
  health: number;
  speed: number;
  damage: number;
  color: number;
  enrageHealth?: number;
  enrageSpeed?: number;
}
