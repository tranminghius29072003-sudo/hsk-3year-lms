import type { LessonJSON } from '../types/lms';

export const SAMPLE_EN_DAY1_JSON: LessonJSON = {
  day_key: 'EN-0001',
  lesson_id: 'ENG-L01',
  title: 'DAY 1 (ENGLISH): AIRPORT, TRAVEL & DAILY FLUENCY',
  stage: 'English Mastery • Stage 1 (CEFR A2 → IELTS 6.5)',
  overview:
    'Master high-frequency travel & daily English expressions, natural linking pronunciation, and active listening drills.',
  youtube_url: 'https://www.youtube.com/watch?v=jul2urHAzIQ',
  cultural_tip:
    'In spoken English, native speakers link consonants to vowels — e.g., "check in" sounds like "che-kin" and "boarding pass" flows smoothly!',
  boss_profile: {
    name: 'Captain Pronunciation',
    title: 'Global English Guardian',
    taunt_cn: 'Ready for takeoff? Show me your English fluency!',
    taunt_vn: 'Sẵn sàng cất cánh chưa? Cho ta thấy độ trôi chảy tiếng Anh của bạn nào!',
    maxHp: 130,
    accentColor: '#2563eb',
  },
  theory_sections: [
    {
      heading: '1. Natural Travel & Daily Expressions',
      content_html:
        '<p>Use polite modal structures like <strong>"Could I have a window seat?"</strong> and <strong>"Where is the boarding gate?"</strong> to sound immediately natural in English conversations.</p>',
      pro_tip: 'Stress the content words (WINDOW seat, BOARDING gate) and keep function words light.',
    },
    {
      heading: '2. Listening Strategy: Shadowing & Chunking',
      content_html:
        '<p>Instead of translating word-by-word, train your ear on <strong>meaningful chunks</strong>: <em>"grab a coffee"</em>, <em>"catch a flight"</em>, <em>"on schedule"</em>.</p>',
      pro_tip: 'Listen once at normal speed (1.0x), then shadow at 0.85x to lock in rhythm.',
    },
  ],
  dialogues: [
    {
      title: 'At the Airport Check-in Counter',
      lines: [
        { speaker: 'A', hanzi: 'Good evening! May I see your passport and boarding pass?', pinyin: '/ɡʊd ˈiːvnɪŋ/', meaning: 'Chào buổi tối! Cho tôi xem hộ chiếu và thẻ lên máy bay của bạn nhé?' },
        { speaker: 'B', hanzi: 'Here you go. Could I possibly get a window seat?', pinyin: '/hɪər juː ɡoʊ/', meaning: 'Đây ạ. Tôi có thể xin ghế cạnh cửa sổ được không?' },
        { speaker: 'A', hanzi: 'Sure! Seat 14A is available. Your flight departs on schedule.', pinyin: '/ʃʊr siːt fɔːrˈtiːn eɪ/', meaning: 'Chắc chắn rồi! Ghế 14A còn trống. Chuyến bay khởi hành đúng giờ.' },
        { speaker: 'B', hanzi: 'Thank you so much! I will grab a coffee before boarding.', pinyin: '/θæŋk juː soʊ mʌtʃ/', meaning: 'Cảm ơn nhiều! Tôi sẽ mua ly cà phê trước khi lên máy bay.' },
      ],
    },
  ],
  reading_passage: {
    title: 'A Productive Study Flight',
    chinese_text: 'Traveling across the world is exciting. Sitting by the window above the clouds helps me stay focused and practice English every single day.',
    pinyin_text: 'Focus Flight Reading • Level A2–B1',
    vietnamese_translation: 'Du lịch vòng quanh thế giới thật thú vị. Ngồi bên cửa sổ trên tầng mây giúp tôi tập trung và luyện tiếng Anh mỗi ngày.',
  },
  vocabulary: [
    { hanzi: 'boarding pass', pinyin: '/ˈbɔːrdɪŋ pæs/', meaning: 'thẻ lên máy bay', type: 'Noun', category: 'Travel', radical_breakdown: 'board (lên tàu) + pass (vé)', example_cn: 'Please keep your boarding pass ready.', example_vn: 'Vui lòng chuẩn bị sẵn thẻ lên máy bay.' },
    { hanzi: 'window seat', pinyin: '/ˈwɪndoʊ siːt/', meaning: 'ghế cạnh cửa sổ', type: 'Noun', category: 'Travel', radical_breakdown: 'window + seat', example_cn: 'I always prefer a window seat.', example_vn: 'Tôi luôn thích ghế cạnh cửa sổ.' },
    { hanzi: 'on schedule', pinyin: '/ɒn ˈskedʒuːl/', meaning: 'đúng lịch trình / đúng giờ', type: 'Phrase', category: 'Daily', radical_breakdown: 'on + schedule', example_cn: 'The flight arrived on schedule.', example_vn: 'Chuyến bay đã hạ cánh đúng giờ.' },
    { hanzi: 'focused', pinyin: '/ˈfoʊkəst/', meaning: 'tập trung cao độ', type: 'Adjective', category: 'Study', radical_breakdown: 'focus + -ed', example_cn: 'Stay focused for 25 minutes.', example_vn: 'Hãy tập trung trong 25 phút.' },
    { hanzi: 'departure', pinyin: '/dɪˈpɑːrtʃər/', meaning: 'giờ khởi hành', type: 'Noun', category: 'Travel', radical_breakdown: 'depart + -ure', example_cn: 'Check the departure board.', example_vn: 'Hãy kiểm tra bảng giờ khởi hành.' },
    { hanzi: 'fluent', pinyin: '/ˈfluːənt/', meaning: 'trôi chảy, lưu loát', type: 'Adjective', category: 'Study', radical_breakdown: 'flu- (flow) + -ent', example_cn: 'She speaks fluent English and Chinese.', example_vn: 'Cô ấy nói tiếng Anh và tiếng Trung lưu loát.' },
  ],
  sentence_sequencing: [
    { meaning_vn: 'Tôi có thể xin ghế cạnh cửa sổ không?', chunks: ['Could', 'I', 'get', 'a', 'window seat?'], full_pinyin: '/kʊd aɪ ɡet ə ˈwɪndoʊ siːt/' },
    { meaning_vn: 'Chuyến bay khởi hành đúng giờ.', chunks: ['Your', 'flight', 'departs', 'on', 'schedule.'], full_pinyin: '/jʊr flaɪt dɪˈpɑːrts ɒn ˈskedʒuːl/' },
  ],
  fill_in_blanks: [
    { sentence_parts: ['Could I get a ', ' please?'], blank_answer: 'window seat', distractors: ['departure', 'fluent', 'focused'], translation: 'Cho tôi xin ghế cạnh cửa sổ nhé?' },
    { sentence_parts: ['The plane departed right ', '.'], blank_answer: 'on schedule', distractors: ['boarding pass', 'fluent', 'window seat'], translation: 'Máy bay đã cất cánh đúng giờ.' },
  ],
  practice_drills: [
    { type: 'translate_to_cn', prompt: 'Dịch sang tiếng Anh: Thẻ lên máy bay', expected_hanzi: 'boarding pass', expected_pinyin: 'boarding pass', hint: 'boarding + pass' },
    { type: 'translate_to_vn', prompt: 'Dịch sang tiếng Việt: Stay focused', expected_vn: 'Giữ tập trung', hint: 'focused = tập trung' },
  ],
  quiz_bank: [
    {
      skill: 'Listening & Vocab',
      question: 'What document do you show at the gate to enter the airplane?',
      options: ['A. Boarding pass', 'B. Window seat', 'C. On schedule', 'D. Departure lounge'],
      answer: 'A. Boarding pass',
      explanation: 'A boarding pass (thẻ lên máy bay) shows your seat number and gate.',
      audioText: 'boarding pass',
    },
    {
      skill: 'Communication',
      question: 'Which phrase means "arriving or leaving at the exact planned time"?',
      options: ['A. On schedule', 'B. Grab a coffee', 'C. Window seat', 'D. Stay focused'],
      answer: 'A. On schedule',
      explanation: '"On schedule" means đúng giờ / đúng lịch trình.',
      audioText: 'on schedule',
    },
  ],
};
