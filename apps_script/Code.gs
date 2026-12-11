/**
 * ============================================================================
 * MING HIUS CHINESE LMS v6.0 — SINGLE-DAY ENGINE + WORKSPACE + ZALO BOT
 * ============================================================================
 */

const CONFIG = {
  WEB_APP_URL: "https://tranminghius29072003-sudo.github.io/hsk-3year-lms/",
  USER_EMAIL: Session.getActiveUser().getEmail() || "tranminghius29072003@gmail.com",
  USER_NAME: "Trần Minh Hiếu",

  ZALO_BOT_MODE: "ZALO_BOT",
  ZALO_ACCESS_TOKEN: "409966213452671299:YettqxkMozbQYerLbTEnhOeXfagqUrAyaOJiwdsuKUsdfjFfsbKMoGRCTgtuIobS",
  ZALO_USER_ID: "700746b501e3e8bdb1f2",

  CALENDAR_STUDY_HOUR: 19,
  CLASSROOM_COURSE_NAME: "HSK 1 → HSK 5 (Lộ Trình 1.095 Ngày - Ming Hius)",

  SHEET_ROADMAP: "Lộ Trình Chi Tiết",
  SHEET_OVERVIEW: "Tổng Quan 3 Năm",
  SHEET_LESSONS_DB: "LMS_Lessons_JSON",
  SHEET_VOCAB_DB: "LMS_Vocab_Bank",
  SHEET_QUIZ_BANK: "LMS_Quiz_Bank",
  SHEET_STUDY_LOGS: "LMS_Study_Logs"
};

function setupLMSDatabase(silentMode) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const schemas = {
    [CONFIG.SHEET_LESSONS_DB]: [
      "DayKey", "STT", "Title", "UpdatedAt", "Summary", "JSON_Payload", "UserNotes", "BestScore", "Attempts"
    ],
    [CONFIG.SHEET_VOCAB_DB]: [
      "VocabID", "Hanzi", "Pinyin", "Meaning", "WordType", "Category", "RadicalBreakdown", "ExampleCN", "ExampleVN", "DayKey", "SRS_Box", "NextReviewDate", "WrongCount"
    ],
    [CONFIG.SHEET_QUIZ_BANK]: [
      "QuestionID", "DayKey", "SkillType", "Question", "Options_JSON", "CorrectAnswer", "Explanation", "WrongCount", "LastPracticed"
    ],
    [CONFIG.SHEET_STUDY_LOGS]: [
      "Timestamp", "DateStr", "ActionType", "DayKey", "LessonTitle", "Score", "DurationMinutes", "XP_Earned", "WeakPoints"
    ]
  };

  Object.keys(schemas).forEach(function(sheetName) {
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(schemas[sheetName]);
      sheet.getRange(1, 1, 1, schemas[sheetName].length)
           .setBackground("#991b1b")
           .setFontColor("#FFFFFF")
           .setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
  });

  if (!silentMode) {
    SpreadsheetApp.getUi().alert("✅ Đã khởi tạo thành công Database LMS v8.5!");
  }
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🀄 HSK 3-Year LMS v8")
    .addItem("1. Khởi tạo Database LMS", "setupLMSDatabase")
    .addItem("2. Cài đặt Trigger nhắc học & báo cáo (Ngày/Tuần/Tháng/Năm)", "installAutomatedTriggers")
    .addSeparator()
    .addItem("3. Đồng bộ 30 ngày tới vào Google Calendar", "syncNext30DaysToCalendar")
    .addItem("4. Tạo khóa học trên Google Classroom", "ensureGoogleClassroomCourse")
    .addItem("5. Gửi Bài Hôm Nay + Xem Trước Ngày Mai (Zalo + Email)", "sendDailyMorningReminder")
    .addItem("6. Gửi Báo Cáo Ngày (Zalo + Email)", "sendDailyEveningReport")
    .addItem("7. Gửi Báo Cáo Tuần (Zalo + Email)", "sendWeeklyProgressReport")
    .addItem("8. Gửi Báo Cáo Tháng (Zalo + Email)", "sendMonthlyProgressReport")
    .addItem("9. Gửi Báo Cáo Năm (Zalo + Email)", "sendYearlyProgressReport")
    .addItem("10. Xuất báo cáo học tập sang Google Docs", "exportProgressReportToDoc")
    .addItem("11. Đọc & Trả lời tin nhắn Zalo ngay", "pollZaloBotUpdates")
    .addToUi();
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "syncAll";
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    if (action === "syncAll") {
      return jsonResponse({
        status: "success",
        timestamp: new Date().toISOString(),
        roadmap: getSheetDataAsObjects(ss.getSheetByName(CONFIG.SHEET_ROADMAP)),
        lessons: getSheetDataAsObjects(ss.getSheetByName(CONFIG.SHEET_LESSONS_DB)),
        vocab: getSheetDataAsObjects(ss.getSheetByName(CONFIG.SHEET_VOCAB_DB)),
        quizBank: getSheetDataAsObjects(ss.getSheetByName(CONFIG.SHEET_QUIZ_BANK)),
        logs: getSheetDataAsObjects(ss.getSheetByName(CONFIG.SHEET_STUDY_LOGS))
      });
    }
    return jsonResponse({ status: "error", message: "Unknown GET action" });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    const payload = JSON.parse(e.postData.contents || "{}");

    // 1. Detect Interactive Zalo Bot Webhook message (học qua chat box Zalo khi đi xa)
    const zaloMsg = extractZaloIncomingMessage(payload);
    if (zaloMsg) {
      handleZaloChatCommand(ss, zaloMsg.chatId, zaloMsg.text);
      return jsonResponse({ status: "ok", handled: "zalo_chat" });
    }

    const action = payload.action;

    if (action === "saveLessonPackage") return handleSaveLessonPackage(ss, payload);
    if (action === "updateProgress") return handleUpdateProgress(ss, payload);
    if (action === "saveQuizResult") return handleSaveQuizResult(ss, payload);
    if (action === "saveNote") return handleSaveNote(ss, payload);
    if (action === "updateVocabSRS") return handleUpdateVocabSRS(ss, payload);
    if (action === "setupEverythingAuto") {
      setupLMSDatabase(true);
      const triggerCount = installAutomatedTriggers(true);
      let calEvents = 0;
      try { calEvents = syncNext30DaysToCalendar(true); } catch (e) {}
      sendZaloNotification("⚡ HỆ THỐNG MING HIUS LMS v8.5 ĐÃ BẬT AUTO 100%!\n• Database Sheet: Sẵn sàng\n• Lịch tự động: " + triggerCount + " triggers (Nhắc sáng 6:30, Báo cáo Ngày/Tuần/Tháng/Năm & Calendar)\n• Đã đồng bộ thêm " + calEvents + " lịch học Google Calendar!");
      return jsonResponse({
        status: "success",
        message: "⚡ Đã kích hoạt AUTO 100%: Database + " + triggerCount + " Trigger tự động (Zalo/Email/Calendar)!"
      });
    }
    if (action === "installTriggers") {
      const triggerCount = installAutomatedTriggers(true);
      return jsonResponse({
        status: "success",
        message: "✅ Đã cài đặt thành công " + triggerCount + " Trigger tự động ngay từ Web!"
      });
    }
    if (action === "deleteDaysData") return handleDeleteDaysData(ss, payload);
    if (action === "resetAllData") return handleResetAllData(ss);
    if (action === "sendMorningNow") {
      sendDailyMorningReminder();
      return jsonResponse({ status: "success", message: "Đã gửi bài học hôm nay + ngày mai qua Zalo & Email!" });
    }
    if (action === "sendReport") {
      const p = String(payload.period || "daily");
      if (p === "daily") sendDailyEveningReport();
      else if (p === "weekly") sendWeeklyProgressReport();
      else if (p === "monthly") sendMonthlyProgressReport();
      else if (p === "yearly") sendYearlyProgressReport();
      return jsonResponse({ status: "success", message: "Đã gửi báo cáo " + p + " qua Zalo & Email!" });
    }
    if (action === "syncCalendar") {
      const count = syncNext30DaysToCalendar(true);
      return jsonResponse({ status: "success", createdEvents: count });
    }
    if (action === "syncClassroom") {
      const res = pushLessonToGoogleClassroom(payload.lessonCode, payload.lessonTitle, payload.lessonOverview, payload.youtubeUrl);
      return jsonResponse(res);
    }
    if (action === "exportDocReport") {
      const url = exportProgressReportToDoc(true);
      return jsonResponse({ status: "success", docUrl: url });
    }
    return jsonResponse({ status: "error", message: "Unknown POST action: " + action });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

