export type ThemeId = 'imperial' | 'porcelain' | 'matcha' | 'sakura' | 'shanghai' | 'ink';

export type LangMode = 'zh' | 'en';

export type MainTab = 'home' | 'roadmap' | 'classroom' | 'arcade' | 'tools';

export type FullscreenGameId =
  | null
  | 'wayground'
  | 'gesture'
  | 'battle'
  | 'garden3d'
  | 'aivoice'
  | 'studyroom'
  | 'worldexplorer'
  | 'tonehero'
  | 'passport'
  | 'mistakevault'
  | 'flashcards'
  | 'sequencing'
  | 'matching'
  | 'memory'
  | 'fillblank';

export interface RawRoadmapRow {
  STT: number;
  'Giai đoạn': string;
  'Mốc Day'?: string;
  'Từ Day'?: number;
  'Đến Day'?: number;
  'Ngày dự kiến'?: string;
  'Mã bài': string;
  'Loại nội dung'?: string;
  'Tên bài giảng / Hoạt động': string;
  'Link YouTube'?: string;
  'Trạng thái truy cập'?: string;
  'Nhiệm vụ tự học'?: string;
  'Tiến độ'?: string;
}

export interface DailyScheduleItem {
  dayNum: number;
  dayKey: string;
  dateStr: string;
  parentSTT: number;
  stage: string;
  lessonCode: string;
  title: string;
  youtubeUrl: string;
  dailyFocus: string;
  isLastDayOfBlock: boolean;
  status: 'Chưa học' | 'Đang học' | 'Hoàn thành';
}

export interface TheorySection {
  heading: string;
  focus_tag?: string;
  content_html: string;
  deep_explanation?: string;
  examples?: { cn: string; pinyin: string; vn: string }[];
  pro_tip?: string;
}

export interface StoryScenario {
  title: string;
  story: string;
  thinking_question: string;
  open_answer_guide: string;
}

export interface TieredExerciseSubItem {
  prompt: string;
  hint?: string;
  sample_answer: string;
}

export interface TieredExercise {
  id: string;
  tier: 'easy' | 'thinking' | 'real_world';
  title: string;
  instruction: string;
  sub_items: TieredExerciseSubItem[];
}

export interface DialogueLine {
  speaker: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export interface DialogueBlock {
  title: string;
  lines: DialogueLine[];
}

export interface ReadingPassage {
  title: string;
  chinese_text: string;
  pinyin_text: string;
  vietnamese_translation: string;
}

export interface VocabItem {
  id?: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  type?: string;
  category?: string;
  radical_breakdown?: string;
  example_cn?: string;
  example_vn?: string;
  dayKey?: string;
  box?: number;
}

export interface SequencingItem {
  meaning_vn: string;
  chunks: string[];
  full_pinyin?: string;
}

export interface FillBlankItem {
  sentence_parts: [string, string] | string[];
  blank_answer: string;
  distractors: string[];
  translation: string;
}

export interface PracticeDrill {
  type: 'translate_to_cn' | 'translate_to_vn' | string;
  prompt: string;
  expected_hanzi?: string;
  expected_pinyin?: string;
  expected_vn?: string;
  hint?: string;
}

export interface QuizItem {
  id?: string;
  dayKey?: string;
  skill?: string;
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
  wrongCount?: number;
  audioText?: string;
}

export interface BossProfile {
  name: string;
  title: string;
  taunt_cn: string;
  taunt_vn: string;
  maxHp: number;
  accentColor: string;
}

export interface LessonJSON {
  day_key: string;
  lesson_id: string;
  title: string;
  stage: string;
  day_focus_type?: string;
  motivation_quote?: { quote: string; author?: string; tip?: string };
  overview: string;
  objectives?: string[];
  lesson_parts?: string[];
  story_scenarios?: StoryScenario[];
  youtube_url?: string;
  theory_sections?: TheorySection[];
  dialogues?: DialogueBlock[];
  reading_passage?: ReadingPassage;
  vocabulary?: VocabItem[];
  sentence_sequencing?: SequencingItem[];
  fill_in_blanks?: FillBlankItem[];
  practice_drills?: PracticeDrill[];
  tiered_exercises?: TieredExercise[];
  quiz_bank?: QuizItem[];
  brainstorm_prompts?: string[];
  summary_points?: string[];
  next_day_bridge?: { teaser_question: string; preview_topic: string };
  boss_profile?: Partial<BossProfile>;
  cultural_tip?: string;
  _userNotes?: string;
}

export interface SliceTarget {
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export interface GameBundle {
  mcqs: QuizItem[];
  sliceTargets: SliceTarget[];
  sequencing: SequencingItem[];
  fillBlanks: FillBlankItem[];
  bossProfile: BossProfile;
  flashcards: VocabItem[];
}

export type CropId = 'bamboo' | 'oolong' | 'peony' | 'peach' | 'ginseng';

export interface GardenPlot {
  index: number;
  cropId: CropId | null;
  growth: number; // 0..100
  plantedAt: number | null;
}

export interface GardenState {
  water: number;
  sun: number;
  seeds: number;
  coins: number;
  petName: string;
  petType: 'panda' | 'crane' | 'koi';
  petLevel: number;
  petExp: number;
  petMood: number; // 0..100
  harvestCount: number;
  unlockedDecor: string[];
  plots: GardenPlot[];
}

export interface StudyLog {
  DateStr: string;
  DayKey: string;
  LessonTitle: string;
  Score: number;
  XP_Earned: number;
}

export type WeaponId = 'bamboo' | 'jade' | 'dragon';

export interface MistakeEntry {
  id: string;
  dayKey: string;
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
  audioText?: string;
}

export interface LMSState {
  gasUrl: string;
  theme: ThemeId;
  langMode: LangMode;
  sfxEnabled: boolean;
  streak: number;
  xp: number;
  rawRoadmap: RawRoadmapRow[];
  completedDayKeys: Record<string, boolean>;
  lessonsDB: Record<string, LessonJSON>;
  vocabBank: VocabItem[];
  quizBank: QuizItem[];
  studyLogs: StudyLog[];
  weakLog: string[];
  mistakes: MistakeEntry[];
  activityDays: Record<string, number>;
  activeDayKey: string;
  stars: Record<string, number>; // key: dayKey or gameId -> 1..3
  passportStamps: string[];
  flightMinutesTotal: number;
  equippedWeapon: WeaponId;
  ownedWeapons: WeaponId[];
  garden: GardenState;
}
