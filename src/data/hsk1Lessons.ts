import type { Lesson } from '../types/learning';

export const HSK1_LESSONS: Lesson[] = [
  // ===================== BÀI 1 =====================
  {
    id: 'lesson-1',
    number: 1,
    title: 'Chào hỏi & Giao tiếp đầu tiên',
    chineseTitle: 'AI小语，你好！',
    pinyinTitle: 'AI Xiǎoyǔ, nǐ hǎo!',
    level: 'HSK 1',
    estimatedMinutes: 15,
    summary:
      'Làm quen với những lời chào hỏi, cảm ơn, xin lỗi và tạm biệt cốt lõi nhất trong tiếng Trung giao tiếp, đồng thời nắm quy tắc biến điệu thanh 3 và chữ 不.',
    objectives: [
      'Chào hỏi tự nhiên với 你好 / 您好 và phát âm đúng biến điệu thanh 3',
      'Sử dụng thành thạo cặp cảm ơn (谢谢 / 不客气) và xin lỗi (对不起 / 没关系)',
      'Biết cách dùng đại từ số nhiều 你们, 我们 và biến điệu của 不',
    ],
    culturalTip: {
      title: 'Khi nào dùng 你 (nǐ) và khi nào dùng 您 (nín)?',
      content:
        'Với bạn bè, người ngang tuổi hoặc nhỏ hơn, hãy dùng 你 (nǐ). Với thầy cô, người lớn tuổi, cấp trên hoặc khách hàng, dùng 您 (nín — chữ 你 đặt trên bộ 心 "trái tim") để thể hiện sự tôn trọng tinh tế.',
    },
    vocabIds: [
      'v-nihao',
      'v-ni',
      'v-nin',
      'v-nimen',
      'v-wo',
      'v-women',
      'v-xiexie',
      'v-bukeqi',
      'v-duibuqi',
      'v-meiguanxi',
      'v-zaijian',
      'v-bu',
      'v-qingwen',
    ],
    dialogue: [
      {
        speaker: 'Linh',
        role: 'Học viên',
        hanzi: 'AI小语，你好！',
        pinyin: 'AI Xiǎoyǔ, nǐ hǎo!',
        meaning: 'AI Tiểu Ngữ, xin chào!',
        note: '你好 đọc biến điệu thành ní hǎo',
      },
      {
        speaker: 'AI Tiểu Ngữ',
        role: 'Trợ lý học tập',
        hanzi: '你好！你们好！欢迎我们一起学习汉语！',
        pinyin: 'Nǐ hǎo! Nǐmen hǎo! Huānyíng wǒmen yìqǐ xuéxí Hànyǔ!',
        meaning: 'Chào bạn! Chào các bạn! Chào mừng chúng ta cùng học tiếng Hán!',
      },
      {
        speaker: 'Linh',
        role: 'Học viên',
        hanzi: '老师，您好！请问，我可以坐这儿吗？',
        pinyin: 'Lǎoshī, nín hǎo! Qǐngwèn, wǒ kěyǐ zuò zhèr ma?',
        meaning: 'Em chào thầy ạ! Xin hỏi, em có thể ngồi đây không ạ?',
        note: 'Dùng 您好 với thầy/cô giáo để tỏ lòng kính trọng',
      },
      {
        speaker: 'Thầy Vương',
        role: 'Giáo viên',
        hanzi: '请坐！不客气。',
        pinyin: 'Qǐng zuò! Bú kèqi.',
        meaning: 'Mời ngồi! Đừng khách sáo.',
      },
      {
        speaker: 'Linh',
        role: 'Học viên',
        hanzi: '谢谢老师！老师，再见！',
        pinyin: 'Xièxie lǎoshī! Lǎoshī, zàijiàn!',
        meaning: 'Em cảm ơn thầy ạ! Em chào thầy!',
      },
    ],
    grammar: [
      {
        id: 'g-1-greetings',
        title: 'Biến điệu thanh 3 trong 你好 (nǐ hǎo → ní hǎo)',
        pattern: [
          { label: 'Thanh 3', chinese: '你 (nǐ)', color: 'indigo' },
          { label: '+', chinese: '', color: 'neutral' },
          { label: 'Thanh 3', chinese: '好 (hǎo)', color: 'jade' },
          { label: '→ Đọc thành', chinese: 'ní hǎo (2 + 3)', color: 'vermilion' },
        ],
        explanation:
          'Khi hai âm tiết mang thanh 3 đứng liền nhau, âm tiết đầu tiên tự động chuyển sang đọc gần giống thanh 2 để phát âm mượt mà hơn.',
        vietnameseComparison:
          'Giống như khi nói nhanh trong tiếng Việt mình luyến giọng cho đỡ nặng. Chữ viết Pinyin vẫn giữ nguyên dấu thanh 3 (nǐ hǎo), chỉ khi đọc mới chuyển thành ní hǎo.',
        examples: [
          { hanzi: '你好！', pinyin: 'Nǐ hǎo! (đọc: ní hǎo)', meaning: 'Xin chào!' },
          { hanzi: '你们好！', pinyin: 'Nǐmen hǎo!', meaning: 'Chào các bạn!' },
        ],
      },
      {
        id: 'g-1-bu-sandhi',
        title: 'Biến điệu của phó từ phủ định 不 (bù → bú)',
        pattern: [
          { label: '不 (bù)', chinese: 'thanh 4 gốc', color: 'indigo' },
          { label: 'trước Thanh 4', chinese: '客 / 是 / 去', color: 'gold' },
          { label: '→ Đọc thành', chinese: 'bú (thanh 2)', color: 'vermilion' },
        ],
        explanation:
          'Bản thân chữ 不 mang thanh 4 (bù). Khi đứng ngay trước một âm tiết thanh 4 khác, 不 biến điệu đọc thành thanh 2 (bú). Trước thanh 1, 2, 3 vẫn giữ nguyên bù.',
        vietnameseComparison:
          'Nhờ biến điệu từ "bù kèqi" thành "bú kèqi", câu nói nghe nhẹ nhàng hơn hẳn, tránh hai thanh nặng đè lên nhau.',
        examples: [
          { hanzi: '不客气！', pinyin: 'Bú kèqi!', meaning: 'Không có gì / Đừng khách sáo!' },
          { hanzi: '我不去。', pinyin: 'Wǒ bú qù.', meaning: 'Tôi không đi.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-1-1',
        vietnamesePrompt: 'Thưa thầy/cô, em chào thầy/cô ạ!',
        tokens: ['老师，', '您', '好', '！'],
        pinyinFull: 'Lǎoshī, nín hǎo!',
        hint: 'Gọi danh xưng (老师) trước rồi chào 您好',
      },
      {
        id: 'se-1-2',
        vietnamesePrompt: 'Xin lỗi! — Không sao đâu.',
        tokens: ['对不起！', '—', '没关系', '。'],
        pinyinFull: 'Duìbuqǐ! — Méi guānxi.',
        hint: 'Cặp xin lỗi (对不起) và đáp lại (没关系)',
      },
    ],
    quiz: [
      {
        id: 'q-1-1',
        prompt: 'Khi đọc "你好" (nǐ hǎo) trong giao tiếp thực tế, âm tiết đầu tiên biến điệu thành gì?',
        audioText: '你好',
        options: ['ní hǎo (thanh 2 + thanh 3)', 'nǐ hào (thanh 3 + thanh 4)', 'nī hǎo (thanh 1 + thanh 3)', 'nì hǎo (thanh 4 + thanh 3)'],
        correctIndex: 0,
        explanation: 'Hai thanh 3 đi liền nhau → âm đầu đọc thành thanh 2: ní hǎo.',
      },
      {
        id: 'q-1-2',
        prompt: 'Khi ai đó nói "对不起！" (Xin lỗi), câu đáp lại lịch sự nhất là gì?',
        audioText: '对不起',
        options: ['不客气', '没关系', '谢谢', '再见'],
        correctIndex: 1,
        explanation: '对不起 (Xin lỗi) đi với 没关系 (Không sao đâu); còn 谢谢 (Cảm ơn) đi với 不客气 (Không có gì).',
      },
      {
        id: 'q-1-3',
        prompt: 'Trong các câu sau, chữ 不 nào phải đọc biến điệu thành thanh 2 (bú)?',
        options: ['不喝 (bù hē)', '不吃 (bù chī)', '不客气 (bú kèqi)', '不好 (bù hǎo)'],
        correctIndex: 2,
        explanation: 'Chữ 客 (kè) mang thanh 4 nên 不 đứng trước biến điệu thành bú kèqi.',
      },
    ],
  },

  // ===================== BÀI 2 =====================
  {
    id: 'lesson-2',
    number: 2,
    title: 'Tự giới thiệu tên & hỏi thăm',
    chineseTitle: '我叫李文',
    pinyinTitle: 'Wǒ jiào Lǐ Wén',
    level: 'HSK 1',
    estimatedMinutes: 16,
    summary:
      'Học cách giới thiệu họ tên (姓 / 叫), sử dụng đại từ 他/她, đặt câu hỏi với 吗, 呢, 什么 và dùng phó từ 也, 很 trước tính từ.',
    objectives: [
      'Giới thiệu họ (姓) và tên đầy đủ (叫) của bản thân và người khác',
      'Đặt câu hỏi Có/Không với 吗, câu hỏi rút gọn với 呢 và câu hỏi với 什么',
      'Nắm vững vị trí phó từ 也 (cũng) và quy tắc dùng 很 + Tính từ',
    ],
    culturalTip: {
      title: 'Họ đứng trước, Tên đứng sau — Giống hệt Việt Nam!',
      content:
        'Người Trung Quốc viết họ trước tên sau: 李文 (Lǐ Wén — họ 李, tên 文). Khi làm quen lịch sự, thường hỏi "您贵姓？" (Quý danh họ của ngài là gì?) và trả lời "我姓李，叫李文。"',
    },
    vocabIds: [
      'v-jiao',
      'v-shenme',
      'v-mingzi',
      'v-xing',
      'v-ta-he',
      'v-ta-she',
      'v-ma',
      'v-ne',
      'v-ye',
      'v-hen',
      'v-hao',
      'v-gaoxing',
      'v-renshi',
      'v-xiansheng',
      'v-xiaojie',
    ],
    dialogue: [
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '你好！请问，你叫什么名字？',
        pinyin: 'Nǐ hǎo! Qǐngwèn, nǐ jiào shénme míngzi?',
        meaning: 'Xin chào! Xin hỏi bạn tên là gì?',
      },
      {
        speaker: 'An',
        role: 'Sinh viên Việt Nam',
        hanzi: '我姓阮，叫阿安。你呢？',
        pinyin: 'Wǒ xìng Ruǎn, jiào Ā’ān. Nǐ ne?',
        meaning: 'Mình họ Nguyễn, tên A An. Còn bạn thì sao?',
        note: '你呢？ = Còn bạn thì sao?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '我叫李文。认识你我很高兴！',
        pinyin: 'Wǒ jiào Lǐ Wén. Rènshi nǐ wǒ hěn gāoxìng!',
        meaning: 'Mình tên Lý Văn. Rất vui được quen biết bạn!',
      },
      {
        speaker: 'An',
        role: 'Sinh viên Việt Nam',
        hanzi: '认识你我也很高兴！请问，她叫王小姐吗？',
        pinyin: 'Rènshi nǐ wǒ yě hěn gāoxìng! Qǐngwèn, tā jiào Wáng xiǎojiě ma?',
        meaning: 'Quen bạn mình cũng rất vui! Xin hỏi, cô ấy gọi là cô Vương phải không?',
      },
    ],
    grammar: [
      {
        id: 'g-2-shenme-ma',
        title: 'Hai kiểu câu hỏi cơ bản: 什么 (gì) và 吗 (không?)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '你', color: 'indigo' },
          { label: 'Động từ', chinese: '叫', color: 'vermilion' },
          { label: '什么 + Danh từ', chinese: '什么名字？', color: 'gold' },
        ],
        explanation:
          'Câu hỏi có từ để hỏi (什么) giữ nguyên trật tự câu trần thuật và KHÔNG thêm 吗 ở cuối. Câu hỏi Có/Không mới thêm 吗 vào cuối câu trần thuật.',
        vietnameseComparison:
          'Giống tiếng Việt: "Bạn gọi tên gì?" (你叫什么名字？) và "Bạn khỏe không?" (你好吗？). Tuyệt đối không kết hợp cả 什么 và 吗 trong một câu!',
        examples: [
          { hanzi: '你叫什么名字？', pinyin: 'Nǐ jiào shénme míngzi?', meaning: 'Bạn tên là gì?' },
          { hanzi: '你认识李先生吗？', pinyin: 'Nǐ rènshi Lǐ xiānsheng ma?', meaning: 'Bạn có quen anh Lý không?' },
        ],
      },
      {
        id: 'g-2-ye-hen',
        title: 'Phó từ 也 (yě — cũng) và cấu trúc Chủ ngữ + 很 + Tính từ',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '(也)', chinese: 'yě', color: 'gold' },
          { label: '很', chinese: 'hěn', color: 'vermilion' },
          { label: 'Tính từ', chinese: '高兴 / 好', color: 'jade' },
        ],
        explanation:
          'Trước tính từ tiếng Trung thường dùng 很 làm nhịp đệm (không mang nghĩa "rất" quá nặng). Phó từ 也 luôn đứng TRƯỚC động từ hoặc 很.',
        vietnameseComparison:
          'Khác tiếng Việt: KHÔNG nói "我是很好" hay "我很高兴也", mà phải nói "我也很高兴".',
        examples: [
          { hanzi: '我很好，谢谢！', pinyin: 'Wǒ hěn hǎo, xièxie!', meaning: 'Tôi khỏe, cảm ơn!' },
          { hanzi: '认识你我也很高兴。', pinyin: 'Rènshi nǐ wǒ yě hěn gāoxìng.', meaning: 'Quen biết bạn tôi cũng rất vui.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-2-1',
        vietnamesePrompt: 'Xin hỏi bạn tên là gì?',
        tokens: ['请问，', '你', '叫', '什么', '名字', '？'],
        pinyinFull: 'Qǐngwèn, nǐ jiào shénme míngzi?',
        hint: '请问 + Chủ ngữ + 叫 + 什么名字',
      },
      {
        id: 'se-2-2',
        vietnamesePrompt: 'Quen biết bạn tôi cũng rất vui.',
        tokens: ['认识', '你', '我', '也', '很', '高兴'],
        pinyinFull: 'Rènshi nǐ wǒ yě hěn gāoxìng.',
        hint: 'Nhớ đặt 也 trước 很: 我也很高兴',
      },
    ],
    quiz: [
      {
        id: 'q-2-1',
        prompt: 'Câu nào sau đây ĐÚNG ngữ pháp tiếng Trung?',
        options: ['你叫什么名字吗？', '你叫什么名字？', '我是很高兴', '我高兴也很'],
        correctIndex: 1,
        explanation: 'Câu đã có từ để hỏi 什么 thì không thêm 吗 ở cuối câu.',
      },
      {
        id: 'q-2-2',
        prompt: 'Chữ "她" và chữ "他" khác nhau ở điểm nào?',
        options: ['Khác cách phát âm hoàn toàn', '她 dùng cho nữ (bộ 女), 他 dùng cho nam/chung (bộ 亻)', '她 là số nhiều, 他 là số ít', '她 nghĩa là "tôi", 他 nghĩa là "bạn"'],
        correctIndex: 1,
        explanation: 'Cả hai đều đọc là tā (thanh 1), nhưng 她 có bộ 女 chỉ nữ giới, 他 có bộ 亻 chỉ nam giới.',
      },
      {
        id: 'q-2-3',
        prompt: 'Muốn hỏi lại ngắn gọn "Còn bạn thì sao?", bạn dùng trợ từ nào?',
        audioText: '我很好，你呢',
        options: ['你吗？', '你呢？', '你也？', '你叫？'],
        correctIndex: 1,
        explanation: '呢 (ne) đặt sau danh từ/đại từ để hỏi vặn lại theo ngữ cảnh trước đó: 你呢？',
      },
    ],
  },

  // ===================== BÀI 3 =====================
  {
    id: 'lesson-3',
    number: 3,
    title: 'Quốc tịch, Ngôn ngữ & Bạn bè',
    chineseTitle: '我是中国人',
    pinyinTitle: 'Wǒ shì Zhōngguó rén',
    level: 'HSK 1',
    estimatedMinutes: 18,
    summary:
      'Giới thiệu quốc tịch, nghề nghiệp học đường (老师, 学生, 大学生, 留学生), ngôn ngữ và làm chủ cấu trúc câu chữ 是 cùng trợ từ định ngữ 的.',
    objectives: [
      'Nói thành thạo quốc tịch ([Tên nước] + 人) và ngôn ngữ ([Tên nước] + 语/文)',
      'Dùng đúng câu khẳng định và phủ định với 是 / 不是',
      'Làm chủ quy tắc định ngữ với 的 (ngược trật tự tiếng Việt) và câu hỏi với 哪 / 谁',
    ],
    culturalTip: {
      title: 'Cách gọi tên quốc gia & ngôn ngữ cực logic',
      content:
        'Nhiều tên nước kết thúc bằng 国 (Quốc): 中国, 美国, 英国, 法国. Khi nói về ngôn ngữ, bỏ 国 và ghép với 语: 英语 (tiếng Anh), 法语 (tiếng Pháp); riêng tiếng Trung gọi là 汉语 hoặc 中文!',
    },
    vocabIds: [
      'v-shi',
      'v-na',
      'v-guo',
      'v-ren',
      'v-shei',
      'v-de',
      'v-yuenan',
      'v-zhongguo',
      'v-meiguo',
      'v-yingguo',
      'v-riben',
      'v-faguo',
      'v-laoshi',
      'v-xuesheng',
      'v-daxuesheng',
      'v-liuxuesheng',
      'v-pengyou',
      'v-tongxue',
      'v-tongshi',
      'v-hanyu',
      'v-zhongwen',
      'v-yingyu',
    ],
    dialogue: [
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên TQ',
        hanzi: '请问，你是哪国人？',
        pinyin: 'Qǐngwèn, nǐ shì nǎ guó rén?',
        meaning: 'Xin hỏi, bạn là người nước nào?',
      },
      {
        speaker: 'Minh',
        role: 'Du học sinh',
        hanzi: '我是越南人，我不是中国人。你呢？',
        pinyin: 'Wǒ shì Yuènán rén, wǒ bú shì Zhōngguó rén. Nǐ ne?',
        meaning: 'Mình là người Việt Nam, không phải người Trung Quốc. Còn bạn?',
        note: '不是 đọc biến điệu thành bú shì',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên TQ',
        hanzi: '我是中国人，我是北京的大学生。她是谁？',
        pinyin: 'Wǒ shì Zhōngguó rén, wǒ shì Běijīng de dàxuéshēng. Tā shì shéi?',
        meaning: 'Mình là người Trung Quốc, mình là sinh viên đại học ở Bắc Kinh. Cô ấy là ai thế?',
      },
      {
        speaker: 'Minh',
        role: 'Du học sinh',
        hanzi: '她是我的汉语老师，也是我的好朋友。',
        pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī, yě shì wǒ de hǎo péngyou.',
        meaning: 'Cô ấy là giáo viên tiếng Hán của mình, cũng là bạn tốt của mình.',
      },
    ],
    grammar: [
      {
        id: 'g-3-shi',
        title: 'Câu chữ 是 (shì) và phủ định 不是 (bú shì)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我 / 他', color: 'indigo' },
          { label: '(不) 是', chinese: 'shì / bú shì', color: 'vermilion' },
          { label: 'Danh từ', chinese: '越南人 / 留学生', color: 'jade' },
        ],
        explanation:
          '是 nối hai danh từ để xác định danh tính, quốc tịch, nghề nghiệp. Phủ định chỉ cần thêm 不 thành 不是 (bú shì).',
        vietnameseComparison:
          'Giống chữ "là" trong tiếng Việt. Nhớ quy tắc: chỉ đứng trước Danh từ, không đứng trước Tính từ.',
        examples: [
          { hanzi: '我是越南留学生。', pinyin: 'Wǒ shì Yuènán liúxuéshēng.', meaning: 'Tôi là du học sinh Việt Nam.' },
          { hanzi: '他不是美国人，他是英国人。', pinyin: 'Tā bú shì Měiguó rén, tā shì Yīngguó rén.', meaning: 'Anh ấy không phải người Mỹ, anh ấy là người Anh.' },
        ],
      },
      {
        id: 'g-3-de',
        title: 'Trợ từ sở hữu & định ngữ 的 (de — của)',
        pattern: [
          { label: 'Phần bổ nghĩa', chinese: '我 / 中国 / 汉语', color: 'gold' },
          { label: '的', chinese: 'de', color: 'vermilion' },
          { label: 'Danh từ chính', chinese: '老师 / 朋友', color: 'jade' },
        ],
        explanation:
          'Mọi từ sở hữu hoặc miêu tả (của tôi, tiếng Hán, người Mỹ...) ĐỀU ĐỨNG TRƯỚC 的 + Danh từ chính.',
        vietnameseComparison:
          'NGƯỢC HOÀN TOÀN với tiếng Việt! Tiếng Việt nói "giáo viên của tôi" → Tiếng Trung nói "我的老师" (của tôi + giáo viên).',
        examples: [
          { hanzi: '这是我的中国同学。', pinyin: 'Zhè shì wǒ de Zhōngguó tóngxué.', meaning: 'Đây là bạn học người Trung Quốc của tôi.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-3-1',
        vietnamesePrompt: 'Bạn là người nước nào?',
        tokens: ['你', '是', '哪', '国', '人', '？'],
        pinyinFull: 'Nǐ shì nǎ guó rén?',
        hint: '你 + 是 + 哪 + 国 + 人',
      },
      {
        id: 'se-3-2',
        vietnamesePrompt: 'Anh ấy là giáo viên tiếng Hán của tôi.',
        tokens: ['他', '是', '我的', '汉语', '老师'],
        pinyinFull: 'Tā shì wǒ de Hànyǔ lǎoshī.',
        hint: 'Đặt danh từ chính (老师) ở cuối: 我的 + 汉语 + 老师',
      },
    ],
    quiz: [
      {
        id: 'q-3-1',
        prompt: 'Dịch cụm "Bạn cùng lớp của tôi" sang tiếng Trung đúng trật tự:',
        options: ['同学的我', '我的同学', '是同学我', '我同学的'],
        correctIndex: 1,
        explanation: 'Phần bổ nghĩa (我) + 的 + Danh từ trung tâm (同学) → 我的同学.',
      },
      {
        id: 'q-3-2',
        prompt: 'Câu "Anh ấy không phải người Nhật Bản" nói thế nào?',
        options: ['他没是日本人', '他不是日本人', '他不日本人', '他没有日本人'],
        correctIndex: 1,
        explanation: 'Phủ định của 是 là 不是 (đọc là bú shì).',
      },
      {
        id: 'q-3-3',
        prompt: 'Từ nào có nghĩa là "Du học sinh"?',
        audioText: '留学生',
        options: ['大学生', '同事', '留学生', '老师'],
        correctIndex: 2,
        explanation: '留学生 (liúxuéshēng — Lưu học sinh) nghĩa là du học sinh.',
      },
    ],
  },

  // ===================== BÀI 4 =====================
  {
    id: 'lesson-4',
    number: 4,
    title: 'Gia đình & Số đếm cơ bản',
    chineseTitle: '我有两个孩子',
    pinyinTitle: 'Wǒ yǒu liǎng gè háizi',
    level: 'HSK 1',
    estimatedMinutes: 18,
    summary:
      'Làm chủ bộ số đếm từ 0 đến 10, phân biệt 二 và 两 trước lượng từ, đếm thành viên gia đình bằng lượng từ 口 / 个 và dùng động từ 有 / 没有.',
    objectives: [
      'Đọc viết thành thạo các số từ 零 (0) đến 十 (10) và ghép số đến 99',
      'Phân biệt chính xác khi nào dùng 二 (èr) và khi nào dùng 两 (liǎng)',
      'Dùng đúng 有 / 没有, câu hỏi 几 và lượng từ 口 (gia đình) / 个 (chung)',
    ],
    culturalTip: {
      title: 'Tại sao đếm người trong nhà dùng lượng từ 口 (miệng)?',
      content:
        'Người Trung Quốc quan niệm một gia đình quây quần bên mâm cơm nên dùng 口 (kǒu — cái miệng ăn cơm) làm lượng từ cho số nhân khẩu trong nhà: 我家有四口人 (Nhà tôi có 4 người).',
    },
    vocabIds: [
      'v-ling',
      'v-yi',
      'v-er',
      'v-liang',
      'v-san',
      'v-si',
      'v-wu',
      'v-liu',
      'v-qi',
      'v-ba-num',
      'v-jiu-num',
      'v-shi-num',
      'v-ji',
      'v-jia',
      'v-you',
      'v-meiyou',
      'v-kou',
      'v-ge',
      'v-haizi',
      'v-erzi',
      'v-nver',
    ],
    dialogue: [
      {
        speaker: 'Mai',
        role: 'Đồng nghiệp',
        hanzi: '李先生，你家有几口人？',
        pinyin: 'Lǐ xiānsheng, nǐ jiā yǒu jǐ kǒu rén?',
        meaning: 'Anh Lý ơi, nhà anh có mấy người ạ?',
      },
      {
        speaker: 'Anh Lý',
        role: 'Đồng nghiệp',
        hanzi: '我家有四口人：我、我太太，还有两个孩子。',
        pinyin: 'Wǒ jiā yǒu sì kǒu rén: wǒ, wǒ tàitai, hái yǒu liǎng gè háizi.',
        meaning: 'Nhà tôi có 4 người: tôi, vợ tôi, và hai đứa con nữa.',
        note: 'Trước lượng từ 个 dùng 两 (liǎng), không dùng 二!',
      },
      {
        speaker: 'Mai',
        role: 'Đồng nghiệp',
        hanzi: '你有儿子还是女儿？',
        pinyin: 'Nǐ yǒu érzi háishi nǚ’ér?',
        meaning: 'Anh có con trai hay con gái ạ?',
      },
      {
        speaker: 'Anh Lý',
        role: 'Đồng nghiệp',
        hanzi: '我有一个儿子和一个女儿。你呢？你有孩子吗？',
        pinyin: 'Wǒ yǒu yí gè érzi hé yí gè nǚ’ér. Nǐ ne? Nǐ yǒu háizi ma?',
        meaning: 'Tôi có một con trai và một con gái. Còn bạn? Bạn có con chưa?',
      },
      {
        speaker: 'Mai',
        role: 'Đồng nghiệp',
        hanzi: '我没有孩子。',
        pinyin: 'Wǒ méiyǒu háizi.',
        meaning: 'Em chưa có con ạ.',
      },
    ],
    grammar: [
      {
        id: 'g-4-er-liang',
        title: 'Phân biệt số 2: 二 (èr) vs 两 (liǎng)',
        pattern: [
          { label: 'Đếm số / Thứ tự', chinese: '一二三 / 第二', color: 'indigo' },
          { label: 'Trước Lượng từ', chinese: '两 + 个 / 口 / 本', color: 'vermilion' },
        ],
        explanation:
          'Khi đếm số (一, 二, 三), nói số thứ tự (第二), ngày tháng (二月) dùng 二. Khi đi trực tiếp với lượng từ để đếm số lượng (2 cái, 2 người, 2 giờ) dùng 两.',
        vietnameseComparison:
          'Trong tiếng Việt đều dịch là "hai", nhưng người Việt dễ nói nhầm "二个" → PHẢI sửa thành "两个"!',
        examples: [
          { hanzi: '我有两个孩子。', pinyin: 'Wǒ yǒu liǎng gè háizi.', meaning: 'Tôi có hai người con.' },
          { hanzi: '十二个学生', pinyin: 'shí’èr gè xuésheng', meaning: '12 học sinh (số ≥ 12 vẫn dùng 二!)' },
        ],
      },
      {
        id: 'g-4-you-meiyou',
        title: 'Động từ 有 (có) và phủ định 没有 (không có)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我 / 我家', color: 'indigo' },
          { label: '有 / 没有', chinese: 'yǒu / méiyǒu', color: 'vermilion' },
          { label: '(Số + Lượng từ) + Danh từ', chinese: '两个孩子 / 四口人', color: 'jade' },
        ],
        explanation:
          'Phủ định của 有 LUÔN LÀ 没有 (méiyǒu), tuyệt đối không dùng 不有. Khi phủ định bằng 没有 thì không cần thêm số lượng đằng sau.',
        vietnameseComparison:
          'Giống tiếng Việt dùng lượng từ giữa số và danh từ ("hai đứa con", "bốn người"), chỉ nhớ tuyệt đối không nói "不有".',
        examples: [
          { hanzi: '我家有三口人。', pinyin: 'Wǒ jiā yǒu sān kǒu rén.', meaning: 'Nhà tôi có 3 người.' },
          { hanzi: '我没有儿子。', pinyin: 'Wǒ méiyǒu érzi.', meaning: 'Tôi không có con trai.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-4-1',
        vietnamesePrompt: 'Tôi có hai người con.',
        tokens: ['我', '有', '两', '个', '孩子'],
        pinyinFull: 'Wǒ yǒu liǎng gè háizi.',
        hint: 'Nhớ dùng 两 trước lượng từ 个',
      },
      {
        id: 'se-4-2',
        vietnamesePrompt: 'Nhà bạn có mấy người?',
        tokens: ['你', '家', '有', '几', '口', '人', '？'],
        pinyinFull: 'Nǐ jiā yǒu jǐ kǒu rén?',
        hint: '你家 + 有 + 几 + 口 + 人',
      },
    ],
    quiz: [
      {
        id: 'q-4-1',
        prompt: 'Cách nói nào ĐÚNG cho "hai người bạn Trung Quốc"?',
        options: ['二个中国朋友', '两个中国朋友', '二口中国朋友', '两中国朋友'],
        correctIndex: 1,
        explanation: 'Trước lượng từ 个 dùng 两 (liǎng), và giữa số từ với danh từ bắt buộc có lượng từ.',
      },
      {
        id: 'q-4-2',
        prompt: 'Phủ định của "我有女儿" (Tôi có con gái) là gì?',
        options: ['我不有女儿', '我没有女儿', '我不是女儿', '我没是女儿'],
        correctIndex: 1,
        explanation: 'Phủ định của 有 luôn là 没有 (méiyǒu).',
      },
      {
        id: 'q-4-3',
        prompt: 'Số 8 (八) đọc là gì và thường gắn với ý nghĩa gì trong văn hóa Trung Hoa?',
        audioText: '八',
        options: ['bā — gần âm "phát", tượng trưng may mắn', 'liù — tượng trưng số 6', 'jiǔ — tượng trưng vĩnh cửu', 'sì — tượng trưng bốn mùa'],
        correctIndex: 0,
        explanation: '八 (bā) đọc gần với 发 (fā — phát tài) nên rất được yêu thích.',
      },
    ],
  },

  // ===================== BÀI 5 =====================
  {
    id: 'lesson-5',
    number: 5,
    title: 'Ngày tháng, Thứ & Lịch sinh hoạt',
    chineseTitle: '我今天休息',
    pinyinTitle: 'Wǒ jīntiān xiūxi',
    level: 'HSK 1',
    estimatedMinutes: 18,
    summary:
      'Thành thạo cách nói Năm - Tháng - Ngày - Thứ trong tuần theo nguyên tắc Lớn trước - Nhỏ sau và cấu trúc chuỗi hành động 去/来 + Nơi + Làm gì.',
    objectives: [
      'Nói chính xác ngày tháng năm và thứ trong tuần (không nhầm 星期一 = Thứ Hai!)',
      'Sắp xếp đúng trật tự thời gian tiếng Trung: Năm → Tháng → Ngày → Thứ',
      'Sử dụng thành thạo mẫu câu liên động 去/来 + Địa điểm + Động từ',
    ],
    culturalTip: {
      title: 'Cạm bẫy "Thứ trong tuần" cho người Việt!',
      content:
        'Tiếng Việt đếm từ "Thứ Hai", còn tiếng Trung đếm từ SỐ 1: 星期一 (Thứ Hai), 星期二 (Thứ Ba), ..., 星期六 (Thứ Bảy), và Chủ nhật là 星期天 hoặc 星期日. Luôn trừ 1 so với tiếng Việt để không nhầm lịch hẹn!',
    },
    vocabIds: [
      'v-jintian',
      'v-mingtian',
      'v-zuotian',
      'v-xingqi',
      'v-xingqitian',
      'v-nian',
      'v-yue',
      'v-ri',
      'v-hao-date',
      'v-jinnian',
      'v-qunian',
      'v-mingnian',
      'v-xiuxi',
      'v-qu',
      'v-lai',
      'v-huijia',
      'v-shangke',
      'v-xiake',
      'v-zhoumo',
      'v-shijian',
      'v-shengri',
      'v-chuntian',
    ],
    dialogue: [
      {
        speaker: 'Lan',
        role: 'Bạn học',
        hanzi: '你好！今天是几月几号？星期几？',
        pinyin: 'Nǐ hǎo! Jīntiān shì jǐ yuè jǐ hào? Xīngqī jǐ?',
        meaning: 'Chào bạn! Hôm nay ngày mấy tháng mấy? Thứ mấy thế?',
      },
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '今天是五月十号，星期六。我今天休息！',
        pinyin: 'Jīntiān shì wǔ yuè shí hào, xīngqīliù. Wǒ jīntiān xiūxi!',
        meaning: 'Hôm nay là ngày 10 tháng 5, thứ Bảy. Hôm nay mình được nghỉ!',
        note: 'Thứ tự: Tháng (五月) rồi mới đến Ngày (十号)',
      },
      {
        speaker: 'Lan',
        role: 'Bạn học',
        hanzi: '明天星期天，你有时间吗？我们去学校看书吧！',
        pinyin: 'Míngtiān xīngqītiān, nǐ yǒu shíjiān ma? Wǒmen qù xuéxiào kànshū ba!',
        meaning: 'Mai Chủ nhật bạn có thời gian không? Tụi mình đến trường đọc sách đi!',
      },
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '明天是我妈妈的生日，我要回家。下个周末见！',
        pinyin: 'Míngtiān shì wǒ māma de shēngrì, wǒ yào huí jiā. Xià gè zhōumò jiàn!',
        meaning: 'Ngày mai là sinh nhật mẹ mình, mình phải về nhà. Cuối tuần sau gặp nhé!',
      },
    ],
    grammar: [
      {
        id: 'g-5-date-order',
        title: 'Trật tự thời gian: Lớn đứng trước, Nhỏ đứng sau',
        pattern: [
          { label: 'Năm (年)', chinese: '2026年', color: 'vermilion' },
          { label: 'Tháng (月)', chinese: '十二月', color: 'gold' },
          { label: 'Ngày (号/日)', chinese: '九号', color: 'jade' },
          { label: 'Thứ', chinese: '星期三', color: 'indigo' },
        ],
        explanation:
          'Mọi đơn vị thời gian trong tiếng Trung luôn xếp từ bao quát nhất đến chi tiết nhất: Năm → Tháng → Ngày → Thứ → Buổi → Giờ.',
        vietnameseComparison:
          'NGƯỢC HOÀN TOÀN với tiếng Việt ("Thứ Tư ngày 9 tháng 12 năm 2026"). Người Việt nhớ lật ngược thứ tự từ Năm xuống Ngày nhé!',
        examples: [
          { hanzi: '2026年10月1号星期四', pinyin: 'èr líng èr liù nián shí yuè yī hào xīngqīsì', meaning: 'Thứ Năm ngày 1 tháng 10 năm 2026' },
        ],
      },
      {
        id: 'g-5-qu-lai',
        title: 'Câu liên động: Chủ ngữ + 去/来 + Nơi chốn + Làm gì',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '去 / 来', chinese: 'qù / lái', color: 'vermilion' },
          { label: 'Nơi chốn', chinese: '学校 / 我家', color: 'gold' },
          { label: 'Mục đích', chinese: '上课 / 休息', color: 'jade' },
        ],
        explanation:
          'Dùng 去 (đi ra khỏi chỗ nói) hoặc 来 (đến gần chỗ nói) rồi ghép trực tiếp địa điểm và hành động mục đích mà không cần từ nối.',
        vietnameseComparison:
          'Giống tiếng Việt: "Tôi đi trường học học bài" (我去学校上课).',
        examples: [
          { hanzi: '我明天去北京工作。', pinyin: 'Wǒ míngtiān qù Běijīng gōngzuò.', meaning: 'Ngày mai tôi đi Bắc Kinh làm việc.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-5-1',
        vietnamesePrompt: 'Hôm nay là thứ Sáu ngày 15 tháng 8.',
        tokens: ['今天', '是', '八月', '十五号', '星期五'],
        pinyinFull: 'Jīntiān shì bā yuè shíwǔ hào xīngqīwǔ.',
        hint: 'Tháng (八月) → Ngày (十五号) → Thứ (星期五)',
      },
      {
        id: 'se-5-2',
        vietnamesePrompt: 'Ngày mai tôi về nhà nghỉ ngơi.',
        tokens: ['明天', '我', '回家', '休息'],
        pinyinFull: 'Míngtiān wǒ huí jiā xiūxi.',
        hint: 'Thời gian có thể đặt đầu câu: 明天 + 我 + 回家 + 休息',
      },
    ],
    quiz: [
      {
        id: 'q-5-1',
        prompt: '"星期三" (xīngqīsān) tương ứng với thứ mấy trong tiếng Việt?',
        audioText: '星期三',
        options: ['Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu'],
        correctIndex: 1,
        explanation: '星期一 = Thứ Hai, 星期二 = Thứ Ba, 星期三 = Thứ Tư!',
      },
      {
        id: 'q-5-2',
        prompt: 'Cách viết đúng cho "Ngày 20 tháng 11 năm 2026" là gì?',
        options: ['20号11月2026年', '11月2026年20号', '2026年11月20号', '2026年20号11月'],
        correctIndex: 2,
        explanation: 'Theo nguyên tắc Lớn trước - Nhỏ sau: Năm → Tháng → Ngày.',
      },
      {
        id: 'q-5-3',
        prompt: 'Chủ nhật nói bằng tiếng Trung như thế nào?',
        options: ['星期七', '星期八', '星期天 / 星期日', '星期零'],
        correctIndex: 2,
        explanation: 'Không có 星期七; Chủ nhật là 星期天 (khẩu ngữ) hoặc 星期日 (văn viết).',
      },
    ],
  },

  // ===================== BÀI 6 =====================
  {
    id: 'lesson-6',
    number: 6,
    title: 'Số điện thoại, Tuổi tác & Liên lạc',
    chineseTitle: '你的手机号是多少？',
    pinyinTitle: 'Nǐ de shǒujīhào shì duōshao?',
    level: 'HSK 1',
    estimatedMinutes: 18,
    summary:
      'Hỏi và đọc số điện thoại chuẩn người bản xứ (quy tắc số 1 đọc là 幺 yāo), hỏi tuổi nhiều lứa tuổi, mở rộng số đếm 百/千/万 và cấu trúc 给 + Ai + 打电话.',
    objectives: [
      'Đọc và hỏi số điện thoại tự nhiên, phân biệt cách đọc số 1 = 幺 (yāo)',
      'Phân biệt 几岁 (hỏi trẻ em) và 多大 (hỏi người lớn/ngang tuổi)',
      'Dùng đúng giới từ 给 trong cấu trúc 给 + Ai + 打电话 (gọi điện cho ai)',
    ],
    culturalTip: {
      title: 'Tại sao số 1 trong số điện thoại đọc là "yāo" (幺)?',
      content:
        'Khi đọc dãy số qua điện thoại, âm yī (1) rất dễ nghe nhầm thành qī (7)! Vì vậy người Trung Quốc quy ước đọc số 1 trong số điện thoại, số phòng, biển số xe là 幺 (yāo).',
    },
    vocabIds: [
      'v-duoshao',
      'v-sui',
      'v-shouji',
      'v-shoujihao',
      'v-haoma',
      'v-dianhua',
      'v-dadianhua',
      'v-gei',
      'v-yao-number',
      'v-duo',
      'v-da',
      'v-xiao',
      'v-bai',
      'v-qian-num',
      'v-wan-num',
      'v-gege',
      'v-jiejie',
      'v-didi',
      'v-meimei',
      'v-zhidao',
      'v-wen',
      'v-gaosu',
      'v-weixin',
    ],
    dialogue: [
      {
        speaker: 'Hùng',
        role: 'Bạn học',
        hanzi: '小兰，你的手机号是多少？',
        pinyin: 'Xiǎolán, nǐ de shǒujīhào shì duōshao?',
        meaning: 'Tiểu Lan ơi, số điện thoại của bạn là bao nhiêu?',
      },
      {
        speaker: 'Tiểu Lan',
        role: 'Bạn học',
        hanzi: '我的手机号是幺三八五零九二四六七八。你的呢？',
        pinyin: 'Wǒ de shǒujīhào shì yāo sān bā wǔ líng jiǔ èr sì liù qī bā. Nǐ de ne?',
        meaning: 'Số điện thoại mình là 138-5092-4678. Còn số của bạn?',
        note: 'Số 1 đọc là 幺 (yāo), đọc từng chữ số một',
      },
      {
        speaker: 'Hùng',
        role: 'Bạn học',
        hanzi: '我告诉你我的微信吧！对了，你妹妹今年几岁了？',
        pinyin: 'Wǒ gàosu nǐ wǒ de Wēixìn ba! Duìle, nǐ mèimei jīnnián jǐ suì le?',
        meaning: 'Mình cho bạn WeChat của mình nhé! À đúng rồi, em gái bạn năm nay mấy tuổi rồi?',
      },
      {
        speaker: 'Tiểu Lan',
        role: 'Bạn học',
        hanzi: '她今年八岁。我哥哥二十五岁了，他晚上常给我打电话。',
        pinyin: 'Tā jīnnián bā suì. Wǒ gēge èrshíwǔ suì le, tā wǎnshang cháng gěi wǒ dǎ diànhuà.',
        meaning: 'Em ấy năm nay 8 tuổi. Anh trai mình 25 tuổi rồi, tối anh ấy hay gọi điện cho mình lắm.',
      },
    ],
    grammar: [
      {
        id: 'g-6-gei-call',
        title: 'Cấu trúc: 给 + [Ai đó] + 打电话 (Gọi điện cho ai)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '给 + Đối tượng', chinese: '给妈妈 / 给你', color: 'vermilion' },
          { label: 'Động từ', chinese: '打电话', color: 'jade' },
        ],
        explanation:
          'Người nhận cuộc gọi (给 + Ai) phải đặt TRƯỚC động từ 打电话.',
        vietnameseComparison:
          'NGƯỢC với tiếng Việt ("gọi điện CHO MẸ")! Tiếng Trung nói: 给妈妈打电话 ("cho mẹ + gọi điện").',
        examples: [
          { hanzi: '我每天晚上给妈妈打电话。', pinyin: 'Wǒ měitiān wǎnshang gěi māma dǎ diànhuà.', meaning: 'Mỗi tối tôi đều gọi điện cho mẹ.' },
        ],
      },
      {
        id: 'g-6-age-phone',
        title: 'Hỏi tuổi (几岁 vs 多大) & Hỏi số (多少)',
        pattern: [
          { label: 'Hỏi trẻ em (≤10)', chinese: '几岁？', color: 'jade' },
          { label: 'Hỏi người lớn', chinese: '多大？', color: 'gold' },
          { label: 'Hỏi số ĐT / số lớn', chinese: '是多少？', color: 'vermilion' },
        ],
        explanation:
          'Dùng 几岁 để hỏi trẻ con dưới 10 tuổi; dùng 多大 (bao nhiêu tuổi) cho thanh thiếu niên/người lớn. Hỏi số điện thoại hoặc số lượng lớn luôn dùng 多少 (không dùng 几).',
        vietnameseComparison:
          'Người Việt nói "mấy tuổi" cho trẻ em và "bao nhiêu tuổi" cho người lớn cũng tương tự như 几岁 vs 多大!',
        examples: [
          { hanzi: '你弟弟今年几岁？', pinyin: 'Nǐ dìdi jīnnián jǐ suì?', meaning: 'Em trai bạn năm nay mấy tuổi?' },
          { hanzi: '你姐姐今年多大？', pinyin: 'Nǐ jiějie jīnnián duō dà?', meaning: 'Chị gái bạn năm nay bao nhiêu tuổi?' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-6-1',
        vietnamesePrompt: 'Số điện thoại của bạn là bao nhiêu?',
        tokens: ['你的', '手机号', '是', '多少', '？'],
        pinyinFull: 'Nǐ de shǒujīhào shì duōshao?',
        hint: '你的手机号 + 是 + 多少',
      },
      {
        id: 'se-6-2',
        vietnamesePrompt: 'Tối nay tôi gọi điện cho mẹ.',
        tokens: ['我', '晚上', '给', '妈妈', '打电话'],
        pinyinFull: 'Wǒ wǎnshang gěi māma dǎ diànhuà.',
        hint: '给 + 妈妈 đặt TRƯỚC 打电话',
      },
    ],
    quiz: [
      {
        id: 'q-6-1',
        prompt: 'Khi đọc số điện thoại "139...", số 1 nên đọc thế nào để tránh nhầm với số 7?',
        options: ['yī', 'yāo (幺)', 'liǎng', 'líng'],
        correctIndex: 1,
        explanation: 'Trong dãy số điện thoại/số phòng, số 1 đọc là yāo (幺) để phân biệt rõ với qī (7).',
      },
      {
        id: 'q-6-2',
        prompt: 'Dịch đúng câu "Tôi gọi điện thoại cho thầy giáo" sang tiếng Trung:',
        options: ['我打电话给老师', '我给老师打电话', '我老师给打电话', '我问老师打电话'],
        correctIndex: 1,
        explanation: 'Đối tượng nhận (给老师) phải đặt trước động từ (打电话): 我给老师打电话.',
      },
      {
        id: 'q-6-3',
        prompt: 'Hỏi tuổi một anh đồng nghiệp 28 tuổi, câu nào tự nhiên nhất?',
        options: ['你今年几岁？', '你今年多大？', '你今年多少？', '你今年几？'],
        correctIndex: 1,
        explanation: 'Hỏi tuổi người trưởng thành dùng 你今年多大？ (hoặc lịch sự hơn: 您今年多大年纪？).',
      },
    ],
  },

  // ===================== BÀI 7 =====================
  {
    id: 'lesson-7',
    number: 7,
    title: 'Giờ giấc & Sinh hoạt hằng ngày',
    chineseTitle: '我晚上六点半下班',
    pinyinTitle: 'Wǒ wǎnshang liù diǎn bàn xiàbān',
    level: 'HSK 1',
    estimatedMinutes: 20,
    summary:
      'Làm chủ mọi cách nói giờ (点, 分, 半, 刻, 差), 5 buổi trong ngày (早上 → 晚上), diễn tả lịch sinh hoạt hằng ngày và phân biệt 还是 vs 或者.',
    objectives: [
      'Nói chính xác giờ đúng, giờ rưỡi (半), giờ khắc (一刻 = 15p) và giờ kém (差)',
      'Phân biệt mốc thời gian (八点) với thời lượng (八个小时)',
      'Đặt đúng trạng ngữ thời gian trước động từ và phân biệt 还是 (hỏi) với 或者 (kể)',
    ],
    culturalTip: {
      title: 'Cách nói giờ "kém" và "khắc" của người Trung Quốc',
      content:
        'Ngoài cách đọc thẳng [Giờ] 点 [Phút] 分 (ví dụ 8:15 = 八点十五分), người Trung Quốc rất thích nói 八点一刻 (8 giờ 1 khắc = 8:15) và 差十分九点 (kém 10 phút 9 giờ = 8:50)!',
    },
    vocabIds: [
      'v-xianzai',
      'v-dian',
      'v-fen',
      'v-ban-time',
      'v-ke',
      'v-cha-time',
      'v-zaoshang',
      'v-shangwu',
      'v-zhongwu',
      'v-xiawu',
      'v-wanshang',
      'v-qichuang',
      'v-shuijiao',
      'v-zaofan',
      'v-wufan',
      'v-wanfan',
      'v-shangban',
      'v-xiaban',
      'v-shihou',
      'v-meitian',
      'v-zao',
      'v-wan-late',
      'v-haishi',
      'v-huozhe',
      'v-fenzhong',
      'v-xiaoshi',
      'v-changchang',
    ],
    dialogue: [
      {
        speaker: 'Nam',
        role: 'Bạn cùng phòng',
        hanzi: '现在几点了？你每天早上几点起床？',
        pinyin: 'Xiànzài jǐ diǎn le? Nǐ měitiān zǎoshang jǐ diǎn qǐchuáng?',
        meaning: 'Bây giờ mấy giờ rồi? Mỗi sáng bạn dậy lúc mấy giờ?',
      },
      {
        speaker: 'Minh',
        role: 'Nhân viên văn phòng',
        hanzi: '现在差十分七点。我每天早上六点半起床，七点一刻吃早饭。',
        pinyin: 'Xiànzài chà shí fēn qī diǎn. Wǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn yí kè chī zǎofàn.',
        meaning: 'Bây giờ là 7 giờ kém 10. Mỗi sáng mình dậy lúc 6 rưỡi, 7 giờ 15 ăn sáng.',
        note: '七点一刻 = 7 giờ 15 phút',
      },
      {
        speaker: 'Nam',
        role: 'Bạn cùng phòng',
        hanzi: '你每天工作几个小时？几点下班？',
        pinyin: 'Nǐ měitiān gōngzuò jǐ gè xiǎoshí? Jǐ diǎn xiàbān?',
        meaning: 'Mỗi ngày bạn làm việc mấy tiếng? Mấy giờ tan làm?',
      },
      {
        speaker: 'Minh',
        role: 'Nhân viên văn phòng',
        hanzi: '我工作八个小时，晚上六点半下班。我们七点还是七点半吃晚饭？',
        pinyin: 'Wǒ gōngzuò bā gè xiǎoshí, wǎnshang liù diǎn bàn xiàbān. Wǒmen qī diǎn háishi qī diǎn bàn chī wǎnfàn?',
        meaning: 'Mình làm 8 tiếng, 6 giờ rưỡi tối tan làm. Tụi mình ăn tối lúc 7 giờ hay 7 rưỡi?',
      },
    ],
    grammar: [
      {
        id: 'g-7-time-pos',
        title: 'Vị trí trạng ngữ thời gian: TRƯỚC động từ',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: 'Buổi + Giờ', chinese: '晚上六点半', color: 'vermilion' },
          { label: 'Động từ', chinese: '下班 / 回家', color: 'jade' },
        ],
        explanation:
          'Từ chỉ thời gian trong tiếng Trung chỉ đứng ở 2 vị trí: ngay sau Chủ ngữ (trước Động từ) hoặc ở đầu câu (trước Chủ ngữ). KHÔNG đặt giờ giấc ở cuối câu như tiếng Việt/tiếng Anh!',
        vietnameseComparison:
          'Tiếng Việt nói "Tôi tan làm lúc 6 giờ rưỡi tối" (cuối câu) → Tiếng Trung PHẢI đưa lên trước: 我晚上六点半下班!',
        examples: [
          { hanzi: '我早上七点起床。', pinyin: 'Wǒ zǎoshang qī diǎn qǐchuáng.', meaning: 'Tôi thức dậy lúc 7 giờ sáng.' },
          { hanzi: '晚上十一点我睡觉。', pinyin: 'Wǎnshang shíyī diǎn wǒ shuìjiào.', meaning: '11 giờ tối tôi đi ngủ.' },
        ],
      },
      {
        id: 'g-7-haishi-huozhe',
        title: 'Phân biệt 还是 (hay là - hỏi) và 或者 (hoặc là - kể)',
        pattern: [
          { label: 'Câu hỏi lựa chọn', chinese: 'A 还是 B ？', color: 'vermilion' },
          { label: 'Câu trần thuật', chinese: 'A 或者 B 。', color: 'jade' },
        ],
        explanation:
          'Cả hai đều mang nghĩa "hoặc / hay là", nhưng 还是 chỉ dùng trong câu hỏi (hoặc mệnh đề nghi vấn), còn 或者 dùng trong câu kể bình thường.',
        vietnameseComparison:
          'Tiếng Việt đều dùng "hay / hoặc", tiếng Trung tách rạch ròi giữa câu hỏi (还是) và câu kể (或者).',
        examples: [
          { hanzi: '你喝茶还是喝咖啡？', pinyin: 'Nǐ hē chá háishi hē kāfēi?', meaning: 'Bạn uống trà hay uống cà phê?' },
          { hanzi: '我早上喝茶或者牛奶。', pinyin: 'Wǒ zǎoshang hē chá huòzhě niúnǎi.', meaning: 'Buổi sáng tôi uống trà hoặc sữa.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-7-1',
        vietnamesePrompt: 'Tôi tan làm lúc 6 giờ rưỡi tối.',
        tokens: ['我', '晚上', '六点半', '下班'],
        pinyinFull: 'Wǒ wǎnshang liù diǎn bàn xiàbān.',
        hint: 'Đưa 晚上六点半 lên TRƯỚC động từ 下班',
      },
      {
        id: 'se-7-2',
        vietnamesePrompt: 'Bây giờ là 8 giờ kém 10 phút.',
        tokens: ['现在', '差', '十分', '八点'],
        pinyinFull: 'Xiànzài chà shí fēn bā diǎn.',
        hint: '现在 + 差 + Số phút + Giờ',
      },
    ],
    quiz: [
      {
        id: 'q-7-1',
        prompt: '"九点一刻" (jiǔ diǎn yí kè) là mấy giờ?',
        audioText: '九点一刻',
        options: ['9 giờ 5 phút', '9 giờ 15 phút', '9 giờ 30 phút', '9 giờ 45 phút'],
        correctIndex: 1,
        explanation: '1 khắc (一刻) = 15 phút → 九点一刻 = 9 giờ 15 phút.',
      },
      {
        id: 'q-7-2',
        prompt: 'Câu nào ĐÚNG chuẩn ngữ pháp tiếng Trung cho "Tôi đi ngủ lúc 11 giờ tối"?',
        options: ['我睡觉晚上十一点', '我晚上十一点睡觉', '我十一点睡觉晚上', '晚上我睡觉十一点'],
        correctIndex: 1,
        explanation: 'Thời gian (晚上十一点) luôn đứng trước động từ (睡觉), sắp xếp từ lớn (晚上) đến nhỏ (十一点).',
      },
      {
        id: 'q-7-3',
        prompt: 'Điền từ đúng vào chỗ trống: "你明天上午___下午去公司？"',
        options: ['或者', '还是', '时候', '分钟'],
        correctIndex: 1,
        explanation: 'Đây là câu hỏi lựa chọn (dấu ?) nên phải dùng 还是.',
      },
    ],
  },

  // ===================== BÀI 8 =====================
  {
    id: 'lesson-8',
    number: 8,
    title: 'Nghề nghiệp, Nơi làm việc & Phương vị',
    chineseTitle: '我爸爸也在医院工作',
    pinyinTitle: 'Wǒ bàba yě zài yīyuàn gōngzuò',
    level: 'HSK 1',
    estimatedMinutes: 19,
    summary:
      'Mô tả nghề nghiệp và nơi làm việc của người thân, thành thạo cấu trúc nền tảng "在 + Nơi chốn + Động từ" và các từ chỉ vị trí (前面, 后面, 旁边, 里面, 外面, 左/右).',
    objectives: [
      'Gọi tên các nghề nghiệp và địa điểm công cộng phổ biến (医院, 公司, 银行, 超市, 图书馆)',
      'Đặt cụm 在 + Nơi chốn đúng vị trí TRƯỚC động từ chính',
      'Hỏi và chỉ vị trí tương đối bằng 哪儿, 这儿, 那儿 và phương vị từ (前面/后面/旁边)',
    ],
    culturalTip: {
      title: 'Khác biệt kinh điển: "Làm ở bệnh viện" vs "Ở bệnh viện làm"',
      content:
        'Người Việt nói "Bố tôi làm việc ở bệnh viện", người Trung Quốc nói "我爸爸在医院工作" (Bố tôi ở bệnh viện làm việc). Hãy luyện phản xạ đặt NƠI CHỐN lên trước HÀNH ĐỘNG!',
    },
    vocabIds: [
      'v-baba',
      'v-mama',
      'v-yisheng',
      'v-gongzuo',
      'v-zai',
      'v-yiyuan',
      'v-hushi',
      'v-gongsi',
      'v-zhiyuan',
      'v-yinhang',
      'v-shangdian',
      'v-chaoshi',
      'v-fandian',
      'v-tushuguan',
      'v-nar',
      'v-zher',
      'v-nar-there',
      'v-qianmian',
      'v-houmian',
      'v-pangbian',
      'v-limian',
      'v-waimian',
      'v-zuo-left',
      'v-you-right',
    ],
    dialogue: [
      {
        speaker: 'Lan',
        role: 'Bạn học',
        hanzi: '李文，你爸爸妈妈做什么工作？',
        pinyin: 'Lǐ Wén, nǐ bàba māma zuò shénme gōngzuò?',
        meaning: 'Lý Văn ơi, bố mẹ bạn làm nghề gì thế?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '我妈妈是医生，我爸爸也在医院工作，他是那儿的职员。',
        pinyin: 'Wǒ māma shì yīshēng, wǒ bàba yě zài yīyuàn gōngzuò, tā shì nàr de zhíyuán.',
        meaning: 'Mẹ mình là bác sĩ, bố mình cũng làm việc ở bệnh viện, bố là nhân viên ở đó.',
        note: '也 (cũng) đứng trước 在医院 (nơi chốn) rồi mới đến 工作 (động từ)',
      },
      {
        speaker: 'Lan',
        role: 'Bạn học',
        hanzi: '请问，那家医院在哪儿？',
        pinyin: 'Qǐngwèn, nà jiā yīyuàn zài nǎr?',
        meaning: 'Xin hỏi, bệnh viện đó ở đâu vậy?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '就在前面！医院旁边有一家银行，后面是一个大超市。',
        pinyin: 'Jiù zài qiánmiàn! Yīyuàn pángbiān yǒu yì jiā yínháng, hòumiàn shì yí gè dà chāoshì.',
        meaning: 'Ở ngay phía trước đó! Bên cạnh bệnh viện có một ngân hàng, phía sau là một siêu thị lớn.',
      },
    ],
    grammar: [
      {
        id: 'g-8-zai-place',
        title: 'Cấu trúc "Ở đâu làm gì": Chủ ngữ + 在 + Nơi chốn + Động từ',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我爸爸', color: 'indigo' },
          { label: '(Phó từ)', chinese: '也', color: 'gold' },
          { label: '在 + Địa điểm', chinese: '在医院', color: 'vermilion' },
          { label: 'Động từ', chinese: '工作', color: 'jade' },
        ],
        explanation:
          'Để diễn tả hành động diễn ra tại một địa điểm, cụm "在 + Nơi chốn" BẮT BUỘC đứng trước động từ.',
        vietnameseComparison:
          'Ngược với tiếng Việt! Tiếng Việt: "Bố tôi làm việc ở bệnh viện" → Tiếng Trung: 我爸爸在医院工作.',
        examples: [
          { hanzi: '我在一家公司工作。', pinyin: 'Wǒ zài yì jiā gōngsī gōngzuò.', meaning: 'Tôi làm việc tại một công ty.' },
          { hanzi: '她在图书馆看书。', pinyin: 'Tā zài túshūguǎn kànshū.', meaning: 'Cô ấy đọc sách ở thư viện.' },
        ],
      },
      {
        id: 'g-8-location',
        title: 'Hỏi và mô tả vị trí: [A] 在 [B] (的) + Phương vị từ',
        pattern: [
          { label: 'Vật A', chinese: '银行', color: 'indigo' },
          { label: '在', chinese: 'zài', color: 'vermilion' },
          { label: 'Vật B + (的)', chinese: '医院(的)', color: 'gold' },
          { label: 'Phương vị', chinese: '旁边 / 前面', color: 'jade' },
        ],
        explanation:
          'Khi nói A ở vị trí nào so với B, đặt B lên trước phương vị từ (前面, 后面, 旁边, 里面, 外面).',
        vietnameseComparison:
          'Ngược với tiếng Việt ("ở bên cạnh bệnh viện" → 在医院旁边).',
        examples: [
          { hanzi: '商店在学校前面。', pinyin: 'Shāngdiàn zài xuéxiào qiánmiàn.', meaning: 'Cửa hàng ở phía trước trường học.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-8-1',
        vietnamesePrompt: 'Bố tôi cũng làm việc ở bệnh viện.',
        tokens: ['我', '爸爸', '也', '在', '医院', '工作'],
        pinyinFull: 'Wǒ bàba yě zài yīyuàn gōngzuò.',
        hint: '我爸爸 + 也 + 在医院 + 工作',
      },
      {
        id: 'se-8-2',
        vietnamesePrompt: 'Ngân hàng ở bên cạnh siêu thị.',
        tokens: ['银行', '在', '超市', '旁边'],
        pinyinFull: 'Yínháng zài chāoshì pángbiān.',
        hint: '银行 + 在 + 超市 + 旁边',
      },
    ],
    quiz: [
      {
        id: 'q-8-1',
        prompt: 'Câu nào dịch ĐÚNG "Chị gái tôi làm việc ở ngân hàng"?',
        options: ['我姐姐工作在银行', '我姐姐在银行工作', '在银行工作我姐姐', '我姐姐是银行工作'],
        correctIndex: 1,
        explanation: 'Nơi chốn (在银行) phải đặt trước động từ (工作): 我姐姐在银行工作.',
      },
      {
        id: 'q-8-2',
        prompt: 'Từ "旁边" (pángbiān) có nghĩa là gì?',
        audioText: '旁边',
        options: ['Phía trước', 'Phía sau', 'Bên cạnh', 'Bên trong'],
        correctIndex: 2,
        explanation: '旁边 (Bàng biên) = bên cạnh; 前面 = phía trước; 后面 = phía sau; 里面 = bên trong.',
      },
      {
        id: 'q-8-3',
        prompt: 'Cách phân biệt nhanh chữ 左 (trái) và 右 (phải) theo bộ thủ là gì?',
        options: ['左 có bộ 口, 右 có chữ 工', '左 có chữ 工 (tay trái cầm thước), 右 có bộ 口 (tay phải ăn cơm)', 'Cả hai đều có bộ 亻', 'Cả hai đều có bộ 日'],
        correctIndex: 1,
        explanation: '左 chứa 工 (bên trái), 右 chứa 口 (bên phải).',
      },
    ],
  },

  // ===================== BÀI 9 =====================
  {
    id: 'lesson-9',
    number: 9,
    title: 'Trường học, Học tập & Giúp đỡ',
    chineseTitle: '我明天上午在学校学习',
    pinyinTitle: 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí',
    level: 'HSK 1',
    estimatedMinutes: 20,
    summary:
      'Làm chủ trật tự câu đầy đủ của tiếng Trung (Chủ ngữ + Thời gian + Nơi chốn + Động từ), từ vựng học tập (生词, 课文, 作业, 预习/复习) và mẫu câu nhờ giúp đỡ với 帮.',
    objectives: [
      'Ghép đúng trật tự câu vàng: Chủ ngữ + Thời gian + 在 Nơi chốn + Động từ',
      'Nắm vững từ vựng học tập lớp học và lượng từ 本 (quyển) cho sách/vở',
      'Sử dụng thành thạo cấu trúc nhờ vả 帮 + Ai + Làm gì',
    ],
    culturalTip: {
      title: 'Bộ đôi bí quyết học giỏi của học sinh Trung Quốc: 预习 & 复习',
      content:
        'Giáo viên Trung Quốc luôn dặn học sinh hai việc: 预习 (yùxí — đọc trước từ mới/bài khóa trước giờ lên lớp) và 复习 (fùxí — ôn tập lại sau giờ học). Kết hợp cả hai giúp nhớ chữ Hán lâu gấp đôi!',
    },
    vocabIds: [
      'v-xuexiao',
      'v-xuexi',
      'v-xue',
      'v-jiaoshi',
      'v-shu',
      'v-ben',
      'v-bi',
      'v-zi',
      'v-hanzi',
      'v-ci',
      'v-kewen',
      'v-ke-lesson',
      'v-zuoye',
      'v-ting',
      'v-shuo',
      'v-du-read',
      'v-fuxi',
      'v-yuxi',
      'v-bang',
      'v-kaoshi',
      'v-wenti',
      'v-lianxi',
      'v-jiao-teach',
    ],
    dialogue: [
      {
        speaker: 'Lan',
        role: 'Du học sinh',
        hanzi: '李文，明天上午你去哪儿？',
        pinyin: 'Lǐ Wén, míngtiān shàngwǔ nǐ qù nǎr?',
        meaning: 'Lý Văn ơi, sáng mai bạn đi đâu thế?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '我明天上午在学校学习。下星期有汉语考试，我要复习课文。',
        pinyin: 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí. Xià xīngqī yǒu Hànyǔ kǎoshì, wǒ yào fùxí kèwén.',
        meaning: 'Sáng mai mình học ở trường. Tuần sau có kỳ thi tiếng Hán, mình cần ôn lại bài khóa.',
        note: 'Thời gian (明天上午) đứng trước Nơi chốn (在学校), rồi mới đến Động từ (学习)',
      },
      {
        speaker: 'Lan',
        role: 'Du học sinh',
        hanzi: '我也有几个汉字不会写，你可以帮我吗？',
        pinyin: 'Wǒ yě yǒu jǐ gè Hànzì bú huì xiě, nǐ kěyǐ bāng wǒ ma?',
        meaning: 'Mình cũng có mấy chữ Hán chưa biết viết, bạn có thể giúp mình không?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '没问题！我们上午九点在教室一起练习吧！',
        pinyin: 'Méi wèntí! Wǒmen shàngwǔ jiǔ diǎn zài jiàoshì yìqǐ liànxí ba!',
        meaning: 'Không vấn đề gì! 9 giờ sáng tụi mình cùng luyện tập ở phòng học nhé!',
      },
    ],
    grammar: [
      {
        id: 'g-9-word-order',
        title: 'Công thức vàng trật tự câu: Chủ ngữ + Thời gian + Nơi chốn + Động từ',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: 'Thời gian', chinese: '明天上午', color: 'gold' },
          { label: 'Nơi chốn', chinese: '在学校', color: 'vermilion' },
          { label: 'Hành động', chinese: '学习', color: 'jade' },
        ],
        explanation:
          'Trong câu có cả Thời gian và Nơi chốn, Thời gian đứng trước Nơi chốn, và cả hai đều đứng TRƯỚC Động từ chính.',
        vietnameseComparison:
          'Tiếng Việt nói: "Tôi học ở trường vào sáng mai" (Hành động → Nơi → Thời gian). Tiếng Trung xếp ngược lại: Tôi → Sáng mai → Ở trường → Học!',
        examples: [
          { hanzi: '我明天上午在学校学习。', pinyin: 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.', meaning: 'Sáng mai tôi học ở trường.' },
          { hanzi: '他晚上在教室复习生词。', pinyin: 'Tā wǎnshang zài jiàoshì fùxí shēngcí.', meaning: 'Buổi tối anh ấy ôn từ mới ở phòng học.' },
        ],
      },
      {
        id: 'g-9-bang',
        title: 'Nhờ giúp đỡ với 帮 (bāng) và 双宾语 (2 tân ngữ)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '请你', color: 'indigo' },
          { label: '帮 + Ai', chinese: '帮我', color: 'vermilion' },
          { label: 'Làm gì', chinese: '读一下 / 复习', color: 'jade' },
        ],
        explanation:
          'Động từ 帮 (giúp) nhận trực tiếp đối tượng được giúp, sau đó là hành động cụ thể. Tương tự với 教 (dạy): 教 + Ai + Cái gì.',
        vietnameseComparison:
          'Rất giống tiếng Việt: "giúp tôi đọc một chút" (帮我读一下), "dạy chúng tôi tiếng Hán" (教我们汉语).',
        examples: [
          { hanzi: '王老师教我们写汉字。', pinyin: 'Wáng lǎoshī jiāo wǒmen xiě Hànzì.', meaning: 'Cô Vương dạy chúng tôi viết chữ Hán.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-9-1',
        vietnamesePrompt: 'Sáng mai tôi học ở trường.',
        tokens: ['我', '明天', '上午', '在', '学校', '学习'],
        pinyinFull: 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.',
        hint: 'Chủ ngữ + Thời gian (明天上午) + Nơi chốn (在学校) + Động từ (学习)',
      },
      {
        id: 'se-9-2',
        vietnamesePrompt: 'Xin hãy giúp tôi đọc bài khóa này.',
        tokens: ['请', '帮', '我', '读', '这篇', '课文'],
        pinyinFull: 'Qǐng bāng wǒ dú zhè piān kèwén.',
        hint: '请 + 帮我 + 读 + 这篇课文',
      },
    ],
    quiz: [
      {
        id: 'q-9-1',
        prompt: 'Câu nào sắp xếp ĐÚNG trật tự Thời gian & Nơi chốn trong tiếng Trung?',
        options: ['我学习在学校明天上午', '我明天上午在学校学习', '我在学校明天上午学习', '我明天上午学习在学校'],
        correctIndex: 1,
        explanation: 'Thứ tự chuẩn là: Chủ ngữ (我) + Thời gian (明天上午) + Nơi chốn (在学校) + Động từ (学习).',
      },
      {
        id: 'q-9-2',
        prompt: 'Lượng từ nào dùng để đếm sách vở (ví dụ: hai quyển sách)?',
        options: ['两口书', '两本书', '两块书', '两杯书'],
        correctIndex: 1,
        explanation: '本 (běn) là lượng từ chuyên dùng cho sách, vở, từ điển, tạp chí.',
      },
      {
        id: 'q-9-3',
        prompt: 'Từ "预习" (yùxí) có nghĩa là gì?',
        audioText: '预习',
        options: ['Làm bài kiểm tra', 'Ôn lại bài cũ', 'Xem trước/chuẩn bị bài mới', 'Chép phạt từ mới'],
        correctIndex: 2,
        explanation: '预习 (Dự tập) là chuẩn bị/xem bài trước khi lên lớp; 复习 (Phục tập) là ôn lại bài đã học.',
      },
    ],
  },

  // ===================== BÀI 10 =====================
  {
    id: 'lesson-10',
    number: 10,
    title: 'Mua sắm, Hoa quả & Giá cả',
    chineseTitle: '这儿的苹果真便宜！',
    pinyinTitle: 'Zhèr de píngguǒ zhēn piányi!',
    level: 'HSK 1',
    estimatedMinutes: 19,
    summary:
      'Đi chợ mua hoa quả (苹果, 香蕉, 西瓜), nắm đơn vị tiền tệ Trung Quốc (元/块, 毛) và trọng lượng 斤 (500g), phân biệt 买/卖 và dùng câu cảm thán 真 / 太...了.',
    objectives: [
      'Cảm thán tự nhiên bằng 真 + Tính từ và 太 + Tính từ + 了！',
      'Nói đúng giá tiền (块, 元, 毛) và đơn vị cân Trung Quốc (1 斤 = 500g, 1 公斤 = 2 斤)',
      'Phân biệt cặp chữ 买 (mǎi - mua) vs 卖 (mài - bán) và đại từ 这/那/这些/那些',
    ],
    culturalTip: {
      title: 'Cẩn thận đơn vị "1 cân" (一斤) ở chợ Trung Quốc!',
      content:
        'Ở Việt Nam 1 cân = 1 kg, nhưng khi đi chợ ở Trung Quốc, 1 斤 (yì jīn) chỉ bằng 500 gram (nửa ký)! Nếu muốn mua 1 ký, hãy nói 一公斤 (yì gōngjīn) hoặc 两斤 (liǎng jīn).',
    },
    vocabIds: [
      'v-mai',
      'v-mai-sell',
      'v-qian',
      'v-kuai',
      'v-yuan',
      'v-mao',
      'v-pingguo',
      'v-shuiguo',
      'v-xiangjiao',
      'v-xigua',
      'v-zhen',
      'v-pianyi-1',
      'v-tai',
      'v-le',
      'v-jin-weight',
      'v-gongjin',
      'v-zhe',
      'v-na-that',
      'v-zhexie',
      'v-naxie',
      'v-yigong',
      'v-dongxi',
      'v-xin-new',
    ],
    dialogue: [
      {
        speaker: 'Chị Hoa',
        role: 'Khách mua',
        hanzi: '你好，这儿的苹果怎么卖？多少钱一斤？',
        pinyin: 'Nǐ hǎo, zhèr de píngguǒ zěnme mài? Duōshao qián yì jīn?',
        meaning: 'Chào chị, táo ở đây bán thế nào ạ? Bao nhiêu tiền một cân (500g)?',
      },
      {
        speaker: 'Cô bán hàng',
        role: 'Chủ sạp hoa quả',
        hanzi: '大苹果五块一斤，小苹果三块五毛一斤。',
        pinyin: 'Dà píngguǒ wǔ kuài yì jīn, xiǎo píngguǒ sān kuài wǔ máo yì jīn.',
        meaning: 'Táo to 5 tệ một cân, táo nhỏ 3 tệ 5 hào một cân.',
        note: '三块五毛 (hoặc gọi tắt 三块五) = 3,5 tệ',
      },
      {
        speaker: 'Chị Hoa',
        role: 'Khách mua',
        hanzi: '哇，这儿的苹果真便宜！我买两斤大苹果，再买一个西瓜。',
        pinyin: 'Wa, zhèr de píngguǒ zhēn piányi! Wǒ mǎi liǎng jīn dà píngguǒ, zài mǎi yí gè xīguā.',
        meaning: 'Chà, táo ở đây rẻ thật đấy! Cho tôi mua 2 cân táo to, thêm một quả dưa hấu nữa.',
      },
      {
        speaker: 'Cô bán hàng',
        role: 'Chủ sạp hoa quả',
        hanzi: '这些水果一共二十八块钱。谢谢！',
        pinyin: 'Zhèxiē shuǐguǒ yígòng èrshíbā kuài qián. Xièxie!',
        meaning: 'Số hoa quả này tổng cộng 28 tệ. Cảm ơn chị!',
      },
    ],
    grammar: [
      {
        id: 'g-10-exclamation',
        title: 'Hai mẫu câu cảm thán: 真 + Tính từ & 太 + Tính từ + 了',
        pattern: [
          { label: 'Chủ ngữ', chinese: '这儿的苹果', color: 'indigo' },
          { label: '真 / 太', chinese: 'zhēn / tài', color: 'vermilion' },
          { label: 'Tính từ (+ 了)', chinese: '便宜 / 好吃了！', color: 'jade' },
        ],
        explanation:
          '真 (thật là...) đứng trước tính từ (KHÔNG kèm 了). Còn 太 (quá...) thường kết hợp với 了 ở cuối câu: 太...了！',
        vietnameseComparison:
          'Rất tự nhiên như tiếng Việt: "Rẻ thật!" (真便宜！) vs "Rẻ quá đi mất!" (太便宜了！).',
        examples: [
          { hanzi: '这儿的苹果真便宜！', pinyin: 'Zhèr de píngguǒ zhēn piányi!', meaning: 'Táo ở đây thật rẻ!' },
          { hanzi: '今天的西瓜太甜了！', pinyin: 'Jīntiān de xīguā tài tián le!', meaning: 'Dưa hấu hôm nay ngọt quá!' },
        ],
      },
      {
        id: 'g-10-money',
        title: 'Đọc giá tiền (块 / 元, 毛) và số nhiều 这些 / 那些',
        pattern: [
          { label: 'Đồng (tệ)', chinese: '五块 (wǔ kuài)', color: 'vermilion' },
          { label: 'Hào (0.1 tệ)', chinese: '五毛 (wǔ máo)', color: 'gold' },
          { label: 'Đơn vị', chinese: '一斤 (500g)', color: 'jade' },
        ],
        explanation:
          'Trong khẩu ngữ dùng 块 (tệ) và 毛 (hào); văn viết/biển giá dùng 元 và 角. Khi chỉ từ 2 vật trở lên dùng 这些 (những cái này) hoặc 那些 (những cái kia) trực tiếp trước danh từ, không cần lượng từ 个.',
        vietnameseComparison:
          'Tương tự tiếng Việt: "những quả táo này" = 这些苹果 (bỏ 个).',
        examples: [
          { hanzi: '这些香蕉一共十二块五毛。', pinyin: 'Zhèxiē xiāngjiāo yígòng shí’èr kuài wǔ máo.', meaning: 'Mấy quả chuối này tổng cộng 12 tệ 5 hào.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-10-1',
        vietnamesePrompt: 'Táo ở đây thật rẻ!',
        tokens: ['这儿的', '苹果', '真', '便宜', '！'],
        pinyinFull: 'Zhèr de píngguǒ zhēn piányi!',
        hint: '这儿的苹果 + 真 + 便宜',
      },
      {
        id: 'se-10-2',
        vietnamesePrompt: 'Số hoa quả này tổng cộng bao nhiêu tiền?',
        tokens: ['这些', '水果', '一共', '多少', '钱', '？'],
        pinyinFull: 'Zhèxiē shuǐguǒ yígòng duōshao qián?',
        hint: '这些水果 + 一共 + 多少钱',
      },
    ],
    quiz: [
      {
        id: 'q-10-1',
        prompt: 'Nếu bạn mua "两斤苹果" (liǎng jīn píngguǒ) ở Trung Quốc, bạn sẽ nhận được bao nhiêu táo?',
        audioText: '两斤苹果',
        options: ['500 gram', '1 kilogram (1 kg)', '2 kilogram (2 kg)', '200 gram'],
        correctIndex: 1,
        explanation: '1 斤 (jīn) Trung Quốc = 500 gram → 两斤 (2 cân TQ) = 1 kg!',
      },
      {
        id: 'q-10-2',
        prompt: 'Chữ nào mang nghĩa "BÁN" (mài)?',
        options: ['买', '卖', '元', '斤'],
        correctIndex: 1,
        explanation: '卖 (mài - thanh 4, có 十 ở trên) là bán; 买 (mǎi - thanh 3) là mua.',
      },
      {
        id: 'q-10-3',
        prompt: 'Câu nào dùng đúng cấu trúc cảm thán với 太?',
        options: ['这个西瓜太好', '这个西瓜太好了！', '这个西瓜真好了！', '这个西瓜很太好'],
        correctIndex: 1,
        explanation: 'Cấu trúc chuẩn là 太 + Tính từ + 了！ (太好了！).',
      },
    ],
  },

  // ===================== BÀI 11 =====================
  {
    id: 'lesson-11',
    number: 11,
    title: 'Thì tiếp diễn (在/呢), Trang phục & Sở thích',
    chineseTitle: '我读大学呢',
    pinyinTitle: 'Wǒ dú dàxué ne',
    level: 'HSK 1',
    estimatedMinutes: 20,
    summary:
      'Diễn tả hành động đang diễn ra với (正)在...呢, gọi tên các loại trang phục cùng lượng từ (件, 条) và màu sắc cơ bản, nói về sở thích (唱歌, 跳舞, 画画, 音乐).',
    objectives: [
      'Sử dụng thành thạo thì tiếp diễn: Chủ ngữ + (正/在) + Động từ + (Tân ngữ) + 呢',
      'Phân biệt động từ trang phục 穿 (mặc/đi giày) vs 戴 (đội/đeo) và lượng từ 件 vs 条',
      'Gọi tên 6 màu sắc cơ bản và các hoạt động giải trí yêu thích',
    ],
    culturalTip: {
      title: 'Khác biệt thú vị: Mặc áo (穿) vs Đội mũ (戴), 件 vs 条',
      content:
        'Áo, quần, váy, giày dép ôm sát thân dùng 穿 (chuān); phụ kiện như mũ, kính, đồng hồ, khẩu trang dùng 戴 (dài). Khi đếm, áo dùng 件 (jiàn), còn quần và váy dài dùng 条 (tiáo)!',
    },
    vocabIds: [
      'v-daxue',
      'v-zhongxue',
      'v-xiaoxue',
      'v-zheng-prog',
      'v-yifu',
      'v-chuan',
      'v-dai-wear',
      'v-jian-mw',
      'v-tiao',
      'v-kuzi',
      'v-qunzi',
      'v-xie',
      'v-maozi',
      'v-hong',
      'v-bai-white',
      'v-hei',
      'v-lan',
      'v-huang',
      'v-lv',
      'v-xihuan',
      'v-ai',
      'v-changge',
      'v-tiaowu',
      'v-huahua',
      'v-yinyue',
    ],
    dialogue: [
      {
        speaker: 'Cô Lý',
        role: 'Người quen',
        hanzi: '小文，你在做什么呢？还在中学学习吗？',
        pinyin: 'Xiǎo Wén, nǐ zài zuò shénme ne? Hái zài zhōngxué xuéxí ma?',
        meaning: 'Tiểu Văn ơi, cháu đang làm gì đấy? Vẫn đang học cấp 3 à?',
      },
      {
        speaker: 'Tiểu Văn',
        role: 'Sinh viên',
        hanzi: '没有，我读大学呢！我现在正听中国音乐呢。',
        pinyin: 'Méiyǒu, wǒ dú dàxué ne! Wǒ xiànzài zhèng tīng Zhōngguó yīnyuè ne.',
        meaning: 'Không ạ, cháu đang học đại học rồi! Bây giờ cháu đang nghe nhạc Trung Quốc đây ạ.',
        note: '呢 đặt cuối câu tạo sắc thái tiếp diễn thân mật',
      },
      {
        speaker: 'Cô Lý',
        role: 'Người quen',
        hanzi: '真棒！你今天穿的这件红衣服和黑裤子真好看！',
        pinyin: 'Zhēn bàng! Nǐ jīntiān chuān de zhè jiàn hóng yīfu hé hēi kùzi zhēn hǎokàn!',
        meaning: 'Giỏi quá! Bộ áo đỏ và quần đen hôm nay cháu mặc đẹp thật đấy!',
      },
      {
        speaker: 'Tiểu Văn',
        role: 'Sinh viên',
        hanzi: '谢谢阿姨！我平时很喜欢唱歌、画画，妹妹喜欢跳舞。',
        pinyin: 'Xièxie āyí! Wǒ píngshí hěn xǐhuan chànggē, huàhuà, mèimei xǐhuan tiàowǔ.',
        meaning: 'Cháu cảm ơn cô! Bình thường cháu rất thích hát và vẽ tranh, em gái thì thích nhảy múa.',
      },
    ],
    grammar: [
      {
        id: 'g-11-progressive',
        title: 'Thì tiếp diễn: (正/正在/在) + Động từ + 呢',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '(正 / 在)', chinese: 'zhèng / zài', color: 'vermilion' },
          { label: 'Động từ + O', chinese: '读大学 / 听音乐', color: 'jade' },
          { label: '呢', chinese: 'ne', color: 'gold' },
        ],
        explanation:
          'Để diễn tả hành động đang diễn ra ở hiện tại (hoặc trạng thái đang theo học), dùng 正 / 在 trước động từ, hoặc đặt 呢 ở cuối câu (hoặc kết hợp cả hai: 在...呢). Phủ định dùng 没(在) + Động từ.',
        vietnameseComparison:
          'Giống "đang... đấy" trong tiếng Việt: 我读大学呢 (Tôi đang học đại học đấy).',
        examples: [
          { hanzi: '她正画画呢。', pinyin: 'Tā zhèng huàhuà ne.', meaning: 'Cô ấy đang vẽ tranh đấy.' },
          { hanzi: '我在做作业呢。', pinyin: 'Wǒ zài zuò zuòyè ne.', meaning: 'Tôi đang làm bài tập đây.' },
        ],
      },
      {
        id: 'g-11-clothes',
        title: 'Lượng từ trang phục (件 vs 条) và 穿 vs 戴',
        pattern: [
          { label: '穿 (mặc/đi)', chinese: '一件衣服 / 一条裤子', color: 'vermilion' },
          { label: '戴 (đội/đeo)', chinese: '一顶帽子 / 眼镜', color: 'jade' },
        ],
        explanation:
          'Áo dùng 件 (一件衣服); quần/váy dùng 条 (一条裤子, 一条裙子); giày dùng 双 (一双鞋). Mũ/kính/đồng hồ phải dùng động từ 戴.',
        vietnameseComparison:
          'Chú ý đặc biệt: 裙子 (qúnzi) là VÁY chứ không phải "quần", còn 裤子 (kùzi) mới là QUẦN!',
        examples: [
          { hanzi: '我买了一件白衣服和一条蓝裙子。', pinyin: 'Wǒ mǎi le yí jiàn bái yīfu hé yì tiáo lán qúnzi.', meaning: 'Tôi đã mua một chiếc áo trắng và một chiếc váy xanh dương.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-11-1',
        vietnamesePrompt: 'Tôi đang học đại học đấy.',
        tokens: ['我', '读', '大学', '呢'],
        pinyinFull: 'Wǒ dú dàxué ne.',
        hint: '我 + 读大学 + 呢',
      },
      {
        id: 'se-11-2',
        vietnamesePrompt: 'Cô ấy rất thích hát và nhảy múa.',
        tokens: ['她', '很', '喜欢', '唱歌', '和', '跳舞'],
        pinyinFull: 'Tā hěn xǐhuan chànggē hé tiàowǔ.',
        hint: '她 + 很喜欢 + 唱歌 + 和 + 跳舞',
      },
    ],
    quiz: [
      {
        id: 'q-11-1',
        prompt: 'Từ "裙子" (qúnzi) có nghĩa tiếng Việt là gì?',
        audioText: '裙子',
        options: ['Cái quần', 'Cái váy', 'Cái mũ', 'Đôi giày'],
        correctIndex: 1,
        explanation: 'Đừng nhầm âm Hán-Việt "quần tử": 裙子 là CÁI VÁY, còn 裤子 (kùzi) mới là cái quần!',
      },
      {
        id: 'q-11-2',
        prompt: 'Để nói "đội mũ", ta kết hợp động từ nào với 帽子?',
        options: ['穿帽子', '戴帽子', '拿帽子', '看帽子'],
        correctIndex: 1,
        explanation: 'Phụ kiện vùng đầu, mắt, tay (mũ, kính, đồng hồ) dùng động từ 戴 (dài).',
      },
      {
        id: 'q-11-3',
        prompt: 'Trong các câu sau, câu nào diễn tả thì tiếp diễn "Anh ấy đang nghe nhạc"?',
        options: ['他听了音乐', '他正听音乐呢', '他想听音乐', '他会听音乐'],
        correctIndex: 1,
        explanation: 'Cấu trúc 正 + Động từ + 呢 diễn tả hành động đang diễn ra.',
      },
    ],
  },

  // ===================== BÀI 12 =====================
  {
    id: 'lesson-12',
    number: 12,
    title: 'Thời tiết, 4 mùa & Sự thay đổi 了',
    chineseTitle: '昨天下雪了',
    pinyinTitle: 'Zuótiān xiàxuě le',
    level: 'HSK 1',
    estimatedMinutes: 19,
    summary:
      'Hỏi và miêu tả thời tiết bốn mùa (晴天, 阴天, 下雨, 下雪, 热/冷/凉快/暖和), sử dụng trợ từ ngữ khí 了 báo hiệu sự thay đổi và động từ năng nguyện 会 / 能 / 可以.',
    objectives: [
      'Hỏi thời tiết bằng ...怎么样？ và miêu tả nhiệt độ bốn mùa',
      'Hiểu và dùng đúng trợ từ ngữ khí 了 cuối câu khi tình huống/thời tiết thay đổi',
      'Phân biệt 3 động từ năng nguyện: 会 (biết/sẽ), 能 (có thể - điều kiện), 可以 (được phép)',
    ],
    culturalTip: {
      title: 'Cách dùng 怎么样 (zěnmeyàng) cực đa năng!',
      content:
        'Đặt 怎么样 ở cuối câu để hỏi về tình trạng hoặc xin ý kiến: 今天天气怎么样？ (Thời tiết hôm nay thế nào?), 我们去爬山，怎么样？ (Tụi mình đi leo núi nhé, thấy sao?).',
    },
    vocabIds: [
      'v-tianqi',
      'v-xiayu',
      'v-xiaxue',
      'v-xue-snow',
      'v-yu',
      'v-feng',
      'v-re',
      'v-leng',
      'v-liangkuai',
      'v-nuanhuo',
      'v-qingtian',
      'v-yintian',
      'v-xiatian',
      'v-qiutian',
      'v-dongtian',
      'v-zenme',
      'v-zenmeyang',
      'v-hui',
      'v-neng',
      'v-keyi',
      'v-yidianr',
      'v-feichang',
      'v-youxie',
      'v-san-umbrella',
    ],
    dialogue: [
      {
        speaker: 'An',
        role: 'Du học sinh',
        hanzi: '北京冬天的天气怎么样？冷不冷？',
        pinyin: 'Běijīng dōngtiān de tiānqì zěnmeyàng? Lěng bù lěng?',
        meaning: 'Thời tiết mùa đông ở Bắc Kinh thế nào? Có lạnh không?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '北京冬天有些冷，昨天下雪了！不过屋子里很暖和。',
        pinyin: 'Běijīng dōngtiān yǒuxiē lěng, zuótiān xiàxuě le! Búguò wūzi lǐ hěn nuǎnhuo.',
        meaning: 'Mùa đông Bắc Kinh hơi lạnh, hôm qua tuyết rơi rồi! Nhưng trong nhà rất ấm áp.',
        note: '昨天下雪了: 了 ở cuối câu báo sự việc mới xuất hiện',
      },
      {
        speaker: 'An',
        role: 'Du học sinh',
        hanzi: '明天还会下雪吗？我们能去爬山吗？',
        pinyin: 'Míngtiān hái huì xiàxuě ma? Wǒmen néng qù páshān ma?',
        meaning: 'Ngày mai trời còn có tuyết rơi không? Chúng mình có thể đi leo núi không?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '明天是晴天，不会下雪，我们可以去！记得多穿一点儿衣服。',
        pinyin: 'Míngtiān shì qíngtiān, bú huì xiàxuě, wǒmen kěyǐ qù! Jìde duō chuān yìdiǎnr yīfu.',
        meaning: 'Ngày mai trời nắng đẹp, sẽ không có tuyết đâu, tụi mình đi được! Nhớ mặc thêm chút áo nhé.',
      },
    ],
    grammar: [
      {
        id: 'g-12-le-change',
        title: 'Trợ từ ngữ khí 了 (le) cuối câu chỉ sự thay đổi',
        pattern: [
          { label: 'Chủ ngữ / Thời tiết', chinese: '昨天 / 现在', color: 'indigo' },
          { label: 'Trạng thái mới', chinese: '下雪 / 凉快 / 晴天', color: 'jade' },
          { label: '了', chinese: 'le (đã... rồi)', color: 'vermilion' },
        ],
        explanation:
          'Đặt 了 ở cuối câu để thông báo một sự việc mới xảy ra hoặc một sự thay đổi so với trước đó (trước không tuyết → giờ có tuyết: 下雪了; trước nóng → giờ mát rồi: 凉快了).',
        vietnameseComparison:
          'Giống chữ "rồi" trong tiếng Việt: "Trời mưa rồi!" (下雨了!), "Lạnh rồi!" (冷了!).',
        examples: [
          { hanzi: '昨天下雪了。', pinyin: 'Zuótiān xiàxuě le.', meaning: 'Hôm qua tuyết rơi rồi.' },
          { hanzi: '秋天到了，天气凉快了。', pinyin: 'Qiūtiān dào le, tiānqì liángkuai le.', meaning: 'Mùa thu đến rồi, thời tiết mát mẻ rồi.' },
        ],
      },
      {
        id: 'g-12-modal-verbs',
        title: 'Phân biệt 会 (sẽ/biết), 能 (có thể) và 可以 (được phép)',
        pattern: [
          { label: '会 (huì)', chinese: 'Dự đoán tương lai (sẽ) / Kỹ năng', color: 'vermilion' },
          { label: '能 (néng)', chinese: 'Khả năng / Điều kiện thực tế', color: 'jade' },
          { label: '可以 (kěyǐ)', chinese: 'Xin phép / Đề xuất được phép', color: 'gold' },
        ],
        explanation:
          'Khi dự báo thời tiết ("Ngày mai sẽ mưa") LUÔN dùng 会 (明天会下雨). Khi nói có đủ sức khỏe/thời gian không dùng 能. Khi hỏi xin phép/đồng ý dùng 可以.',
        vietnameseComparison:
          'Chú ý: "Ngày mai sẽ nắng" dùng 会, không dùng 能!',
        examples: [
          { hanzi: '明天下午可能会下雨，带伞吧。', pinyin: 'Míngtiān xiàwǔ kěnéng huì xiàyǔ, dài sǎn ba.', meaning: 'Chiều mai có thể sẽ mưa đấy, mang ô theo nhé.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-12-1',
        vietnamesePrompt: 'Hôm qua tuyết rơi rồi!',
        tokens: ['昨天', '下雪', '了', '！'],
        pinyinFull: 'Zuótiān xiàxuě le!',
        hint: '昨天 + 下雪 + 了',
      },
      {
        id: 'se-12-2',
        vietnamesePrompt: 'Thời tiết hôm nay thế nào?',
        tokens: ['今天', '天气', '怎么样', '？'],
        pinyinFull: 'Jīntiān tiānqì zěnmeyàng?',
        hint: '今天天气 + 怎么样',
      },
    ],
    quiz: [
      {
        id: 'q-12-1',
        prompt: 'Muốn dự báo "Ngày mai sẽ mưa", dùng động từ năng nguyện nào tự nhiên nhất?',
        options: ['明天可以下雨', '明天会下雨', '明天喜欢下雨', '明天在下雨'],
        correctIndex: 1,
        explanation: '会 (huì) dùng để dự đoán khả năng xảy ra trong tương lai ("sẽ").',
      },
      {
        id: 'q-12-2',
        prompt: 'Hai chữ nào mang nghĩa đối lập nhau về nhiệt độ?',
        options: ['热 (nóng) — 冷 (lạnh)', '晴天 (nắng) — 春天 (xuân)', '风 (gió) — 雨 (mưa)', '非常 (rất) — 有些 (hơi)'],
        correctIndex: 0,
        explanation: '热 (rè - nóng, có 4 chấm hỏa 灬) đối lập với 冷 (lěng - lạnh, có 2 chấm băng 冫).',
      },
      {
        id: 'q-12-3',
        prompt: 'Từ "凉快" (liángkuai) miêu tả thời tiết như thế nào?',
        audioText: '凉快',
        options: ['Nóng bức', 'Lạnh buốt', 'Mát mẻ dễ chịu', 'Mưa to gió lớn'],
        correctIndex: 2,
        explanation: '凉快 = mát mẻ (thường dùng cho mùa thu hoặc sau cơn mưa).',
      },
    ],
  },

  // ===================== BÀI 13 =====================
  {
    id: 'lesson-13',
    number: 13,
    title: 'Ẩm thực, Đồ uống & Gọi món',
    chineseTitle: '请给我一杯茶。',
    pinyinTitle: 'Qǐng gěi wǒ yì bēi chá.',
    level: 'HSK 1',
    estimatedMinutes: 17,
    summary:
      'Gọi đồ ăn thức uống lịch sự với câu cầu khiến "请给我...", thành thạo bộ lượng từ ẩm thực (杯, 碗, 盘, 瓶) và phân biệt cách dùng 想 vs 要.',
    objectives: [
      'Đặt món ăn và đồ uống lịch sự bằng 请给我 + Số lượng + Món ăn',
      'Dùng đúng 4 lượng từ ẩm thực: 杯 (cốc), 碗 (bát), 盘 (đĩa), 瓶 (chai)',
      'Phân biệt sắc thái 想 (muốn nhẹ nhàng) và 要 (muốn/gọi dứt khoát) và cách phủ định',
    ],
    culturalTip: {
      title: 'Cách gọi món lịch sự và tự nhiên tại quán ăn Trung Quốc',
      content:
        'Dùng "请给我一杯茶" (Làm ơn cho tôi một tách trà) hoặc "我要一碗面条" (Cho tôi một bát mì) đều chuẩn xác. Lưu ý biến điệu của 一: đứng trước 杯 (bēi - thanh 1) và 碗 (wǎn - thanh 3) đọc là yì; còn đứng trước thanh 4 đọc là yí!',
    },
    vocabIds: [
      'v-qing',
      'v-chi',
      'v-he',
      'v-xiang',
      'v-yao',
      'v-bei',
      'v-wan-bowl',
      'v-pan',
      'v-ping',
      'v-cha',
      'v-shui',
      'v-niunai',
      'v-guozhi',
      'v-mifan',
      'v-miantiao',
      'v-jiaozi',
      'v-baozi',
      'v-mianbao',
      'v-jidan',
      'v-cai',
    ],
    dialogue: [
      {
        speaker: 'Nhân viên',
        role: 'Quán ăn',
        hanzi: '欢迎光临！请问您想吃点儿什么？',
        pinyin: 'Huānyíng guānglín! Qǐngwèn nín xiǎng chī diǎnr shénme?',
        meaning: 'Hoan nghênh quý khách! Xin hỏi quý khách muốn dùng chút gì ạ?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Thực khách',
        hanzi: '我要一碗牛肉面条和一盘饺子。',
        pinyin: 'Wǒ yào yì wǎn niúròu miàntiáo hé yì pán jiǎozi.',
        meaning: 'Cho tôi một bát mì thịt bò và một đĩa sủi cảo.',
      },
      {
        speaker: 'Nhân viên',
        role: 'Quán ăn',
        hanzi: '好的。您喝什么？水、牛奶还是果汁？',
        pinyin: 'Hǎo de. Nín hē shénme? Shuǐ, niúnǎi háishi guǒzhī?',
        meaning: 'Vâng ạ. Quý khách uống gì ạ? Nước lọc, sữa hay nước hoa quả?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Thực khách',
        hanzi: '都不喝，请给我一杯热茶，谢谢！',
        pinyin: 'Dōu bù hē, qǐng gěi wǒ yì bēi rè chá, xièxie!',
        meaning: 'Đều không uống đâu, làm ơn cho tôi một tách trà nóng, cảm ơn!',
      },
    ],
    grammar: [
      {
        id: 'g-13-qing-gei',
        title: 'Câu cầu khiến lịch sự: 请给我 + Số + Lượng từ + Danh từ',
        pattern: [
          { label: '请', chinese: 'qǐng (làm ơn)', color: 'gold' },
          { label: '给我', chinese: 'gěi wǒ (cho tôi)', color: 'vermilion' },
          { label: 'Số + Lượng từ', chinese: '一杯 / 一碗', color: 'indigo' },
          { label: 'Đồ ăn/uống', chinese: '茶 / 米饭', color: 'jade' },
        ],
        explanation:
          'Cấu trúc chuẩn nhất khi gọi đồ hoặc nhờ lấy giúp một vật gì đó. Nhớ thay đúng lượng từ: 杯 (ly/tách), 碗 (bát), 盘 (đĩa), 瓶 (chai).',
        vietnameseComparison:
          'Rất thuận với tiếng Việt: "Làm ơn cho tôi một ly trà" → 请给我一杯茶.',
        examples: [
          { hanzi: '请给我一瓶水。', pinyin: 'Qǐng gěi wǒ yì píng shuǐ.', meaning: 'Làm ơn cho tôi một chai nước.' },
          { hanzi: '请给我两碗米饭。', pinyin: 'Qǐng gěi wǒ liǎng wǎn mǐfàn.', meaning: 'Làm ơn cho tôi hai bát cơm trắng.' },
        ],
      },
      {
        id: 'g-13-xiang-yao',
        title: 'Phân biệt 想 (xiǎng) và 要 (yào) khi gọi món',
        pattern: [
          { label: '想 (muốn nhẹ)', chinese: '我想喝茶', color: 'indigo' },
          { label: '要 (lấy/muốn)', chinese: '我要一杯茶', color: 'vermilion' },
          { label: 'Phủ định "không muốn"', chinese: '不想 (bù xiǎng)', color: 'jade' },
        ],
        explanation:
          '想 bày tỏ ý muốn nhẹ nhàng trong suy nghĩ ("tôi muốn ăn..."). 要 thể hiện ý định rõ ràng, dứt khoát dùng ngay khi gọi món ("cho tôi lấy..."). Đặc biệt: phủ định "không muốn" dùng 不想, vì 不要 mang nghĩa ngăn cản ("Đừng!")!',
        vietnameseComparison:
          'Lưu ý tránh nhầm: "Tôi không muốn ăn bánh bao" nói 我不想吃包子, nếu nói 我不要吃 thì nghe khá gắt hoặc thành "đừng ăn"!',
        examples: [
          { hanzi: '早饭我想吃两个鸡蛋和一杯牛奶。', pinyin: 'Zǎofàn wǒ xiǎng chī liǎng gè jīdàn hé yì bēi niúnǎi.', meaning: 'Bữa sáng tôi muốn ăn hai quả trứng gà và uống một ly sữa.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-13-1',
        vietnamesePrompt: 'Làm ơn cho tôi một tách trà.',
        tokens: ['请', '给', '我', '一杯', '茶', '。'],
        pinyinFull: 'Qǐng gěi wǒ yì bēi chá.',
        hint: '请 + 给 + 我 + 一杯 + 茶',
      },
      {
        id: 'se-13-2',
        vietnamesePrompt: 'Tôi muốn ăn một bát mì sợi.',
        tokens: ['我', '想', '吃', '一碗', '面条'],
        pinyinFull: 'Wǒ xiǎng chī yì wǎn miàntiáo.',
        hint: '我 + 想吃 + 一碗 + 面条',
      },
    ],
    quiz: [
      {
        id: 'q-13-1',
        prompt: 'Lượng từ nào đi với "米饭" (cơm) hoặc "面条" (mì)?',
        options: ['杯 (bēi)', '碗 (wǎn)', '瓶 (píng)', '本 (běn)'],
        correctIndex: 1,
        explanation: 'Cơm và mì đựng trong bát/tô nên dùng 碗 (wǎn): 一碗米饭, 一碗面条.',
      },
      {
        id: 'q-13-2',
        prompt: 'Để nói "Tôi không muốn uống sữa" một cách tự nhiên, chọn câu nào?',
        options: ['我不要喝牛奶', '我不想喝牛奶', '我没想喝牛奶', '我不喝想牛奶'],
        correctIndex: 1,
        explanation: 'Phủ định ý muốn dùng 不想 (bù xiǎng); 不要 thường mang nghĩa "đừng / không được".',
      },
      {
        id: 'q-13-3',
        prompt: 'Đĩa sủi cảo nói như thế nào?',
        audioText: '一盘饺子',
        options: ['一杯饺子', '一瓶饺子', '一盘饺子', '一本饺子'],
        correctIndex: 2,
        explanation: '盘 (pán) là lượng từ cho món ăn bày trên đĩa: 一盘饺子.',
      },
    ],
  },

  // ===================== BÀI 14 =====================
  {
    id: 'lesson-14',
    number: 14,
    title: 'Việc đã làm (V + 了), Giải trí & Thể thao',
    chineseTitle: '我看了一个电影',
    pinyinTitle: 'Wǒ kàn le yí gè diànyǐng',
    level: 'HSK 1',
    estimatedMinutes: 22,
    summary:
      'Làm chủ trợ từ động thái 了 (V + 了 + Số lượng + Tân ngữ) để kể việc đã hoàn thành, phân biệt phủ định 没 + V (bỏ 了), cặp phó từ 就 vs 才 và từ vựng giải trí - thể thao.',
    objectives: [
      'Đặt đúng vị trí trợ từ động thái 了 ngay sau động từ khi có số lượng cụ thể',
      'Phủ định việc đã qua bằng 没 + Động từ (tuyệt đối bỏ 了)',
      'Phân biệt 就 (sớm/nhanh) vs 才 (muộn/chậm) và động từ thể thao 打 vs 踢',
    ],
    culturalTip: {
      title: 'Hai lỗi sai phổ biến nhất khi dùng 了 ở quá khứ!',
      content:
        'Lỗi 1: Nếu tân ngữ có số lượng (1 bộ phim, 3 quả táo), 了 đứng SAU động từ: 看了一个电影 (KHÔNG nói 看一个电影了 nếu chưa hết câu). Lỗi 2: Khi phủ định quá khứ bằng 没, BẮT BUỘC bỏ 了: 我昨天没看电影 (KHÔNG nói 没看了)!',
    },
    vocabIds: [
      'v-kan',
      'v-dianying',
      'v-dianyingyuan',
      'v-piao',
      'v-dianshi',
      'v-diannao',
      'v-wang-net',
      'v-shangwang',
      'v-yijing',
      'v-hai',
      'v-jiu-adv',
      'v-cai-just',
      'v-mei-not',
      'v-zuo-do',
      'v-da-play',
      'v-lanqiu',
      'v-zuqiu',
      'v-pingpangqiu',
      'v-ti',
      'v-youyong',
      'v-paobu',
      'v-pa',
      'v-shan',
      'v-haokan',
      'v-haoting',
      'v-youyisi',
      'v-ci-times',
      'v-wanr',
    ],
    dialogue: [
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '你昨天晚上做什么了？去踢足球了吗？',
        pinyin: 'Nǐ zuótiān wǎnshang zuò shénme le? Qù tī zúqiú le ma?',
        meaning: 'Tối hôm qua bạn làm gì thế? Có đi đá bóng không?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '我没去踢足球，我和朋友去电影院看了一个电影。',
        pinyin: 'Wǒ méi qù tī zúqiú, wǒ hé péngyou qù diànyǐngyuàn kàn le yí gè diànyǐng.',
        meaning: 'Mình không đi đá bóng, mình với bạn đi rạp xem một bộ phim.',
        note: 'Phủ định quá khứ: 没去 (bỏ 了); Khẳng định có số lượng: 看了一个电影',
      },
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '那个电影好看吗？你几点回家的？',
        pinyin: 'Nàge diànyǐng hǎokàn ma? Nǐ jǐ diǎn huí jiā de?',
        meaning: 'Bộ phim đó có hay không? Mấy giờ bạn về nhà thế?',
      },
      {
        speaker: 'Lý Văn',
        role: 'Sinh viên',
        hanzi: '非常有意思，我都看了两次了！我们晚上十一点才回家。',
        pinyin: 'Fēicháng yǒuyìsi, wǒ dōu kàn le liǎng cì le! Wǒmen wǎnshang shíyī diǎn cái huí jiā.',
        meaning: 'Rất thú vị, mình xem những hai lần rồi đấy! 11 giờ tối tụi mình mới về nhà.',
      },
    ],
    grammar: [
      {
        id: 'g-14-v-le-obj',
        title: 'Trợ từ động thái 了: Động từ + 了 + Số lượng + Tân ngữ',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: 'Động từ + 了', chinese: '看了 / 买了', color: 'vermilion' },
          { label: 'Số + Lượng từ', chinese: '一个 / 三斤', color: 'gold' },
          { label: 'Tân ngữ', chinese: '电影 / 苹果', color: 'jade' },
        ],
        explanation:
          'Khi hành động đã hoàn thành đi kèm tân ngữ có định lượng cụ thể, 了 kẹp ngay sau Động từ. Phủ định dùng 没(有) + Động từ (bỏ 了).',
        vietnameseComparison:
          'Khác tiếng Việt hay đặt "rồi" ở cuối câu; tiếng Trung đặt 了 ngay sau động từ khi có số lượng (看了一个电影).',
        examples: [
          { hanzi: '我看了一个电影。', pinyin: 'Wǒ kàn le yí gè diànyǐng.', meaning: 'Tôi đã xem một bộ phim.' },
          { hanzi: '我昨天没看电影。', pinyin: 'Wǒ zuótiān méi kàn diànyǐng.', meaning: 'Hôm qua tôi đã không xem phim.' },
        ],
      },
      {
        id: 'g-14-jiu-cai',
        title: 'Phân biệt 就 (sớm/nhanh) và 才 (muộn/chậm) + Động từ thể thao',
        pattern: [
          { label: 'Sớm/Nhanh', chinese: '八点就到了', color: 'jade' },
          { label: 'Muộn/Chậm', chinese: '十点才回家', color: 'vermilion' },
        ],
        explanation:
          '就 diễn tả hành động xảy ra sớm hoặc nhanh hơn mong đợi (thường có 了). 才 diễn tả hành động xảy ra muộn hoặc lâu mới xong (KHÔNG dùng 了 cuối câu). Ngoài ra, thể thao dùng tay dùng 打 (打篮球), dùng chân dùng 踢 (踢足球).',
        vietnameseComparison:
          'Giống tiếng Việt: "8 giờ ĐÃ đến rồi" (就) vs "10 giờ MỚI về" (才).',
        examples: [
          { hanzi: '他早上六点就起床了。', pinyin: 'Tā zǎoshang liù diǎn jiù qǐchuáng le.', meaning: '6 giờ sáng anh ấy đã dậy rồi.' },
          { hanzi: '哥哥喜欢打篮球，弟弟喜欢踢足球。', pinyin: 'Gēge xǐhuan dǎ lánqiú, dìdi xǐhuan tī zúqiú.', meaning: 'Anh trai thích chơi bóng rổ, em trai thích đá bóng.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-14-1',
        vietnamesePrompt: 'Tôi đã xem một bộ phim.',
        tokens: ['我', '看了', '一个', '电影'],
        pinyinFull: 'Wǒ kàn le yí gè diànyǐng.',
        hint: '我 + 看了 + 一个 + 电影',
      },
      {
        id: 'se-14-2',
        vietnamesePrompt: 'Hôm qua tôi đã không đi bơi.',
        tokens: ['我', '昨天', '没', '去', '游泳'],
        pinyinFull: 'Wǒ zuótiān méi qù yóuyǒng.',
        hint: 'Phủ định quá khứ dùng 没, KHÔNG dùng 了',
      },
    ],
    quiz: [
      {
        id: 'q-14-1',
        prompt: 'Phủ định của "我昨天买了一张电影票" là câu nào?',
        options: ['我昨天没买了一张电影票', '我昨天不买电影票', '我昨天没买电影票', '我昨天没有买了电影票'],
        correctIndex: 2,
        explanation: 'Phủ định hành động quá khứ dùng 没 + Động từ và BỎ chữ 了.',
      },
      {
        id: 'q-14-2',
        prompt: 'Môn thể thao nào đi với động từ 踢 (tī)?',
        options: ['篮球 (bóng rổ)', '乒乓球 (bóng bàn)', '足球 (bóng đá)', '游泳 (bơi lội)'],
        correctIndex: 2,
        explanation: '踢 (bộ ⻊ chân) dùng cho 踢足球 (đá bóng); bóng rổ và bóng bàn dùng 打.',
      },
      {
        id: 'q-14-3',
        prompt: 'Điền đúng: "电影八点开始，他八点半___到，太晚了！"',
        options: ['就', '才', '已经', '还'],
        correctIndex: 1,
        explanation: 'Đến muộn hơn giờ bắt đầu nên dùng 才 (mới đến).',
      },
    ],
  },

  // ===================== BÀI 15 =====================
  {
    id: 'lesson-15',
    number: 15,
    title: 'Giao thông, Sân bay & Lời chúc',
    chineseTitle: '大兴机场见！',
    pinyinTitle: 'Dàxīng Jīchǎng jiàn!',
    level: 'HSK 1',
    estimatedMinutes: 18,
    summary:
      'Tổng kết New HSK 1 với chủ đề di chuyển, sân bay và đưa tiễn: phân biệt động từ phương tiện (坐 / 骑 / 开 / 走), hẹn gặp "...见！" và gửi lời chúc tốt đẹp (祝你...).',
    objectives: [
      'Chọn đúng động từ cho từng phương tiện: 坐 (tàu/xe/máy bay), 骑 (xe đạp), 开 (lái ô tô), 走 (đi bộ)',
      'Đặt câu hẹn gặp tự nhiên: [Địa điểm / Thời gian] + 见！ (大兴机场见！)',
      'Sử dụng thành thạo mẫu câu chúc mừng & tiễn biệt: 祝你一路平安 / 快乐 / 顺利！',
    ],
    culturalTip: {
      title: 'Sân bay Đại Hưng Bắc Kinh (大兴机场) & Văn hóa tiễn bạn',
      content:
        'Sân bay Quốc tế Đại Hưng (Dàxīng Jīchǎng) là biểu tượng hàng không hiện đại hình sao biển khổng lồ tại Bắc Kinh. Khi tiễn bạn ra sân bay, người Trung Quốc thường chúc "一路平安！" (Thượng lộ bình an!) hoặc "到了告诉我！" (Tới nơi thì báo mình nhé!).',
    },
    vocabIds: [
      'v-zuo',
      'v-jichang',
      'v-feiji',
      'v-huoche',
      'v-chuzuche',
      'v-gongjiaoche',
      'v-qiche',
      'v-zixingche',
      'v-qi-ride',
      'v-kai',
      'v-zou',
      'v-chufa',
      'v-dao',
      'v-jian',
      'v-zhu',
      'v-kuaile',
      'v-shunli',
      'v-pingan',
      'v-huanying',
      'v-beijing',
    ],
    dialogue: [
      {
        speaker: 'Lý Văn',
        role: 'Bạn người Bắc Kinh',
        hanzi: '阿明，你明天几点出发？怎么去大兴机场？',
        pinyin: 'Āmíng, nǐ míngtiān jǐ diǎn chūfā? Zěnme qù Dàxīng Jīchǎng?',
        meaning: 'A Minh ơi, ngày mai mấy giờ bạn xuất phát? Bạn đi sân bay Đại Hưng bằng gì thế?',
      },
      {
        speaker: 'A Minh',
        role: 'Du học sinh',
        hanzi: '我早上七点出发，坐出租车去机场。',
        pinyin: 'Wǒ zǎoshang qī diǎn chūfā, zuò chūzūchē qù jīchǎng.',
        meaning: 'Mình xuất phát lúc 7 giờ sáng, đi taxi ra sân bay.',
        note: 'Phương tiện (坐出租车) đứng TRƯỚC điểm đến (去机场)',
      },
      {
        speaker: 'Lý Văn',
        role: 'Bạn người Bắc Kinh',
        hanzi: '好的，我也开车去送你。明天早上八点，大兴机场见！',
        pinyin: 'Hǎo de, wǒ yě kāichē qù sòng nǐ. Míngtiān zǎoshang bā diǎn, Dàxīng Jīchǎng jiàn!',
        meaning: 'Được rồi, mình cũng lái xe ra tiễn bạn. 8 giờ sáng mai, gặp ở sân bay Đại Hưng nhé!',
      },
      {
        speaker: 'A Minh',
        role: 'Du học sinh',
        hanzi: '太谢谢你了！也欢迎你以后来河内玩儿，祝你工作顺利！',
        pinyin: 'Tài xièxie nǐ le! Yě huānyíng nǐ yǐhòu lái Hénèi wánr, zhù nǐ gōngzuò shùnlì!',
        meaning: 'Cảm ơn bạn nhiều lắm! Cũng chào mừng bạn sau này đến Hà Nội chơi, chúc bạn công việc thuận lợi!',
      },
      {
        speaker: 'Lý Văn',
        role: 'Bạn người Bắc Kinh',
        hanzi: '谢谢！祝你一路平安，周末快乐！',
        pinyin: 'Xièxie! Zhù nǐ yílù píng’ān, zhōumò kuàilè!',
        meaning: 'Cảm ơn! Chúc bạn thượng lộ bình an, cuối tuần vui vẻ!',
      },
    ],
    grammar: [
      {
        id: 'g-15-transport',
        title: 'Phương tiện di chuyển: 坐 / 骑 / 开 + Phương tiện + 去 + Nơi chốn',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: 'Động từ + Xe', chinese: '坐飞机 / 骑自行车 / 开汽车', color: 'vermilion' },
          { label: '去 / 来 + Nơi', chinese: '去北京 / 去机场', color: 'jade' },
        ],
        explanation:
          'Phương thức đi lại luôn đứng TRƯỚC "去/来 + Địa điểm". Phân biệt động từ: 坐 (ngồi xe khách, taxi, tàu, máy bay), 骑 (đạp xe đạp/xe máy), 开 (tự lái ô tô), 走 (đi bộ).',
        vietnameseComparison:
          'Ngược với tiếng Việt! Tiếng Việt: "Đi Bắc Kinh bằng máy bay" → Tiếng Trung: 坐飞机去北京 (Ngồi máy bay đi Bắc Kinh).',
        examples: [
          { hanzi: '我坐飞机去北京。', pinyin: 'Wǒ zuò fēijī qù Běijīng.', meaning: 'Tôi đi máy bay đến Bắc Kinh.' },
          { hanzi: '她每天骑自行车去学校。', pinyin: 'Tā měitiān qí zìxíngchē qù xuéxiào.', meaning: 'Mỗi ngày cô ấy đạp xe đạp đến trường.' },
        ],
      },
      {
        id: 'g-15-jian-zhu',
        title: 'Lời hẹn "...见！" và lời chúc "祝 + Ai + Lời chúc"',
        pattern: [
          { label: 'Hẹn gặp', chinese: '[Địa điểm / Thời gian] + 见！', color: 'gold' },
          { label: 'Lời chúc', chinese: '祝 + 你 / 大家 + 快乐 / 顺利', color: 'vermilion' },
        ],
        explanation:
          'Đặt thời gian hoặc địa điểm hẹn ngay trước 见 (gặp): 明天见, 大兴机场见. Để chúc ai, dùng 祝 + Người được chúc + Cụm từ tốt đẹp.',
        vietnameseComparison:
          'Rất gần tiếng Việt: "Chúc bạn sinh nhật vui vẻ" = 祝你生日快乐!',
        examples: [
          { hanzi: '大兴机场见！', pinyin: 'Dàxīng Jīchǎng jiàn!', meaning: 'Hẹn gặp ở sân bay Đại Hưng!' },
          { hanzi: '祝你一路平安！', pinyin: 'Zhù nǐ yílù píng’ān!', meaning: 'Chúc bạn thượng lộ bình an!' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-15-1',
        vietnamesePrompt: 'Tôi đi máy bay đến Bắc Kinh.',
        tokens: ['我', '坐', '飞机', '去', '北京'],
        pinyinFull: 'Wǒ zuò fēijī qù Běijīng.',
        hint: 'Phương tiện (坐飞机) đặt TRƯỚC 去北京',
      },
      {
        id: 'se-15-2',
        vietnamesePrompt: 'Chúc bạn thượng lộ bình an!',
        tokens: ['祝', '你', '一路', '平安', '！'],
        pinyinFull: 'Zhù nǐ yílù píng’ān!',
        hint: '祝 + 你 + 一路平安',
      },
    ],
    quiz: [
      {
        id: 'q-15-1',
        prompt: 'Đi xe đạp đến trường phải dùng động từ nào trước "自行车"?',
        options: ['坐自行车', '骑自行车', '开自行车', '走自行车'],
        correctIndex: 1,
        explanation: 'Xe đạp, xe máy (ngồi vắt chân) dùng động từ 骑 (qí).',
      },
      {
        id: 'q-15-2',
        prompt: 'Câu nào dịch ĐÚNG "Tôi đi tàu hỏa về nhà"?',
        options: ['我回家坐火车', '我坐火车回家', '我坐去火车回家', '我骑火车回家'],
        correctIndex: 1,
        explanation: 'Phương tiện (坐火车) luôn đặt trước hành động đích (回家).',
      },
      {
        id: 'q-15-3',
        prompt: 'Cụm từ "大兴机场见！" có nghĩa là gì?',
        audioText: '大兴机场见',
        options: ['Đi sân bay Đại Hưng bằng taxi', 'Hẹn gặp ở sân bay Đại Hưng!', 'Sân bay Đại Hưng rất lớn', 'Tôi đã đến sân bay Đại Hưng'],
        correctIndex: 1,
        explanation: '[Địa điểm] + 见！ là mẫu câu hẹn gặp tại địa điểm đó.',
      },
    ],
  },
];

