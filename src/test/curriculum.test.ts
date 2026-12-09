import { describe, expect, it } from 'vitest';
import { HSK_MOCK_EXAMS } from '../data/hskTestData';
import { HSK1_LESSONS } from '../data/hsk1Lessons';
import { HSK2_LESSONS } from '../data/hsk2Lessons';
import { HSK3_LESSONS } from '../data/hsk3Lessons';
import { HSK1_VOCAB } from '../data/hsk1Vocab';
import { HSK2_VOCAB } from '../data/hsk2Vocab';
import { HSK3_VOCAB } from '../data/hsk3Vocab';
import { LESSONS_BY_ID, LESSONS_DATA } from '../data/lessonsData';
import { READING_PASSAGES } from '../data/readingData';
import { VOCAB_BY_ID, VOCAB_DATA } from '../data/vocabData';

const EXPECTED_HSK1_TITLES = [
  'AI小语，你好！',
  '我叫李文',
  '我是中国人',
  '我有两个孩子',
  '我今天休息',
  '你的手机号是多少？',
  '我晚上六点半下班',
  '我爸爸也在医院工作',
  '我明天上午在学校学习',
  '这儿的苹果真便宜！',
  '我读大学呢',
  '昨天下雪了',
  '请给我一杯茶。',
  '我看了一个电影',
  '大兴机场见！',
];

const EXPECTED_HSK1_VOCAB_COUNTS = [
  13, 15, 22, 21, 22, 23, 27, 24, 23, 23, 25, 24, 20, 28, 20,
];

const LEGACY_HSK2_3_VOCAB_IDS = [
  'v-ba',
  'v-bangzhu',
  'v-dasuan',
  'v-ditie',
  'v-fuwuyuan',
  'v-gui',
  'v-haochi',
  'v-jianchi',
  'v-jin',
  'v-jinbu',
  'v-juede',
  'v-kafei',
  'v-li',
  'v-lvyou',
  'v-maidan',
  'v-pianyi',
  'v-shishi',
  'v-suiran',
  'v-wang',
  'v-xiguan',
  'v-yanse',
  'v-yinwei',
  'v-yiqi',
  'v-yuelaiyue',
  'v-yundong',
  'v-zuobian',
];

describe('R3 Curriculum Integrity — New HSK 1–3', () => {
  it('has exact 15 official New HSK 1 lessons with exact titles and 330 vocab counts', () => {
    expect(HSK1_LESSONS).toHaveLength(15);
    expect(HSK1_LESSONS.map((l) => l.id)).toEqual(
      Array.from({ length: 15 }, (_, idx) => `lesson-${idx + 1}`),
    );
    expect(HSK1_LESSONS.map((l) => l.chineseTitle)).toEqual(EXPECTED_HSK1_TITLES);

    const counts = HSK1_LESSONS.map((l) => l.vocabIds.length);
    expect(counts).toEqual(EXPECTED_HSK1_VOCAB_COUNTS);
    expect(counts.reduce((sum, n) => sum + n, 0)).toBe(330);
    expect(HSK1_VOCAB.length).toBeGreaterThanOrEqual(330);
  });

  it('has 12 structured HSK 2 lessons (>=150 unique vocab) and 10 structured HSK 3 lessons (>=130 unique vocab)', () => {
    expect(HSK2_LESSONS).toHaveLength(12);
    expect(HSK2_LESSONS.map((l) => l.id)).toEqual(
      Array.from({ length: 12 }, (_, idx) => `lesson-${idx + 16}`),
    );
    for (const lesson of HSK2_LESSONS) {
      expect(lesson.level).toBe('HSK 2');
      expect(lesson.vocabIds.length).toBeGreaterThanOrEqual(12);
    }
    expect(new Set(HSK2_VOCAB.map((v) => v.id)).size).toBeGreaterThanOrEqual(150);

    expect(HSK3_LESSONS).toHaveLength(10);
    expect(HSK3_LESSONS.map((l) => l.id)).toEqual(
      Array.from({ length: 10 }, (_, idx) => `lesson-${idx + 28}`),
    );
    for (const lesson of HSK3_LESSONS) {
      expect(lesson.level).toBe('HSK 3');
      expect(lesson.vocabIds.length).toBeGreaterThanOrEqual(12);
    }
    expect(new Set(HSK3_VOCAB.map((v) => v.id)).size).toBeGreaterThanOrEqual(130);
  });

  it('ensures every lesson across all 37 lessons has complete rich metadata and valid quizzes', () => {
    expect(LESSONS_DATA).toHaveLength(37);

    for (const lesson of LESSONS_DATA) {
      expect(lesson.chineseTitle.trim().length).toBeGreaterThan(0);
      expect(lesson.pinyinTitle.trim().length).toBeGreaterThan(0);
      expect(lesson.summary.trim().length).toBeGreaterThan(0);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(2);
      expect(lesson.culturalTip.title.trim().length).toBeGreaterThan(0);
      expect(lesson.culturalTip.content.trim().length).toBeGreaterThan(0);
      expect(lesson.dialogue.length).toBeGreaterThanOrEqual(4);
      expect(lesson.grammar.length).toBeGreaterThanOrEqual(2);
      expect(lesson.sentenceExercises.length).toBeGreaterThanOrEqual(2);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(2);

      for (const q of lesson.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }
  });

  it('has zero duplicate VocabItem.id or Lesson.id and resolves 100% of vocabIds and reading tokens', () => {
    const vocabIds = VOCAB_DATA.map((v) => v.id);
    expect(new Set(vocabIds).size).toBe(vocabIds.length);

    const lessonIds = LESSONS_DATA.map((l) => l.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
    expect(Object.keys(LESSONS_BY_ID)).toHaveLength(LESSONS_DATA.length);

    for (const lesson of LESSONS_DATA) {
      for (const vocabId of lesson.vocabIds) {
        expect(VOCAB_BY_ID[vocabId], `Missing vocab ${vocabId} in ${lesson.id}`).toBeDefined();
      }
    }

    for (const legacyId of LEGACY_HSK2_3_VOCAB_IDS) {
      expect(VOCAB_BY_ID[legacyId], `Missing legacy vocab ${legacyId}`).toBeDefined();
    }

    expect(VOCAB_BY_ID['v-dongxi'].tones).toEqual([1, 5]);

    for (const passage of READING_PASSAGES) {
      for (const sentence of passage.sentences) {
        for (const token of sentence.tokens) {
          if (token.vocabId) {
            expect(
              VOCAB_BY_ID[token.vocabId],
              `Missing reading vocabId ${token.vocabId} in ${passage.id}`,
            ).toBeDefined();
          }
        }
      }
    }
  });

  it('has >= 9 reading passages (3 per HSK level) and >= 10 valid questions per HSK mock exam', () => {
    expect(READING_PASSAGES.length).toBeGreaterThanOrEqual(9);
    for (const level of ['HSK 1', 'HSK 2', 'HSK 3'] as const) {
      const passagesForLevel = READING_PASSAGES.filter((p) => p.level === level);
      expect(passagesForLevel.length).toBeGreaterThanOrEqual(3);
      for (const passage of passagesForLevel) {
        expect(passage.quiz.length).toBeGreaterThanOrEqual(2);
        for (const q of passage.quiz) {
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(q.options.length);
        }
      }
    }

    expect(HSK_MOCK_EXAMS.map((e) => e.level)).toEqual(['HSK 1', 'HSK 2', 'HSK 3']);
    for (const exam of HSK_MOCK_EXAMS) {
      expect(exam.questions.length).toBeGreaterThanOrEqual(10);
      for (const q of exam.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }
  });
});
