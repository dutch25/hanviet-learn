import type { PinyinSound, SandhiRule, ToneInfo } from '../types/learning';

export const TONES_DATA: ToneInfo[] = [
  {
    tone: 1,
    name: 'Thanh 1 (Âm bình)',
    chineseName: '第一声 · 阴平',
    mark: 'ā',
    pitchScale: '5 → 5 (Cao đều)',
    vietnameseAnalogy: 'Cao hơn dấu ngang tiếng Việt một chút, ngân phẳng và kéo dài đều.',
    description: 'Giọng cất lên ở mức cao nhất (mức 5) và giữ phẳng hoàn toàn từ đầu đến cuối, không lên không xuống.',
    tip: 'Hãy tưởng tượng bạn đang hát một nốt Sol cao đều: "Maaaa~". Đừng để cuối âm bị tụt giọng.',
    colorClass: 'text-[#C9372C]',
    badgeBg: 'bg-[#C9372C]/10 border-[#C9372C]/30',
    hexColor: '#C9372C',
    svgPath: 'M 20 26 L 180 26',
    exampleChar: '妈',
    examplePinyin: 'mā',
    exampleMeaning: 'Mẹ',
    exampleHanViet: 'MẪU / MA',
  },
  {
    tone: 2,
    name: 'Thanh 2 (Dương bình)',
    chineseName: '第二声 · 阳平',
    mark: 'á',
    pitchScale: '3 → 5 (Đi lên)',
    vietnameseAnalogy: 'Rất giống dấu sắc (´) trong tiếng Việt, hoặc ngữ điệu khi ngạc nhiên hỏi "Hả?".',
    description: 'Bắt đầu từ mức trung bình (mức 3) rồi vút thẳng lên mức cao nhất (mức 5) một cách tự nhiên.',
    tip: 'Đọc giống như khi bạn nghe không rõ và hỏi lại "Hả?" hay "Gì?". Độ dốc đi lên rõ ràng.',
    colorClass: 'text-[#C4871D]',
    badgeBg: 'bg-[#C4871D]/12 border-[#C4871D]/30',
    hexColor: '#C4871D',
    svgPath: 'M 20 74 Q 100 62 180 26',
    exampleChar: '麻',
    examplePinyin: 'má',
    exampleMeaning: 'Cây gai / Tê',
    exampleHanViet: 'MA',
  },
  {
    tone: 3,
    name: 'Thanh 3 (Thượng thanh)',
    chineseName: '第三声 · 上声',
    mark: 'ǎ',
    pitchScale: '2 → 1 → 4 (Xuống rồi lên)',
    vietnameseAnalogy: 'Gần giống dấu hỏi (̉) kéo dài, hạ sâu xuống đáy cổ họng rồi mới nhấc lên.',
    description: 'Bắt đầu ở mức thấp (2), chìm xuống đáy (1 — hơi rung thanh quản) rồi vút lên mức (4). Khi đứng trước âm tiết khác thường chỉ đọc nửa thanh 3 (2 → 1).',
    tip: 'Bí quyết vàng: hãy tập hạ giọng THẬT THẤP (mức 1) chứ đừng vội kéo lên cao quá sớm!',
    colorClass: 'text-[#1D7A67]',
    badgeBg: 'bg-[#1D7A67]/10 border-[#1D7A67]/30',
    hexColor: '#1D7A67',
    svgPath: 'M 20 82 Q 80 116 115 104 T 180 42',
    exampleChar: '马',
    examplePinyin: 'mǎ',
    exampleMeaning: 'Con ngựa',
    exampleHanViet: 'MÃ',
  },
  {
    tone: 4,
    name: 'Thanh 4 (Khứ thanh)',
    chineseName: '第四声 · 去声',
    mark: 'à',
    pitchScale: '5 → 1 (Dứt khoát mạnh)',
    vietnameseAnalogy: 'Không có dấu tương đương hoàn toàn — giống giọng quát dứt khoát "Không!" hoặc "Đứng lại!".',
    description: 'Bắt đầu từ đỉnh cao nhất (5) rồi rơi thẳng, nhanh và mạnh xuống đáy (1). Âm ngắn, gọn và đầy lực.',
    tip: 'Đừng đọc như dấu huyền hay dấu nặng tiếng Việt! Phải bắt đầu thật CAO rồi chém mạnh xuống.',
    colorClass: 'text-[#2B5EB8]',
    badgeBg: 'bg-[#2B5EB8]/10 border-[#2B5EB8]/30',
    hexColor: '#2B5EB8',
    svgPath: 'M 20 24 Q 95 45 180 108',
    exampleChar: '骂',
    examplePinyin: 'mà',
    exampleMeaning: 'Mắng, chửi',
    exampleHanViet: 'MẠ',
  },
  {
    tone: 5,
    name: 'Thanh nhẹ (Khinh thanh)',
    chineseName: '轻声',
    mark: 'a',
    pitchScale: 'Ngắn · Nhẹ · Không dấu',
    vietnameseAnalogy: 'Đọc thật nhẹ, ngắn và lướt qua, không nhấn trọng âm (như chữ "nhé", "à" nói khẽ).',
    description: 'Không có ký hiệu dấu thanh phía trên nguyên âm. Độ cao phụ thuộc vào thanh điệu đứng ngay trước nó.',
    tip: 'Thường xuất hiện ở âm tiết lặp lại (māma 妈妈) hoặc trợ từ ngữ khí (ma 吗, ne 呢, ba 吧, de 的).',
    colorClass: 'text-[#6B655D]',
    badgeBg: 'bg-[#6B655D]/10 border-[#6B655D]/25',
    hexColor: '#6B655D',
    svgPath: 'M 88 64 A 12 12 0 1 0 112 64 A 12 12 0 1 0 88 64',
    exampleChar: '吗',
    examplePinyin: 'ma',
    exampleMeaning: 'Trợ từ hỏi (...không?)',
    exampleHanViet: 'MA',
  },
];