function handleSaveLessonPackage(ss, payload) {
  const lessonData = payload.lessonData;
  const stt = payload.stt;
  const dayKey = payload.dayKey || lessonData.day_key || lessonData.lesson_id;
  const nowStr = new Date().toISOString();

  const lessonSheet = ss.getSheetByName(CONFIG.SHEET_LESSONS_DB);
  upsertRowByKey(lessonSheet, 0, dayKey, [
    dayKey, stt || "", lessonData.title || "", nowStr,
    lessonData.overview || "", JSON.stringify(lessonData),
    payload.notes || "", 0, 0
  ]);

  const vocabSheet = ss.getSheetByName(CONFIG.SHEET_VOCAB_DB);
  const existingVocab = getColumnValues(vocabSheet, 2);
  if (Array.isArray(lessonData.vocabulary)) {
    lessonData.vocabulary.forEach(function(v, idx) {
      if (!existingVocab.includes(v.hanzi)) {
        vocabSheet.appendRow([
          dayKey + "-V" + (idx + 1),
          v.hanzi || "", v.pinyin || "", v.meaning || "",
          v.type || "Từ vựng", v.category || "Chung",
          v.radical_breakdown || "", v.example_cn || "", v.example_vn || "",
          dayKey, 1, Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd"), 0
        ]);
      }
    });
  }

  const quizSheet = ss.getSheetByName(CONFIG.SHEET_QUIZ_BANK);
  if (Array.isArray(lessonData.quiz_bank)) {
    lessonData.quiz_bank.forEach(function(q, idx) {
      const qId = dayKey + "-Q" + (idx + 1);
      upsertRowByKey(quizSheet, 0, qId, [
        qId, dayKey, q.skill || "Tổng hợp",
        q.question || "", JSON.stringify(q.options || []),
        q.answer || "", q.explanation || "", 0, nowStr
      ]);
    });
  }

  updateRoadmapStatus(ss, stt, "Đang học");
  return jsonResponse({ status: "success" });
}

function handleUpdateProgress(ss, payload) {
  const stt = payload.stt;
  const dayKey = payload.dayKey || payload.lessonId;
  const lessonTitle = payload.lessonTitle;
  const status = payload.status;
  const score = payload.score;
  const durationMinutes = payload.durationMinutes;
  const xpEarned = payload.xpEarned;
  const weakPoints = payload.weakPoints;
  const sendEmail = payload.sendEmail;
  const completedDateStr = payload.completedDate || Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd");

  if (status && payload.updateSheetRow !== false) {
    updateRoadmapStatus(ss, stt, status);
  }

  const logSheet = ss.getSheetByName(CONFIG.SHEET_STUDY_LOGS);
  logSheet.appendRow([
    new Date().toISOString(), completedDateStr,
    status === "Hoàn thành" ? "COMPLETE_DAY" : "STUDY_SESSION",
    dayKey || "", lessonTitle || "", score || 0,
    durationMinutes || 25, xpEarned || 50, weakPoints || "Không có"
  ]);

  if (sendEmail && status === "Hoàn thành") {
    sendSessionCompletionEmail(dayKey, lessonTitle, score, durationMinutes, weakPoints);
    sendZaloNotification(
      "✅ HOÀN THÀNH BÀI HỌC (" + completedDateStr + ")\n" +
      "📅 Mục: [" + dayKey + "] " + lessonTitle + "\n" +
      "🎯 Điểm số: " + score + "/100 | ⏱️ Thời gian: " + durationMinutes + " phút\n" +
      "📝 Ghi chú: " + (weakPoints || "Nắm vững kiến thức")
    );
  }
  return jsonResponse({ status: "success" });
}

function handleSaveQuizResult(ss, payload) {
  const dayKey = payload.dayKey || payload.lessonId;
  const score = payload.score;
  const wrongQuestionIds = payload.wrongQuestionIds;

  const lessonSheet = ss.getSheetByName(CONFIG.SHEET_LESSONS_DB);
  const data = lessonSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(dayKey)) {
      lessonSheet.getRange(i + 1, 8).setValue(Math.max(Number(data[i][7]) || 0, score));
      lessonSheet.getRange(i + 1, 9).setValue((Number(data[i][8]) || 0) + 1);
      break;
    }
  }
  if (Array.isArray(wrongQuestionIds) && wrongQuestionIds.length > 0) {
    const quizSheet = ss.getSheetByName(CONFIG.SHEET_QUIZ_BANK);
    const qData = quizSheet.getDataRange().getValues();
    for (let i = 1; i < qData.length; i++) {
      if (wrongQuestionIds.includes(String(qData[i][0]))) {
        quizSheet.getRange(i + 1, 8).setValue((Number(qData[i][7]) || 0) + 1);
      }
    }
  }
  return jsonResponse({ status: "success" });
}

