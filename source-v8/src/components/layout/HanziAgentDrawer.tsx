import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Sparkles, Volume2, X } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { speakChinese } from '../../utils/speech';

export const HanziAgentDrawer: React.FC = () => {
  const { state, activeLesson, agentOpen, setAgentOpen, agentQuery } = useLMS();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (agentQuery) setQuery(agentQuery);
  }, [agentQuery]);

  const allVocab = useMemo(() => {
    const map = new Map<string, (typeof state.vocabBank)[number]>();
    [...(activeLesson.vocabulary || []), ...state.vocabBank].forEach((v) => {
      if (v.hanzi && !map.has(v.hanzi)) map.set(v.hanzi, v);
    });
    return Array.from(map.values());
  }, [activeLesson.vocabulary, state.vocabBank]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allVocab.slice(0, 8);
    return allVocab
      .filter(
        (v) =>
          v.hanzi.includes(q) ||
          v.pinyin.toLowerCase().includes(q) ||
          v.meaning.toLowerCase().includes(q) ||
          (v.radical_breakdown || '').toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allVocab, query]);

  return (
    <>
      <button
        onClick={() => setAgentOpen(!agentOpen)}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full text-white font-extrabold text-xs sm:text-sm shadow-2xl btn-3d cursor-pointer"
        style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
      >
        <Sparkles className="w-4 h-4 animate-pulse-soft" />
        <span>Trợ Lý Hán Tự</span>
      </button>

      <AnimatePresence>
        {agentOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="fixed bottom-16 right-4 z-40 w-[340px] sm:w-[390px] max-h-[72vh] flex flex-col bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-2xl overflow-hidden"
          >
            <div
              className="px-4 py-3 text-white flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <div>
                  <div className="text-sm font-extrabold">Trợ Lý Hán Tự Thông Minh</div>
                  <div className="text-[11px] opacity-85">Tra chiết tự, Pinyin & nghe phát âm chuẩn</div>
                </div>
              </div>
              <button
                onClick={() => setAgentOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-[var(--border)]">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Gõ chữ Hán, Pinyin hoặc nghĩa..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>

            <div className="p-3 overflow-y-auto space-y-2.5 flex-1">
              {activeLesson.cultural_tip && !query && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs">
                  <div className="font-extrabold text-amber-700 dark:text-amber-300 mb-0.5">
                    💡 Mẹo bài {activeLesson.day_key}
                  </div>
                  <div>{activeLesson.cultural_tip}</div>
                </div>
              )}

              {results.length === 0 ? (
                <div className="text-center py-8 text-xs text-[var(--text-muted)]">
                  Không tìm thấy từ "{query}" trong kho từ đã học.
                  {query && (
                    <div className="mt-2">
                      <button
                        onClick={() => speakChinese(query)}
                        className="px-3 py-1.5 rounded-xl bg-[var(--primary)] text-white font-bold cursor-pointer"
                      >
                        🔊 Nghe phát âm "{query}"
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                results.map((v) => (
                  <div
                    key={v.hanzi}
                    className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-hanzi text-2xl font-black text-[var(--primary)]">
                          {v.hanzi}
                        </span>
                        <span className="text-xs font-bold text-[var(--text-muted)]">[{v.pinyin}]</span>
                      </div>
                      <div className="text-sm font-bold">{v.meaning}</div>
                      {v.radical_breakdown && (
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          🧩 Chiết tự: {v.radical_breakdown}
                        </div>
                      )}
                      {v.example_cn && (
                        <div className="text-[11px] mt-1 opacity-85">
                          VD: <strong>{v.example_cn}</strong> — {v.example_vn}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => speakChinese(v.hanzi)}
                      className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer shrink-0"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
