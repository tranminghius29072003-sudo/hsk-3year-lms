import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Shuffle, Sparkles, Star } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import type { FullscreenGameId } from '../../types/lms';

type Category = 'all' | '3d' | 'action' | 'classic';

const FLAGSHIP_WORLDS: {
  id: FullscreenGameId;
  cat: '3d' | 'action';
  badge: string;
  title: string;
  desc: string;
  emoji: string;
  gradient: string;
}[] = [
  {
    id: 'garden3d',
    cat: '3d',
    badge: 'OPEN WORLD 3D',
    title: '🐼 Thế Giới Mở Gấu Trúc 3D',
    desc: 'Tự do lái Gấu Trúc đi dạo (WASD / Click) qua cầu gỗ, rừng trúc, thu thập Cuộn Thư Hán Tự, trồng cây & đổi bầu trời Ngày/Hoàng hôn/Đêm!',
    emoji: '🎋',
    gradient: 'from-emerald-800 via-teal-900 to-emerald-950',
  },
  {
    id: 'studyroom',
    cat: '3d',
    badge: 'FOCUS FLIGHT 3D',
    title: '✈️ Phòng Tự Học Cửa Sổ',
    desc: 'Địa cầu 3D xoay chọn chuyến bay, chọn ghế, xé vé cất cánh, nhúng YouTube/Web & Mixer âm thanh.',
    emoji: '🪟',
    gradient: 'from-sky-900 via-indigo-950 to-slate-950',
  },
  {
    id: 'worldexplorer',
    cat: '3d',
    badge: 'GOOGLE EARTH 3D',
    title: '🌍 Buổi Học Khám Phá Thế Giới',
    desc: 'Bay Google Earth 3D tới Bắc Kinh, Thượng Hải, London, New York, Paris • Học giao tiếp & đóng dấu Hộ Chiếu.',
    emoji: '🛂',
    gradient: 'from-teal-900 via-emerald-950 to-slate-950',
  },
  {
    id: 'battle',
    cat: 'action',
    badge: '2D RPG ARENA',
    title: '⚔️ Kiếm Khách Hán Ngữ',
    desc: 'Sân thành cổ dưới trăng 60fps • Rèn Vũ Khí RPG đấu Boss HSK hoặc 2P chung bàn phím.',
    emoji: '🏯',
    gradient: 'from-slate-900 via-indigo-950 to-rose-950',
  },
  {
    id: 'wayground',
    cat: 'action',
    badge: 'WAYGROUND 2.5D',
    title: '⚡ Đấu Trường Tốc Độ',
    desc: 'Quiz nhịp độ cao kiểu Wayground • 4 Thẻ Bổ Trợ (x2, Đóng băng, 50/50, Khiên) + Vòng Phục Thù.',
    emoji: '🔥',
    gradient: 'from-violet-900 via-purple-900 to-fuchsia-950',
  },
  {
    id: 'tonehero',
    cat: 'action',
    badge: 'RHYTHM 2D 60FPS',
    title: '🎵 Tone Hero — 4 Thanh Điệu',
    desc: 'Game nhịp điệu kiểu Guitar Hero 2D • Bấm phím 1–4 chuẩn 4 thanh điệu tiếng Trung.',
    emoji: '🎼',
    gradient: 'from-fuchsia-950 via-purple-950 to-indigo-950',
  },
  {
    id: 'gesture',
    cat: 'action',
    badge: 'WEBCAM + 2D CANVAS',
    title: '🖐️ Võ Đường Cử Chỉ 2D',
    desc: 'MediaPipe Hands • Đưa tay chém Hán tự kiểu Fruit Ninja & giơ 1–4 ngón chọn đáp án (hỗ trợ Chuột).',
    emoji: '⚔️',
    gradient: 'from-amber-900 via-red-900 to-stone-950',
  },
  {
    id: 'aivoice',
    cat: 'action',
    badge: 'COZY AI STUDIO',
    title: '🍵 Trà Quán Luyện Nói AI',
    desc: 'Không gian trà quán ấm áp • Đóng vai hội thoại A↔B & chấm phát âm từng chữ Hán/Anh.',
    emoji: '🎙️',
    gradient: 'from-stone-900 via-amber-950 to-orange-950',
  },
];

const CLASSIC_DRILLS: { id: FullscreenGameId; emoji: string; title: string; desc: string }[] = [
  { id: 'flashcards', emoji: '🃏', title: 'Flashcards 3D', desc: 'Lật thẻ lò xo + phát âm' },
  { id: 'sequencing', emoji: '🔢', title: 'Xếp Câu', desc: 'Ghép trật tự ngữ pháp' },
  { id: 'matching', emoji: '🔗', title: 'Nối Từ', desc: 'Ghép cặp Hán tự - Nghĩa' },
  { id: 'memory', emoji: '🧩', title: 'Lật Ô Trí Nhớ', desc: 'Tìm cặp thẻ ẩn siêu tốc' },
  { id: 'fillblank', emoji: '✍️', title: 'Điền Khuyết', desc: 'Hoàn thiện câu ngữ cảnh' },
];