function handleSaveNote(ss, payload) {
  const dayKey = payload.dayKey || payload.lessonId;
  const notes = payload.notes;
  const lessonSheet = ss.getSheetByName(CONFIG.SHEET_LESSONS_DB);
  const data = lessonSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(dayKey)) {
      lessonSheet.getRange(i + 1, 7).setValue(notes);
      break;
    }
  }
  return jsonResponse({ status: "success" });
}

function handleUpdateVocabSRS(ss, payload) {
  const vocabId = payload.vocabId;
  const srsBox = payload.srsBox;
  const nextReviewDate = payload.nextReviewDate;
  const wrongDelta = payload.wrongDelta;
  const vocabSheet = ss.getSheetByName(CONFIG.SHEET_VOCAB_DB);
  const data = vocabSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(vocabId)) {
      vocabSheet.getRange(i + 1, 11).setValue(srsBox);
      vocabSheet.getRange(i + 1, 12).setValue(nextReviewDate);
      if (wrongDelta) {
        vocabSheet.getRange(i + 1, 13).setValue((Number(data[i][12]) || 0) + wrongDelta);
      }
      break;
    }
  }
  return jsonResponse({ status: "success" });
}

function syncNext30DaysToCalendar(silentMode) {
  const cal = CalendarApp.getDefaultCalendar();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEET_ROADMAP);
  const data = sheet.getDataRange().getValues();
  let created = 0;

  for (let i = 1; i < data.length && created < 30; i++) {
    if (String(data[i][13]).trim() === "Hoàn thành") continue;
    const rawDate = data[i][6];
    if (!rawDate) continue;
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) continue;

    d.setHours(CONFIG.CALENDAR_STUDY_HOUR, 0, 0, 0);
    const end = new Date(d.getTime() + 45 * 60 * 1000);
    const code = data[i][7];
    const title = data[i][9];
    const evTitle = "🀄 [HSK LMS] " + code + " — " + title;

    const existing = cal.getEventsForDay(d, { search: String(code) });
    if (existing.length === 0) {
      const ev = cal.createEvent(evTitle, d, end, {
        description: "Giai đoạn: " + data[i][1] + "\nNhiệm vụ: " + data[i][12] + "\nLink học: " + CONFIG.WEB_APP_URL
      });
      ev.addPopupReminder(15);
      created++;
    }
  }
  if (!silentMode) SpreadsheetApp.getUi().alert("✅ Đã đồng bộ " + created + " sự kiện vào Google Calendar!");
  return created;
}

function ensureGoogleClassroomCourse(silentMode) {
  const token = ScriptApp.getOAuthToken();
  const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
  const listRes = UrlFetchApp.fetch("https://classroom.googleapis.com/v1/courses?teacherId=me&courseStates=ACTIVE", {
    method: "get", headers: headers, muteHttpExceptions: true
  });
  const listJson = JSON.parse(listRes.getContentText() || "{}");
  if (Array.isArray(listJson.courses)) {
    const found = listJson.courses.find(function(c) { return c.name === CONFIG.CLASSROOM_COURSE_NAME; });
    if (found) {
      if (!silentMode) SpreadsheetApp.getUi().alert("✅ Khóa học Google Classroom đã sẵn sàng:\n" + found.alternateLink);
      return found;
    }
  }
  const createRes = UrlFetchApp.fetch("https://classroom.googleapis.com/v1/courses", {
    method: "post", headers: headers,
    payload: JSON.stringify({
      name: CONFIG.CLASSROOM_COURSE_NAME,
      section: "Lộ trình 1.095 Ngày",
      description: "Tích hợp NotebookLM JSON + Web LMS: " + CONFIG.WEB_APP_URL,
      ownerId: "me", courseState: "ACTIVE"
    }),
    muteHttpExceptions: true
  });
  return JSON.parse(createRes.getContentText() || "{}");
}

function pushLessonToGoogleClassroom(lessonCode, lessonTitle, lessonOverview, youtubeUrl) {
  try {
    const course = ensureGoogleClassroomCourse(true);
    if (!course || !course.id) {
      return { status: "fallback", message: "Chưa bật Classroom API.", classroomUrl: "https://classroom.google.com/" };
    }
    const token = ScriptApp.getOAuthToken();
    const materials = [{ link: { url: CONFIG.WEB_APP_URL, title: "Mở Phòng Học (" + lessonCode + ")" } }];
    if (youtubeUrl && youtubeUrl.startsWith("http")) materials.push({ link: { url: youtubeUrl, title: "Video Bài Giảng" } });

    const cwRes = UrlFetchApp.fetch("https://classroom.googleapis.com/v1/courses/" + course.id + "/courseWork", {
      method: "post",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      payload: JSON.stringify({
        title: "[" + lessonCode + "] " + lessonTitle,
        description: (lessonOverview || "") + "\nLink Web: " + CONFIG.WEB_APP_URL,
        materials: materials, workType: "ASSIGNMENT", state: "PUBLISHED", maxPoints: 100
      }),
      muteHttpExceptions: true
    });
    const cwData = JSON.parse(cwRes.getContentText() || "{}");
    return { status: "success", courseUrl: course.alternateLink, assignmentUrl: cwData.alternateLink || course.alternateLink };
  } catch (err) {
    return { status: "error", message: err.toString(), classroomUrl: "https://classroom.google.com/" };
  }
}

