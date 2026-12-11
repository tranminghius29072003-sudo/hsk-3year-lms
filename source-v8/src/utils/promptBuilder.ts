import type { DailyScheduleItem, LangMode } from '../types/lms';

export function buildSingleDayPrompt(
  dayItem: DailyScheduleItem,
  extraReq = '',
  langMode: LangMode = 'zh'
): string {
  if (langMode === 'en') {
    return `Bạn là Giáo viên Tiếng Anh (IELTS & Giao Tiếp) chuyên soạn giáo án vi mô (Micro-Learning từng ngày) cho hệ thống MING HIUS 2D/3D Smart LMS v7.0. Hãy đọc tài liệu trong NotebookLM và **CHỈ SOẠN NỘI DUNG CHI TIẾT CHO ĐÚNG 1 NGÀY NÀY**, trả về **MỘT KHỐI JSON HỢP LỆ DUY NHẤT**:

- Mã ngày học (day_key): "EN-${String(dayItem.dayNum).padStart(4, '0')}"
- Mã bài gốc (lesson_id): "ENG-L${String(dayItem.dayNum).padStart(2, '0')}"
- Tiêu đề (title): "DAY ${dayItem.dayNum} (ENGLISH): ${dayItem.title}"
- Trọng tâm: "${dayItem.dailyFocus}"
${extraReq ? `- YÊU CẦU VÁ LỖ HỔNG: ${extraReq}` : ''}

Lưu ý: Trường "hanzi" chứa từ/cụm từ tiếng Anh, trường "pinyin" chứa phiên âm IPA (ví dụ /ˈfluːənt/), trường "meaning" chứa nghĩa tiếng Việt.

{
  "day_key": "EN-${String(dayItem.dayNum).padStart(4, '0')}",
  "lesson_id": "ENG-L${String(dayItem.dayNum).padStart(2, '0')}",
  "title": "DAY ${dayItem.dayNum} (ENGLISH): ...",
  "stage": "English Mastery (CEFR / IELTS)",
  "overview": "Tóm tắt mục tiêu tiếng Anh hôm nay trong 2 câu.",
  "youtube_url": "${dayItem.youtubeUrl}",
  "cultural_tip": "1 mẹo phát âm nối âm hoặc văn hóa giao tiếp tiếng Anh.",
  "boss_profile": {
    "name": "Tên Boss Tiếng Anh",
    "title": "Danh hiệu Boss",
    "taunt_cn": "Short English battle taunt!",
    "taunt_vn": "Nghĩa tiếng Việt"
  },
  "theory_sections": [
    { "heading": "1. Key Grammar & Expressions", "content_html": "<p>Giải thích chi tiết kèm ví dụ song ngữ.</p>", "pro_tip": "Mẹo nhớ nhanh." }
  ],
  "dialogues": [
    { "title": "Real-life English Dialogue", "lines": [ { "speaker": "A", "hanzi": "English line...", "pinyin": "/IPA/", "meaning": "Nghĩa tiếng Việt..." }, { "speaker": "B", "hanzi": "English reply...", "pinyin": "/IPA/", "meaning": "Nghĩa tiếng Việt..." } ] }
  ],
  "reading_passage": {
    "title": "Short English Reading",
    "chinese_text": "3-5 natural English sentences...",
    "pinyin_text": "Key vocabulary & pronunciation notes...",
    "vietnamese_translation": "Bản dịch tiếng Việt..."
  },
  "vocabulary": [
    { "hanzi": "English word/phrase", "pinyin": "/IPA/", "meaning": "Nghĩa tiếng Việt", "type": "Noun/Verb/Adj", "category": "Topic", "radical_breakdown": "Word root / collocation", "example_cn": "English example sentence.", "example_vn": "Dịch câu ví dụ." }
  ],
  "sentence_sequencing": [
    { "meaning_vn": "Nghĩa tiếng Việt", "chunks": ["Chunk 1", "Chunk 2", "Chunk 3"], "full_pinyin": "/IPA/" }
  ],
  "fill_in_blanks": [
    { "sentence_parts": ["Before ", " after."], "blank_answer": "word", "distractors": ["wrong1", "wrong2", "wrong3"], "translation": "Dịch nghĩa" }
  ],
  "practice_drills": [
    { "type": "translate_to_cn", "prompt": "Dịch sang tiếng Anh: ...", "expected_hanzi": "...", "expected_pinyin": "...", "hint": "..." }
  ],
  "quiz_bank": [
    { "skill": "Listening / Vocab / Grammar", "question": "English or Vietnamese question?", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A. ...", "explanation": "Giải thích chi tiết.", "audioText": "English word or phrase to speak" }
  ]
}`;
  }

  return `Bạn là Giáo viên Tiếng Trung chuyên soạn giáo án vi mô (Micro-Learning từng ngày) cho hệ thống MING HIUS HSK 2D/3D LMS v7.0. Hãy đọc nguồn tài liệu trong Notebook cho bài học sau và **CHỈ SOẠN NỘI DUNG CHI TIẾT CHO ĐÚNG 1 NGÀY DUY NHẤT NÀY** (không gộp nhiều ngày), trả về **MỘT KHỐI JSON HỢP LỆ DUY NHẤT**:

- Mã ngày học (day_key): "${dayItem.dayKey}"
- Mã bài gốc (lesson_id): "${dayItem.lessonCode}"
- Tiêu đề ngày học (title): "DAY ${dayItem.dayNum}: ${dayItem.title}"
- Giai đoạn (stage): "${dayItem.stage}"
- Trọng tâm riêng của ngày hôm nay: "${dayItem.dailyFocus}"
- Link YouTube (youtube_url): "${dayItem.youtubeUrl}"
${extraReq ? `- YÊU CẦU TỐI ƯU LỖ HỔNG: ${extraReq}` : ''}

Cấu trúc JSON bắt buộc (tự động dựng bài giảng + toàn bộ 5 thế giới game 2D/3D):
{
  "day_key": "${dayItem.dayKey}",
  "lesson_id": "${dayItem.lessonCode}",
  "title": "DAY ${dayItem.dayNum}: ${dayItem.title}",
  "stage": "${dayItem.stage}",
  "overview": "Tóm tắt mục tiêu riêng của Day ${dayItem.dayNum} trong 2 câu ngắn gọn.",
  "youtube_url": "${dayItem.youtubeUrl}",
  "cultural_tip": "1 mẹo văn hóa hoặc chiết tự thú vị liên quan tới bài hôm nay.",
  "boss_profile": {
    "name": "Tên Boss Kiếm Khách Hán Ngữ phù hợp bài hôm nay",
    "title": "Danh hiệu Boss",
    "taunt_cn": "Câu khiêu chiến ngắn bằng tiếng Trung",
    "taunt_vn": "Dịch nghĩa tiếng Việt"
  },
  "theory_sections": [
    { "heading": "1. Trọng điểm kiến thức Day ${dayItem.dayNum}", "content_html": "<p>Giải thích chi tiết, trực quan kèm ví dụ.</p>", "pro_tip": "Mẹo nhớ siêu tốc." }
  ],
  "dialogues": [
    { "title": "Hội thoại thực hành Day ${dayItem.dayNum}", "lines": [ { "speaker": "A", "hanzi": "...", "pinyin": "...", "meaning": "..." }, { "speaker": "B", "hanzi": "...", "pinyin": "...", "meaning": "..." } ] }
  ],
  "reading_passage": {
    "title": "Đoạn đọc hiểu ngắn Day ${dayItem.dayNum}",
    "chinese_text": "Đoạn văn 3-5 câu bám sát nội dung Day ${dayItem.dayNum}...",
    "pinyin_text": "Phiên âm Pinyin...",
    "vietnamese_translation": "Bản dịch tiếng Việt..."
  },
  "vocabulary": [
    { "hanzi": "...", "pinyin": "...", "meaning": "...", "type": "Danh từ/Động từ", "category": "Chủ đề", "radical_breakdown": "Chiết tự", "example_cn": "...", "example_vn": "..." }
  ],
  "sentence_sequencing": [
    { "meaning_vn": "Nghĩa tiếng Việt", "chunks": ["Từ 1", "Từ 2", "Từ 3"], "full_pinyin": "..." }
  ],
  "fill_in_blanks": [
    { "sentence_parts": ["Vế trước ", " vế sau"], "blank_answer": "Từ cần điền", "distractors": ["Nhiễu 1", "Nhiễu 2", "Nhiễu 3"], "translation": "Dịch nghĩa" }
  ],
  "practice_drills": [
    { "type": "translate_to_cn", "prompt": "Dịch sang tiếng Trung: ...", "expected_hanzi": "...", "expected_pinyin": "...", "hint": "..." }
  ],
  "quiz_bank": [
    { "skill": "Ngữ âm / Từ vựng / Ngữ pháp / Đọc hiểu", "question": "Câu hỏi trắc nghiệm?", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A. ...", "explanation": "Giải thích chi tiết." }
  ]
}
Lưu ý: Chỉ tập trung vào đúng 6–8 từ vựng và trọng tâm của Day ${dayItem.dayNum} để hoàn thành trọn vẹn trong 30–45 phút!`;
}