export const TONE_MINIMAL_PAIRS = [
  {
    syllable: 'ma',
    items: [
      { tone: 1 as const, char: '妈', pinyin: 'mā', meaning: 'Mẹ' },
      { tone: 2 as const, char: '麻', pinyin: 'má', meaning: 'Tê / Gai' },
      { tone: 3 as const, char: '马', pinyin: 'mǎ', meaning: 'Con ngựa' },
      { tone: 4 as const, char: '骂', pinyin: 'mà', meaning: 'Mắng' },
    ],
  },
  {
    syllable: 'ba',
    items: [
      { tone: 1 as const, char: '八', pinyin: 'bā', meaning: 'Số 8' },
      { tone: 2 as const, char: '拔', pinyin: 'bá', meaning: 'Nhổ lên' },
      { tone: 3 as const, char: '把', pinyin: 'bǎ', meaning: 'Cầm / Lượng từ' },
      { tone: 4 as const, char: '爸', pinyin: 'bà', meaning: 'Bố' },
    ],
  },
  {
    syllable: 'tang',
    items: [
      { tone: 1 as const, char: '汤', pinyin: 'tāng', meaning: 'Canh, súp' },
      { tone: 2 as const, char: '糖', pinyin: 'táng', meaning: 'Đường, kẹo' },
      { tone: 3 as const, char: '躺', pinyin: 'tǎng', meaning: 'Nằm' },
      { tone: 4 as const, char: '烫', pinyin: 'tàng', meaning: 'Nóng bỏng' },
    ],
  },
  {
    syllable: 'mai / mai',
    items: [
      { tone: 1 as const, char: '咪', pinyin: 'mī', meaning: 'Tiếng mèo' },
      { tone: 2 as const, char: '迷', pinyin: 'mí', meaning: 'Mê mẩn' },
      { tone: 3 as const, char: '米', pinyin: 'mǐ', meaning: 'Gạo / Mét' },
      { tone: 4 as const, char: '密', pinyin: 'mì', meaning: 'Bí mật / Dày đặc' },
    ],
  },
];

