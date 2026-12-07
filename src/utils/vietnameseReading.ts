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

  // Bài 8
  'juéde': 'chuế tơ',
  'suīrán': 'xuây rán',
  'yuèláiyuè': 'duyê lái duyê',
  'bǎ': 'pả',
  'xíguàn': 'xí quan',
  'bāngzhù': 'pang tru',
  'jiānchí': 'chen chứ',
  'jìnbù': 'chin pu',
};

const INITIAL_MAP: [string, string][] = [
  ['zh', 'tr'],
  ['ch', 'tr'],
  ['sh', 's'],
  ['b', 'p'],
  ['p', 'ph'],
  ['d', 't'],
  ['t', 'th'],
  ['g', 'c'],
  ['k', 'kh'],
  ['j', 'ch'],
  ['q', 'ch'],
  ['x', 'x'],
  ['z', 'ch'],
  ['c', 'x'],
  ['s', 'x'],
  ['r', 'r'],
  ['f', 'ph'],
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

function stripPinyinTones(str: string): string {
  return str
    .toLowerCase()
    .replace(/[āáǎà]/g, 'a')
    .replace(/[ēéěè]/g, 'e')
    .replace(/[īíǐì]/g, 'i')
    .replace(/[ōóǒò]/g, 'o')
    .replace(/[ūúǔù]/g, 'u')
    .replace(/[ǖǘǚǜ]/g, 'ü');
}

function convertSingleSyllable(raw: string): string {
  const clean = stripPinyinTones(raw).replace(/[^a-zü]/g, '');
  if (!clean) return raw;

  // Special whole syllables
  if (clean === 'shi') return 'sư';
  if (clean === 'chi') return 'trư';
  if (clean === 'zhi') return 'trư';
  if (clean === 'ri') return 'rư';
  if (clean === 'zi') return 'chư';
  if (clean === 'ci') return 'xư';
  if (clean === 'si') return 'xư';
  if (clean === 'yi') return 'i';
  if (clean === 'wu') return 'u';
  if (clean === 'yu') return 'duy';
  if (clean === 'yue') return 'duyê';
  if (clean === 'wo') return 'ủa';

  let init = '';
  let rest = clean;
  for (const [py, vn] of INITIAL_MAP) {
    if (clean.startsWith(py)) {
      init = vn;
      rest = clean.slice(py.length);
      break;
    }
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
    .split(/\s+/)
    .map((part) => convertSingleSyllable(part))
    .join(' ');
}
