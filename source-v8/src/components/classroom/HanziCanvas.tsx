import React, { useEffect, useRef, useState } from 'react';
import { Eraser } from 'lucide-react';

interface HanziCanvasProps {
  char: string;
  onCharChange: (ch: string) => void;
}

export const HanziCanvas: React.FC<HanziCanvasProps> = ({ char, onCharChange }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [brushSize, setBrushSize] = useState(7);

  const drawGuide = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rice-grid (米字格) guide
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.moveTo(canvas.width, 0);
    ctx.lineTo(0, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.font = 'bold 125px "Noto Serif SC", "KaiTi", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char || '人', canvas.width / 2, canvas.height / 2 + 6);
  };

  useEffect(() => {
    drawGuide();
  }, [char]);

  const getPoint = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const start = (e: React.MouseEvent | React.TouchEvent) => {
    drawing.current = true;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const move = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPoint(e);
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#b91c1c';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const stop = () => {
    drawing.current = false;
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <input
          type="text"
          value={char}
          maxLength={4}
          onChange={(e) => onCharChange(e.target.value)}
          className="w-20 text-center font-hanzi text-2xl font-black py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]"
        />
        <select
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold"
        >
          <option value={5}>Nét mảnh</option>
          <option value={7}>Nét chuẩn</option>
          <option value={11}>Bút lông</option>
        </select>
        <button
          onClick={drawGuide}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" /> Xóa bảng
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={300}
        height={210}
        onMouseDown={start}
        onMouseMove={move}
        onMouseUp={stop}
        onMouseLeave={stop}
        onTouchStart={(e) => {
          e.preventDefault();
          start(e);
        }}
        onTouchMove={(e) => {
          e.preventDefault();
          move(e);
        }}
        onTouchEnd={stop}
        className="rounded-2xl border-2 border-dashed border-[var(--primary)] bg-white cursor-crosshair touch-none shadow-inner"
      />
    </div>
  );
};
