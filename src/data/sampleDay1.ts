import type { LessonJSON } from '../types/lms';

export const SAMPLE_DAY1_JSON: LessonJSON = {
  day_key: 'DAY-0001',
  lesson_id: 'HAN1-L00',
  title: 'DAY 1: NHẬP MÔN CHỮ HÁN — GIẢI MÃ 8 NÉT CƠ BẢN, BÚT THUẬN & TƯ DUY TƯỢNG HÌNH',
  stage: 'Năm 1 • Giai đoạn 1 (Hán 1 / HSK 1)',
  day_focus_type: 'NGÀY 1/4 • TỪ VỰNG & CHIẾT TỰ NỀN TẢNG',
  motivation_quote: {
    quote: '千里之行，始于足下。(Qiānlǐ zhī xíng, shǐ yú zú xià.) — Hành trình vạn dặm bắt đầu từ bước chân đầu tiên.',
    author: 'Lão Tử (Đạo Đức Kinh)',
    tip: 'Đừng cố thuộc lòng chữ Hán như vẽ tranh vô nghĩa. Mỗi chữ Hán là một câu chuyện hình ảnh — hiểu 1 quy tắc hôm nay sẽ giúp bạn nhớ nhanh gấp 5 lần suốt 1.095 ngày tới!',
  },
  overview:
    'Chào mừng bạn bắt đầu lại từ Ngày 1 với tâm thế nhẹ nhàng và bài bản nhất! Hôm nay chúng ta không học vẹt, mà "mở khóa bộ não chữ Hán" qua những câu chuyện vui, hiểu 8 nét cấu tạo (Vĩnh Tự Bát Pháp), 7 quy tắc bút thuận chuẩn và làm chủ 6 chữ Hán tượng hình đầu tiên (人, 大, 小, 山, 水, 国).',
  objectives: [
    'Hiểu bản chất tượng hình của chữ Hán: nhìn hình đoán được nghĩa thay vì học vẹt.',
    'Nhận diện và viết chuẩn 8 nét cơ bản gói gọn trong chữ 永 (yǒng).',
    'Áp dụng thuần thục 7 quy tắc Bút thuận vàng cho mọi chữ Hán sau này.',
    'Ghi nhớ sâu, đọc chuẩn Pinyin và viết đúng 6 chữ Hán nền tảng: 人, 大, 小, 山, 水, 国.',
    'Hoàn thành trọn bộ 12 bài tập phân tầng (50% Dễ — 30% Tư duy — 20% Thực tế).',
  ],
  lesson_parts: [
    'Phần 1: 3 Câu chuyện tình huống vui & Câu hỏi tư duy mở',
    'Phần 2: Lý thuyết siêu chi tiết (8 nét cơ bản + 7 quy tắc bút thuận + 6 từ tượng hình)',
    'Phần 3: 12 Bài tập áp dụng phân tầng (50% Dễ • 30% Tư duy • 20% Thực tế)',
    'Phần 4: Brainstorm bài học & Summary chốt kiến thức',
    'Phần 5: Câu hỏi tư duy dẫn dắt sang Day 2 (Ngữ pháp & Thanh điệu)',
  ],
  story_scenarios: [
    {
      title: 'Tình huống 1: Truyện cười "Anh Tây đi ăn lẩu và chữ 人 vs 入"',
      story:
        'Một anh bạn nước ngoài mới học tiếng Trung đi ăn lẩu ở Bắc Kinh. Thấy biển cửa ghi chữ 入口 (rùkǒu — Lối vào), anh ấy tưởng là 人口 (rénkǒu — Dân số / Cửa dành cho người) nên tự tin đẩy cửa đi thẳng vào… khu vực kho bếp chỉ vì nét Phẩy và nét Mác nhô cao khác nhau đúng 2 milimét!',
      thinking_question:
        'Theo bạn, tại sao người Trung Quốc xưa lại tạo ra chữ 人 (người) chỉ bằng 2 nét chống vào nhau? Nếu bạn phải giải thích cho một đứa trẻ 6 tuổi phân biệt 人 (người) và 入 (vào), bạn sẽ kể câu chuyện gì?',
      open_answer_guide:
        'Gợi ý tư duy mở: Chữ 人 giống dáng người đang bước đi bằng hai chân (nét trái dài hơn chống đỡ). Còn chữ 入 giống mũi tên chĩa vào trong nhà. Không có đáp án duy nhất — miễn hình ảnh bạn tự nghĩ ra giúp bạn nhìn 1 giây là nhớ!',
    },
    {
      title: 'Tình huống 2: Cú sốc "Chữ 大 (to) thêm 1 chấm lại thành 太 (quá) hay 犬 (chó)?"',
      story:
        'Minh đang nhắn tin khen món trà sữa ở Thượng Hải "rất lớn, quá ngon" nhưng gõ nhầm vị trí dấu chấm: định viết 太 (tài — quá) thì lại chọn nhầm 犬 (quǎn — con chó). Cô chủ quán đọc xong vừa cười vừa hỏi: "Cậu muốn mua trà sữa cỡ lớn hay mua đồ cho cún cưng vậy?"',
      thinking_question:
        'Nhìn chữ 大 (người dang hai tay ra = to lớn). Nếu bạn đặt thêm 1 nét chấm ở dưới (太) hoặc ở vai phải (犬), hoặc thêm 1 nét ngang trên đầu (天 - trời), bạn thấy não bộ liên kết các chữ này theo logic nào?',
      open_answer_guide:
        'Gợi ý tư duy mở: 大 là người dang tay; trên đầu người có bầu trời → 天 (thiên/trời); người dang tay to quá mức rơi giọt mồ hôi dưới chân → 太 (thái/quá). Học 1 chữ gốc kéo theo 4 chữ họ hàng!',
    },
    {
      title: 'Tình huống 3: Bí ẩn "Khóa cửa trước khi vào nhà?" (Chữ 国 - Quốc gia)',
      story:
        'Khi mới tập viết chữ 国 (guó — đất nước), nhiều bạn vẽ luôn khung hình vuông kín bưng rồi mới nhét chữ 玉 (ngọc) vào giữa. Thầy giáo thư pháp cười bảo: "Em xây tường kín 4 mặt rồi thì làm sao khiêng viên ngọc quý vào trong nước được?"',
      thinking_question:
        'Nếu áp dụng tư duy đời sống thật ("xây 3 bức tường, đưa đồ vào nhà rồi mới đóng cửa"), bạn có đoán được quy tắc bút thuận của các chữ có khung bao như 回 (về), 园 (vườn), 国 (nước) không?',
      open_answer_guide:
        'Gợi ý tư duy mở: Quy tắc "Vào trước đóng sau" hoàn toàn giống logic ngoài đời thật: dựng khung trái-trên-phải → đưa nội dung (玉) vào trong → cuối cùng mới kéo nét ngang đáy đóng cửa lại!',
    },
  ],
  youtube_url: 'https://www.youtube.com/watch?v=qHmiiB01RYQ',
  cultural_tip:
    'Chữ 永 (yǒng — vĩnh cửu) hội tụ trọn vẹn cả 8 nét cơ bản của thư pháp Trung Hoa (Vĩnh Tự Bát Pháp). Các danh sư thư pháp xưa đều luyện đúng 1 chữ này trước khi viết hàng ngàn chữ khác!',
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
      heading: '1. Giải mã 8 nét cơ bản của chữ Hán (Vĩnh Tự Bát Pháp — 永)',
      focus_tag: 'NỀN TẢNG NÉT BÚT',
      content_html:
        '<p>Dù tiếng Trung có hàng chục nghìn chữ, <strong>100% đều được ghép từ 8 nét cơ bản</strong> nằm gọn trong chữ <strong>永 (yǒng — vĩnh cửu)</strong>:</p><ul><li><strong>1. Chấm (丶 - diǎn):</strong> Nhấn nhẹ từ trên xuống dưới hơi chếch phải.</li><li><strong>2. Ngang (一 - héng):</strong> Kéo dứt khoát từ <em>trái sang phải</em>.</li><li><strong>3. Sổ (丨 - shù):</strong> Kéo thẳng từ <em>trên xuống dưới</em>.</li><li><strong>4. Phẩy (丿 - piě):</strong> Vuốt cong từ <em>trên-phải xuống dưới-trái</em>.</li><li><strong>5. Mác (㇏ - nà):</strong> Kéo từ <em>trên-trái xuống dưới-phải</em>, nhấn nhẹ ở đuôi.</li><li><strong>6. Hắt (㇀ - tí):</strong> Đá nhanh từ <em>dưới-trái lên trên-phải</em>.</li><li><strong>7. Gập (𠃍 - zhé):</strong> Đi ngang rồi bẻ góc vuông đi xuống trong 1 nét liền.</li><li><strong>8. Móc (亅 - gōu):</strong> Kết thúc nét sổ bằng một cú móc ngược nhẹ lên trên.</li></ul>',
      deep_explanation:
        'Tại sao phải nhớ đúng hướng kéo nét? Vì khi viết nhanh hoặc gõ tay trên điện thoại, hệ thống nhận diện chữ viết tay (Handwriting) dựa vào hướng kéo nét để đoán chữ. Viết đúng hướng giúp chữ cân đối tự nhiên và viết nhanh gấp đôi.',
      examples: [
        { cn: '一、二、三', pinyin: 'yī, èr, sān', vn: '1, 2, 3 — Luyện nét Ngang (trái → phải)' },
        { cn: '十', pinyin: 'shí', vn: 'Số 10 — Ngang trước, Sổ sau' },
        { cn: '永', pinyin: 'yǒng', vn: 'Vĩnh cửu — Hội tụ đủ cả 8 nét cơ bản' },
      ],
      pro_tip: 'Mẹo 3 giây: Ngang luôn đi Trái → Phải, Sổ luôn đi Trên → Dưới. Tuyệt đối không vẽ ngược từ dưới lên!',
    },
    {
      heading: '2. Bảy Quy Tắc Bút Thuận Vàng (Viết chuẩn mọi chữ Hán)',
      focus_tag: 'QUY TẮC BÚT THUẬN',
      content_html:
        '<p>Để không bao giờ lúng túng khi gặp chữ mới, chỉ cần nhớ đúng <strong>7 quy tắc vàng</strong> sau:</p><ol><li><strong>Ngang trước, Sổ sau:</strong> Chữ <strong>十</strong> (kéo 一 trước, rồi mới kéo 丨).</li><li><strong>Phẩy trước, Mác sau:</strong> Chữ <strong>人</strong>, <strong>大</strong> (vuốt 丿 bên trái trước, kéo ㇏ bên phải sau).</li><li><strong>Trên trước, Dưới sau:</strong> Chữ <strong>三</strong> (viết lần lượt từng tầng từ trên xuống).</li><li><strong>Trái trước, Phải sau:</strong> Chữ <strong>好</strong> (viết bộ 女 bên trái trước, bộ 子 bên phải sau).</li><li><strong>Ngoài trước, Trong sau:</strong> Chữ <strong>月</strong>, <strong>同</strong> (dựng khung ngoài trước, điền nét bên trong sau).</li><li><strong>Vào trước, Đóng sau:</strong> Chữ <strong>国</strong>, <strong>回</strong> (dựng 3 mặt khung → viết lõi trong → đóng nét đáy sau cùng).</li><li><strong>Giữa trước, Hai bên sau:</strong> Chữ <strong>小</strong>, <strong>水</strong> (viết trục đứng giữa trước để giữ cân bằng, rồi mới chấm hai bên).</li></ol>',
      deep_explanation:
        'Hãy coi mỗi chữ Hán như một ngôi nhà đặt trong ô vuông (Ô Mễ 米字格). 7 quy tắc này sinh ra để tay cầm bút di chuyển tự nhiên từ góc trên-trái xuống góc dưới-phải mà không bị lem mực và giúp chữ đứng vững ở tâm ô.',
      examples: [
        { cn: '小', pinyin: 'xiǎo', vn: 'Nhỏ — Trục giữa 亅 trước, hai chấm hai bên sau' },
        { cn: '国', pinyin: 'guó', vn: 'Đất nước — Bộ Vi (囗) bao lấy viên ngọc (玉), đóng đáy sau cùng' },
        { cn: '中国 / 中国人', pinyin: 'Zhōngguó / Zhōngguó rén', vn: 'Trung Quốc / Người Trung Quốc (ghép từ 国 và 人)' },
        { cn: '大山 / 小水', pinyin: 'dà shān / xiǎo shuǐ', vn: 'Núi lớn / Dòng nước nhỏ (ghép từ 大, 山, 小, 水)' },
      ],
      pro_tip: 'Mở tab "Từ vựng & Viết" ngay bên cạnh để bật chế độ Hanzi Writer chấm từng nét theo đúng 7 quy tắc này!',
    },
    {
      heading: '3. Bảng 6 Chữ Hán Nền Tảng Day 1 (Học chắc 100% trước khi làm bài tập)',
      focus_tag: '6 TỪ CỐT LÕI DAY 1',
      content_html:
        '<p>Toàn bộ 12 bài tập bên dưới <strong>CHỈ xoay quanh đúng 6 chữ Hán cốt lõi + 2 câu giao tiếp mẫu</strong> bạn học ngay tại đây (không đố từ ngoài bài!):</p><ul><li><strong>人 (rén):</strong> người — 2 nét (Phẩy trước, Mác sau). Ghép: <strong>中国人</strong> (người Trung Quốc).</li><li><strong>大 (dà):</strong> to, lớn — 3 nét (Ngang → Phẩy → Mác). Mở rộng từ truyện: <strong>天</strong> (trời = nét ngang trên 大), <strong>太</strong> (quá = dấu chấm dưới 大).</li><li><strong>小 (xiǎo):</strong> nhỏ, bé — 3 nét (Giữa trước, hai bên sau). Ghép: <strong>小水</strong> (nước nhỏ).</li><li><strong>山 (shān):</strong> núi — 3 nét (Sổ giữa → Sổ-gập-ngang → Sổ phải). Ghép: <strong>大山</strong> (núi lớn), <strong>山水</strong> (sơn thủy / non nước).</li><li><strong>水 (shuǐ):</strong> nước — 4 nét (Giữa trước, hai bên sau). Ghép: <strong>小水</strong> (nước nhỏ).</li><li><strong>国 (guó):</strong> đất nước — 8 nét (Vào trước, Đóng sau: khung 囗 + 玉 ở giữa + đóng đáy). Ghép: <strong>中国</strong> (Trung Quốc).</li></ul>',
      deep_explanation:
        'Chỉ cần nắm vững 6 chữ đơn này, bạn đã tự ghép và đọc hiểu ngay được 6 từ ghép thực tế: 中国 (Trung Quốc), 中国人 (người Trung Quốc), 大山 (núi lớn), 小水 (nước nhỏ), 山水 (sơn thủy), 大人 (người lớn)!',
      examples: [
        { cn: '汉字很有意思。', pinyin: 'Hànzì hěn yǒuyìsi.', vn: 'Chữ Hán rất thú vị.' },
        { cn: '我喜欢写汉字。', pinyin: 'Wǒ xǐhuan xiě Hànzì.', vn: 'Tôi thích viết chữ Hán.' },
      ],
      pro_tip: 'Hãy đọc to cả 6 chữ ít nhất 2 lượt trước khi kéo xuống làm 12 bài tập nhé!',
    },
  ],
  dialogues: [
    {
      title: 'Hội thoại nhập môn Day 1',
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
    { hanzi: '人', pinyin: 'rén', meaning: 'người, con người', type: 'Danh từ', category: 'Tượng hình', radical_breakdown: 'Phẩy (丿) + Mác (㇏) — dáng người bước đi', example_cn: '中国人', example_vn: 'Người Trung Quốc' },
    { hanzi: '大', pinyin: 'dà', meaning: 'to, lớn', type: 'Tính từ', category: 'Tượng hình', radical_breakdown: 'Ngang (一) + 人 — người dang rộng hai tay', example_cn: '大山', example_vn: 'Núi lớn' },
    { hanzi: '小', pinyin: 'xiǎo', meaning: 'nhỏ, bé', type: 'Tính từ', category: 'Tượng hình', radical_breakdown: 'Trục giữa (亅) + 2 chấm nhỏ hai bên', example_cn: '小水', example_vn: 'Dòng nước nhỏ' },
    { hanzi: '山', pinyin: 'shān', meaning: 'ngọn núi', type: 'Danh từ', category: 'Thiên nhiên', radical_breakdown: 'Tượng hình 3 đỉnh núi nhấp nhô', example_cn: '泰山', example_vn: 'Núi Thái Sơn' },
    { hanzi: '水', pinyin: 'shuǐ', meaning: 'nước', type: 'Danh từ', category: 'Thiên nhiên', radical_breakdown: 'Dòng suối chảy ở giữa + tia nước hai bên', example_cn: '喝水', example_vn: 'Uống nước' },
    { hanzi: '国', pinyin: 'guó', meaning: 'đất nước, quốc gia', type: 'Danh từ', category: 'Khung bao kín', radical_breakdown: 'Bộ Vi (囗 - biên giới) + 玉 (ngọc quý)', example_cn: '中国', example_vn: 'Trung Quốc' },
  ],
  tiered_exercises: [
    // === 50% DỄ (6 BÀI TẬP TỔNG HỢP KIẾN THỨC) ===
    {
      id: 'ex-1',
      tier: 'easy',
      title: 'Bài 1 (Dễ): Nhận diện 8 nét cơ bản',
      instruction: 'Gọi tên và viết hướng kéo chuẩn của các nét sau:',
      sub_items: [
        { prompt: 'a) Nét 一 gọi là gì và kéo theo hướng nào?', hint: 'Nằm ngang như đường chân trời', sample_answer: 'Nét Ngang (héng) — kéo từ trái sang phải.' },
        { prompt: 'b) Nét 丨 gọi là gì và kéo theo hướng nào?', hint: 'Đứng thẳng như thân cây', sample_answer: 'Nét Sổ (shù) — kéo từ trên xuống dưới.' },
      ],
    },
    {
      id: 'ex-2',
      tier: 'easy',
      title: 'Bài 2 (Dễ): Khớp quy tắc Bút thuận với chữ mẫu',
      instruction: 'Mỗi chữ sau áp dụng quy tắc bút thuận nào trong 7 quy tắc vàng?',
      sub_items: [
        { prompt: 'a) Chữ 十 (số 10) áp dụng quy tắc nào?', hint: 'Có 1 nét ngang và 1 nét sổ', sample_answer: 'Ngang trước, Sổ sau.' },
        { prompt: 'b) Chữ 三 (số 3) áp dụng quy tắc nào?', hint: 'Gồm 3 tầng ngang xếp chồng', sample_answer: 'Trên trước, Dưới sau.' },
      ],
    },
    {
      id: 'ex-3',
      tier: 'easy',
      title: 'Bài 3 (Dễ): Ghép chữ Hán — Pinyin — Nghĩa',
      instruction: 'Điền Pinyin và nghĩa tiếng Việt cho các chữ tượng hình vừa học:',
      sub_items: [
        { prompt: 'a) 山 — Pinyin và nghĩa là gì?', hint: '3 đỉnh nhấp nhô', sample_answer: 'shān — ngọn núi.' },
        { prompt: 'b) 水 — Pinyin và nghĩa là gì?', hint: 'Dòng chảy ở giữa', sample_answer: 'shuǐ — nước.' },
      ],
    },
    {
      id: 'ex-4',
      tier: 'easy',
      title: 'Bài 4 (Dễ): Đếm số nét chuẩn xác',
      instruction: 'Đếm số nét của từng chữ (nhớ quy tắc nét Gập 𠃍 chỉ tính là 1 nét!):',
      sub_items: [
        { prompt: 'a) Chữ 人 và 大 lần lượt có mấy nét?', hint: '大 = 一 + 人', sample_answer: '人 có 2 nét; 大 có 3 nét.' },
        { prompt: 'b) Chữ 山 có mấy nét?', hint: 'Sổ giữa → Sổ-gập-ngang → Sổ phải', sample_answer: '山 có 3 nét (giữa trước, rồi nét gập trái-đáy, cuối cùng sổ phải).' },
      ],
    },
    {
      id: 'ex-5',
      tier: 'easy',
      title: 'Bài 5 (Dễ): Cặp từ trái nghĩa cơ bản',
      instruction: 'Hoàn thành cụm từ ghép đối lập quen thuộc:',
      sub_items: [
        { prompt: 'a) Núi lớn = ? (Hán tự + Pinyin)', hint: '大 + 山', sample_answer: '大山 (dà shān).' },
        { prompt: 'b) Dòng nước nhỏ = ? (Hán tự + Pinyin)', hint: '小 + 水', sample_answer: '小水 (xiǎo shuǐ).' },
      ],
    },
    {
      id: 'ex-6',
      tier: 'easy',
      title: 'Bài 6 (Dễ): Chiết tự nhanh chữ 国 (Quốc gia)',
      instruction: 'Tách cấu tạo chữ 国 thành 2 bộ phận chính:',
      sub_items: [
        { prompt: 'a) Khung bên ngoài của chữ 国 là bộ gì, tượng trưng cho điều gì?', hint: 'Bao quanh 4 phía', sample_answer: 'Bộ Vi (囗) — tượng trưng cho biên giới đất nước.' },
        { prompt: 'b) Phần bên trong là chữ gì và nét cuối cùng khi viết 国 là nét nào?', hint: 'Đóng cửa sau cùng', sample_answer: 'Bên trong là chữ 玉 (ngọc quý); nét cuối cùng là nét Ngang đáy đóng khung lại.' },
      ],
    },
    // === 30% TƯ DUY & MỞ RỘNG (4 BÀI TẬP) ===
    {
      id: 'ex-7',
      tier: 'thinking',
      title: 'Bài 7 (Tư duy): Suy luận chữ mới từ chữ gốc 大',
      instruction: 'Dùng tư duy chiết tự vừa học để đoán nghĩa các chữ mở rộng từ 大:',
      sub_items: [
        { prompt: 'a) Trên đầu chữ 大 (người dang tay) có 1 nét ngang phủ lên thành chữ 天 (tiān). Nghĩa là gì?', hint: 'Cái gì ở trên cao nhất trên đầu con người?', sample_answer: '天 (tiān) = Trời / Bầu trời / Ngày.' },
        { prompt: 'b) Dưới chân chữ 大 có 1 dấu chấm thành 太 (tài). Dùng khi muốn nhấn mạnh mức độ gì?', hint: 'Quá sức, vượt mức bình thường', sample_answer: '太 (tài) = Quá, lắm (VD: 太好了 = Tuyệt quá!).' },
      ],
    },
    {
      id: 'ex-8',
      tier: 'thinking',
      title: 'Bài 8 (Tư duy): So sánh bẫy dễ nhầm 人 vs 入 & 小 vs 水',
      instruction: 'Tự đặt ra 1 dấu hiệu nhận diện riêng để không bao giờ nhầm:',
      sub_items: [
        { prompt: 'a) Khác biệt cốt lõi về nét vẽ giữa 人 (rén) và 入 (rù) là gì?', hint: 'Nhìn đỉnh giao nhau của hai nét', sample_answer: '人 có nét Phẩy trái cao hơn; 入 có nét Mác phải cao hơn đổ vào trong.' },
        { prompt: 'b) Chữ 小 và 水 cùng áp dụng quy tắc bút thuận nào?', hint: 'Quy tắc số 7', sample_answer: 'Cùng áp dụng quy tắc "Giữa trước, Hai bên sau" (viết trục giữa trước).' },
      ],
    },
    {
      id: 'ex-9',
      tier: 'thinking',
      title: 'Bài 9 (Tư duy mở rộng): Đoán nghĩa từ ghép thông minh',
      instruction: 'Bạn chưa học từ ghép dưới đây nhưng đã biết từng chữ lẻ — hãy đoán nghĩa:',
      sub_items: [
        { prompt: 'a) 山水 (shānshuǐ) nghĩa là gì trong nghệ thuật Trung Hoa?', hint: '山 (núi) + 水 (nước)', sample_answer: 'Sơn thủy / Phong cảnh non nước (tranh sơn thủy).' },
        { prompt: 'b) 大人 (dàrén) nghĩa là gì?', hint: '大 (lớn) + 人 (người)', sample_answer: 'Người lớn (hoặc "Đại nhân" trong phim cổ trang).' },
      ],
    },
    {
      id: 'ex-10',
      tier: 'thinking',
      title: 'Bài 10 (Tư duy): Sửa lỗi bút thuận sai của người mới học',
      instruction: 'Một bạn mới học viết chữ 国 bằng cách vẽ hết 4 cạnh hình vuông trước rồi mới viết 玉 ở giữa.',
      sub_items: [
        { prompt: 'a) Bạn ấy đã vi phạm quy tắc nào?', hint: 'Quy tắc số 6', sample_answer: 'Vi phạm quy tắc "Vào trước, Đóng sau".' },
        { prompt: 'b) Hãy chỉ lại đúng 3 bước viết chữ 国 cho bạn ấy:', hint: 'Khung 3 mặt → lõi → đáy', sample_answer: 'Bước 1: Viết Sổ trái + Ngang-gập phải. Bước 2: Viết chữ 玉 bên trong. Bước 3: Kéo nét Ngang đáy đóng khung.' },
      ],
    },
    // === 20% TÌNH HUỐNG THỰC TẾ (2 BÀI TẬP — 100% BÁM SÁT 6 CHỮ & MẪU CÂU ĐÃ HỌC) ===
    {
      id: 'ex-11',
      tier: 'real_world',
      title: 'Bài 11 (Thực tế): Đọc nhanh biển hiệu & menu dùng đúng chữ 大 / 小 / 水 / 国 vừa học',
      instruction: 'Bạn đang đi du lịch Trung Quốc và gặp các cụm từ có chứa đúng chữ đã học ở Mục 3 — hãy chọn phương án đúng:',
      sub_items: [
        { prompt: 'a) Trên menu quán trà sữa có 2 cỡ ghi chữ 大 và 小. Bạn muốn gọi cỡ LỚN thì chỉ vào chữ nào, đọc Pinyin là gì?', hint: 'Xem lại bảng 6 chữ ở Mục 3', sample_answer: 'Chỉ vào chữ 大 (dà — to, lớn)!' },
        { prompt: 'b) Bạn khát nước và nhìn thấy chai nước ghi chữ 山水 hoặc 水 trên kệ. Chữ 水 (shuǐ) và 山水 (shānshuǐ) nghĩa là gì?', hint: '山 (núi) + 水 (nước)', sample_answer: '水 (shuǐ) = nước; 山水 (shānshuǐ) = nước suối núi / non nước.' },
      ],
    },
    {
      id: 'ex-12',
      tier: 'real_world',
      title: 'Bài 12 (Thực tế): Viết câu ngắn & luyện bút thuận chuẩn 100%',
      instruction: 'Áp dụng đúng 2 câu mẫu và bảng 6 chữ ở Mục 3 vào thực hành:',
      sub_items: [
        { prompt: 'a) Dựa vào 2 câu mẫu ở Mục 3, câu "Tôi thích viết chữ Hán" viết bằng chữ Hán và Pinyin thế nào?', hint: '我喜欢写汉字', sample_answer: '我喜欢写汉字。(Wǒ xǐhuan xiě Hànzì.)' },
        { prompt: 'b) Mở tab "Từ vựng & Viết" → hoàn thành chấm nét chuẩn 2 chữ 人 và 国 trên Hanzi Writer!', hint: 'Bấm nút Thi Chấm Thứ Tự Nét', sample_answer: 'Hoàn thành 100% bút thuận chữ 人 (Phẩy trước Mác sau) & 国 (Vào trước Đóng sau).' },
      ],
    },
  ],
  sentence_sequencing: [
    { meaning_vn: 'Chữ Hán Trung Quốc rất thú vị.', chunks: ['中国', '汉字', '很', '有意思', '。'], full_pinyin: 'Zhōngguó Hànzì hěn yǒuyìsi.' },
    { meaning_vn: 'Tôi thích viết chữ Hán.', chunks: ['我', '喜欢', '写', '汉字', '。'], full_pinyin: 'Wǒ xǐhuan xiě Hànzì.' },
  ],
  fill_in_blanks: [
    { sentence_parts: ['我喜欢写', '。'], blank_answer: '汉字', distractors: ['大山', '小水', '中国'], translation: 'Tôi thích viết chữ Hán.' },
    { sentence_parts: ['中', '汉字很有意思。'], blank_answer: '国', distractors: ['人', '山', '水'], translation: 'Chữ Hán Trung Quốc rất thú vị.' },
  ],
  practice_drills: [
    { type: 'translate_to_cn', prompt: 'Dịch sang tiếng Trung: Người Trung Quốc', expected_hanzi: '中国人', expected_pinyin: 'zhongguo ren', hint: '中国 + 人' },
    { type: 'translate_to_vn', prompt: 'Dịch sang tiếng Việt: 汉字很有意思', expected_vn: 'Chữ Hán rất thú vị', hint: '有意思 = thú vị' },
  ],
  quiz_bank: [
    {
      skill: 'Ngữ âm & Bút thuận',
      question: "Chữ '人 (con người)' được viết theo quy tắc bút thuận nào?",
      options: ['A. Phẩy trước mác sau', 'B. Mác trước phẩy sau', 'C. Dưới trước trên sau', 'D. Phải trước trái sau'],
      answer: 'A. Phẩy trước mác sau',
      explanation: 'Nét Phẩy (丿) bên trái viết trước, nét Mác (㇏) bên phải viết sau.',
      audioText: '人',
    },
    {
      skill: 'Từ vựng & Bút thuận',
      question: "Chữ '国 (quốc gia)' áp dụng quy tắc bút thuận đặc biệt nào?",
      options: ['A. Vào trước đóng sau', 'B. Đóng trước vào sau', 'C. Dưới trước trên sau', 'D. Ngang sau sổ trước'],
      answer: 'A. Vào trước đóng sau',
      explanation: 'Viết khung bao ngoài trước, điền chữ 玉 bên trong rồi đóng nét ngang đáy sau cùng.',
      audioText: '国',
    },
    {
      skill: 'Tư duy mở rộng',
      question: "Khi ghép 山 (núi) + 水 (nước) thành 山水, cụm từ này mang nghĩa gì?",
      options: ['A. Sơn thủy / Phong cảnh non nước', 'B. Nước uống đóng chai', 'C. Núi lửa phun trào', 'D. Biển cả mênh mông'],
      answer: 'A. Sơn thủy / Phong cảnh non nước',
      explanation: '山水 (shānshuǐ) nghĩa là sơn thủy, non nước hữu tình.',
      audioText: '山水',
    },
  ],
  brainstorm_prompts: [
    'Trong 6 chữ hôm nay (人, 大, 小, 山, 水, 国), chữ nào bạn thấy dễ nhớ nhất và bạn tự nghĩ ra hình ảnh gì cho chữ đó?',
    'Nếu phải dạy lại 7 quy tắc bút thuận cho một người bạn trong đúng 30 giây, bạn sẽ tóm gọn thành câu thần chú nào?',
  ],
  summary_points: [
    'Mọi chữ Hán đều cấu tạo từ 8 nét cơ bản nằm trong chữ 永 (yǒng).',
    '7 quy tắc bút thuận vàng: Ngang-Sổ, Phẩy-Mác, Trên-Dưới, Trái-Phải, Ngoài-Trong, Vào-Đóng, Giữa-Hai bên.',
    '6 chữ tượng hình nền tảng đã nắm vững: 人 (rén), 大 (dà), 小 (xiǎo), 山 (shān), 水 (shuǐ), 国 (guó).',
  ],
  next_day_bridge: {
    teaser_question:
      'Bạn đã biết viết chữ 人 và 国 rất chuẩn — nhưng tại sao cùng âm "ma" trong tiếng Trung lại có lúc là "mẹ (mā)", có lúc là "con ngựa (mǎ)", có lúc lại là "mắng (mà)"? Điều gì tạo nên sức mạnh biến hóa đó?',
    preview_topic: 'DAY 2: Giải mã 4 Thanh điệu Tiếng Trung, Biến điệu thanh 3 & Mẫu câu chào hỏi đầu tiên (你好)!',
  },
};
