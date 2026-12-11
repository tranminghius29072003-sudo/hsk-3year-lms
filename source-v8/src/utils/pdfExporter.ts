import type { LessonJSON, VocabItem } from '../types/lms';

function esc(s?: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const PRINT_STYLES = `
  @page { size: A4; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    color: #1e1b18; line-height: 1.55; font-size: 11.5pt; margin: 0; background: #fff;
  }
  .hanzi { font-family: 'Noto Serif SC', 'KaiTi', 'Microsoft YaHei', serif; }
  .hero {
    background: linear-gradient(135deg, #991b1b, #d97706);
    color: #fff; padding: 18px 22px; border-radius: 14px; margin-bottom: 16px;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .hero-badge {
    display: inline-block; background: rgba(255,255,255,0.2); padding: 3px 10px;
    border-radius: 999px; font-size: 9pt; font-weight: 800; letter-spacing: 0.4px;
  }
  .hero h1 { font-size: 17pt; margin: 8px 0 4px; line-height: 1.3; }
  .hero p { margin: 0; font-size: 10pt; opacity: 0.92; }
  .quote-box {
    background: #fffbeb; border-left: 4px solid #d97706; padding: 12px 14px;
    border-radius: 8px; margin-bottom: 14px; -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  h2 {
    font-size: 13pt; color: #991b1b; border-bottom: 2px solid #f3d6c8;
    padding-bottom: 4px; margin: 18px 0 10px; page-break-after: avoid;
  }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .box {
    border: 1px solid #e5d5cd; background: #fcfaf8; border-radius: 10px;
    padding: 11px 13px; margin-bottom: 10px; page-break-inside: avoid;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .pill {
    display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 8.5pt;
    font-weight: 800; margin-bottom: 4px; -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .pill-easy { background: #dcfce7; color: #166534; }
  .pill-thinking { background: #fef3c7; color: #92400e; }
  .pill-real { background: #fee2e2; color: #991b1b; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 12px; font-size: 10pt; }
  th, td { border: 1px solid #e5d5cd; padding: 7px 9px; text-align: left; vertical-align: top; }
  th { background: #f8ede8; color: #7f1d1d; font-weight: 800; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .rice-row { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
  .rice-box {
    width: 42px; height: 42px; border: 1.5px solid #991b1b; position: relative;
    display: flex; align-items: center; justify-content: center; font-size: 22pt;
    color: rgba(153, 27, 27, 0.25); background: #fff;
  }
  .rice-box::before {
    content: ""; position: absolute; left: 50%; top: 0; bottom: 0; border-left: 1px dashed #e2e8f0;
  }
  .rice-box::after {
    content: ""; position: absolute; top: 50%; left: 0; right: 0; border-top: 1px dashed #e2e8f0;
  }
  .write-line { border-bottom: 1px dotted #94a3b8; height: 22px; margin: 6px 0; }
  .page-break { page-break-before: always; }
  .no-print {
    position: sticky; top: 0; background: #1e293b; color: #fff; padding: 10px 16px;
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;
    border-radius: 10px;
  }
  .no-print button {
    background: #f59e0b; color: #111; border: none; padding: 8px 16px;
    border-radius: 8px; font-weight: 800; cursor: pointer; font-size: 10.5pt;
  }
  @media print { .no-print { display: none !important; } }
`;

function openPrintableWindow(title: string, bodyHtml: string): void {
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    alert('⚠️ Trình duyệt đang chặn cửa sổ bật lên (Popup). Hãy cho phép Popup để xuất PDF đẹp nhé!');
    return;
  }
  win.document.open();
  win.document.write(`<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Noto+Serif+SC:wght@600;800&display=swap" rel="stylesheet" />
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <div class="no-print">
    <span>📄 Bản xem trước PDF A4 chuẩn in ấn (Hán tự + Pinyin + Tiếng Việt sắc nét)</span>
    <button onclick="window.print()">🖨️ Lưu thành PDF / In ngay</button>
  </div>
  ${bodyHtml}
  <script>
    window.onload = function() { setTimeout(function() { window.print(); }, 450); };
  </script>
</body>
</html>`);
  win.document.close();
}