function installAutomatedTriggers(silentMode) {
  ScriptApp.getProjectTriggers().forEach(function(t) { ScriptApp.deleteTrigger(t); });
  // 06:30 hàng ngày: Gửi bài học hôm nay + xem trước ngày mai (Zalo + Email)
  ScriptApp.newTrigger("sendDailyMorningReminder").timeBased().everyDays(1).atHour(6).nearMinute(30).create();
  // 21:00 hàng ngày: Báo cáo kết quả học tập NGÀY (Zalo + Email)
  ScriptApp.newTrigger("sendDailyEveningReport").timeBased().everyDays(1).atHour(21).create();
  // 20:00 Chủ Nhật: Báo cáo TUẦN (Zalo + Email) + tự đồng bộ lịch Calendar 30 ngày tới
  ScriptApp.newTrigger("sendWeeklyProgressReport").timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(20).create();
  // 20:00 ngày 28 hàng tháng: Báo cáo THÁNG (Zalo + Email)
  ScriptApp.newTrigger("sendMonthlyProgressReport").timeBased().onMonthDay(28).atHour(20).create();
  // 20:00 ngày 31/12: Báo cáo NĂM (Zalo + Email)
  ScriptApp.newTrigger("checkAndSendYearlyReport").timeBased().onMonthDay(31).atHour(20).create();
  // Tự động đồng bộ Calendar mỗi Chủ Nhật 07:00 sáng
  ScriptApp.newTrigger("autoWeeklyCalendarSync").timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(7).create();
  // Tự động đọc & trả lời tin nhắn Zalo Bot (/hoc, /check, /quiz, /tu...) mỗi 1 phút
  ScriptApp.newTrigger("pollZaloBotUpdates").timeBased().everyMinutes(1).create();
  if (!silentMode) {
    SpreadsheetApp.getUi().alert("✅ Đã kích hoạt đủ 7 lịch tự động (gồm tự động trả lời Chat Box Zalo mỗi 1 phút + Nhắc học + Báo cáo Ngày/Tuần/Tháng/Năm)!");
  }
  return 7;
}

function pollZaloBotUpdates() {
  if (!CONFIG.ZALO_ACCESS_TOKEN) return;
  const props = PropertiesService.getScriptProperties();
  const lastId = Number(props.getProperty("ZALO_LAST_UPDATE_ID") || 0);
  const url = "https://bot-api.zapps.me/bot" + CONFIG.ZALO_ACCESS_TOKEN + "/getUpdates";

  try {
    const res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(lastId > 0 ? { offset: lastId + 1, timeout: 1 } : { timeout: 1 }),
      muteHttpExceptions: true
    });
    const body = JSON.parse(res.getContentText() || "{}");
    if (!body || body.ok === false || !body.result) return;

    const updates = Array.isArray(body.result) ? body.result : [body.result];
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let maxId = lastId;

    updates.forEach(function(item) {
      if (!item) return;
      const uid = Number(item.update_id || (item.message && item.message.message_id) || 0);
      if (uid && uid <= lastId) return;
      if (uid > maxId) maxId = uid;

      const msg = extractZaloIncomingMessage(item);
      if (msg && msg.text) {
        handleZaloChatCommand(ss, msg.chatId, msg.text);
      }
    });

    if (maxId > lastId) {
      props.setProperty("ZALO_LAST_UPDATE_ID", String(maxId));
    }
  } catch (err) {
    Logger.log("Zalo Poll Error: " + err.toString());
  }
}

function autoWeeklyCalendarSync() {
  try { syncNext30DaysToCalendar(true); } catch (e) {}
}

function getCurrentAndNextRoadmapItem(ss) {
  const sheet = ss.getSheetByName(CONFIG.SHEET_ROADMAP);
  if (!sheet) return { cur: null, next: null };
  const data = sheet.getDataRange().getValues();
  let cur = null, next = null;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][13]).trim() !== "Hoàn thành") {
      cur = { stt: data[i][0], stage: data[i][1], dayRange: data[i][2], code: data[i][7], title: data[i][9], youtube: data[i][10], task: data[i][12] };
      if (i + 1 < data.length) {
        next = { stt: data[i + 1][0], stage: data[i + 1][1], dayRange: data[i + 1][2], code: data[i + 1][7], title: data[i + 1][9], task: data[i + 1][12] };
      }
      break;
    }
  }
  return { cur: cur, next: next };
}

function findLessonJsonForCode(ss, code) {
  const sheet = ss.getSheetByName(CONFIG.SHEET_LESSONS_DB);
  if (!sheet || !code) return null;
  const data = sheet.getDataRange().getValues();
  const target = String(code).trim().toUpperCase();
  for (let i = data.length - 1; i >= 1; i--) {
    try {
      const parsed = JSON.parse(data[i][5] || "{}");
      const rowKey = String(data[i][0] || "").trim().toUpperCase();
      const lessonId = String(parsed.lesson_id || "").trim().toUpperCase();
      const dayKey = String(parsed.day_key || "").trim().toUpperCase();
      if (rowKey === target || lessonId === target || dayKey === target) {
        return parsed;
      }
    } catch (e) {}
  }
  return null;
}

function getJsonStatusSummary(lessonJson) {
  if (!lessonJson) {
    return {
      loaded: false,
      badge: "⚠️ CHƯA NẠP JSON BÀI HỌC & BÀI TẬP!",
      detail: "Hãy mở Web LMS → bấm 🤖 Prompt → copy dán vào NotebookLM → dán JSON trả về để tự dựng bài giảng & bài tập ngay!"
    };
  }
  const vocabCount = Array.isArray(lessonJson.vocabulary) ? lessonJson.vocabulary.length : 0;
  const quizCount = Array.isArray(lessonJson.quiz_bank) ? lessonJson.quiz_bank.length : 0;
  const drillCount = Array.isArray(lessonJson.practice_drills) ? lessonJson.practice_drills.length : 0;
  const hasExercises = quizCount > 0 || drillCount > 0;
  return {
    loaded: true,
    hasExercises: hasExercises,
    badge: hasExercises
      ? "✅ ĐÃ NẠP JSON ĐẦY ĐỦ (" + vocabCount + " từ vựng • " + (quizCount + drillCount) + " bài tập)"
      : "⚠️ ĐÃ NẠP JSON NHƯNG THIẾU BÀI TẬP (" + vocabCount + " từ vựng • 0 bài tập)",
    detail: hasExercises ? "" : "Nhớ bổ sung quiz_bank / practice_drills trong JSON để luyện bài tập đầy đủ nhé!"
  };
}

