import React, { useEffect, useState } from 'react';
import { CheckCircle2, Compass, Eye, HelpCircle, Lightbulb, Quote, Sparkles, Target, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { speakTarget } from '../../utils/speech';
import { playSfx } from '../../utils/sfx';
import type { LessonJSON } from '../../types/lms';

export const DeepLessonFlow: React.FC<{ lesson: LessonJSON }> = ({ lesson }) => {
  const { state, awardXP, awardGardenResources, openDayInClassroom, dailySchedule } = useLMS();

  const [openStoryGuides, setOpenStoryGuides] = useState<Record<number, boolean>>({});
  const [storyNotes, setStoryNotes] = useState<Record<number, string>>(() => {
    try { return JSON.parse(localStorage.getItem(`stories_${lesson.day_key}`) || '{}'); } catch { return {}; }
  });
  const [tierFilter, setTierFilter] = useState<'all' | 'easy' | 'thinking' | 'real_world'>('all');
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [exerciseInputs, setExerciseInputs] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem(`ex_inputs_${lesson.day_key}`) || '{}'); } catch { return {}; }
  });
  const [doneExercises, setDoneExercises] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem(`ex_done_${lesson.day_key}`) || '{}'); } catch { return {}; }
  });
  const [brainstormText, setBrainstormText] = useState(
    () => localStorage.getItem(`brainstorm_${lesson.day_key}`) || ''
  );

  useEffect(() => {
    try { setStoryNotes(JSON.parse(localStorage.getItem(`stories_${lesson.day_key}`) || '{}')); } catch { setStoryNotes({}); }
    try { setExerciseInputs(JSON.parse(localStorage.getItem(`ex_inputs_${lesson.day_key}`) || '{}')); } catch { setExerciseInputs({}); }
    try { setDoneExercises(JSON.parse(localStorage.getItem(`ex_done_${lesson.day_key}`) || '{}')); } catch { setDoneExercises({}); }
    setBrainstormText(localStorage.getItem(`brainstorm_${lesson.day_key}`) || '');
  }, [lesson.day_key]);

  const exercises = lesson.tiered_exercises || [];
  const filteredExercises = exercises.filter((ex) => tierFilter === 'all' || ex.tier === tierFilter);
  const doneExCount = exercises.filter((ex) => doneExercises[ex.id]).length;

  const currentIdx = dailySchedule.findIndex((d) => d.dayKey === lesson.day_key);
  const nextDay = currentIdx >= 0 ? dailySchedule[currentIdx + 1] : dailySchedule[1];

  const tierMeta = {
    easy: { label: '🟢 50% Dễ • Tổng hợp kiến thức', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' },
    thinking: { label: '🟡 30% Tư duy & Mở rộng', cls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30' },
    real_world: { label: '🔴 20% Tình huống thực tế', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' },
  };

  return (
    <div className="space-y-6">
      {/* 1. Day Focus Classification Badge */}
      {lesson.day_focus_type && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--primary)]/12 text-[var(--primary)] border border-[var(--primary)]/25 text-xs font-black">
          <Sparkles className="w-3.5 h-3.5" /> {lesson.day_focus_type}
        </div>
      )}

      {/* 2. Motivation Quote & Tip */}
      {lesson.motivation_quote && (
        <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-500/12 via-[var(--surface-2)] to-rose-500/10 border border-amber-500/25 space-y-2">
          <div className="flex items-start gap-2.5">
            <Quote className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm sm:text-base font-extrabold italic leading-relaxed">
                "{lesson.motivation_quote.quote}"
              </p>
              {lesson.motivation_quote.author && (
                <div className="text-xs font-bold text-[var(--text-muted)] mt-1">
                  — {lesson.motivation_quote.author}
                </div>
              )}
            </div>
          </div>
          {lesson.motivation_quote.tip && (
            <div className="text-xs bg-[var(--surface)]/80 p-3 rounded-2xl border border-[var(--border)]">
              💡 <strong>Lời khuyên hôm nay:</strong> {lesson.motivation_quote.tip}
            </div>
          )}
        </div>
      )}

      {/* 3 & 4. Objectives & Lesson Parts */}
      {(lesson.objectives?.length || lesson.lesson_parts?.length) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {lesson.objectives && lesson.objectives.length > 0 && (
            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-[var(--primary)] flex items-center gap-1.5">
                <Target className="w-4 h-4" /> Mục tiêu bài học
              </h4>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                {lesson.objectives.map((o, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-black">✓</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {lesson.lesson_parts && lesson.lesson_parts.length > 0 && (
            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-[var(--primary)] flex items-center gap-1.5">
                <Compass className="w-4 h-4" /> Cấu trúc các phần học
              </h4>
              <ol className="space-y-1.5 text-xs leading-relaxed">
                {lesson.lesson_parts.map((pt, i) => (
                  <li key={i} className="font-semibold">
                    {pt}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      {/* 5. 3-5 Story Scenarios / Jokes + Open Thinking Questions */}
      {lesson.story_scenarios && lesson.story_scenarios.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-black text-[var(--primary)]">
            😂 Phần 1: Câu Chuyện Tình Huống Dẫn Dắt & Tư Duy Mở ({lesson.story_scenarios.length} tình huống)
          </h3>
          {lesson.story_scenarios.map((sc, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2.5"
            >
              <div className="font-extrabold text-sm text-[var(--primary)]">{sc.title}</div>
              <p className="text-sm leading-relaxed">{sc.story}</p>
              <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2">
                <div className="text-xs font-extrabold flex items-start gap-1.5">
                  <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>Câu hỏi tư duy mở: {sc.thinking_question}</span>
                </div>
                <textarea
                  rows={2}
                  value={storyNotes[idx] || ''}
                  onChange={(e) => {
                    const next = { ...storyNotes, [idx]: e.target.value };
                    setStoryNotes(next);
                    localStorage.setItem(`stories_${lesson.day_key}`, JSON.stringify(next));
                  }}
                  placeholder="Viết suy nghĩ tự do của bạn (đáp án mở — tự động lưu)..."
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs outline-none"
                />
                <button
                  onClick={() => setOpenStoryGuides((p) => ({ ...p, [idx]: !p[idx] }))}
                  className="text-xs font-extrabold text-[var(--primary)] flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {openStoryGuides[idx] ? 'Ẩn gợi ý tư duy mở' : 'Xem gợi ý tư duy mở'}
                </button>
                {openStoryGuides[idx] && (
                  <div className="text-xs p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25">
                    {sc.open_answer_guide}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. Super Detailed Theory Sections */}
      <div className="space-y-4">
        <h3 className="text-base font-black text-[var(--primary)]">
          📘 Phần 2: Lý Thuyết Siêu Chi Tiết & Siêu Dễ Hiểu
        </h3>
        {(lesson.theory_sections || []).map((sec, i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--border)] space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm sm:text-base font-black text-[var(--primary)]">{sec.heading}</h4>
              {sec.focus_tag && (
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[10px] font-black">
                  {sec.focus_tag}
                </span>
              )}
            </div>
            <div
              className="text-sm leading-relaxed space-y-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1"
              dangerouslySetInnerHTML={{ __html: sec.content_html }}
            />
            {sec.deep_explanation && (
              <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs leading-relaxed">
                🧠 <strong>Hiểu tận gốc:</strong> {sec.deep_explanation}
              </div>
            )}
            {sec.examples && sec.examples.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {sec.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                  >
                    <div>
                      <strong className="font-hanzi text-base text-[var(--primary)] mr-1.5">{ex.cn}</strong>
                      <span className="text-[var(--text-muted)]">({ex.pinyin})</span> — {ex.vn}
                    </div>
                    <button
                      onClick={() => speakTarget(ex.cn, state.langMode)}
                      className="p-1.5 rounded-lg bg-[var(--surface-2)] cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {sec.pro_tip && (
              <div className="p-3 rounded-xl bg-amber-500/10 border-l-4 border-[var(--accent)] text-xs">
                💡 <strong>Mẹo nhớ siêu tốc:</strong> {sec.pro_tip}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 7. 10-15 Tiered Exercises (50% Easy / 30% Thinking / 20% Real-World) */}
      {exercises.length > 0 && (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-[var(--primary)]">
              📝 Phần 3: Bộ {exercises.length} Bài Tập Áp Dụng ({doneExCount}/{exercises.length} đã xong)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: `Tất cả (${exercises.length})` },
                { id: 'easy', label: '🟢 50% Dễ' },
                { id: 'thinking', label: '🟡 30% Tư duy' },
                { id: 'real_world', label: '🔴 20% Thực tế' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setTierFilter(f.id as 'all' | 'easy' | 'thinking' | 'real_world')}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer ${
                    tierFilter === f.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredExercises.map((ex) => {
              const meta = tierMeta[ex.tier] || tierMeta.easy;
              const isDone = !!doneExercises[ex.id];
              return (
                <div
                  key={ex.id}
                  className={`p-4 rounded-2xl border space-y-3 transition ${
                    isDone
                      ? 'bg-emerald-500/8 border-emerald-500/40'
                      : 'bg-[var(--surface-2)] border-[var(--border)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${meta.cls}`}>
                        {meta.label}
                      </span>
                      <div className="font-extrabold text-sm mt-1">{ex.title}</div>
                      <div className="text-xs text-[var(--text-muted)]">{ex.instruction}</div>
                    </div>
                    <button
                      onClick={() => {
                        if (!isDone) {
                          playSfx('correct');
                          awardXP(10, ex.title);
                          awardGardenResources({ water: 1 });
                        }
                        const next = { ...doneExercises, [ex.id]: !doneExercises[ex.id] };
                        setDoneExercises(next);
                        localStorage.setItem(`ex_done_${lesson.day_key}`, JSON.stringify(next));
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--surface)] border border-[var(--border)] hover:border-emerald-500'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> {isDone ? 'Đã xong ✓' : 'Đánh dấu xong'}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {ex.sub_items.map((sub, sIdx) => {
                      const subKey = `${ex.id}_${sIdx}`;
                      return (
                        <div
                          key={subKey}
                          className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2"
                        >
                          <div className="text-xs font-bold">{sub.prompt}</div>
                          <input
                            type="text"
                            value={exerciseInputs[subKey] || ''}
                            onChange={(e) => {
                              const next = { ...exerciseInputs, [subKey]: e.target.value };
                              setExerciseInputs(next);
                              localStorage.setItem(`ex_inputs_${lesson.day_key}`, JSON.stringify(next));
                            }}
                            placeholder="Nhập câu trả lời của bạn (tự lưu)..."
                            className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs outline-none"
                          />
                          <div className="flex flex-wrap gap-2">
                            {sub.hint && (
                              <button
                                onClick={() => setOpenHints((p) => ({ ...p, [subKey]: !p[subKey] }))}
                                className="text-[11px] font-bold text-amber-600 cursor-pointer"
                              >
                                💡 {openHints[subKey] ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                              </button>
                            )}
                            <button
                              onClick={() => setOpenAnswers((p) => ({ ...p, [subKey]: !p[subKey] }))}
                              className="text-[11px] font-bold text-[var(--primary)] flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3 h-3" /> {openAnswers[subKey] ? 'Ẩn đáp án' : 'Xem đáp án chuẩn'}
                            </button>
                          </div>
                          {openHints[subKey] && sub.hint && (
                            <div className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 p-2 rounded-lg">
                              💡 Gợi ý: {sub.hint}
                            </div>
                          )}
                          {openAnswers[subKey] && (
                            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 p-2 rounded-lg">
                              ✅ Đáp án: {sub.sample_answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. Brainstorm + Summary */}
      {(lesson.brainstorm_prompts?.length || lesson.summary_points?.length) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lesson.brainstorm_prompts && lesson.brainstorm_prompts.length > 0 && (
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 space-y-2.5">
              <h4 className="font-black text-sm text-indigo-700 dark:text-indigo-300">
                🧠 Phần 4A: Brainstorm Bài Học
              </h4>
              <ul className="space-y-1.5 text-xs">
                {lesson.brainstorm_prompts.map((bp, i) => (
                  <li key={i}>• {bp}</li>
                ))}
              </ul>
              <textarea
                rows={3}
                value={brainstormText}
                onChange={(e) => {
                  setBrainstormText(e.target.value);
                  localStorage.setItem(`brainstorm_${lesson.day_key}`, e.target.value);
                }}
                placeholder="Ghi nhanh ý tưởng Brainstorm của riêng bạn (tự lưu)..."
                className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs outline-none"
              />
            </div>
          )}

          {lesson.summary_points && lesson.summary_points.length > 0 && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-2.5">
              <h4 className="font-black text-sm text-emerald-700 dark:text-emerald-300">
                📌 Phần 4B: Summary Chốt Kiến Thức
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed">
                {lesson.summary_points.map((sp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-black text-emerald-600">{i + 1}.</span>
                    <span className="font-semibold">{sp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 9. Thinking Bridge Question to Next Day */}
      {lesson.next_day_bridge && (
        <div
          className="p-5 rounded-3xl text-white shadow-lg space-y-2.5"
          style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
        >
          <div className="text-[11px] font-black uppercase tracking-wider opacity-85">
            🌉 PHẦN 5 • CÂU HỎI TƯ DUY DẪN DẮT SANG NGÀY TIẾP THEO
          </div>
          <p className="text-sm sm:text-base font-extrabold leading-relaxed">
            "{lesson.next_day_bridge.teaser_question}"
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs opacity-90">⏭️ {lesson.next_day_bridge.preview_topic}</span>
            {nextDay && (
              <button
                onClick={() => openDayInClassroom(nextDay.dayKey)}
                className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-black cursor-pointer hover:opacity-90"
              >
                Mở {nextDay.dayKey} ➔
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
