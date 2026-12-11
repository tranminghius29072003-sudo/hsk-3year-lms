import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import type { FullscreenGameId, MainTab } from '../../types/lms';

interface FeatureCard {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: string;
  accent: string;
  action: { type: 'game'; id: FullscreenGameId } | { type: 'tab'; id: MainTab };
  starKey?: string;
}

export const HomeLauncher: React.FC = () => {
  const {
    state,
    dailySchedule,
    activeLesson,
    openDayInClassroom,
    openPromptForDay,
    setActiveTab,
    launchGame,
  } = useLMS();

  const completedCount = Object.keys(state.completedDayKeys).length;
  const nextDay = dailySchedule.find((d) => d.status !== 'Hoàn thành') || dailySchedule[0];
  const nextDayJson = nextDay ? state.lessonsDB[nextDay.dayKey] : undefined;
  const nextHasJson = !!nextDayJson;
  const nextVocabCount = nextDayJson?.vocabulary?.length || 0;
  const nextQuizCount = (nextDayJson?.quiz_bank?.length || 0) + (nextDayJson?.practice_drills?.length || 0);

  const cards: FeatureCard[] = [
    {
      id: 'studyroom',
      badge: 'FOCUS FLIGHT & CAFÉ',
      title: 'Phòng Tự Học Cửa Sổ',
      subtitle: 'Chọn ghế máy bay • Xé vé cất cánh • Quán cà phê mưa 60fps',
      emoji: '✈️',
      gradient: 'from-sky-900 via-indigo-950 to-slate-950',
      accent: 'bg-sky-400/20 text-sky-100 border-sky-300/30',
      action: { type: 'game', id: 'studyroom' },
    },
    {
      id: 'worldexplorer',
      badge: 'GOOGLE EARTH 3D',
      title: 'Khám Phá Thế Giới 3D',
      subtitle: `Bay Google Earth • Học giao tiếp Trung/Anh • ${state.passportStamps.length} dấu Hộ chiếu`,
      emoji: '🌍',
      gradient: 'from-teal-900 via-emerald-950 to-slate-950',
      accent: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/30',
      action: { type: 'game', id: 'worldexplorer' },
    },
    {
      id: 'tonehero',
      badge: 'RHYTHM 2D',
      title: 'Tone Hero 4 Thanh Điệu',
      subtitle: 'Nhịp điệu Guitar Hero 2D • Bấm phím 1-2-3-4 chuẩn thanh điệu',
      emoji: '🎵',
      gradient: 'from-fuchsia-950 via-purple-950 to-indigo-950',
      accent: 'bg-fuchsia-400/20 text-fuchsia-100 border-fuchsia-300/30',
      action: { type: 'game', id: 'tonehero' },
      starKey: `tonehero_${activeLesson.day_key}`,
    },
    {
      id: 'passport',
      badge: 'HỘ CHIẾU & SHARE PNG',
      title: 'Sổ Hộ Chiếu & Thẻ Thành Tích',
      subtitle: `${state.passportStamps.length} dấu mộc • ${(state.flightMinutesTotal / 60).toFixed(1)}h bay • Xuất ảnh PNG`,
      emoji: '🛂',
      gradient: 'from-rose-950 via-red-900 to-amber-950',
      accent: 'bg-amber-400/20 text-amber-100 border-amber-300/30',
      action: { type: 'game', id: 'passport' },
    },
    {
      id: 'mistakevault',
      badge: `VÁ LỖI 3 PHÚT (${state.mistakes.length})`,
      title: 'Kho Vá Lỗ Hổng Thông Minh',
      subtitle: 'Tự gom câu sai để ôn siêu tốc trước khi ngủ',
      emoji: '🩹',
      gradient: 'from-rose-900 via-pink-950 to-slate-950',
      accent: 'bg-rose-400/20 text-rose-100 border-rose-300/30',
      action: { type: 'game', id: 'mistakevault' },
    },
    {
      id: 'battle',
      badge: 'ĐỐI KHÁNG 2D',
      title: 'Kiếm Khách Hán Ngữ',
      subtitle: 'Sân thành cổ 2D dưới trăng • Đấu Boss HSK & 2P',
      emoji: '⚔️',
      gradient: 'from-slate-900 via-indigo-950 to-rose-950',
      accent: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
      action: { type: 'game', id: 'battle' },
      starKey: `battle_${activeLesson.day_key}`,
    },
    {
      id: 'garden3d',
      badge: 'VƯỜN 3D THREE.JS',
      title: 'Vườn Trúc & Gấu Trúc 3D',
      subtitle: `Đảo 3D xoay tự do • ${state.garden.petName} Lv.${state.garden.petLevel}`,
      emoji: '🐼',
      gradient: 'from-emerald-900 via-teal-900 to-emerald-950',
      accent: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/30',
      action: { type: 'game', id: 'garden3d' },
      starKey: 'garden3d',
    },
    {
      id: 'wayground',
      badge: 'WAYGROUND 2.5D',
      title: 'Đấu Trường Tốc Độ',
      subtitle: '4 Thẻ Bổ Trợ • Combo Bốc Lửa • Vòng Phục Thù',
      emoji: '⚡',
      gradient: 'from-violet-900 via-purple-900 to-fuchsia-950',
      accent: 'bg-amber-400/20 text-amber-200 border-amber-300/30',
      action: { type: 'game', id: 'wayground' },
      starKey: `wayground_${activeLesson.day_key}`,
    },
    {
      id: 'gesture',
      badge: 'CỬ CHỈ WEBCAM 2D',
      title: 'Võ Đường Chém Hán Tự',
      subtitle: 'MediaPipe Hands • Chém chữ 60fps & Giơ ngón chọn đáp án',
      emoji: '🖐️',
      gradient: 'from-amber-900 via-red-900 to-stone-950',
      accent: 'bg-orange-400/20 text-orange-100 border-orange-300/30',
      action: { type: 'game', id: 'gesture' },
      starKey: `gesture_${activeLesson.day_key}`,
    },
    {
      id: 'aivoice',
      badge: 'TRÀ QUÁN AI',
      title: 'Trà Quán Luyện Nói',
      subtitle: 'Đóng vai hội thoại A↔B • Chấm phát âm từng chữ Hán',
      emoji: '🍵',
      gradient: 'from-stone-900 via-amber-950 to-orange-950',
      accent: 'bg-yellow-400/20 text-yellow-100 border-yellow-300/30',
      action: { type: 'game', id: 'aivoice' },
      starKey: `aivoice_${activeLesson.day_key}`,
    },
    {
      id: 'classroom',
      badge: 'PHÒNG HỌC 2 CỘT',
      title: 'Bài Giảng & Truyện Chêm',
      subtitle: 'Video YouTube • Tập viết ô mễ • Nghe chép chính tả',
      emoji: '🎓',
      gradient: 'from-blue-900 via-indigo-900 to-slate-900',
      accent: 'bg-sky-400/20 text-sky-100 border-sky-300/30',
      action: { type: 'tab', id: 'classroom' },
    },
    {
      id: 'roadmap',
      badge: 'LỘ TRÌNH 3 NĂM',
      title: 'Bản Đồ 1.095 Ngày HSK',
      subtitle: `Đã hoàn thành ${completedCount} / 1.095 ngày • Bản đồ nhiệt`,
      emoji: '🗺️',
      gradient: 'from-cyan-900 via-teal-900 to-slate-900',
      accent: 'bg-cyan-400/20 text-cyan-100 border-cyan-300/30',
      action: { type: 'tab', id: 'roadmap' },
    },
    {
      id: 'tools',
      badge: 'AUTO JSON ENGINE',
      title: 'Nạp JSON NotebookLM',
      subtitle: 'Dán 1 JSON → Tự sinh bài giảng + cả 5 thế giới game',
      emoji: '🤖',
      gradient: 'from-rose-900 via-pink-900 to-purple-950',
      accent: 'bg-pink-400/20 text-pink-100 border-pink-300/30',
      action: { type: 'tab', id: 'tools' },
    },
  ];

  const handleCardClick = (card: FeatureCard) => {
    if (card.action.type === 'game') launchGame(card.action.id);
    else setActiveTab(card.action.id);
  };

  return (
    <div className="space-y-8">
      {/* ClassMate-style Airy Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-[var(--shadow)]"
      >
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-35"
          style={{ background: 'radial-gradient(circle, var(--primary), var(--accent))' }}
        />

        <div className="relative grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>HSK 1 → HSK 5 • Lộ Trình 1.095 Ngày Tự Động Hóa Bằng NotebookLM</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Chào mừng trở lại, <span className="text-[var(--primary)]">Ming Hius</span> 🀄
            </h1>

            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-bold text-[var(--text-muted)]">
                <span>🎯 MỤC TIÊU HÔM NAY ({nextDay?.dayKey || 'DAY-0001'})</span>
                <span>Tiến độ: {completedCount} / 1.095 ngày</span>
              </div>
              <div className="text-base sm:text-lg font-extrabold">
                DAY {nextDay?.dayNum || 1}: {nextDay?.title}
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">{nextDay?.dailyFocus}</p>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold border ${
                  nextHasJson
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35'
                }`}
              >
                {nextHasJson
                  ? `✅ Đã nạp JSON bài học (${nextVocabCount} từ vựng • ${nextQuizCount} bài tập)`
                  : '⚠️ Chưa nạp JSON bài học & bài tập — Bấm "Lấy Prompt & Nạp JSON" ngay!'}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => openDayInClassroom(nextDay?.dayKey || 'DAY-0001')}
                className="btn-3d px-5 py-3 rounded-2xl text-white font-extrabold text-sm flex items-center gap-2 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
              >
                🎓 Vào Phòng Học Ngay <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => openPromptForDay(nextDay?.dayKey || 'DAY-0001')}
                className="px-5 py-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] font-extrabold text-sm hover:border-[var(--primary)] transition cursor-pointer"
              >
                🤖 Lấy Prompt & Nạp JSON
              </button>
              <button
                onClick={() => launchGame('garden3d')}
                className="px-4 py-3 rounded-2xl bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 font-extrabold text-sm hover:bg-emerald-600/20 transition cursor-pointer"
              >
                🐼 Thăm Vườn Trúc 3D
              </button>
            </div>
          </div>

          {/* Right Quick Stats Bento */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="text-2xl mb-1">🔥</div>
              <div className="text-2xl font-black">{state.streak} ngày</div>
              <div className="text-xs text-[var(--text-muted)] font-semibold">Chuỗi tự học</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="text-2xl mb-1">⭐</div>
              <div className="text-2xl font-black">{state.xp}</div>
              <div className="text-xs text-[var(--text-muted)] font-semibold">Điểm kinh nghiệm</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="text-2xl mb-1">🀄</div>
              <div className="text-2xl font-black">{state.vocabBank.length}</div>
              <div className="text-xs text-[var(--text-muted)] font-semibold">Từ vựng đã nạp</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="text-2xl mb-1">🌱</div>
              <div className="text-2xl font-black">
                {state.garden.water}💧 {state.garden.seeds}🌱
              </div>
              <div className="text-xs text-[var(--text-muted)] font-semibold">Tài nguyên Vườn 3D</div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ClassMate-style 2x4 Visual Module Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-xl font-black tracking-tight">
              Khám phá Thế Giới Học & Game 2D/3D
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Đang dùng dữ liệu tự động của bài <strong className="text-[var(--primary)]">{activeLesson.day_key}</strong> — chọn bất kỳ thẻ nào để vào thẳng thế giới tương tác.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card, idx) => {
            const earnedStars = card.starKey ? state.stars[card.starKey] || 0 : 0;
            return (
              <motion.button
                key={card.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.35 }}
                whileHover={{ y: -6, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCardClick(card)}
                className={`group relative overflow-hidden rounded-3xl p-5 text-left text-white bg-gradient-to-br ${card.gradient} shadow-lg hover:shadow-2xl transition-shadow cursor-pointer min-h-[195px] flex flex-col justify-between`}
              >
                {/* Decorative floating glow */}
                <div className="pointer-events-none absolute -right-6 -bottom-6 text-8xl opacity-15 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 select-none">
                  {card.emoji}
                </div>

                <div className="flex items-center justify-between gap-2 relative z-10">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider border ${card.accent}`}
                  >
                    {card.badge}
                  </span>
                  {card.starKey && (
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= earnedStars ? 'text-amber-400 fill-amber-400' : 'text-white/25'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative z-10 mt-6">
                  <div className="text-3xl mb-2 animate-float-slow inline-block">{card.emoji}</div>
                  <h3 className="text-lg font-black leading-snug">{card.title}</h3>
                  <p className="text-xs text-white/80 mt-1 line-clamp-2">{card.subtitle}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
