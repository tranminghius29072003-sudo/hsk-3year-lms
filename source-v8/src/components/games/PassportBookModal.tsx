import React from 'react';
import { ArrowLeft, Download, Globe2, Plane, Stamp, Star } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';

export const PassportBookModal: React.FC = () => {
  const { state, closeFullscreenGame, notify, launchGame } = useLMS();

  const completedDays = Object.keys(state.completedDayKeys).length;
  const totalStars = Object.values(state.stars).reduce((a, b) => a + b, 0);
  const flightHours = (state.flightMinutesTotal / 60).toFixed(1);

  const exportStudyCardPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 620;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Rich gradient background
    const bg = ctx.createLinearGradient(0, 0, 1080, 620);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.5, '#31102e');
    bg.addColorStop(1, '#7c1d1d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 620);

    // Subtle decorative gold border
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 1032, 572);

    // Header
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px Inter, sans-serif';
    ctx.fillText('MING HIUS 2D/3D SMART LMS v8.0 • THẺ THÀNH TÍCH TỰ HỌC', 64, 92);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px Inter, sans-serif';
    ctx.fillText('HÀNH TRÌNH 1.095 NGÀY', 64, 165);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText(
      `Ngày xuất: ${new Date().toISOString().slice(0, 10)} • Chế độ: ${
        state.langMode === 'en' ? 'English + Chinese' : 'HSK 1 → HSK 5 + English'
      }`,
      64,
      206
    );

    // 4 Stat boxes
    const stats = [
      { label: 'CHUỖI TỰ HỌC', value: `🔥 ${state.streak} ngày`, color: '#fb923c' },
      { label: 'ĐIỂM KINH NGHIỆM', value: `⭐ ${state.xp} XP`, color: '#fbbf24' },
      { label: 'GẤU TRÚC 3D', value: `🐼 Lv.${state.garden.petLevel}`, color: '#34d399' },
      { label: 'HỘ CHIẾU & GIỜ BAY', value: `🛂 ${state.passportStamps.length} dấu • ${flightHours}h`, color: '#38bdf8' },
    ];

    stats.forEach((st, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 64 + col * 485;
      const y = 250 + row * 145;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.roundRect(x, y, 455, 120, 22);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.fillText(st.label, x + 28, y + 42);

      ctx.fillStyle = st.color;
      ctx.font = '900 36px Inter, sans-serif';
      ctx.fillText(st.value, x + 28, y + 92);
    });

    // Footer summary
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText(
      `📅 ${completedDays}/1.095 ngày • 🀄 ${state.vocabBank.length} từ vựng • ⭐ ${totalStars} sao game 2D/3D`,
      64,
      565
    );

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `MING_HIUS_StudyCard_${new Date().toISOString().slice(0, 10)}.png`;
    a.click();
    playSfx('victory');
    notify('🖼️ Đã tải ảnh Thẻ Thành Tích PNG đẹp lung linh!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#120b1d] via-[#1b1433] to-[#0b1324] text-white flex flex-col overflow-y-auto">
      <div className="px-4 sm:px-8 py-4 border-b border-white/10 bg-black/35 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Đóng Hộ Chiếu
        </button>
        <div className="font-black text-base flex items-center gap-2">
          <Stamp className="w-5 h-5 text-amber-400" /> Sổ Hộ Chiếu Học Tập & Thẻ Thành Tích
        </div>
        <button
          onClick={exportStudyCardPNG}
          className="btn-3d px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Xuất Ảnh Thành Tích (.PNG)
        </button>
      </div>

      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Passport Cover + Stats Spread */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left Page: Cover Identity */}
          <div className="rounded-3xl bg-gradient-to-br from-rose-950 via-red-900 to-amber-950 border-2 border-amber-400/40 p-6 shadow-2xl flex flex-col justify-between space-y-6">
            <div className="text-center space-y-2">
              <div className="text-xs font-extrabold tracking-[0.25em] text-amber-300">
                MING HIUS GLOBAL PASSPORT
              </div>
              <div className="text-5xl">🛂</div>
              <h2 className="text-2xl font-black text-amber-100">HỘ CHIẾU TỰ HỌC 3 NĂM</h2>
              <p className="text-xs text-amber-200/80">Trần Minh Hiếu • HSK 1→5 & English Mastery</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-black/30">
                <div className="text-2xl font-black text-amber-300">{flightHours}h</div>
                <div className="text-[11px] text-white/75">Tổng giờ bay Focus</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30">
                <div className="text-2xl font-black text-emerald-300">{state.passportStamps.length}</div>
                <div className="text-[11px] text-white/75">Dấu mộc đã thu thập</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30">
                <div className="text-2xl font-black text-sky-300">{totalStars} ⭐</div>
                <div className="text-[11px] text-white/75">Tổng sao 2D/3D</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30">
                <div className="text-2xl font-black text-pink-300">Lv.{state.garden.petLevel}</div>
                <div className="text-[11px] text-white/75">Gấu Trúc {state.garden.petName}</div>
              </div>
            </div>
          </div>

          {/* Right Page: Stamps Grid */}
          <div className="rounded-3xl bg-[#fef9ef] text-slate-900 border-2 border-amber-300/60 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-amber-200 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-amber-800">
                BỘ SƯU TẬP DẤU MỘC ({state.passportStamps.length})
              </span>
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>

            {state.passportStamps.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="text-4xl">✈️🌍</div>
                <p className="text-xs text-slate-600 font-semibold">
                  Chưa có dấu mộc nào! Hãy hoàn thành 1 chuyến bay Focus Flight hoặc nhiệm vụ Google Earth để đóng dấu đầu tiên.
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => launchGame('studyroom')}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plane className="w-3.5 h-3.5" /> Bay ngay
                  </button>
                  <button
                    onClick={() => launchGame('worldexplorer')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Globe2 className="w-3.5 h-3.5" /> Khám phá 3D
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto">
                {state.passportStamps.map((st, idx) => (
                  <div
                    key={st}
                    style={{ transform: `rotate(${idx % 2 === 0 ? -3 : 3}deg)` }}
                    className="p-3 rounded-2xl border-2 border-dashed border-rose-600/70 bg-rose-500/5 text-center"
                  >
                    <div className="text-[10px] font-black uppercase tracking-widest text-rose-700">
                      APPROVED • VISA
                    </div>
                    <div className="text-sm font-black text-slate-900 mt-0.5">{st}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
