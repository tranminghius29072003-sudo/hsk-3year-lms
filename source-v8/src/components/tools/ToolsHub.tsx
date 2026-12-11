import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, ExternalLink, Headphones, Play, Rocket, Sparkles, Square, Upload } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { buildSingleDayPrompt } from '../../utils/promptBuilder';
import { SAMPLE_DAY1_JSON } from '../../data/sampleDay1';
import { SAMPLE_EN_DAY1_JSON } from '../../data/sampleEnglishDay1';
import { CHINA_EARTH_SPOTS } from '../../data/chinaEarthSpots';
import { speakChinese, speakVietnamese, stopSpeaking } from '../../utils/speech';
import { postToGoogleSheet } from '../../utils/storage';
import { playSfx } from '../../utils/sfx';
import { exportVocabBookToPDF } from '../../utils/pdfExporter';
import { FreeListeningHub } from './FreeListeningHub';

type ToolSubTab = 'ingest' | 'listening' | 'dict' | 'exam' | 'workspace' | 'earth';

export const ToolsHub: React.FC = () => {
  const {
    state,
    dailySchedule,
    promptTargetDayKey,
    ingestJSON,
    setActiveTab,
    addVocabItem,
    rateSRS,
    awardXP,
    fireConfetti,
    notify,
    exportFullBackup,
    importFullBackup,
    deleteSelectedDays,
    resetAllToDay0,
  } = useLMS();

  const [selectedToDelete, setSelectedToDelete] = useState<string[]>([]);
  const deletableDays = useMemo(() => {
    const keys = new Set<string>([
      ...Object.keys(state.lessonsDB),
      ...Object.keys(state.completedDayKeys),
    ]);
    return Array.from(keys).sort();
  }, [state.lessonsDB, state.completedDayKeys]);

  const [subTab, setSubTab] = useState<ToolSubTab>('ingest');
  const targetDay = useMemo(
    () => dailySchedule.find((d) => d.dayKey === promptTargetDayKey) || dailySchedule[0],
    [dailySchedule, promptTargetDayKey]
  );

  const [promptText, setPromptText] = useState(() => buildSingleDayPrompt(targetDay, '', state.langMode));
  const [jsonInput, setJsonInput] = useState('');
  const [dictQuery, setDictQuery] = useState('');
  const [podcastRunning, setPodcastRunning] = useState(false);
  const [podcastStatus, setPodcastStatus] = useState('Phát tự động toàn bộ từ vựng đã học kèm nghĩa tiếng Việt.');
  const podcastStopRef = useRef(false);

  // SRS state
  const [srsIdx, setSrsIdx] = useState(0);
  const [srsOpen, setSrsOpen] = useState(false);
  const srsCard = state.vocabBank[srsIdx % Math.max(1, state.vocabBank.length)];

  // Boss Exam state
  const [examStarted, setExamStarted] = useState(false);
  const [examAnswers, setExamAnswers] = useState<Record<number, string>>({});
  const [examResult, setExamResult] = useState<string | null>(null);
  const examQuestions = useMemo(
    () => [...state.quizBank].sort((a, b) => (b.wrongCount || 0) - (a.wrongCount || 0)).slice(0, 12),
    [state.quizBank]
  );

  useEffect(() => {
    setPromptText(buildSingleDayPrompt(targetDay, '', state.langMode));
  }, [targetDay, state.langMode]);

  useEffect(() => {
    return () => {
      podcastStopRef.current = true;
      stopSpeaking();
    };
  }, []);

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(promptText).catch(() => {});
    playSfx('click');
    notify('✅ Đã copy Prompt NotebookLM v7!', 'success');
  };

  const handleAdaptivePrompt = () => {
    const weak = state.weakLog.slice(-6).join('; ') || 'Củng cố phát âm và trật tự từ';
    setPromptText(buildSingleDayPrompt(targetDay, `Tập trung chữa các lỗi sai sau: ${weak}`, state.langMode));
    notify('🧠 Đã chèn lỗi sai gần nhất vào Prompt vá lỗ hổng!', 'info');
  };

  const handleIngest = async () => {
    const res = await ingestJSON(jsonInput);
    if (res.ok) {
      setJsonInput('');
      setActiveTab('classroom');
    }
  };

  const startPodcast = () => {
    if (!state.vocabBank.length || podcastRunning) return;
    podcastStopRef.current = false;
    setPodcastRunning(true);
    let idx = 0;
    const playNext = () => {
      if (podcastStopRef.current) return;
      const v = state.vocabBank[idx % state.vocabBank.length];
      setPodcastStatus(`🎧 (${(idx % state.vocabBank.length) + 1}/${state.vocabBank.length}): ${v.hanzi} [${v.pinyin}] — ${v.meaning}`);
      speakChinese(`${v.hanzi}。${v.example_cn || ''}`, 0.85, () => {
        if (podcastStopRef.current) return;
        speakVietnamese(v.meaning, () => {
          idx++;
          setTimeout(playNext, 650);
        });
      });
    };
    playNext();
  };

  const stopPodcast = () => {
    podcastStopRef.current = true;
    setPodcastRunning(false);
    stopSpeaking();
  };

  const filteredVocab = useMemo(() => {
    const q = dictQuery.trim().toLowerCase();
    return state.vocabBank.filter(
      (v) =>
        !q ||
        v.hanzi.includes(q) ||
        v.pinyin.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q)
    );
  }, [dictQuery, state.vocabBank]);

  const gradeExam = () => {
    let ok = 0;
    examQuestions.forEach((q, idx) => {
      if (examAnswers[idx] === q.answer) ok++;
    });
    const pct = examQuestions.length ? Math.round((ok / examQuestions.length) * 100) : 0;
    setExamResult(`🏆 Kết quả Boss Exam: ${ok}/${examQuestions.length} (${pct}%)`);
    if (pct >= 75) {
      playSfx('victory');
      fireConfetti();
    }
    awardXP(ok * 15, 'Boss Exam');
  };

  const handleWorkspaceAction = async (
    action: 'syncCalendar' | 'exportDocReport' | 'sendMorningNow' | 'sendReport' | 'setupEverythingAuto' | 'installTriggers',
    extra: Record<string, unknown> = {}
  ) => {
    const res = await postToGoogleSheet(state.gasUrl, { action, ...extra });
    if (res && res.status === 'success') {
      notify(String(res.message || '✅ Thực hiện thành công trên Google Workspace / Zalo!'), 'success');
    } else {
      notify('⚠️ Chưa kết nối Apps Script URL — bấm Cài đặt trên thanh điều hướng để dán URL nhé.', 'info');
    }
  };

  const handleBackupUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') importFullBackup(reader.result);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 bg-[var(--surface)] p-1.5 rounded-2xl border border-[var(--border)]">
        {[
          { id: 'ingest', label: '🤖 Nạp JSON NotebookLM' },
          { id: 'listening', label: '🎧 Luyện Nghe & Giọng Free' },
          { id: 'dict', label: '📖 Từ Điển & Podcast' },
          { id: 'exam', label: '🏆 SRS & Boss Exam' },
          { id: 'workspace', label: '🏫 Workspace & Backup' },
          { id: 'earth', label: '🌍 Du Lịch Trung Hoa 3D' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as ToolSubTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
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
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        {subTab === 'ingest' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-base">
                    1. Prompt cho <code className="text-[var(--primary)]">{targetDay?.dayKey}</code>
                  </h3>
                  <div className={`text-[11px] font-bold ${promptText.length <= 1850 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {promptText.length} / 1.900 ký tự {promptText.length <= 1850 ? '✅ Gửi mượt NotebookLM' : '⚠️ Hơi dài'}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleAdaptivePrompt}
                    className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
                  >
                    🧠 Vá lỗi sai
                  </button>
                  <button
                    onClick={handleCopyPrompt}
                    className="px-3.5 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Prompt
                  </button>
                </div>
              </div>
              <textarea
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                rows={13}
                className="w-full p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] font-mono text-xs leading-relaxed outline-none"
              />
            </div>

            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] flex flex-col justify-between gap-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-black text-base">2. Dán JSON NotebookLM trả về</h3>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setJsonInput(JSON.stringify(SAMPLE_DAY1_JSON, null, 2))}
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Mẫu Trung
                    </button>
                    <button
                      onClick={() => setJsonInput(JSON.stringify(SAMPLE_EN_DAY1_JSON, null, 2))}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-600/15 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      🇬🇧 Mẫu Anh
                    </button>
                  </div>
                </div>
                <textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  rows={11}
                  placeholder='Dán nguyên phản hồi từ NotebookLM (kể cả có ```json ... ```) vào đây — hệ thống tự động lọc JSON và sinh bài giảng + 5 thế giới game 2D/3D!'
                  className="w-full p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] font-mono text-xs outline-none focus:border-[var(--primary)]"
                />
              </div>
              <button
                onClick={handleIngest}
                className="btn-3d w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Rocket className="w-4 h-4" /> Dựng Bài Giảng & 5 Thế Giới Game Ngay
              </button>
            </div>
          </div>
        )}

        {subTab === 'listening' && <FreeListeningHub />}

        {subTab === 'dict' && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-base flex items-center gap-2">
                  <Headphones className="w-5 h-5 text-[var(--primary)]" /> Audio Podcast Tắm Ngôn Ngữ
                </h3>
                <p className="text-xs font-semibold text-[var(--primary)] mt-1">{podcastStatus}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={startPodcast}
                  className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> {podcastRunning ? 'Đang phát' : 'Phát Podcast'}
                </button>
                <button
                  onClick={stopPodcast}
                  className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" /> Dừng
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black text-base">📖 Sổ Từ Vựng Cá Nhân ({state.vocabBank.length} từ)</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => exportVocabBookToPDF(state.vocabBank)}
                    className="px-3 py-2 rounded-xl bg-amber-500 text-black text-xs font-extrabold cursor-pointer hover:bg-amber-400"
                  >
                    📄 Xuất PDF Sổ Từ
                  </button>
                  <input
                    type="text"
                    value={dictQuery}
                    onChange={(e) => setDictQuery(e.target.value)}
                    placeholder="🔍 Tìm chữ Hán, Pinyin, nghĩa..."
                    className="px-3.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs w-56 outline-none"
                  />
                </div>
              </div>
              <div className="overflow-x-auto max-h-96 rounded-2xl border border-[var(--border)]">
                <table className="w-full text-sm">
                  <thead className="bg-[var(--surface-2)] text-left text-xs uppercase text-[var(--text-muted)]">
                    <tr>
                      <th className="py-2.5 px-4">Chữ Hán</th>
                      <th className="py-2.5 px-4">Pinyin</th>
                      <th className="py-2.5 px-4">Nghĩa</th>
                      <th className="py-2.5 px-4">Ngày</th>
                      <th className="py-2.5 px-4 text-right">Nghe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVocab.map((v, i) => (
                      <tr key={i} className="border-t border-[var(--border)]">
                        <td className="py-2.5 px-4 font-hanzi text-xl font-black text-[var(--primary)]">
                          {v.hanzi}
                        </td>
                        <td className="py-2.5 px-4 font-semibold">{v.pinyin}</td>
                        <td className="py-2.5 px-4">{v.meaning}</td>
                        <td className="py-2.5 px-4 text-xs text-[var(--text-muted)]">{v.dayKey || '—'}</td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            onClick={() => speakChinese(v.hanzi)}
                            className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] text-xs cursor-pointer"
                          >
                            🔊
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {subTab === 'exam' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-[var(--shadow)] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-base">🧠 Ôn Thẻ Ngắt Quãng (SRS)</h3>
                <button
                  onClick={() => {
                    setSrsOpen(false);
                    setSrsIdx((i) => i + 1);
                  }}
                  className="px-3 py-1 rounded-xl bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
                >
                  Thẻ tiếp ➔
                </button>
              </div>
              {srsCard && (
                <div className="p-6 rounded-2xl bg-[var(--surface-2)] text-center space-y-3">
                  <div className="font-hanzi text-6xl font-black text-[var(--primary)]">{srsCard.hanzi}</div>
                  {srsOpen && (
                    <div className="space-y-1">
                      <div className="text-lg font-extrabold">{srsCard.pinyin}</div>
                      <div className="text-base font-bold">{srsCard.meaning}</div>
                      {srsCard.example_cn && (
                        <div className="text-xs text-[var(--text-muted)]">
                          {srsCard.example_cn} ({srsCard.example_vn})
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <button
                      onClick={() => {
                        setSrsOpen(true);
                        speakChinese(srsCard.hanzi);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                    >
                      👁️ Hiện đáp án
                    </button>
                    {[
                      { box: 1, label: 'Quên', cls: 'bg-rose-600' },
                      { box: 2, label: 'Tạm nhớ', cls: 'bg-amber-600' },
                      { box: 4, label: 'Thuộc (+1💧)', cls: 'bg-emerald-600' },
                    ].map((b) => (
                      <button
                        key={b.box}
                        onClick={() => {
                          rateSRS(srsCard.id || srsCard.hanzi, b.box);
                          setSrsOpen(false);
                          setSrsIdx((i) => i + 1);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold cursor-pointer ${b.cls}`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-[var(--shadow)] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-base">🔥 Boss Exam Tổng Hợp</h3>
                <button
                  onClick={() => {
                    setExamStarted(true);
                    setExamAnswers({});
                    setExamResult(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-extrabold cursor-pointer"
                >
                  ⚔️ Bắt đầu thi
                </button>
              </div>
              {examStarted && (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {examQuestions.map((q, i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-[var(--surface-2)] space-y-1.5">
                      <div className="text-xs font-extrabold">
                        Câu {i + 1}: {q.question}
                      </div>
                      {q.options.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setExamAnswers((p) => ({ ...p, [i]: opt }))}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            examAnswers[i] === opt
                              ? 'bg-[var(--primary)] text-white'
                              : 'bg-[var(--surface)] border border-[var(--border)]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ))}
                  <button
                    onClick={gradeExam}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
                  >
                    ✅ Nộp bài Boss Exam
                  </button>
                  {examResult && <div className="text-sm font-black text-emerald-600">{examResult}</div>}
                </div>
              )}
            </div>
          </div>
        )}

        {subTab === 'workspace' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-[var(--shadow)] space-y-3">
              <h3 className="font-black text-base">🏫 Google Workspace, Email & Zalo Study Bot</h3>
              <button
                onClick={() => handleWorkspaceAction('setupEverythingAuto')}
                className="btn-3d w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-left text-sm font-black cursor-pointer"
              >
                ⚡ BẬT AUTO 100% TỪ WEB (Khởi tạo DB + Cài 6 Trigger Zalo/Email + Auto Calendar)
              </button>
              <button
                onClick={() => handleWorkspaceAction('sendMorningNow')}
                className="w-full py-3 px-4 rounded-2xl bg-[var(--primary)] text-white text-left text-sm font-extrabold hover:opacity-90 cursor-pointer"
              >
                📨 Gửi Bài Học Hôm Nay + Xem Trước Ngày Mai (Zalo & Email)
              </button>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'daily', label: '📊 Báo Cáo Ngày' },
                  { id: 'weekly', label: '📅 Báo Cáo Tuần' },
                  { id: 'monthly', label: '🗓️ Báo Cáo Tháng' },
                  { id: 'yearly', label: '🏆 Báo Cáo Năm' },
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleWorkspaceAction('sendReport', { period: r.id })}
                    className="py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-extrabold hover:border-[var(--primary)] cursor-pointer"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => handleWorkspaceAction('syncCalendar')}
                className="w-full py-3 px-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] text-left text-sm font-bold hover:border-[var(--primary)] cursor-pointer"
              >
                📅 Đồng bộ 30 ngày tới vào Google Calendar
              </button>
              <button
                onClick={() => handleWorkspaceAction('exportDocReport')}
                className="w-full py-3 px-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] text-left text-sm font-bold hover:border-[var(--primary)] cursor-pointer"
              >
                📄 Xuất báo cáo tiến độ sang Google Docs
              </button>
              <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/25 text-xs space-y-1">
                <div className="font-extrabold text-sky-700 dark:text-sky-300">💬 Lệnh học qua Chat Box Zalo (khi không cầm máy tính):</div>
                <div><code>/hoc</code> (bài hôm nay + ngày mai) • <code>/tu</code> (5 từ vựng) • <code>/quiz</code> (hỏi đáp A/B/C/D) • <code>/ngaymai</code> • <code>/baocao</code> • <code>/xong</code></div>
              </div>
            </div>

            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-[var(--shadow)] space-y-4">
              <div className="space-y-2">
                <h3 className="font-black text-base">💾 Backup & Chuyển Máy (Vườn 3D + Toàn Bộ Bài Học)</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Xuất toàn bộ dữ liệu thành 1 file <code>.json</code> để đồng bộ giữa bản Google Drive và GitHub Pages bất kỳ lúc nào.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    onClick={exportFullBackup}
                    className="px-4 py-2.5 rounded-2xl bg-[var(--primary)] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Tải Backup (.json)
                  </button>
                  <label className="px-4 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" /> Khôi phục Backup
                    <input type="file" accept=".json" onChange={handleBackupUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <hr className="border-[var(--border)]" />

              {/* Selective Delete 1 or Multiple Days + Full Reset to Day 0 */}
              <div className="space-y-3">
                <h3 className="font-black text-base text-rose-600 dark:text-rose-400">
                  🧹 Xóa 1 / Nhiều Bài & Reset Toàn Bộ Về Day 0 (Đồng bộ Google Sheet)
                </h3>

                <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Chọn 1 hoặc nhiều bài muốn xóa dữ liệu:</span>
                    <button
                      onClick={() =>
                        setSelectedToDelete(
                          selectedToDelete.length === deletableDays.length ? [] : deletableDays
                        )
                      }
                      className="text-[var(--primary)] cursor-pointer"
                    >
                      {selectedToDelete.length === deletableDays.length ? 'Bỏ chọn hết' : 'Chọn tất cả'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                    {deletableDays.map((dk) => {
                      const picked = selectedToDelete.includes(dk);
                      return (
                        <button
                          key={dk}
                          onClick={() =>
                            setSelectedToDelete((prev) =>
                              prev.includes(dk) ? prev.filter((x) => x !== dk) : [...prev, dk]
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition ${
                            picked
                              ? 'bg-rose-600 text-white border-rose-500'
                              : 'bg-[var(--surface)] border-[var(--border)]'
                          }`}
                        >
                          {picked ? '✓ ' : ''}
                          {dk}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    disabled={selectedToDelete.length === 0}
                    onClick={async () => {
                      if (
                        !window.confirm(
                          `Xác nhận xóa dữ liệu ${selectedToDelete.length} bài (${selectedToDelete.join(', ')}) trên cả Web và Google Sheet?`
                        )
                      )
                        return;
                      await deleteSelectedDays(selectedToDelete);
                      setSelectedToDelete([]);
                    }}
                    className="w-full py-2 rounded-xl bg-rose-600 disabled:opacity-40 text-white text-xs font-extrabold cursor-pointer"
                  >
                    🗑️ Xóa {selectedToDelete.length} bài đã chọn (Web + Sheet)
                  </button>
                </div>

                <button
                  onClick={async () => {
                    if (
                      !window.confirm(
                        '⚠️ CẢNH BÁO: Thao tác này sẽ Reset TOÀN BỘ bài học, từ vựng, XP, Vườn 3D và xóa sạch dữ liệu trên Google Sheet về lại Day 0! Bạn chắc chắn muốn bắt đầu lại từ đầu?'
                      )
                    )
                      return;
                    await resetAllToDay0();
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-rose-600/15 hover:bg-rose-600 hover:text-white text-rose-700 dark:text-rose-300 border border-rose-500/40 text-xs font-black transition cursor-pointer"
                >
                  🔄 RESET TOÀN BỘ NỘI DUNG VỀ DAY 0 (Tự đồng bộ xóa trên Google Sheet)
                </button>
              </div>
            </div>
          </div>
        )}

        {subTab === 'earth' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CHINA_EARTH_SPOTS.map((sp, i) => (
              <div
                key={i}
                className={`rounded-3xl p-5 text-white bg-gradient-to-br ${sp.gradient} shadow-lg flex flex-col justify-between gap-4`}
              >
                <div>
                  <div className="text-xs font-bold opacity-80">📍 {sp.city}</div>
                  <div className="font-hanzi text-2xl font-black mt-1">
                    {sp.hanzi} <span className="text-xs font-sans opacity-80">({sp.pinyin})</span>
                  </div>
                  <div className="font-extrabold text-sm mt-0.5">{sp.name_vn}</div>
                  <p className="text-xs mt-2 opacity-90">
                    {sp.sentence_cn}
                    <br />
                    <span className="opacity-75">{sp.sentence_vn}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => speakChinese(`${sp.hanzi}。${sp.sentence_cn}`)}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                  >
                    🔊 Nghe
                  </button>
                  <button
                    onClick={() =>
                      addVocabItem({
                        id: `EARTH-${i}`,
                        hanzi: sp.hanzi,
                        pinyin: sp.pinyin,
                        meaning: sp.name_vn,
                        type: 'Địa danh',
                        example_cn: sp.sentence_cn,
                        example_vn: sp.sentence_vn,
                        dayKey: 'GOOGLE-EARTH',
                      })
                    }
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                  >
                    ➕ Lưu từ
                  </button>
                  <a
                    href={sp.earth_url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => awardXP(10, 'Google Earth 3D')}
                    className="ml-auto px-3 py-1.5 rounded-xl bg-amber-400 text-black text-xs font-black flex items-center gap-1"
                  >
                    🌍 3D <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
