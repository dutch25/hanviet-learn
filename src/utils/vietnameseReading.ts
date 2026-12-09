/**
 * Provides beginner-friendly approximate Vietnamese phonetic readings for Chinese Pinyin.
 * Curated overrides handle tone sandhi (e.g. nǐ hǎo -> ní hảo) and natural Vietnamese spelling,
 * while the algorithmic converter handles any additional Pinyin string cleanly.
 */

const EXACT_READINGS: Record<string, string> = {
  // Bài 1
  'nǐ hǎo': 'ní hảo',
  'wǒ': 'ủa',
  'jiào': 'cheo',
  'shénme': 'sẩn mơ',
  'míngzi': 'míng chư',
  'shì': 'sư',
  'Yuènán': 'duyê nán',
  'Zhōngguó': 'chung của',
  'xièxie': 'xiệ xiệ',
  'bú kèqi': 'bú khơ chi',
  'hěn': 'hẩn',
  'gāoxìng': 'cao xing',

  // Bài 2
  'yī èr sān': 'i ơ san',
  'shí': 'sứ',
  'jīntiān': 'chin then',
  'míngtiān': 'míng then',
  'xīngqī': 'xing chi',
  'xiànzài': 'xen chai',
  'diǎn': 'tẻn',
  'fēn': 'phân',
  'jǐ': 'chỉ',
  'suì': 'xuây',

  // Bài 3
  'jiā': 'chea',
  'bàba': 'pa pa',
  'māma': 'ma ma',
  'yǒu': 'dẩu',
  'méiyǒu': 'mấy dẩu',
  'lǎoshī': 'lảo sư',
  'xuésheng': 'xuế sâng',
  'yīshēng': 'i sâng',
  'gōngzuò': 'cung chua',
  'de': 'tơ',

  // Bài 4
  'chī': 'trư',
  'hē': 'hơ',
  'mǐfàn': 'mỉ phan',
  'miàntiáo': 'men thẻo',
  'chá': 'trá',
  'kāfēi': 'kha phây',
  'xiǎng': 'xẻng',
  'hǎochī': 'hảo trư',
  'fúwùyuán': 'phú u duyén',
  'mǎidān': 'mải tan',

  // Bài 5
  'mǎi': 'mải',
  'duōshao': 'tua sảo',
  'qián': 'chén',
  'kuài': 'khoai',
  'guì': 'cuây',
  'piányi': 'phén i',
  'yīfu': 'i phu',
  'shìshi': 'sư sư',
  'yánsè': 'dén sơ',

  // Bài 6
  'qǐngwèn': 'chỉnh uân',
  'zài': 'chai',
  'zěnme': 'chẩn mơ',
  'dìtiě': 'ti thiểu',
  'zuò': 'chua',
  'wǎng': 'oảng',
  'zuǒbiān': 'chủa pen',
  'lí': 'lí',
  'jìn': 'chin',

  // Bài 7
  'xǐhuan': 'xỉ hoan',
  'tiānqì': 'then chi',
  'xiàyǔ': 'xea duy',
  'yùndòng': 'duyn tung',
  'lǚyóu': 'lủy dẩu',
  'dǎsuàn': 'tả xoan',
  'yìqǐ': 'i chỉ',
  'yīnwèi': 'in uây',

  // Bài 8 (HSK 3)
  'juéde': 'chuế tơ',
  'suīrán': 'xuây rán',
  'yuèláiyuè': 'duyê lái duyê',
  'bǎ': 'pả',
  'xíguàn': 'xí quan',
  'bāngzhù': 'pang tru',
  'jiānchí': 'chen chứ',
  'jìnbù': 'chin pu',

  // Bổ sung New HSK 1-3 thông dụng & biến điệu
  'nín': 'nín',
  'duìbuqǐ': 'tuây pu chỉ',
  'méi guānxi': 'mấy coan xi',
  'zàijiàn': 'chai chen',
  'bú yòng xiè': 'bú dung xiệ',
  'shénme míngzi': 'sẩn mơ míng chư',
  'shéi': 'sấy',
  'nǎ': 'nả',
  'nǎr': 'nả-r',
  'zhèr': 'trơ-r',
  'nàr': 'na-r',
  'duōshao qián': 'tua sảo chén',
  'shǒujī': 'sẩu chi',
  'hàomǎ': 'hao mả',
  'diànhuà': 'ten hoa',
  'yīyuàn': 'i duyên',
  'xuéxiào': 'xuế xeo',
  'píngguǒ': 'phính của',
  'dàxué': 'ta xuế',
  'xiàxuě': 'xea xuể',
  'diànyǐng': 'ten ỉnh',
  'fēijī': 'phây chi',
  'jīchǎng': 'chi trảng',
  'liǎng': 'lẻng',
  'èr': 'ơ',
  'yī': 'i',
  'sān': 'san',
  'sì': 'xư',
  'wǔ': 'ủ',
  'liù': 'liêu',
  'qī': 'chi',
  'bā': 'pa',
  'jiǔ': 'chiểu',
  'bǎi': 'pải',
  'qiān': 'chen',
  'wàn': 'oan',
  'yǒudiǎnr': 'dẩu tẻn-r',
  'yìdiǎnr': 'i tẻn-r',
  'wèishénme': 'uây sẩn mơ',
  'shénme shíhou': 'sẩn mơ sứ hâu',
  'zěnmeyàng': 'chẩn mơ dang',
};

