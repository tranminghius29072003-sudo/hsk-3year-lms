import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import type {
  DailyScheduleItem,
  FullscreenGameId,
  GameBundle,
  GardenState,
  LMSState,
  LangMode,
  LessonJSON,
  MainTab,
  MistakeEntry,
  ThemeId,
  VocabItem,
  WeaponId,
} from '../types/lms';
import { SAMPLE_DAY1_JSON } from '../data/sampleDay1';
import { SAMPLE_EN_DAY1_JSON } from '../data/sampleEnglishDay1';
import { createInitialGarden } from '../data/gardenCatalog';
import { buildGameBundle, parseNotebookJSON } from '../utils/jsonEngine';
import { expandDailySchedule, loadInitialState, persistState, postToGoogleSheet } from '../utils/storage';
import { playSfx, setSfxEnabled } from '../utils/sfx';

export interface ToastNotice {
  id: number;
  text: string;
  tone?: 'xp' | 'success' | 'info' | 'error';
}

interface LMSContextValue {
  state: LMSState;
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  activeFullscreenGame: FullscreenGameId;
  launchGame: (game: FullscreenGameId) => void;
  closeFullscreenGame: () => void;
  dailySchedule: DailyScheduleItem[];
  activeDayItem: DailyScheduleItem;
  activeLesson: LessonJSON;
  gameBundle: GameBundle;
  toasts: ToastNotice[];
  notify: (text: string, tone?: ToastNotice['tone']) => void;
  setTheme: (theme: ThemeId) => void;
  setLangMode: (mode: LangMode) => void;
  addPassportStamp: (stampId: string, label: string) => void;
  toggleSfx: () => void;
  setActiveDayKey: (dayKey: string) => void;
  openDayInClassroom: (dayKey: string) => void;
  openPromptForDay: (dayKey: string) => void;
  promptTargetDayKey: string;
  setPromptTargetDayKey: (dk: string) => void;
  awardXP: (amount: number, reason?: string) => void;
  awardGardenResources: (delta: Partial<Pick<GardenState, 'water' | 'sun' | 'seeds' | 'coins'>>) => void;
  updateGarden: (updater: (prev: GardenState) => GardenState) => void;
  recordStars: (key: string, stars: number) => void;
  markDayStatus: (dayKey: string, status: 'Hoàn thành' | 'Chưa học') => Promise<void>;
  ingestJSON: (raw: string) => Promise<{ ok: boolean; message: string }>;
  saveLessonNote: (dayKey: string, notes: string) => void;
  addVocabItem: (item: VocabItem) => void;
  rateSRS: (vocabId: string, newBox: number) => void;
  recordQuizWrong: (dayKey: string, question: string, qId?: string, mistake?: Omit<MistakeEntry, 'id' | 'dayKey'>) => void;
  clearMistake: (id: string) => void;
  addFlightMinutes: (mins: number) => void;
  buyOrEquipWeapon: (weapon: WeaponId, cost: number) => void;
  setGasUrl: (url: string) => void;
  syncFromGoogleSheet: (silent?: boolean) => Promise<void>;
  exportFullBackup: () => void;
  importFullBackup: (rawJson: string) => boolean;
  deleteSelectedDays: (dayKeys: string[]) => Promise<void>;
  resetAllToDay0: () => Promise<void>;
  fireConfetti: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
  agentOpen: boolean;
  setAgentOpen: (v: boolean) => void;
  agentQuery: string;
  inspectHanziInAgent: (word: string) => void;
}

const LMSContext = createContext<LMSContextValue | null>(null);

