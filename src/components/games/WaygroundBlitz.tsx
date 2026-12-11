import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Flame, Shield, Snowflake, Sparkles, Star, Volume2, Zap } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';
import { speakTarget } from '../../utils/speech';
import type { QuizItem } from '../../types/lms';

const QUESTION_TIME = 15;
const OPTION_COLORS = [
  'from-rose-500 to-red-600',
  'from-blue-500 to-indigo-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
];

export const WaygroundBlitz: React.FC = () => {
  const {
    state,
    activeLesson,
    gameBundle,
    closeFullscreenGame,
    awardXP,
    awardGardenResources,
    recordStars,
    recordQuizWrong,
    fireConfetti,
  } = useLMS();

  const [questions, setQuestions] = useState<QuizItem[]>(() => gameBundle.mcqs.slice(0, 10));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [frozen, setFrozen] = useState(false);
  const [doubleActive, setDoubleActive] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [hiddenOpts, setHiddenOpts] = useState<string[]>([]);
  const [usedPowerups, setUsedPowerups] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [missed, setMissed] = useState<QuizItem[]>([]);
  const [phase, setPhase] = useState<'playing' | 'redemption' | 'done'>('playing');

  const currentQ = questions[idx];

  useEffect(() => {
    if (phase === 'done' || selected !== null || frozen || !currentQ) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          handleAnswer('__TIMEOUT__');
          return 0;
        }
        return Math.max(0, prev - 0.1);
      });
    }, 100);
    return () => window.clearInterval(t);
  }, [idx, phase, selected, frozen, currentQ]);

  const handleAnswer = (opt: string) => {
    if (selected !== null || !currentQ) return;
    setSelected(opt);
    const isCorrect = opt === currentQ.answer;

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setCorrectCount((c) => c + 1);
      const multiplier = Math.min(3, 1 + Math.floor(nextStreak / 2)) * (doubleActive ? 2 : 1);
      const pts = Math.round((100 + timeLeft * 10) * multiplier);
      setScore((s) => s + pts);
      playSfx(nextStreak >= 3 ? 'combo' : 'correct');
      if (currentQ.audioText) speakTarget(currentQ.audioText, state.langMode);
    } else {
      playSfx('wrong');
      recordQuizWrong(activeLesson.day_key, currentQ.question, currentQ.id, {
        question: currentQ.question,
        options: currentQ.options,
        answer: currentQ.answer,
        explanation: currentQ.explanation,
        audioText: currentQ.audioText,
      });
      if (shieldActive) {
        setShieldActive(false);
      } else {
        setStreak(0);
      }
      if (phase === 'playing') {
        setMissed((m) => [...m, currentQ]);
      }
    }

    const nextMissed = !isCorrect && phase === 'playing' ? [...missed, currentQ] : missed;
    setDoubleActive(false);
    setFrozen(false);

    setTimeout(() => {
      setSelected(null);
      setHiddenOpts([]);
      setTimeLeft(QUESTION_TIME);

      if (idx + 1 < questions.length) {
        setIdx(idx + 1);
      } else if (phase === 'playing' && nextMissed.length > 0) {
        setQuestions(nextMissed.slice(0, 3));
        setIdx(0);
        setPhase('redemption');
      } else {
        finishGame(correctCount + (isCorrect ? 1 : 0));
      }
    }, 1050);
  };

  const finishGame = (totalRight: number) => {
    setPhase('done');
    const total = Math.max(1, gameBundle.mcqs.slice(0, 10).length);
    const ratio = totalRight / total;
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.55 ? 2 : 1;
    recordStars(`wayground_${activeLesson.day_key}`, stars);
    awardXP(35 + totalRight * 8, 'Wayground Blitz');
    awardGardenResources({ water: 2, sun: 2, coins: 20 + stars * 10 });
    playSfx('victory');
    fireConfetti();
  };

  const activatePowerup = (id: 'x2' | 'freeze' | '5050' | 'shield') => {
    if (usedPowerups[id] || selected !== null || !currentQ) return;
    playSfx('combo');
    setUsedPowerups((u) => ({ ...u, [id]: true }));
    if (id === 'x2') setDoubleActive(true);
    if (id === 'freeze') setFrozen(true);
    if (id === 'shield') setShieldActive(true);
    if (id === '5050') {
      const wrongs = currentQ.options.filter((o) => o !== currentQ.answer).slice(0, 2);
      setHiddenOpts(wrongs);
    }
  };

  const restart = () => {
    setQuestions(gameBundle.mcqs.slice(0, 10));
    setIdx(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setTimeLeft(QUESTION_TIME);
    setFrozen(false);
    setDoubleActive(false);
    setShieldActive(false);
    setHiddenOpts([]);
    setUsedPowerups({});
    setSelected(null);
    setMissed([]);
    setPhase('playing');
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#13092b] via-[#1f1047] to-[#0b071a] text-white flex flex-col overflow-y-auto">
      {/* Top HUD */}
      <div className="px-4 sm:px-8 py-4 flex items-center justify-between border-b border-white/10 bg-black/25 backdrop-blur-md">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát
        </button>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/30 text-xs font-black">
            {phase === 'redemption' ? '🔥 VÒNG PHỤC THÙ' : `⚡ WAYGROUND BLITZ • ${activeLesson.day_key}`}
          </span>
        </div>

        <div className="flex items-center gap-3 text-sm font-black">
          <span className="flex items-center gap-1 text-amber-300">
            <Flame className="w-4 h-4" /> {streak}x
          </span>
          <span className="px-3 py-1 rounded-xl bg-white/10 tabular-nums">{score} pts</span>
        </div>
      </div>

      {/* Main Arena */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col justify-center">
        {phase === 'done' ? (
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-lg p-8 text-center space-y-5"
          >
            <div className="text-5xl">🏆</div>
            <h2 className="text-3xl font-black">Hoàn Thành Wayground Blitz!</h2>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-10 h-10 ${
                    n <= (correctCount >= 8 ? 3 : correctCount >= 5 ? 2 : 1)
                      ? 'text-amber-400 fill-amber-400 drop-shadow-lg'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="p-3 rounded-2xl bg-black/30">
                <div className="text-2xl font-black text-amber-300">{score}</div>
                <div className="text-xs text-white/70">Tổng điểm</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30">
                <div className="text-2xl font-black text-emerald-300">{correctCount}</div>
                <div className="text-xs text-white/70">Câu đúng</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/30">
                <div className="text-2xl font-black text-rose-300">{maxStreak}x</div>
                <div className="text-xs text-white/70">Max Combo</div>
              </div>
            </div>
            <div className="text-xs text-emerald-300 font-bold">
              🎁 Phần thưởng Vườn 3D: +2💧 Nước • +2☀️ Nắng • +Xu Hán Tự
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={restart}
                className="btn-3d px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 font-black text-sm cursor-pointer"
              >
                🔄 Chơi Lại
              </button>
              <button
                onClick={closeFullscreenGame}
                className="px-6 py-3 rounded-2xl bg-white/15 hover:bg-white/25 font-bold text-sm cursor-pointer"
              >
                Về Trung Tâm
              </button>
            </div>
          </motion.div>
        ) : (
          currentQ && (
            <div className="space-y-6">
              {/* Timer Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-white/75">
                  <span>
                    Câu {idx + 1} / {questions.length}
                  </span>
                  <span>{frozen ? '❄️ Đang đóng băng!' : `${Math.ceil(timeLeft)}s`}</span>
                </div>
                <div className="h-3 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-100 ${
                      frozen
                        ? 'bg-cyan-400'
                        : timeLeft < 5
                        ? 'bg-rose-500'
                        : 'bg-gradient-to-r from-emerald-400 via-amber-400 to-fuchsia-500'
                    }`}
                    style={{ width: `${(timeLeft / QUESTION_TIME) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${phase}-${idx}`}
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-md p-6 sm:p-8 text-center space-y-3"
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-amber-200">
                    <Sparkles className="w-3.5 h-3.5" /> {currentQ.skill || 'HSK Challenge'}
                    {doubleActive && <span className="text-yellow-300">• ⚡ 2x ĐANG BẬT</span>}
                    {shieldActive && <span className="text-sky-300">• 🛡️ KHIÊN BẢO VỆ</span>}
                  </div>
                  <h3 className="text-xl sm:text-3xl font-black leading-snug">{currentQ.question}</h3>
                  {currentQ.audioText && (
                    <button
                      onClick={() => speakTarget(currentQ.audioText!, state.langMode)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" /> Nghe phát âm
                    </button>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* 4 Tactile 3D Option Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {currentQ.options.map((opt, oIdx) => {
                  if (hiddenOpts.includes(opt)) {
                    return (
                      <div
                        key={opt}
                        className="h-20 rounded-2xl border border-dashed border-white/15 bg-white/5 flex items-center justify-center text-xs text-white/30"
                      >
                        Đã loại bởi 50/50
                      </div>
                    );
                  }
                  const isCorrect = opt === currentQ.answer;
                  const isChosen = selected === opt;
                  const stateCls =
                    selected !== null
                      ? isCorrect
                        ? 'ring-4 ring-emerald-300 scale-[1.02] brightness-110'
                        : isChosen
                        ? 'opacity-60 ring-4 ring-rose-400'
                        : 'opacity-40'
                      : '';

                  return (
                    <motion.button
                      key={opt}
                      whileHover={selected === null ? { scale: 1.025, rotateX: 3 } : undefined}
                      whileTap={selected === null ? { scale: 0.97 } : undefined}
                      disabled={selected !== null}
                      onClick={() => handleAnswer(opt)}
                      className={`btn-3d min-h-[76px] px-5 py-4 rounded-2xl bg-gradient-to-br ${OPTION_COLORS[oIdx % 4]} text-left font-extrabold text-base sm:text-lg flex items-center justify-between gap-3 cursor-pointer transition ${stateCls}`}
                    >
                      <span>{opt}</span>
                      {selected !== null && isCorrect && <span className="text-2xl">✅</span>}
                      {selected !== null && isChosen && !isCorrect && <span className="text-2xl">❌</span>}
                    </motion.button>
                  );
                })}
              </div>

              {/* 4 Wayground Power-Up Cards */}
              <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                {[
                  { id: 'x2' as const, label: '2x Điểm', icon: <Zap className="w-4 h-4 text-amber-300" /> },
                  { id: 'freeze' as const, label: 'Đóng Băng', icon: <Snowflake className="w-4 h-4 text-cyan-300" /> },
                  { id: '5050' as const, label: 'Loại 50/50', icon: <Sparkles className="w-4 h-4 text-fuchsia-300" /> },
                  { id: 'shield' as const, label: 'Khiên Chuỗi', icon: <Shield className="w-4 h-4 text-emerald-300" /> },
                ].map((p) => (
                  <button
                    key={p.id}
                    disabled={!!usedPowerups[p.id] || selected !== null}
                    onClick={() => activatePowerup(p.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl border text-xs font-extrabold transition cursor-pointer ${
                      usedPowerups[p.id]
                        ? 'bg-white/5 border-white/10 text-white/30 cursor-not-allowed'
                        : 'bg-white/15 border-white/25 hover:bg-white/25 hover:-translate-y-0.5'
                    }`}
                  >
                    {p.icon} {p.label}
                  </button>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};
