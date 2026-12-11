import type {
  BossProfile,
  FillBlankItem,
  GameBundle,
  LessonJSON,
  QuizItem,
  SequencingItem,
  SliceTarget,
  VocabItem,
} from '../types/lms';

const FALLBACK_VOCAB: VocabItem[] = [
  { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'xin chào', type: 'Giao tiếp' },
  { hanzi: '谢谢', pinyin: 'xièxie', meaning: 'cảm ơn', type: 'Giao tiếp' },
  { hanzi: '学习', pinyin: 'xuéxí', meaning: 'học tập', type: 'Động từ' },
  { hanzi: '中国', pinyin: 'Zhōngguó', meaning: 'Trung Quốc', type: 'Danh từ' },
  { hanzi: '汉字', pinyin: 'Hànzì', meaning: 'chữ Hán', type: 'Danh từ' },
  { hanzi: '朋友', pinyin: 'péngyou', meaning: 'bạn bè', type: 'Danh từ' },
];

export function parseNotebookJSON(
  raw: string
): { ok: true; data: LessonJSON } | { ok: false; error: string } {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng dán khối JSON từ NotebookLM trước khi nạp.' };
  }

  // Strip markdown code fences if present
  let candidate = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // Extract outermost JSON object if surrounded by prose
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return { ok: false, error: 'Không tìm thấy đối tượng JSON hợp lệ (thiếu dấu { ... }).' };
  }
  candidate = candidate.slice(firstBrace, lastBrace + 1);

  // Repair trailing commas before } or ]
  const cleaned = candidate.replace(/,\s*([}\]])/g, '$1');

  try {
    const parsed = JSON.parse(cleaned) as Partial<LessonJSON>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'JSON phải là một đối tượng bài học duy nhất.' };
    }
    const normalized: LessonJSON = {
      day_key: parsed.day_key || parsed.lesson_id || 'DAY-0001',
      lesson_id: parsed.lesson_id || parsed.day_key || 'CUSTOM',
      title: parsed.title || 'Bài học HSK tự động',
      stage: parsed.stage || 'HSK Tự Học',
      day_focus_type: parsed.day_focus_type,
      motivation_quote: parsed.motivation_quote,
      overview: parsed.overview || 'Nội dung tự động trích xuất từ NotebookLM JSON.',
      objectives: Array.isArray(parsed.objectives) ? parsed.objectives : undefined,
      lesson_parts: Array.isArray(parsed.lesson_parts) ? parsed.lesson_parts : undefined,
      story_scenarios: Array.isArray(parsed.story_scenarios) ? parsed.story_scenarios : undefined,
      youtube_url: parsed.youtube_url || '',
      theory_sections: Array.isArray(parsed.theory_sections) ? parsed.theory_sections : [],
      dialogues: Array.isArray(parsed.dialogues) ? parsed.dialogues : [],
      reading_passage: parsed.reading_passage,
      vocabulary: Array.isArray(parsed.vocabulary) ? parsed.vocabulary : [],
      sentence_sequencing: Array.isArray(parsed.sentence_sequencing)
        ? parsed.sentence_sequencing
        : [],
      fill_in_blanks: Array.isArray(parsed.fill_in_blanks) ? parsed.fill_in_blanks : [],
      practice_drills: Array.isArray(parsed.practice_drills) ? parsed.practice_drills : [],
      tiered_exercises: Array.isArray(parsed.tiered_exercises) ? parsed.tiered_exercises : undefined,
      quiz_bank: Array.isArray(parsed.quiz_bank) ? parsed.quiz_bank : [],
      brainstorm_prompts: Array.isArray(parsed.brainstorm_prompts) ? parsed.brainstorm_prompts : undefined,
      summary_points: Array.isArray(parsed.summary_points) ? parsed.summary_points : undefined,
      next_day_bridge: parsed.next_day_bridge,
      boss_profile: parsed.boss_profile,
      cultural_tip: parsed.cultural_tip,
      _userNotes: parsed._userNotes,
    };
    return { ok: true, data: normalized };
  } catch (err) {
    return {
      ok: false,
      error: `Lỗi cú pháp JSON: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function dedupeVocab(primary: VocabItem[], bank: VocabItem[]): VocabItem[] {
  const seen = new Set<string>();
  const result: VocabItem[] = [];
  for (const item of [...primary, ...bank, ...FALLBACK_VOCAB]) {
    if (!item?.hanzi || seen.has(item.hanzi)) continue;
    seen.add(item.hanzi);
    result.push(item);
  }
  return result;
}

function deriveBoss(lesson: LessonJSON): BossProfile {
  const stage = lesson.stage || '';
  let defaults: BossProfile = {
    name: 'Mực Tiên Bút Thuận',
    title: 'Hộ Pháp HSK 1',
    taunt_cn: '准备好接受汉字挑战了吗？',
    taunt_vn: 'Ngươi đã sẵn sàng cho thử thách Hán tự hôm nay chưa?',
    maxHp: 120,
    accentColor: '#dc2626',
  };
  if (stage.includes('HSK 2') || stage.includes('Giai đoạn 2')) {
    defaults = {
      name: 'Kiếm Khách Thanh Điệu',
      title: 'Thủ Lĩnh HSK 2',
      taunt_cn: '四声不准，休想过关！',
      taunt_vn: 'Bốn thanh điệu chưa chuẩn thì đừng hòng qua ải!',
      maxHp: 150,
      accentColor: '#2563eb',
    };
  } else if (stage.includes('HSK 3') || stage.includes('Giai đoạn 3')) {
    defaults = {
      name: 'Học Sĩ Ngữ Pháp',
      title: 'Đại Sư HSK 3',
      taunt_cn: '让我看看你的造句功力！',
      taunt_vn: 'Để ta xem công lực ghép câu của ngươi tới đâu!',
      maxHp: 180,
      accentColor: '#7c3aed',
    };
  } else if (stage.includes('HSK 4') || stage.includes('Giai đoạn 4')) {
    defaults = {
      name: 'Tướng Quân Thành Ngữ',
      title: 'Cao Thủ HSK 4',
      taunt_cn: '出口成章，方为高手！',
      taunt_vn: 'Mở miệng thành chương mới xứng danh cao thủ!',
      maxHp: 210,
      accentColor: '#d97706',
    };
  } else if (stage.includes('HSK 5') || stage.includes('Giai đoạn 5')) {
    defaults = {
      name: 'Long Vương Hán Ngữ',
      title: 'Chí Tôn HSK 5',
      taunt_cn: '千日苦学，今日一战！',
      taunt_vn: 'Nghìn ngày khổ luyện, hôm nay quyết chiến!',
      maxHp: 250,
      accentColor: '#be185d',
    };
  }

  return {
    ...defaults,
    ...(lesson.boss_profile || {}),
    maxHp: lesson.boss_profile?.maxHp || defaults.maxHp,
    accentColor: lesson.boss_profile?.accentColor || defaults.accentColor,
  };
}

export function buildGameBundle(lesson: LessonJSON, vocabBank: VocabItem[]): GameBundle {
  const lessonVocab = lesson.vocabulary || [];
  const pool = dedupeVocab(lessonVocab, vocabBank);
  const activeFlashcards = lessonVocab.length > 0 ? lessonVocab : pool.slice(0, 6);

  // 1. Build rich 4-option MCQs for Wayground & Battle Arena
  const mcqs: QuizItem[] = [];
  for (const q of lesson.quiz_bank || []) {
    if (q.question && Array.isArray(q.options) && q.options.length >= 2) {
      const uniqueOpts = Array.from(new Set(q.options));
      while (uniqueOpts.length < 4) {
        uniqueOpts.push(`Lựa chọn phụ ${uniqueOpts.length + 1}`);
      }
      mcqs.push({
        ...q,
        options: uniqueOpts.slice(0, 4),
        answer: uniqueOpts.includes(q.answer) ? q.answer : uniqueOpts[0],
      });
    }
  }

  // Synthesize Vocab -> Meaning, Meaning -> Hanzi, and Listening MCQs
  const vocabForMcq = activeFlashcards.slice(0, 8);
  vocabForMcq.forEach((v, idx) => {
    const distractors = shuffle(pool.filter((p) => p.hanzi !== v.hanzi)).slice(0, 3);
    if (distractors.length < 3) return;

    // Meaning MCQ
    const meaningOpts = shuffle([v.meaning, ...distractors.map((d) => d.meaning)]);
    if (new Set(meaningOpts).size === 4) {
      mcqs.push({
        id: `${lesson.day_key}-SYN-M-${idx}`,
        dayKey: lesson.day_key,
        skill: 'Từ vựng',
        question: `Từ "${v.hanzi}" (${v.pinyin}) có nghĩa là gì?`,
        options: meaningOpts,
        answer: v.meaning,
        explanation: `${v.hanzi} [${v.pinyin}] = ${v.meaning}.${v.example_cn ? ` VD: ${v.example_cn}` : ''}`,
        audioText: v.hanzi,
      });
    }

    // Listening / Hanzi MCQ
    const hanziOpts = shuffle([
      `${v.hanzi} (${v.pinyin})`,
      ...distractors.map((d) => `${d.hanzi} (${d.pinyin})`),
    ]);
    if (new Set(hanziOpts).size === 4) {
      mcqs.push({
        id: `${lesson.day_key}-SYN-H-${idx}`,
        dayKey: lesson.day_key,
        skill: 'Nghe & Nhận diện',
        question: `Chọn chữ Hán đúng cho nghĩa: "${v.meaning}"`,
        options: hanziOpts,
        answer: `${v.hanzi} (${v.pinyin})`,
        explanation: `"${v.meaning}" viết là ${v.hanzi} (${v.pinyin}).`,
        audioText: v.hanzi,
      });
    }
  });

  // 2. Slice targets for Gesture Dojo (at least 4 targets)
  const sliceTargets: SliceTarget[] = pool.slice(0, Math.max(6, lessonVocab.length)).map((v) => ({
    hanzi: v.hanzi,
    pinyin: v.pinyin,
    meaning: v.meaning,
  }));

  // 3. Sentence sequencing (use explicit or auto-split dialogues)
  let sequencing: SequencingItem[] = [...(lesson.sentence_sequencing || [])];
  if (sequencing.length === 0) {
    const lines = (lesson.dialogues || []).flatMap((d) => d.lines || []);
    sequencing = lines.slice(0, 4).map((l) => {
      const clean = l.hanzi.trim();
      const chunks: string[] = [];
      for (let i = 0; i < clean.length; i += 2) {
        chunks.push(clean.slice(i, i + 2));
      }
      return {
        meaning_vn: l.meaning,
        chunks: chunks.length >= 2 ? chunks : clean.split(''),
        full_pinyin: l.pinyin,
      };
    });
  }
  if (sequencing.length === 0) {
    sequencing = [
      {
        meaning_vn: 'Chữ Hán Trung Quốc rất thú vị.',
        chunks: ['中国', '汉字', '很', '有意思', '。'],
        full_pinyin: 'Zhōngguó Hànzì hěn yǒuyìsi.',
      },
    ];
  }

  // 4. Fill-in-blanks (use explicit or auto-generate from dialogues / vocab)
  let fillBlanks: FillBlankItem[] = [...(lesson.fill_in_blanks || [])];
  if (fillBlanks.length === 0) {
    const lines = (lesson.dialogues || []).flatMap((d) => d.lines || []);
    for (const line of lines) {
      const match = activeFlashcards.find((v) => line.hanzi.includes(v.hanzi));
      if (match) {
        const idx = line.hanzi.indexOf(match.hanzi);
        const before = line.hanzi.slice(0, idx);
        const after = line.hanzi.slice(idx + match.hanzi.length);
        const distractors = shuffle(pool.filter((p) => p.hanzi !== match.hanzi))
          .slice(0, 3)
          .map((d) => d.hanzi);
        fillBlanks.push({
          sentence_parts: [before, after],
          blank_answer: match.hanzi,
          distractors,
          translation: line.meaning,
        });
      }
    }
  }
  if (fillBlanks.length === 0) {
    const first = pool[0];
    fillBlanks = [
      {
        sentence_parts: ['我今天学习「', '」。'],
        blank_answer: first.hanzi,
        distractors: pool.slice(1, 4).map((p) => p.hanzi),
        translation: `Hôm nay tôi học từ "${first.meaning}".`,
      },
    ];
  }

  return {
    mcqs: mcqs.slice(0, 14),
    sliceTargets,
    sequencing,
    fillBlanks,
    bossProfile: deriveBoss(lesson),
    flashcards: activeFlashcards,
  };
}
