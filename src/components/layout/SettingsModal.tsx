import React, { useState } from 'react';
import { Download, Upload, X, Link2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';

export const SettingsModal: React.FC = () => {
  const {
    state,
    settingsOpen,
    setSettingsOpen,
    setGasUrl,
    syncFromGoogleSheet,
    exportFullBackup,
    importFullBackup,
  } = useLMS();
  const [urlInput, setUrlInput] = useState(state.gasUrl);

  if (!settingsOpen) return null;

  const handleSave = async () => {
    setGasUrl(urlInput.trim());
    setSettingsOpen(false);
    setTimeout(() => syncFromGoogleSheet(false), 120);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importFullBackup(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold flex items-center gap-2">
            <Link2 className="w-5 h-5 text-[var(--primary)]" /> Kết nối Google Sheet & Backup
          </h3>
          <button
            onClick={() => setSettingsOpen(false)}
            className="p-1.5 rounded-xl hover:bg-[var(--surface-2)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Google Apps Script Web App URL (.../exec)
          </label>
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-sm outline-none focus:border-[var(--primary)]"
          />
          <p className="text-xs text-[var(--text-muted)]">
            Tương thích 100% với file <code>apps_script/Code.gs</code> v6.0 để đồng bộ Lộ trình 1.095 ngày, Từ vựng & Zalo Bot.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Di chuyển dữ liệu (Drive ↔ GitHub Pages ↔ Máy khác)
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Sao lưu toàn bộ Vườn Trúc 3D, Gấu Trúc, XP, Streak, Sao 3-Star và toàn bộ JSON bài học thành 1 file <code>.json</code>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={exportFullBackup}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] cursor-pointer"
            >
              <Download className="w-4 h-4" /> Xuất Backup (.json)
            </button>
            <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] cursor-pointer">
              <Upload className="w-4 h-4" /> Khôi phục Backup
              <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={() => setSettingsOpen(false)}
            className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-sm font-bold cursor-pointer"
          >
            Đóng
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-[var(--primary)] text-white text-sm font-bold hover:opacity-90 cursor-pointer"
          >
            💾 Lưu & Đồng bộ
          </button>
        </div>
      </div>
    </div>
  );
};
