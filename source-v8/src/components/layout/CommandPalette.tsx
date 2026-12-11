import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { exportLessonToPDF } from '../../utils/pdfExporter';

interface CommandItem {
  id: string;
  group: string;
  icon: string;
  label: string;
  sub: string;
  run: () => void;
}

export const CommandPalette: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const {
    state,
    activeLesson,
    setActiveTab,
    launchGame,
    setLangMode,
    setSettingsOpen,
    openDayInClassroom,
    dailySchedule,
  } = useLMS();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      { id: 'g-garden', group: 'Thế Giới 2D/3D', icon: '🐼', label: 'Thế Giới Mở Gấu Trúc 3D', sub: 'Open World Panda Valley (WASD / Click)', run: () => launchGame('garden3d') },
      { id: 'g-flight', group: 'Thế Giới 2D/3D', icon: '✈️', label: 'Phòng Tự Học Focus Flight & Quán Cà Phê', sub: 'Địa cầu 3D, nhúng YouTube/Web & Mixer', run: () => launchGame('studyroom') },
      { id: 'g-world', group: 'Thế Giới 2D/3D', icon: '🌍', label: 'Khám Phá Thế Giới Google Earth 3D', sub: 'Học giao tiếp tại các địa danh nổi tiếng', run: () => launchGame('worldexplorer') },
      { id: 'g-battle', group: 'Thế Giới 2D/3D', icon: '⚔️', label: 'Kiếm Khách Hán Ngữ (Battle Arena 2D)', sub: 'Đấu Boss HSK, Rèn Vũ Khí RPG & 2P', run: () => launchGame('battle') },
      { id: 'g-wayground', group: 'Thế Giới 2D/3D', icon: '⚡', label: 'Wayground Blitz 2.5D', sub: '4 Thẻ Bổ Trợ & Vòng Phục Thù', run: () => launchGame('wayground') },
      { id: 'g-tone', group: 'Thế Giới 2D/3D', icon: '🎵', label: 'Tone Hero 2D (4 Thanh Điệu)', sub: 'Game nhịp điệu Guitar Hero cho thanh điệu', run: () => launchGame('tonehero') },
      { id: 'g-gesture', group: 'Thế Giới 2D/3D', icon: '🖐️', label: 'Võ Đường Cử Chỉ Webcam 2D', sub: 'MediaPipe Hands chém Hán tự', run: () => launchGame('gesture') },
      { id: 'g-voice', group: 'Thế Giới 2D/3D', icon: '🍵', label: 'Trà Quán Luyện Nói AI', sub: 'Đóng vai hội thoại & chấm phát âm', run: () => launchGame('aivoice') },
      { id: 'g-passport', group: 'Tiện Ích', icon: '🛂', label: 'Sổ Hộ Chiếu & Xuất Ảnh Thành Tích PNG', sub: 'Xem dấu mộc & tải thẻ thành tích', run: () => launchGame('passport') },
      { id: 'g-mistake', group: 'Tiện Ích', icon: '🩹', label: `Kho Vá Lỗ Hổng 3 Phút (${state.mistakes.length} câu)`, sub: 'Ôn siêu tốc các câu hay sai', run: () => launchGame('mistakevault') },
      { id: 'a-pdf', group: 'Tiện Ích', icon: '📄', label: `Xuất PDF A4 Bài ${activeLesson.day_key}`, sub: 'Có khung tập viết Ô Mễ & Đáp án', run: () => exportLessonToPDF(activeLesson) },
      { id: 'a-lang', group: 'Tiện Ích', icon: state.langMode === 'zh' ? '🇬🇧' : '🇨🇳', label: state.langMode === 'zh' ? 'Chuyển sang Tiếng Anh (English)' : 'Chuyển sang Tiếng Trung (HSK)', sub: 'Song ngữ linh hoạt 1 chạm', run: () => setLangMode(state.langMode === 'zh' ? 'en' : 'zh') },
      { id: 't-class', group: 'Điều Hướng', icon: '🎓', label: 'Mở Phòng Học 2 Cột', sub: 'Flow 9 bước, Video YouTube & Hanzi Writer', run: () => setActiveTab('classroom') },
      { id: 't-road', group: 'Điều Hướng', icon: '🗺️', label: 'Lộ Trình 1.095 Ngày & Bản Đồ 5 Vùng Đất', sub: 'Xem tiến độ & bản đồ nhiệt', run: () => setActiveTab('roadmap') },
      { id: 't-tools', group: 'Điều Hướng', icon: '🤖', label: 'Bộ Não JSON & Luyện Nghe Miễn Phí', sub: 'Prompt NotebookLM, Podcast & Workspace', run: () => setActiveTab('tools') },
      { id: 't-set', group: 'Điều Hướng', icon: '⚙️', label: 'Kết nối Google Sheet & Backup', sub: 'Cài đặt Apps Script URL & xuất/nhập JSON', run: () => setSettingsOpen(true) },
    ];

    const q = query.trim().toLowerCase();
    // Allow jumping directly to "day 5" or "DAY-0005"
    const dayNumMatch = q.match(/^day\s*(\d+)$/i) || q.match(/^(\d{1,4})$/);
    if (dayNumMatch) {
      const n = Number(dayNumMatch[1]);
      const foundDay = dailySchedule.find((d) => d.dayNum === n);
      if (foundDay) {
        return [
          {
            id: `jump-${foundDay.dayKey}`,
            group: 'Mở Nhanh Ngày Học',
            icon: '📅',
            label: `Mở ${foundDay.dayKey}: ${foundDay.title}`,
            sub: foundDay.dailyFocus,
            run: () => openDayInClassroom(foundDay.dayKey),
          },
          ...base,
        ];
      }
    }

    if (!q) return base;
    return base.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.sub.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q)
    );
  }, [
    activeLesson,
    dailySchedule,
    launchGame,
    openDayInClassroom,
    query,
    setActiveTab,
    setLangMode,
    setSettingsOpen,
    state.langMode,
    state.mistakes.length,
  ]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
              <Search className="w-4 h-4 text-[var(--primary)] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                  if (e.key === 'Enter' && commands[0]) {
                    commands[0].run();
                    onClose();
                  }
                }}
                placeholder="Tìm nhanh game 3D, bài học (vd: Day 5), xuất PDF, đổi ngôn ngữ..."
                className="flex-1 bg-transparent text-sm outline-none font-medium"
              />
              <button onClick={onClose} className="p-1 rounded-lg hover:bg-[var(--surface-2)] cursor-pointer">
                <X className="w-4 h-4 text-[var(--text-muted)]" />
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2 space-y-1">
              {commands.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--text-muted)]">
                  Không tìm thấy lệnh phù hợp với "{query}".
                </div>
              ) : (
                commands.map((cmd) => (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      cmd.run();
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--surface-2)] text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl shrink-0">{cmd.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate group-hover:text-[var(--primary)]">
                          {cmd.label}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">{cmd.sub}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--text-muted)] shrink-0">
                      {cmd.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
