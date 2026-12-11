import React, { useEffect, useRef, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';
import { speakChinese } from '../../utils/speech';
import { HanziCanvas } from './HanziCanvas';

interface HanziWriterInstance {
  animateCharacter: () => void;
  quiz: (opts?: { onComplete?: () => void; onMistake?: () => void }) => void;
}

function loadHanziWriter(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as unknown as { HanziWriter?: unknown }).HanziWriter) {
      resolve();
      return;
    }
    const src = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js';
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Offline'));
    document.head.appendChild(s);
  });
}

export const HanziWriterBox: React.FC<{ char: string; onCharChange: (ch: string) => void }> = ({
  char,
  onCharChange,
}) => {
  const { awardXP, awardGardenResources, fireConfetti, notify } = useLMS();
  const [mode, setMode] = useState<'stroke' | 'freehand'>('stroke');
  const [status, setStatus] = useState('Bấm "Xem nét" hoặc "Thi chấm nét" để luyện đúng bút thuận!');
  const targetRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriterInstance | null>(null);

  const singleChar = Array.from((char || '人').trim()).find((c) => /[\u4e00-\u9fa5]/.test(c)) || '人';

  useEffect(() => {
    if (mode !== 'stroke' || !targetRef.current) return;
    let cancelled = false;
    targetRef.current.innerHTML = '';
    writerRef.current = null;

    loadHanziWriter()
      .then(() => {
        if (cancelled || !targetRef.current) return;
        const HW = (window as unknown as {
          HanziWriter?: { create: (el: HTMLElement, ch: string, opts: Record<string, unknown>) => HanziWriterInstance };
        }).HanziWriter;
        if (!HW) return;

        writerRef.current = HW.create(targetRef.current, singleChar, {
          width: 210,
          height: 210,
          padding: 12,
          showOutline: true,
          strokeColor: '#b91c1c',
          radicalColor: '#d97706',
          outlineColor: '#cbd5e1',
          strokeAnimationSpeed: 1.1,
          delayBetweenStrokes: 250,
        });
        setStatus(`Sẵn sàng luyện chữ "${singleChar}" — bấm Xem nét hoặc Thi viết chuẩn!`);
      })
      .catch(() => {
        setMode('freehand');
      });

    return () => {
      cancelled = true;
    };
  }, [singleChar, mode]);

  const startQuiz = () => {
    if (!writerRef.current) return;
    setStatus(`✍️ Hãy kéo chuột / ngón tay viết đúng thứ tự từng nét chữ "${singleChar}"!`);
    writerRef.current.quiz({
      onMistake: () => playSfx('wrong'),
      onComplete: () => {
        playSfx('victory');
        speakChinese(singleChar);
        fireConfetti();
        awardXP(15, `Viết chuẩn nét "${singleChar}"`);
        awardGardenResources({ water: 1 });
        setStatus(`🎉 Quá đỉnh! Bạn đã viết chuẩn 100% bút thuận chữ "${singleChar}" (+1💧)`);
        notify(`✍️ Viết chuẩn nét "${singleChar}"! +15 XP & +1💧`, 'success');
      },
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            onClick={() => setMode('stroke')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              mode === 'stroke' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--surface-2)]'
            }`}
          >
            ✨ Chấm Nét Chuẩn (Hanzi Writer)
          </button>
          <button
            onClick={() => setMode('freehand')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              mode === 'freehand' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--surface-2)]'
            }`}
          >
            🖌️ Tập Viết Tự Do
          </button>
        </div>

        {mode === 'stroke' && (
          <input
            type="text"
            value={char}
            maxLength={4}
            onChange={(e) => onCharChange(e.target.value)}
            className="w-20 text-center font-hanzi text-xl font-black py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]"
          />
        )}
      </div>

      {mode === 'stroke' ? (
        <div className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
          <div
            ref={targetRef}
            className="w-[210px] h-[210px] rounded-2xl bg-white border-2 border-dashed border-[var(--primary)] shadow-inner flex items-center justify-center"
          />
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => {
                speakChinese(singleChar);
                writerRef.current?.animateCharacter();
              }}
              className="px-4 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-extrabold flex items-center gap-1 cursor-pointer hover:border-[var(--primary)]"
            >
              <Play className="w-3.5 h-3.5" /> Xem Hoạt Ảnh Nét
            </button>
            <button
              onClick={startQuiz}
              className="btn-3d px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Thi Chấm Thứ Tự Nét
            </button>
          </div>
          <div className="text-xs font-semibold text-center text-[var(--text-muted)]">{status}</div>
        </div>
      ) : (
        <HanziCanvas char={char} onCharChange={onCharChange} />
      )}
    </div>
  );
};
