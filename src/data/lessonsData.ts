import type { Lesson } from '../types/learning';
import { HSK1_LESSONS } from './hsk1Lessons';
import { HSK2_LESSONS } from './hsk2Lessons';
import { HSK3_LESSONS } from './hsk3Lessons';

export const LESSONS_DATA: Lesson[] = [
  ...HSK1_LESSONS,
  ...HSK2_LESSONS,
  ...HSK3_LESSONS,
];

export const LESSONS_BY_ID: Record<string, Lesson> = Object.fromEntries(
  LESSONS_DATA.map((lesson) => [lesson.id, lesson]),
);
