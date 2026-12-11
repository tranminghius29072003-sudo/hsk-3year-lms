import type { LessonJSON } from '../types/lms';

export const SAMPLE_DAY1_JSON: LessonJSON = {
  day_key: 'DAY-0001',
  lesson_id: 'HAN1-L00',
  title: 'DAY 1: NHẬP MÔN TIẾNG TRUNG — 8 NÉT CƠ BẢN & BÚT THUẬN',
  stage: 'Năm 1 • Giai đoạn 1 (Hán 1 / HSK 1)',
  overview:
    'Bài học riêng cho Day 1: Làm quen cấu tạo chữ Hán tượng hình, 8 nét cơ bản (Vĩnh Tự Bát Pháp) và 7 quy tắc bút thuận chuẩn.',
  youtube_url: 'https://www.youtube.com/watch?v=qHmiiB01RYQ',
  cultural_tip:
    'Chữ 永 (vĩnh cửu) hội tụ đủ 8 nét cơ bản của thư pháp Trung Hoa — các danh sư xưa đều luyện chữ này đầu tiên!',
  boss_profile: {
    name: 'Mực Tiên Bút Thuận',
    title: 'Hộ Pháp Nhập Môn HSK 1',
    taunt_cn: '写好汉字，先懂笔顺！',
    taunt_vn: 'Muốn viết đẹp chữ Hán, hãy vượt qua thử thách bút thuận của ta!',
    maxHp: 120,
    accentColor: '#dc2626',
  },
  theory_sections: [
    {
      heading: '1. Tám nét cơ bản của chữ Hán (永)',
      content_html:
        '<p>Mọi chữ Hán đều được ghép từ <strong>8 nét cơ bản</strong> nằm trọn trong chữ <strong>永 (yǒng)</strong>: Chấm (丶), Ngang (一), Sổ (丨), Phẩy (丿), Mác (㇏), Hắt (㇀), Gập (𠃍), Móc (亅).</p>',
      pro_tip: 'Nét Ngang (一) viết từ trái sang phải; nét Sổ (丨) kéo từ trên xuống dưới.',
    },
    {
      heading: '2. Bảy quy tắc Bút thuận vàng',
      content_html:
        '<p><strong>1. Ngang trước sổ sau (十)</strong> • <strong>2. Phẩy trước mác sau (人)</strong> • <strong>3. Trên trước dưới sau (三)</strong> • <strong>4. Trái trước phải sau (好)</strong> • <strong>5. Ngoài trước trong sau (月)</strong> • <strong>6. Vào trước đóng sau (国)</strong> • <strong>7. Giữa trước hai bên sau (小)</strong>.</p>',
      pro_tip:
        'Với chữ có khung bao kín như 国, viết khung ngoài trước, điền chữ 玉 bên trong rồi mới đóng nét đáy.',
    },
  ],
  dialogues: [
    {
      title: 'Mẫu câu nhập môn Day 1',
      lines: [
        { speaker: 'A', hanzi: '汉字很有意思。', pinyin: 'Hànzì hěn yǒuyìsi.', meaning: 'Chữ Hán rất thú vị.' },
        { speaker: 'B', hanzi: '我喜欢写汉字。', pinyin: 'Wǒ xǐhuan xiě Hànzì.', meaning: 'Tôi thích viết chữ Hán.' },
        { speaker: 'A', hanzi: '中国的大山很美。', pinyin: 'Zhōngguó de dà shān hěn měi.', meaning: 'Núi lớn ở Trung Quốc rất đẹp.' },
        { speaker: 'B', hanzi: '我每天都学习中文。', pinyin: 'Wǒ měitiān dōu xuéxí Zhōngwén.', meaning: 'Mỗi ngày tôi đều học tiếng Trung.' },
      ],
    },
  ],
  reading_passage: {
    title: 'Đoạn đọc hiểu ngắn Day 1',
    chinese_text: '一个人，两个人，三个人。大山，小水。中国汉字很有意思。',
    pinyin_text: 'Yí gè rén, liǎng gè rén, sān gè rén. Dà shān, xiǎo shuǐ. Zhōngguó Hànzì hěn yǒuyìsi.',
    vietnamese_translation:
      'Một người, hai người, ba người. Núi lớn, nước nhỏ. Chữ Hán Trung Quốc rất thú vị.',
  },
  vocabulary: [
    {
      hanzi: '人',
      pinyin: 'rén',
      meaning: 'người, con người',
      type: 'Danh từ',
      category: 'Tượng hình',
      radical_breakdown: 'Phẩy (丿) + Mác (㇏)',
      example_cn: '中国人',
      example_vn: 'Người Trung Quốc',
    },
    {
      hanzi: '大',
      pinyin: 'dà',
      meaning: 'to, lớn',
      type: 'Tính từ',
      category: 'Tượng hình',
      radical_breakdown: 'Ngang (一) + 人',
      example_cn: '大山',
      example_vn: 'Núi lớn',
    },
    {
      hanzi: '小',
      pinyin: 'xiǎo',
      meaning: 'nhỏ, bé',
      type: 'Tính từ',
      category: 'Tượng hình',
      radical_breakdown: 'Giữa trước hai bên sau',
      example_cn: '小水',
      example_vn: 'Dòng nước nhỏ',
    },
    {
      hanzi: '山',
      pinyin: 'shān',
      meaning: 'ngọn núi',
      type: 'Danh từ',
      category: 'Thiên nhiên',
      radical_breakdown: '3 đỉnh núi',
      example_cn: '泰山',
      example_vn: 'Núi Thái Sơn',
    },
    {
      hanzi: '水',
      pinyin: 'shuǐ',
      meaning: 'nước',
      type: 'Danh từ',
      category: 'Thiên nhiên',
      radical_breakdown: 'Dòng chảy ở giữa',
      example_cn: '喝水',
      example_vn: 'Uống nước',
    },
    {
      hanzi: '国',
      pinyin: 'guó',
      meaning: 'đất nước',
      type: 'Danh từ',
      category: 'Khung bao kín',
      radical_breakdown: 'Bộ Vi (囗) + Ngọc (玉)',
      example_cn: '中国',
      example_vn: 'Trung Quốc',
    },
  ],
  sentence_sequencing: [
    {
      meaning_vn: 'Chữ Hán Trung Quốc rất thú vị.',
      chunks: ['中国', '汉字', '很', '有意思', '。'],
      full_pinyin: 'Zhōngguó Hànzì hěn yǒuyìsi.',
    },
    {
      meaning_vn: 'Tôi thích viết chữ Hán.',
      chunks: ['我', '喜欢', '写', '汉字', '。'],
      full_pinyin: 'Wǒ xǐhuan xiě Hànzì.',
    },
  ],
  fill_in_blanks: [
    {
      sentence_parts: ['我喜欢写', '。'],
      blank_answer: '汉字',
      distractors: ['大山', '小水', '中国'],
      translation: 'Tôi thích viết chữ Hán.',
    },
    {
      sentence_parts: ['中', '汉字很有意思。'],
      blank_answer: '国',
      distractors: ['人', '山', '水'],
      translation: 'Chữ Hán Trung Quốc rất thú vị.',
    },
  ],
  practice_drills: [
    {
      type: 'translate_to_cn',
      prompt: 'Dịch sang tiếng Trung: Người Trung Quốc',
      expected_hanzi: '中国人',
      expected_pinyin: 'zhongguo ren',
      hint: '中国 + 人',
    },
    {
      type: 'translate_to_vn',
      prompt: 'Dịch sang tiếng Việt: 汉字很有意思',
      expected_vn: 'Chữ Hán rất thú vị',
      hint: '有意思 = thú vị',
    },
  ],
  quiz_bank: [
    {
      skill: 'Ngữ âm',
      question: "Chữ '人 (con người)' được viết theo quy tắc bút thuận nào?",
      options: ['A. Phẩy trước mác sau', 'B. Mác trước phẩy sau', 'C. Dưới trước trên sau', 'D. Phải trước trái sau'],
      answer: 'A. Phẩy trước mác sau',
      explanation: 'Nét Phẩy (丿) bên trái viết trước, nét Mác (㇏) bên phải viết sau.',
    },
    {
      skill: 'Từ vựng',
      question: "Chữ '国 (quốc gia)' áp dụng quy tắc bút thuận đặc biệt nào?",
      options: ['A. Vào trước đóng sau', 'B. Đóng trước vào sau', 'C. Dưới trước trên sau', 'D. Ngang sau sổ trước'],
      answer: 'A. Vào trước đóng sau',
      explanation: 'Viết khung bao ngoài trước, điền chữ 玉 bên trong rồi đóng nét ngang đáy sau cùng.',
    },
  ],
};