const INITIAL_MAP: [string, string][] = [
  ['zh', 'tr'],
  ['ch', 'tr'],
  ['sh', 's'],
  ['b', 'p'],
  ['p', 'ph'],
  ['m', 'm'],
  ['f', 'ph'],
  ['d', 't'],
  ['t', 'th'],
  ['n', 'n'],
  ['l', 'l'],
  ['g', 'c'],
  ['k', 'kh'],
  ['h', 'h'],
  ['j', 'ch'],
  ['q', 'ch'],
  ['x', 'x'],
  ['z', 'ch'],
  ['c', 'x'],
  ['s', 'x'],
  ['r', 'r'],
  ['w', 'u'],
  ['y', 'd'],
];

const FINAL_MAP: [string, string][] = [
  ['uang', 'oang'],
  ['iang', 'eng'],
  ['iong', 'ung'],
  ['ian', 'en'],
  ['iao', 'eo'],
  ['uai', 'oai'],
  ['uan', 'oan'],
  ['ang', 'ang'],
  ['eng', 'âng'],
  ['ing', 'inh'],
  ['ong', 'ung'],
  ['ai', 'ai'],
  ['ei', 'ây'],
  ['ao', 'ao'],
  ['ou', 'âu'],
  ['an', 'an'],
  ['en', 'ân'],
  ['in', 'in'],
  ['un', 'uân'],
  ['ia', 'ea'],
  ['ua', 'oa'],
  ['ie', 'iê'],
  ['ue', 'uê'],
  ['üe', 'uê'],
  ['ui', 'uây'],
  ['uo', 'ua'],
  ['iu', 'iêu'],
  ['er', 'ơ'],
  ['ü', 'uy'],
  ['e', 'ơ'],
  ['o', 'ô'],
];

const UMLAUT_FINAL_MAP: Record<string, string> = {
  u: 'uy',
  ü: 'uy',
  un: 'uyn',
  ün: 'uyn',
  uan: 'uyên',
  üan: 'uyên',
  ue: 'uê',
  üe: 'uê',
};

const VALID_FINALS = new Set([
  'a', 'o', 'e', 'i', 'u', 'ü', 'er',
  'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'ong',
  'ia', 'ie', 'iao', 'iu', 'ian', 'in', 'iang', 'ing', 'iong',
  'ua', 'uo', 'uai', 'ui', 'uan', 'un', 'uang', 'ueng',
  'ue', 'üe', 'üan', 'ün',
]);

const PINYIN_INITIALS_SORTED = [
  'zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l',
  'g', 'k', 'h', 'j', 'q', 'x', 'z', 'c', 's', 'r', 'y', 'w',
];