function buildLessonDigestText(cur, next, lessonJson, nextJson) {
  const curStatus = getJsonStatusSummary(lessonJson);
  const nextStatus = next ? getJsonStatusSummary(nextJson) : null;

  let txt = "🌅 BÀI HỌC HÔM NAY (" + cur.dayRange + ")\n";
  txt += "📌 [" + cur.code + "] " + cur.title + "\n";
  txt += "📦 Trạng thái JSON: " + curStatus.badge + "\n";
  if (!curStatus.loaded || !curStatus.hasExercises) {
    txt += "👉 NHẮC NẠP BÀI: " + curStatus.detail + "\n";
  }
  txt += "🎯 Nhiệm vụ: " + cur.task + "\n";

  if (lessonJson) {
    if (lessonJson.overview) txt += "💡 Tổng quan: " + lessonJson.overview + "\n";
    if (Array.isArray(lessonJson.vocabulary) && lessonJson.vocabulary.length > 0) {
      txt += "\n🀄 TỪ VỰNG TRỌNG TÂM:\n";
      lessonJson.vocabulary.slice(0, 6).forEach(function(v, idx) {
        txt += (idx + 1) + ". " + v.hanzi + " [" + v.pinyin + "] — " + v.meaning + "\n";
      });
    }
    if (Array.isArray(lessonJson.dialogues) && lessonJson.dialogues[0] && Array.isArray(lessonJson.dialogues[0].lines)) {
      txt += "\n🗣️ HỘI THOẠI MẪU:\n";
      lessonJson.dialogues[0].lines.slice(0, 3).forEach(function(l) {
        txt += l.speaker + ": " + l.hanzi + " (" + l.pinyin + ") — " + l.meaning + "\n";
      });
    }
  }

  if (next) {
    txt += "\n⏭️ XEM TRƯỚC NGÀY TIẾP THEO (" + next.dayRange + "):\n";
    txt += "• [" + next.code + "] " + next.title + "\n";
    txt += "• Trọng tâm: " + next.task + "\n";
    txt += "• JSON ngày mai: " + (nextStatus.loaded ? "✅ Đã nạp sẵn" : "⚠️ Chưa nạp — nhớ chuẩn bị nạp JSON & bài tập trước!") + "\n";
  }

  txt += "\n💬 Lệnh Zalo: /hoc • /tu • /quiz • /check (kiểm tra nạp JSON) • /xong\n";
  txt += "🚀 Mở Web 2D/3D: " + CONFIG.WEB_APP_URL;
  return txt;
}

function sendDailyMorningReminder() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pair = getCurrentAndNextRoadmapItem(ss);
  if (!pair.cur) return;
  const lessonJson = findLessonJsonForCode(ss, pair.cur.code);
  const nextJson = pair.next ? findLessonJsonForCode(ss, pair.next.code) : null;
  const curStatus = getJsonStatusSummary(lessonJson);
  const nextStatus = pair.next ? getJsonStatusSummary(nextJson) : null;
  const zaloText = buildLessonDigestText(pair.cur, pair.next, lessonJson, nextJson);

  const subject = (curStatus.loaded ? "🀄 " : "⚠️ [CHƯA NẠP JSON] ") + "[HSK LMS v8] Bài học hôm nay (" + pair.cur.dayRange + "): " + pair.cur.code;
  const statusBoxColor = curStatus.loaded ? "#dcfce7;color:#166534" : "#fef3c7;color:#92400e";
  const htmlBody =
    "<div style='font-family:Segoe UI,sans-serif;max-width:620px;margin:auto;padding:20px;border:1px solid #ead5c9;border-radius:16px;'>" +
    "<h2 style='color:#991b1b;margin-top:0;'>🌅 Chào buổi sáng " + CONFIG.USER_NAME + "!</h2>" +
    "<div style='padding:12px 14px;border-radius:10px;background:" + statusBoxColor + ";font-weight:bold;margin-bottom:14px;'>" +
    curStatus.badge + (curStatus.detail ? "<div style='font-weight:normal;margin-top:4px;font-size:13px;'>" + curStatus.detail + "</div>" : "") +
    "</div>" +
    "<p><strong>Hôm nay (" + pair.cur.dayRange + "):</strong> [" + pair.cur.code + "] " + pair.cur.title + "</p>" +
    "<p><strong>Nhiệm vụ:</strong> " + pair.cur.task + "</p>" +
    (lessonJson && lessonJson.vocabulary ? "<p><strong>Từ vựng chính:</strong> " + lessonJson.vocabulary.slice(0, 6).map(function(v) { return v.hanzi + " (" + v.pinyin + ": " + v.meaning + ")"; }).join(" • ") + "</p>" : "") +
    (pair.next ? "<hr/><p style='color:#555;'><strong>⏭️ Xem trước ngày tiếp theo (" + pair.next.dayRange + "):</strong> [" + pair.next.code + "] " + pair.next.title + " — " + pair.next.task + "<br/><strong>Trạng thái JSON ngày mai:</strong> " + (nextStatus.loaded ? "✅ Đã nạp sẵn" : "⚠️ Chưa nạp — nhớ nạp JSON & bài tập trước!") + "</p>" : "") +
    "<p style='margin-top:16px;'><a href='" + CONFIG.WEB_APP_URL + "' style='background:#991b1b;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold;'>🚀 Mở Web & Nạp JSON Ngay</a></p>" +
    "</div>";

  MailApp.sendEmail({ to: CONFIG.USER_EMAIL, subject: subject, htmlBody: htmlBody });
  sendZaloNotification(zaloText);
}

function sendZaloNotification(text, targetChatId) {
  const chatId = targetChatId || CONFIG.ZALO_USER_ID;
  if (!CONFIG.ZALO_ACCESS_TOKEN || !chatId) return;
  try {
    const url = "https://bot-api.zapps.me/bot" + CONFIG.ZALO_ACCESS_TOKEN + "/sendMessage";
    // Split long messages safely under Zalo's 1900-char limit
    const chunkSize = 1800;
    for (let i = 0; i < text.length; i += chunkSize) {
      UrlFetchApp.fetch(url, {
        method: "post", contentType: "application/json",
        payload: JSON.stringify({ chat_id: String(chatId), text: text.slice(i, i + chunkSize) }),
        muteHttpExceptions: true
      });
    }
  } catch (err) { Logger.log("Zalo Bot Error: " + err.toString()); }
}

function sendSessionCompletionEmail(dayKey, lessonTitle, score, duration, weakPoints) {
  MailApp.sendEmail({
    to: CONFIG.USER_EMAIL,
    subject: "✅ [Báo Cáo Học Tập] Hoàn thành " + dayKey + " — Điểm: " + score + "/100",
    htmlBody: "<p>Hoàn thành <strong>[" + dayKey + "] " + lessonTitle + "</strong> (" + score + "/100 điểm, " + duration + " phút). Ghi chú: " + (weakPoints || "Tốt") + "</p>"
  });
}

