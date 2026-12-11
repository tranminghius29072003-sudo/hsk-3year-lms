export interface ChinaSpot {
  name_vn: string;
  hanzi: string;
  pinyin: string;
  city: string;
  sentence_cn: string;
  sentence_vn: string;
  earth_url: string;
  gradient: string;
}

export const CHINA_EARTH_SPOTS: ChinaSpot[] = [
  {
    name_vn: 'Vạn Lý Trường Thành',
    hanzi: '万里长城',
    pinyin: 'Wànlǐ Chángchéng',
    city: 'Bắc Kinh',
    sentence_cn: '不到长城非好汉。',
    sentence_vn: 'Chưa đến Trường Thành chưa phải anh hùng.',
    earth_url: 'https://earth.google.com/web/search/Badaling+Great+Wall+Beijing',
    gradient: 'from-amber-700 to-red-900',
  },
  {
    name_vn: 'Tử Cấm Thành',
    hanzi: '故宫博物院',
    pinyin: 'Gùgōng Bówùyuàn',
    city: 'Bắc Kinh',
    sentence_cn: '北京的故宫非常壮观。',
    sentence_vn: 'Cố Cung ở Bắc Kinh vô cùng tráng lệ.',
    earth_url: 'https://earth.google.com/web/search/Forbidden+City+Beijing',
    gradient: 'from-red-700 to-amber-600',
  },
  {
    name_vn: 'Bến Thượng Hải',
    hanzi: '上海外滩',
    pinyin: 'Shànghǎi Wàitān',
    city: 'Thượng Hải',
    sentence_cn: '晚上去上海外滩看夜景很美。',
    sentence_vn: 'Buổi tối đi Bến Thượng Hải ngắm cảnh đêm rất đẹp.',
    earth_url: 'https://earth.google.com/web/search/The+Bund+Shanghai',
    gradient: 'from-indigo-800 to-cyan-700',
  },
  {
    name_vn: 'Tây Hồ Hàng Châu',
    hanzi: '杭州西湖',
    pinyin: 'Hángzhōu Xīhú',
    city: 'Chiết Giang',
    sentence_cn: '上有天堂，下有苏杭。',
    sentence_vn: 'Trên có thiên đàng, dưới có Tô Hàng.',
    earth_url: 'https://earth.google.com/web/search/West+Lake+Hangzhou',
    gradient: 'from-emerald-700 to-teal-900',
  },
  {
    name_vn: 'Binh Mã Dũng',
    hanzi: '兵马俑',
    pinyin: 'Bīngmǎyǒng',
    city: 'Tây An',
    sentence_cn: '西安的兵马俑是世界第八大奇迹。',
    sentence_vn: 'Binh Mã Dũng ở Tây An là kỳ quan thứ 8 của thế giới.',
    earth_url: 'https://earth.google.com/web/search/Terracotta+Army+Xian',
    gradient: 'from-stone-700 to-amber-900',
  },
  {
    name_vn: 'Non Nước Quế Lâm',
    hanzi: '桂林山水',
    pinyin: 'Guìlín Shānshuǐ',
    city: 'Quảng Tây',
    sentence_cn: '桂林山水甲天下。',
    sentence_vn: 'Non nước Quế Lâm đẹp nhất thiên hạ.',
    earth_url: 'https://earth.google.com/web/search/Guilin+Li+River+China',
    gradient: 'from-teal-700 to-emerald-950',
  },
];
