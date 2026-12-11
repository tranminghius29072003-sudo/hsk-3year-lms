import React from 'react';
import { motion } from 'framer-motion';
import { Shuffle, Star } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import type { FullscreenGameId } from '../../types/lms';

const FLAGSHIP_WORLDS: {
  id: FullscreenGameId;
  badge: string;
  title: string;
  desc: string;
  emoji: string;
  gradient: string;
}[] = [
  {
    id: 'studyroom',
    badge: 'FOCUS FLIGHT & CAFÉ',
    title: '✈️ Phòng Tự Học Cửa Sổ',
    desc: 'Chọn điểm đến & ghế máy bay, xé vé cất cánh hoặc ngồi bên cửa sổ quán cà phê mưa 60fps.',
    emoji: '🪟',
    gradient: 'from-sky-900 via-indigo-950 to-slate-950',
  },
  {
    id: 'worldexplorer',
    badge: 'GOOGLE EARTH 3D LESSON',
    title: '🌍 Buổi Học Khám Phá Thế Giới',
    desc: 'Bay Google Earth 3D tới Bắc Kinh, Thượng Hải, London, New York, Paris • Học giao tiếp & đóng dấu Hộ Chiếu.',
    emoji: '🛂',
    gradient: 'from-teal-900 via-emerald-950 to-slate-950',
  },
  {
    id: 'tonehero',
    badge: 'RHYTHM 2D 60FPS',
    title: '🎵 Tone Hero — 4 Thanh Điệu',
    desc: 'Game nhịp điệu kiểu Guitar Hero 2D • Nghe phát âm và bấm phím 1–4 chuẩn 4 thanh điệu tiếng Trung.',
    emoji: '🎼',
    gradient: 'from-fuchsia-950 via-purple-950 to-indigo-950',
  },
  {
    id: 'battle',
    badge: '2D ACTION CANVAS',
    title: '⚔️ Kiếm Khách Hán Ngữ',
    desc: 'Sân thành cổ dưới trăng 60fps • Tung chưởng chữ Hán đấu Boss HSK hoặc 2P chung bàn phím.',
    emoji: '🏯',
    gradient: 'from-slate-900 via-indigo-950 to-rose-950',
  },
  {
    id: 'garden3d',
    badge: '3D THREE.JS',
    title: '🐼 Vườn Trúc & Gấu Trúc 3D',
    desc: 'Hòn đảo 3D xoay zoom tự do • Trồng Trúc, Trà, Mẫu Đơn & nuôi Gấu Trúc bằng điểm học HSK.',
    emoji: '🎋',
    gradient: 'from-emerald-900 via-teal-900 to-emerald-950',
  },
  {
    id: 'wayground',
    badge: 'WAYGROUND 2.5D',
    title: '⚡ Đấu Trường Tốc Độ',
    desc: 'Quiz nhịp độ cao kiểu Wayground • 4 Thẻ Bổ Trợ (x2, Đóng băng, 50/50, Khiên) + Vòng Phục Thù.',
    emoji: '🔥',
    gradient: 'from-violet-900 via-purple-900 to-fuchsia-950',
  },
  {
    id: 'gesture',
    badge: 'WEBCAM + 2D CANVAS',
    title: '🖐️ Võ Đường Cử Chỉ 2D',
    desc: 'MediaPipe Hands • Đưa tay chém Hán tự kiểu Fruit Ninja & giơ 1–4 ngón chọn đáp án (có chế độ Chuột).',
    emoji: '⚔️',
    gradient: 'from-amber-900 via-red-900 to-stone-950',
  },
  {
    id: 'aivoice',
    badge: 'COZY AI TEA HOUSE',
    title: '🍵 Trà Quán Luyện Nói AI',
    desc: 'Không gian trà quán ấm áp • Đóng vai hội thoại A↔B & chấm phát âm từng chữ Hán theo thời gian thực.',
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

  const launchRandom = () => {
    const ids: FullscreenGameId[] = ['wayground', 'battle', 'gesture', 'aivoice', 'flashcards', 'matching'];
    launchGame(ids[Math.floor(Math.random() * ids.length)]);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-[var(--surface-2)] text-[var(--primary)] text-xs font-extrabold">
            AUTO-GENERATED TỪ {activeLesson.day_key} • {gameBundle.mcqs.length} CÂU HỎI & {gameBundle.sliceTargets.length} TỪ VỰNG
          </span>
          <h2 className="text-2xl font-black mt-2">🎮 5 Thế Giới Game 2D/3D Chủ Lực</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Bấm vào bất kỳ thế giới nào để mở chế độ toàn màn hình sống động kiểu ClassMate.
          </p>
        </div>
        <button
          onClick={launchRandom}
          className="btn-3d px-4 py-2.5 rounded-2xl text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
          style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
        >
          <Shuffle className="w-4 h-4" /> Chơi Ngẫu Nhiên
        </button>
      </div>

      {/* Flagship 2D/3D Worlds */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {FLAGSHIP_WORLDS.map((w, i) => {
          const starKey = w.id === 'garden3d' ? 'garden3d' : `${w.id}_${activeLesson.day_key}`;
          const stars = state.stars[starKey] || 0;
          return (
            <motion.button
              key={w.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -6, scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => launchGame(w.id)}
              className={`group relative overflow-hidden rounded-3xl p-6 text-left text-white bg-gradient-to-br ${w.gradient} shadow-xl hover:shadow-2xl cursor-pointer min-h-[210px] flex flex-col justify-between`}
            >
              <div className="pointer-events-none absolute -right-4 -bottom-4 text-8xl opacity-15 group-hover:scale-110 transition-transform select-none">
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
                      className={`w-4 h-4 ${n <= stars ? 'text-amber-400 fill-amber-400' : 'text-white/25'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative z-10 mt-6">
                <h3 className="text-xl font-black">{w.title}</h3>
                <p className="text-xs text-white/80 mt-1.5 leading-relaxed">{w.desc}</p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Classic Upgraded Drills */}
      <div className="space-y-3">
        <h3 className="text-lg font-black">⚡ Luyện Nhanh Cổ Điển (Nâng cấp Motion)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CLASSIC_DRILLS.map((d) => (
            <motion.button
              key={d.id}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => launchGame(d.id)}
              className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] shadow-sm text-center cursor-pointer transition"
            >
              <div className="text-3xl mb-1.5">{d.emoji}</div>
              <div className="font-extrabold text-sm">{d.title}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{d.desc}</div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};
