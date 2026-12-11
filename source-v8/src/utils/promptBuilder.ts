import type { DailyScheduleItem, LangMode } from '../types/lms';

export function buildSingleDayPrompt(
  dayItem: DailyScheduleItem,
  extraReq = '',
  langMode: LangMode = 'zh'
): string {
  const focusCycle = ((Math.max(1, dayItem.dayNum) - 1) % 4) + 1;
  const focusMap: Record<number, string> = {
    1: 'NGÀY 1/4 • TỪ VỰNG & CHIẾT TỰ (Học sâu từ mới, bộ thủ, cấu tạo & collocation)',
    2: 'NGÀY 2/4 • NGỮ PHÁP CHUYÊN SÂU (Giải thích ngữ pháp siêu chi tiết, so sánh lỗi sai)',
    3: 'NGÀY 3/4 • MẪU CÂU & HỘI THOẠI (Mẫu câu giao tiếp đời thực, ngữ điệu & đọc hiểu)',
    4: 'NGÀY 4/4 • LUYỆN TẬP TỔNG HỢP & THỰC CHIẾN (Tổng ôn, bài tập ứng dụng & nâng cao)',
  };
  const dayFocusType = focusMap[focusCycle];

  if (langMode === 'en') {
    return `Bạn là Chuyên gia Thiết kế Giáo án Tiếng Anh (IELTS & Giao Tiếp) cho hệ thống MING HIUS 2D/3D Smart LMS v8.5. Hãy đọc tài liệu trong NotebookLM và soạn **ĐÚNG 1 NGÀY HỌC SIÊU CHI TIẾT THEO FLOW 9 BƯỚC**, trả về **MỘT KHỐI JSON HỢP LỆ DUY NHẤT**:

- day_key: "EN-${String(dayItem.dayNum).padStart(4, '0')}"
- lesson_id: "ENG-L${String(dayItem.dayNum).padStart(2, '0')}"
- title: "DAY ${dayItem.dayNum} (ENGLISH): ${dayItem.title}"
- day_focus_type: "${dayFocusType}"
${extraReq ? `- YÊU CẦU VÁ LỖ HỔNG: ${extraReq}` : ''}

BẮT BUỘC ĐI ĐÚNG FLOW 9 BƯỚC:
1. Tiêu đề bài học + phân loại ngày (Từ vựng / Ngữ pháp / Mẫu câu / Luyện tập).
2. motivation_quote: 1 câu quote tạo động lực hoặc lời khuyên thực tế.
3. overview: Giới thiệu bài học cuốn hút.
4. objectives + lesson_parts: Mục tiêu & dàn ý các phần học.
5. story_scenarios: 3–5 câu chuyện tình huống dẫn dắt (có thể là truyện cười) + câu hỏi tư duy + đáp án mở (open_answer_guide).
6. theory_sections: Lý thuyết SIÊU CHI TIẾT, SIÊU DỄ HIỂU đúng trọng tâm ngày (${dayFocusType}).
7. tiered_exercises: 10–15 bài tập áp dụng có các bài nhỏ (sub_items) bên trong, chia ĐÚNG TỶ LỆ: 50% tier="easy", 30% tier="thinking", 20% tier="real_world".
8. brainstorm_prompts + summary_points: Câu hỏi Brainstorm + Tóm tắt chốt bài.
9. next_day_bridge: Câu hỏi tư duy dẫn dắt sang ngày tiếp theo.

(Lưu ý: Trường "hanzi" chứa từ/cụm tiếng Anh, "pinyin" chứa IPA, "meaning" chứa nghĩa tiếng Việt.)
Trả về JSON theo cấu trúc chuẩn của hệ thống.`;
  }

  return `Bạn là Giáo viên Tiếng Trung bậc thầy về sư phạm & thiết kế bài học vi mô cho hệ thống MING HIUS 2D/3D Smart LMS v8.5. Hãy đọc nguồn tài liệu trong Notebook cho bài học sau và **CHỈ SOẠN ĐÚNG 1 NGÀY HỌC SIÊU CHI TIẾT THEO ĐÚNG FLOW 9 BƯỚC**, trả về **MỘT KHỐI JSON HỢP LỆ DUY NHẤT**:

- Mã ngày học (day_key): "${dayItem.dayKey}"
- Mã bài gốc (lesson_id): "${dayItem.lessonCode}"
- Tiêu đề (title): "DAY ${dayItem.dayNum}: ${dayItem.title}"
- Giai đoạn (stage): "${dayItem.stage}"
- Phân loại trọng tâm ngày (day_focus_type): "${dayFocusType}"
- Trọng tâm riêng: "${dayItem.dailyFocus}"
- Link YouTube (youtube_url): "${dayItem.youtubeUrl}"
${extraReq ? `- YÊU CẦU TỐI ƯU LỖ HỔNG: ${extraReq}` : ''}

CẤU TRÚC JSON BẮT BUỘC (THEO ĐÚNG FLOW 9 BƯỚC SƯ PHẠM):
{
  "day_key": "${dayItem.dayKey}",
  "lesson_id": "${dayItem.lessonCode}",
  "title": "DAY ${dayItem.dayNum}: ${dayItem.title}",
  "stage": "${dayItem.stage}",
  "day_focus_type": "${dayFocusType}",
  "motivation_quote": {
    "quote": "1 câu danh ngôn tiếng Trung kèm Pinyin & dịch Việt tạo động lực",
    "author": "Tác giả / Nguồn",
    "tip": "1 lời khuyên thực tế truyền cảm hứng tự học"
  },
  "overview": "Giới thiệu bài học thật cuốn hút trong 2-3 câu.",
  "objectives": ["Mục tiêu 1", "Mục tiêu 2", "Mục tiêu 3", "Mục tiêu 4"],
  "lesson_parts": ["Phần 1: ...", "Phần 2: ...", "Phần 3: ...", "Phần 4: ...", "Phần 5: ..."],
  "story_scenarios": [
    {
      "title": "Tình huống 1 (có thể là truyện cười / tình huống đời sống)",
      "story": "Câu chuyện ngắn sinh động dẫn dắt vào kiến thức bài học...",
      "thinking_question": "Câu hỏi tư duy mở cho người học suy ngẫm?",
      "open_answer_guide": "Gợi ý hướng tư duy mở (không gò bó 1 đáp án duy nhất)..."
    }
  ],
  "youtube_url": "${dayItem.youtubeUrl}",
  "cultural_tip": "1 mẹo văn hóa hoặc chiết tự thú vị.",
  "boss_profile": { "name": "Tên Boss", "title": "Danh hiệu", "taunt_cn": "...", "taunt_vn": "..." },
  "theory_sections": [
    {
      "heading": "1. Lý thuyết siêu chi tiết bám sát ${dayFocusType}",
      "focus_tag": "TỪ VỰNG / NGỮ PHÁP / MẪU CÂU / LUYỆN TẬP",
      "content_html": "<p>Giải thích siêu chi tiết, siêu dễ hiểu từng bước...</p>",
      "deep_explanation": "Giải thích bản chất 'tại sao lại dùng như vậy' để nhớ lâu không học vẹt.",
      "examples": [ { "cn": "...", "pinyin": "...", "vn": "..." } ],
      "pro_tip": "Mẹo nhớ siêu tốc."
    }
  ],
  "dialogues": [
    { "title": "Hội thoại thực hành", "lines": [ { "speaker": "A", "hanzi": "...", "pinyin": "...", "meaning": "..." }, { "speaker": "B", "hanzi": "...", "pinyin": "...", "meaning": "..." } ] }
  ],
  "reading_passage": {
    "title": "Đoạn đọc hiểu ngắn",
    "chinese_text": "Đoạn văn 3-5 câu...",
    "pinyin_text": "Pinyin...",
    "vietnamese_translation": "Bản dịch..."
  },
  "vocabulary": [
    { "hanzi": "...", "pinyin": "...", "meaning": "...", "type": "Danh từ/Động từ", "category": "Chủ đề", "radical_breakdown": "Chiết tự dễ nhớ", "example_cn": "...", "example_vn": "..." }
  ],
  "tiered_exercises": [
    {
      "id": "ex-1",
      "tier": "easy",
      "title": "Bài 1 (Dễ — 50% tổng hợp kiến thức)",
      "instruction": "Yêu cầu chung...",
      "sub_items": [
        { "prompt": "a) Câu nhỏ 1...", "hint": "Gợi ý...", "sample_answer": "Đáp án chuẩn..." },
        { "prompt": "b) Câu nhỏ 2...", "hint": "Gợi ý...", "sample_answer": "Đáp án chuẩn..." }
      ]
    }
  ],
  "sentence_sequencing": [ { "meaning_vn": "...", "chunks": ["...", "..."], "full_pinyin": "..." } ],
  "fill_in_blanks": [ { "sentence_parts": ["...", "..."], "blank_answer": "...", "distractors": ["...", "...", "..."], "translation": "..." } ],
  "practice_drills": [ { "type": "translate_to_cn", "prompt": "...", "expected_hanzi": "...", "expected_pinyin": "...", "hint": "..." } ],
  "quiz_bank": [ { "skill": "Từ vựng/Ngữ pháp", "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A. ...", "explanation": "...", "audioText": "..." } ],
  "brainstorm_prompts": ["Câu hỏi Brainstorm 1...", "Câu hỏi Brainstorm 2..."],
  "summary_points": ["Ý chốt 1...", "Ý chốt 2...", "Ý chốt 3..."],
  "next_day_bridge": {
    "teaser_question": "Câu hỏi tư duy kích thích tò mò dẫn dắt sang Day ${dayItem.dayNum + 1}?",
    "preview_topic": "Hé lộ chủ đề Day ${dayItem.dayNum + 1}..."
  }
}

QUAN TRỌNG:
- Phải có đủ **3–5 story_scenarios** (có thể lồng truyện cười) + câu hỏi tư duy đáp án mở.
- Phải có đủ **10–15 tiered_exercises** (mỗi bài có 2–3 sub_items nhỏ): **50% tier="easy"**, **30% tier="thinking"**, **20% tier="real_world"**.`;
}
