import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, Map as MapIcon, Search, Sparkles, Star, Table2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';

const PAGE_SIZE = 40;

export const RoadmapView: React.FC = () => {
  const {
    state,
    dailySchedule,
    openDayInClassroom,
    openPromptForDay,
    markDayStatus,
  } = useLMS();

  const [jumpDay, setJumpDay] = useState('');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'map' | 'table'>('map');
  const [page, setPage] = useState(1);

  const REALMS = [
    { id: 'Giai đoạn 1', name: 'Thung Lũng Nhập Môn', hsk: 'HSK 1', emoji: '🌱', gradient: 'from-emerald-800 to-teal-950' },
    { id: 'Giai đoạn 2', name: 'Làng Trà Thanh Điệu', hsk: 'HSK 2', emoji: '🍵', gradient: 'from-sky-800 to-indigo-950' },
    { id: 'Giai đoạn 3', name: 'Cổ Trấn Ngữ Pháp', hsk: 'HSK 3', emoji: '🏮', gradient: 'from-amber-800 to-red-950' },
    { id: 'Giai đoạn 4', name: 'Kinh Đô Thành Ngữ', hsk: 'HSK 4', emoji: '🏯', gradient: 'from-purple-800 to-indigo-950' },
    { id: 'Giai đoạn 5', name: 'Long Cung Trạng Nguyên', hsk: 'HSK 5', emoji: '🐉', gradient: 'from-rose-800 to-slate-950' },
  ];

  const filtered = useMemo(() => {
    const q = (jumpDay ? `DAY-${String(Number(jumpDay)).padStart(4, '0')}` : search).trim().toLowerCase();
    return dailySchedule.filter((item) => {
      const matchText =
        !q ||
        item.dayKey.toLowerCase().includes(q) ||
        `day ${item.dayNum}`.includes(q) ||
        item.lessonCode.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q);
      const matchDate = !dateFilter || item.dateStr === dateFilter;
      const matchStage = stageFilter === 'ALL' || item.stage.includes(stageFilter);
      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchText && matchDate && matchStage && matchStatus;
    });
  }, [dailySchedule, jumpDay, search, dateFilter, stageFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const completedCount = Object.keys(state.completedDayKeys).length;
  const pct = Math.min(100, Math.round((completedCount / 1095) * 1000) / 10);

  // 140-day recent heatmap cells
  const heatmapCells = useMemo(() => {
    const today = new Date();
    const list: { date: string; xp: number }[] = [];
    for (let i = 139; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      list.push({ date: key, xp: state.activityDays[key] || 0 });
    }
    return list;
  }, [state.activityDays]);

  return (
    <div className="space-y-6">
      {/* Progress Overview Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 text-white shadow-xl"
        style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider opacity-85">
              HÀNH TRÌNH HSK 1 → HSK 5 (3 NĂM)
            </div>
            <h2 className="text-2xl font-black mt-1">
              {completedCount} / 1.095 Ngày Hoàn Thành ({pct}%)
            </h2>
            <p className="text-xs sm:text-sm opacity-90 mt-1">
              Mỗi ngày hoàn thành tặng +50 XP, +3💧 Nước, +2☀️ Nắng, +1🌱 Hạt giống cho Vườn Trúc 3D!
            </p>
          </div>
          <div className="w-full sm:w-64">
            <div className="h-3 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${Math.max(2, pct)}%` }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filters & View Mode Switch (Overworld Map vs Table) */}
      <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[var(--primary)]" /> Lộ Trình 1.095 Ngày (Bản Đồ Phiêu Lưu & Bảng Chi Tiết)
          </h3>
          <div className="flex flex-wrap gap-2">
            <div className="flex bg-[var(--surface-2)] p-1 rounded-xl border border-[var(--border)]">
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                  viewMode === 'map' ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-muted)]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Bản Đồ 5 Vùng Đất
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                  viewMode === 'table' ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-muted)]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" /> Bảng Lịch
              </button>
            </div>
            <button
              onClick={() => {
                setDateFilter(new Date().toISOString().slice(0, 10));
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] cursor-pointer"
            >
              📅 Hôm nay
            </button>
            <button
              onClick={() => {
                setJumpDay('');
                setSearch('');
                setDateFilter('');
                setStageFilter('ALL');
                setStatusFilter('ALL');
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--surface-2)] cursor-pointer"
            >
              Xóa lọc
            </button>
          </div>
        </div>

        {viewMode === 'map' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {REALMS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setStageFilter(stageFilter === r.id ? 'ALL' : r.id);
                    setPage(1);
                  }}
                  className={`p-3 rounded-2xl text-left text-white bg-gradient-to-br ${r.gradient} border-2 transition cursor-pointer ${
                    stageFilter === r.id ? 'border-amber-300 scale-[1.02] shadow-lg' : 'border-transparent opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{r.emoji}</span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/15">{r.hsk}</span>
                  </div>
                  <div className="text-xs font-black mt-1.5 leading-tight">{r.name}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {pageItems.slice(0, 20).map((item) => {
                const stars = state.stars[item.dayKey] || (item.status === 'Hoàn thành' ? 3 : 0);
                const done = item.status === 'Hoàn thành';
                return (
                  <motion.div
                    key={item.dayKey}
                    whileHover={{ y: -4 }}
                    className={`rounded-2xl p-3.5 border-2 flex flex-col justify-between gap-2 transition ${
                      done
                        ? 'bg-emerald-500/10 border-emerald-500/50'
                        : item.status === 'Đang học'
                        ? 'bg-amber-500/10 border-amber-500/50'
                        : 'bg-[var(--surface-2)] border-[var(--border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[var(--primary)]">Day {item.dayNum}</span>
                      <div className="flex gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-xs font-bold line-clamp-2">{item.title}</div>
                    <div className="flex gap-1.5 pt-1">
                      <button
                        onClick={() => openDayInClassroom(item.dayKey)}
                        className="flex-1 py-1 rounded-lg bg-[var(--primary)] text-white text-[11px] font-extrabold cursor-pointer"
                      >
                        🎓 Học
                      </button>
                      <button
                        onClick={() => openPromptForDay(item.dayKey)}
                        className="px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px] font-bold cursor-pointer"
                        title="Lấy Prompt NotebookLM"
                      >
                        🤖
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <input
            type="number"
            min={1}
            max={1095}
            value={jumpDay}
            onChange={(e) => {
              setJumpDay(e.target.value);
              setPage(1);
            }}
            placeholder="Day # (1-1095)"
            className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none focus:border-[var(--primary)]"
          />
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm mã bài hoặc tên bài..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none focus:border-[var(--primary)]"
          />
          <select
            value={stageFilter}
            onChange={(e) => {
              setStageFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none"
          >
            <option value="ALL">Tất cả 5 Giai đoạn</option>
            <option value="Giai đoạn 1">Giai đoạn 1 (HSK 1)</option>
            <option value="Giai đoạn 2">Giai đoạn 2 (HSK 2)</option>
            <option value="Giai đoạn 3">Giai đoạn 3 (HSK 3)</option>
            <option value="Giai đoạn 4">Giai đoạn 4 (HSK 4)</option>
            <option value="Giai đoạn 5">Giai đoạn 5 (HSK 5)</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none"
          >
            <option value="ALL">Mọi trạng thái</option>
            <option value="Chưa học">Chưa học</option>
            <option value="Đang học">Đang học</option>
            <option value="Hoàn thành">Đã xong</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--surface-2)] text-left text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <th className="py-3 px-4">Ngày</th>
                <th className="py-3 px-4">Lịch</th>
                <th className="py-3 px-4">Mã bài</th>
                <th className="py-3 px-4">Nội dung & Trọng tâm riêng</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-[var(--text-muted)]">
                    Không tìm thấy ngày học phù hợp.
                  </td>
                </tr>
              ) : (
                pageItems.map((item) => {
                  const hasJson = !!state.lessonsDB[item.dayKey];
                  const stars = state.stars[item.dayKey] || 0;
                  return (
                    <tr
                      key={item.dayKey}
                      className="border-t border-[var(--border)] hover:bg-[var(--surface-2)]/70 transition-colors"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-black text-[var(--primary)]">Day {item.dayNum}</div>
                        <div className="flex gap-0.5 mt-0.5">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap text-[var(--text-muted)]">
                        {item.dateStr || '—'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <code className="px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-xs font-bold">
                          {item.lessonCode}
                        </code>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold">{item.title}</div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">{item.dailyFocus}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                            item.status === 'Hoàn thành'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : item.status === 'Đang học'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openPromptForDay(item.dayKey)}
                            className="px-2.5 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:opacity-90 cursor-pointer flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" /> Prompt
                          </button>
                          <button
                            onClick={() => openDayInClassroom(item.dayKey)}
                            className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] cursor-pointer"
                          >
                            {hasJson ? '🎓 Học' : '📖 Mở'}
                          </button>
                          {item.status !== 'Hoàn thành' && (
                            <button
                              onClick={() => markDayStatus(item.dayKey, 'Hoàn thành')}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Xong
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs font-bold pt-1">
            <span className="text-[var(--text-muted)]">
              Hiển thị {pageItems.length} / {filtered.length} ngày (Trang {safePage}/{totalPages})
            </span>
            <div className="flex gap-1.5">
              <button
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-[var(--surface-2)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg bg-[var(--surface-2)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Heatmap & History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)]">
          <h3 className="font-extrabold mb-3">📜 Nhật Ký Những Ngày Đã Học Xong</h3>
          <div className="max-h-44 overflow-y-auto space-y-2 text-xs">
            {state.studyLogs.length === 0 ? (
              <p className="text-[var(--text-muted)]">Chưa có ngày nào hoàn thành. Chốt Day 1 ngay hôm nay nhé!</p>
            ) : (
              [...state.studyLogs].reverse().slice(0, 20).map((lg, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-2)]"
                >
                  <span className="font-bold">{lg.LessonTitle}</span>
                  <span className="text-[var(--text-muted)]">
                    {lg.DateStr} • +{lg.XP_Earned} XP
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow)]">
          <h3 className="font-extrabold mb-3">🟩 Bản Đồ Nhiệt 140 Ngày Gần Nhất</h3>
          <div className="grid grid-cols-20 gap-1.5">
            {heatmapCells.map((cell) => {
              const lvl =
                cell.xp >= 120
                  ? 'bg-emerald-600'
                  : cell.xp >= 50
                  ? 'bg-emerald-400'
                  : cell.xp > 0
                  ? 'bg-emerald-200 dark:bg-emerald-800'
                  : 'bg-[var(--surface-2)]';
              return (
                <div
                  key={cell.date}
                  title={`${cell.date}: ${cell.xp} XP`}
                  className={`aspect-square rounded-[4px] border border-[var(--border)]/60 ${lvl}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
