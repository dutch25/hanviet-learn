import type { VocabItem } from '../types/learning';
import { HSK1_VOCAB } from './hsk1Vocab';
import { HSK2_VOCAB } from './hsk2Vocab';
import { HSK3_VOCAB } from './hsk3Vocab';

export const VOCAB_DATA: VocabItem[] = [
  ...HSK1_VOCAB,
  ...HSK2_VOCAB,
  ...HSK3_VOCAB,
];

export const VOCAB_BY_ID: Record<string, VocabItem> = Object.fromEntries(
  VOCAB_DATA.map((item) => [item.id, item]),
);
