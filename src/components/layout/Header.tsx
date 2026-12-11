import React, { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Gamepad2,
  Home,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  Palette,
} from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import type { MainTab, ThemeId } from '../../types/lms';

const THEMES: { id: ThemeId; label: string; emoji: string }[] = [
  { id: 'imperial', label: 'Cố Cung Đỏ Vàng', emoji: '🏮' },
  { id: 'porcelain', label: 'Thanh Hoa Sứ Trắng', emoji: '🏺' },
  { id: 'matcha', label: 'Trà Đạo Matcha', emoji: '🍵' },
  { id: 'sakura', label: 'Hoa Anh Đào Xuân', emoji: '🌸' },
  { id: 'shanghai', label: 'Đêm Thượng Hải', emoji: '🌃' },
  { id: 'ink', label: 'Mực Tàu Thủy Mặc', emoji: '🖌️' },
];

const NAV_ITEMS: { id: MainTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Trang Chủ', icon: <Home className="w-4 h-4" /> },
  { id: 'roadmap', label: 'Lộ Trình', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'classroom', label: 'Phòng Học', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'arcade', label: 'Thế Giới Game', icon: <Gamepad2 className="w-4 h-4" /> },
  { id: 'tools', label: 'Bộ Não JSON', icon: <Sparkles className="w-4 h-4" /> },
];

export const Header: React.FC<{ onOpenCommand?: () => void }> = ({ onOpenCommand }) => {
  const {
    state,
    activeTab,
    setActiveTab,
    setTheme,
    setLangMode,
    toggleSfx,
    syncFromGoogleSheet,
    setSettingsOpen,
    launchGame,
  } = useLMS();
  const [menuOpen, setMenuOpen] = useState(false);

  const rank =
    state.xp >= 3000
      ? '👑 Trạng Nguyên HSK'
      : state.xp >= 1500
      ? '🐉 Tiến Sĩ Hán Ngữ'
      : state.xp >= 500
      ? '🎋 Cử Nhân HSK'
      : '🎖️ Thư Sinh Nhập Môn';

  return (
    <header className="glass-nav sticky top-0 z-40 border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-hanzi text-xl font-black shadow-md transition-transform group-hover:scale-105"
            style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }}
          >
            汉
          </div>
          <div className="hidden sm:block">
            <div className="font-extrabold text-[15px] tracking-tight leading-tight">
              MING HIUS <span className="text-[var(--primary)]">Studio v10</span>
            </div>
            <div className="text-[11px] font-medium text-[var(--text-muted)]">
              {rank} • 1.095 Ngày
            </div>
          </div>
        </button>

        {/* Center Nav Pills */}
        <nav className="flex items-center gap-0.5 bg-[var(--surface-2)] p-1 rounded-2xl border border-[var(--border)]">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {item.icon}
                <span className="hidden lg:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Status & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onOpenCommand && (
            <button
              onClick={onOpenCommand}
              title="Tìm nhanh mọi tính năng & ngày học (Ctrl+K)"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold text-[var(--text-muted)] transition cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <kbd className="text-[10px] font-bold px-1 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                Ctrl K
              </kbd>
            </button>
          )}
          {/* Flexible Language Toggle: Chinese <-> English */}
          <button
            onClick={() => setLangMode(state.langMode === 'zh' ? 'en' : 'zh')}
            title="Chuyển đổi linh hoạt giữa Tiếng Trung & Tiếng Anh"
            className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-extrabold transition cursor-pointer whitespace-nowrap"
          >
            {state.langMode === 'zh' ? '🇨🇳 Trung' : '🇬🇧 Anh'}
          </button>

          {/* Quick Focus Flight Study Room button */}
          <button
            onClick={() => launchGame('studyroom')}
            title="Phòng Tự Học (Focus Flight & Quán Cà Phê)"
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 hover:bg-indigo-600/25 text-xs font-extrabold transition cursor-pointer whitespace-nowrap"
          >
            ✈️ Tự Học
          </button>

          <div className="hidden xl:flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1.5 rounded-full bg-[var(--surface-2)] border border-[var(--border)]">
            <span>🔥 {state.streak}d</span>
            <span className="opacity-30">|</span>
            <span>⭐ {state.xp}</span>
            <span className="opacity-30">|</span>
            <span>🪙 {state.garden.coins}</span>
          </div>

          <button
            onClick={toggleSfx}
            title={state.sfxEnabled ? 'Tắt âm thanh game' : 'Bật âm thanh game'}
            className="p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)] transition cursor-pointer"
          >
            {state.sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-50" />}
          </button>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] transition cursor-pointer"
            >
              <Palette className="w-4 h-4 text-[var(--primary)]" />
              <span className="hidden sm:inline">Tùy chọn</span>
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 mt-2 w-60 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-2 z-50"
                onMouseLeave={() => setMenuOpen(false)}
              >
                <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Giao diện dịu mắt (6 Themes)
                </div>
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id);
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      state.theme === t.id
                        ? 'bg-[var(--surface-2)] text-[var(--primary)]'
                        : 'hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <span>
                      {t.emoji} {t.label}
                    </span>
                    {state.theme === t.id && <span>✓</span>}
                  </button>
                ))}
                <hr className="my-1.5 border-[var(--border)]" />
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" /> Kết nối Google Sheet & Backup
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    syncFromGoogleSheet(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Đồng bộ dữ liệu ngay
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
