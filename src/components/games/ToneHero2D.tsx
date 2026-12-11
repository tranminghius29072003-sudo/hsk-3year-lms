import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Music, Star, Volume2 } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';
import { speakChinese } from '../../utils/speech';

function detectToneFromPinyin(pinyin: string): 1 | 2 | 3 | 4 {
  const s = (pinyin || '').toLowerCase();
  if (/[āēīōūǖ]/.test(s)) return 1;
  if (/[áéíóúǘ]/.test(s)) return 2;
  if (/[ǎěǐǒǔǚ]/.test(s)) return 3;
  if (/[àèìòùǜ]/.test(s)) return 4;
  return 1;
}

interface ToneNote {
  id: number;
  lane: 0 | 1 | 2 | 3; // 0: Tone 1, 1: Tone 2, 2: Tone 3, 3: Tone 4
  y: number;
  hanzi: string;
  pinyin: string;
  meaning: string;
  hit: boolean;
}

const LANE_INFO = [
  { key: '1', label: 'Thanh 1 ( ¯ )', color: '#38bdf8' },
  { key: '2', label: 'Thanh 2 ( / )', color: '#34d399' },
  { key: '3', label: 'Thanh 3 ( v )', color: '#fbbf24' },
  { key: '4', label: 'Thanh 4 ( \\ )', color: '#fb7185' },
];

