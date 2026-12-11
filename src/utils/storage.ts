import type { DailyScheduleItem, LMSState, LessonJSON, RawRoadmapRow } from '../types/lms';
import { DAILY_MICRO_FOCUS, DEFAULT_ROADMAP } from '../data/defaultRoadmap';
import { SAMPLE_DAY1_JSON } from '../data/sampleDay1';
import { SAMPLE_EN_DAY1_JSON } from '../data/sampleEnglishDay1';
import { createInitialGarden } from '../data/gardenCatalog';

export function formatItemDate(rawDate?: string): string {
  if (!rawDate) return '';
  const s = String(rawDate);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  return !isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : s;
}

export function expandDailySchedule(
  rawRoadmap: RawRoadmapRow[],
  completedDayKeys: Record<string, boolean>,
  lessonsDB: Record<string, LessonJSON>
): DailyScheduleItem[] {
  const dailyList: DailyScheduleItem[] = [];
  rawRoadmap.forEach((item) => {
    let fromDay = Number(item['Từ Day']);
    let toDay = Number(item['Đến Day']);
    if (!fromDay || !toDay) {
      const m = String(item['Mốc Day'] || '').match(/(\d+)\s*[–-]\s*(\d+)/);
      if (m) {
        fromDay = Number(m[1]);
        toDay = Number(m[2]);
      } else {
        const single = String(item['Mốc Day'] || '').match(/(\d+)/);
        fromDay = single ? Number(single[1]) : Number(item.STT);
        toDay = fromDay;
      }
    }

    const baseDateStr = formatItemDate(item['Ngày dự kiến']);
    const baseDateObj = baseDateStr ? new Date(baseDateStr + 'T00:00:00') : null;
    const span = Math.max(1, toDay - fromDay + 1);

    for (let offset = 0; offset < span; offset++) {
      const dayNum = fromDay + offset;
      const dayKey = 'DAY-' + String(dayNum).padStart(4, '0');
      let dateStr = '';
      if (baseDateObj && !isNaN(baseDateObj.getTime())) {
        const d = new Date(baseDateObj);
        d.setDate(baseDateObj.getDate() + offset);
        dateStr = d.toISOString().slice(0, 10);
      }
      const isDone = !!completedDayKeys[dayKey] || String(item['Tiến độ']) === 'Hoàn thành';
      const focusIdx = Math.min(offset, DAILY_MICRO_FOCUS.length - 1);

      dailyList.push({
        dayNum,
        dayKey,
        dateStr,
        parentSTT: item.STT,
        stage: item['Giai đoạn'],
        lessonCode: item['Mã bài'],
        title: item['Tên bài giảng / Hoạt động'],
        youtubeUrl: item['Link YouTube'] || '',
        dailyFocus: `${DAILY_MICRO_FOCUS[focusIdx]} (${item['Nhiệm vụ tự học'] || ''})`,
        isLastDayOfBlock: offset === span - 1,
        status: isDone ? 'Hoàn thành' : lessonsDB[dayKey] ? 'Đang học' : 'Chưa học',
      });
    }
  });
  return dailyList;
}

function safeParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadInitialState(): LMSState {
  const lessonsDB = safeParse<Record<string, LessonJSON>>('hsk_lessons_db', {});
  let vocabBank = safeParse<LMSState['vocabBank']>('hsk_vocab_bank', []);
  let quizBank = safeParse<LMSState['quizBank']>('hsk_quiz_bank', []);

  // Auto-upgrade DAY-0001 to the latest v8.6 aligned 9-step Day 1 if old version was cached
  if (
    !lessonsDB['DAY-0001'] ||
    !lessonsDB['DAY-0001'].story_scenarios ||
    !lessonsDB['DAY-0001'].tiered_exercises ||
    (lessonsDB['DAY-0001'].theory_sections?.length || 0) < 3
  ) {
    lessonsDB['DAY-0001'] = SAMPLE_DAY1_JSON;
    if (vocabBank.length === 0) {
      vocabBank = (SAMPLE_DAY1_JSON.vocabulary || []).map((v, i) => ({
        ...v,
        id: 'DAY-0001-V' + i,
        dayKey: 'DAY-0001',
        box: 1,
      }));
    }
    if (quizBank.length === 0) {
      quizBank = (SAMPLE_DAY1_JSON.quiz_bank || []).map((q, i) => ({
        ...q,
        id: 'DAY-0001-Q' + i,
        dayKey: 'DAY-0001',
        wrongCount: 0,
      }));
    }
  }

  if (!lessonsDB['EN-0001']) {
    lessonsDB['EN-0001'] = SAMPLE_EN_DAY1_JSON;
  }

  return {
    gasUrl: localStorage.getItem('hsk_gas_url') || '',
    theme: (localStorage.getItem('hsk_theme') as LMSState['theme']) || 'imperial',
    langMode: (localStorage.getItem('hsk_lang_mode_v7') as LMSState['langMode']) || 'zh',
    sfxEnabled: localStorage.getItem('hsk_sfx_enabled') !== 'false',
    streak: Number(localStorage.getItem('hsk_streak') || 1),
    xp: Number(localStorage.getItem('hsk_xp') || 0),
    rawRoadmap: safeParse<RawRoadmapRow[]>('hsk_raw_roadmap', DEFAULT_ROADMAP),
    completedDayKeys: safeParse<Record<string, boolean>>('hsk_completed_days', {}),
    lessonsDB,
    vocabBank,
    quizBank,
    studyLogs: safeParse<LMSState['studyLogs']>('hsk_study_logs', []),
    weakLog: safeParse<string[]>('hsk_weak_log', []),
    mistakes: safeParse<LMSState['mistakes']>('hsk_mistakes_v8', []),
    activityDays: safeParse<Record<string, number>>('hsk_activity_days', {}),
    activeDayKey: localStorage.getItem('hsk_active_day_key') || 'DAY-0001',
    stars: safeParse<Record<string, number>>('hsk_stars_v7', {}),
    passportStamps: safeParse<string[]>('hsk_passport_v7', []),
    flightMinutesTotal: Number(localStorage.getItem('hsk_flight_mins_v8') || 0),
    equippedWeapon: (localStorage.getItem('hsk_weapon_v8') as LMSState['equippedWeapon']) || 'bamboo',
    ownedWeapons: safeParse<LMSState['ownedWeapons']>('hsk_owned_weapons_v8', ['bamboo']),
    garden: safeParse<LMSState['garden']>('hsk_garden_v7', createInitialGarden()),
  };
}

export function persistState(state: LMSState): void {
  try {
    localStorage.setItem('hsk_gas_url', state.gasUrl);
    localStorage.setItem('hsk_theme', state.theme);
    localStorage.setItem('hsk_lang_mode_v7', state.langMode);
    localStorage.setItem('hsk_sfx_enabled', String(state.sfxEnabled));
    localStorage.setItem('hsk_streak', String(state.streak));
    localStorage.setItem('hsk_xp', String(state.xp));
    localStorage.setItem('hsk_raw_roadmap', JSON.stringify(state.rawRoadmap));
    localStorage.setItem('hsk_completed_days', JSON.stringify(state.completedDayKeys));
    localStorage.setItem('hsk_lessons_db', JSON.stringify(state.lessonsDB));
    localStorage.setItem('hsk_vocab_bank', JSON.stringify(state.vocabBank));
    localStorage.setItem('hsk_quiz_bank', JSON.stringify(state.quizBank));
    localStorage.setItem('hsk_study_logs', JSON.stringify(state.studyLogs));
    localStorage.setItem('hsk_weak_log', JSON.stringify(state.weakLog));
    localStorage.setItem('hsk_mistakes_v8', JSON.stringify(state.mistakes));
    localStorage.setItem('hsk_activity_days', JSON.stringify(state.activityDays));
    localStorage.setItem('hsk_active_day_key', state.activeDayKey);
    localStorage.setItem('hsk_stars_v7', JSON.stringify(state.stars));
    localStorage.setItem('hsk_passport_v7', JSON.stringify(state.passportStamps));
    localStorage.setItem('hsk_flight_mins_v8', String(state.flightMinutesTotal));
    localStorage.setItem('hsk_weapon_v8', state.equippedWeapon);
    localStorage.setItem('hsk_owned_weapons_v8', JSON.stringify(state.ownedWeapons));
    localStorage.setItem('hsk_garden_v7', JSON.stringify(state.garden));
  } catch {
    // Ignore quota errors
  }
}

export async function postToGoogleSheet(gasUrl: string, payload: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  if (!gasUrl) return null;
  try {
    const res = await fetch(gasUrl, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}
