import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Coffee,
  ExternalLink,
  Globe2,
  MonitorPlay,
  Pause,
  Plane,
  Play,
  Plus,
  Scissors,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';
import { FlightGlobe3D } from './FlightGlobe3D';

interface FlightRoute {
  id: string;
  from: string;
  to: string;
  city: string;
  minutes: number;
  distance: string;
  lat: number;
  lon: number;
  earthUrl: string;
}

const ROUTES: FlightRoute[] = [
  { id: 'PEK', from: 'SGN', to: 'PEK', city: 'Bắc Kinh (北京)', minutes: 25, distance: '3,380 km', lat: 39.9, lon: 116.4, earthUrl: 'https://earth.google.com/web/search/Forbidden+City+Beijing' },
  { id: 'SHA', from: 'SGN', to: 'SHA', city: 'Thượng Hải (上海)', minutes: 35, distance: '2,740 km', lat: 31.2, lon: 121.5, earthUrl: 'https://earth.google.com/web/search/The+Bund+Shanghai' },
  { id: 'TYO', from: 'SGN', to: 'TYO', city: 'Tokyo (東京)', minutes: 30, distance: '4,320 km', lat: 35.7, lon: 139.7, earthUrl: 'https://earth.google.com/web/search/Shibuya+Crossing+Tokyo' },
  { id: 'LON', from: 'SGN', to: 'LON', city: 'London (UK)', minutes: 45, distance: '10,200 km', lat: 51.5, lon: -0.1, earthUrl: 'https://earth.google.com/web/search/Big+Ben+London' },
  { id: 'PAR', from: 'SGN', to: 'PAR', city: 'Paris (France)', minutes: 40, distance: '10,120 km', lat: 48.8, lon: 2.35, earthUrl: 'https://earth.google.com/web/search/Eiffel+Tower+Paris' },
  { id: 'NYC', from: 'SGN', to: 'NYC', city: 'New York (USA)', minutes: 60, distance: '14,280 km', lat: 40.7, lon: -74.0, earthUrl: 'https://earth.google.com/web/search/Times+Square+New+York' },
];

type RoomTheme = 'flight' | 'cafe';
type SkyMood = 'sunset' | 'day' | 'night';
type EmbedLayout = 'window' | 'split' | 'embed';

const QUICK_EMBEDS = [
  { label: '🎵 Lofi Study', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk' },
  { label: '🏮 Nhạc Cổ Tranh', url: 'https://www.youtube.com/watch?v=5qap5aO4i9A' },
  { label: '📖 Hanzii', url: 'https://hanzii.net' },
  { label: '📘 MDBG', url: 'https://www.mdbg.net/chinese/dictionary' },
  { label: '🇬🇧 Cambridge', url: 'https://dictionary.cambridge.org' },
];

function toEmbedUrl(raw: string): string {
  const s = raw.trim();
  if (!s) return '';
  const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`;

  // YouTube playlist
  const plMatch = withProto.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  const ytMatch = withProto.match(
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}${plMatch ? `?list=${plMatch[1]}` : ''}`;
  }
  if (withProto.includes('youtube.com/playlist') && plMatch) {
    return `https://www.youtube.com/embed/videoseries?list=${plMatch[1]}`;
  }
  return withProto;
}