function sendDailyEveningReport() { sendPeriodReport("NGÀY HÔM NAY", 1); }
function sendWeeklyProgressReport() { sendPeriodReport("TUẦN (7 NGÀY)", 7); }
function sendMonthlyProgressReport() { sendPeriodReport("THÁNG (30 NGÀY)", 30); }
function sendYearlyProgressReport() { sendPeriodReport("NĂM (365 NGÀY)", 365); }
function checkAndSendYearlyReport() {
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() === 31) sendYearlyProgressReport();
}

function sendPeriodReport(periodLabel, daysBack, targetChatId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const logSheet = ss.getSheetByName(CONFIG.SHEET_STUDY_LOGS);
  const vocabSheet = ss.getSheetByName(CONFIG.SHEET_VOCAB_DB);
  const logs = logSheet ? logSheet.getDataRange().getValues() : [];
  const totalVocab = vocabSheet ? Math.max(0, vocabSheet.getLastRow() - 1) : 0;

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);

  let sessions = 0, totalMins = 0, totalXP = 0, totalScore = 0, scoreCount = 0;
  for (let i = 1; i < logs.length; i++) {
    if (new Date(logs[i][0]) >= cutoff) {
      sessions++;
      totalMins += Number(logs[i][6]) || 0;
      totalXP += Number(logs[i][7]) || 0;
      if (Number(logs[i][5]) > 0) { totalScore += Number(logs[i][5]); scoreCount++; }
    }
  }
  const avg = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;
  const pair = getCurrentAndNextRoadmapItem(ss);

  let msg = "📊 BÁO CÁO KẾT QUẢ HỌC TẬP — " + periodLabel + "\n";
  msg += "• Số phiên học: " + sessions + " buổi\n";
  msg += "• Tổng thời gian: " + totalMins + " phút (" + (totalMins / 60).toFixed(1) + " giờ)\n";
  msg += "• Điểm trung bình: " + avg + "/100\n";
  msg += "• Tổng XP đạt được: +" + totalXP + " XP\n";
  msg += "• Kho từ vựng tích lũy: " + totalVocab + " từ\n";
  if (pair.cur) {
    const curJ = findLessonJsonForCode(ss, pair.cur.code);
    const curSt = getJsonStatusSummary(curJ);
    msg += "⏭️ Mục tiêu tiếp theo: [" + pair.cur.code + "] " + pair.cur.title + "\n";
    msg += "📦 Trạng thái JSON: " + curSt.badge + "\n";
    if (!curSt.loaded) msg += "👉 Nhớ nạp JSON & bài tập cho [" + pair.cur.code + "] ngay nhé!\n";
  }
  msg += "🚀 Mở Web LMS: " + CONFIG.WEB_APP_URL;

  sendZaloNotification(msg, targetChatId);

  // Also send rich HTML summary email when running scheduled/manual reports
  if (!targetChatId) {
    MailApp.sendEmail({
      to: CONFIG.USER_EMAIL,
      subject: "📊 [HSK LMS v8] Báo Cáo Kết Quả Học Tập " + periodLabel,
      htmlBody:
        "<div style='font-family:Segoe UI,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #ead5c9;border-radius:16px;'>" +
        "<h2 style='color:#991b1b;margin-top:0;'>📊 Báo Cáo Kết Quả — " + periodLabel + "</h2>" +
        "<ul>" +
        "<li><strong>Số phiên học:</strong> " + sessions + " buổi</li>" +
        "<li><strong>Thời gian tự học:</strong> " + totalMins + " phút (" + (totalMins / 60).toFixed(1) + " giờ)</li>" +
        "<li><strong>Điểm trung bình:</strong> " + avg + "/100</li>" +
        "<li><strong>Tổng XP:</strong> +" + totalXP + " XP</li>" +
        "<li><strong>Từ vựng đã tích lũy:</strong> " + totalVocab + " từ</li>" +
        "</ul>" +
        (pair.cur ? "<p><strong>⏭️ Bài tiếp theo:</strong> [" + pair.cur.code + "] " + pair.cur.title + "</p>" : "") +
        "<p><a href='" + CONFIG.WEB_APP_URL + "'>Mở MING HIUS 2D/3D LMS ↗</a></p>" +
        "</div>"
    });
  }
}

// ============================================================================
// INTERACTIVE ZALO STUDY CHATBOT (HỌC QUA CHAT BOX KHI ĐI XA KHÔNG CÓ MÁY TÍNH)
// ============================================================================
function extractZaloIncomingMessage(payload) {
  if (!payload) return null;
  if (payload.message && payload.message.text && payload.message.chat && payload.message.chat.id) {
    return { chatId: String(payload.message.chat.id), text: String(payload.message.text).trim() };
  }
  if (payload.result && payload.result.message && payload.result.message.text) {
    const m = payload.result.message;
    return { chatId: String((m.chat && m.chat.id) || CONFIG.ZALO_USER_ID), text: String(m.text).trim() };
  }
  if (payload.event_name === "user_send_text" && payload.message && payload.message.text) {
    return { chatId: String((payload.sender && payload.sender.id) || CONFIG.ZALO_USER_ID), text: String(payload.message.text).trim() };
  }
  return null;
}

