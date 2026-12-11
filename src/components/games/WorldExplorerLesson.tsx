import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, ExternalLink, Globe2, Stamp, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { speakTarget } from '../../utils/speech';
import { playSfx } from '../../utils/sfx';

interface WorldDestination {
  id: string;
  lang: 'zh' | 'en';
  country: string;
  city: string;
  title: string;
  nativeTitle: string;
  phonetic: string;
  gradient: string;
  earthUrl: string;
  cultureNote: string;
  phrases: { text: string; phonetic: string; meaning: string }[];
  mission: {
    question: string;
    options: string[];
    answer: string;
    audio: string;
  };
}

const WORLD_DESTINATIONS: WorldDestination[] = [
  {
    id: 'beijing-wall',
    lang: 'zh',
    country: '🇨🇳 Trung Quốc',
    city: 'Bắc Kinh',
    title: 'Vạn Lý Trường Thành',
    nativeTitle: '万里长城',
    phonetic: 'Wànlǐ Chángchéng',
    gradient: 'from-red-900 via-amber-900 to-stone-950',
    earthUrl: 'https://earth.google.com/web/search/Badaling+Great+Wall+Beijing',
    cultureNote: 'Di sản thế giới dài hơn 21.000 km — biểu tượng ý chí bền bỉ giống hành trình 1.095 ngày tự học!',
    phrases: [
      { text: '不到长城非好汉。', phonetic: 'Bú dào Chángchéng fēi hǎohàn.', meaning: 'Chưa đến Trường Thành chưa phải anh hùng.' },
      { text: '请问，去长城怎么走？', phonetic: 'Qǐngwèn, qù Chángchéng zěnme zǒu?', meaning: 'Xin hỏi đi Trường Thành đi đường nào?' },
      { text: '这里的风景太壮观了！', phonetic: 'Zhèlǐ de fēngjǐng tài zhuàngguān le!', meaning: 'Phong cảnh ở đây hùng vĩ quá!' },
    ],
    mission: {
      question: 'Câu "请问，去长城怎么走？" dùng trong tình huống nào?',
      options: ['Hỏi đường đi Trường Thành', 'Mua vé ăn trưa', 'Hỏi giờ đóng cửa', 'Chào tạm biệt hướng dẫn viên'],
      answer: 'Hỏi đường đi Trường Thành',
      audio: '请问，去长城怎么走？',
    },
  },
  {
    id: 'shanghai-bund',
    lang: 'zh',
    country: '🇨🇳 Trung Quốc',
    city: 'Thượng Hải',
    title: 'Bến Thượng Hải',
    nativeTitle: '上海外滩',
    phonetic: 'Shànghǎi Wàitān',
    gradient: 'from-indigo-900 via-blue-950 to-slate-950',
    earthUrl: 'https://earth.google.com/web/search/The+Bund+Shanghai',
    cultureNote: 'Nơi giao thoa giữa kiến trúc cổ điển châu Âu và tháp truyền hình Đông Phương Minh Châu rực rỡ về đêm.',
    phrases: [
      { text: '晚上去外滩看夜景很美。', phonetic: 'Wǎnshang qù Wàitān kàn yèjǐng hěn měi.', meaning: 'Buổi tối ra Bến Thượng Hải ngắm cảnh đêm rất đẹp.' },
      { text: '可以帮我拍张照片吗？', phonetic: 'Kěyǐ bāng wǒ pāi zhāng zhàopiàn ma?', meaning: 'Bạn giúp tôi chụp một tấm ảnh được không?' },
    ],
    mission: {
      question: 'Từ "夜景 (yèjǐng)" trong câu có nghĩa là gì?',
      options: ['Cảnh đêm', 'Bữa tối', 'Khách sạn', 'Tàu điện ngầm'],
      answer: 'Cảnh đêm',
      audio: '晚上去外滩看夜景很美。',
    },
  },
  {
    id: 'hangzhou-westlake',
    lang: 'zh',
    country: '🇨🇳 Trung Quốc',
    city: 'Hàng Châu',
    title: 'Tây Hồ Hàng Châu',
    nativeTitle: '杭州西湖',
    phonetic: 'Hángzhōu Xīhú',
    gradient: 'from-emerald-900 via-teal-950 to-slate-950',
    earthUrl: 'https://earth.google.com/web/search/West+Lake+Hangzhou',
    cultureNote: 'Quê hương của trà Long Tỉnh nổi tiếng và câu ngạn ngữ "Trên có thiên đàng, dưới có Tô Hàng".',
    phrases: [
      { text: '上有天堂，下有苏杭。', phonetic: 'Shàng yǒu tiāntáng, xià yǒu Sū-Háng.', meaning: 'Trên có thiên đàng, dưới có Tô Châu - Hàng Châu.' },
      { text: '我想喝一杯龙井茶。', phonetic: 'Wǒ xiǎng hē yì bēi Lóngjǐng chá.', meaning: 'Tôi muốn uống một tách trà Long Tỉnh.' },
    ],
    mission: {
      question: 'Nghe câu mẫu và chọn đồ uống nổi tiếng ở Hàng Châu:',
      options: ['Trà Long Tỉnh (龙井茶)', 'Cà phê sữa', 'Nước cam', 'Trà sữa trân châu'],
      answer: 'Trà Long Tỉnh (龙井茶)',
      audio: '我想喝一杯龙井茶。',
    },
  },
  {
    id: 'london-bigben',
    lang: 'en',
    country: '🇬🇧 United Kingdom',
    city: 'London',
    title: 'Big Ben & Westminster',
    nativeTitle: 'Big Ben Clock Tower',
    phonetic: '/bɪɡ ben/',
    gradient: 'from-blue-900 via-slate-900 to-indigo-950',
    earthUrl: 'https://earth.google.com/web/search/Big+Ben+London',
    cultureNote: 'Iconic landmark on the River Thames — a great place to practice polite British English expressions!',
    phrases: [
      { text: 'Excuse me, could you tell me the way to Westminster Bridge?', phonetic: '/ɪkˈskjuːz miː/', meaning: 'Xin lỗi, bạn chỉ giúp tôi đường ra cầu Westminster được không?' },
      { text: 'The architecture along the Thames is breathtaking!', phonetic: '/ˈbreθteɪkɪŋ/', meaning: 'Kiến trúc dọc sông Thames thật ngoạn mục!' },
    ],
    mission: {
      question: 'What does "breathtaking" mean in travel English?',
      options: ['Vô cùng ngoạn mục, đẹp nín thở', 'Rất đông đúc', 'Khá đắt đỏ', 'Đang đóng cửa'],
      answer: 'Vô cùng ngoạn mục, đẹp nín thở',
      audio: 'The architecture along the Thames is breathtaking!',
    },
  },
  {
    id: 'nyc-times-square',
    lang: 'en',
    country: '🇺🇸 United States',
    city: 'New York',
    title: 'Times Square & Manhattan',
    nativeTitle: 'Times Square',
    phonetic: '/taɪmz skweər/',
    gradient: 'from-fuchsia-950 via-purple-950 to-slate-950',
    earthUrl: 'https://earth.google.com/web/search/Times+Square+New+York',
    cultureNote: 'Known as "The Crossroads of the World" — practice energetic American English & ordering food on the go.',
    phrases: [
      { text: 'Could I grab a quick coffee to go, please?', phonetic: '/ɡræb ə kwɪk ˈkɒfi/', meaning: 'Cho tôi mua nhanh một ly cà phê mang đi nhé?' },
      { text: 'This city truly never sleeps!', phonetic: '/ˈtruːli ˈnevər sliːps/', meaning: 'Thành phố này đúng là không bao giờ ngủ!' },
    ],
    mission: {
      question: 'When ordering in the US, what does "to go" mean?',
      options: ['Mang đi (takeaway)', 'Uống tại quán', 'Ít đường', 'Tính tiền giúp tôi'],
      answer: 'Mang đi (takeaway)',
      audio: 'Could I grab a quick coffee to go, please?',
    },
  },
  {
    id: 'paris-eiffel',
    lang: 'en',
    country: '🇫🇷 France',
    city: 'Paris',
    title: 'Eiffel Tower & Seine River',
    nativeTitle: 'Eiffel Tower',
    phonetic: '/ˈaɪfəl ˈtaʊər/',
    gradient: 'from-amber-900 via-rose-950 to-slate-950',
    earthUrl: 'https://earth.google.com/web/search/Eiffel+Tower+Paris',
    cultureNote: 'Explore Paris in 3D on Google Earth while mastering international travel English!',
    phrases: [
      { text: 'We booked tickets in advance to skip the long line.', phonetic: '/ɪn ədˈvæns/', meaning: 'Chúng tôi đã đặt vé trước để khỏi phải xếp hàng dài.' },
      { text: 'The sunset view from the top is unforgettable.', phonetic: '/ˌʌnfərˈɡetəbl/', meaning: 'Cảnh hoàng hôn từ trên đỉnh thật khó quên.' },
    ],
    mission: {
      question: 'What does "in advance" mean?',
      options: ['Đặt trước / chuẩn bị trước', 'Vào phút chót', 'Miễn phí', 'Đi theo đoàn'],
      answer: 'Đặt trước / chuẩn bị trước',
      audio: 'We booked tickets in advance to skip the long line.',
    },
  },
];