export const ArcadeHub: React.FC = () => {
  const { state, activeLesson, gameBundle, launchGame } = useLMS();
  const [cat, setCat] = useState<Category>('all');

  const visibleWorlds = FLAGSHIP_WORLDS.filter((w) => cat === 'all' || w.cat === cat);

  const launchRandom = () => {
    const ids: FullscreenGameId[] = ['garden3d', 'wayground', 'battle', 'tonehero', 'gesture', 'aivoice'];
    launchGame(ids[Math.floor(Math.random() * ids.length)]);
  };

  return (
    <div className="space-y-7">
      {/* Spotlight Banner: Open World 3D Panda Valley */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-r from-emerald-900 via-teal-900 to-cyan-950 border border-emerald-400/25 shadow-2xl flex flex-wrap items-center justify-between gap-5"
      >
        <div className="pointer-events-none absolute -right-8 -bottom-8 text-[140px] opacity-15 select-none">
          🐼
        </div>
        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/35 text-[11px] font-black text-emerald-200">
            <Sparkles className="w-3.5 h-3.5" /> MỚI TRONG v9.0 • THẾ GIỚI MỞ 3D THREE.JS
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Thung Lũng Gấu Trúc 3D — Khám Phá Thế Giới Mở! 🎋
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/85">
            Điều khiển Gấu Trúc bằng <strong>WASD / Click</strong> đi qua cầu gỗ, rừng trúc, thu thập Cuộn Thư Hán Tự, trồng cây & ngắm bầu trời Ngày / Hoàng hôn / Đêm sao.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 relative z-10">
          <button
            onClick={() => launchGame('garden3d')}
            className="btn-3d px-6 py-3.5 rounded-2xl bg-amber-400 text-black font-black text-sm flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" /> Vào Thế Giới Mở 3D
          </button>
          <button
            onClick={launchRandom}
            className="px-4 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" /> Chơi Ngẫu Nhiên
          </button>
        </div>
      </motion.div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black">
            🎮 Thế Giới Game 2D/3D • Tự sinh từ <span className="text-[var(--primary)]">{activeLesson.day_key}</span>
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Sẵn sàng {gameBundle.mcqs.length} câu hỏi & {gameBundle.sliceTargets.length} mục tiêu từ vựng.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-[var(--surface)] p-1 rounded-2xl border border-[var(--border)]">
          {[
            { id: 'all' as const, label: '✨ Tất cả' },
            { id: '3d' as const, label: '🌐 Thế Giới 3D' },
            { id: 'action' as const, label: '⚔️ Hành Động 2D' },
            { id: 'classic' as const, label: '🃏 Cổ Điển' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setCat(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                cat === t.id ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:bg-[var(--surface-2)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Flagship 2D/3D Worlds */}
      {cat !== 'classic' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleWorlds.map((w, i) => {
            const starKey = w.id === 'garden3d' ? 'garden3d' : `${w.id}_${activeLesson.day_key}`;
            const stars = state.stars[starKey] || 0;
            return (
              <motion.button
                key={w.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => launchGame(w.id)}
                className={`group relative overflow-hidden rounded-3xl p-5 text-left text-white bg-gradient-to-br ${w.gradient} border border-white/15 shadow-lg hover:shadow-2xl cursor-pointer min-h-[205px] flex flex-col justify-between`}
              >
                <div className="pointer-events-none absolute -right-4 -bottom-4 text-8xl opacity-15 group-hover:scale-110 group-hover:rotate-6 transition-transform select-none">
                  {w.emoji}
                </div>
                <div className="flex items-center justify-between relative z-10">
                  <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-black tracking-wider">
                    {w.badge}
                  </span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${n <= stars ? 'text-amber-400 fill-amber-400' : 'text-white/25'}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="relative z-10 mt-5">
                  <h4 className="text-lg font-black leading-snug">{w.title}</h4>
                  <p className="text-xs text-white/80 mt-1.5 line-clamp-3">{w.desc}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Classic Upgraded Drills */}
      {(cat === 'all' || cat === 'classic') && (
        <div className="space-y-3">
          <h3 className="text-base font-black">⚡ Luyện Nhanh Cổ Điển (Nâng cấp Motion 3D)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {CLASSIC_DRILLS.map((d) => (
              <motion.button
                key={d.id}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => launchGame(d.id)}
                className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] shadow-sm hover:shadow-md text-center cursor-pointer transition"
              >
                <div className="text-3xl mb-1.5">{d.emoji}</div>
                <div className="font-extrabold text-sm">{d.title}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{d.desc}</div>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