export const PINYIN_INITIALS: PinyinSound[] = [
  // Âm hai môi & môi răng
  { symbol: 'b', group: 'Âm môi (b, p, m, f)', sampleChar: '八', samplePinyin: 'bā', vietnameseTip: 'Đọc giống chữ "p" không bật hơi (nhẹ hơn "b" tiếng Việt)', mouthTip: 'Khép nhẹ hai môi rồi mở nhanh, không đẩy luồng hơi mạnh.', ipa: '[p]' },
  { symbol: 'p', group: 'Âm môi (b, p, m, f)', sampleChar: '怕', samplePinyin: 'pà', vietnameseTip: 'Đọc như "ph" nhưng hai môi bật hơi thật mạnh', mouthTip: 'Mím hai môi chặt rồi bật tung luồng hơi ra ngoài (giấy trước miệng phải rung).', ipa: '[pʰ]' },
  { symbol: 'm', group: 'Âm môi (b, p, m, f)', sampleChar: '妈', samplePinyin: 'mā', vietnameseTip: 'Giống hệt chữ "m" trong tiếng Việt', mouthTip: 'Khép hai môi, đẩy âm vang qua mũi.', ipa: '[m]' },
  { symbol: 'f', group: 'Âm môi (b, p, m, f)', sampleChar: '发', samplePinyin: 'fā', vietnameseTip: 'Giống hệt chữ "ph" trong tiếng Việt', mouthTip: 'Răng trên chạm nhẹ môi dưới rồi thổi hơi.', ipa: '[f]' },

  // Âm đầu lưỡi giữa
  { symbol: 'd', group: 'Đầu lưỡi giữa (d, t, n, l)', sampleChar: '大', samplePinyin: 'dà', vietnameseTip: 'Đọc giống chữ "t" không bật hơi (không đọc là đ)', mouthTip: 'Đầu lưỡi chạm lợi trên rồi thả nhẹ, không bật hơi.', ipa: '[t]' },
  { symbol: 't', group: 'Đầu lưỡi giữa (d, t, n, l)', sampleChar: '他', samplePinyin: 'tā', vietnameseTip: 'Đọc giống chữ "th" bật hơi mạnh', mouthTip: 'Đầu lưỡi chạm lợi trên rồi bật mạnh luồng hơi ra.', ipa: '[tʰ]' },
  { symbol: 'n', group: 'Đầu lưỡi giữa (d, t, n, l)', sampleChar: '你', samplePinyin: 'nǐ', vietnameseTip: 'Giống chữ "n" tiếng Việt', mouthTip: 'Đầu lưỡi áp lợi trên, luồng khí đi qua mũi.', ipa: '[n]' },
  { symbol: 'l', group: 'Đầu lưỡi giữa (d, t, n, l)', sampleChar: '来', samplePinyin: 'lái', vietnameseTip: 'Giống chữ "l" tiếng Việt', mouthTip: 'Đầu lưỡi chạm lợi trên, hơi thoát ra hai bên lưỡi.', ipa: '[l]' },

  // Âm cuống lưỡi
  { symbol: 'g', group: 'Cuống lưỡi (g, k, h)', sampleChar: '哥', samplePinyin: 'gē', vietnameseTip: 'Đọc giống chữ "c / k" không bật hơi', mouthTip: 'Cuống lưỡi nâng chạm ngạc mềm rồi buông nhẹ.', ipa: '[k]' },
  { symbol: 'k', group: 'Cuống lưỡi (g, k, h)', sampleChar: '看', samplePinyin: 'kàn', vietnameseTip: 'Đọc như "kh" nhưng bật mạnh luồng hơi từ cổ họng', mouthTip: 'Nén hơi ở cuống lưỡi rồi bật mạnh ra ngoài.', ipa: '[kʰ]' },
  { symbol: 'h', group: 'Cuống lưỡi (g, k, h)', sampleChar: '好', samplePinyin: 'hǎo', vietnameseTip: 'Giữa âm "h" và "kh" nhẹ tiếng Việt', mouthTip: 'Thu hẹp cuống họng tạo tiếng ma sát nhẹ như khà hơi.', ipa: '[x]' },

  // Âm mặt lưỡi
  { symbol: 'j', group: 'Mặt lưỡi (j, q, x)', sampleChar: '家', samplePinyin: 'jiā', vietnameseTip: 'Đọc gần như "ch" nhẹ không bật hơi, cười nhẹ khi phát âm', mouthTip: 'Đầu lưỡi tì sau răng dưới, mặt lưỡi nâng sát vòm miệng, không bật hơi.', ipa: '[tɕ]' },
  { symbol: 'q', group: 'Mặt lưỡi (j, q, x)', sampleChar: '去', samplePinyin: 'qù', vietnameseTip: 'Đọc như "ch" nhưng bật luồng hơi mạnh qua khe răng', mouthTip: 'Vị trí lưỡi giống âm j nhưng bật mạnh hơi ra ngoài.', ipa: '[tɕʰ]' },
  { symbol: 'x', group: 'Mặt lưỡi (j, q, x)', sampleChar: '谢', samplePinyin: 'xiè', vietnameseTip: 'Đọc giống chữ "x" tiếng Việt nhưng lưỡi dẹt và hơi rít nhẹ', mouthTip: 'Miệng hơi bè như mỉm cười, hơi lướt qua giữa mặt lưỡi và vòm miệng.', ipa: '[ɕ]' },

  // Âm đầu lưỡi sau (uốn lưỡi)
  { symbol: 'zh', group: 'Uốn lưỡi (zh, ch, sh, r)', sampleChar: '中', samplePinyin: 'zhōng', vietnameseTip: 'Giống "tr" miền Trung/Nam uốn lưỡi, không bật hơi', mouthTip: 'Cong đầu lưỡi lên chạm vòm miệng cứng, môi hơi tròn.', ipa: '[ʈʂ]' },
  { symbol: 'ch', group: 'Uốn lưỡi (zh, ch, sh, r)', sampleChar: '吃', samplePinyin: 'chī', vietnameseTip: 'Giống "tr" uốn lưỡi nhưng bật hơi thật mạnh', mouthTip: 'Cong lưỡi giống zh nhưng đẩy mạnh luồng hơi ra.', ipa: '[ʈʂʰ]' },
  { symbol: 'sh', group: 'Uốn lưỡi (zh, ch, sh, r)', sampleChar: '是', samplePinyin: 'shì', vietnameseTip: 'Giống "s" nặng uốn lưỡi (như "sh" trong "she" tiếng Anh)', mouthTip: 'Uốn đầu lưỡi lên gần vòm miệng, thổi hơi ma sát.', ipa: '[ʂ]' },
  { symbol: 'r', group: 'Uốn lưỡi (zh, ch, sh, r)', sampleChar: '人', samplePinyin: 'rén', vietnameseTip: 'Giống chữ "r" tiếng Anh hoặc "d" uốn lưỡi, không rung đầu lưỡi', mouthTip: 'Cong lưỡi giống sh nhưng làm rung dây thanh quản.', ipa: '[ʐ]' },

  // Âm đầu lưỡi trước (thẳng lưỡi)
  { symbol: 'z', group: 'Thẳng lưỡi (z, c, s)', sampleChar: '在', samplePinyin: 'zài', vietnameseTip: 'Đọc gần như "ch" đầu lưỡi thẳng, không bật hơi (giống "ds" trong "beds")', mouthTip: 'Đầu lưỡi thẳng chạm mặt sau răng trên, không bật hơi.', ipa: '[ts]' },
  { symbol: 'c', group: 'Thẳng lưỡi (z, c, s)', sampleChar: '菜', samplePinyin: 'cài', vietnameseTip: 'Đọc như "x / ts" bật hơi mạnh (giống "ts" trong "cats")', mouthTip: 'Đầu lưỡi thẳng sau răng trên rồi bật hơi rít mạnh.', ipa: '[tsʰ]' },
  { symbol: 's', group: 'Thẳng lưỡi (z, c, s)', sampleChar: '三', samplePinyin: 'sān', vietnameseTip: 'Giống chữ "x" tiếng Việt (đầu lưỡi thẳng)', mouthTip: 'Đầu lưỡi đặt gần răng cửa, thổi luồng hơi mảnh.', ipa: '[s]' },

  // Bán nguyên âm
  { symbol: 'y', group: 'Bán nguyên âm (y, w)', sampleChar: '一', samplePinyin: 'yī', vietnameseTip: 'Đọc như "i / d" nhẹ', mouthTip: 'Thường đứng đầu âm tiết thay cho vận mẫu bắt đầu bằng i hoặc ü.', ipa: '[j]' },
  { symbol: 'w', group: 'Bán nguyên âm (y, w)', sampleChar: '我', samplePinyin: 'wǒ', vietnameseTip: 'Đọc như "u / qu" nhẹ (tròn môi)', mouthTip: 'Chu tròn hai môi như phát âm "u" rồi lướt sang nguyên âm sau.', ipa: '[w]' },
];

