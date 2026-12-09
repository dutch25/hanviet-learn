import type {
  QuestPeriodState,
  QuestProgressItem,
  QuestTemplate,
} from '../types/learning';

const MS_PER_DAY = 86_400_000;
const MS_PER_WEEK = 7 * MS_PER_DAY;
const UNIX_EPOCH_FIRST_MONDAY_DAY = 4; // 1970-01-05 is Monday

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKey(dateKey: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function dateKeyFromUtcMs(utcMs: number): string {
  const dt = new Date(utcMs);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDateSerial(dateKey: string): number | null {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return null;
  return Math.floor(Date.UTC(parsed.year, parsed.month - 1, parsed.day) / MS_PER_DAY);
}

export function getPreviousDateKey(dateKey: string): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return getLocalDateKey(new Date(Date.now() - MS_PER_DAY));
  return dateKeyFromUtcMs(Date.UTC(parsed.year, parsed.month - 1, parsed.day - 1));
}

export function getNextDateKey(dateKey: string): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return getLocalDateKey(new Date(Date.now() + MS_PER_DAY));
  return dateKeyFromUtcMs(Date.UTC(parsed.year, parsed.month - 1, parsed.day + 1));
}

export function getLocalIsoWeekKey(now: Date = new Date()): string {
  const utcDate = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = utcDate.getUTCDay() || 7; // Monday = 1 .. Sunday = 7
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum); // Nearest Thursday
  const isoYear = utcDate.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNo = Math.ceil(((utcDate.getTime() - yearStart.getTime()) / MS_PER_DAY + 1) / 7);
  return `${isoYear}-W${String(weekNo).padStart(2, '0')}`;
}

function getIsoWeekKeyFromUtcMs(utcMs: number): string {
  const utcDate = new Date(utcMs);
  const dayNum = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
  const isoYear = utcDate.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNo = Math.ceil(((utcDate.getTime() - yearStart.getTime()) / MS_PER_DAY + 1) / 7);
  return `${isoYear}-W${String(weekNo).padStart(2, '0')}`;
}

