import { VOCAB_DATA } from '../data/vocabData';
import type { VocabItem } from '../types/learning';

const VOCAB_BY_HANZI = new Map<string, VocabItem>();
let MAX_HANZI_LEN = 1;

for (const item of VOCAB_DATA) {
  if (!VOCAB_BY_HANZI.has(item.hanzi)) {
    VOCAB_BY_HANZI.set(item.hanzi, item);
    if (item.hanzi.length > MAX_HANZI_LEN) {
      MAX_HANZI_LEN = item.hanzi.length;
    }
  }
}

export interface SentenceToken {
  text: string;
  isHanzi: boolean;
  vocab?: VocabItem;
}

/**
 * Tách một câu tiếng Trung thành các từ vựng/chữ Hán khớp với VOCAB_DATA (ưu tiên cụm dài nhất)
 * để người học có thể chạm trực tiếp vào từng từ để tra từ điển & ví dụ ứng dụng tại chỗ.
 */
export function segmentSentenceTokens(sentence: string): SentenceToken[] {
  const tokens: SentenceToken[] = [];
  const chars = Array.from(sentence);
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    const isCjk = /[\u4e00-\u9fff]/.test(ch);
    if (!isCjk) {
      tokens.push({ text: ch, isHanzi: false });
      i += 1;
      continue;
    }

    let matched: VocabItem | undefined;
    let matchedLen = 1;
    const maxTry = Math.min(MAX_HANZI_LEN, chars.length - i);
    for (let len = maxTry; len >= 1; len -= 1) {
      const candidate = chars.slice(i, i + len).join('');
      const found = VOCAB_BY_HANZI.get(candidate);
      if (found) {
        matched = found;
        matchedLen = len;
        break;
      }
    }

    tokens.push({
      text: chars.slice(i, i + matchedLen).join(''),
      isHanzi: true,
      vocab: matched,
    });
    i += matchedLen;
  }

  return tokens;
}

export function lookupVocabOrRelated(tokenText: string): {
  exact?: VocabItem;
  related: VocabItem[];
} {
  const exact = VOCAB_BY_HANZI.get(tokenText);
  const related = VOCAB_DATA.filter(
    (v) => v.hanzi !== tokenText && v.hanzi.includes(tokenText),
  ).slice(0, 3);
  return { exact, related };
}
