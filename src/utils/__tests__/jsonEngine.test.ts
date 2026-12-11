import { describe, it, expect } from 'vitest';
import { parseNotebookJSON, buildGameBundle } from '../jsonEngine';
import type { LessonJSON, VocabItem } from '../../types/lms';

describe('jsonEngine', () => {
  it('extracts JSON wrapped in markdown fences, prose, and trailing commas', () => {
    const raw = `Dưới đây là bài học Day 2 cho bạn:
\`\`\`json
{
  "day_key": "DAY-0002",
  "lesson_id": "HAN1-L01",
  "title": "DAY 2: XIN CHÀO",
  "stage": "Năm 1 • Giai đoạn 1 (HSK 1)",
  "overview": "Học cách chào hỏi cơ bản.",
  "vocabulary": [
    { "hanzi": "你好", "pinyin": "nǐ hǎo", "meaning": "xin chào", },
  ],
}
\`\`\`
Chúc bạn học tốt!`;

    const res = parseNotebookJSON(raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.day_key).toBe('DAY-0002');
      expect(res.data.vocabulary?.[0].hanzi).toBe('你好');
    }
  });

  it('returns a clear Vietnamese error message on invalid JSON', () => {
    const res = parseNotebookJSON('không phải json ở đây');
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.length).toBeGreaterThan(5);
    }
  });

  it('synthesizes rich MCQs, slice targets, sequencing, fill-blanks, and boss from minimal v6 JSON', () => {
    const minimalLesson: LessonJSON = {
      day_key: 'DAY-0005',
      lesson_id: 'HAN1-L01',
      title: 'DAY 5: XIN CHÀO',
      stage: 'Năm 1 • Giai đoạn 1 (HSK 1)',
      overview: 'Chào hỏi cơ bản.',
      vocabulary: [
        { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'xin chào' },
        { hanzi: '谢谢', pinyin: 'xièxie', meaning: 'cảm ơn' },
      ],
      dialogues: [
        {
          title: 'Hội thoại 1',
          lines: [
            { speaker: 'A', hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Xin chào!' },
            { speaker: 'B', hanzi: '谢谢你。', pinyin: 'Xièxie nǐ.', meaning: 'Cảm ơn bạn.' },
          ],
        },
      ],
    };

    const extraBank: VocabItem[] = [
      { hanzi: '再见', pinyin: 'zàijiàn', meaning: 'tạm biệt' },
      { hanzi: '对不起', pinyin: 'duìbuqǐ', meaning: 'xin lỗi' },
      { hanzi: '没关系', pinyin: 'méi guānxi', meaning: 'không sao đâu' },
    ];

    const bundle = buildGameBundle(minimalLesson, extraBank);
    expect(bundle.mcqs.length).toBeGreaterThanOrEqual(4);
    bundle.mcqs.forEach((q) => {
      expect(q.options.length).toBe(4);
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(4);
    });
    expect(bundle.sliceTargets.length).toBeGreaterThanOrEqual(4);
    expect(bundle.sequencing.length).toBeGreaterThanOrEqual(1);
    expect(bundle.fillBlanks.length).toBeGreaterThanOrEqual(1);
    expect(bundle.bossProfile.name).toBeTruthy();
    expect(bundle.bossProfile.maxHp).toBeGreaterThan(0);
  });

  it('respects explicit boss_profile from enhanced v7 JSON', () => {
    const lesson: LessonJSON = {
      day_key: 'DAY-0010',
      lesson_id: 'HAN1-L02',
      title: 'DAY 10: THANH ĐIỆU',
      stage: 'Giai đoạn 2 (HSK 2)',
      overview: 'Luyện thanh điệu',
      boss_profile: {
        name: 'Tông Sư Thanh Điệu',
        title: 'Hộ Pháp HSK 2',
        taunt_cn: '你的声调准吗？',
        taunt_vn: 'Thanh điệu của ngươi đã chuẩn chưa?',
      },
      vocabulary: [{ hanzi: '声调', pinyin: 'shēngdiào', meaning: 'thanh điệu' }],
    };

    const bundle = buildGameBundle(lesson, []);
    expect(bundle.bossProfile.name).toBe('Tông Sư Thanh Điệu');
    expect(bundle.bossProfile.taunt_cn).toBe('你的声调准吗？');
  });
});
