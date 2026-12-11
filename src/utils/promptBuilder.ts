import type { DailyScheduleItem, LangMode } from '../types/lms';

export function buildSingleDayPrompt(
  dayItem: DailyScheduleItem,
  extraReq = '',
  langMode: LangMode = 'zh'
): string {
  const focusCycle = ((Math.max(1, dayItem.dayNum) - 1) % 4) + 1;
  const focusMap: Record<number, string> = {
    1: 'Ngày 1/4: TỪ VỰNG & CHIẾT TỰ',
    2: 'Ngày 2/4: NGỮ PHÁP CHUYÊN SÂU',
    3: 'Ngày 3/4: MẪU CÂU & HỘI THOẠI',
    4: 'Ngày 4/4: LUYỆN TẬP TỔNG HỢP',
  };
  const focus = focusMap[focusCycle];
  const isEn = langMode === 'en';
  const dk = isEn ? `EN-${String(dayItem.dayNum).padStart(4, '0')}` : dayItem.dayKey;

  return `Soạn ĐÚNG 1 NGÀY (${dk} | ${dayItem.lessonCode} | ${focus}) cho bài "${dayItem.title}"${isEn ? ' (TIẾNG ANH, hanzi=từ EN, pinyin=IPA)' : ''}. Trọng tâm: ${dayItem.dailyFocus}.${extraReq ? ` Vá lỗi: ${extraReq}.` : ''}
CHỈ TRẢ VỀ 1 KHỐI JSON HỢP LỆ DUY NHẤT gồm các key:
- day_key:"${dk}", lesson_id:"${dayItem.lessonCode}", title:"DAY ${dayItem.dayNum}: ${dayItem.title}", stage:"${dayItem.stage}", day_focus_type:"${focus}", youtube_url:"${dayItem.youtubeUrl}", overview:"2 câu giới thiệu"
- motivation_quote:{quote,author,tip}
- objectives:[4 mục tiêu], lesson_parts:[5 phần học]
- story_scenarios: 3 tình huống/truyện cười dẫn dắt {title,story,thinking_question,open_answer_guide} (đáp án mở)
- theory_sections: 2 mục lý thuyết SIÊU CHI TIẾT dễ hiểu {heading,focus_tag,content_html,deep_explanation,examples:[{cn,pinyin,vn}],pro_tip}
- vocabulary: 6-8 từ {hanzi,pinyin,meaning,type,category,radical_breakdown,example_cn,example_vn}
- dialogues:[{title,lines:[{speaker,hanzi,pinyin,meaning}]}] (4 câu)
- reading_passage:{title,chinese_text,pinyin_text,vietnamese_translation}
- tiered_exercises: 10 bài (mỗi bài 2 sub_items:{prompt,hint,sample_answer}) chia 5 tier:"easy" (50%), 3 tier:"thinking" (30%), 2 tier:"real_world" (20%) dạng {id,tier,title,instruction,sub_items}
- quiz_bank: 4 câu {skill,question,options:["A.","B.","C.","D."],answer,explanation,audioText}
- brainstorm_prompts:[2 câu], summary_points:[3 ý], next_day_bridge:{teaser_question,preview_topic}
LUẬT BẮT BUỘC: 100% bài tập & quiz CHỈ ĐƯỢC hỏi đúng từ vựng/ngữ pháp/mẫu câu ĐÃ DẠY trong phần theory_sections, vocabulary, dialogues của bài này — tuyệt đối không đố từ lạ chưa học!`;
}
