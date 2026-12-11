import type { CropId, GardenState } from '../types/lms';

export interface CropInfo {
  id: CropId;
  name: string;
  hanzi: string;
  pinyin: string;
  emoji: string;
  seedCost: number;
  coinReward: number;
  petExpReward: number;
  color: string;
  desc: string;
}

export const CROP_CATALOG: Record<CropId, CropInfo> = {
  bamboo: {
    id: 'bamboo',
    name: 'Trúc Xanh',
    hanzi: '翠竹',
    pinyin: 'cuìzhú',
    emoji: '🎋',
    seedCost: 1,
    coinReward: 30,
    petExpReward: 25,
    color: '#22c55e',
    desc: 'Món khoái khẩu của Gấu Trúc, lớn nhanh và xanh mát.',
  },
  oolong: {
    id: 'oolong',
    name: 'Trà Ô Long',
    hanzi: '乌龙茶',
    pinyin: 'wūlóngchá',
    emoji: '🍵',
    seedCost: 1,
    coinReward: 42,
    petExpReward: 30,
    color: '#10b981',
    desc: 'Lá trà thơm giúp tăng tinh thần tự học mỗi buổi tối.',
  },
  peony: {
    id: 'peony',
    name: 'Hoa Mẫu Đơn',
    hanzi: '牡丹',
    pinyin: 'mǔdan',
    emoji: '🌺',
    seedCost: 2,
    coinReward: 65,
    petExpReward: 40,
    color: '#ec4899',
    desc: 'Quốc sắc thiên hương — nở rực rỡ trên đảo 3D.',
  },
  peach: {
    id: 'peach',
    name: 'Đào Tiên',
    hanzi: '仙桃',
    pinyin: 'xiāntáo',
    emoji: '🍑',
    seedCost: 2,
    coinReward: 85,
    petExpReward: 55,
    color: '#fb7185',
    desc: 'Cây đào trĩu quả, thưởng Xu Hán Tự cực cao.',
  },
  ginseng: {
    id: 'ginseng',
    name: 'Nhân Sâm Vàng',
    hanzi: '人参',
    pinyin: 'rénshēn',
    emoji: '✨',
    seedCost: 3,
    coinReward: 130,
    petExpReward: 80,
    color: '#f59e0b',
    desc: 'Linh dược quý hiếm dành cho học giả kiên trì.',
  },
};

export interface DecorItem {
  id: string;
  name: string;
  hanzi: string;
  cost: number;
  emoji: string;
  desc: string;
}

export const DECOR_CATALOG: DecorItem[] = [
  { id: 'lanterns', name: 'Đèn Lồng Đỏ', hanzi: '红灯笼', cost: 60, emoji: '🏮', desc: 'Thắp sáng 4 góc đảo 3D bằng ánh đèn lồng ấm áp.' },
  { id: 'pavilion', name: 'Đình Uống Trà', hanzi: '茶亭', cost: 140, emoji: '🏯', desc: 'Dựng mái đình cổ Trung Hoa ngay trên đảo.' },
  { id: 'pond', name: 'Hồ Sen & Cá Koi 3D', hanzi: '荷花池', cost: 180, emoji: '🐟', desc: 'Thêm hồ nước ngọc bích kèm đàn Cá Koi 3D bơi lội.' },
  { id: 'crane', name: 'Hạc Tiên 3D Bay Lượn', hanzi: '仙鹤', cost: 240, emoji: '🕊️', desc: 'Triệu hồi Hạc Tiên 3D sải cánh bay quanh hòn đảo.' },
];

export function createInitialGarden(): GardenState {
  return {
    water: 8,
    sun: 6,
    seeds: 5,
    coins: 50,
    petName: 'Tiểu Hiên (小轩)',
    petType: 'panda',
    petLevel: 1,
    petExp: 20,
    petMood: 90,
    harvestCount: 0,
    unlockedDecor: ['lanterns'],
    plots: Array.from({ length: 9 }, (_, i) => ({
      index: i,
      cropId: i === 4 ? 'bamboo' : i === 1 ? 'oolong' : null,
      growth: i === 4 ? 75 : i === 1 ? 45 : 0,
      plantedAt: i === 4 || i === 1 ? Date.now() : null,
    })),
  };
}