export const LMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LMSState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [activeFullscreenGame, setActiveFullscreenGame] = useState<FullscreenGameId>(null);
  const [promptTargetDayKey, setPromptTargetDayKey] = useState<string>(state.activeDayKey);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentQuery, setAgentQuery] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    setSfxEnabled(state.sfxEnabled);
    persistState(state);
  }, [state]);

  const notify = useCallback((text: string, tone: ToastNotice['tone'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const fireConfetti = useCallback(() => {
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y: 0.62 },
      colors: ['#dc2626', '#f59e0b', '#10b981', '#3b82f6', '#ec4899'],
    });
  }, []);

  const dailySchedule = useMemo(
    () => expandDailySchedule(state.rawRoadmap, state.completedDayKeys, state.lessonsDB),
    [state.rawRoadmap, state.completedDayKeys, state.lessonsDB]
  );

  const activeDayItem = useMemo(
    () => dailySchedule.find((d) => d.dayKey === state.activeDayKey) || dailySchedule[0],
    [dailySchedule, state.activeDayKey]
  );

  const activeLesson = useMemo(() => {
    if (state.langMode === 'en') {
      const candidate = state.lessonsDB[state.activeDayKey];
      if (candidate && state.activeDayKey.startsWith('EN-')) return candidate;
      return state.lessonsDB['EN-0001'] || SAMPLE_EN_DAY1_JSON;
    }
    return state.lessonsDB[state.activeDayKey] || SAMPLE_DAY1_JSON;
  }, [state.lessonsDB, state.activeDayKey, state.langMode]);

  const gameBundle = useMemo(
    () => buildGameBundle(activeLesson, state.vocabBank),
    [activeLesson, state.vocabBank]
  );

  const awardXP = useCallback(
    (amount: number, reason?: string) => {
      if (amount <= 0) return;
      const todayStr = new Date().toISOString().slice(0, 10);
      setState((prev) => ({
        ...prev,
        xp: prev.xp + amount,
        activityDays: {
          ...prev.activityDays,
          [todayStr]: (prev.activityDays[todayStr] || 0) + amount,
        },
      }));
      notify(`+${amount} XP${reason ? ` • ${reason}` : ''}`, 'xp');
    },
    [notify]
  );

  const awardGardenResources = useCallback(
    (delta: Partial<Pick<GardenState, 'water' | 'sun' | 'seeds' | 'coins'>>) => {
      setState((prev) => ({
        ...prev,
        garden: {
          ...prev.garden,
          water: Math.max(0, prev.garden.water + (delta.water || 0)),
          sun: Math.max(0, prev.garden.sun + (delta.sun || 0)),
          seeds: Math.max(0, prev.garden.seeds + (delta.seeds || 0)),
          coins: Math.max(0, prev.garden.coins + (delta.coins || 0)),
        },
      }));
    },
    []
  );

  const updateGarden = useCallback((updater: (prev: GardenState) => GardenState) => {
    setState((prev) => ({ ...prev, garden: updater(prev.garden) }));
  }, []);

  const recordStars = useCallback((key: string, stars: number) => {
    const clamped = Math.max(1, Math.min(3, Math.round(stars)));
    setState((prev) => ({
      ...prev,
      stars: {
        ...prev.stars,
        [key]: Math.max(prev.stars[key] || 0, clamped),
      },
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeId) => {
    playSfx('click');
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const setLangMode = useCallback(
    (langMode: LangMode) => {
      playSfx('click');
      setState((prev) => ({
        ...prev,
        langMode,
        activeDayKey:
          langMode === 'en'
            ? prev.activeDayKey.startsWith('EN-')
              ? prev.activeDayKey
              : 'EN-0001'
            : prev.activeDayKey.startsWith('DAY-')
            ? prev.activeDayKey
            : 'DAY-0001',
      }));
      notify(
        langMode === 'en'
          ? '🇬🇧 Đã chuyển sang chế độ Tiếng Anh (IELTS & Giao tiếp)!'
          : '🇨🇳 Đã chuyển sang chế độ Tiếng Trung (HSK 1 → HSK 5)!',
        'info'
      );
    },
    [notify]
  );

  const addPassportStamp = useCallback(
    (stampId: string, label: string) => {
      setState((prev) => {
        if (prev.passportStamps.includes(stampId)) return prev;
        return { ...prev, passportStamps: [...prev.passportStamps, stampId] };
      });
      notify(`🛂 Đã đóng dấu Hộ Chiếu: ${label}!`, 'success');
    },
    [notify]
  );

  const toggleSfx = useCallback(() => {
    setState((prev) => {
      const next = !prev.sfxEnabled;
      setSfxEnabled(next);
      if (next) playSfx('click');
      return { ...prev, sfxEnabled: next };
    });
  }, []);

  const setActiveDayKey = useCallback((dayKey: string) => {
    setState((prev) => ({ ...prev, activeDayKey: dayKey }));
  }, []);

  const openDayInClassroom = useCallback((dayKey: string) => {
    playSfx('click');
    setState((prev) => ({ ...prev, activeDayKey: dayKey }));
    setActiveTab('classroom');
    setActiveFullscreenGame(null);
  }, []);

  const openPromptForDay = useCallback((dayKey: string) => {
    playSfx('click');
    setState((prev) => ({ ...prev, activeDayKey: dayKey }));
    setPromptTargetDayKey(dayKey);
    setActiveTab('tools');
    setActiveFullscreenGame(null);
  }, []);

  const launchGame = useCallback((game: FullscreenGameId) => {
    playSfx('click');
    setActiveFullscreenGame(game);
  }, []);

  const closeFullscreenGame = useCallback(() => {
    playSfx('click');
    setActiveFullscreenGame(null);
  }, []);

  const markDayStatus = useCallback(
    async (dayKey: string, status: 'Hoàn thành' | 'Chưa học') => {
      const item = dailySchedule.find((d) => d.dayKey === dayKey);
      if (!item) return;
      const todayStr = new Date().toISOString().slice(0, 10);

      setState((prev) => {
        const nextCompleted = { ...prev.completedDayKeys };
        const nextLogs = [...prev.studyLogs];
        const nextRaw = prev.rawRoadmap.map((r) => ({ ...r }));
        let nextStreak = prev.streak;
        let nextXp = prev.xp;
        let nextGarden = prev.garden;

        if (status === 'Hoàn thành') {
          nextCompleted[dayKey] = true;
          nextStreak += 1;
          nextXp += 50;
          nextGarden = {
            ...prev.garden,
            water: prev.garden.water + 3,
            sun: prev.garden.sun + 2,
            seeds: prev.garden.seeds + 1,
            coins: prev.garden.coins + 25,
          };
          nextLogs.push({
            DateStr: todayStr,
            DayKey: dayKey,
            LessonTitle: `Day ${item.dayNum} • ${item.title}`,
            Score: 100,
            XP_Earned: 50,
          });
          if (item.isLastDayOfBlock) {
            const parent = nextRaw.find((r) => Number(r.STT) === Number(item.parentSTT));
            if (parent) parent['Tiến độ'] = 'Hoàn thành';
          }
        } else {
          delete nextCompleted[dayKey];
        }

        return {
          ...prev,
          completedDayKeys: nextCompleted,
          studyLogs: nextLogs,
          rawRoadmap: nextRaw,
          streak: nextStreak,
          xp: nextXp,
          garden: nextGarden,
          stars: status === 'Hoàn thành' ? { ...prev.stars, [dayKey]: Math.max(prev.stars[dayKey] || 0, 3) } : prev.stars,
          activityDays: {
            ...prev.activityDays,
            [todayStr]: (prev.activityDays[todayStr] || 0) + (status === 'Hoàn thành' ? 50 : 0),
          },
        };
      });

      if (status === 'Hoàn thành') {
        playSfx('victory');
        fireConfetti();
        notify(`🎉 Xong ${dayKey}! +50 XP & +3💧 +2☀️ +1🌱`, 'success');
      }

      await postToGoogleSheet(state.gasUrl, {
        action: 'updateProgress',
        stt: item.parentSTT,
        dayKey,
        lessonTitle: `Day ${item.dayNum} • ${item.title}`,
        status,
        score: 100,
        durationMinutes: 25,
        xpEarned: status === 'Hoàn thành' ? 50 : 0,
        completedDate: todayStr,
        updateSheetRow: item.isLastDayOfBlock,
        weakPoints: 'Hoàn thành mục tiêu ngày',
        sendEmail: status === 'Hoàn thành',
      });
    },
    [dailySchedule, fireConfetti, notify, state.gasUrl]
  );

  const ingestJSON = useCallback(
    async (raw: string): Promise<{ ok: boolean; message: string }> => {
      const res = parseNotebookJSON(raw);
      if (!res.ok) {
        playSfx('wrong');
        notify(res.error, 'error');
        return { ok: false, message: res.error };
      }

      const parsed = res.data;
      const dk = parsed.day_key || state.activeDayKey || 'DAY-0001';
      parsed.day_key = dk;
      const dayItem = dailySchedule.find((d) => d.dayKey === dk);

      setState((prev) => {
        const nextVocab = [...prev.vocabBank];
        (parsed.vocabulary || []).forEach((v, i) => {
          if (!nextVocab.some((item) => item.hanzi === v.hanzi)) {
            nextVocab.push({
              ...v,
              id: `${dk}-V${i + 1}`,
              dayKey: dk,
              box: 1,
            });
          }
        });

        const nextQuiz = [...prev.quizBank];
        (parsed.quiz_bank || []).forEach((q, i) => {
          const qId = `${dk}-Q${i + 1}`;
          const existingIdx = nextQuiz.findIndex((item) => item.id === qId);
          const qObj = { ...q, id: qId, dayKey: dk, wrongCount: 0 };
          if (existingIdx >= 0) nextQuiz[existingIdx] = qObj;
          else nextQuiz.push(qObj);
        });

        return {
          ...prev,
          activeDayKey: dk,
          lessonsDB: { ...prev.lessonsDB, [dk]: parsed },
          vocabBank: nextVocab,
          quizBank: nextQuiz,
          xp: prev.xp + 40,
          garden: {
            ...prev.garden,
            seeds: prev.garden.seeds + 2,
            water: prev.garden.water + 3,
          },
        };
      });

      playSfx('victory');
      fireConfetti();
      notify(`🚀 Đã dựng bài giảng & 5 thế giới game cho ${dk}! (+40 XP, +2🌱, +3💧)`, 'success');

      postToGoogleSheet(state.gasUrl, {
        action: 'saveLessonPackage',
        stt: dayItem ? dayItem.parentSTT : '',
        dayKey: dk,
        lessonData: parsed,
      });

      return { ok: true, message: `Đã nạp thành công ${dk}` };
    },
    [dailySchedule, fireConfetti, notify, state.activeDayKey, state.gasUrl]
  );

  const saveLessonNote = useCallback(
    (dayKey: string, notes: string) => {
      localStorage.setItem('note_' + dayKey, notes);
      setState((prev) => {
        const current = prev.lessonsDB[dayKey];
        if (!current) return prev;
        return {
          ...prev,
          lessonsDB: {
            ...prev.lessonsDB,
            [dayKey]: { ...current, _userNotes: notes },
          },
        };
      });
      postToGoogleSheet(state.gasUrl, { action: 'saveNote', dayKey, notes });
      playSfx('correct');
      notify('💾 Đã lưu ghi chú bài học!', 'success');
    },
    [notify, state.gasUrl]
  );

  const addVocabItem = useCallback(
    (item: VocabItem) => {
      setState((prev) => {
        if (prev.vocabBank.some((v) => v.hanzi === item.hanzi)) return prev;
        return {
          ...prev,
          vocabBank: [...prev.vocabBank, { ...item, box: item.box || 1 }],
        };
      });
      notify(`➕ Đã lưu "${item.hanzi}" vào sổ từ vựng!`, 'success');
    },
    [notify]
  );

  const rateSRS = useCallback(
    (vocabId: string, newBox: number) => {
      setState((prev) => ({
        ...prev,
        vocabBank: prev.vocabBank.map((v) => (v.id === vocabId ? { ...v, box: newBox } : v)),
      }));
      const nd = new Date();
      nd.setDate(nd.getDate() + (newBox === 1 ? 0 : newBox === 2 ? 2 : 7));
      postToGoogleSheet(state.gasUrl, {
        action: 'updateVocabSRS',
        vocabId,
        srsBox: newBox,
        nextReviewDate: nd.toISOString().slice(0, 10),
        wrongDelta: newBox === 1 ? 1 : 0,
      });
      awardXP(5, 'SRS');
      awardGardenResources({ water: 1 });
    },
    [awardGardenResources, awardXP, state.gasUrl]
  );

  const recordQuizWrong = useCallback(
    (dayKey: string, question: string, qId?: string, mistake?: Omit<MistakeEntry, 'id' | 'dayKey'>) => {
      setState((prev) => {
        const nextMistakes = [...prev.mistakes];
        if (mistake && !nextMistakes.some((m) => m.question === mistake.question)) {
          nextMistakes.push({
            id: `M-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            dayKey,
            ...mistake,
          });
        }
        return {
          ...prev,
          weakLog: [...prev.weakLog.slice(-30), `[${dayKey}] ${question}`],
          mistakes: nextMistakes.slice(-40),
          quizBank: qId
            ? prev.quizBank.map((q) => (q.id === qId ? { ...q, wrongCount: (q.wrongCount || 0) + 1 } : q))
            : prev.quizBank,
        };
      });
    },
    []
  );

  const clearMistake = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.id !== id),
    }));
  }, []);

  const addFlightMinutes = useCallback((mins: number) => {
    setState((prev) => ({ ...prev, flightMinutesTotal: prev.flightMinutesTotal + Math.max(0, mins) }));
  }, []);

  const buyOrEquipWeapon = useCallback(
    (weapon: WeaponId, cost: number) => {
      setState((prev) => {
        if (prev.ownedWeapons.includes(weapon)) {
          playSfx('click');
          return { ...prev, equippedWeapon: weapon };
        }
        if (prev.garden.coins < cost) {
          notify(`Cần ${cost}🪙 Xu Vườn 3D để rèn vũ khí này!`, 'error');
          return prev;
        }
        playSfx('victory');
        notify('⚔️ Đã rèn & trang bị vũ khí mới thành công!', 'success');
        return {
          ...prev,
          equippedWeapon: weapon,
          ownedWeapons: [...prev.ownedWeapons, weapon],
          garden: { ...prev.garden, coins: prev.garden.coins - cost },
        };
      });
    },
    [notify]
  );

  const setGasUrl = useCallback((gasUrl: string) => {
    setState((prev) => ({ ...prev, gasUrl }));
  }, []);

  const syncFromGoogleSheet = useCallback(
    async (silent = false) => {
      if (!state.gasUrl) {
        if (!silent) {
          notify('Chưa nhập Google Apps Script URL — mở Cài đặt để kết nối nhé.', 'info');
          setSettingsOpen(true);
        }
        return;
      }
      try {
        const res = await fetch(`${state.gasUrl}?action=syncAll`);
        const data = await res.json();
        if (data.status === 'success') {
          setState((prev) => {
            const nextLessons = { ...prev.lessonsDB };
            if (Array.isArray(data.lessons)) {
              data.lessons.forEach((row: Record<string, string>) => {
                try {
                  const parsed = JSON.parse(row.JSON_Payload) as LessonJSON;
                  const dk = row.DayKey || parsed.day_key;
                  if (dk) {
                    parsed._userNotes = row.UserNotes || '';
                    nextLessons[dk] = parsed;
                  }
                } catch {
                  // skip malformed row
                }
              });
            }

            const nextCompleted = { ...prev.completedDayKeys };
            const nextActivity = { ...prev.activityDays };
            if (Array.isArray(data.logs)) {
              data.logs.forEach((lg: Record<string, unknown>) => {
                const dk = String(lg.DayKey || lg.LessonID || '');
                if (dk.startsWith('DAY-')) nextCompleted[dk] = true;
                const dKey = String(lg.DateStr || lg.Timestamp || '').slice(0, 10);
                if (dKey) nextActivity[dKey] = Math.max(nextActivity[dKey] || 0, Number(lg.XP_Earned) || 50);
              });
            }

            return {
              ...prev,
              rawRoadmap: Array.isArray(data.roadmap) && data.roadmap.length ? data.roadmap : prev.rawRoadmap,
              lessonsDB: nextLessons,
              completedDayKeys: nextCompleted,
              activityDays: nextActivity,
            };
          });
          playSfx('correct');
          if (!silent) notify('✅ Đã đồng bộ dữ liệu từ Google Sheet!', 'success');
        }
      } catch (err) {
        if (!silent) notify(`❌ Lỗi đồng bộ: ${err instanceof Error ? err.message : String(err)}`, 'error');
      }
    },
    [notify, state.gasUrl]
  );

  const exportFullBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MING_HIUS_HSK_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('⬇️ Đã tải file Backup toàn bộ tiến độ + Vườn 3D!', 'success');
  }, [notify, state]);

  const importFullBackup = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<LMSState>;
        if (!parsed || typeof parsed !== 'object') return false;
        setState((prev) => ({
          ...prev,
          ...parsed,
          garden: parsed.garden ? { ...prev.garden, ...parsed.garden } : prev.garden,
        }));
        playSfx('victory');
        notify('✅ Đã khôi phục toàn bộ tiến độ & Vườn 3D!', 'success');
        return true;
      } catch {
        notify('❌ File backup không hợp lệ!', 'error');
        return false;
      }
    },
    [notify]
  );

  const deleteSelectedDays = useCallback(
    async (dayKeys: string[]) => {
      if (!dayKeys.length) return;
      const keySet = new Set(dayKeys);
      const stts = Array.from(
        new Set(
          dailySchedule
            .filter((d) => keySet.has(d.dayKey))
            .map((d) => d.parentSTT)
        )
      );

      setState((prev) => {
        const nextLessons = { ...prev.lessonsDB };
        const nextCompleted = { ...prev.completedDayKeys };
        const nextStars = { ...prev.stars };
        dayKeys.forEach((dk) => {
          delete nextLessons[dk];
          delete nextCompleted[dk];
          delete nextStars[dk];
          localStorage.removeItem('note_' + dk);
          localStorage.removeItem('brainstorm_' + dk);
        });
        if (!nextLessons['DAY-0001']) nextLessons['DAY-0001'] = SAMPLE_DAY1_JSON;

        return {
          ...prev,
          lessonsDB: nextLessons,
          completedDayKeys: nextCompleted,
          stars: nextStars,
          vocabBank: prev.vocabBank.filter((v) => !v.dayKey || !keySet.has(v.dayKey)),
          quizBank: prev.quizBank.filter((q) => !q.dayKey || !keySet.has(q.dayKey)),
          studyLogs: prev.studyLogs.filter((lg) => !keySet.has(lg.DayKey)),
          mistakes: prev.mistakes.filter((m) => !keySet.has(m.dayKey)),
          rawRoadmap: prev.rawRoadmap.map((r) =>
            stts.includes(r.STT) ? { ...r, 'Tiến độ': 'Chưa học' } : r
          ),
        };
      });

      const res = await postToGoogleSheet(state.gasUrl, {
        action: 'deleteDaysData',
        dayKeys,
        stts,
      });
      playSfx('click');
      notify(
        res && res.status === 'success'
          ? `🗑️ Đã xóa ${dayKeys.length} bài trên cả Web & Google Sheet!`
          : `🗑️ Đã xóa ${dayKeys.length} bài trên Web (chưa kết nối Sheet).`,
        'success'
      );
    },
    [dailySchedule, notify, state.gasUrl]
  );

  const resetAllToDay0 = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      streak: 1,
      xp: 0,
      completedDayKeys: {},
      lessonsDB: {
        'DAY-0001': SAMPLE_DAY1_JSON,
        'EN-0001': SAMPLE_EN_DAY1_JSON,
      },
      vocabBank: (SAMPLE_DAY1_JSON.vocabulary || []).map((v, i) => ({
        ...v,
        id: 'DAY-0001-V' + i,
        dayKey: 'DAY-0001',
        box: 1,
      })),
      quizBank: (SAMPLE_DAY1_JSON.quiz_bank || []).map((q, i) => ({
        ...q,
        id: 'DAY-0001-Q' + i,
        dayKey: 'DAY-0001',
        wrongCount: 0,
      })),
      studyLogs: [],
      weakLog: [],
      mistakes: [],
      activityDays: {},
      activeDayKey: 'DAY-0001',
      stars: {},
      passportStamps: [],
      flightMinutesTotal: 0,
      equippedWeapon: 'bamboo',
      ownedWeapons: ['bamboo'],
      garden: createInitialGarden(),
      rawRoadmap: prev.rawRoadmap.map((r) => ({ ...r, 'Tiến độ': 'Chưa học' })),
    }));

    const res = await postToGoogleSheet(state.gasUrl, { action: 'resetAllData' });
    playSfx('click');
    notify(
      res && res.status === 'success'
        ? '🔄 Đã Reset toàn bộ về Day 0 trên cả Web & Google Sheet!'
        : '🔄 Đã Reset toàn bộ về Day 0 trên Web (hãy kết nối Sheet nếu muốn xóa trên Sheet).',
      'success'
    );
  }, [notify, state.gasUrl]);

  const inspectHanziInAgent = useCallback((word: string) => {
    setAgentQuery(word);
    setAgentOpen(true);
  }, []);

  return (
    <LMSContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        activeFullscreenGame,
        launchGame,
        closeFullscreenGame,
        dailySchedule,
        activeDayItem,
        activeLesson,
        gameBundle,
        toasts,
        notify,
        setTheme,
        setLangMode,
        addPassportStamp,
        toggleSfx,
        setActiveDayKey,
        openDayInClassroom,
        openPromptForDay,
        promptTargetDayKey,
        setPromptTargetDayKey,
        awardXP,
        awardGardenResources,
        updateGarden,
        recordStars,
        markDayStatus,
        ingestJSON,
        saveLessonNote,
        addVocabItem,
        rateSRS,
        recordQuizWrong,
        clearMistake,
        addFlightMinutes,
        buyOrEquipWeapon,
        setGasUrl,
        syncFromGoogleSheet,
        exportFullBackup,
        importFullBackup,
        deleteSelectedDays,
        resetAllToDay0,
        fireConfetti,
        settingsOpen,
        setSettingsOpen,
        agentOpen,
        setAgentOpen,
        agentQuery,
        inspectHanziInAgent,
      }}
    >
      {children}
    </LMSContext.Provider>
  );
};

export function useLMS(): LMSContextValue {
  const ctx = useContext(LMSContext);
  if (!ctx) throw new Error('useLMS must be used inside LMSProvider');
  return ctx;
}