export const WorldExplorerLesson: React.FC = () => {
  const {
    state,
    closeFullscreenGame,
    addVocabItem,
    addPassportStamp,
    awardXP,
    awardGardenResources,
    fireConfetti,
  } = useLMS();

  const [filter, setFilter] = useState<'all' | 'zh' | 'en'>('all');
  const [selected, setSelected] = useState<WorldDestination>(
    WORLD_DESTINATIONS.find((d) => d.lang === state.langMode) || WORLD_DESTINATIONS[0]
  );
  const [missionChoice, setMissionChoice] = useState<string | null>(null);

  const visibleList = WORLD_DESTINATIONS.filter((d) => filter === 'all' || d.lang === filter);
  const stamped = state.passportStamps.includes(`WORLD-${selected.id}`);

  const handleAnswerMission = (opt: string) => {
    setMissionChoice(opt);
    if (opt === selected.mission.answer) {
      playSfx('victory');
      fireConfetti();
      addPassportStamp(`WORLD-${selected.id}`, `${selected.city} (${selected.title})`);
      awardXP(30, `Khám phá ${selected.city}`);
      awardGardenResources({ water: 2, coins: 25 });
    } else {
      playSfx('wrong');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#07111f] text-white flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="px-4 sm:px-8 py-3.5 border-b border-white/10 bg-black/40 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Khám Phá
        </button>

        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: '🌍 Tất cả' },
            { id: 'zh', label: '🇨🇳 Trung Quốc (Tiếng Trung)' },
            { id: 'en', label: '🇬🇧 Thế Giới (Tiếng Anh)' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as 'all' | 'zh' | 'en')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                filter === f.id ? 'bg-emerald-400 text-black' : 'bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <span className="px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-400/35 text-xs font-black text-amber-200 flex items-center gap-1.5">
          <Stamp className="w-3.5 h-3.5" /> Hộ Chiếu: {state.passportStamps.length} dấu
        </span>
      </div>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Destination Selector */}
        <div className="lg:col-span-4 space-y-2.5">
          {visibleList.map((d) => {
            const isStamped = state.passportStamps.includes(`WORLD-${d.id}`);
            const active = selected.id === d.id;
            return (
              <button
                key={d.id}
                onClick={() => {
                  setSelected(d);
                  setMissionChoice(null);
                }}
                className={`w-full p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                  active
                    ? 'bg-white/15 border-emerald-400 shadow-lg'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div>
                  <div className="text-[11px] font-bold text-white/65">
                    {d.country} • {d.city}
                  </div>
                  <div className="font-black text-base">{d.title}</div>
                  <div className="text-xs text-emerald-300 font-hanzi">{d.nativeTitle}</div>
                </div>
                {isStamped && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Right: Structured Interactive Google Earth Lesson */}
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-8 space-y-5"
        >
          {/* Destination Hero + 1-click Google Earth 3D Launch */}
          <div className={`rounded-3xl p-6 bg-gradient-to-br ${selected.gradient} border border-white/15 shadow-2xl space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-extrabold">
                  {selected.country} • {selected.city}
                </span>
                <h2 className="text-3xl font-black mt-2">{selected.title}</h2>
                <div className="text-lg font-hanzi text-amber-200 font-bold">
                  {selected.nativeTitle} <span className="text-xs font-sans opacity-80">({selected.phonetic})</span>
                </div>
              </div>
              <a
                href={selected.earthUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => awardXP(10, `Bay Google Earth ${selected.city}`)}
                className="btn-3d px-5 py-3 rounded-2xl bg-amber-400 text-black font-black text-xs flex items-center gap-2"
              >
                <Globe2 className="w-4 h-4" /> Bay Google Earth 3D <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-sm text-white/90 leading-relaxed">🧭 {selected.cultureNote}</p>
          </div>

          {/* Local Survival Phrases */}
          <div className="rounded-3xl bg-white/8 border border-white/15 p-5 space-y-3">
            <h3 className="font-black text-base">🗣️ Mẫu Câu Giao Tiếp Thực Tế Tại {selected.city}</h3>
            {selected.phrases.map((ph, i) => (
              <div
                key={i}
                className="p-3.5 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-hanzi text-lg font-extrabold">{ph.text}</div>
                  <div className="text-xs text-sky-300">{ph.phonetic}</div>
                  <div className="text-xs text-white/80 mt-0.5">{ph.meaning}</div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => speakTarget(ph.text, selected.lang, 0.88)}
                    className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                    title="Nghe phát âm chuẩn"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      addVocabItem({
                        id: `WORLD-${selected.id}-${i}`,
                        hanzi: ph.text,
                        pinyin: ph.phonetic,
                        meaning: ph.meaning,
                        type: selected.lang === 'en' ? 'Travel EN' : 'Du lịch CN',
                        dayKey: `WORLD-${selected.city}`,
                      })
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-200 text-xs font-bold cursor-pointer"
                  >
                    ➕ Lưu
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Passport Mission */}
          <div className="rounded-3xl bg-white/8 border border-white/15 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">
                🎯 Nhiệm Vụ Đóng Dấu Hộ Chiếu {stamped && <span className="text-emerald-400">• ✅ Đã hoàn thành</span>}
              </h3>
              <button
                onClick={() => speakTarget(selected.mission.audio, selected.lang, 0.85)}
                className="px-3 py-1.5 rounded-xl bg-sky-500 text-black text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Nghe câu hỏi
              </button>
            </div>
            <p className="text-sm font-bold">{selected.mission.question}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selected.mission.options.map((opt) => {
                const chosen = missionChoice === opt;
                const isRight = opt === selected.mission.answer;
                return (
                  <button
                    key={opt}
                    onClick={() => handleAnswerMission(opt)}
                    className={`p-3.5 rounded-2xl border text-left text-xs font-extrabold transition cursor-pointer ${
                      missionChoice
                        ? isRight
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : chosen
                          ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                          : 'bg-white/5 border-white/10 opacity-50'
                        : 'bg-white/10 border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
