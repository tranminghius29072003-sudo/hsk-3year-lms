import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Compass, FileDown, Gift, Plane, Sparkles, Star } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { exportLessonToPDF } from '../../utils/pdfExporter';
import { playSfx } from '../../utils/sfx';
import type { FullscreenGameId, MainTab } from '../../types/lms';

export const HomeLauncher: React.FC = () => {
  const {
    state,
    dailySchedule,
    activeLesson,
    openDayInClassroom,
    openPromptForDay,
    setActiveTab,
    launchGame,
    awardXP,
    awardGardenResources,
    fireConfetti,
    notify,
  } = useLMS();

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayXP = state.activityDays[todayKey] || 0;
  const dailyGoalXP = 100;
  const ringPct = Math.min(100, Math.round((todayXP / dailyGoalXP) * 100));

  const [chestClaimed, setChestClaimed] = useState(
    () => localStorage.getItem(`chest_${todayKey}`) === '1'
  );

  const completedCount = Object.keys(state.completedDayKeys).length;
  const nextDay = dailySchedule.find((d) => d.status !== 'Hoàn thành') || dailySchedule[0];
  const nextDayJson = nextDay ? state.lessonsDB[nextDay.dayKey] : undefined;
  const nextHasJson = !!nextDayJson;
  const nextVocabCount = nextDayJson?.vocabulary?.length || 0;
  const nextQuizCount = (nextDayJson?.quiz_bank?.length || 0) + (nextDayJson?.practice_drills?.length || 0);

  const quickQuests = [
    { label: 'Nạp JSON hoặc mở Phòng Học', done: nextHasJson },
    { label: 'Kiếm ít nhất 30 XP hôm nay', done: todayXP >= 30 },
    { label: 'Chăm Vườn 3D hoặc Bay Focus Flight', done: state.garden.harvestCount > 0 || state.flightMinutesTotal > 0 },
  ];
  const allQuestsDone = quickQuests.every((q) => q.done);

  const claimChest = () => {
    if (chestClaimed) return;
    localStorage.setItem(`chest_${todayKey}`, '1');
    setChestClaimed(true);
    playSfx('victory');
    fireConfetti();
    awardXP(50, 'Rương Mục Tiêu Ngày');
    awardGardenResources({ coins: 50, water: 2, sun: 2 });
    notify('🎁 Mở Rương Thành Công! +50 XP • +50🪙 • +2💧 • +2☀️', 'success');
  };

  const quickModules: {
    id: string;
    badge: string;
    title: string;
    sub: string;
    emoji: string;
    gradient: string;
    action: { type: 'game'; id: FullscreenGameId } | { type: 'tab'; id: MainTab };
    starKey?: string;
  }[] = [
    { id: 'battle', badge: '2D RPG', title: 'Kiếm Khách Hán Ngữ', sub: 'Đấu Boss HSK • Rèn Vũ Khí & 2P', emoji: '⚔️', gradient: 'from-slate-900 via-indigo-950 to-rose-950', action: { type: 'game', id: 'battle' }, starKey: `battle_${activeLesson.day_key}` },
    { id: 'wayground', badge: 'BLITZ 2.5D', title: 'Wayground Tốc Độ', sub: '4 Thẻ Bổ Trợ • Vòng Phục Thù', emoji: '⚡', gradient: 'from-violet-900 via-purple-950 to-fuchsia-950', action: { type: 'game', id: 'wayground' }, starKey: `wayground_${activeLesson.day_key}` },
    { id: 'tonehero', badge: 'RHYTHM 2D', title: 'Tone Hero 4 Thanh', sub: 'Nhịp điệu Guitar Hero 2D 60fps', emoji: '🎵', gradient: 'from-fuchsia-950 via-purple-950 to-indigo-950', action: { type: 'game', id: 'tonehero' }, starKey: `tonehero_${activeLesson.day_key}` },
    { id: 'gesture', badge: 'WEBCAM 2D', title: 'Võ Đường Cử Chỉ', sub: 'MediaPipe Hands chém Hán tự', emoji: '🖐️', gradient: 'from-amber-900 via-red-950 to-stone-950', action: { type: 'game', id: 'gesture' }, starKey: `gesture_${activeLesson.day_key}` },
    { id: 'worldexplorer', badge: 'EARTH 3D', title: 'Khám Phá Thế Giới', sub: `Google Earth 3D • ${state.passportStamps.length} dấu Hộ chiếu`, emoji: '🌍', gradient: 'from-teal-900 via-emerald-950 to-slate-950', action: { type: 'game', id: 'worldexplorer' } },
    { id: 'aivoice', badge: 'AI SPEAKING', title: 'Trà Quán Luyện Nói', sub: 'Đóng vai A↔B & chấm phát âm', emoji: '🍵', gradient: 'from-stone-900 via-amber-950 to-orange-950', action: { type: 'game', id: 'aivoice' }, starKey: `aivoice_${activeLesson.day_key}` },
    { id: 'passport', badge: 'SHARE PNG', title: 'Hộ Chiếu & Thẻ PNG', sub: `${(state.flightMinutesTotal / 60).toFixed(1)}h bay • Xuất ảnh thành tích`, emoji: '🛂', gradient: 'from-rose-950 via-red-900 to-amber-950', action: { type: 'game', id: 'passport' } },
    { id: 'mistakevault', badge: `VÁ LỖI (${state.mistakes.length})`, title: 'Kho Vá Lỗ Hổng', sub: 'Ôn siêu tốc 3 phút câu hay sai', emoji: '🩹', gradient: 'from-rose-900 via-pink-950 to-slate-950', action: { type: 'game', id: 'mistakevault' } },
  ];

  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (ringPct / 100) * circumference;

  return (
    <div className="space-y-7">
      {/* Row 1: Asymmetric Editorial Hero Bento (8 cols Lesson + 4 cols Daily Goal Ring & Quests) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-8 studio-card relative overflow-hidden rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-[11px] font-extrabold text-[var(--primary)]">
                <Sparkles className="w-3.5 h-3.5" />
                {state.langMode === 'en' ? 'ENGLISH MASTERY STUDIO' : 'HSK 1 → HSK 5 • 1.095 NGÀY'}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">
                Tiến độ: <strong>{completedCount}</strong> / 1.095 ngày • <strong>{state.vocabBank.length}</strong> từ vựng
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              Chào buổi học chất lượng, <span className="text-[var(--primary)]">Ming Hius</span> 🀄
            </h1>

            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)]">
                <span>🎯 BÀI HỌC TRỌNG TÂM ({nextDay?.dayKey || 'DAY-0001'})</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                    nextHasJson
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35'
                  }`}
                >
                  {nextHasJson
                    ? `✅ Đã nạp JSON (${nextVocabCount} từ • ${nextQuizCount} bài tập)`
                    : '⚠️ Chưa nạp JSON bài học'}
                </span>
              </div>
              <div className="text-base sm:text-lg font-extrabold leading-snug">
                DAY {nextDay?.dayNum || 1}: {nextDay?.title}
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">{nextDay?.dailyFocus}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => openDayInClassroom(nextDay?.dayKey || 'DAY-0001')}
              className="btn-3d px-5 py-2.5 rounded-2xl text-white font-extrabold text-sm flex items-center gap-2 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
            >
              🎓 Vào Phòng Học <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => openPromptForDay(nextDay?.dayKey || 'DAY-0001')}
              className="px-4 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] font-extrabold text-xs sm:text-sm hover:border-[var(--primary)] transition cursor-pointer"
            >
              🤖 Nạp JSON
            </button>
            <button
              onClick={() => exportLessonToPDF(activeLesson)}
              className="px-4 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] font-extrabold text-xs sm:text-sm hover:border-[var(--primary)] transition flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-[var(--primary)]" /> Xuất PDF
            </button>
          </div>
        </motion.section>

        {/* Right: Daily XP Ring + 3 Micro-Quests Chest */}
        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="lg:col-span-4 studio-card rounded-3xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84">
                <circle cx="42" cy="42" r="36" fill="none" stroke="var(--surface-2)" strokeWidth="7" />
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm font-black">{ringPct}%</span>
                <span className="text-[9px] font-bold text-[var(--text-muted)]">MỤC TIÊU</span>
              </div>
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                HÔM NAY
              </div>
              <div className="text-xl font-black">
                {todayXP} / {dailyGoalXP} XP
              </div>
              <div className="text-xs font-bold text-[var(--text-muted)] mt-0.5">
                🔥 {state.streak} ngày • 🪙 {state.garden.coins} Xu
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {quickQuests.map((q, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl border ${
                  q.done
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${q.done ? 'text-emerald-500' : 'opacity-35'}`} />
                <span className="truncate">{q.label}</span>
              </div>
            ))}
          </div>

          <button
            disabled={chestClaimed}
            onClick={claimChest}
            className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              chestClaimed
                ? 'bg-[var(--surface-2)] text-[var(--text-muted)] cursor-default'
                : allQuestsDone
                ? 'btn-3d bg-amber-400 text-black'
                : 'bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--primary)]'
            }`}
          >
            <Gift className="w-4 h-4" />
            {chestClaimed ? 'Đã nhận Rương Hôm Nay ✓' : 'Nhận Thưởng Mục Tiêu Ngày (+50🪙)'}
          </button>
        </motion.aside>
      </div>

      {/* Row 2: Two Signature 3D Flagship Worlds (Open World Panda + Focus Flight) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <motion.button
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => launchGame('garden3d')}
          className="group relative overflow-hidden rounded-3xl p-6 text-left text-white bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 border border-emerald-400/20 shadow-xl cursor-pointer flex flex-col justify-between min-h-[190px]"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-4 text-9xl opacity-15 group-hover:scale-110 transition-transform select-none">
            🐼
          </div>
          <div className="flex items-center justify-between relative z-10">
            <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/35 text-[10px] font-black tracking-wider text-emerald-100">
              OPEN WORLD 3D THREE.JS
            </span>
            <span className="text-xs font-extrabold text-amber-300">
              {state.garden.petName} Lv.{state.garden.petLevel}
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h2 className="text-2xl font-black flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-300" /> Thế Giới Mở Gấu Trúc 3D
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
              Lái Gấu Trúc đi dạo (WASD/Click) qua cầu gỗ, rừng trúc, giải mã Cuộn Thư Hán Tự & trồng cây 3D.
            </p>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => launchGame('studyroom')}
          className="group relative overflow-hidden rounded-3xl p-6 text-left text-white bg-gradient-to-br from-sky-900 via-indigo-950 to-slate-950 border border-sky-400/20 shadow-xl cursor-pointer flex flex-col justify-between min-h-[190px]"
        >
          <div className="pointer-events-none absolute -right-4 -bottom-4 text-9xl opacity-15 group-hover:scale-110 transition-transform select-none">
            ✈️
          </div>
          <div className="flex items-center justify-between relative z-10">
            <span className="px-2.5 py-1 rounded-full bg-sky-400/20 border border-sky-300/35 text-[10px] font-black tracking-wider text-sky-100">
              FOCUS FLIGHT &amp; CAFÉ WINDOW
            </span>
            <span className="text-xs font-extrabold text-amber-300">
              {(state.flightMinutesTotal / 60).toFixed(1)}h bay • {state.passportStamps.length} dấu
            </span>
          </div>
          <div className="relative z-10 mt-5">
            <h2 className="text-2xl font-black flex items-center gap-2">
              <Plane className="w-5 h-5 text-sky-300" /> Phòng Tự Học Cửa Sổ 3D
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/80 mt-1">
              Địa cầu 3D xoay chọn chuyến bay, xé vé cất cánh, nhúng YouTube/Web song song &amp; Mixer âm thanh.
            </p>
          </div>
        </motion.button>
      </div>

      {/* Row 3: Curated 4-Column Quick Action Bento */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold">
            Kho Game &amp; Tiện Ích Học Nhanh • <span className="text-[var(--primary)]">{activeLesson.day_key}</span>
          </h3>
          <button
            onClick={() => setActiveTab('arcade')}
            className="text-xs font-extrabold text-[var(--primary)] hover:underline cursor-pointer"
          >
            Xem tất cả ➔
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickModules.map((m, idx) => {
            const stars = m.starKey ? state.stars[m.starKey] || 0 : 0;
            return (
              <motion.button
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() =>
                  m.action.type === 'game' ? launchGame(m.action.id) : setActiveTab(m.action.id)
                }
                className={`group relative overflow-hidden rounded-2xl p-4 text-left text-white bg-gradient-to-br ${m.gradient} border border-white/10 shadow-md hover:shadow-xl cursor-pointer min-h-[140px] flex flex-col justify-between`}
              >
                <div className="pointer-events-none absolute -right-3 -bottom-3 text-6xl opacity-15 group-hover:scale-110 transition-transform select-none">
                  {m.emoji}
                </div>
                <div className="flex items-center justify-between gap-1 relative z-10">
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[9px] font-black tracking-wider">
                    {m.badge}
                  </span>
                  {m.starKey && (
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3 h-3 ${n <= stars ? 'text-amber-400 fill-amber-400' : 'text-white/25'}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="relative z-10 mt-3">
                  <div className="text-sm sm:text-base font-black leading-snug">{m.title}</div>
                  <div className="text-[11px] text-white/75 mt-0.5 line-clamp-2">{m.sub}</div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