export function exportLessonToPDF(lesson: LessonJSON): void {
  const today = new Date().toISOString().slice(0, 10);

  const objectivesHtml =
    lesson.objectives?.length || lesson.lesson_parts?.length
      ? `<div class="grid-2">
          ${
            lesson.objectives?.length
              ? `<div class="box"><strong>🎯 Mục tiêu bài học</strong><ul>${lesson.objectives
                  .map((o) => `<li>${esc(o)}</li>`)
                  .join('')}</ul></div>`
              : ''
          }
          ${
            lesson.lesson_parts?.length
              ? `<div class="box"><strong>🗺️ Cấu trúc các phần học</strong><ol>${lesson.lesson_parts
                  .map((p) => `<li>${esc(p)}</li>`)
                  .join('')}</ol></div>`
              : ''
          }
        </div>`
      : '';

  const storiesHtml = lesson.story_scenarios?.length
    ? `<h2>😂 Phần 1: Câu Chuyện Tình Huống Dẫn Dắt & Tư Duy Mở</h2>
       ${lesson.story_scenarios
         .map(
           (sc) => `<div class="box">
             <strong>${esc(sc.title)}</strong>
             <p style="margin:6px 0;">${esc(sc.story)}</p>
             <p style="margin:6px 0; color:#991b1b;"><strong>❓ Câu hỏi tư duy mở:</strong> ${esc(sc.thinking_question)}</p>
             <div class="write-line"></div>
             <div style="font-size:9.5pt; color:#475569;"><em>💡 Gợi ý mở: ${esc(sc.open_answer_guide)}</em></div>
           </div>`
         )
         .join('')}`
    : '';

  const theoryHtml = lesson.theory_sections?.length
    ? `<h2>📘 Phần 2: Lý Thuyết Siêu Chi Tiết</h2>
       ${lesson.theory_sections
         .map(
           (sec) => `<div class="box">
             <strong>${esc(sec.heading)}</strong>
             <div style="margin-top:6px;">${sec.content_html}</div>
             ${sec.deep_explanation ? `<p style="font-size:10pt; margin:6px 0;"><strong>🧠 Hiểu tận gốc:</strong> ${esc(sec.deep_explanation)}</p>` : ''}
             ${
               sec.examples?.length
                 ? `<ul>${sec.examples
                     .map((ex) => `<li><strong class="hanzi">${esc(ex.cn)}</strong> (${esc(ex.pinyin)}) — ${esc(ex.vn)}</li>`)
                     .join('')}</ul>`
                 : ''
             }
             ${sec.pro_tip ? `<div style="font-size:9.5pt; color:#92400e;">💡 <strong>Mẹo nhớ:</strong> ${esc(sec.pro_tip)}</div>` : ''}
           </div>`
         )
         .join('')}`
    : '';

  const vocabHtml = lesson.vocabulary?.length
    ? `<h2>🀄 Từ Vựng Trọng Tâm & Luyện Viết Ô Mễ (米字格)</h2>
       <table>
         <thead><tr><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa & Chiết tự</th><th>Ví dụ</th></tr></thead>
         <tbody>
           ${lesson.vocabulary
             .map(
               (v) => `<tr>
                 <td class="hanzi" style="font-size:18pt; font-weight:800; color:#991b1b;">${esc(v.hanzi)}</td>
                 <td><strong>${esc(v.pinyin)}</strong><br/><span style="font-size:8.5pt;color:#64748b;">${esc(v.type)}</span></td>
                 <td><strong>${esc(v.meaning)}</strong>${v.radical_breakdown ? `<br/><span style="font-size:9pt;color:#64748b;">🧩 ${esc(v.radical_breakdown)}</span>` : ''}</td>
                 <td><span class="hanzi">${esc(v.example_cn)}</span><br/><span style="font-size:9pt;color:#64748b;">${esc(v.example_vn)}</span></td>
               </tr>`
             )
             .join('')}
         </tbody>
       </table>
       <div class="box">
         <strong>✍️ Khung tập viết Ô Mễ (Tô & viết lại mỗi chữ 4 lần):</strong>
         ${lesson.vocabulary
           .slice(0, 6)
           .map(
             (v) => `<div class="rice-row">
               <div class="rice-box hanzi" style="color:#991b1b;">${esc(v.hanzi.slice(0, 1))}</div>
               <div class="rice-box hanzi">${esc(v.hanzi.slice(0, 1))}</div>
               <div class="rice-box"></div>
               <div class="rice-box"></div>
               <div class="rice-box"></div>
             </div>`
           )
           .join('')}
       </div>`
    : '';

  const dialogueHtml = lesson.dialogues?.length
    ? `<h2>🗣️ Hội Thoại Thực Hành</h2>
       ${lesson.dialogues
         .map(
           (d) => `<div class="box">
             <strong>${esc(d.title)}</strong>
             ${d.lines
               .map(
                 (l) => `<p style="margin:5px 0;"><strong>${esc(l.speaker)}:</strong> <span class="hanzi" style="font-size:13pt;font-weight:700;">${esc(l.hanzi)}</span> <em>(${esc(l.pinyin)})</em> — ${esc(l.meaning)}</p>`
               )
               .join('')}
           </div>`
         )
         .join('')}`
    : '';

  const exercisesHtml = lesson.tiered_exercises?.length
    ? `<div class="page-break"></div>
       <h2>📝 Phần 3: Bài Tập Áp Dụng Phân Tầng (50% Dễ • 30% Tư duy • 20% Thực tế)</h2>
       ${lesson.tiered_exercises
         .map((ex) => {
           const pillCls = ex.tier === 'easy' ? 'pill-easy' : ex.tier === 'thinking' ? 'pill-thinking' : 'pill-real';
           const pillTxt = ex.tier === 'easy' ? '🟢 DỄ (50%)' : ex.tier === 'thinking' ? '🟡 TƯ DUY (30%)' : '🔴 THỰC TẾ (20%)';
           return `<div class="box">
             <span class="pill ${pillCls}">${pillTxt}</span>
             <div><strong>${esc(ex.title)}</strong> — <span style="font-size:9.5pt;color:#475569;">${esc(ex.instruction)}</span></div>
             ${ex.sub_items
               .map(
                 (s) => `<div style="margin-top:6px;">${esc(s.prompt)}<div class="write-line"></div></div>`
               )
               .join('')}
           </div>`;
         })
         .join('')}`
    : '';

  const summaryHtml = `
    ${
      lesson.brainstorm_prompts?.length || lesson.summary_points?.length
        ? `<h2>🧠 Brainstorm & 📌 Summary Chốt Kiến Thức</h2>
           <div class="grid-2">
             <div class="box"><strong>🧠 Brainstorm</strong><ul>${(lesson.brainstorm_prompts || [])
               .map((b) => `<li>${esc(b)}</li>`)
               .join('')}</ul><div class="write-line"></div><div class="write-line"></div></div>
             <div class="box"><strong>📌 Summary</strong><ol>${(lesson.summary_points || [])
               .map((s) => `<li>${esc(s)}</li>`)
               .join('')}</ol></div>
           </div>`
        : ''
    }
    ${
      lesson.next_day_bridge
        ? `<div class="quote-box"><strong>🌉 Câu hỏi tư duy dẫn dắt sang ngày tiếp theo:</strong><br/>"${esc(lesson.next_day_bridge.teaser_question)}"<br/><span style="font-size:9.5pt;color:#7f1d1d;">⏭️ ${esc(lesson.next_day_bridge.preview_topic)}</span></div>`
        : ''
    }
  `;

  const answerKeyHtml = lesson.tiered_exercises?.length
    ? `<div class="page-break"></div>
       <h2>✅ PHỤ LỤC ĐÁP ÁN CHUẨN (Tự đối chiếu sau khi làm xong)</h2>
       ${lesson.tiered_exercises
         .map(
           (ex) => `<div class="box" style="padding:8px 12px;">
             <strong>${esc(ex.title)}</strong>
             <ul style="margin:4px 0 0;">${ex.sub_items
               .map((s) => `<li><strong>${esc(s.prompt.slice(0, 2))}</strong> ${esc(s.sample_answer)}</li>`)
               .join('')}</ul>
           </div>`
         )
         .join('')}`
    : '';

  const body = `
    <div class="hero">
      <span class="hero-badge">MING HIUS 2D/3D SMART LMS • ${esc(lesson.day_key)} • ${esc(lesson.lesson_id)} • ${today}</span>
      <h1>${esc(lesson.title)}</h1>
      <p>${esc(lesson.day_focus_type || lesson.stage)} — ${esc(lesson.overview)}</p>
    </div>
    ${
      lesson.motivation_quote
        ? `<div class="quote-box"><strong>✨ "${esc(lesson.motivation_quote.quote)}"</strong>${lesson.motivation_quote.author ? ` — <em>${esc(lesson.motivation_quote.author)}</em>` : ''}${lesson.motivation_quote.tip ? `<div style="margin-top:4px;font-size:10pt;">💡 ${esc(lesson.motivation_quote.tip)}</div>` : ''}</div>`
        : ''
    }
    ${objectivesHtml}
    ${storiesHtml}
    ${theoryHtml}
    ${vocabHtml}
    ${dialogueHtml}
    ${exercisesHtml}
    ${summaryHtml}
    ${answerKeyHtml}
  `;

  openPrintableWindow(`${lesson.day_key} - ${lesson.title}`, body);
}