function splitPinyinWord(clean: string): string[] {
  const parts: string[] = [];
  let idx = 0;
  while (idx < clean.length) {
    let bestEnd = -1;
    // Try initial + final
    const matchedInit = PINYIN_INITIALS_SORTED.find((init) => clean.startsWith(init, idx)) ?? '';
    const afterInit = idx + matchedInit.length;
    for (let end = Math.min(clean.length, afterInit + 4); end > afterInit; end -= 1) {
      const fin = clean.slice(afterInit, end);
      if (VALID_FINALS.has(fin)) {
        bestEnd = end;
        break;
      }
    }
    // Also try zero-initial if matchedInit gave nothing
    if (bestEnd === -1 && matchedInit) {
      for (let end = Math.min(clean.length, idx + 4); end > idx; end -= 1) {
        const fin = clean.slice(idx, end);
        if (VALID_FINALS.has(fin)) {
          bestEnd = end;
          break;
        }
      }
    }
    if (bestEnd === -1) {
      // Cannot split cleanly; return remainder as single chunk
      parts.push(clean.slice(idx));
      break;
    }
    parts.push(clean.slice(idx, bestEnd));
    idx = bestEnd;
  }
  return parts;
}

function stripPinyinTones(str: string): string {
  return str
    .toLowerCase()
    .replace(/[āáǎà]/g, 'a')
    .replace(/[ēéěè]/g, 'e')
    .replace(/[īíǐì]/g, 'i')
    .replace(/[ōóǒò]/g, 'o')
    .replace(/[ūúǔù]/g, 'u')
    .replace(/[ǖǘǚǜ]/g, 'ü')
    .replace(/v/g, 'ü');
}

function convertAtomicSyllable(clean: string): string {
  if (!clean) return '';

  // Special whole syllables
  if (clean === 'shi') return 'sư';
  if (clean === 'chi') return 'trư';
  if (clean === 'zhi') return 'trư';
  if (clean === 'ri') return 'rư';
  if (clean === 'zi') return 'chư';
  if (clean === 'ci') return 'xư';
  if (clean === 'si') return 'xư';
  if (clean === 'yi') return 'i';
  if (clean === 'yin') return 'in';
  if (clean === 'ying') return 'inh';
  if (clean === 'wu') return 'u';
  if (clean === 'yu') return 'duy';
  if (clean === 'yun') return 'duyn';
  if (clean === 'yue') return 'duyê';
  if (clean === 'yuan') return 'duyên';
  if (clean === 'ye') return 'dê';
  if (clean === 'you') return 'dâu';
  if (clean === 'wo') return 'ủa';
  if (clean === 'wei') return 'uây';
  if (clean === 'wen') return 'uân';
  if (clean === 'weng') return 'uâng';
  if (clean === 'er') return 'ơ';

  let rawInit = '';
  let init = '';
  let rest = clean;
  for (const [py, vn] of INITIAL_MAP) {
    if (clean.startsWith(py)) {
      rawInit = py;
      init = vn;
      rest = clean.slice(py.length);
      break;
    }
  }

  // Handle j/q/x/y + u (pronounced ü in Pinyin)
  if ((rawInit === 'j' || rawInit === 'q' || rawInit === 'x' || rawInit === 'y') && UMLAUT_FINAL_MAP[rest]) {
    return `${init}${UMLAUT_FINAL_MAP[rest]}`;
  }

  let finalVn = rest;
  for (const [py, vn] of FINAL_MAP) {
    if (rest === py) {
      finalVn = vn;
      break;
    }
  }

  return `${init}${finalVn}`;
}

function convertSingleSyllable(raw: string): string {
  const clean = stripPinyinTones(raw).replace(/[^a-zü]/g, '');
  if (!clean) return '';

  let rest = clean;
  for (const [py] of INITIAL_MAP) {
    if (clean.startsWith(py)) {
      rest = clean.slice(py.length);
      break;
    }
  }

  if (VALID_FINALS.has(rest) || clean === 'er') {
    return convertAtomicSyllable(clean);
  }

  const syllables = splitPinyinWord(clean);
  if (syllables.length > 1) {
    return syllables.map((s) => convertAtomicSyllable(s)).join(' ');
  }

  return convertAtomicSyllable(clean);
}

export function getVietnameseReading(pinyin: string, _vocabId?: string): string {
  void _vocabId;
  const trimmed = pinyin.trim();
  if (!trimmed) return '';
  if (EXACT_READINGS[trimmed]) return EXACT_READINGS[trimmed];

  const lower = trimmed.toLowerCase();
  for (const [key, val] of Object.entries(EXACT_READINGS)) {
    if (key.toLowerCase() === lower) return val;
  }

  return trimmed
    .split(/[\s'’\-/]+/)
    .map((part) => convertSingleSyllable(part))
    .filter(Boolean)
    .join(' ');
}
