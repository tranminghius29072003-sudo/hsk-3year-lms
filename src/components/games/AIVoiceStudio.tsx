import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, Mic, MicOff, Star, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { createSpeechRecognizer, speakTarget } from '../../utils/speech';
import { playSfx } from '../../utils/sfx';

export const AIVoiceStudio: React.FC = () => {
  const {
    state,
    activeLesson,
    closeFullscreenGame,
    awardXP,
    awardGardenResources,
    recordStars,
    fireConfetti,
  } = useLMS();

  const lines = useMemo(() => {
    const dlgs = (activeLesson.dialogues || []).flatMap((d) => d.lines || []);
    if (dlgs.length >= 2) return dlgs;
    return [
      { speaker: 'A', hanzi: '你好！你喜欢喝茶吗？', pinyin: 'Nǐ hǎo! Nǐ xǐhuan hē chá ma?', meaning: 'Xin chào! Bạn có thích uống trà không?' },
      { speaker: 'B', hanzi: '我非常喜欢喝中国茶。', pinyin: 'Wǒ fēicháng xǐhuan hē Zhōngguó chá.', meaning: 'Tôi rất thích uống trà Trung Quốc.' },
    ];
  }, [activeLesson.dialogues]);

  const [turn, setTurn] = useState(0);
  const [speakingState, setSpeakingState] = useState<'idle' | 'ai' | 'user'>('idle');
  const [showHint, setShowHint] = useState(true);
  const [scores, setScores] = useState<Record<number, { accuracy: number; spoken: string }>>({});
  const [done, setDone] = useState(false);

  const currentLine = lines[turn];
  const isUserTurn = turn % 2 === 1;

  const playAiLine = () => {
    if (!currentLine) return;
    setSpeakingState('ai');
    speakTarget(currentLine.hanzi, state.langMode, 0.88, () => {
      setSpeakingState('idle');
      if (turn + 1 < lines.length) {
        setTurn((t) => t + 1);
      } else {
        finishStudio();
      }
    });
  };

  const recordUserLine = () => {
    if (!currentLine) return;
    const rec = createSpeechRecognizer(state.langMode);
    if (!rec) {
      // Fallback if browser doesn't support SpeechRecognition
      playSfx('correct');
      setScores((p) => ({ ...p, [turn]: { accuracy: 90, spoken: currentLine.hanzi } }));
      if (turn + 1 < lines.length) setTurn((t) => t + 1);
      else finishStudio();
      return;
    }

    setSpeakingState('user');
    rec.onresult = (e) => {
      const spoken = e.results[0][0].transcript.replace(/[！!？?。，,\s]/g, '');
      const cleanTarget = currentLine.hanzi.replace(/[！!？?。，,\s]/g, '');
      let matched = 0;
      for (const ch of cleanTarget) {
        if (spoken.includes(ch)) matched++;
      }
      const accuracy = Math.round((matched / Math.max(1, cleanTarget.length)) * 100);
      setScores((p) => ({ ...p, [turn]: { accuracy, spoken } }));
      setSpeakingState('idle');
      if (accuracy >= 70) {
        playSfx('correct');
        awardXP(15, 'Phát âm chuẩn');
        if (turn + 1 < lines.length) setTimeout(() => setTurn((t) => t + 1), 900);
        else setTimeout(finishStudio, 900);
      } else {
        playSfx('wrong');
      }
    };
    rec.onerror = () => setSpeakingState('idle');
    rec.onend = () => setSpeakingState('idle');
    rec.start();
  };

  const finishStudio = () => {
    setDone(true);
    recordStars(`aivoice_${activeLesson.day_key}`, 3);
    awardXP(35, 'Trà Quán Luyện Nói AI');
    awardGardenResources({ water: 2, sun: 2, coins: 20 });
    playSfx('victory');
    fireConfetti();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#23140c] via-[#3b2012] to-[#1a0e08] text-amber-50 flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="px-4 sm:px-8 py-4 border-b border-amber-200/15 bg-black/30 flex items-center justify-between">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Rời Trà Quán
        </button>
        <div className="font-black text-sm sm:text-base">
          🍵 Trà Quán Luyện Nói AI • <span className="text-amber-300">{activeLesson.day_key}</span>
        </div>
        <button
          onClick={() => setShowHint((h) => !h)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" /> {showHint ? 'Ẩn Pinyin' : 'Hiện Pinyin'}
        </button>
      </div>

      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 flex flex-col justify-between gap-5">
        {/* Cozy Tea-House Chat Stream */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {lines.slice(0, done ? lines.length : turn + 1).map((line, idx) => {
            const isMine = idx % 2 === 1;
            const sc = scores[idx];
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-3xl p-4 border shadow-lg space-y-1 ${
                    isMine
                      ? 'bg-amber-500/20 border-amber-400/35 rounded-br-md'
                      : 'bg-white/10 border-white/15 rounded-bl-md'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-black uppercase text-amber-300">
                      {isMine ? '🎤 Bạn (Vai B)' : '🍵 Trà Sư AI (Vai A)'}
                    </span>
                    <button
                      onClick={() => speakTarget(line.hanzi, state.langMode, 0.85)}
                      className="p-1 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="font-hanzi text-2xl font-black">{line.hanzi}</div>
                  {showHint && (
                    <div className="text-xs text-amber-200/85">
                      {line.pinyin} — <em>{line.meaning}</em>
                    </div>
                  )}
                  {sc && (
                    <div className="text-xs font-extrabold text-emerald-300 pt-1">
                      🎯 Độ chuẩn: {sc.accuracy}% (Bạn nói: "{sc.spoken}")
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Speech-state Animated Waveform + Controls */}
        {done ? (
          <div className="rounded-3xl bg-white/10 border border-amber-300/25 p-6 text-center space-y-3">
            <div className="text-4xl">🍵✨</div>
            <h3 className="text-2xl font-black">Hoàn Thành Đối Thoại Trà Quán!</h3>
            <div className="flex justify-center gap-1">
              {[1, 2, 3].map((n) => (
                <Star key={n} className="w-7 h-7 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setTurn(0);
                  setScores({});
                  setDone(false);
                }}
                className="btn-3d px-6 py-2.5 rounded-2xl bg-amber-500 text-black font-black text-sm cursor-pointer"
              >
                🔄 Luyện Lại
              </button>
              <button
                onClick={closeFullscreenGame}
                className="px-6 py-2.5 rounded-2xl bg-white/15 font-bold text-sm cursor-pointer"
              >
                Về Trung Tâm
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-black/40 border border-amber-200/15 p-5 flex flex-col items-center gap-4">
            {/* Waveform bars */}
            <div className="flex items-end gap-1.5 h-8">
              {Array.from({ length: 14 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 rounded-full bg-amber-400 transition-all ${
                    speakingState !== 'idle' ? 'wave-bar h-8' : 'h-2 opacity-35'
                  }`}
                  style={{ animationDelay: `${i * 0.06}s` }}
                />
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {!isUserTurn ? (
                <button
                  onClick={playAiLine}
                  disabled={speakingState !== 'idle'}
                  className="btn-3d px-7 py-3 rounded-2xl bg-amber-500 text-black font-black text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> Nghe Trà Sư AI Nói
                </button>
              ) : (
                <>
                  <button
                    onClick={() => speakTarget(currentLine.hanzi, state.langMode, 0.7)}
                    className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    🐢 Nghe Mẫu Chậm
                  </button>
                  <button
                    onClick={recordUserLine}
                    className={`btn-3d px-7 py-3 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer ${
                      speakingState === 'user'
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-emerald-400 text-black'
                    }`}
                  >
                    {speakingState === 'user' ? (
                      <>
                        <MicOff className="w-4 h-4" /> Đang Nghe Bạn Nói...
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" /> Bấm Để Đọc Câu Của Bạn
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      if (turn + 1 < lines.length) setTurn((t) => t + 1);
                      else finishStudio();
                    }}
                    className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    Bỏ qua lượt ➔
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
