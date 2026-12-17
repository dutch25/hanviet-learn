import type { VocabItem } from '../types/learning';

export interface VocabChunk {
  index: number;
  label: string;
  startNumber: number;
  endNumber: number;
  items: VocabItem[];
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: readonly T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeMeaning(meaning: string): string {
  return meaning.trim().toLowerCase();
}

/**
 * Partition lesson vocabulary into balanced micro-chunks (default 4-5 items per chunk).
 * Preserves exact input order with zero duplicates or omissions.
 */
export function chunkLessonVocab(items: VocabItem[], targetSize = 5): VocabChunk[] {
  if (items.length === 0) return [];

  const maxChunkSize = Math.max(1, Math.floor(targetSize));
  if (items.length <= maxChunkSize) {
    return [
      {
        index: 0,
        label: 'Nhóm 1',
        startNumber: 1,
        endNumber: items.length,
        items: [...items],
      },
    ];
  }

  const chunkCount = Math.ceil(items.length / maxChunkSize);
  const baseSize = Math.floor(items.length / chunkCount);
  const remainder = items.length % chunkCount;

  const chunks: VocabChunk[] = [];
  let cursor = 0;

  for (let i = 0; i < chunkCount; i += 1) {
    const size = baseSize + (i < remainder ? 1 : 0);
    const slice = items.slice(cursor, cursor + size);
    chunks.push({
      index: i,
      label: `Nhóm ${i + 1}`,
      startNumber: cursor + 1,
      endNumber: cursor + slice.length,
      items: slice,
    });
    cursor += slice.length;
  }

  return chunks;
}

/**
 * Build deterministic recall options for a target vocabulary item.
 * Always includes `target` once, deduplicates distractors by normalized meaning,
 * prioritizes `lessonPool` before `fallbackPool`, and never uses `Math.random()`.
 */
export function buildChunkRecallOptions(
  target: VocabItem,
  lessonPool: VocabItem[],
  fallbackPool: VocabItem[],
  optionCount = 4,
): VocabItem[] {
  const limit = Math.max(1, Math.floor(optionCount));
  const seed = hashSeed(`${target.id}:${target.hanzi.length}`);
  const rand = createSeededRandom(seed);

  const seenIds = new Set<string>([target.id]);
  const seenMeanings = new Set<string>([normalizeMeaning(target.meaning)]);
  const distractors: VocabItem[] = [];

  const addFromPool = (pool: VocabItem[]) => {
    const shuffledPool = deterministicShuffle(pool, rand);
    for (const candidate of shuffledPool) {
      if (distractors.length + 1 >= limit) break;
      if (seenIds.has(candidate.id)) continue;
      const norm = normalizeMeaning(candidate.meaning);
      if (!norm || seenMeanings.has(norm)) continue;
      seenIds.add(candidate.id);
      seenMeanings.add(norm);
      distractors.push(candidate);
    }
  };

  addFromPool(lessonPool);
  if (distractors.length + 1 < limit) {
    addFromPool(fallbackPool);
  }

  return deterministicShuffle([target, ...distractors], rand);
}
