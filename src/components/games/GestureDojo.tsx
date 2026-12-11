import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, CameraOff, Hand, MousePointer2, Sparkles, Star } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';
import { speakTarget } from '../../utils/speech';

type GestureMode = 'slice' | 'fingers';

interface FallingOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hanzi: string;
  pinyin: string;
  meaning: string;
  isTarget: boolean;
  sliced: boolean;
}

interface SlashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface MediaPipeLandmark {
  x: number;
  y: number;
  z: number;
}

interface MediaPipeResults {
  multiHandLandmarks?: MediaPipeLandmark[][];
}

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Không tải được thư viện MediaPipe từ CDN'));
    document.head.appendChild(s);
  });
}

function countExtendedFingers(lm: MediaPipeLandmark[]): number {
  let count = 0;
  // Index, Middle, Ring, Pinky: tip.y < pip.y
  const pairs: [number, number][] = [
    [8, 6],
    [12, 10],
    [16, 14],
    [20, 18],
  ];
  for (const [tip, pip] of pairs) {
    if (lm[tip].y < lm[pip].y - 0.02) count++;
  }
  return count;
}

export const GestureDojo: React.FC = () => {
  const {
    state,
    activeLesson,
    gameBundle,
    closeFullscreenGame,
    awardXP,
    awardGardenResources,
    recordStars,
    fireConfetti,
  } = useLMS();

  const [mode, setMode] = useState<GestureMode>('slice');
  const [cameraOn, setCameraOn] = useState(false);
  const [camStatus, setCamStatus] = useState<string>('Chế độ Chuột / Cảm ứng (Bật Camera để dùng cử chỉ tay)');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [finished, setFinished] = useState(false);

  // Target prompt for Slice mode
  const [targetIdx, setTargetIdx] = useState(0);
  const target = gameBundle.sliceTargets[targetIdx % gameBundle.sliceTargets.length];

  // Finger quiz state
  const [fqIdx, setFqIdx] = useState(0);
  const [detectedFingers, setDetectedFingers] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [fqFeedback, setFqFeedback] = useState<string | null>(null);
  const fqItem = gameBundle.mcqs[fqIdx % gameBundle.mcqs.length];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: -100, y: -100, active: false });
  const trailRef = useRef<{ x: number; y: number; life: number }[]>([]);
  const orbsRef = useRef<FallingOrb[]>([]);
  const particlesRef = useRef<SlashParticle[]>([]);
  const targetRef = useRef(target);
  targetRef.current = target;
  const fingerCountRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const rafCamRef = useRef<number | null>(null);

  // Start / Stop Webcam + MediaPipe Hands
  useEffect(() => {
    let cancelled = false;
    let handsInstance: { send: (input: { image: HTMLVideoElement }) => Promise<void>; close?: () => void } | null = null;

    async function bootCamera() {
      if (!cameraOn) {
        setCamStatus('Chế độ Chuột / Cảm ứng (Bật Camera để dùng cử chỉ tay)');
        return;
      }
      setCamStatus('⏳ Đang khởi động Camera & MediaPipe Hands...');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        await loadScriptOnce('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
        if (cancelled) return;

        const HandsCtor = (window as unknown as {
          Hands?: new (opts: { locateFile: (f: string) => string }) => {
            setOptions: (o: Record<string, unknown>) => void;
            onResults: (cb: (r: MediaPipeResults) => void) => void;
            send: (input: { image: HTMLVideoElement }) => Promise<void>;
            close?: () => void;
          };
        }).Hands;

        if (!HandsCtor) {
          throw new Error('Không khởi tạo được MediaPipe Hands');
        }

        const hands = new HandsCtor({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.5,
        });
        hands.onResults((results: MediaPipeResults) => {
          const lm = results.multiHandLandmarks?.[0];
          const canvas = canvasRef.current;
          if (lm && canvas) {
            // Mirror X for natural selfie interaction
            const tip = lm[8];
            pointerRef.current = {
              x: (1 - tip.x) * canvas.width,
              y: tip.y * canvas.height,
              active: true,
            };
            const fingers = countExtendedFingers(lm);
            fingerCountRef.current = fingers;
            setDetectedFingers(fingers);
          } else {
            pointerRef.current.active = false;
            fingerCountRef.current = 0;
            setDetectedFingers(0);
          }
        });
        handsInstance = hands;
        setCamStatus('✅ Camera cử chỉ đã bật — đưa ngón trỏ lên để chém hoặc giơ 1–4 ngón!');

        const pump = async () => {
          if (cancelled) return;
          if (videoRef.current && videoRef.current.readyState >= 2 && handsInstance) {
            try {
              await handsInstance.send({ image: videoRef.current });
            } catch {
              // ignore single-frame errors
            }
          }
          rafCamRef.current = requestAnimationFrame(pump);
        };
        rafCamRef.current = requestAnimationFrame(pump);
      } catch (err) {
        setCamStatus(
          `⚠️ Không mở được webcam (${err instanceof Error ? err.message : 'từ chối quyền'}). Đã chuyển sang chế độ Chuột/Cảm ứng!`
        );
        setCameraOn(false);
      }
    }

    bootCamera();

    return () => {
      cancelled = true;
      if (rafCamRef.current) cancelAnimationFrame(rafCamRef.current);
      if (handsInstance?.close) handsInstance.close();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [cameraOn]);

  // Finger Quiz 1.0s hold-to-lock loop
  useEffect(() => {
    if (mode !== 'fingers' || finished || fqFeedback) return;
    let lockedFinger = 0;
    let holdMs = 0;
    const id = window.setInterval(() => {
      const f = fingerCountRef.current;
      if (f >= 1 && f <= 4) {
        if (f === lockedFinger) {
          holdMs += 100;
        } else {
          lockedFinger = f;
          holdMs = 100;
        }
        setHoldProgress(Math.min(100, (holdMs / 1000) * 100));
        if (holdMs >= 1000) {
          submitFingerChoice(f - 1);
          holdMs = 0;
          setHoldProgress(0);
        }
      } else {
        lockedFinger = 0;
        holdMs = 0;
        setHoldProgress(0);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [mode, finished, fqFeedback, fqIdx]);

  const submitFingerChoice = (optIndex: number) => {
    if (!fqItem || fqFeedback) return;
    const chosen = fqItem.options[optIndex];
    if (!chosen) return;
    const ok = chosen === fqItem.answer;
    if (ok) {
      playSfx('combo');
      if (fqItem.audioText) speakTarget(fqItem.audioText, state.langMode);
      setScore((s) => s + 120);
      setCombo((c) => c + 1);
      setFqFeedback(`✅ Chính xác! ${fqItem.answer}`);
    } else {
      playSfx('wrong');
      setCombo(0);
      setFqFeedback(`❌ Đáp án đúng: ${fqItem.answer}`);
    }
    setTimeout(() => {
      setFqFeedback(null);
      if (fqIdx + 1 >= Math.min(8, gameBundle.mcqs.length)) {
        completeSession(score + (ok ? 120 : 0));
      } else {
        setFqIdx((i) => i + 1);
      }
    }, 1100);
  };

  const completeSession = (finalScore: number) => {
    setFinished(true);
    const stars = finalScore >= 500 ? 3 : finalScore >= 250 ? 2 : 1;
    recordStars(`gesture_${activeLesson.day_key}`, stars);
    awardXP(30 + Math.round(finalScore / 20), 'Võ Đường Cử Chỉ');
    awardGardenResources({ water: 2, sun: 1, coins: 15 + stars * 10 });
    playSfx('victory');
    fireConfetti();
  };

  // 60fps 2D Canvas Game Loop for Hanzi Slice
  useEffect(() => {
    if (mode !== 'slice' || finished) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    orbsRef.current = [];
    particlesRef.current = [];
    trailRef.current = [];
    let spawnTimer = 0;
    let rafId = 0;

    const spawnOrb = () => {
      const t = targetRef.current;
      const pool = gameBundle.sliceTargets;
      const useTarget = Math.random() < 0.45;
      const chosen = useTarget ? t : pool[Math.floor(Math.random() * pool.length)];
      orbsRef.current.push({
        id: Date.now() + Math.random(),
        x: 70 + Math.random() * (canvas.width - 140),
        y: canvas.height + 40,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -(10.5 + Math.random() * 2.6),
        r: 42,
        hanzi: chosen.hanzi,
        pinyin: chosen.pinyin,
        meaning: chosen.meaning,
        isTarget: chosen.hanzi === t.hanzi,
        sliced: false,
      });
    };

    const spawnBurst = (x: number, y: number, color: string) => {
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
        const spd = 2.5 + Math.random() * 5;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color,
          size: 4 + Math.random() * 4,
        });
      }
    };

    const tick = () => {
      // Background dojo gradient
      const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bg.addColorStop(0, '#1c0d0a');
      bg.addColorStop(1, '#3b1510');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle dojo moon
      ctx.beginPath();
      ctx.arc(canvas.width - 90, 80, 44, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
      ctx.fill();

      // Spawn timer
      spawnTimer++;
      if (spawnTimer % 68 === 0) spawnOrb();

      // Pointer blade trail
      if (pointerRef.current.active) {
        trailRef.current.push({ x: pointerRef.current.x, y: pointerRef.current.y, life: 1 });
      }
      trailRef.current.forEach((pt) => {
        pt.life -= 0.08;
      });
      trailRef.current = trailRef.current.filter((pt) => pt.life > 0);

      // Update & draw orbs
      orbsRef.current.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;
        orb.vy += 0.22; // gravity

        // Hit detection against active pointer
        if (!orb.sliced && pointerRef.current.active) {
          const dx = orb.x - pointerRef.current.x;
          const dy = orb.y - pointerRef.current.y;
          if (Math.hypot(dx, dy) < orb.r + 16) {
            orb.sliced = true;
            if (orb.hanzi === targetRef.current.hanzi) {
              playSfx('slash');
              speakTarget(orb.hanzi, state.langMode);
              spawnBurst(orb.x, orb.y, '#fbbf24');
              setScore((s) => {
                const next = s + 100;
                if (next >= 600) completeSession(next);
                return next;
              });
              setCombo((c) => c + 1);
              setTargetIdx((i) => i + 1);
            } else {
              playSfx('wrong');
              spawnBurst(orb.x, orb.y, '#ef4444');
              setCombo(0);
              setLives((lv) => {
                if (lv <= 1) {
                  completeSession(score);
                  return 0;
                }
                return lv - 1;
              });
            }
          }
        }

        if (!orb.sliced) {
          // Glowing Chinese lantern orb
          ctx.save();
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.fillStyle = orb.hanzi === targetRef.current.hanzi ? '#dc2626' : '#7c2d12';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#fde68a';
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 28px "Noto Serif SC", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(orb.hanzi, orb.x, orb.y);
          ctx.restore();
        }
      });
      orbsRef.current = orbsRef.current.filter((o) => !o.sliced && o.y < canvas.height + 90);

      // Draw particles
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life -= 0.03;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);

      // Draw calligraphy blade trail
      if (trailRef.current.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < trailRef.current.length; i++) {
          const a = trailRef.current[i - 1];
          const b = trailRef.current[i];
          ctx.strokeStyle = `rgba(253, 224, 71, ${b.life})`;
          ctx.lineWidth = b.life * 10;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, finished, gameBundle.sliceTargets]);

  const handleCanvasMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (cameraOn) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    pointerRef.current = {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
      active: true,
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#1a0a08] via-[#2b100b] to-[#120707] text-white flex flex-col overflow-y-auto">
      {/* Hidden video feed for MediaPipe */}
      <video ref={videoRef} playsInline muted className="hidden" />

      {/* Top HUD */}
      <div className="px-4 sm:px-8 py-3.5 border-b border-white/10 bg-black/30 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Võ Đường
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setMode('slice');
              setFinished(false);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              mode === 'slice' ? 'bg-amber-500 text-black' : 'bg-white/10 text-white'
            }`}
          >
            ⚔️ Chém Hán Tự 2D
          </button>
          <button
            onClick={() => {
              setMode('fingers');
              setFinished(false);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              mode === 'fingers' ? 'bg-amber-500 text-black' : 'bg-white/10 text-white'
            }`}
          >
            🖐️ Giơ Ngón Chọn Đáp Án
          </button>
        </div>

        <button
          onClick={() => setCameraOn((c) => !c)}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
            cameraOn ? 'bg-emerald-500 text-black' : 'bg-white/15 hover:bg-white/25'
          }`}
        >
          {cameraOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          {cameraOn ? 'Camera Đang Bật' : 'Bật Camera Cử Chỉ'}
        </button>
      </div>

      <div className="text-center py-2 text-xs text-amber-200/90 bg-black/20 flex items-center justify-center gap-2">
        {cameraOn ? <Hand className="w-3.5 h-3.5" /> : <MousePointer2 className="w-3.5 h-3.5" />}
        <span>{camStatus}</span>
      </div>

      {/* Main Stage */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-4 flex flex-col justify-center">
        {finished ? (
          <div className="rounded-3xl bg-white/10 border border-white/15 p-8 text-center space-y-4">
            <div className="text-5xl">🥋</div>
            <h2 className="text-3xl font-black">Hoàn Thành Võ Đường Cử Chỉ!</h2>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-9 h-9 ${
                    n <= (score >= 500 ? 3 : score >= 250 ? 2 : 1)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>
            <div className="text-xl font-black text-amber-300">Điểm: {score}</div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setScore(0);
                  setCombo(0);
                  setLives(3);
                  setFqIdx(0);
                  setFinished(false);
                }}
                className="btn-3d px-6 py-3 rounded-2xl bg-amber-500 text-black font-black text-sm cursor-pointer"
              >
                🔄 Tập Lại
              </button>
              <button
                onClick={closeFullscreenGame}
                className="px-6 py-3 rounded-2xl bg-white/15 font-bold text-sm cursor-pointer"
              >
                Về Trung Tâm
              </button>
            </div>
          </div>
        ) : mode === 'slice' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/10 border border-white/15">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-amber-300 font-bold">
                  🎯 CHÉM CHỮ HÁN CÓ NGHĨA NÀY:
                </div>
                <div className="text-xl sm:text-2xl font-black">
                  "{target?.meaning}" <span className="text-sm text-amber-200">({target?.pinyin})</span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm font-black">
                <span>❤️ {'❤️'.repeat(Math.max(0, lives))}</span>
                <span className="text-amber-300">🔥 {combo}x</span>
                <span className="px-3 py-1 rounded-xl bg-black/40">{score} / 600</span>
              </div>
            </div>

            <canvas
              ref={canvasRef}
              width={860}
              height={460}
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => {
                if (!cameraOn) pointerRef.current.active = false;
              }}
              onTouchMove={handleCanvasMove}
              onTouchEnd={() => {
                if (!cameraOn) pointerRef.current.active = false;
              }}
              className="w-full rounded-3xl border-2 border-amber-400/30 shadow-2xl cursor-crosshair touch-none"
            />
          </div>
        ) : (
          fqItem && (
            <div className="space-y-5">
              <div className="rounded-3xl bg-white/10 border border-white/15 p-6 text-center space-y-2">
                <div className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4" /> Câu {fqIdx + 1} • Giơ 1, 2, 3 hoặc 4 ngón tay giữ 1 giây (hoặc bấm trực tiếp)
                </div>
                <h3 className="text-xl sm:text-2xl font-black">{fqItem.question}</h3>
                {cameraOn && (
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 text-xs font-extrabold">
                    <span>🖐️ Đang nhận diện: {detectedFingers} ngón</span>
                    {holdProgress > 0 && (
                      <span className="text-emerald-300">• Khóa {Math.round(holdProgress)}%</span>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {fqItem.options.map((opt, idx) => {
                  const activeFinger = cameraOn && detectedFingers === idx + 1;
                  return (
                    <button
                      key={opt}
                      onClick={() => submitFingerChoice(idx)}
                      className={`btn-3d p-5 rounded-2xl border-2 text-left flex items-center gap-4 cursor-pointer transition ${
                        activeFinger
                          ? 'bg-amber-500 text-black border-white scale-[1.02]'
                          : 'bg-white/10 border-white/20 hover:bg-white/20'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-black/30 flex items-center justify-center text-xl font-black shrink-0">
                        {idx + 1}☝️
                      </div>
                      <span className="font-extrabold text-base">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {fqFeedback && (
                <div className="text-center text-lg font-black text-amber-300">{fqFeedback}</div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
};