export function exportVocabBookToPDF(vocabBank: VocabItem[]): void {
  const today = new Date().toISOString().slice(0, 10);
  const body = `
    <div class="hero">
      <span class="hero-badge">MING HIUS SMART LMS • SỔ TỪ VỰNG CÁ NHÂN • ${today}</span>
      <h1>📖 Sổ Từ Vựng Tích Lũy (${vocabBank.length} từ)</h1>
      <p>Tự động tổng hợp từ hành trình học tập — in ra hoặc lưu PDF để ôn nhanh mọi lúc mọi nơi.</p>
    </div>
    <table>
      <thead><tr><th>#</th><th>Từ vựng</th><th>Pinyin / IPA</th><th>Nghĩa tiếng Việt</th><th>Ví dụ</th><th>Ngày</th></tr></thead>
      <tbody>
        ${vocabBank
          .map(
            (v, idx) => `<tr>
              <td>${idx + 1}</td>
              <td class="hanzi" style="font-size:15pt;font-weight:800;color:#991b1b;">${esc(v.hanzi)}</td>
              <td><strong>${esc(v.pinyin)}</strong></td>
              <td>${esc(v.meaning)}${v.radical_breakdown ? `<br/><span style="font-size:8.5pt;color:#64748b;">${esc(v.radical_breakdown)}</span>` : ''}</td>
              <td><span class="hanzi">${esc(v.example_cn)}</span><br/><span style="font-size:8.5pt;color:#64748b;">${esc(v.example_vn)}</span></td>
              <td style="font-size:9pt;">${esc(v.dayKey)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;
  openPrintableWindow(`MING_HIUS_Vocab_Book_${today}`, body);
}