function handleZaloChatCommand(ss, chatId, rawText) {
  const cmd = rawText.trim().toLowerCase();
  const props = PropertiesService.getScriptProperties();
  const pendingRaw = props.getProperty("ZALO_PENDING_QUIZ_" + chatId);

  // 1. Check if user is answering an active Quiz (A / B / C / D)
  if (pendingRaw && /^[abcd]$/i.test(cmd)) {
    const q = JSON.parse(pendingRaw);
    props.deleteProperty("ZALO_PENDING_QUIZ_" + chatId);
    const letter = cmd.toUpperCase();
    const isCorrect = String(q.answer || "").trim().toUpperCase().startsWith(letter) || q.correctLetter === letter;

    if (isCorrect) {
      const logSheet = ss.getSheetByName(CONFIG.SHEET_STUDY_LOGS);
      if (logSheet) {
        logSheet.appendRow([new Date().toISOString(), Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd"), "ZALO_QUIZ", q.dayKey || "ZALO", "Trả lời Quiz trên Zalo", 100, 3, 15, "Chuẩn xác"]);
      }
      sendZaloNotification("✅ CHÍNH XÁC! (+15 XP)\nĐáp án: " + q.answer + (q.explanation ? "\n💡 " + q.explanation : "") + "\n\nGõ /quiz để làm câu tiếp theo!", chatId);
    } else {
      sendZaloNotification("❌ CHƯA ĐÚNG RỒI!\nĐáp án đúng là: " + q.answer + (q.explanation ? "\n💡 " + q.explanation : "") + "\n\nGõ /quiz để phục thù câu khác nhé!", chatId);
    }
    return;
  }

  // 2. Study Commands
  if (cmd === "/hoc" || cmd === "học" || cmd === "hoc") {
    const pair = getCurrentAndNextRoadmapItem(ss);
    if (!pair.cur) return sendZaloNotification("🎉 Chúc mừng! Bạn đã hoàn thành toàn bộ lộ trình!", chatId);
    const lessonJson = findLessonJsonForCode(ss, pair.cur.code);
    const nextJson = pair.next ? findLessonJsonForCode(ss, pair.next.code) : null;
    sendZaloNotification(buildLessonDigestText(pair.cur, pair.next, lessonJson, nextJson), chatId);
    return;
  }

  if (cmd === "/check" || cmd === "check" || cmd === "json") {
    const pair = getCurrentAndNextRoadmapItem(ss);
    if (!pair.cur) return sendZaloNotification("🎉 Bạn đã hoàn thành toàn bộ lộ trình!", chatId);
    const curSt = getJsonStatusSummary(findLessonJsonForCode(ss, pair.cur.code));
    const nextSt = pair.next ? getJsonStatusSummary(findLessonJsonForCode(ss, pair.next.code)) : null;
    let txt = "📦 KIỂM TRA TRẠNG THÁI NẠP JSON & BÀI TẬP:\n\n";
    txt += "• Hôm nay [" + pair.cur.code + "]: " + curSt.badge + "\n";
    if (curSt.detail) txt += "  👉 " + curSt.detail + "\n";
    if (pair.next && nextSt) {
      txt += "• Ngày mai [" + pair.next.code + "]: " + nextSt.badge + "\n";
      if (nextSt.detail) txt += "  👉 " + nextSt.detail + "\n";
    }
    txt += "\n🚀 Mở Web nạp JSON: " + CONFIG.WEB_APP_URL;
    sendZaloNotification(txt, chatId);
    return;
  }

  if (cmd === "/ngaymai" || cmd === "mai" || cmd === "ngaymai") {
    const pair = getCurrentAndNextRoadmapItem(ss);
    if (!pair.next) return sendZaloNotification("Chưa có thông tin bài ngày tiếp theo.", chatId);
    const nextJson = findLessonJsonForCode(ss, pair.next.code);
    let txt = "⏭️ TỔNG QUAN BÀI NGÀY TIẾP THEO (" + pair.next.dayRange + ")\n";
    txt += "📌 [" + pair.next.code + "] " + pair.next.title + "\n";
    txt += "🎯 Trọng tâm: " + pair.next.task + "\n";
    if (nextJson && nextJson.overview) txt += "💡 Tóm tắt: " + nextJson.overview + "\n";
    sendZaloNotification(txt, chatId);
    return;
  }

  if (cmd === "/tu" || cmd === "từ" || cmd === "tu") {
    const vSheet = ss.getSheetByName(CONFIG.SHEET_VOCAB_DB);
    const rows = vSheet ? vSheet.getDataRange().getValues().slice(1) : [];
    if (!rows.length) return sendZaloNotification("Kho từ vựng trên Sheet đang trống. Hãy nạp JSON bài học trước nhé!", chatId);
    const sample = rows.sort(function() { return Math.random() - 0.5; }).slice(0, 5);
    let txt = "🀄 ÔN NHANH 5 TỪ VỰNG TRÊN ZALO:\n\n";
    sample.forEach(function(r, i) {
      txt += (i + 1) + ". " + r[1] + " [" + r[2] + "] — " + r[3] + (r[7] ? "\n   VD: " + r[7] + " (" + r[8] + ")" : "") + "\n";
    });
    txt += "\nGõ /quiz để kiểm tra trí nhớ ngay!";
    sendZaloNotification(txt, chatId);
    return;
  }

  if (cmd === "/quiz" || cmd === "hỏi" || cmd === "hoi") {
    const qSheet = ss.getSheetByName(CONFIG.SHEET_QUIZ_BANK);
    const rows = qSheet ? qSheet.getDataRange().getValues().slice(1) : [];
    let qObj = null;
    if (rows.length > 0) {
      const pick = rows[Math.floor(Math.random() * rows.length)];
      let opts = [];
      try { opts = JSON.parse(pick[4] || "[]"); } catch (e) {}
      qObj = { dayKey: pick[1], question: pick[3], options: opts, answer: pick[5], explanation: pick[6] };
    } else {
      // Fallback: synthesize from Vocab Bank
      const vSheet = ss.getSheetByName(CONFIG.SHEET_VOCAB_DB);
      const vRows = vSheet ? vSheet.getDataRange().getValues().slice(1) : [];
      if (vRows.length >= 4) {
        const shuffled = vRows.sort(function() { return Math.random() - 0.5; });
        const target = shuffled[0];
        const choices = [target, shuffled[1], shuffled[2], shuffled[3]].sort(function() { return Math.random() - 0.5; });
        const letters = ["A", "B", "C", "D"];
        const opts = choices.map(function(c, i) { return letters[i] + ". " + c[3]; });
        const ansIdx = choices.indexOf(target);
        qObj = {
          dayKey: target[9],
          question: "Từ \"" + target[1] + "\" (" + target[2] + ") có nghĩa là gì?",
          options: opts,
          answer: opts[ansIdx],
          correctLetter: letters[ansIdx],
          explanation: target[1] + " [" + target[2] + "] = " + target[3]
        };
      }
    }
    if (!qObj) return sendZaloNotification("Chưa có dữ liệu câu hỏi/từ vựng trong Sheet. Hãy nạp JSON bài học nhé!", chatId);
    props.setProperty("ZALO_PENDING_QUIZ_" + chatId, JSON.stringify(qObj));
    sendZaloNotification("🎯 CÂU HỎI NHANH TRÊN ZALO:\n\n" + qObj.question + "\n\n" + qObj.options.join("\n") + "\n\n👉 Nhắn A, B, C hoặc D để trả lời!", chatId);
    return;
  }

  if (cmd === "/baocao" || cmd === "báo cáo" || cmd === "baocao") {
    sendPeriodReport("TUẦN (7 NGÀY)", 7, chatId);
    return;
  }

  if (cmd === "/xong" || cmd === "xong") {
    const pair = getCurrentAndNextRoadmapItem(ss);
    if (!pair.cur) return sendZaloNotification("Bạn đã hoàn thành hết các bài rồi!", chatId);
    handleUpdateProgress(ss, {
      stt: pair.cur.stt, dayKey: pair.cur.code, lessonTitle: pair.cur.title,
      status: "Hoàn thành", score: 100, durationMinutes: 25, xpEarned: 50,
      weakPoints: "Chốt bài qua Zalo Bot", sendEmail: false
    });
    sendZaloNotification("🎉 Đã đánh dấu HOÀN THÀNH [" + pair.cur.code + "] " + pair.cur.title + " (+50 XP)!\nGõ /hoc để xem bài tiếp theo nhé.", chatId);
    return;
  }

  // Default Menu
  sendZaloNotification(
    "🀄 MING HIUS HSK BOT — HỌC MỌI LÚC KHÔNG CẦN MÁY TÍNH\n\n" +
    "• /hoc — Nhận bài học chi tiết hôm nay + xem trước ngày mai\n" +
    "• /ngaymai — Xem tổng quan bài ngày tiếp theo\n" +
    "• /tu — Ôn nhanh 5 từ vựng kèm Pinyin & ví dụ\n" +
    "• /quiz — Hỏi đáp trắc nghiệm ngay trên chat (nhắn A/B/C/D)\n" +
    "• /baocao — Xem báo cáo tiến độ học tập\n" +
    "• /xong — Đánh dấu hoàn thành bài hôm nay",
    chatId
  );
}

function exportProgressReportToDoc(silentMode) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const overview = ss.getSheetByName(CONFIG.SHEET_OVERVIEW).getDataRange().getValues();
  const dateStr = Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd");
  const doc = DocumentApp.create("Bao_Cao_Tien_Do_HSK_" + dateStr);
  const body = doc.getBody();
  body.appendParagraph("BÁO CÁO TIẾN ĐỘ TỰ HỌC TIẾNG TRUNG 3 NĂM (HSK 1 → HSK 5)").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  const tableData = [["Giai đoạn", "Từ Day", "Đến Day", "Số mục", "Hoàn thành", "Tiến độ"]];
  for (let i = 9; i <= 14; i++) {
    if (overview[i]) tableData.push([String(overview[i][0]), String(overview[i][1]), String(overview[i][2]), String(overview[i][4]), String(overview[i][5]), String(overview[i][6])]);
  }
  body.appendTable(tableData);
  doc.saveAndClose();
  if (!silentMode) SpreadsheetApp.getUi().alert("✅ Đã xuất Google Docs: " + doc.getUrl());
  return doc.getUrl();
}

function updateRoadmapStatus(ss, stt, newStatus) {
  if (!stt) return;
  const sheet = ss.getSheetByName(CONFIG.SHEET_ROADMAP);
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(stt)) { sheet.getRange(i + 1, 14).setValue(newStatus); break; }
  }
}
function getSheetDataAsObjects(sheet) {
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  return data.slice(1).map(function(r) { let o = {}; headers.forEach(function(h, i) { o[h] = r[i]; }); return o; });
}
function getColumnValues(sheet, colIdx) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, colIdx, sheet.getLastRow() - 1, 1).getValues().flat().map(String);
}
function upsertRowByKey(sheet, keyColIdx, keyVal, rowArray) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyColIdx]) === String(keyVal)) { sheet.getRange(i + 1, 1, 1, rowArray.length).setValues([rowArray]); return; }
  }
  sheet.appendRow(rowArray);
}
function handleDeleteDaysData(ss, payload) {
  const dayKeys = Array.isArray(payload.dayKeys) ? payload.dayKeys.map(String) : [];
  if (!dayKeys.length) return jsonResponse({ status: "error", message: "Chưa chọn ngày nào để xóa." });

  const deleteMatchingRows = function(sheetName, colIdx) {
    const sh = ss.getSheetByName(sheetName);
    if (!sh || sh.getLastRow() < 2) return 0;
    const data = sh.getDataRange().getValues();
    let removed = 0;
    for (let i = data.length - 1; i >= 1; i--) {
      if (dayKeys.indexOf(String(data[i][colIdx])) !== -1) {
        sh.deleteRow(i + 1);
        removed++;
      }
    }
    return removed;
  };

  deleteMatchingRows(CONFIG.SHEET_LESSONS_DB, 0);
  deleteMatchingRows(CONFIG.SHEET_VOCAB_DB, 9);
  deleteMatchingRows(CONFIG.SHEET_QUIZ_BANK, 1);
  deleteMatchingRows(CONFIG.SHEET_STUDY_LOGS, 3);

  // Reset status in Roadmap if parent STTs provided
  const stts = Array.isArray(payload.stts) ? payload.stts.map(String) : [];
  if (stts.length > 0) {
    const rmSheet = ss.getSheetByName(CONFIG.SHEET_ROADMAP);
    if (rmSheet && rmSheet.getLastRow() >= 2) {
      const rData = rmSheet.getDataRange().getValues();
      for (let i = 1; i < rData.length; i++) {
        if (stts.indexOf(String(rData[i][0])) !== -1) {
          rmSheet.getRange(i + 1, 14).setValue("Chưa học");
        }
      }
    }
  }
  return jsonResponse({ status: "success", message: "🗑️ Đã xóa dữ liệu " + dayKeys.length + " bài học trên Google Sheet!" });
}

function handleResetAllData(ss) {
  [CONFIG.SHEET_LESSONS_DB, CONFIG.SHEET_VOCAB_DB, CONFIG.SHEET_QUIZ_BANK, CONFIG.SHEET_STUDY_LOGS].forEach(function(name) {
    const sh = ss.getSheetByName(name);
    if (sh && sh.getLastRow() > 1) {
      sh.deleteRows(2, sh.getLastRow() - 1);
    }
  });

  const rmSheet = ss.getSheetByName(CONFIG.SHEET_ROADMAP);
  if (rmSheet && rmSheet.getLastRow() > 1) {
    const numRows = rmSheet.getLastRow() - 1;
    const resetCol = Array.from({ length: numRows }, function() { return ["Chưa học"]; });
    rmSheet.getRange(2, 14, numRows, 1).setValues(resetCol);
  }
  return jsonResponse({ status: "success", message: "🔄 Đã Reset toàn bộ dữ liệu trên Google Sheet về Day 0!" });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