export const PINYIN_FINALS: PinyinSound[] = [
  // Vận mẫu đơn
  { symbol: 'a', group: 'Vận mẫu đơn', sampleChar: '啊', samplePinyin: 'ā', vietnameseTip: 'Giống "a" tiếng Việt, mở rộng miệng', mouthTip: 'Miệng mở to, lưỡi hạ thấp.', ipa: '[a]' },
  { symbol: 'o', group: 'Vận mẫu đơn', sampleChar: '我', samplePinyin: 'wǒ', vietnameseTip: 'Giống "ô" pha chút "ua" nhẹ khi đi sau b, p, m, f (bo ≈ buô)', mouthTip: 'Tròn môi vừa phải, hơi thu về sau.', ipa: '[o]' },
  { symbol: 'e', group: 'Vận mẫu đơn', sampleChar: '饿', samplePinyin: 'è', vietnameseTip: 'Giống "ơ" pha "ưa" (KHÔNG đọc là "e" tiếng Việt!)', mouthTip: 'Môi không tròn, hơi kéo ngang, phát âm gần "ơ".', ipa: '[ɤ]' },
  { symbol: 'i', group: 'Vận mẫu đơn', sampleChar: '一', samplePinyin: 'yī', vietnameseTip: 'Đọc là "i"; RIÊNG sau z, c, s, zh, ch, sh, r đọc gần như "ư"!', mouthTip: 'Bè môi như mỉm cười (với nhóm z/c/s/zh/ch/sh/r thì giữ nguyên vị trí lưỡi, phát ra âm ư).', ipa: '[i / ɨ]' },
  { symbol: 'u', group: 'Vận mẫu đơn', sampleChar: '五', samplePinyin: 'wǔ', vietnameseTip: 'Giống "u" tiếng Việt, môi chu tròn', mouthTip: 'Chu tròn môi nhỏ và đẩy ra trước.', ipa: '[u]' },
  { symbol: 'ü', group: 'Vận mẫu đơn', sampleChar: '女', samplePinyin: 'nǚ', vietnameseTip: 'Môi chu tròn hình chữ "u" nhưng trong miệng phát âm chữ "i" (gần như "uy")', mouthTip: 'Giữ khẩu hình môi tròn "u" không đổi trong suốt lúc phát âm "i". Sau j, q, x, y bỏ 2 dấu chấm thành u!', ipa: '[y]' },

  // Vận mẫu kép phổ biến
  { symbol: 'ai', group: 'Vận mẫu kép', sampleChar: '爱', samplePinyin: 'ài', vietnameseTip: 'Giống "ai" tiếng Việt', mouthTip: 'Mở rộng ở a rồi khép nhanh về i.', ipa: '[ai]' },
  { symbol: 'ei', group: 'Vận mẫu kép', sampleChar: '黑', samplePinyin: 'hēi', vietnameseTip: 'Giống "ây" tiếng Việt', mouthTip: 'Lướt nhanh từ ê sang i.', ipa: '[ei]' },
  { symbol: 'ao', group: 'Vận mẫu kép', sampleChar: '好', samplePinyin: 'hǎo', vietnameseTip: 'Giống "ao" tiếng Việt nhưng tròn môi hơn ở cuối', mouthTip: 'Chuyển từ a sang o tròn môi.', ipa: '[au]' },
  { symbol: 'ou', group: 'Vận mẫu kép', sampleChar: '口', samplePinyin: 'kǒu', vietnameseTip: 'Giống "âu" tiếng Việt', mouthTip: 'Chuyển từ ô sang u.', ipa: '[ou]' },
  { symbol: 'ie', group: 'Vận mẫu kép', sampleChar: '谢', samplePinyin: 'xiè', vietnameseTip: 'Đọc gần như "ia / iê" (e ở đây đọc là ê)', mouthTip: 'Lướt nhanh từ i sang ê.', ipa: '[iɛ]' },
  { symbol: 'üe', group: 'Vận mẫu kép', sampleChar: '月', samplePinyin: 'yuè', vietnameseTip: 'Đọc gần như "uê" nhưng bắt đầu bằng âm ü', mouthTip: 'Tròn môi ü rồi mở nhanh sang ê.', ipa: '[yɛ]' },
  { symbol: 'er', group: 'Vận mẫu kép', sampleChar: '二', samplePinyin: 'èr', vietnameseTip: 'Đọc "ơ" rồi cong đầu lưỡi lên ngay lập tức', mouthTip: 'Âm đặc trưng Bắc Kinh: vừa phát "ơ" vừa uốn lưỡi.', ipa: '[ɚ]' },

  // Vận mẫu mũi
  { symbol: 'an', group: 'Vận mẫu mũi (n / ng)', sampleChar: '安', samplePinyin: 'ān', vietnameseTip: 'Giống "an" tiếng Việt', mouthTip: 'Kết thúc bằng đầu lưỡi chạm lợi trên.', ipa: '[an]' },
  { symbol: 'en', group: 'Vận mẫu mũi (n / ng)', sampleChar: '人', samplePinyin: 'rén', vietnameseTip: 'Giống "ân" tiếng Việt', mouthTip: 'Âm ơ ngắn khép bằng đầu lưỡi n.', ipa: '[ən]' },
  { symbol: 'in', group: 'Vận mẫu mũi (n / ng)', sampleChar: '心', samplePinyin: 'xīn', vietnameseTip: 'Giống "in" tiếng Việt', mouthTip: 'Kết thúc bằng n gọn gàng.', ipa: '[in]' },
  { symbol: 'ang', group: 'Vận mẫu mũi (n / ng)', sampleChar: '帮', samplePinyin: 'bāng', vietnameseTip: 'Giống "ang" tiếng Việt, vang sâu hơn', mouthTip: 'Cuống lưỡi nâng lên tạo âm mũi ng.', ipa: '[aŋ]' },
  { symbol: 'eng', group: 'Vận mẫu mũi (n / ng)', sampleChar: '冷', samplePinyin: 'lěng', vietnameseTip: 'Giống "âng" tiếng Việt', mouthTip: 'Âm ơ vang sâu ở mũi ng.', ipa: '[əŋ]' },
  { symbol: 'ing', group: 'Vận mẫu mũi (n / ng)', sampleChar: '明', samplePinyin: 'míng', vietnameseTip: 'Giống "inh" tiếng Việt', mouthTip: 'Kết thúc bằng âm mũi ng.', ipa: '[iŋ]' },
  { symbol: 'ong', group: 'Vận mẫu mũi (n / ng)', sampleChar: '中', samplePinyin: 'zhōng', vietnameseTip: 'Giống "ung / ông" tiếng Việt', mouthTip: 'Môi tròn, âm vang cuống họng.', ipa: '[uŋ]' },
  { symbol: 'ian', group: 'Vận mẫu mũi (n / ng)', sampleChar: '天', samplePinyin: 'tiān', vietnameseTip: 'CHÚ Ý: Đọc gần như "ien" (i + en), KHÔNG đọc là "i-an"!', mouthTip: 'Lướt i sang e nhẹ rồi khép n.', ipa: '[iɛn]' },
  { symbol: 'uang', group: 'Vận mẫu mũi (n / ng)', sampleChar: '黄', samplePinyin: 'huáng', vietnameseTip: 'Giống "oang" tiếng Việt', mouthTip: 'Tròn môi u rồi mở rộng ang.', ipa: '[uaŋ]' },
];

