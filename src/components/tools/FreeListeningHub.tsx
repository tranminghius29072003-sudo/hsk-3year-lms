import React, { useEffect, useState } from 'react';
import { ExternalLink, Headphones, Play, Sliders, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import {
  getAvailableVoices,
  getEnglishAccent,
  getSpeechRate,
  getVoiceEngine,
  setEnglishAccent,
  setPreferredVoice,
  setSpeechRate,
  setVoiceEngine,
  speakChinese,
  speakEnglish,
  speakVietnamese,
  type EnglishAccent,
  type VoiceEngine,
} from '../../utils/speech';
import { playSfx } from '../../utils/sfx';

interface ListeningSource {
  title: string;
  level: string;
  desc: string;
  url: string;
  badge: string;
}

const FREE_EN_SOURCES: ListeningSource[] = [
  { title: 'BBC Learning English (6 Minute English)', level: 'A2 – C1', desc: 'Podcast 6 phút kèm transcript + từ vựng chuẩn giọng Anh-Anh miễn phí.', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', badge: '🇬🇧 UK FREE' },
  { title: 'VOA Learning English', level: 'A2 – B2', desc: 'Tin tức đọc chậm rõ ràng giọng Anh-Mỹ, rất tốt cho người mới luyện nghe.', url: 'https://learningenglish.voanews.com/', badge: '🇺🇸 US SLOW' },
  { title: 'ELLLO — English Listening Library', level: 'A1 – C1', desc: 'Hơn 3.000 bài nghe hội thoại thực tế kèm quiz trắc nghiệm miễn phí 100%.', url: 'https://www.elllo.org/', badge: '🎧 3000+ AUDIO' },
  { title: 'Randall’s ESL Cyber Listening Lab', level: 'A2 – B2', desc: 'Bài tập nghe theo chủ đề đời sống có chấm điểm tự động ngay trên web.', url: 'https://www.esl-lab.com/', badge: '✅ QUIZ FREE' },
  { title: 'TED-Ed Lessons', level: 'B1 – C1', desc: 'Video hoạt hình 5 phút cực hay có phụ đề song ngữ & câu hỏi tư duy.', url: 'https://ed.ted.com/', badge: '🎬 VIDEO' },
];

const FREE_ZH_SOURCES: ListeningSource[] = [
  { title: 'Mandarin Corner (YouTube)', level: 'HSK 1 – HSK 5', desc: 'Hội thoại đời sống & phỏng vấn đường phố Trung Quốc có Hán tự + Pinyin + Nghĩa.', url: 'https://www.youtube.com/@MandarinCorner2', badge: '🇨🇳 REAL LIFE' },
  { title: 'Little Fox Chinese', level: 'HSK 1 – HSK 3', desc: 'Truyện hoạt hình luyện nghe tiếng Trung chậm, phát âm chuẩn Bắc Kinh miễn phí.', url: 'https://chinese.littlefox.com/', badge: '🦊 STORY FREE' },
  { title: 'Slow Chinese / 慢速中文', level: 'HSK 3 – HSK 5', desc: 'Bài nghe văn hóa Trung Hoa tốc độ vừa phải giúp tăng phản xạ nghe hiểu.', url: 'https://www.youtube.com/results?search_query=slow+chinese+listening+practice', badge: '🐢 SLOW CN' },
  { title: 'HSK Listening Practice Bank', level: 'HSK 1 – HSK 5', desc: 'Tuyển tập đề nghe HSK chuẩn kèm đáp án để luyện thi sát thực tế.', url: 'https://www.youtube.com/results?search_query=HSK+listening+practice+with+answers', badge: '🎯 HSK EXAM' },
  { title: 'CCTV / ChinesePod Free', level: 'HSK 2 – HSK 5', desc: 'Kho hội thoại tình huống đi làm, du lịch, đặt đồ ăn miễn phí trên YouTube.', url: 'https://www.youtube.com/@ChinesePodTV', badge: '🎙️ PODCAST' },
];

interface ListeningDrill {
  id: string;
  lang: 'en' | 'zh';
  audio: string;
  transcript: string;
  meaning: string;
  question: string;
  options: string[];
  answer: string;
}

const BUILTIN_DRILLS: ListeningDrill[] = [
  {
    id: 'en-1',
    lang: 'en',
    audio: 'Excuse me, could you tell me which gate the flight to London departs from?',
    transcript: 'Excuse me, could you tell me which gate the flight to London departs from?',
    meaning: 'Xin lỗi, bạn có thể cho tôi biết chuyến bay đi London khởi hành ở cổng nào không?',
    question: 'Người nói đang hỏi thông tin gì?',
    options: ['Cổng khởi hành chuyến bay đi London', 'Giờ mở cửa quán cà phê', 'Giá vé tàu điện ngầm', 'Vị trí lấy hành lý'],
    answer: 'Cổng khởi hành chuyến bay đi London',
  },
  {
    id: 'en-2',
    lang: 'en',
    audio: 'I usually study for thirty minutes every morning while drinking a warm cup of tea.',
    transcript: 'I usually study for thirty minutes every morning while drinking a warm cup of tea.',
    meaning: 'Tôi thường học 30 phút mỗi sáng trong lúc uống một tách trà ấm.',
    question: 'Người nói học bao lâu mỗi sáng?',
    options: ['30 phút', '15 phút', '1 tiếng', '2 tiếng'],
    answer: '30 phút',
  },
  {
    id: 'zh-1',
    lang: 'zh',
    audio: '我每天晚上学习三十分钟中文，进步很快。',
    transcript: '我每天晚上学习三十分钟中文，进步很快。(Wǒ měitiān wǎnshang xuéxí sānshí fēnzhōng Zhōngwén, jìnbù hěn kuài.)',
    meaning: 'Mỗi tối tôi học tiếng Trung 30 phút, tiến bộ rất nhanh.',
    question: 'Người nói học tiếng Trung vào lúc nào?',
    options: ['Mỗi buổi tối (每天晚上)', 'Mỗi buổi sáng', 'Cuối tuần', 'Giữa trưa'],
    answer: 'Mỗi buổi tối (每天晚上)',
  },
  {
    id: 'zh-2',
    lang: 'zh',
    audio: '请问，这杯乌龙茶多少钱？我想带走。',
    transcript: '请问，这杯乌龙茶多少钱？我想带走。(Qǐngwèn, zhè bēi wūlóngchá duōshao qián? Wǒ xiǎng dàizǒu.)',
    meaning: 'Xin hỏi ly trà Ô Long này bao nhiêu tiền? Tôi muốn mang đi.',
    question: 'Khách hàng muốn gọi món gì và uống ở đâu?',
    options: ['Trà Ô Long — mang đi (带走)', 'Cà phê đen — uống tại quán', 'Trà sữa — mang đi', 'Nước suối — uống tại quán'],
    answer: 'Trà Ô Long — mang đi (带走)',
  },
];

export const FreeListeningHub: React.FC = () => {
  const { state, awardXP, awardGardenResources } = useLMS();
  const [drillLang, setDrillLang] = useState<'zh' | 'en'>(state.langMode);
  const [rate, setRate] = useState(() => getSpeechRate());
  const [engine, setEngine] = useState<VoiceEngine>(() => getVoiceEngine());
  const [enAccent, setEnAccent] = useState<EnglishAccent>(() => getEnglishAccent());
  const [voicesZh, setVoicesZh] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesEn, setVoicesEn] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesVi, setVoicesVi] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showTranscript, setShowTranscript] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const load = () => {
      setVoicesZh(getAvailableVoices('zh'));
      setVoicesEn(getAvailableVoices('en'));
      setVoicesVi(getAvailableVoices('vi'));
    };
    load();
    const timer = window.setTimeout(load, 600);
    return () => window.clearTimeout(timer);
  }, []);

  const drills = BUILTIN_DRILLS.filter((d) => d.lang === drillLang);
  const sources = drillLang === 'en' ? FREE_EN_SOURCES : FREE_ZH_SOURCES;

  const playDrill = (d: ListeningDrill, slow = false) => {
    const r = slow ? Math.max(0.6, rate - 0.25) : rate;
    if (d.lang === 'en') speakEnglish(d.audio, r);
    else speakChinese(d.audio, r);
  };

  return (
    <div className="space-y-5">
      {/* Free Native Voice Studio */}
      <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-black text-base flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[var(--primary)]" /> Studio Giọng Nói Chuẩn Bản Xứ HD (Trung / Anh / Việt)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Phát trực tiếp file âm thanh Neural HD (Baidu Bắc Kinh chuẩn thanh điệu + Youdao từ điển người thật + Google WaveNet) — không còn giọng robot, tự dự phòng offline!
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span>Tốc độ: {rate.toFixed(2)}x</span>
            <input
              type="range"
              min={0.65}
              max={1.2}
              step={0.05}
              value={rate}
              onChange={(e) => {
                const v = Number(e.target.value);
                setRate(v);
                setSpeechRate(v);
              }}
              className="w-24"
            />
          </div>
        </div>

        {/* HD Audio Engine & Accent Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              Nguồn âm thanh:
            </span>
            {(
              [
                { id: 'studio', label: '🎙️ Studio Bản Xứ HD (Khuyên dùng)' },
                { id: 'google', label: '🌐 Google Neural HD' },
                { id: 'browser', label: '💻 Offline Trình duyệt' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setEngine(item.id);
                  setVoiceEngine(item.id);
                  playSfx('click');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  engine === item.id
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Giọng Anh:
            </span>
            {(
              [
                { id: 'en-US', label: '🇺🇸 Anh-Mỹ' },
                { id: 'en-GB', label: '🇬🇧 Anh-Anh' },
              ] as const
            ).map((acc) => (
              <button
                key={acc.id}
                onClick={() => {
                  setEnAccent(acc.id);
                  setEnglishAccent(acc.id);
                  speakEnglish('Hello! Nice to meet you.', rate);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  enAccent === acc.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-[var(--surface)] border border-[var(--border)]'
                }`}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>🇨🇳 Giọng Tiếng Trung</span>
              <button
                onClick={() => speakChinese('你好！欢迎来到中文学习世界。', rate)}
                className="px-2 py-0.5 rounded-lg bg-[var(--primary)] text-white text-[11px] cursor-pointer"
              >
                🔊 Nghe thử
              </button>
            </div>
            <select
              onChange={(e) => setPreferredVoice('zh', e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
            >
              <option value="">Tự động chọn giọng chuẩn nhất</option>
              {voicesZh.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>🇬🇧 Giọng Tiếng Anh</span>
              <button
                onClick={() => speakEnglish('Hello! Ready to practice English listening today?', rate)}
                className="px-2 py-0.5 rounded-lg bg-blue-600 text-white text-[11px] cursor-pointer"
              >
                🔊 Nghe thử
              </button>
            </div>
            <select
              onChange={(e) => setPreferredVoice('en', e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
            >
              <option value="">Tự động chọn giọng chuẩn nhất</option>
              {voicesEn.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>🇻🇳 Giọng Tiếng Việt</span>
              <button
                onClick={() => speakVietnamese('Xin chào! Chúc bạn tự học ngoại ngữ thật hiệu quả.')}
                className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] cursor-pointer"
              >
                🔊 Nghe thử
              </button>
            </div>
            <select
              onChange={(e) => setPreferredVoice('vi', e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
            >
              <option value="">Tự động chọn giọng chuẩn nhất</option>
              {voicesVi.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Language Switcher for Listening Exercises & Sources */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setDrillLang('zh')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
            drillLang === 'zh'
              ? 'bg-[var(--primary)] text-white'
              : 'bg-[var(--surface)] border border-[var(--border)]'
          }`}
        >
          🇨🇳 Bài Nghe & Nguồn Tiếng Trung
        </button>
        <button
          onClick={() => setDrillLang('en')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
            drillLang === 'en'
              ? 'bg-blue-600 text-white'
              : 'bg-[var(--surface)] border border-[var(--border)]'
          }`}
        >
          🇬🇧 Bài Nghe & Nguồn Tiếng Anh
        </button>
      </div>

      {/* Interactive Free Listening Drills */}
      <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] space-y-4">
        <h3 className="font-black text-base flex items-center gap-2">
          <Headphones className="w-5 h-5 text-[var(--primary)]" /> Bài Tập Luyện Nghe Miễn Phí ({drillLang === 'en' ? 'English' : 'Tiếng Trung'})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drills.map((d, idx) => {
            const chosen = selectedAnswers[d.id];
            return (
              <div key={d.id} className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[var(--primary)]">BÀI NGHE #{idx + 1}</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => playDrill(d, false)}
                      className="px-3 py-1 rounded-xl bg-[var(--primary)] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" /> Nghe chuẩn
                    </button>
                    <button
                      onClick={() => playDrill(d, true)}
                      className="px-2.5 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                    >
                      🐢 Chậm
                    </button>
                  </div>
                </div>

                <div className="text-sm font-extrabold">{d.question}</div>

                <div className="space-y-1.5">
                  {d.options.map((opt) => {
                    const isPicked = chosen === opt;
                    const isRight = opt === d.answer;
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          setSelectedAnswers((p) => ({ ...p, [d.id]: opt }));
                          if (isRight) {
                            playSfx('correct');
                            awardXP(15, 'Luyện nghe');
                            awardGardenResources({ water: 1 });
                          } else {
                            playSfx('wrong');
                          }
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          chosen
                            ? isRight
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                              : isPicked
                              ? 'bg-rose-500/20 border-rose-500 text-rose-700 dark:text-rose-300'
                              : 'bg-[var(--surface)] border-[var(--border)] opacity-60'
                            : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setShowTranscript((p) => ({ ...p, [d.id]: !p[d.id] }))}
                  className="text-xs font-bold text-[var(--primary)] cursor-pointer"
                >
                  {showTranscript[d.id] ? '🙈 Ẩn Transcript' : '📄 Xem Transcript & Bản dịch'}
                </button>
                {showTranscript[d.id] && (
                  <div className="p-3 rounded-xl bg-[var(--surface)] text-xs space-y-1">
                    <div className="font-bold">{d.transcript}</div>
                    <div className="text-[var(--text-muted)]">{d.meaning}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Curated Free Listening Resources */}
      <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] space-y-3">
        <h3 className="font-black text-base flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-[var(--primary)]" /> Nguồn Nghe {drillLang === 'en' ? 'Tiếng Anh' : 'Tiếng Trung'} Miễn Phí Chất Lượng Cao
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sources.map((src) => (
            <a
              key={src.title}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--primary)] transition flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] text-[10px] font-black">
                    {src.badge}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">{src.level}</span>
                </div>
                <div className="font-extrabold text-sm mt-2">{src.title}</div>
                <p className="text-xs text-[var(--text-muted)] mt-1">{src.desc}</p>
              </div>
              <div className="text-xs font-extrabold text-[var(--primary)] flex items-center gap-1 pt-1">
                Mở nguồn miễn phí <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