export const FocusStudyRoom: React.FC = () => {
  const {
    closeFullscreenGame,
    awardXP,
    awardGardenResources,
    addPassportStamp,
    addFlightMinutes,
    fireConfetti,
    launchGame,
  } = useLMS();

  const [step, setStep] = useState<'setup' | 'boarding' | 'flying' | 'landed'>('setup');
  const [route, setRoute] = useState<FlightRoute>(ROUTES[0]);
  const [seat, setSeat] = useState('04A');
  const [focusTag, setFocusTag] = useState('Học Từ Vựng');
  const [roomTheme, setRoomTheme] = useState<RoomTheme>('flight');
  const [skyMood, setSkyMood] = useState<SkyMood>('sunset');
  const [embedLayout, setEmbedLayout] = useState<EmbedLayout>('split');
  const [embedInput, setEmbedInput] = useState(
    () => localStorage.getItem('hsk_study_embed_url') || 'https://www.youtube.com/watch?v=jfKfPfyJRdk'
  );
  const [activeEmbedUrl, setActiveEmbedUrl] = useState(
    () => toEmbedUrl(localStorage.getItem('hsk_study_embed_url') || 'https://www.youtube.com/watch?v=jfKfPfyJRdk')
  );
  const [torn, setTorn] = useState(false);

  const applyEmbedUrl = (raw: string) => {
    setEmbedInput(raw);
    localStorage.setItem('hsk_study_embed_url', raw);
    setActiveEmbedUrl(toEmbedUrl(raw));
  };

  // Timer & Ambient
  const [totalSec, setTotalSec] = useState(route.minutes * 60);
  const [secLeft, setSecLeft] = useState(route.minutes * 60);
  const [running, setRunning] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [mixCabin, setMixCabin] = useState(0.5);
  const [mixRain, setMixRain] = useState(0.35);
  const [mixGuzheng, setMixGuzheng] = useState(0.3);
  const [showMixer, setShowMixer] = useState(false);
  const [tasks, setTasks] = useState<{ id: number; text: string; done: boolean }[]>([
    { id: 1, text: 'Hoàn thành 10 từ vựng mới & nghe phát âm', done: false },
    { id: 2, text: 'Luyện nghe chép 3 câu hội thoại', done: false },
  ]);
  const [newTask, setNewTask] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  const selectRoute = (r: FlightRoute) => {
    setRoute(r);
    setTotalSec(r.minutes * 60);
    setSecLeft(r.minutes * 60);
  };

  const handleTearAndTakeoff = () => {
    playSfx('slash');
    setTorn(true);
    setTimeout(() => {
      setStep('flying');
      setRunning(true);
      setTorn(false);
    }, 650);
  };

  // Countdown Timer
  useEffect(() => {
    if (step !== 'flying' || !running) return;
    const id = window.setInterval(() => {
      setSecLeft((s) => {
        if (s <= 1) {
          setStep('landed');
          setRunning(false);
          playSfx('victory');
          fireConfetti();
          awardXP(40 + route.minutes, `Hạ cánh ${route.city}`);
          awardGardenResources({ water: 3, sun: 3, coins: 30 });
          addFlightMinutes(route.minutes);
          addPassportStamp(`FLIGHT-${route.id}`, `Chuyến bay ${route.from}→${route.to}`);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [step, running, route, fireConfetti, awardXP, awardGardenResources, addPassportStamp]);

  // Ambient Cabin / Rain Brown-Noise Generator (100% Free Offline Web Audio)
  useEffect(() => {
    if (!soundOn || step !== 'flying') {
      if (noiseNodeRef.current) {
        try {
          noiseNodeRef.current.disconnect();
        } catch {
          // ignore
        }
        noiseNodeRef.current = null;
      }
      return;
    }

    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= roomTheme === 'flight' ? 0.14 : 0.09;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180 + mixRain * 540;

    const masterGain = ctx.createGain();
    masterGain.gain.value = Math.max(0.05, Math.min(1, mixCabin * 0.7 + mixRain * 0.6));

    src.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);
    src.start();
    noiseNodeRef.current = masterGain;

    let guzhengId: number | null = null;
    if (mixGuzheng > 0.05) {
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      guzhengId = window.setInterval(() => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], ctx.currentTime);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.06 * mixGuzheng, ctx.currentTime + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.7);
      }, 2100);
    }

    return () => {
      if (guzhengId) window.clearInterval(guzhengId);
      try {
        src.stop();
        masterGain.disconnect();
      } catch {
        // ignore
      }
    };
  }, [soundOn, roomTheme, step, mixCabin, mixRain, mixGuzheng]);

  // 60fps Animated Window Canvas (Airplane Clouds/Wing OR Rainy Cozy Café)
  useEffect(() => {
    if (step !== 'flying') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clouds = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: 90 + (i % 5) * 60 + Math.random() * 25,
      r: 36 + Math.random() * 54,
      speed: 0.35 + Math.random() * 0.65,
    }));

    const raindrops = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 10 + Math.random() * 18,
      speed: 3 + Math.random() * 4.5,
    }));

    const bokeh = Array.from({ length: 24 }, () => ({
      x: Math.random() * canvas.width,
      y: 160 + Math.random() * (canvas.height - 180),
      r: 12 + Math.random() * 28,
      color: ['#fbbf24', '#fb7185', '#38bdf8', '#fde68a'][Math.floor(Math.random() * 4)],
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    let rafId = 0;

    const draw = () => {
      t += 0.02;
      const w = canvas.width;
      const h = canvas.height;

      if (roomTheme === 'flight') {
        // Sky gradient
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        if (skyMood === 'sunset') {
          grad.addColorStop(0, '#1e1b4b');
          grad.addColorStop(0.45, '#be185d');
          grad.addColorStop(0.78, '#f97316');
          grad.addColorStop(1, '#fde68a');
        } else if (skyMood === 'day') {
          grad.addColorStop(0, '#0284c7');
          grad.addColorStop(0.6, '#38bdf8');
          grad.addColorStop(1, '#e0f2fe');
        } else {
          grad.addColorStop(0, '#020617');
          grad.addColorStop(0.65, '#0f172a');
          grad.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Stars at night or sun at sunset
        if (skyMood === 'night') {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          for (let i = 0; i < 45; i++) {
            const sx = (i * 97) % w;
            const sy = (i * 53) % (h * 0.6);
            ctx.fillRect(sx, sy, 2, 2);
          }
        } else {
          ctx.beginPath();
          ctx.arc(w * 0.72, skyMood === 'sunset' ? h * 0.64 : h * 0.25, 36, 0, Math.PI * 2);
          ctx.fillStyle = skyMood === 'sunset' ? 'rgba(254, 240, 138, 0.9)' : 'rgba(255,255,255,0.85)';
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 40;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Drifting soft clouds
        clouds.forEach((c) => {
          c.x -= c.speed;
          if (c.x + c.r * 2 < 0) c.x = w + c.r * 2;
          ctx.fillStyle =
            skyMood === 'night'
              ? 'rgba(148, 163, 184, 0.16)'
              : skyMood === 'sunset'
              ? 'rgba(255, 237, 213, 0.48)'
              : 'rgba(255, 255, 255, 0.72)';
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.arc(c.x + c.r * 0.7, c.y + 8, c.r * 0.75, 0, Math.PI * 2);
          ctx.arc(c.x - c.r * 0.65, c.y + 10, c.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        });

        // Subtle Airplane Wing Silhouette + Blinking Beacon
        ctx.save();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(w * 0.05, h * 0.78);
        ctx.lineTo(w * 0.68, h * 0.62);
        ctx.lineTo(w * 0.72, h * 0.65);
        ctx.lineTo(w * 0.12, h * 0.89);
        ctx.closePath();
        ctx.fill();

        // Wingtip beacon flash
        const blink = Math.sin(t * 3.5) > 0.6;
        ctx.beginPath();
        ctx.arc(w * 0.7, h * 0.635, blink ? 7 : 4, 0, Math.PI * 2);
        ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
        ctx.fill();
        ctx.restore();
      } else {
        // Cozy Rainy Café Evening Window
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#1c120d');
        grad.addColorStop(0.6, '#2d1c14');
        grad.addColorStop(1, '#120a07');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Warm city bokeh lights outside the glass
        bokeh.forEach((b) => {
          const pulse = 0.22 + 0.12 * Math.sin(t + b.phase);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        // Rain streaks gliding on window
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = 1.6;
        raindrops.forEach((r) => {
          r.y += r.speed;
          r.x -= 0.7;
          if (r.y > h) {
            r.y = -20;
            r.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - 3, r.y + r.len);
          ctx.stroke();
        });

        // Wooden window muntin bars
        ctx.fillStyle = '#3e2315';
        ctx.fillRect(w / 2 - 5, 0, 10, h);
        ctx.fillRect(0, h * 0.56, w, 10);

        // Steaming warm coffee cup silhouette at bottom-left
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.roundRect(42, h - 78, 54, 48, [4, 4, 14, 14]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2.5;
        for (let s = 0; s < 3; s++) {
          ctx.beginPath();
          ctx.moveTo(56 + s * 13, h - 86);
          ctx.quadraticCurveTo(
            52 + s * 13 + Math.sin(t * 2 + s) * 8,
            h - 106,
            60 + s * 13,
            h - 126
          );
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [step, roomTheme, skyMood]);

  const progress = Math.max(0, Math.min(100, ((totalSec - secLeft) / Math.max(1, totalSec)) * 100));
  const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
  const ss = String(secLeft % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 bg-[#080d1a] text-white flex flex-col overflow-y-auto">
      {/* Top Bar */}
      <div className="px-4 sm:px-8 py-3.5 border-b border-white/10 bg-black/40 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Phòng Tự Học
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRoomTheme('flight')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
              roomTheme === 'flight' ? 'bg-sky-500 text-black' : 'bg-white/10'
            }`}
          >
            <Plane className="w-3.5 h-3.5" /> Cửa Sổ Máy Bay (Focus Flight)
          </button>
          <button
            onClick={() => setRoomTheme('cafe')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
              roomTheme === 'cafe' ? 'bg-amber-500 text-black' : 'bg-white/10'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" /> Cửa Sổ Quán Cà Phê
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMixer((m) => !m)}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            🎛️ Mixer
          </button>
          <button
            onClick={() => setSoundOn((s) => !s)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              soundOn ? 'bg-emerald-500 text-black' : 'bg-white/10'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {soundOn ? 'Âm Thanh Bật' : 'Bật Âm Thanh'}
          </button>
        </div>
      </div>

      {showMixer && (
        <div className="bg-black/60 border-b border-white/10 px-6 py-3 flex flex-wrap items-center justify-center gap-6 text-xs font-bold">
          <label className="flex items-center gap-2">
            ✈️ Cabin
            <input type="range" min={0} max={1} step={0.05} value={mixCabin} onChange={(e) => setMixCabin(Number(e.target.value))} className="w-24" />
          </label>
          <label className="flex items-center gap-2">
            🌧️ Mưa rơi
            <input type="range" min={0} max={1} step={0.05} value={mixRain} onChange={(e) => setMixRain(Number(e.target.value))} className="w-24" />
          </label>
          <label className="flex items-center gap-2">
            🏮 Cổ Tranh
            <input type="range" min={0} max={1} step={0.05} value={mixGuzheng} onChange={(e) => setMixGuzheng(Number(e.target.value))} className="w-24" />
          </label>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col justify-center">
        {step === 'setup' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Destination Picker */}
            <div className="lg:col-span-7 rounded-3xl bg-white/8 border border-white/15 p-5 space-y-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                  BƯỚC 1 • CHỌN ĐIỂM ĐẾN TRÊN ĐỊA CẦU 3D
                </span>
                <h2 className="text-2xl font-black mt-1">Bạn muốn bay tới đâu để tự học? ✈️</h2>
              </div>

              <FlightGlobe3D destLat={route.lat} destLon={route.lon} destLabel={route.city} />

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {ROUTES.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => selectRoute(r)}
                    className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                      route.id === r.id
                        ? 'bg-sky-500/20 border-sky-400 shadow-lg'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-lg font-black">
                      {r.from} → {r.to}
                    </div>
                    <div className="text-xs font-bold text-white/85">{r.city}</div>
                    <div className="text-[11px] text-sky-300 mt-1">⏱️ {r.minutes} phút • {r.distance}</div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {['Học Từ Vựng', 'Luyện Nghe', 'Đọc Hiểu', 'Viết Chữ Hán', 'IELTS Writing'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setFocusTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      focusTag === tag ? 'bg-amber-400 text-black' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Cabin Seat Map */}
            <div className="lg:col-span-5 rounded-3xl bg-white/8 border border-white/15 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-amber-300">
                  BƯỚC 2 • CHỌN GHẾ NGỒI ({seat})
                </span>
                <span className="text-[11px] text-white/60">Cửa sổ: A & F</span>
              </div>

              <div className="bg-slate-950/70 rounded-3xl p-4 border border-white/10 space-y-2">
                {['01', '02', '03', '04', '05'].map((row) => (
                  <div key={row} className="grid grid-cols-5 gap-2 items-center text-center">
                    {['A', 'C'].map((col) => {
                      const code = `${row}${col}`;
                      return (
                        <button
                          key={code}
                          onClick={() => setSeat(code)}
                          className={`py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                            seat === code
                              ? 'bg-sky-400 text-black scale-105'
                              : 'bg-white/10 hover:bg-white/20 text-white/80'
                          }`}
                        >
                          {code}
                        </button>
                      );
                    })}
                    <span className="text-[11px] text-white/40 font-bold">{row}</span>
                    {['D', 'F'].map((col) => {
                      const code = `${row}${col}`;
                      return (
                        <button
                          key={code}
                          onClick={() => setSeat(code)}
                          className={`py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                            seat === code
                              ? 'bg-sky-400 text-black scale-105'
                              : 'bg-white/10 hover:bg-white/20 text-white/80'
                          }`}
                        >
                          {code}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <button
                onClick={() => setStep('boarding')}
                className="btn-3d w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 text-black font-black text-sm cursor-pointer"
              >
                🎫 Check-in & Lấy Vé Máy Bay
              </button>
            </div>
          </div>
        )}

        {step === 'boarding' && (
          <div className="max-w-md mx-auto w-full space-y-5 text-center">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
              BOARDING PASS READY • XÉ VÉ ĐỂ CẤT CÁNH
            </div>
            <div className="relative">
              <div className="rounded-t-3xl bg-white text-slate-900 p-6 text-left shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-black">{route.from}</div>
                    <div className="text-xs text-slate-500">Ho Chi Minh</div>
                  </div>
                  <div className="text-center">
                    <Plane className="w-6 h-6 mx-auto text-indigo-600" />
                    <div className="text-xs font-extrabold text-indigo-600">{route.minutes}m</div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black">{route.to}</div>
                    <div className="text-xs text-slate-500">{route.city}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs">
                  <div>
                    <div className="text-slate-400">GHẾ</div>
                    <div className="font-black text-base">{seat}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">CHẾ ĐỘ</div>
                    <div className="font-extrabold">{focusTag}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400">QUÃNG ĐƯỜNG</div>
                    <div className="font-extrabold">{route.distance}</div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                <motion.div
                  animate={torn ? { y: 42, rotate: -7, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.45 }}
                  className="rounded-b-3xl bg-slate-100 text-slate-900 px-6 py-4 border-t-2 border-dashed border-slate-400 flex items-center justify-between"
                >
                  <div className="h-8 flex-1 bg-[repeating-linear-gradient(90deg,#0f172a_0_3px,transparent_3px_6px)] opacity-80 rounded" />
                </motion.div>
              </AnimatePresence>
            </div>

            <button
              onClick={handleTearAndTakeoff}
              className="btn-3d w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Scissors className="w-5 h-5" /> Xé Vé & Cất Cánh Ngay ✈️
            </button>
          </div>
        )}

        {step === 'flying' && (
          <div className="space-y-4">
            {/* View Mode Bar: Window Only / Split / Full Embed */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white/8 border border-white/10 rounded-2xl px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'split' as const, label: '◫ Cửa sổ + YouTube/Web' },
                  { id: 'window' as const, label: '🪟 Chỉ Cửa sổ' },
                  { id: 'embed' as const, label: '📺 Mở rộng YouTube/Web' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setEmbedLayout(m.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                      embedLayout === m.id ? 'bg-sky-400 text-black' : 'bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_EMBEDS.map((q) => (
                  <button
                    key={q.label}
                    onClick={() => {
                      applyEmbedUrl(q.url);
                      if (embedLayout === 'window') setEmbedLayout('split');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold cursor-pointer"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: Airplane / Café Window Frame (shown in window & split) */}
              {embedLayout !== 'embed' && (
                <div className={`${embedLayout === 'window' ? 'lg:col-span-7' : 'lg:col-span-5'} flex flex-col items-center gap-3`}>
                  <div
                    className={`relative w-full overflow-hidden shadow-2xl border-[12px] ${
                      roomTheme === 'flight'
                        ? 'rounded-[76px] border-slate-800 bg-slate-900'
                        : 'rounded-3xl border-[#3e2315] bg-[#23130b]'
                    }`}
                  >
                    <canvas ref={canvasRef} width={680} height={420} className="w-full block" />
                    {roomTheme === 'flight' && (
                      <div className="absolute top-3 right-4 flex gap-1">
                        {(['sunset', 'day', 'night'] as SkyMood[]).map((m) => (
                          <button
                            key={m}
                            onClick={() => setSkyMood(m)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md cursor-pointer ${
                              skyMood === m ? 'bg-white text-black' : 'bg-black/45 text-white'
                            }`}
                          >
                            {m === 'sunset' ? '🌅' : m === 'day' ? '☀️' : '🌌'}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Flight Radar Progress Bar */}
                  <div className="w-full rounded-2xl bg-white/8 border border-white/10 p-3 space-y-1.5">
                    <div className="flex justify-between text-[11px] font-extrabold">
                      <span>{route.from}</span>
                      <span className="text-sky-300">
                        ✈️ {seat} • {focusTag} • {Math.round(progress)}%
                      </span>
                      <span>{route.to}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-400 to-amber-400 transition-all"
                        style={{ width: `${Math.max(4, progress)}%` }}
                      />
                    </div>
                  </div>

                  {/* Compact Timer under window in split mode */}
                  <div className="w-full rounded-2xl bg-white/10 border border-white/15 p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-sky-300">THỜI GIAN CÒN LẠI</div>
                      <div className="text-3xl font-black tabular-nums">
                        {mm}:{ss}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setRunning((r) => !r)}
                        className="btn-3d px-4 py-2 rounded-xl bg-sky-400 text-black font-black text-xs flex items-center gap-1 cursor-pointer"
                      >
                        {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {running ? 'Dừng' : 'Chạy'}
                      </button>
                      <button
                        onClick={() => {
                          setStep('landed');
                          setRunning(false);
                          playSfx('victory');
                          fireConfetti();
                          awardXP(30, `Hoàn thành phiên học ${route.to}`);
                          awardGardenResources({ water: 2, sun: 2, coins: 20 });
                          addPassportStamp(`FLIGHT-${route.id}`, `Chuyến bay ${route.from}→${route.to}`);
                        }}
                        className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-extrabold text-xs cursor-pointer"
                      >
                        🛬 Hạ cánh
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Right: Embedded YouTube / Any Study Web + Checklist */}
              <div className={`${embedLayout === 'embed' ? 'lg:col-span-12' : embedLayout === 'window' ? 'lg:col-span-5' : 'lg:col-span-7'} space-y-4`}>
                {embedLayout !== 'window' && (
                  <div className="rounded-3xl bg-white/8 border border-white/15 p-4 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <MonitorPlay className="w-4 h-4 text-sky-300 shrink-0" />
                      <input
                        type="text"
                        value={embedInput}
                        onChange={(e) => setEmbedInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') applyEmbedUrl(embedInput);
                        }}
                        placeholder="Dán link YouTube (tự đổi sang trình phát) hoặc link web học tập bất kỳ..."
                        className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl bg-black/40 border border-white/15 text-xs outline-none focus:border-sky-400"
                      />
                      <button
                        onClick={() => applyEmbedUrl(embedInput)}
                        className="px-3.5 py-1.5 rounded-xl bg-sky-400 text-black text-xs font-black cursor-pointer"
                      >
                        Mở ngay
                      </button>
                      {activeEmbedUrl && (
                        <a
                          href={embedInput.startsWith('http') ? embedInput : `https://${embedInput}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs"
                          title="Mở ở tab mới (nếu web chặn nhúng iframe)"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    <div className={`relative w-full rounded-2xl overflow-hidden bg-black border border-white/10 ${embedLayout === 'embed' ? 'h-[62vh]' : 'h-[320px] sm:h-[360px]'}`}>
                      {activeEmbedUrl ? (
                        <iframe
                          key={activeEmbedUrl}
                          src={activeEmbedUrl}
                          title="Màn hình học tập nhúng"
                          referrerPolicy="strict-origin-when-cross-origin"
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-white/50">
                          Dán link YouTube hoặc trang web học tập phía trên để hiển thị tại đây.
                        </div>
                      )}
                    </div>
                    <p className="text-[11px] text-white/50">
                      💡 Hỗ trợ tự động YouTube video/live/shorts/playlist & hầu hết web từ điển/tài liệu. Nếu 1 số trang web chặn nhúng iframe, bấm nút ↗ góc phải để mở nhanh tab mới.
                    </p>
                  </div>
                )}

                <div className="rounded-3xl bg-white/8 border border-white/15 p-4 space-y-3">
                  <h4 className="font-extrabold text-sm">📝 Mục tiêu trong chuyến bay này</h4>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {tasks.map((tk) => (
                      <button
                        key={tk.id}
                        onClick={() =>
                          setTasks((arr) =>
                            arr.map((x) => (x.id === tk.id ? { ...x, done: !x.done } : x))
                          )
                        }
                        className={`w-full flex items-center gap-2 text-left text-xs p-2 rounded-xl border cursor-pointer ${
                          tk.done
                            ? 'bg-emerald-500/15 border-emerald-500/30 line-through text-white/50'
                            : 'bg-white/5 border-white/10'
                        }`}
                      >
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${tk.done ? 'text-emerald-400' : 'text-white/30'}`} />
                        <span>{tk.text}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newTask.trim()) {
                          setTasks((t) => [...t, { id: Date.now(), text: newTask.trim(), done: false }]);
                          setNewTask('');
                        }
                      }}
                      placeholder="Thêm mục tiêu..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-black/30 border border-white/15 text-xs outline-none"
                    />
                    <button
                      onClick={() => {
                        if (!newTask.trim()) return;
                        setTasks((t) => [...t, { id: Date.now(), text: newTask.trim(), done: false }]);
                        setNewTask('');
                      }}
                      className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'landed' && (
          <div className="max-w-lg mx-auto rounded-3xl bg-white/10 border border-white/15 p-8 text-center space-y-4">
            <div className="text-5xl">🛬🎉</div>
            <h2 className="text-3xl font-black">Đã Hạ Cánh Tại {route.city}!</h2>
            <p className="text-sm text-white/80">
              Bạn đã hoàn thành phiên tự học cực chất, nhận thêm XP, Nước/Nắng cho Vườn 3D và dấu Hộ Chiếu mới!
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={route.earthUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-3d px-5 py-3 rounded-2xl bg-emerald-400 text-black font-black text-xs flex items-center gap-1.5"
              >
                <Globe2 className="w-4 h-4" /> Bay Google Earth 3D Khám Phá
              </a>
              <button
                onClick={() => launchGame('worldexplorer')}
                className="px-5 py-3 rounded-2xl bg-sky-500 text-black font-black text-xs cursor-pointer"
              >
                🌍 Vào Buổi Học Khám Phá Thế Giới
              </button>
              <button
                onClick={() => setStep('setup')}
                className="px-5 py-3 rounded-2xl bg-white/15 font-bold text-xs cursor-pointer"
              >
                ✈️ Bay Chuyến Mới
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
