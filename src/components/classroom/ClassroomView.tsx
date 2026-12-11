import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, FileDown, Gamepad2, Save, Sparkles, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { speakTarget } from '../../utils/speech';
import { playSfx } from '../../utils/sfx';
import { exportLessonToPDF } from '../../utils/pdfExporter';
import { HanziWriterBox } from './HanziWriterBox';
import { DeepLessonFlow } from './DeepLessonFlow';

type ClassSubTab = 'theory' | 'reader' | 'vocab' | 'drills' | 'quiz';

export const ClassroomView: React.FC = () => {
  const {
    state,
    activeDayItem,
    activeLesson,
    markDayStatus,
    openPromptForDay,
    launchGame,
    saveLessonNote,
    awardXP,
    awardGardenResources,
    recordQuizWrong,
    fireConfetti,
    inspectHanziInAgent,
  } = useLMS();

  const [subTab, setSubTab] = useState<ClassSubTab>('theory');
  const [traceChar, setTraceChar] = useState(activeLesson.vocabulary?.[0]?.hanzi || '人');
  const [notes, setNotes] = useState(
    activeLesson._userNotes || localStorage.getItem('note_' + activeDayItem.dayKey) || ''
  );
  const [showReaderTrans, setShowReaderTrans] = useState(false);
  const [sideSearch, setSideSearch] = useState('');
  const [dictAnswers, setDictAnswers] = useState<Record<number, string>>({});
  const [dictFeedback, setDictFeedback] = useState<Record<number, string>>({});
  const [drillAnswers, setDrillAnswers] = useState<Record<number, string>>({});
  const [drillFeedback, setDrillFeedback] = useState<Record<number, string>>({});
  const [quizChoice, setQuizChoice] = useState<Record<number, string>>({});
  const [quizGraded, setQuizGraded] = useState(false);
  const [loopA, setLoopA] = useState('');
  const [loopB, setLoopB] = useState('');
  const [loopActive, setLoopActive] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');

  // Sync per-day state cleanly whenever the learner switches days
  useEffect(() => {
    setNotes(activeLesson._userNotes || localStorage.getItem('note_' + activeDayItem.dayKey) || '');
    setTraceChar(activeLesson.vocabulary?.[0]?.hanzi || '人');
    setShowReaderTrans(false);
    setDictAnswers({});
    setDictFeedback({});
    setDrillAnswers({});
    setDrillFeedback({});
    setQuizChoice({});
    setQuizGraded(false);
    setLoopA('');
    setLoopB('');
    setLoopActive(false);
  }, [activeDayItem.dayKey, activeLesson._userNotes, activeLesson.vocabulary]);

  const ytUrl = activeLesson.youtube_url || activeDayItem.youtubeUrl || '';
  const vidMatch = ytUrl.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  const vidId = vidMatch ? vidMatch[1] : '';
  const embedSrc = vidId
    ? `https://www.youtube.com/embed/${vidId}${
        loopActive && loopA
          ? `?start=${Number(loopA) || 0}${loopB ? `&end=${Number(loopB)}` : ''}&loop=1&playlist=${vidId}&autoplay=1`
          : ''
      }`
    : '';

  const sideVocab = useMemo(() => {
    const q = sideSearch.trim().toLowerCase();
    return state.vocabBank
      .filter(
        (v) =>
          !q ||
          v.hanzi.includes(q) ||
          v.pinyin.toLowerCase().includes(q) ||
          v.meaning.toLowerCase().includes(q)
      )
      .slice(0, 15);
  }, [sideSearch, state.vocabBank]);

  const dictLines = (activeLesson.dialogues || []).flatMap((d) => d.lines || []).slice(0, 4);

  const checkDictation = (idx: number, hanzi: string, pinyin: string) => {
    const cleanTarget = hanzi.replace(/[！!？?。，,\s]/g, '');
    const cleanPinyin = pinyin
      .toLowerCase()
      .replace(/[āáǎà]/g, 'a')
      .replace(/[ēéěè]/g, 'e')
      .replace(/[īíǐì]/g, 'i')
      .replace(/[ōóǒò]/g, 'o')
      .replace(/[ūúǔù]/g, 'u')
      .replace(/[ǖǘǚǜü]/g, 'v')
      .replace(/[！!？?。，,\s]/g, '');
    const val = (dictAnswers[idx] || '').trim().toLowerCase().replace(/[！!？?。，,\s]/g, '');
    if (val && (val.includes(cleanTarget) || val.includes(cleanPinyin))) {
      playSfx('correct');
      awardXP(15, 'Nghe chép');
      setDictFeedback((p) => ({ ...p, [idx]: '✅ Chuẩn xác!' }));
    } else {
      playSfx('wrong');
      setDictFeedback((p) => ({ ...p, [idx]: `❌ Đáp án: ${cleanTarget} (${pinyin})` }));
    }
  };

  const checkDrill = (idx: number) => {
    const d = (activeLesson.practice_drills || [])[idx];
    if (!d) return;
    const ans = (drillAnswers[idx] || '').trim().toLowerCase().replace(/[!?.。！？]/g, '');
    const targets = [d.expected_hanzi, d.expected_pinyin, d.expected_vn]
      .filter(Boolean)
      .map((s) => s!.toLowerCase().replace(/[!?.。！？]/g, ''));
    if (ans && targets.some((t) => ans.includes(t) || t === ans)) {
      playSfx('correct');
      awardXP(12, 'Luyện dịch');
      setDrillFeedback((p) => ({ ...p, [idx]: '✅ Chính xác!' }));
    } else {
      playSfx('wrong');
      setDrillFeedback((p) => ({ ...p, [idx]: `❌ Gợi ý: ${d.expected_hanzi || d.expected_vn}` }));
    }
  };

  const gradeQuiz = () => {
    const qs = activeLesson.quiz_bank || [];
    let correct = 0;
    qs.forEach((q, idx) => {
      if (quizChoice[idx] === q.answer) {
        correct++;
      } else {
        recordQuizWrong(activeDayItem.dayKey, q.question, `${activeDayItem.dayKey}-Q${idx + 1}`, {
          question: q.question,
          options: q.options,
          answer: q.answer,
          explanation: q.explanation,
          audioText: q.audioText,
        });
      }
    });
    setQuizGraded(true);
    const pct = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    if (pct >= 80) {
      playSfx('victory');
      fireConfetti();
      awardGardenResources({ water: 2, sun: 1 });
    } else {
      playSfx('correct');
    }
    awardXP(correct * 15, 'Kiểm tra bài');
  };

  const readerText =
    activeLesson.reading_passage?.chinese_text ||
    dictLines.map((l) => l.hanzi).join(' ');

  return (
    <div className="space-y-4">
      {/* Top Lesson Banner */}
      <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-4 sm:p-5 shadow-[var(--shadow)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] text-[var(--primary)] text-xs font-extrabold">
            {activeDayItem.dayKey} • {activeDayItem.lessonCode}
          </span>
          <h2 className="text-lg sm:text-xl font-black mt-1.5">{activeLesson.title}</h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">{activeLesson.overview}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setZenMode((z) => !z)}
            className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
              zenMode
                ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                : 'bg-[var(--surface-2)] border-[var(--border)] hover:border-[var(--primary)]'
            }`}
            title="Chế độ đọc tập trung không xao nhãng"
          >
            {zenMode ? '◫ Hiện 2 Cột' : '🧘 Zen Mode'}
          </button>
          <button
            onClick={() => setFontScale((s) => (s === 'normal' ? 'large' : 'normal'))}
            className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-extrabold hover:border-[var(--primary)] cursor-pointer"
            title="Đổi cỡ chữ đọc bài"
          >
            {fontScale === 'normal' ? 'A+ Chữ lớn' : 'A- Chữ chuẩn'}
          </button>
          <button
            onClick={() => exportLessonToPDF(activeLesson)}
            className="px-3.5 py-2 rounded-xl bg-amber-500 text-black text-xs font-extrabold hover:bg-amber-400 cursor-pointer flex items-center gap-1.5"
          >
            <FileDown className="w-4 h-4" /> Xuất PDF Bài Học
          </button>
          <button
            onClick={() => launchGame('wayground')}
            className="px-3.5 py-2 rounded-xl bg-violet-600 text-white text-xs font-extrabold hover:bg-violet-700 cursor-pointer flex items-center gap-1.5"
          >
            <Gamepad2 className="w-4 h-4" /> Luyện Game Bài Này
          </button>
          <button
            onClick={() => openPromptForDay(activeDayItem.dayKey)}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-extrabold hover:border-[var(--primary)] cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" /> Nạp JSON
          </button>
          <button
            onClick={() => markDayStatus(activeDayItem.dayKey, 'Hoàn thành')}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" /> Xong Ngày Này
          </button>
        </div>
      </div>

      {/* 2-Column Independent Scroll Split (or Zen Full-Width Mode) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Lesson Content (Independent Scroll) */}
        <div
          className={`${
            zenMode ? 'lg:col-span-12 max-w-4xl mx-auto w-full' : 'lg:col-span-7 lg:h-[calc(100vh-215px)] lg:min-h-[520px] lg:overflow-y-auto lg:pr-2'
          } space-y-4 ${fontScale === 'large' ? 'text-[16px]' : ''}`}
        >
          <div className="sticky top-0 z-10 flex flex-wrap gap-1.5 bg-[var(--surface)]/95 backdrop-blur-md p-1.5 rounded-2xl border border-[var(--border)] shadow-sm">
            {[
              { id: 'theory', label: '📚 Bài giảng' },
              { id: 'reader', label: '📖 Truyện chêm' },
              { id: 'vocab', label: '🀄 Từ vựng & Viết' },
              { id: 'drills', label: '🎧 Nghe & Dịch' },
              { id: 'quiz', label: '🎯 Kiểm tra' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as ClassSubTab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  subTab === t.id
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-2)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <motion.div
            key={subTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] space-y-5"
          >
            {subTab === 'theory' && (
              <>
                <DeepLessonFlow lesson={activeLesson} />

                <hr className="border-[var(--border)]" />

                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black text-base">🎙️ Hội thoại mẫu</h3>
                  <button
                    onClick={() => launchGame('aivoice')}
                    className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700 cursor-pointer"
                  >
                    🍵 Vào Trà Quán Luyện Nói AI
                  </button>
                </div>

                {(activeLesson.dialogues || []).map((dlg, idx) => (
                  <div key={idx} className="rounded-2xl bg-[var(--surface-2)] p-4 space-y-2.5">
                    <div className="text-xs font-extrabold uppercase text-[var(--text-muted)]">
                      {dlg.title}
                    </div>
                    {dlg.lines.map((line, lIdx) => (
                      <div
                        key={lIdx}
                        className="flex items-center justify-between gap-3 py-2 border-b border-dashed border-[var(--border)] last:border-0"
                      >
                        <div>
                          <span className="font-black text-[var(--primary)] mr-1.5">{line.speaker}:</span>
                          <span className="font-hanzi text-lg font-bold">{line.hanzi}</span>
                          <span className="text-xs text-[var(--text-muted)] ml-2">({line.pinyin})</span>
                          <div className="text-xs text-[var(--text-muted)]">{line.meaning}</div>
                        </div>
                        <button
                          onClick={() => speakTarget(line.hanzi, state.langMode)}
                          className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer shrink-0"
                        >
                          <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </>
            )}

            {subTab === 'reader' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black text-base">
                    📖 {activeLesson.reading_passage?.title || 'Đoạn đọc hiểu ngắn'}
                  </h3>
                  <button
                    onClick={() => speakTarget(readerText, state.langMode, 0.85)}
                    className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                  >
                    🔊 Nghe toàn bài
                  </button>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Bấm vào bất kỳ chữ Hán nào bên dưới để nghe phát âm và mở Trợ Lý Chiết Tự.
                </p>
                <div className="p-5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] font-hanzi text-2xl leading-[2.2] tracking-wide">
                  {Array.from(readerText).map((ch, idx) =>
                    /[\u4e00-\u9fa5]/.test(ch) ? (
                      <button
                        key={idx}
                        onClick={() => {
                          speakTarget(ch, state.langMode);
                          inspectHanziInAgent(ch);
                        }}
                        className="px-0.5 rounded hover:bg-amber-300/40 hover:text-[var(--primary)] transition cursor-pointer"
                      >
                        {ch}
                      </button>
                    ) : (
                      <span key={idx}>{ch}</span>
                    )
                  )}
                </div>
                <button
                  onClick={() => setShowReaderTrans((v) => !v)}
                  className="px-3.5 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
                >
                  {showReaderTrans ? '🙈 Ẩn Pinyin & Dịch' : '👁️ Hiện Pinyin & Bản dịch'}
                </button>
                {showReaderTrans && activeLesson.reading_passage && (
                  <div className="p-4 rounded-2xl bg-[var(--surface-2)] text-sm space-y-1">
                    <div>
                      <strong>Pinyin:</strong> {activeLesson.reading_passage.pinyin_text}
                    </div>
                    <div>
                      <strong>Dịch:</strong> {activeLesson.reading_passage.vietnamese_translation}
                    </div>
                  </div>
                )}
              </div>
            )}

            {subTab === 'vocab' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-black text-base mb-3">✍️ Luyện Viết Chữ Hán (Chấm Nét Chuẩn & Ô Mễ)</h3>
                  <HanziWriterBox char={traceChar} onCharChange={setTraceChar} />
                </div>
                <div>
                  <h3 className="font-black text-base mb-3">🗂️ Từ vựng ngày hôm nay</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(activeLesson.vocabulary || []).map((v, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-hanzi text-3xl font-black text-[var(--primary)]">
                            {v.hanzi}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => speakTarget(v.hanzi, state.langMode)}
                              className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] cursor-pointer"
                            >
                              🔊
                            </button>
                            <button
                              onClick={() => setTraceChar(v.hanzi)}
                              className="p-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-bold cursor-pointer"
                            >
                              ✍️
                            </button>
                          </div>
                        </div>
                        <div className="text-xs font-bold">
                          {v.pinyin} • <span className="text-[var(--text-muted)]">{v.type || 'Từ vựng'}</span>
                        </div>
                        <div className="text-sm font-extrabold">{v.meaning}</div>
                        {v.radical_breakdown && (
                          <div className="text-[11px] text-[var(--text-muted)]">🧩 {v.radical_breakdown}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {subTab === 'drills' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <h3 className="font-black text-base">🎧 Nghe Chép Chính Tả Mù</h3>
                  {dictLines.map((line, i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-[var(--surface-2)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold">Câu nghe #{i + 1}</span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => speakTarget(line.hanzi, state.langMode, 0.9)}
                            className="px-2.5 py-1 rounded-lg bg-[var(--primary)] text-white text-xs font-bold cursor-pointer"
                          >
                            🔊 Chuẩn
                          </button>
                          <button
                            onClick={() => speakTarget(line.hanzi, state.langMode, 0.65)}
                            className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                          >
                            🐢 Chậm
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={dictAnswers[i] || ''}
                          onChange={(e) => setDictAnswers((p) => ({ ...p, [i]: e.target.value }))}
                          placeholder="Gõ chữ Hán hoặc Pinyin..."
                          className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm"
                        />
                        <button
                          onClick={() => checkDictation(i, line.hanzi, line.pinyin)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Chấm
                        </button>
                      </div>
                      {dictFeedback[i] && <div className="text-xs font-bold">{dictFeedback[i]}</div>}
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h3 className="font-black text-base">⌨️ Luyện Dịch Song Ngữ</h3>
                  {(activeLesson.practice_drills || []).map((d, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-[var(--surface-2)] space-y-2">
                      <div className="text-sm font-bold">{d.prompt}</div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={drillAnswers[idx] || ''}
                          onChange={(e) => setDrillAnswers((p) => ({ ...p, [idx]: e.target.value }))}
                          placeholder="Nhập câu trả lời..."
                          className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm"
                        />
                        <button
                          onClick={() => checkDrill(idx)}
                          className="px-3.5 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold cursor-pointer"
                        >
                          Kiểm tra
                        </button>
                      </div>
                      {drillFeedback[idx] && <div className="text-xs font-bold">{drillFeedback[idx]}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {subTab === 'quiz' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base">🎯 Kiểm tra chốt kiến thức ngày</h3>
                  <button
                    onClick={gradeQuiz}
                    className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-extrabold cursor-pointer"
                  >
                    📊 Chấm điểm
                  </button>
                </div>
                {(activeLesson.quiz_bank || []).map((q, qIdx) => (
                  <div key={qIdx} className="p-4 rounded-2xl bg-[var(--surface-2)] space-y-2">
                    <div className="font-bold text-sm">
                      Câu {qIdx + 1}: {q.question}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const chosen = quizChoice[qIdx] === opt;
                        const isRight = quizGraded && opt === q.answer;
                        const isWrong = quizGraded && chosen && opt !== q.answer;
                        return (
                          <button
                            key={opt}
                            onClick={() => setQuizChoice((p) => ({ ...p, [qIdx]: opt }))}
                            className={`w-full text-left px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                              isRight
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                                : isWrong
                                ? 'bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-200'
                                : chosen
                                ? 'bg-[var(--primary)]/10 border-[var(--primary)]'
                                : 'bg-[var(--surface)] border-[var(--border)]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizGraded && (
                      <div className="text-xs p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                        <strong>Đáp án:</strong> {q.answer} {q.explanation ? `— ${q.explanation}` : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right: Video, Notes & Quick Dict (Independent Scroll, hidden in Zen Mode) */}
        {!zenMode && (
        <div className="lg:col-span-5 lg:h-[calc(100vh-215px)] lg:min-h-[520px] lg:overflow-y-auto lg:pr-2 space-y-4">
          <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-[var(--shadow)] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm">🎬 Video Bài Giảng</h3>
              {ytUrl && (
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[var(--primary)] flex items-center gap-1"
                >
                  Mở YouTube <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <div className="relative pb-[56.25%] rounded-2xl overflow-hidden bg-black">
              {embedSrc ? (
                <iframe
                  key={embedSrc}
                  src={embedSrc}
                  title="Video bài giảng"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-white/60 text-xs">
                  Chưa có link YouTube cho ngày này
                </div>
              )}
            </div>
            {vidId && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="font-bold text-[var(--text-muted)]">🔁 Lặp A-B (giây):</span>
                <input
                  type="number"
                  min={0}
                  value={loopA}
                  onChange={(e) => setLoopA(e.target.value)}
                  placeholder="Từ (s)"
                  className="w-16 px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"
                />
                <input
                  type="number"
                  min={0}
                  value={loopB}
                  onChange={(e) => setLoopB(e.target.value)}
                  placeholder="Đến (s)"
                  className="w-16 px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"
                />
                <button
                  onClick={() => setLoopActive((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg font-extrabold cursor-pointer ${
                    loopActive ? 'bg-emerald-600 text-white' : 'bg-[var(--surface-2)] border border-[var(--border)]'
                  }`}
                >
                  {loopActive ? '⏹️ Tắt lặp' : '🔁 Bật lặp A↔B'}
                </button>
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-[var(--shadow)] space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm">📓 Ghi Chú Nhanh</h3>
              <button
                onClick={() => saveLessonNote(activeDayItem.dayKey, notes)}
                className="px-3 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] cursor-pointer flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" /> Lưu
              </button>
            </div>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ghi chú điểm ngữ pháp hoặc mẹo nhớ riêng..."
              className="w-full p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-[var(--shadow)] space-y-2.5">
            <h3 className="font-extrabold text-sm">🔍 Tra Từ Song Song</h3>
            <input
              type="text"
              value={sideSearch}
              onChange={(e) => setSideSearch(e.target.value)}
              placeholder="Gõ chữ Hán, Pinyin hoặc nghĩa..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs outline-none focus:border-[var(--primary)]"
            />
            <div className="max-h-48 overflow-y-auto divide-y divide-[var(--border)]">
              {sideVocab.map((v, i) => (
                <div key={i} className="py-2 flex items-center justify-between text-xs">
                  <div>
                    <strong className="font-hanzi text-base text-[var(--primary)] mr-1">{v.hanzi}</strong>
                    <span className="text-[var(--text-muted)]">[{v.pinyin}]</span> — {v.meaning}
                  </div>
                  <button
                    onClick={() => speakTarget(v.hanzi, state.langMode)}
                    className="p-1 rounded-lg hover:bg-[var(--surface-2)] cursor-pointer"
                  >
                    🔊
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