export const SANDHI_RULES: SandhiRule[] = [
  {
    id: 'sandhi-3-3',
    title: 'Biến điệu hai thanh 3 đi liền nhau',
    formula: 'Thanh 3 + Thanh 3  →  Thanh 2 + Thanh 3',
    explanation:
      'Khi hai âm tiết thanh 3 đứng cạnh nhau, chữ viết Pinyin vẫn giữ nguyên 2 dấu thanh 3, nhưng KHI ĐỌC âm tiết thứ nhất đổi sang thanh 2 để phát âm mượt hơn.',
    examples: [
      { hanzi: '你好', writtenPinyin: 'nǐ hǎo', spokenPinyin: 'ní hǎo', meaning: 'Xin chào' },
      { hanzi: '很好', writtenPinyin: 'hěn hǎo', spokenPinyin: 'hén hǎo', meaning: 'Rất tốt' },
      { hanzi: '可以', writtenPinyin: 'kě yǐ', spokenPinyin: 'ké yǐ', meaning: 'Có thể' },
    ],
  },
  {
    id: 'sandhi-bu',
    title: 'Biến điệu của chữ 不 (bù — Không)',
    formula: '不 (bù) + Thanh 4  →  bú + Thanh 4',
    explanation:
      'Bình thường 不 đọc thanh 4 (bù). Khi đứng trước một âm tiết thanh 4 khác, 不 biến thành thanh 2 (bú) để tránh hai thanh 4 nặng đụng nhau.',
    examples: [
      { hanzi: '不是', writtenPinyin: 'bù shì', spokenPinyin: 'bú shì', meaning: 'Không phải' },
      { hanzi: '不对', writtenPinyin: 'bù duì', spokenPinyin: 'bú duì', meaning: 'Không đúng' },
      { hanzi: '不好', writtenPinyin: 'bù hǎo', spokenPinyin: 'bù hǎo (giữ nguyên)', meaning: 'Không tốt (trước thanh 3)' },
    ],
  },
  {
    id: 'sandhi-yi',
    title: 'Biến điệu của chữ 一 (yī — Số 1)',
    formula: '一 + Thanh 4 → yí  |  一 + Thanh 1/2/3 → yì',
    explanation:
      'Khi đếm số (1, 2, 3) hoặc ở cuối từ thì 一 giữ thanh 1 (yī). Khi đứng trước thanh 4 đọc thành yí; khi đứng trước thanh 1, 2, 3 đọc thành yì.',
    examples: [
      { hanzi: '一个', writtenPinyin: 'yī gè', spokenPinyin: 'yí gè', meaning: 'Một cái' },
      { hanzi: '一天', writtenPinyin: 'yī tiān', spokenPinyin: 'yì tiān', meaning: 'Một ngày' },
      { hanzi: '一起', writtenPinyin: 'yī qǐ', spokenPinyin: 'yì qǐ', meaning: 'Cùng nhau' },
    ],
  },
];
