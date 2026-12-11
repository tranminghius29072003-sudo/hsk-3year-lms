import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { speakTarget } from '../../utils/speech';
import { playSfx } from '../../utils/sfx';

interface Props {
  mode: 'flashcards' | 'sequencing' | 'matching' | 'memory' | 'fillblank';
}

export const ClassicMiniGames: React.FC<Props> = ({ mode }) => {
  const { state, gameBundle, activeLesson, closeFullscreenGame, awardXP, awardGardenResources, fireConfetti } = useLMS();

  // Flashcards state
  const [fcIdx, setFcIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Sequencing state
  const [seqIdx, setSeqIdx] = useState(0);
  const [seqChosen, setSeqChosen] = useState<number[]>([]);
  const seqItem = gameBundle.sequencing[seqIdx % gameBundle.sequencing.length];
  const seqPool = useMemo(() => {
    if (!seqItem) return [];
    return [...seqItem.chunks].sort(() => Math.random() - 0.5);
  }, [seqIdx, seqItem]);

  // Matching state
  const matchVocab = useMemo(() => gameBundle.flashcards.slice(0, 6), [gameBundle.flashcards]);
  const matchLeft = useMemo(() => [...matchVocab].sort(() => Math.random() - 0.5), [matchVocab]);
  const matchRight = useMemo(() => [...matchVocab].sort(() => Math.random() - 0.5), [matchVocab]);
  const [pickL, setPickL] = useState<string | null>(null);
  const [pickR, setPickR] = useState<string | null>(null);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);

  // Memory state
  const memCards = useMemo(() => {
    const arr: { id: number; key: string; label: string; isHanzi: boolean }[] = [];
    matchVocab.forEach((v, idx) => {
      arr.push({ id: idx * 2, key: v.hanzi, label: v.hanzi, isHanzi: true });
      arr.push({ id: idx * 2 + 1, key: v.hanzi, label: `${v.pinyin} — ${v.meaning}`, isHanzi: false });
    });
    return arr.sort(() => Math.random() - 0.5);
  }, [matchVocab]);
  const [memOpen, setMemOpen] = useState<number[]>([]);
  const [memDone, setMemDone] = useState<string[]>([]);

  // FillBlank state
  const [fbIdx, setFbIdx] = useState(0);
  const fbItem = gameBundle.fillBlanks[fbIdx % gameBundle.fillBlanks.length];
  const fbOpts = useMemo(() => {
    if (!fbItem) return [];
    return Array.from(new Set([fbItem.blank_answer, ...(fbItem.distractors || [])])).sort(
      () => Math.random() - 0.5
    );
  }, [fbIdx, fbItem]);

  const titles = {
    flashcards: '🃏 Flashcards 3D',
    sequencing: '🔢 Xếp Câu Hán Ngữ',
    matching: '🔗 Nối Từ Siêu Tốc',
    memory: '🧩 Lật Ô Trí Nhớ',
    fillblank: '✍️ Điền Khuyết Ngữ Cảnh',
  };

  const handleMatchPick = (side: 'L' | 'R', key: string) => {
    if (matchedKeys.includes(key)) return;
    if (side === 'L') {
      speakTarget(key, state.langMode);
      setPickL(key);
      if (pickR) checkMatch(key, pickR);
    } else {
      setPickR(key);
      if (pickL) checkMatch(pickL, key);
    }
  };

  const checkMatch = (l: string, r: string) => {
    if (l === r) {
      playSfx('correct');
      const next = [...matchedKeys, l];
      setMatchedKeys(next);
      awardXP(10, 'Nối từ');
      if (next.length === matchVocab.length) {
        playSfx('victory');
        fireConfetti();
        awardGardenResources({ water: 2, coins: 15 });
      }
    } else {
      playSfx('wrong');
    }
    setTimeout(() => {
      setPickL(null);
      setPickR(null);
    }, 260);
  };

  const handleMemFlip = (idx: number) => {
    const card = memCards[idx];
    if (memOpen.length >= 2 || memOpen.includes(idx) || memDone.includes(card.key)) return;
    if (card.isHanzi) speakTarget(card.label, state.langMode);
    const next = [...memOpen, idx];
    setMemOpen(next);
    if (next.length === 2) {
      const [a, b] = next.map((i) => memCards[i]);
      if (a.key === b.key) {
        playSfx('correct');
        const nextDone = [...memDone, a.key];
        setMemDone(nextDone);
        awardXP(15, 'Lật ô');
        setTimeout(() => setMemOpen([]), 260);
        if (nextDone.length === matchVocab.length) {
          playSfx('victory');
          fireConfetti();
          awardGardenResources({ sun: 2, coins: 20 });
        }
      } else {
        playSfx('wrong');
        setTimeout(() => setMemOpen([]), 700);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg)] text-[var(--text)] flex flex-col overflow-y-auto">
      <div className="glass-nav px-4 sm:px-8 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>
        <div className="font-black text-base">
          {titles[mode]} • <span className="text-[var(--primary)]">{activeLesson.day_key}</span>
        </div>
        <div className="w-16" />
      </div>

      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 flex flex-col justify-center">
        {mode === 'flashcards' && gameBundle.flashcards[fcIdx] && (
          <div className="space-y-6 text-center">
            <div className="text-xs font-extrabold text-[var(--text-muted)]">
              Thẻ {fcIdx + 1} / {gameBundle.flashcards.length}
            </div>
            <div
              className="perspective-1200 w-full max-w-md h-64 mx-auto cursor-pointer"
              onClick={() => {
                setFlipped((f) => !f);
                playSfx('click');
                speakTarget(gameBundle.flashcards[fcIdx].hanzi, state.langMode);
              }}
            >
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="relative w-full h-full preserve-3d"
              >
                <div className="absolute inset-0 backface-hidden rounded-3xl bg-[var(--surface)] border-2 border-[var(--primary)] shadow-2xl flex flex-col items-center justify-center p-6">
                  <div className="font-hanzi text-7xl font-black text-[var(--primary)]">
                    {gameBundle.flashcards[fcIdx].hanzi}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-4 flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" /> Bấm để lật thẻ 3D & nghe
                  </div>
                </div>
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[var(--surface-2)] border-2 border-[var(--accent)] shadow-2xl flex flex-col items-center justify-center p-6 space-y-2">
                  <div className="text-2xl font-black text-[var(--primary)]">
                    {gameBundle.flashcards[fcIdx].pinyin}
                  </div>
                  <div className="text-xl font-extrabold">{gameBundle.flashcards[fcIdx].meaning}</div>
                  {gameBundle.flashcards[fcIdx].example_cn && (
                    <div className="text-xs text-[var(--text-muted)]">
                      {gameBundle.flashcards[fcIdx].example_cn} — {gameBundle.flashcards[fcIdx].example_vn}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => {
                  setFlipped(false);
                  setFcIdx((i) => (i - 1 + gameBundle.flashcards.length) % gameBundle.flashcards.length);
                }}
                className="px-5 py-2.5 rounded-2xl bg-[var(--surface-2)] font-bold text-sm cursor-pointer"
              >
                ⬅️ Trước
              </button>
              <button
                onClick={() => {
                  setFlipped(false);
                  awardXP(3);
                  setFcIdx((i) => (i + 1) % gameBundle.flashcards.length);
                }}
                className="btn-3d px-6 py-2.5 rounded-2xl bg-[var(--primary)] text-white font-extrabold text-sm cursor-pointer"
              >
                Tiếp ➡️
              </button>
            </div>
          </div>
        )}

        {mode === 'sequencing' && seqItem && (
          <div className="space-y-5">
            <div className="text-center">
              <span className="text-xs font-bold text-[var(--text-muted)]">
                Câu {seqIdx + 1} / {gameBundle.sequencing.length}
              </span>
              <h3 className="text-xl font-black mt-1">{seqItem.meaning_vn}</h3>
            </div>

            <div className="min-h-16 p-4 rounded-2xl border-2 border-dashed border-[var(--primary)] bg-[var(--surface)] flex flex-wrap gap-2">
              {seqChosen.map((cIdx, pos) => (
                <motion.button
                  key={`${cIdx}-${pos}`}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  onClick={() => setSeqChosen((arr) => arr.filter((_, i) => i !== pos))}
                  className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white font-hanzi font-bold text-lg cursor-pointer"
                >
                  {seqPool[cIdx]}
                </motion.button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              {seqPool.map((chunk, i) => {
                const used = seqChosen.includes(i);
                return (
                  <button
                    key={i}
                    disabled={used}
                    onClick={() => {
                      playSfx('click');
                      setSeqChosen((arr) => [...arr, i]);
                    }}
                    className={`px-4 py-2 rounded-xl font-hanzi font-bold text-lg border transition cursor-pointer ${
                      used
                        ? 'opacity-25 bg-[var(--surface-2)] border-[var(--border)]'
                        : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)] shadow-sm'
                    }`}
                  >
                    {chunk}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setSeqChosen([])}
                className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Xếp lại
              </button>
              <button
                onClick={() => {
                  const built = seqChosen.map((i) => seqPool[i]).join('');
                  if (built === seqItem.chunks.join('')) {
                    playSfx('victory');
                    speakTarget(built, state.langMode);
                    fireConfetti();
                    awardXP(20, 'Xếp câu');
                    awardGardenResources({ water: 1, coins: 10 });
                    setSeqChosen([]);
                    setSeqIdx((s) => (s + 1) % gameBundle.sequencing.length);
                  } else {
                    playSfx('wrong');
                  }
                }}
                className="btn-3d px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-extrabold cursor-pointer"
              >
                ✅ Kiểm tra
              </button>
            </div>
          </div>
        )}

        {mode === 'matching' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2.5">
              {matchLeft.map((v) => {
                const done = matchedKeys.includes(v.hanzi);
                const active = pickL === v.hanzi;
                return (
                  <button
                    key={v.hanzi}
                    disabled={done}
                    onClick={() => handleMatchPick('L', v.hanzi)}
                    className={`w-full py-4 px-4 rounded-2xl border-2 font-hanzi text-2xl font-black transition cursor-pointer ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 opacity-50'
                        : active
                        ? 'bg-amber-500/15 border-amber-500 scale-[1.02]'
                        : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]'
                    }`}
                  >
                    {v.hanzi}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2.5">
              {matchRight.map((v) => {
                const done = matchedKeys.includes(v.hanzi);
                const active = pickR === v.hanzi;
                return (
                  <button
                    key={v.hanzi}
                    disabled={done}
                    onClick={() => handleMatchPick('R', v.hanzi)}
                    className={`w-full py-4 px-4 rounded-2xl border-2 text-sm font-extrabold transition cursor-pointer ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 opacity-50'
                        : active
                        ? 'bg-amber-500/15 border-amber-500 scale-[1.02]'
                        : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]'
                    }`}
                  >
                    {v.meaning}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'memory' && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {memCards.map((c, i) => {
              const revealed = memOpen.includes(i) || memDone.includes(c.key);
              const matched = memDone.includes(c.key);
              return (
                <motion.button
                  key={c.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleMemFlip(i)}
                  className={`h-24 rounded-2xl border-2 p-2 font-bold flex items-center justify-center text-center transition cursor-pointer ${
                    matched
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                      : revealed
                      ? 'bg-[var(--surface)] border-[var(--primary)] text-[var(--text)]'
                      : 'bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] border-transparent text-white text-2xl'
                  }`}
                >
                  {revealed ? (
                    <span className={c.isHanzi ? 'font-hanzi text-2xl font-black' : 'text-xs'}>{c.label}</span>
                  ) : (
                    '🀄'
                  )}
                </motion.button>
              );
            })}
          </div>
        )}

        {mode === 'fillblank' && fbItem && (
          <div className="space-y-6 text-center">
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-lg">
              <div className="font-hanzi text-3xl font-black">
                {fbItem.sentence_parts[0]}{' '}
                <span className="px-4 py-1 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] border-b-4 border-[var(--primary)]">
                  ？
                </span>{' '}
                {fbItem.sentence_parts[1] || ''}
              </div>
              <p className="text-sm text-[var(--text-muted)] mt-3">{fbItem.translation}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {fbOpts.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    if (opt === fbItem.blank_answer) {
                      playSfx('correct');
                      speakTarget(fbItem.sentence_parts[0] + opt + (fbItem.sentence_parts[1] || ''), state.langMode);
                      awardXP(15, 'Điền khuyết');
                      awardGardenResources({ water: 1 });
                      setFbIdx((i) => (i + 1) % gameBundle.fillBlanks.length);
                    } else {
                      playSfx('wrong');
                    }
                  }}
                  className="btn-3d px-6 py-3 rounded-2xl bg-[var(--primary)] text-white font-hanzi text-xl font-black cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
