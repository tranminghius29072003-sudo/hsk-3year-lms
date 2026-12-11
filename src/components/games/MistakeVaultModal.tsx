import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, HeartHandshake, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';
import { speakTarget } from '../../utils/speech';

export const MistakeVaultModal: React.FC = () => {
  const {
    state,
    closeFullscreenGame,
    clearMistake,
    awardXP,
    awardGardenResources,
    fireConfetti,
    notify,
  } = useLMS();

  const [picked, setPicked] = useState<string | null>(null);
  const current = state.mistakes[0];

  const handleAnswer = (opt: string) => {
    if (!current || picked) return;
    setPicked(opt);
    if (opt === current.answer) {
      playSfx('combo');
      awardXP(15, 'Vá lỗi sai');
      awardGardenResources({ water: 1 });
      setTimeout(() => {
        clearMistake(current.id);
        setPicked(null);
        if (state.mistakes.length <= 1) {
          fireConfetti();
          notify('🎉 Tuyệt vời! Bạn đã vá sạch toàn bộ lỗ hổng kiến thức!', 'success');
        }
      }, 750);
    } else {
      playSfx('wrong');
      setTimeout(() => setPicked(null), 900);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#1f0c14] via-[#2b1024] to-[#0f0b1c] text-white flex flex-col overflow-y-auto">
      <div className="px-4 sm:px-8 py-4 border-b border-white/10 bg-black/35 flex items-center justify-between">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Kho Vá Lỗi
        </button>
        <div className="font-black text-sm sm:text-base flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-rose-400" /> Kho Vá Lỗ Hổng 3 Phút ({state.mistakes.length} câu)
        </div>
        <div className="w-16" />
      </div>

      <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 flex flex-col justify-center">
        {!current ? (
          <div className="rounded-3xl bg-white/10 border border-white/15 p-8 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
            <h2 className="text-2xl font-black">Không Còn Lỗ Hổng Nào!</h2>
            <p className="text-sm text-white/75">
              Mọi câu bạn làm sai trong Phòng Học, Wayground hay Đấu Boss sẽ tự động được lưu tại đây để ôn siêu tốc trước khi ngủ.
            </p>
            <button
              onClick={closeFullscreenGame}
              className="btn-3d px-6 py-3 rounded-2xl bg-emerald-400 text-black font-black text-sm cursor-pointer"
            >
              Về Trung Tâm
            </button>
          </div>
        ) : (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white/10 border border-white/15 p-6 space-y-5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-rose-300">
              <span>Từ bài: {current.dayKey}</span>
              <span>Còn lại: {state.mistakes.length} câu cần vá</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black">{current.question}</h3>
            {current.audioText && (
              <button
                onClick={() => speakTarget(current.audioText!, state.langMode)}
                className="px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" /> Nghe phát âm
              </button>
            )}
            <div className="grid grid-cols-1 gap-2.5">
              {current.options.map((opt) => {
                const isRight = opt === current.answer;
                const isChosen = picked === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(opt)}
                    className={`p-4 rounded-2xl border text-left font-extrabold text-sm transition cursor-pointer ${
                      picked
                        ? isRight
                          ? 'bg-emerald-500/30 border-emerald-400'
                          : isChosen
                          ? 'bg-rose-500/30 border-rose-400'
                          : 'bg-white/5 border-white/10 opacity-45'
                        : 'bg-white/10 border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
