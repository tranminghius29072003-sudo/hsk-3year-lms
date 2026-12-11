import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flame, Shield, Star, Swords, Users } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { playSfx } from '../../utils/sfx';
import { speakTarget } from '../../utils/speech';

import type { WeaponId } from '../../types/lms';

const WEAPONS: { id: WeaponId; name: string; bonus: number; cost: number; color: string; emoji: string }[] = [
  { id: 'bamboo', name: 'Kiếm Trúc Xanh', bonus: 0, cost: 0, color: '#38bdf8', emoji: '🎋' },
  { id: 'jade', name: 'Bút Ngọc Hoàng Gia', bonus: 8, cost: 60, color: '#34d399', emoji: '🖌️' },
  { id: 'dragon', name: 'Long Đao Hán Ngữ', bonus: 18, cost: 140, color: '#f59e0b', emoji: '🐉' },
];

type BattleMode = 'pve' | 'pvp';

interface Projectile {
  x: number;
  y: number;
  vx: number;
  color: string;
  label: string;
  isUlt?: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
}

export const BattleArena: React.FC = () => {
  const {
    state,
    activeLesson,
    gameBundle,
    closeFullscreenGame,
    awardXP,
    awardGardenResources,
    recordStars,
    recordQuizWrong,
    buyOrEquipWeapon,
    fireConfetti,
  } = useLMS();

  const currentWeapon = WEAPONS.find((w) => w.id === state.equippedWeapon) || WEAPONS[0];
  const [showArmory, setShowArmory] = useState(false);

  const boss = gameBundle.bossProfile;
  const [mode, setMode] = useState<BattleMode>('pve');
  const [p1Hp, setP1Hp] = useState(100);
  const [p2Hp, setP2Hp] = useState(boss.maxHp);
  const [ultCharge, setUltCharge] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [battleLog, setBattleLog] = useState<string>(`🏯 ${boss.name}: "${boss.taunt_cn}" (${boss.taunt_vn})`);
  const [winner, setWinner] = useState<null | 'p1' | 'p2'>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const projRef = useRef<Projectile[]>([]);
  const textsRef = useRef<FloatingText[]>([]);
  const shakeRef = useRef(0);
  const p1HitRef = useRef(0);
  const p2HitRef = useRef(0);

  const currentQ = gameBundle.mcqs[qIdx % gameBundle.mcqs.length];
  const maxP2Hp = mode === 'pve' ? boss.maxHp : 100;

  // 60fps Atmospheric Moonlit Chinese Courtyard 2D Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const petals: Petal[] = Array.from({ length: 24 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: -0.6 - Math.random() * 0.8,
      vy: 0.7 + Math.random() * 0.9,
      size: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    let rafId = 0;

    const drawCharacter = (
      x: number,
      y: number,
      color: string,
      emoji: string,
      label: string,
      hitFlash: number
    ) => {
      const bob = Math.sin(t * 0.07) * 5;
      ctx.save();
      ctx.translate(x, y + bob);
      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 44, 38, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Aura ring
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fillStyle = hitFlash > 0 ? 'rgba(255,255,255,0.85)' : color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 22;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fde68a';
      ctx.stroke();

      ctx.font = '38px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emoji, 0, 2);

      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(label, 0, -54);
      ctx.restore();
    };

    const render = () => {
      t++;
      ctx.save();
      if (shakeRef.current > 0) {
        ctx.translate((Math.random() - 0.5) * shakeRef.current, (Math.random() - 0.5) * shakeRef.current);
        shakeRef.current *= 0.86;
        if (shakeRef.current < 0.5) shakeRef.current = 0;
      }

      // Midnight sky
      const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
      sky.addColorStop(0, '#0f1029');
      sky.addColorStop(0.65, '#1e1b4b');
      sky.addColorStop(1, '#31102e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Glowing full moon
      ctx.beginPath();
      ctx.arc(canvas.width * 0.5, 76, 46, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 35;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Pagoda courtyard floor
      ctx.fillStyle = '#180c1f';
      ctx.fillRect(0, canvas.height - 64, canvas.width, 64);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 64);
      ctx.lineTo(canvas.width, canvas.height - 64);
      ctx.stroke();

      // Drifting cherry/plum blossoms
      petals.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 0.03;
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.y > canvas.height + 10) p.y = -10;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Draw Hero (left) & Boss / P2 (right)
      drawCharacter(150, canvas.height - 115, '#2563eb', '🥷', 'Kiếm Khách (P1)', p1HitRef.current);
      drawCharacter(
        canvas.width - 150,
        canvas.height - 115,
        boss.accentColor,
        mode === 'pve' ? '👹' : '⚔️',
        mode === 'pve' ? boss.name : 'Đối Thủ (P2)',
        p2HitRef.current
      );
      if (p1HitRef.current > 0) p1HitRef.current--;
      if (p2HitRef.current > 0) p2HitRef.current--;

      // Projectiles
      projRef.current.forEach((pr) => {
        pr.x += pr.vx;
        ctx.save();
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.isUlt ? 26 : 16, 0, Math.PI * 2);
        ctx.fillStyle = pr.color;
        ctx.shadowColor = pr.color;
        ctx.shadowBlur = 24;
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = pr.isUlt ? 'bold 22px "Noto Serif SC", serif' : 'bold 16px "Noto Serif SC", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pr.label, pr.x, pr.y);
        ctx.restore();
      });
      projRef.current = projRef.current.filter((pr) => pr.x > 110 && pr.x < canvas.width - 110);

      // Floating damage texts
      textsRef.current.forEach((ft) => {
        ft.y += ft.vy;
        ft.life -= 0.022;
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.font = '900 24px Inter, sans-serif';
        ctx.fillStyle = ft.color;
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });
      textsRef.current = textsRef.current.filter((ft) => ft.life > 0);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [boss.accentColor, boss.name, mode]);

  const fireAttack = (attacker: 'p1' | 'p2', dmg: number, isUlt = false) => {
    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : 840;
    const h = canvas ? canvas.height : 260;

    if (attacker === 'p1') {
      playSfx(isUlt ? 'combo' : 'slash');
      projRef.current.push({
        x: 190,
        y: h - 115,
        vx: 14,
        color: isUlt ? '#f59e0b' : currentWeapon.color,
        label: isUlt ? '绝' : '斩',
        isUlt,
      });
      setTimeout(() => {
        playSfx('hit');
        shakeRef.current = isUlt ? 16 : 9;
        p2HitRef.current = 8;
        textsRef.current.push({
          x: w - 150,
          y: h - 165,
          vy: -1.4,
          text: `-${dmg}${isUlt ? ' CRIT!' : ''}`,
          color: isUlt ? '#fde047' : '#f87171',
          life: 1,
        });
      }, 280);
    } else {
      playSfx('hit');
      projRef.current.push({
        x: w - 190,
        y: h - 115,
        vx: -14,
        color: '#f43f5e',
        label: '破',
      });
      setTimeout(() => {
        shakeRef.current = 10;
        p1HitRef.current = 8;
        textsRef.current.push({
          x: 150,
          y: h - 165,
          vy: -1.4,
          text: `-${dmg}`,
          color: '#fb7185',
          life: 1,
        });
      }, 280);
    }
  };

  const handleAnswer = (player: 'p1' | 'p2', opt: string) => {
    if (winner || !currentQ) return;
    const isCorrect = opt === currentQ.answer;

    if (isCorrect) {
      if (currentQ.audioText) speakTarget(currentQ.audioText, state.langMode);
      const dmg = player === 'p1' ? 28 + currentWeapon.bonus : 25;
      fireAttack(player, dmg);
      if (player === 'p1') {
        setUltCharge((u) => Math.min(100, u + 35));
        setP2Hp((hp) => {
          const next = Math.max(0, hp - dmg);
          if (next === 0) finishBattle('p1');
          return next;
        });
        setBattleLog(`⚔️ P1 tung chiêu chuẩn xác! Gây ${dmg} sát thương!`);
      } else {
        setP1Hp((hp) => {
          const next = Math.max(0, hp - dmg);
          if (next === 0) finishBattle('p2');
          return next;
        });
        setBattleLog(`🔥 P2 phản công chính xác! Gây ${dmg} sát thương!`);
      }
      setQIdx((i) => i + 1);
    } else {
      playSfx('wrong');
      recordQuizWrong(activeLesson.day_key, currentQ.question, currentQ.id, {
        question: currentQ.question,
        options: currentQ.options,
        answer: currentQ.answer,
        explanation: currentQ.explanation,
        audioText: currentQ.audioText,
      });
      if (mode === 'pve') {
        const bossDmg = 20;
        fireAttack('p2', bossDmg);
        setP1Hp((hp) => {
          const next = Math.max(0, hp - bossDmg);
          if (next === 0) finishBattle('p2');
          return next;
        });
        setBattleLog(`💥 Sai rồi! ${boss.name} phản đòn -${bossDmg} HP! Đáp án: ${currentQ.answer}`);
        setQIdx((i) => i + 1);
      } else {
        setBattleLog(`❌ ${player.toUpperCase()} chọn nhầm! Cơ hội thuộc về đối thủ!`);
      }
    }
  };

  const triggerUltimate = () => {
    if (ultCharge < 100 || winner) return;
    setUltCharge(0);
    const dmg = 55;
    fireAttack('p1', dmg, true);
    setP2Hp((hp) => {
      const next = Math.max(0, hp - dmg);
      if (next === 0) finishBattle('p1');
      return next;
    });
    setBattleLog(`🐉 TUYỆT KỸ HÁN NGỮ! Giáng ${dmg} sát thương chí mạng!`);
  };

  const finishBattle = (who: 'p1' | 'p2') => {
    setWinner(who);
    if (who === 'p1') {
      const stars = p1Hp >= 80 ? 3 : p1Hp >= 45 ? 2 : 1;
      recordStars(`battle_${activeLesson.day_key}`, stars);
      awardXP(45 + stars * 10, 'Thắng Boss HSK');
      awardGardenResources({ water: 2, sun: 2, seeds: 1, coins: 30 });
      playSfx('victory');
      fireConfetti();
    } else {
      playSfx('wrong');
    }
  };

  // Local 2P Keyboard shortcuts: P1 (A/S/D/F), P2 (J/K/L/;)
  useEffect(() => {
    if (mode !== 'pvp' || winner || !currentQ) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const p1Map: Record<string, number> = { a: 0, s: 1, d: 2, f: 3 };
      const p2Map: Record<string, number> = { j: 0, k: 1, l: 2, ';': 3 };
      if (k in p1Map && currentQ.options[p1Map[k]]) handleAnswer('p1', currentQ.options[p1Map[k]]);
      if (k in p2Map && currentQ.options[p2Map[k]]) handleAnswer('p2', currentQ.options[p2Map[k]]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, winner, currentQ, qIdx]);

  const reset = (nextMode: BattleMode = mode) => {
    setMode(nextMode);
    setP1Hp(100);
    setP2Hp(nextMode === 'pve' ? boss.maxHp : 100);
    setUltCharge(0);
    setQIdx(0);
    setWinner(null);
    setBattleLog(
      nextMode === 'pve'
        ? `🏯 ${boss.name}: "${boss.taunt_cn}" (${boss.taunt_vn})`
        : '⚔️ Chế độ 2 Người (P1: phím A/S/D/F • P2: phím J/K/L/;)'
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0d0a1f] text-white flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="px-4 sm:px-8 py-3.5 border-b border-white/10 bg-black/35 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Đấu Trường
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => reset('pve')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
              mode === 'pve' ? 'bg-rose-600 text-white' : 'bg-white/10'
            }`}
          >
            <Swords className="w-3.5 h-3.5" /> Đấu Boss HSK
          </button>
          <button
            onClick={() => reset('pvp')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
              mode === 'pvp' ? 'bg-indigo-600 text-white' : 'bg-white/10'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 2P Chung Máy
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowArmory((a) => !a)}
            className="px-3 py-1.5 rounded-xl bg-amber-400 text-black text-xs font-black cursor-pointer"
          >
            {currentWeapon.emoji} Vũ Khí (+{currentWeapon.bonus} DMG) • 🪙{state.garden.coins}
          </button>
          <span className="text-xs font-bold text-amber-300 hidden sm:inline">{activeLesson.day_key}</span>
        </div>
      </div>

      {showArmory && (
        <div className="bg-black/75 border-b border-amber-400/25 px-4 py-3 flex flex-wrap items-center justify-center gap-3">
          {WEAPONS.map((w) => {
            const owned = state.ownedWeapons.includes(w.id);
            const active = state.equippedWeapon === w.id;
            return (
              <button
                key={w.id}
                onClick={() => buyOrEquipWeapon(w.id, w.cost)}
                className={`px-3.5 py-2 rounded-2xl border text-xs font-extrabold cursor-pointer transition ${
                  active
                    ? 'bg-amber-400 text-black border-white'
                    : owned
                    ? 'bg-white/15 border-white/25 hover:bg-white/25'
                    : 'bg-white/5 border-white/15 hover:border-amber-400'
                }`}
              >
                {w.emoji} {w.name} (+{w.bonus} DMG) • {active ? 'Đang dùng' : owned ? 'Trang bị' : `${w.cost}🪙`}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-4 space-y-4">
        {/* HP Bars */}
        <div className="grid grid-cols-2 gap-4 items-center">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-extrabold">
              <span className="text-sky-300">🥷 Kiếm Khách (P1)</span>
              <span>{p1Hp} / 100 HP</span>
            </div>
            <div className="h-3.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-blue-600 transition-all duration-300"
                style={{ width: `${p1Hp}%` }}
              />
            </div>
            {mode === 'pve' && (
              <div className="flex items-center gap-2 pt-1">
                <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${ultCharge}%` }}
                  />
                </div>
                <button
                  disabled={ultCharge < 100 || !!winner}
                  onClick={triggerUltimate}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
                    ultCharge >= 100
                      ? 'bg-amber-400 text-black animate-pulse'
                      : 'bg-white/10 text-white/40 cursor-not-allowed'
                  }`}
                >
                  <Flame className="w-3 h-3 inline mr-0.5" /> Tuyệt Kỹ {ultCharge}%
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-extrabold">
              <span className="text-rose-300">
                {mode === 'pve' ? `👹 ${boss.name}` : '⚔️ Đối Thủ (P2)'}
              </span>
              <span>
                {p2Hp} / {maxP2Hp} HP
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-red-700 transition-all duration-300"
                style={{ width: `${(p2Hp / maxP2Hp) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2D Action Canvas Stage */}
        <canvas
          ref={canvasRef}
          width={860}
          height={250}
          className="w-full rounded-3xl border border-amber-300/25 shadow-2xl"
        />

        {/* Battle Log */}
        <div className="text-center text-xs sm:text-sm font-bold text-amber-200 bg-white/5 border border-white/10 rounded-xl py-2 px-4">
          {battleLog}
        </div>

        {/* Winner or Question Controls */}
        {winner ? (
          <div className="rounded-3xl bg-white/10 border border-white/15 p-6 text-center space-y-4">
            <div className="text-5xl">{winner === 'p1' ? '🏆' : '💀'}</div>
            <h2 className="text-2xl font-black">
              {winner === 'p1'
                ? mode === 'pve'
                  ? `Chiến Thắng ${boss.name}!`
                  : 'Người Chơi 1 Chiến Thắng!'
                : mode === 'pve'
                ? 'Bạn đã gục ngã — Thử lại nào!'
                : 'Người Chơi 2 Chiến Thắng!'}
            </h2>
            {winner === 'p1' && (
              <div className="flex justify-center gap-1.5">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-8 h-8 ${
                      n <= (p1Hp >= 80 ? 3 : p1Hp >= 45 ? 2 : 1)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-white/20'
                    }`}
                  />
                ))}
              </div>
            )}
            <div className="flex justify-center gap-3">
              <button
                onClick={() => reset(mode)}
                className="btn-3d px-6 py-2.5 rounded-2xl bg-amber-500 text-black font-black text-sm cursor-pointer"
              >
                ⚔️ Tái Đấu
              </button>
              <button
                onClick={closeFullscreenGame}
                className="px-6 py-2.5 rounded-2xl bg-white/15 font-bold text-sm cursor-pointer"
              >
                Về Trung Tâm
              </button>
            </div>
          </div>
        ) : (
          currentQ && (
            <div className="rounded-3xl bg-white/10 border border-white/15 p-5 space-y-4">
              <div className="text-center">
                <span className="text-[11px] font-extrabold uppercase text-amber-300">
                  <Shield className="w-3.5 h-3.5 inline mr-1" />
                  {mode === 'pvp'
                    ? 'Ai bấm đúng trước sẽ tấn công! (P1: A/S/D/F • P2: J/K/L/;)'
                    : 'Trả lời đúng để tung kiếm khí!'}
                </span>
                <h3 className="text-lg sm:text-xl font-black mt-1">{currentQ.question}</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, idx) => {
                  const p1Keys = ['A', 'S', 'D', 'F'];
                  const p2Keys = ['J', 'K', 'L', ';'];
                  return (
                    <button
                      key={opt}
                      onClick={() => handleAnswer('p1', opt)}
                      className="btn-3d px-4 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-800 border border-white/20 text-left font-extrabold text-sm sm:text-base flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>{opt}</span>
                      {mode === 'pvp' && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-amber-200 shrink-0">
                          P1:{p1Keys[idx]} / P2:{p2Keys[idx]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};
