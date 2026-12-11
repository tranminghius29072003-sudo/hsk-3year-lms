import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';

export const StudyBar: React.FC = () => {
  const { awardXP, awardGardenResources, notify } = useLMS();
  const [secLeft, setSecLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [ambient, setAmbient] = useState<'off' | 'guzheng' | 'rain'>('off');
  const ambientTimer = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          awardXP(30, 'Pomodoro 25p');
          awardGardenResources({ sun: 2, water: 2 });
          notify('🎉 Hoàn thành phiên Pomodoro 25 phút! +2☀️ +2💧', 'success');
          return 25 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, awardXP, awardGardenResources, notify]);

  useEffect(() => {
    if (ambientTimer.current) {
      window.clearInterval(ambientTimer.current);
      ambientTimer.current = null;
    }
    if (ambient === 'off') return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    // Gentle pentatonic guzheng pluck or soft alpha hum
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const playNote = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = ambient === 'guzheng' ? 'triangle' : 'sine';
      const freq =
        ambient === 'guzheng'
          ? pentatonic[Math.floor(Math.random() * pentatonic.length)]
          : 174 + Math.random() * 14;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(ambient === 'guzheng' ? 0.045 : 0.025, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.9);
    };
    playNote();
    ambientTimer.current = window.setInterval(playNote, ambient === 'guzheng' ? 1900 : 2400);
    return () => {
      if (ambientTimer.current) window.clearInterval(ambientTimer.current);
    };
  }, [ambient]);

  const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
  const ss = String(secLeft % 60).padStart(2, '0');

  return (
    <div className="fixed bottom-4 left-4 z-30 glass-nav border border-[var(--border)] rounded-full px-3 py-1.5 shadow-lg flex items-center gap-1.5 text-xs font-bold transition-all">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="tabular-nums flex items-center gap-1 cursor-pointer hover:text-[var(--primary)]"
        title="Bấm để mở rộng / thu gọn Pomodoro & Nhạc"
      >
        <span>⏱️ {mm}:{ss}</span>
      </button>
      {expanded && (
        <>
          <button
            onClick={() => setRunning((r) => !r)}
            className="p-1 rounded-full hover:bg-[var(--surface-2)] cursor-pointer"
            title={running ? 'Tạm dừng' : 'Bắt đầu Pomodoro'}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSecLeft(25 * 60);
            }}
            className="p-1 rounded-full hover:bg-[var(--surface-2)] cursor-pointer"
            title="Đặt lại 25 phút"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <select
            value={ambient}
            onChange={(e) => setAmbient(e.target.value as 'off' | 'guzheng' | 'rain')}
            className="bg-[var(--surface-2)] border border-[var(--border)] rounded-full px-2 py-0.5 text-[11px] font-semibold outline-none cursor-pointer"
          >
            <option value="off">🔇 Nhạc</option>
            <option value="guzheng">🏮 Cổ Tranh</option>
            <option value="rain">🌧️ Sóng Alpha</option>
          </select>
        </>
      )}
    </div>
  );
};