export const ToneHero2D: React.FC = () => {
  const {
    activeLesson,
    gameBundle,
    closeFullscreenGame,
    awardXP,
    awardGardenResources,
    recordStars,
    fireConfetti,
  } = useLMS();

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [feedback, setFeedback] = useState('Nhấn phím 1 / 2 / 3 / 4 (hoặc bấm cột) khi chữ Hán chạm vạch sáng!');
  const [finished, setFinished] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const notesRef = useRef<ToneNote[]>([]);
  const flashLaneRef = useRef<number[]>([0, 0, 0, 0]);
  const spawnedCountRef = useRef(0);

  const totalNotes = 14;

  const finishGame = (finalScore: number, totalHits: number) => {
    setFinished(true);
    const stars = totalHits >= 11 ? 3 : totalHits >= 7 ? 2 : 1;
    recordStars(`tonehero_${activeLesson.day_key}`, stars);
    awardXP(30 + totalHits * 4, 'Tone Hero 2D');
    awardGardenResources({ water: 2, sun: 1, coins: 20 + stars * 10 });
    playSfx('victory');
    fireConfetti();
  };

  const triggerLane = (laneIdx: number) => {
    if (finished) return;
    flashLaneRef.current[laneIdx] = 10;
    const canvas = canvasRef.current;
    const hitY = canvas ? canvas.height - 68 : 370;

    // Find closest note in this lane near hitY
    const candidate = notesRef.current.find(
      (n) => !n.hit && n.lane === laneIdx && Math.abs(n.y - hitY) < 78
    );

    if (candidate) {
      candidate.hit = true;
      const perfect = Math.abs(candidate.y - hitY) < 34;
      playSfx(perfect ? 'combo' : 'correct');
      speakChinese(candidate.hanzi, 0.95);
      setHits((h) => {
        const nextH = h + 1;
        setScore((s) => {
          const nextS = s + (perfect ? 120 : 80);
          if (spawnedCountRef.current >= totalNotes && notesRef.current.every((n) => n.hit)) {
            finishGame(nextS, nextH);
          }
          return nextS;
        });
        return nextH;
      });
      setCombo((c) => c + 1);
      setFeedback(
        `${perfect ? '🔥 PERFECT!' : '✨ GREAT!'} ${candidate.hanzi} (${candidate.pinyin}) — ${candidate.meaning}`
      );
    } else {
      playSfx('wrong');
      setCombo(0);
      setFeedback('❌ Hụt nhịp rồi! Canh chữ Hán rơi đúng vạch phát sáng nhé.');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        triggerLane(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished]);

  useEffect(() => {
    if (finished) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    notesRef.current = [];
    spawnedCountRef.current = 0;
    let frame = 0;
    let rafId = 0;

    const pool = gameBundle.sliceTargets;
    const hitY = canvas.height - 68;
    const laneW = canvas.width / 4;

    const spawnNote = () => {
      if (spawnedCountRef.current >= totalNotes) return;
      const item = pool[spawnedCountRef.current % pool.length];
      const tone = detectToneFromPinyin(item.pinyin);
      spawnedCountRef.current++;
      notesRef.current.push({
        id: Date.now() + Math.random(),
        lane: (tone - 1) as 0 | 1 | 2 | 3,
        y: -40,
        hanzi: item.hanzi,
        pinyin: item.pinyin,
        meaning: item.meaning,
        hit: false,
      });
      speakChinese(item.hanzi, 0.95);
    };

    const loop = () => {
      frame++;
      if (frame % 95 === 20) spawnNote();

      // Background
      const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bg.addColorStop(0, '#09091a');
      bg.addColorStop(1, '#1e1036');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 4 Lanes
      for (let i = 0; i < 4; i++) {
        const x = i * laneW;
        if (flashLaneRef.current[i] > 0) {
          ctx.fillStyle = `${LANE_INFO[i].color}33`;
          ctx.fillRect(x, 0, laneW, canvas.height);
          flashLaneRef.current[i]--;
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();

        // Target zone circle
        ctx.beginPath();
        ctx.arc(x + laneW / 2, hitY, 30, 0, Math.PI * 2);
        ctx.strokeStyle = LANE_INFO[i].color;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = LANE_INFO[i].color;
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(LANE_INFO[i].label, x + laneW / 2, canvas.height - 16);
      }

      // Hit line
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, hitY);
      ctx.lineTo(canvas.width, hitY);
      ctx.stroke();

      // Update & draw falling notes
      notesRef.current.forEach((n) => {
        if (n.hit) return;
        n.y += 2.35;
        const cx = n.lane * laneW + laneW / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, n.y, 32, 0, Math.PI * 2);
        ctx.fillStyle = LANE_INFO[n.lane].color;
        ctx.shadowColor = LANE_INFO[n.lane].color;
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#09091a';
        ctx.font = '900 24px "Noto Serif SC", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.hanzi.slice(0, 2), cx, n.y - 4);
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(n.pinyin.slice(0, 10), cx, n.y + 18);
        ctx.restore();

        if (n.y > canvas.height + 35) {
          n.hit = true;
          setMisses((m) => m + 1);
          setCombo(0);
        }
      });

      if (
        spawnedCountRef.current >= totalNotes &&
        notesRef.current.length > 0 &&
        notesRef.current.every((n) => n.hit)
      ) {
        finishGame(score, hits);
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [finished, gameBundle.sliceTargets]);

  return (
    <div className="fixed inset-0 z-50 bg-[#09091a] text-white flex flex-col overflow-y-auto">
      <div className="px-4 sm:px-8 py-3.5 border-b border-white/10 bg-black/40 flex items-center justify-between">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Tone Hero
        </button>
        <div className="font-black text-sm sm:text-base flex items-center gap-2">
          <Music className="w-4 h-4 text-fuchsia-400" /> Tone Hero 2D • 4 Thanh Điệu Tiếng Trung
        </div>
        <div className="flex items-center gap-3 text-xs font-black">
          <span className="text-amber-300">🔥 {combo}x</span>
          <span className="px-3 py-1 rounded-xl bg-white/10">{score} pts</span>
        </div>
      </div>

      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 flex flex-col justify-center gap-4">
        {finished ? (
          <div className="rounded-3xl bg-white/10 border border-white/15 p-8 text-center space-y-4">
            <div className="text-5xl">🎵🏆</div>
            <h2 className="text-3xl font-black">Hoàn Thành Bản Nhạc Thanh Điệu!</h2>
            <div className="flex justify-center gap-1.5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-9 h-9 ${
                    n <= (hits >= 11 ? 3 : hits >= 7 ? 2 : 1)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>
            <div className="text-sm text-white/80">
              Chuẩn nhịp: <strong>{hits}</strong> • Hụt: <strong>{misses}</strong> • Điểm: <strong className="text-amber-300">{score}</strong>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setScore(0);
                  setCombo(0);
                  setHits(0);
                  setMisses(0);
                  setFinished(false);
                }}
                className="btn-3d px-6 py-3 rounded-2xl bg-fuchsia-500 text-white font-black text-sm cursor-pointer"
              >
                🔄 Chơi Lại
              </button>
              <button
                onClick={closeFullscreenGame}
                className="px-6 py-3 rounded-2xl bg-white/15 font-bold text-sm cursor-pointer"
              >
                Về Trung Tâm
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="text-center text-xs sm:text-sm font-bold text-amber-200 bg-white/8 rounded-xl py-2 px-4 flex items-center justify-center gap-2">
              <Volume2 className="w-4 h-4 text-fuchsia-300 shrink-0" />
              <span>{feedback}</span>
            </div>

            <canvas
              ref={canvasRef}
              width={760}
              height={420}
              className="w-full rounded-3xl border-2 border-fuchsia-500/30 shadow-2xl"
            />

            <div className="grid grid-cols-4 gap-2.5">
              {LANE_INFO.map((ln, idx) => (
                <button
                  key={ln.key}
                  onClick={() => triggerLane(idx)}
                  style={{ borderColor: ln.color }}
                  className="btn-3d py-3.5 rounded-2xl bg-white/10 border-2 font-black text-xs sm:text-sm cursor-pointer hover:bg-white/20"
                >
                  <div>[{ln.key}]</div>
                  <div style={{ color: ln.color }}>{ln.label}</div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