function getIsoWeekMondayUtcMs(weekKey: string): number | null {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey.trim());
  if (!match) return null;
  const isoYear = Number(match[1]);
  const weekNo = Number(match[2]);
  if (weekNo < 1 || weekNo > 53) return null;

  const jan4 = new Date(Date.UTC(isoYear, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const week1MondayMs = jan4.getTime() - (jan4Day - 1) * MS_PER_DAY;
  return week1MondayMs + (weekNo - 1) * MS_PER_WEEK;
}

export function getIsoWeekSerial(weekKey: string): number | null {
  const mondayMs = getIsoWeekMondayUtcMs(weekKey);
  if (mondayMs === null) return null;
  return Math.round((mondayMs / MS_PER_DAY - UNIX_EPOCH_FIRST_MONDAY_DAY) / 7);
}

export function getPreviousIsoWeekKey(weekKey: string): string {
  const mondayMs = getIsoWeekMondayUtcMs(weekKey);
  if (mondayMs === null) {
    const fallbackMs = Date.now() - MS_PER_WEEK;
    return getLocalIsoWeekKey(new Date(fallbackMs));
  }
  return getIsoWeekKeyFromUtcMs(mondayMs - MS_PER_WEEK);
}

export function getNextIsoWeekKey(weekKey: string): string {
  const mondayMs = getIsoWeekMondayUtcMs(weekKey);
  if (mondayMs === null) {
    const fallbackMs = Date.now() + MS_PER_WEEK;
    return getLocalIsoWeekKey(new Date(fallbackMs));
  }
  return getIsoWeekKeyFromUtcMs(mondayMs + MS_PER_WEEK);
}

export const DAILY_QUEST_POOL: QuestTemplate[] = [
  {
    id: 'dq-xp-50',
    scope: 'daily',
    category: 'xp',
    metric: 'xp',
    title: 'Đạt 50 XP trong ngày',
    description: 'Tích lũy 50 XP từ bất kỳ hoạt động học nào hôm nay.',
    target: 50,
    rewardXp: 20,
    targetTab: 'practice',
  },
  {
    id: 'dq-xp-100',
    scope: 'daily',
    category: 'xp',
    metric: 'xp',
    title: 'Bứt phá 100 XP trong ngày',
    description: 'Chinh phục mốc 100 XP trong ngày để tăng tốc lộ trình.',
    target: 100,
    rewardXp: 35,
    targetTab: 'practice',
  },
  {
    id: 'dq-srs-5',
    scope: 'daily',
    category: 'srs',
    metric: 'srs_reviews',
    title: 'Ôn tập 5 thẻ Flashcard SRS',
    description: 'Chấm điểm trí nhớ cho 5 thẻ từ vựng trong Phòng Ôn tập.',
    target: 5,
    rewardXp: 20,
    targetTab: 'practice',
  },
  {
    id: 'dq-srs-10',
    scope: 'daily',
    category: 'srs',
    metric: 'srs_reviews',
    title: 'Ôn sâu 10 thẻ Flashcard SRS',
    description: 'Hoàn thành 10 lượt ôn tập lặp lại ngắt quãng SRS.',
    target: 10,
    rewardXp: 30,
    targetTab: 'practice',
  },
  {
    id: 'dq-vocab-5',
    scope: 'daily',
    category: 'vocabulary',
    metric: 'vocab_mastered',
    title: 'Thuộc thêm 5 từ vựng mới',
    description: 'Đánh dấu "Đã thuộc" cho 5 từ mới trong bài học hoặc từ điển.',
    target: 5,
    rewardXp: 25,
    targetTab: 'lessons',
  },
  {
    id: 'dq-dict-3',
    scope: 'daily',
    category: 'vocabulary',
    metric: 'dict_lookups',
    title: 'Tra cứu 3 từ vựng hoặc bộ thủ',
    description: 'Tra từ nhanh, lọc bộ thủ hoặc mở thẻ từ trong Từ điển.',
    target: 3,
    rewardXp: 15,
    targetTab: 'dictionary',
  },
  {
    id: 'dq-reading-1',
    scope: 'daily',
    category: 'literacy',
    metric: 'readings_completed',
    title: 'Hoàn thành 1 bài đọc hiểu phân cấp',
    description: 'Đọc hiểu và bấm hoàn thành 1 đoạn văn HSK 1–3.',
    target: 1,
    rewardXp: 25,
    targetTab: 'reading',
  },
  {
    id: 'dq-lesson-1',
    scope: 'daily',
    category: 'literacy',
    metric: 'lessons_completed',
    title: 'Hoàn thành 1 bài học giáo trình HSK',
    description: 'Học trọn vẹn từ vựng, hội thoại, ngữ pháp và bấm hoàn thành bài.',
    target: 1,
    rewardXp: 35,
    targetTab: 'lessons',
  },
  {
    id: 'dq-writing-3',
    scope: 'daily',
    category: 'writing',
    metric: 'hanzi_practiced',
    title: 'Tập viết chuẩn nét 3 chữ Hán',
    description: 'Hoàn thành luyện viết hoặc tập nét 3 chữ trên lưới 米字格.',
    target: 3,
    rewardXp: 25,
    targetTab: 'writing',
  },
  {
    id: 'dq-writing-5',
    scope: 'daily',
    category: 'writing',
    metric: 'hanzi_practiced',
    title: 'Rèn bút thuận 5 chữ Hán',
    description: 'Luyện tập viết đúng thứ tự nét cho 5 chữ Hán.',
    target: 5,
    rewardXp: 35,
    targetTab: 'writing',
  },
  {
    id: 'dq-pinyin-3',
    scope: 'daily',
    category: 'drill',
    metric: 'pinyin_drills',
    title: 'Trả lời đúng 3 câu Pinyin / cặp thanh điệu',
    description: 'Luyện nghe phân biệt thanh điệu và cặp âm dễ nhầm.',
    target: 3,
    rewardXp: 20,
    targetTab: 'pinyin',
  },
  {
    id: 'dq-quiz-4',
    scope: 'daily',
    category: 'drill',
    metric: 'quiz_correct',
    title: 'Trả lời đúng 4 câu trắc nghiệm / ghép câu',
    description: 'Làm đúng 4 câu kiểm tra trong Bài học, Bài đọc hoặc Luyện tập.',
    target: 4,
    rewardXp: 25,
    targetTab: 'practice',
  },
];

export const WEEKLY_QUEST_POOL: QuestTemplate[] = [
  {
    id: 'wq-xp-300',
    scope: 'weekly',
    category: 'xp',
    metric: 'xp',
    title: 'Tích lũy 300 XP trong tuần',
    description: 'Duy trì nhịp học đều đặn để đạt 300 XP tuần này.',
    target: 300,
    rewardXp: 80,
    targetTab: 'practice',
  },
  {
    id: 'wq-xp-500',
    scope: 'weekly',
    category: 'xp',
    metric: 'xp',
    title: 'Chinh phục 500 XP trong tuần',
    description: 'Cột mốc tuần bứt phá dành cho người học chăm chỉ.',
    target: 500,
    rewardXp: 120,
    targetTab: 'practice',
  },
  {
    id: 'wq-lessons-2',
    scope: 'weekly',
    category: 'curriculum',
    metric: 'lessons_completed',
    title: 'Hoàn thành 2 bài học giáo trình HSK',
    description: 'Tiến thêm 2 bài mới trong lộ trình New HSK 1–3.',
    target: 2,
    rewardXp: 80,
    targetTab: 'lessons',
  },
  {
    id: 'wq-lessons-4',
    scope: 'weekly',
    category: 'curriculum',
    metric: 'lessons_completed',
    title: 'Hoàn thành 4 bài học giáo trình HSK',
    description: 'Tăng tốc hoàn thành 4 bài học trong tuần.',
    target: 4,
    rewardXp: 130,
    targetTab: 'lessons',
  },
  {
    id: 'wq-srs-25',
    scope: 'weekly',
    category: 'retention',
    metric: 'srs_reviews',
    title: 'Ôn tập 25 lượt thẻ SRS',
    description: 'Giữ trí nhớ dài hạn bền vững với 25 lượt ôn thẻ.',
    target: 25,
    rewardXp: 70,
    targetTab: 'practice',
  },
  {
    id: 'wq-vocab-15',
    scope: 'weekly',
    category: 'retention',
    metric: 'vocab_mastered',
    title: 'Ghi nhớ thuộc 15 từ vựng',
    description: 'Thuộc thêm 15 từ vựng mới trong tuần này.',
    target: 15,
    rewardXp: 80,
    targetTab: 'dictionary',
  },
  {
    id: 'wq-reading-3',
    scope: 'weekly',
    category: 'reading',
    metric: 'readings_completed',
    title: 'Hoàn thành 3 bài đọc hiểu',
    description: 'Đọc và nắm vững 3 bài đọc phân cấp HSK 1–3.',
    target: 3,
    rewardXp: 75,
    targetTab: 'reading',
  },
  {
    id: 'wq-writing-10',
    scope: 'weekly',
    category: 'writing',
    metric: 'hanzi_practiced',
    title: 'Luyện viết 10 chữ Hán trên lưới 米字格',
    description: 'Thực hành viết đúng nét cho 10 chữ Hán trong tuần.',
    target: 10,
    rewardXp: 80,
    targetTab: 'writing',
  },
  {
    id: 'wq-pinyin-10',
    scope: 'weekly',
    category: 'mastery',
    metric: 'pinyin_drills',
    title: 'Hoàn thành đúng 10 câu Pinyin / thanh điệu',
    description: 'Luyện phản xạ nghe thanh điệu chuẩn giọng Bắc Kinh.',
    target: 10,
    rewardXp: 65,
    targetTab: 'pinyin',
  },
  {
    id: 'wq-mock-1',
    scope: 'weekly',
    category: 'mastery',
    metric: 'mock_tests',
    title: 'Hoàn thành 1 đề thi thử HSK 1–3',
    description: 'Làm trọn vẹn 1 đề thi thử HSK có bấm giờ.',
    target: 1,
    rewardXp: 90,
    targetTab: 'hsktest',
  },
];

function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

type QuestTriplet = [QuestTemplate, QuestTemplate, QuestTemplate];

interface PartitionedCombos {
  validCombos: QuestTriplet[];
  evenCombos: QuestTriplet[];
  oddCombos: QuestTriplet[];
}

function buildPartitionedCombos(pool: QuestTemplate[]): PartitionedCombos {
  const validCombos: QuestTriplet[] = [];
  for (let i = 0; i < pool.length; i += 1) {
    for (let j = i + 1; j < pool.length; j += 1) {
      if (pool[i].category === pool[j].category) continue;
      for (let k = j + 1; k < pool.length; k += 1) {
        if (pool[k].category === pool[i].category || pool[k].category === pool[j].category) {
          continue;
        }
        validCombos.push([pool[i], pool[j], pool[k]]);
      }
    }
  }
  const evenCombos = validCombos.filter((_, idx) => idx % 2 === 0);
  const oddCombos = validCombos.filter((_, idx) => idx % 2 === 1);
  return { validCombos, evenCombos, oddCombos };
}

const DAILY_COMBOS = buildPartitionedCombos(DAILY_QUEST_POOL);
const WEEKLY_COMBOS = buildPartitionedCombos(WEEKLY_QUEST_POOL);

function countOverlap(triplet: QuestTriplet, idSet: Set<string>): number {
  let count = 0;
  for (const item of triplet) {
    if (idSet.has(item.id)) count += 1;
  }
  return count;
}

function selectTripletForPeriod(
  periodKey: string,
  combos: PartitionedCombos,
  getSerial: (key: string) => number | null,
  getPrevKey: (key: string) => string,
  getNextKey: (key: string) => string,
): QuestTemplate[] {
  const pickFrom = (list: QuestTriplet[], key: string): QuestTriplet => {
    const rng = mulberry32(fnv1a(key));
    const idx = Math.floor(rng() * list.length);
    return list[idx];
  };

  const serial = getSerial(periodKey);
  if (serial === null || combos.evenCombos.length === 0 || combos.oddCombos.length === 0) {
    return [...pickFrom(combos.validCombos, periodKey)];
  }

  const isEven = ((serial % 2) + 2) % 2 === 0;
  if (isEven) {
    return [...pickFrom(combos.evenCombos, periodKey)];
  }

  const prevPick = pickFrom(combos.evenCombos, getPrevKey(periodKey));
  const nextPick = pickFrom(combos.evenCombos, getNextKey(periodKey));
  const prevIds = new Set(prevPick.map((q) => q.id));
  const nextIds = new Set(nextPick.map((q) => q.id));

  let candidates = combos.oddCombos.filter(
    (combo) => countOverlap(combo, prevIds) <= 1 && countOverlap(combo, nextIds) <= 1,
  );
  if (candidates.length === 0) {
    candidates = combos.oddCombos.filter((combo) => countOverlap(combo, prevIds) <= 1);
  }
  if (candidates.length === 0) {
    candidates = combos.oddCombos;
  }

  return [...pickFrom(candidates, periodKey)];
}

export function generateDailyQuests(dateKey: string): QuestTemplate[] {
  return selectTripletForPeriod(
    dateKey,
    DAILY_COMBOS,
    getDateSerial,
    getPreviousDateKey,
    getNextDateKey,
  );
}

export function generateWeeklyQuests(weekKey: string): QuestTemplate[] {
  return selectTripletForPeriod(
    weekKey,
    WEEKLY_COMBOS,
    getIsoWeekSerial,
    getPreviousIsoWeekKey,
    getNextIsoWeekKey,
  );
}

export function getDailyQuestsForDate(now: Date = new Date()): QuestTemplate[] {
  return generateDailyQuests(getLocalDateKey(now));
}

export function getWeeklyQuestsForDate(now: Date = new Date()): QuestTemplate[] {
  return generateWeeklyQuests(getLocalIsoWeekKey(now));
}

export function buildQuestProgressItems(
  templates: QuestTemplate[],
  periodState: QuestPeriodState,
): QuestProgressItem[] {
  const claimedSet = new Set(periodState.claimedIds);
  return templates.map((template) => {
    const rawCurrent = Math.max(0, Number(periodState.counters[template.metric]) || 0);
    const current = Math.min(template.target, rawCurrent);
    return {
      ...template,
      current,
      completed: rawCurrent >= template.target,
      claimed: claimedSet.has(template.id),
    };
  });
}

export function getDailyResetLabel(now: Date = new Date()): string {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const diffMs = Math.max(60_000, nextMidnight.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) {
    return `Làm mới sau ${minutes}p`;
  }
  return `Làm mới sau ${hours}g ${minutes}p`;
}

export function getWeeklyResetLabel(now: Date = new Date()): string {
  const dayOfWeek = now.getDay() || 7; // Mon=1..Sun=7
  const daysUntilNextMonday = 8 - dayOfWeek;
  const nextMonday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysUntilNextMonday,
  );
  const diffMs = Math.max(60_000, nextMonday.getTime() - now.getTime());
  const totalHours = Math.floor(diffMs / 3_600_000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = Math.floor((diffMs % 3_600_000) / 60_000);
  if (days <= 0) {
    return hours <= 0 ? `Làm mới sau ${minutes}p` : `Làm mới sau ${hours}g ${minutes}p`;
  }
  return `Làm mới sau ${days} ngày ${hours}g`;
}
