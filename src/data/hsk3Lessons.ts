import type { Lesson } from '../types/learning';

export const HSK3_LESSONS: Lesson[] = [
  // ===================== BÀI 28 =====================
  {
    id: 'lesson-28',
    number: 28,
    title: 'Cuộc sống công sở & Thói quen học tập',
    chineseTitle: '养成好习惯，汉语进步快',
    pinyinTitle: 'Yǎngchéng hǎo xíguàn, Hànyǔ jìnbù kuài',
    level: 'HSK 3',
    estimatedMinutes: 24,
    summary:
      'Mở đầu trình độ HSK 3 với chủ đề môi trường công sở (办公室, 经理, 会议, 加班, 工资) và bí quyết xây dựng thói quen học tiếng Trung bền bỉ (习惯, 坚持, 进步, 提高, 方法).',
    objectives: [
      'Nắm vững từ vựng công sở và trao đổi về phương pháp học tập hiệu quả',
      'Sử dụng linh hoạt 习惯 vừa làm danh từ (好习惯) vừa làm động từ (习惯了...)',
      'Trình bày quan điểm tự nhiên với 我觉得 và khích lệ sự tiến bộ (进步很大, 提高水平)',
    ],
    culturalTip: {
      title: 'Cách xưng hô nơi công sở Trung Quốc',
      content:
        'Ở công ty Trung Quốc, nhân viên gọi cấp trên bằng [Họ] + Chức vụ: 王经理 (Giám đốc Vương), 张老师 (Thầy/Chuyên gia Trương). Với đồng nghiệp ngang hàng thân thiết có thể gọi 小 + [Họ] (cho người trẻ) hoặc 老 + [Họ] (cho đồng nghiệp lớn tuổi hơn).',
    },
    vocabIds: [
      'v-xiguan',
      'v-bangzhu',
      'v-jianchi',
      'v-jinbu',
      'v-juede',
      'v-tigao',
      'v-huiyi',
      'v-jingli',
      'v-bangongshi',
      'v-jiaban',
      'v-gongzi',
      'v-fangfa',
      'v-shengci',
      'v-jixu',
    ],
    dialogue: [
      {
        speaker: 'Giám đốc Vương',
        role: '经理',
        hanzi: '阿明，今天在办公室开会的时候，你觉得大家的方法怎么样？',
        pinyin: 'Āmíng, jīntiān zài bàngōngshì kāihuì de shíhou, nǐ juéde dàjiā de fāngfǎ zěnmeyàng?',
        meaning: 'A Minh, lúc họp trong văn phòng hôm nay, cậu thấy phương án của mọi người thế nào?',
      },
      {
        speaker: 'A Minh',
        role: 'Nhân viên',
        hanzi: '王经理，我觉得新方法非常有效！谢谢您一直帮助我提高工作能力。',
        pinyin: 'Wáng jīnglǐ, wǒ juéde xīn fāngfǎ fēicháng yǒuxiào! Xièxie nín yìzhí bāngzhù wǒ tígāo gōngzuò nénglì.',
        meaning: 'Thưa Giám đốc Vương, em thấy phương pháp mới rất hiệu quả ạ! Cảm ơn anh luôn giúp em nâng cao năng lực làm việc.',
      },
      {
        speaker: 'Giám đốc Vương',
        role: '经理',
        hanzi: '你最近的汉语也进步很大！平时工作有时候要加班，你是怎么坚持学习的？',
        pinyin: 'Nǐ zuìjìn de Hànyǔ yě jìnbù hěn dà! Píngshí gōngzuò yǒushíhou yào jiābān, nǐ shì zěnme jiānchí xuéxí de?',
        meaning: 'Gần đây tiếng Hán của cậu cũng tiến bộ rất nhiều! Bình thường công việc đôi khi phải tăng ca, cậu kiên trì học bằng cách nào thế?',
        note: '进步很大 (tiến bộ rất nhiều) — không nói 进步很多!',
      },
      {
        speaker: 'A Minh',
        role: 'Nhân viên',
        hanzi: '我已经习惯每天早上背十个生词了，只要坚持下去，以后一定会继续进步！',
        pinyin: 'Wǒ yǐjīng xíguàn měitiān zǎoshang bèi shí gè shēngcí le, zhǐyào jiānchí xiàqù, yǐhòu yídìng huì jìxù jìnbù!',
        meaning: 'Em đã quen mỗi sáng học thuộc 10 từ mới rồi, chỉ cần kiên trì tiếp tục thì sau này nhất định sẽ tiến bộ hơn nữa ạ!',
      },
    ],
    grammar: [
      {
        id: 'g-28-xiguan',
        title: 'Cách dùng hai vai trò của 习惯 (xíguàn — thói quen / quen với)',
        pattern: [
          { label: 'Danh từ', chinese: '好习惯 / 学习习惯', color: 'indigo' },
          { label: 'Động từ', chinese: '习惯 + Động từ / Danh từ + 了', color: 'vermilion' },
        ],
        explanation:
          'Khi làm danh từ, 习惯 đi với lượng từ 个 hoặc tính từ 好/坏. Khi làm động từ, 习惯 đứng trước cụm động từ hoặc danh từ để nói đã quen với điều gì.',
        vietnameseComparison: 'Chú ý: KHÔNG nói "我很习惯" một cách gượng gạo; nói tự nhiên là 我已经习惯了 hoặc 很习惯这儿的生活.',
        examples: [
          { hanzi: '每天复习生词是一个好习惯。', pinyin: 'Měitiān fùxí shēngcí shì yí gè hǎo xíguàn.', meaning: 'Mỗi ngày ôn lại từ mới là một thói quen tốt.' },
          { hanzi: '我已经习惯早睡早起了。', pinyin: 'Wǒ yǐjīng xíguàn zǎo shuì zǎo qǐ le.', meaning: 'Tôi đã quen ngủ sớm dậy sớm rồi.' },
        ],
      },
      {
        id: 'g-28-jinbu-tigao',
        title: 'Phân biệt 进步 (tự tiến bộ) và 提高 (nâng cao)',
        pattern: [
          { label: '进步 (nội động từ)', chinese: '汉语进步很大 / 进步很快', color: 'jade' },
          { label: '提高 (ngoại động từ)', chinese: '提高 + 汉语水平 / 能力', color: 'vermilion' },
        ],
        explanation:
          '进步 không mang tân ngữ trực tiếp phía sau và thường đi với 很大 / 很快 (không dùng 很进步). 提高 mang tân ngữ trực tiếp (nâng cao cái gì đó).',
        vietnameseComparison: 'Sai hay gặp: "我很进步" ✗ → Đúng: "我进步很大" ✓ hoặc "我的中文水平提高了" ✓.',
        examples: [
          { hanzi: '多练习口语能帮助我们提高汉语水平。', pinyin: 'Duō liànxí kǒuyǔ néng bāngzhù wǒmen tígāo Hànyǔ shuǐpíng.', meaning: 'Luyện nói nhiều có thể giúp chúng ta nâng cao trình độ tiếng Hán.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-28-1',
        vietnamesePrompt: 'Tôi đã quen với việc mỗi sáng học thuộc từ mới rồi.',
        tokens: ['我', '已经', '习惯', '每天早上', '记生词了'],
        pinyinFull: 'Wǒ yǐjīng xíguàn měitiān zǎoshang jì shēngcí le.',
        hint: '我 + 已经 + 习惯 + 每天早上记生词了',
      },
      {
        id: 'se-28-2',
        vietnamesePrompt: 'Gần đây tiếng Hán của bạn tiến bộ rất nhiều.',
        tokens: ['你最近的', '汉语', '进步', '很', '大'],
        pinyinFull: 'Nǐ zuìjìn de Hànyǔ jìnbù hěn dà.',
        hint: 'Dùng 进步 + 很大 (không dùng 很进步)',
      },
    ],
    quiz: [
      {
        id: 'q-28-1',
        prompt: 'Câu nào sau đây ĐÚNG chuẩn tiếng Trung?',
        options: ['我的中文很进步。', '我的中文进步很大。', '我进步了中文水平。', '我提高很大。'],
        correctIndex: 1,
        explanation: '进步 là động từ không mang tân ngữ, kết hợp với 很大 / 很快; còn 提高 mới mang tân ngữ (提高水平).',
      },
      {
        id: 'q-28-2',
        prompt: 'Nghe và chọn nghề nghiệp/chức vụ xuất hiện trong câu:',
        audioText: '王经理去上海出差了，今天不在办公室。',
        options: ['Giáo viên Vương', 'Giám đốc Vương', 'Bác sĩ Vương', 'Phục vụ Vương'],
        correctIndex: 1,
        explanation: '经理 (jīnglǐ) = giám đốc, quản lý.',
      },
      {
        id: 'q-28-3',
        prompt: 'Từ nào có nghĩa là "tăng ca / làm thêm giờ"?',
        options: ['开会', '加班', '工资', '方法'],
        correctIndex: 1,
        explanation: '加班 (jiābān) = tăng ca; 工资 = tiền lương; 会议 = cuộc họp.',
      },
    ],
  },

  // ===================== BÀI 29 =====================
  {
    id: 'lesson-29',
    number: 29,
    title: 'Xu hướng thay đổi',
    chineseTitle: '城市的变化越来越大',
    pinyinTitle: 'Chéngshì de biànhuà yuèláiyuè dà',
    level: 'HSK 3',
    estimatedMinutes: 22,
    summary:
      'Miêu tả sự phát triển của đô thị, giao thông, môi trường (变化, 环境, 方便, 城市, 发展, 污染, 绿化) bằng cấu trúc tăng tiến 越来越... và 越...越....',
    objectives: [
      'Phân biệt và sử dụng chuẩn xác 越来越 + Adj/V tâm lý (KHÔNG thêm 很!)',
      'Sử dụng cặp tương quan 越 A 越 B (Càng A càng B): 越学越有意思',
      'Bàn luận tự nhiên về sự thay đổi của cuộc sống, môi trường và giao thông đô thị',
    ],
    culturalTip: {
      title: 'Tốc độ đô thị hóa và tàu điện tại Trung Quốc',
      content:
        'Trong hai thập kỷ qua, mạng lưới tàu điện ngầm (地铁) và tàu cao tốc (高铁) ở các thành phố Trung Quốc phát triển cực nhanh, khiến cụm từ "生活越来越方便" (Cuộc sống càng ngày càng tiện lợi) trở thành câu nói cửa miệng của nhiều người.',
    },
    vocabIds: [
      'v-yuelaiyue',
      'v-bianhua',
      'v-huanjing',
      'v-fangbian',
      'v-chengshi',
      'v-fazhan',
      'v-jiaotong',
      'v-renkou',
      'v-wuran',
      'v-lvhua',
      'v-shushi',
      'v-shenghuo',
      'v-yue-yue',
      'v-xianjin',
    ],
    dialogue: [
      {
        speaker: 'Linh',
        role: 'Du học sinh',
        hanzi: '我三年没来北京了，感觉这座城市的变化真大啊！',
        pinyin: 'Wǒ sān nián méi lái Běijīng le, gǎnjué zhè zuò chéngshì de biànhuà zhēn dà a!',
        meaning: 'Mình ba năm chưa tới Bắc Kinh rồi, cảm giác thành phố này thay đổi thật lớn quá!',
      },
      {
        speaker: 'Lý Văn',
        role: 'Bạn địa phương',
        hanzi: '是啊，这几年城市发展得很快，地铁也越来越多，交通越来越方便了！',
        pinyin: 'Shì a, zhè jǐ nián chéngshì fāzhǎn de hěn kuài, dìtiě yě yuèláiyuè duō, jiāotōng yuèláiyuè fāngbiàn le!',
        meaning: 'Đúng vậy, mấy năm nay thành phố phát triển rất nhanh, tàu điện ngầm cũng ngày càng nhiều, giao thông ngày càng tiện lợi rồi!',
        note: '越来越 + Tính từ (không bao giờ chèn 很 ở giữa!)',
      },
      {
        speaker: 'Linh',
        role: 'Du học sinh',
        hanzi: '而且我发现公园的绿化做得真好，空气污染少了，环境越来越舒适。',
        pinyin: 'Érqiě wǒ fāxiàn gōngyuán de lǜhuà zuò de zhēn hǎo, kōngqì wūrǎn shǎo le, huánjìng yuèláiyuè shūshì.',
        meaning: 'Hơn nữa mình thấy cây xanh ở công viên làm rất tốt, ô nhiễm không khí giảm đi, môi trường ngày càng dễ chịu.',
      },
      {
        speaker: 'Lý Văn',
        role: 'Bạn địa phương',
        hanzi: '对，大家越来越注意保护环境，所以生活越过越好了！',
        pinyin: 'Duì, dàjiā yuèláiyuè zhùyì bǎohù huánjìng, suǒyǐ shēnghuó yuè guò yuè hǎo le!',
        meaning: 'Đúng thế, mọi người càng ngày càng chú ý bảo vệ môi trường, nên cuộc sống càng sống càng tốt đẹp hơn!',
      },
    ],
    grammar: [
      {
        id: 'g-29-yuelaiyue',
        title: 'Xu hướng tăng tiến theo thời gian: 越来越 + Tính từ / Động từ tâm lý',
        pattern: [
          { label: 'Chủ ngữ', chinese: '交通 / 汉语', color: 'indigo' },
          { label: '越来越', chinese: 'yuèláiyuè', color: 'vermilion' },
          { label: 'Tính từ (KHÔNG 很)', chinese: '方便 / 流利', color: 'jade' },
          { label: '(了)', chinese: 'le', color: 'gold' },
        ],
        explanation:
          '越来越 diễn tả mức độ thay đổi tăng dần theo thời gian. Bản thân nó đã là phó từ mức độ nên KHÔNG dùng cùng 很, 非常, 太.',
        vietnameseComparison: 'Giống "càng ngày càng..." trong tiếng Việt.',
        examples: [
          { hanzi: '现在网购越来越方便了。', pinyin: 'Xiànzài wǎnggòu yuèláiyuè fāngbiàn le.', meaning: 'Bây giờ mua hàng online càng ngày càng tiện lợi rồi.' },
          { hanzi: '我越来越喜欢学中文了。', pinyin: 'Wǒ yuèláiyuè xǐhuan xué Zhōngwén le.', meaning: 'Tôi càng ngày càng thích học tiếng Trung rồi.' },
        ],
      },
      {
        id: 'g-29-yue-yue',
        title: 'Tương quan điều kiện: 越 + A + 越 + B (Càng A càng B)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '汉语 / 雨', color: 'indigo' },
          { label: '越 + Động/Tính 1', chinese: '越学 / 越大', color: 'vermilion' },
          { label: '越 + Động/Tính 2', chinese: '越有意思 / 越冷', color: 'jade' },
        ],
        explanation:
          'Khác với 越来越 (chỉ 1 yếu tố thay đổi theo thời gian), 越 A 越 B biểu thị sự biến đổi của B phụ thuộc vào mức độ của A.',
        vietnameseComparison: 'Giống hệt "càng... càng..." trong tiếng Việt: 越看越喜欢 (càng xem càng thích).',
        examples: [
          { hanzi: '雨越下越大，天气越来越冷了。', pinyin: 'Yǔ yuè xià yuè dà, tiānqì yuèláiyuè lěng le.', meaning: 'Mưa càng rơi càng to, thời tiết càng ngày càng lạnh rồi.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-29-1',
        vietnamesePrompt: 'Giao thông của thành phố càng ngày càng thuận tiện rồi.',
        tokens: ['城市的', '交通', '越来越', '方便', '了'],
        pinyinFull: 'Chéngshì de jiāotōng yuèláiyuè fāngbiàn le.',
        hint: 'Không thêm 很 giữa 越来越 và 方便',
      },
      {
        id: 'se-29-2',
        vietnamesePrompt: 'Tiếng Hán càng học càng thấy thú vị.',
        tokens: ['汉语', '越', '学', '越', '有意思'],
        pinyinFull: 'Hànyǔ yuè xué yuè yǒuyìsi.',
        hint: '汉语 + 越 + 学 + 越 + 有意思',
      },
    ],
    quiz: [
      {
        id: 'q-29-1',
        prompt: 'Câu nào sử dụng "越来越" ĐÚNG ngữ pháp?',
        options: ['北京的冬天越来越很冷。', '北京的冬天越来越冷了。', '北京的冬天很越来越冷。', '北京的冬天冷越来越。'],
        correctIndex: 1,
        explanation: 'Không bao giờ dùng 很 hay 非常 đi kèm với 越来越.',
      },
      {
        id: 'q-29-2',
        prompt: 'Cặp câu nào phân biệt đúng 越来越 và 越...越...?',
        options: [
          '越来越 dùng cho 2 hành động lệ thuộc; 越...越... dùng cho thời gian',
          '越来越 + Adj/V diễn tả tăng tiến theo thời gian; 越 A 越 B diễn tả B thay đổi theo A',
          'Hai cấu trúc hoàn toàn giống nhau, thay thế mọi chỗ',
          '越 A 越 B chỉ dùng ở quá khứ',
        ],
        correctIndex: 1,
        explanation: '越来越 + X (càng ngày càng X); 越 A 越 B (càng A thì càng B).',
      },
      {
        id: 'q-29-3',
        prompt: 'Nghe và chọn ý đúng:',
        audioText: '骑自行车可以减少空气污染。',
        options: ['Đi xe đạp giúp giảm ô nhiễm không khí.', 'Đi xe đạp khiến giao thông tắc hơn.', 'Đi tàu điện ngầm tốn nhiều thời gian.', 'Thành phố này dân số rất đông.'],
        correctIndex: 0,
        explanation: '减少空气污染 = giảm thiểu ô nhiễm không khí.',
      },
    ],
  },

  // ===================== BÀI 30 =====================
  {
    id: 'lesson-30',
    number: 30,
    title: 'Câu chữ 把 (1) — Di chuyển đồ vật',
    chineseTitle: '请把书放在桌子上',
    pinyinTitle: 'Qǐng bǎ shū fàng zài zhuōzi shàng',
    level: 'HSK 3',
    estimatedMinutes: 25,
    summary:
      'Chinh phục điểm ngữ pháp thương hiệu HSK 3: Câu chữ 把 (1) dùng để diễn đạt việc đem một đồ vật xác định di chuyển hoặc đặt vào một vị trí cụ thể (把...放在..., 把...拿来, 把...带走).',
    objectives: [
      'Hiểu bản chất câu chữ 把: nhấn mạnh sự tác động làm thay đổi vị trí của tân ngữ xác định',
      'Đặt đúng cấu trúc: Chủ ngữ + 把 + Tân ngữ + Động từ + 在/到/给 + Vị trí/Người nhận',
      'Nắm quy tắc đặt phó từ phủ định (别, 没) và động từ năng nguyện (要, 想, 可以) TRƯỚC chữ 把',
    ],
    culturalTip: {
      title: 'Mẹo tư duy câu chữ 把 không bao giờ sai',
      content:
        'Hãy dịch thầm chữ 把 là "ĐEM / LẤY" trong tiếng Việt: "Đem cuốn sách đặt lên bàn" → 把书放在桌子上; "Đem hoa quả bỏ vào tủ lạnh" → 把水果放进冰箱里. Nhớ: đối tượng sau 把 phải là vật XÁC ĐỊNH mà cả người nói lẫn người nghe đều biết!',
    },
    vocabIds: [
      'v-ba',
      'v-fang',
      'v-na-bring',
      'v-dai-bring',
      'v-ban-move',
      'v-ji-send',
      'v-huan-return',
      'v-jiao-hand',
      'v-ting-park',
      'v-xingli',
      'v-yaoshi',
      'v-bingxiang',
      'v-guizi',
    ],
    dialogue: [
      {
        speaker: 'Mẹ',
        role: 'Người nhà',
        hanzi: '阿明，你先把行李搬进房间，再把水果放进冰箱里吧。',
        pinyin: 'Āmíng, nǐ xiān bǎ xíngli bān jìn fángjiān, zài bǎ shuǐguǒ fàng jìn bīngxiāng lǐ ba.',
        meaning: 'A Minh, con chuyển hành lý vào phòng trước, rồi bỏ hoa quả vào trong tủ lạnh nhé.',
      },
      {
        speaker: 'A Minh',
        role: 'Con trai',
        hanzi: '好的妈！对了，我把冬天的衣服放到柜子里了，钥匙放在哪儿？',
        pinyin: 'Hǎo de mā! Duì le, wǒ bǎ dōngtiān de yīfu fàng dào guìzi lǐ le, yàoshi fàng zài nǎr?',
        meaning: 'Vâng mẹ! À, con cất quần áo mùa đông vào trong tủ rồi, chìa khóa để ở đâu ạ?',
      },
      {
        speaker: 'Mẹ',
        role: 'Người nhà',
        hanzi: '我把钥匙放在客厅的桌子上了。下午出门别忘了把雨伞带上！',
        pinyin: 'Wǒ bǎ yàoshi fàng zài kètīng de zhuōzi shàng le. Xiàwǔ chūmén bié wàng le bǎ yǔsǎn dàishàng!',
        meaning: 'Mẹ để chìa khóa lên bàn phòng khách rồi. Chiều ra ngoài đừng quên mang theo ô nhé!',
        note: 'Phủ định / khuyên ngăn (别, 没, 不要) đặt TRƯỚC 把 hoặc trước động từ chính điều khiển',
      },
      {
        speaker: 'A Minh',
        role: 'Con trai',
        hanzi: '没问题！我还要把借的书还给图书馆，然后把作业交给老师。',
        pinyin: 'Méi wèntí! Wǒ hái yào bǎ jiè de shū huán gěi túshūguǎn, ránhòu bǎ zuòyè jiāo gěi lǎoshī.',
        meaning: 'Không vấn đề ạ! Con còn phải trả sách đã mượn cho thư viện, rồi nộp bài tập cho thầy nữa.',
      },
    ],
    grammar: [
      {
        id: 'g-30-ba-move',
        title: 'Câu chữ 把 di chuyển vị trí: S + 把 + O + V + 在/到/给 + Nơi chốn/Người',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '把 + Vật xác định', chinese: '把书 / 把行李', color: 'vermilion' },
          { label: 'Động từ', chinese: '放 / 搬 / 还', color: 'jade' },
          { label: '在 / 到 / 给 + Đích', chinese: '在桌子上 / 给老师', color: 'gold' },
        ],
        explanation:
          'Động từ trong câu chữ 把 KHÔNG BAO GIỜ đứng trơ trọi một mình! Bắt buộc phải có thành phần chỉ vị trí đích (在..., 到..., 进...) hoặc người nhận (给...) ở phía sau.',
        vietnameseComparison: 'Sai kinh điển: "我把书放" ✗ → Đúng: "我把书放在桌子上" ✓.',
        examples: [
          { hanzi: '请把车停在门口。', pinyin: 'Qǐng bǎ chē tíng zài ménkǒu.', meaning: 'Làm ơn đỗ xe ở cổng.' },
          { hanzi: '我把礼物寄给朋友了。', pinyin: 'Wǒ bǎ lǐwù jì gěi péngyou le.', meaning: 'Tôi đã gửi quà cho bạn rồi.' },
        ],
      },
      {
        id: 'g-30-ba-adv',
        title: 'Vị trí của Phó từ & Động từ năng nguyện trong câu chữ 把',
        pattern: [
          { label: 'Chủ ngữ', chinese: '你 / 我', color: 'indigo' },
          { label: '没 / 别 / 要 / 想', chinese: 'đứng TRƯỚC 把', color: 'vermilion' },
          { label: '把 + O + V + Đích', chinese: '把钥匙带上', color: 'jade' },
        ],
        explanation:
          'Mọi từ phủ định (没, 别, 不要), phó từ thời gian (已经, 先, 快) và động từ năng nguyện (想, 要, 可以, 必须) ĐỀU ĐỨNG TRƯỚC chữ 把!',
        vietnameseComparison: 'Sai: "我把书没还给他" ✗ → Đúng: "我没把书还给他" ✓.',
        examples: [
          { hanzi: '他还没把作业交给老师。', pinyin: 'Tā hái méi bǎ zuòyè jiāo gěi lǎoshī.', meaning: 'Anh ấy vẫn chưa nộp bài tập cho thầy giáo.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-30-1',
        vietnamesePrompt: 'Làm ơn bỏ hoa quả vào trong tủ lạnh.',
        tokens: ['请', '把', '水果', '放进', '冰箱里'],
        pinyinFull: 'Qǐng bǎ shuǐguǒ fàng jìn bīngxiāng lǐ.',
        hint: '请 + 把 + 水果 + 放进 + 冰箱里',
      },
      {
        id: 'se-30-2',
        vietnamesePrompt: 'Tôi vẫn chưa trả sách cho thư viện.',
        tokens: ['我', '还没', '把书', '还给', '图书馆'],
        pinyinFull: 'Wǒ hái méi bǎ shū huán gěi túshūguǎn.',
        hint: 'Phủ định 还没 đứng TRƯỚC 把',
      },
    ],
    quiz: [
      {
        id: 'q-30-1',
        prompt: 'Câu chữ 把 nào đặt vị trí từ phủ định ĐÚNG chuẩn?',
        options: ['我把钥匙没带来。', '我没把钥匙带来。', '把钥匙我没带来。', '我带来没把钥匙。'],
        correctIndex: 1,
        explanation: 'Từ phủ định (没, 别, 不) và động từ năng nguyện (想, 要) phải đứng TRƯỚC 把.',
      },
      {
        id: 'q-30-2',
        prompt: 'Chữ "还" trong cụm "把书还给图书馆" đọc là gì?',
        audioText: '把书还给图书馆',
        options: ['hái (vẫn còn)', 'huán (trả lại)', 'hǎo (tốt)', 'huí (quay về)'],
        correctIndex: 1,
        explanation: '还 đọc là huán khi mang nghĩa động từ "trả lại".',
      },
      {
        id: 'q-30-3',
        prompt: 'Trong các câu sau, câu nào ĐÚNG ngữ pháp với 把?',
        options: ['请把行李搬。', '请把行李搬进房间。', '请搬把行李房间。', '把行李请搬。'],
        correctIndex: 1,
        explanation: 'Sau động từ trong câu chữ 把 bắt buộc có thành phần bổ sung kết quả hoặc phương hướng/vị trí (搬进房间).',
      },
    ],
  },

  // ===================== BÀI 31 =====================
  {
    id: 'lesson-31',
    number: 31,
    title: 'Câu chữ 把 (2) — Kết quả & Hoàn thành',
    chineseTitle: '我已经把作业做完了',
    pinyinTitle: 'Wǒ yǐjīng bǎ zuòyè zuòwán le',
    level: 'HSK 3',
    estimatedMinutes: 24,
    summary:
      'Mở rộng câu chữ 把 với bổ ngữ kết quả (做完, 打扫干净, 整理好, 记住, 翻译成) và động lượng từ 一遍, ứng dụng vào việc nhà và học tập.',
    objectives: [
      'Dùng câu chữ 把 với bổ ngữ kết quả (完, 好, 干净, 清楚, 住) và giới từ 成 (dịch thành...)',
      'Phân biệt động lượng từ 次 (lần nói chung) và 遍 (một lượt từ đầu đến cuối)',
      'Kể lại các công việc dọn dẹp nhà cửa (客厅, 厨房, 垃圾, 擦) và ôn bài mạch lạc',
    ],
    culturalTip: {
      title: 'Phân biệt 次 (cì) và 遍 (biàn)',
      content:
        'Cả hai đều dịch là "lần", nhưng 次 chỉ số lần thực hiện hành động bất kỳ (我去过三次 = tôi từng đi 3 lần). Còn 遍 nhấn mạnh hoàn thành trọn vẹn từ đầu tới cuối như đọc hết một bài, nghe hết một bản nhạc: 请把课文读一遍!',
    },
    vocabIds: [
      'v-wan',
      'v-dasao',
      'v-zhengli',
      'v-xi',
      'v-fanyi',
      'v-gai',
      'v-jieshi',
      'v-jizhu',
      'v-bian',
      'v-keting',
      'v-chufang',
      'v-laji',
      'v-ca',
    ],
    dialogue: [
      {
        speaker: 'Lan',
        role: 'Bạn cùng phòng',
        hanzi: '你把今天的汉语作业做完了吗？',
        pinyin: 'Nǐ bǎ jīntiān de Hànyǔ zuòyè zuòwán le ma?',
        meaning: 'Bạn đã làm xong bài tập tiếng Hán hôm nay chưa?',
      },
      {
        speaker: 'Minh',
        role: 'Bạn cùng phòng',
        hanzi: '做完了！我还把三十个生词都记住了，也把错的地方改过来了。',
        pinyin: 'Zuòwán le! Wǒ hái bǎ sānshí gè shēngcí dōu jìzhù le, yě bǎ cuò de dìfang gǎi guòlai le.',
        meaning: 'Làm xong rồi! Mình còn nhớ kỹ hết 30 từ mới, và cũng sửa lại những chỗ sai rồi.',
      },
      {
        speaker: 'Lan',
        role: 'Bạn cùng phòng',
        hanzi: '真棒！那我们一起把房间打扫一下吧。我把客厅和桌子擦干净，你把厨房整理好。',
        pinyin: 'Zhēn bàng! Nà wǒmen yìqǐ bǎ fángjiān dǎsǎo yíxià ba. Wǒ bǎ kètīng hé zhuōzi cā gānjìng, nǐ bǎ chúfáng zhěnglǐ hǎo.',
        meaning: 'Giỏi quá! Vậy tụi mình cùng dọn dẹp phòng chút đi. Mình lau sạch phòng khách và bàn, bạn thu dọn nhà bếp gọn gàng nhé.',
        note: '把 + Tân ngữ + Động từ + 干净/好 (kết quả đạt được)',
      },
      {
        speaker: 'Minh',
        role: 'Bạn cùng phòng',
        hanzi: '好的，我洗完碗就把垃圾拿出去扔掉！',
        pinyin: 'Hǎo de, wǒ xǐwán wǎn jiù bǎ lājī ná chūqù rēngdiào!',
        meaning: 'Được, mình rửa bát xong là mang rác ra ngoài đổ ngay!',
      },
    ],
    grammar: [
      {
        id: 'g-31-ba-result',
        title: 'Câu chữ 把 với Bổ ngữ kết quả & Chuyển đổi (成)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我 / 老师', color: 'indigo' },
          { label: '把 + Tân ngữ', chinese: '把房间 / 把句子', color: 'vermilion' },
          { label: 'Động từ', chinese: '打扫 / 翻译', color: 'jade' },
          { label: 'Kết quả', chinese: '干净 / 成越南语', color: 'gold' },
        ],
        explanation:
          'Khi muốn nhấn mạnh kết quả cuối cùng tác động lên sự vật (dọn cho sạch, dịch thành tiếng gì, làm cho xong, ghi cho nhớ), đặt bổ ngữ kết quả ngay sau động từ.',
        vietnameseComparison: 'Rất tự nhiên khi hiểu: 把房间打扫干净 = dọn cho căn phòng sạch sẽ; 把这句话翻译成中文 = dịch câu này sang tiếng Trung.',
        examples: [
          { hanzi: '请把这些生词再复习一遍。', pinyin: 'Qǐng bǎ zhèxiē shēngcí zài fùxí yí biàn.', meaning: 'Mời ôn lại những từ mới này thêm một lượt nữa.' },
          { hanzi: '我已经把衣服洗干净了。', pinyin: 'Wǒ yǐjīng bǎ yīfu xǐ gānjìng le.', meaning: 'Tôi đã giặt sạch quần áo rồi.' },
        ],
      },
      {
        id: 'g-31-bian-ci',
        title: 'Phân biệt động lượng từ 遍 (biàn) và 次 (cì)',
        pattern: [
          { label: 'V + 遍', chinese: '读一遍 / 听两遍', color: 'vermilion' },
          { label: 'V + 次', chinese: '去过一次 / 见两次', color: 'indigo' },
        ],
        explanation:
          '遍 nhấn mạnh quá trình làm trọn vẹn từ đầu tới cuối (đọc hết bài, xem hết phim); 次 chỉ số lần thực hiện nói chung.',
        vietnameseComparison: '遍 giống "một lượt" (đọc một lượt từ đầu đến cuối); 次 giống "một lần".',
        examples: [
          { hanzi: '这部电影我看了两遍，每次都很感动。', pinyin: 'Zhè bù diànyǐng wǒ kàn le liǎng biàn, měi cì dōu hěn gǎndòng.', meaning: 'Bộ phim này tôi xem trọn 2 lượt, lần nào cũng rất cảm động.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-31-1',
        vietnamesePrompt: 'Xin hãy dịch câu này sang tiếng Trung.',
        tokens: ['请', '把', '这句话', '翻译成', '中文'],
        pinyinFull: 'Qǐng bǎ zhè jù huà fānyì chéng Zhōngwén.',
        hint: '请 + 把 + 这句话 + 翻译成 + 中文',
      },
      {
        id: 'se-31-2',
        vietnamesePrompt: 'Tôi đã dọn dẹp phòng khách rất sạch sẽ rồi.',
        tokens: ['我', '把', '客厅', '打扫得', '很干净了'],
        pinyinFull: 'Wǒ bǎ kètīng dǎsǎo de hěn gānjìng le.',
        hint: '我 + 把 + 客厅 + 打扫得很干净了',
      },
    ],
    quiz: [
      {
        id: 'q-31-1',
        prompt: 'Để nói "Mời đọc lại bài khóa một lượt từ đầu đến cuối", chọn lượng từ nào?',
        audioText: '请把课文再读一遍',
        options: ['读一次', '读一遍', '读一下', '读一点儿'],
        correctIndex: 1,
        explanation: '遍 (biàn) dùng khi nhấn mạnh đọc/nghe/xem trọn vẹn từ đầu đến cuối.',
      },
      {
        id: 'q-31-2',
        prompt: 'Hoàn thành câu: "我已经把衣服___了。" (Tôi đã giặt sạch quần áo rồi)',
        options: ['洗完干净', '洗干净', '干净洗', '洗在干净'],
        correctIndex: 1,
        explanation: 'Động từ (洗) + Bổ ngữ kết quả (干净) đặt ngay sau động từ: 洗干净.',
      },
      {
        id: 'q-31-3',
        prompt: 'Từ nào nghĩa là "nhà bếp"?',
        options: ['客厅', '厨房', '办公室', '垃圾桶'],
        correctIndex: 1,
        explanation: '厨房 (chúfáng) = nhà bếp; 客厅 (kètīng) = phòng khách.',
      },
    ],
  },

  // ===================== BÀI 32 =====================
  {
    id: 'lesson-32',
    number: 32,
    title: 'Câu bị động với 被 / 让 / 叫',
    chineseTitle: '手机被我忘在家里了',
    pinyinTitle: 'Shǒujī bèi wǒ wàng zài jiālǐ le',
    level: 'HSK 3',
    estimatedMinutes: 24,
    summary:
      'Làm chủ cấu trúc câu bị động tiếng Trung với 被, 让, 叫 (đặc biệt hay dùng cho những tình huống không mong muốn như mất đồ, hỏng đồ, bị phê bình, bị va chạm) và phân biệt với câu chủ động.',
    objectives: [
      'Đặt câu bị động chuẩn: Đối tượng chịu tác động + 被/让/叫 + (Tác nhân) + Động từ + Kết quả',
      'Biết khi nào có thể lược bỏ tác nhân (chỉ dùng với 被, KHÔNG bỏ tác nhân với 让/叫!)',
      'Đặt từ phủ định và phó từ (没, 不, 差点儿) đứng TRƯỚC 被',
    ],
    culturalTip: {
      title: 'Khác biệt tinh tế giữa 被 và 让/叫',
      content:
        'Trong câu bị động, 被 có thể đứng một mình không cần nêu tác nhân (钱包被偷了 = Ví bị trộm rồi). Nhưng nếu dùng 让 hoặc 叫 trong khẩu ngữ để thay 被 thì BẮT BUỘC phải nêu rõ tác nhân ở phía sau (钱包让小偷偷走了)!',
    },
    vocabIds: [
      'v-bei-pass',
      'v-rang',
      'v-piping',
      'v-biaoyang',
      'v-diushi',
      'v-tou-steal',
      'v-zhuang',
      'v-po',
      'v-huai',
      'v-jujue',
      'v-faxian',
      'v-jiedao',
      'v-chidao',
    ],
    dialogue: [
      {
        speaker: 'Hoa',
        role: 'Đồng nghiệp',
        hanzi: '阿明，你怎么今天上班迟到了？刚才我给你打电话也没接。',
        pinyin: 'Āmíng, nǐ zěnme jīntiān shàngbān chídào le? Gāngcái wǒ gěi nǐ dǎ diànhuà yě méi jiē.',
        meaning: 'A Minh, sao hôm nay cậu đi làm muộn thế? Vừa nãy mình gọi điện cậu cũng không nghe máy.',
      },
      {
        speaker: 'A Minh',
        role: 'Đồng nghiệp',
        hanzi: '别提了，真倒霉！我的手机被我忘在家里了，刚才还被经理批评了一顿。',
        pinyin: 'Bié tí le, zhēn dǎoméi! Wǒ de shǒujī bèi wǒ wàng zài jiālǐ le, gāngcái hái bèi jīnglǐ pīpíng le yí dùn.',
        meaning: 'Đừng nhắc nữa, xui thật! Điện thoại bị mình để quên ở nhà mất rồi, vừa nãy còn bị giám đốc phê bình một trận nữa.',
        note: '被 có thể dùng với cả việc bất lợi (被批评) lẫn việc tốt (被表扬)',
      },
      {
        speaker: 'Hoa',
        role: 'Đồng nghiệp',
        hanzi: '怎么会这样？你的自行车呢？',
        pinyin: 'Zěnme huì zhèyàng? Nǐ de zìxíngchē ne?',
        meaning: 'Sao lại ra nông nỗi này? Xe đạp của cậu đâu?',
      },
      {
        speaker: 'A Minh',
        role: 'Đồng nghiệp',
        hanzi: '车胎破了，还让小猫把桌上的面包吃掉了！幸好文件没被弄坏。',
        pinyin: 'Chētāi pò le, hái ràng xiǎomāo bǎ zhuō shàng de miànbāo chīdiào le! Xìnghǎo wénjiàn méi bèi nònghuài.',
        meaning: 'Lốp xe thủng rồi, bánh mì trên bàn còn bị mèo con ăn mất! May mà tài liệu không bị làm hỏng.',
      },
    ],
    grammar: [
      {
        id: 'g-32-bei-passive',
        title: 'Câu bị động với 被 / 让 / 叫',
        pattern: [
          { label: 'Đối tượng bị tác động', chinese: '手机 / 他', color: 'indigo' },
          { label: '被 / 让 / 叫', chinese: 'bèi / ràng / jiào', color: 'vermilion' },
          { label: '(Tác nhân)', chinese: '弟弟 / 经理', color: 'gold' },
          { label: 'Động từ + Kết quả', chinese: '拿走了 / 表扬了', color: 'jade' },
        ],
        explanation:
          'Giống câu chữ 把, động từ trong câu chữ 被 cũng BẮT BUỘC có thành phần bổ sung phía sau (kết quả, phương hướng, nơi chốn, 了). Phủ định 没 / 不 đứng TRƯỚC 被.',
        vietnameseComparison: 'Tiếng Việt hay nói "được khen / bị mắng"; tiếng Trung đều dùng 被 (被表扬 = được khen, 被批评 = bị phê bình).',
        examples: [
          { hanzi: '我的蛋糕被弟弟吃完了。', pinyin: 'Wǒ de dàngāo bèi dìdi chīwán le.', meaning: 'Bánh kem của tôi bị em trai ăn hết rồi.' },
          { hanzi: '自行车被人偷走了。', pinyin: 'Zìxíngchē bèi rén tōuzǒu le.', meaning: 'Xe đạp bị người ta lấy trộm mất rồi.' },
        ],
      },
      {
        id: 'g-32-bei-omit',
        title: 'Khi nào được lược bỏ tác nhân?',
        pattern: [
          { label: '被 + Động từ + Kết quả', chinese: '被偷了 / 被发现了', color: 'vermilion' },
          { label: '让 / 叫 + Tác nhân + V', chinese: '让小猫吃掉了', color: 'jade' },
        ],
        explanation:
          'Khi không biết hoặc không cần nhắc ai gây ra hành động, dùng 被 + Động từ trực tiếp. Không được lược bỏ tác nhân nếu dùng 让 hoặc 叫.',
        vietnameseComparison: 'Ví dụ: 杯子被打破了 (Cái cốc bị làm vỡ rồi — dùng 被 trực tiếp).',
        examples: [
          { hanzi: '秘密终于被发现了。', pinyin: 'Mìmì zhōngyú bèi fāxiàn le.', meaning: 'Bí mật cuối cùng đã bị phát hiện rồi.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-32-1',
        vietnamesePrompt: 'Điện thoại của tôi bị em trai lấy đi rồi.',
        tokens: ['我的手机', '被', '弟弟', '拿走了'],
        pinyinFull: 'Wǒ de shǒujī bèi dìdi názǒu le.',
        hint: '我的手机 + 被 + 弟弟 + 拿走了',
      },
      {
        id: 'se-32-2',
        vietnamesePrompt: 'Tiểu Lan được cô giáo biểu dương rồi.',
        tokens: ['小兰', '被', '老师', '表扬了'],
        pinyinFull: 'Xiǎolán bèi lǎoshī biǎoyáng le.',
        hint: 'Tiếng Trung dùng 被 cho cả nghĩa "được" khen',
      },
    ],
    quiz: [
      {
        id: 'q-32-1',
        prompt: 'Câu bị động nào ĐÚNG khi không muốn nhắc tới người gây ra hành động?',
        options: ['钱包让偷了。', '钱包叫偷了。', '钱包被偷走了。', '钱包被偷。'],
        correctIndex: 2,
        explanation: 'Chỉ chữ 被 mới được lược bỏ tác nhân, và sau động từ phải có bổ ngữ kết quả/lượng (偷走了).',
      },
      {
        id: 'q-32-2',
        prompt: 'Phủ định đúng của "电脑被弄坏了" (Máy tính bị làm hỏng rồi) là gì?',
        options: ['电脑被没弄坏。', '电脑没被弄坏。', '电脑不被弄坏。', '没电脑被弄坏。'],
        correctIndex: 1,
        explanation: 'Phó từ phủ định 没 luôn đặt TRƯỚC 被: 电脑没被弄坏.',
      },
      {
        id: 'q-32-3',
        prompt: 'Nghe và chọn cặp từ trái nghĩa đúng:',
        audioText: '表扬和批评',
        options: ['Khen ngợi và Phê bình', 'Thất lạc và Tìm thấy', 'Từ chối và Đồng ý', 'Đến muộn và Đến sớm'],
        correctIndex: 0,
        explanation: '表扬 (biểu dương/khen ngợi) ↔ 批评 (phê bình).',
      },
    ],
  },

  // ===================== BÀI 33 =====================
  {
    id: 'lesson-33',
    number: 33,
    title: 'Bổ ngữ xu hướng',
    chineseTitle: '你快上来吧，我在三楼等你',
    pinyinTitle: 'Nǐ kuài shànglai ba, wǒ zài sān lóu děng nǐ',
    level: 'HSK 3',
    estimatedMinutes: 24,
    summary:
      'Làm chủ Bổ ngữ xu hướng đơn và kép (上来, 下来, 进去, 出来, 回去, 过来, 过去) theo góc nhìn người nói, cùng nghĩa mở rộng cực hay dùng của 起来 (想起来 — nhớ ra) và 出来 (看出来 — nhận ra).',
    objectives: [
      'Phân biệt hướng 来 (tiến về phía người nói) và 去 (đi ra xa người nói)',
      'Đặt đúng vị trí tân ngữ chỉ địa điểm và tân ngữ chỉ đồ vật trong bổ ngữ xu hướng',
      'Sử dụng nghĩa mở rộng của 想起来 (nhớ ra) và 接着 (tiếp theo làm gì)',
    ],
    culturalTip: {
      title: 'Cách đánh số tầng lầu ở Trung Quốc',
      content:
        'Ở Trung Quốc, tầng trệt mặt đất thường gọi là 一楼 (yī lóu) hoặc 一层 (yī céng), khác với kiểu Anh gọi tầng trệt là G! Vì vậy khi bước vào thang máy (电梯) thấy nút số 1 chính là tầng trệt.',
    },
    vocabIds: [
      'v-shanglai',
      'v-xialai',
      'v-jinqu',
      'v-chulai',
      'v-huiqu',
      'v-xiangqilai',
      'v-louti',
      'v-dianti',
      'v-lou',
      'v-ceng',
      'v-jiezhe',
      'v-guolai',
      'v-guoqu',
    ],
    dialogue: [
      {
        speaker: 'Lan',
        role: 'Đồng nghiệp trên lầu',
        hanzi: '阿明，你在楼下吗？会议快开始了，快上来吧！',
        pinyin: 'Āmíng, nǐ zài lóuxià ma? Huìyì kuài kāishǐ le, kuài shànglai ba!',
        meaning: 'A Minh, cậu đang ở dưới lầu à? Cuộc họp sắp bắt đầu rồi, mau lên đây đi!',
        note: 'Người nói ở trên lầu nên dùng 上来 (lên về phía mình)',
      },
      {
        speaker: 'A Minh',
        role: 'Đồng nghiệp dưới lầu',
        hanzi: '电梯坏了，我正走楼梯上去呢！你等我两分钟。',
        pinyin: 'Diàntī huài le, wǒ zhèng zǒu lóutī shàngqù ne! Nǐ děng wǒ liǎng fēnzhōng.',
        meaning: 'Thang máy hỏng rồi, mình đang đi thang bộ lên kia đây! Đợi mình 2 phút nhé.',
      },
      {
        speaker: 'Lan',
        role: 'Đồng nghiệp trên lầu',
        hanzi: '好，那你先过来三层会议室，大家先休息一下，一会儿接着讨论。',
        pinyin: 'Hǎo, nà nǐ xiān guòlai sān céng huìyìshì, dàjiā xiān xiūxi yíxià, yíhuìr jiēzhe tǎolùn.',
        meaning: 'Ừ, vậy cậu sang phòng họp tầng 3 trước đi, mọi người nghỉ lát rồi lát nữa thảo luận tiếp.',
      },
      {
        speaker: 'A Minh',
        role: 'Đồng nghiệp dưới lầu',
        hanzi: '哎呀，我想起来了！我的笔记本忘在车里了，我得回去拿一下！',
        pinyin: 'Āiyā, wǒ xiǎngqilai le! Wǒ de bǐjìběn wàng zài chē lǐ le, wǒ děi huíqu ná yíxià!',
        meaning: 'Ôi trời, mình nhớ ra rồi! Quyển sổ ghi chép quên trong xe mất, mình phải quay lại lấy chút!',
      },
    ],
    grammar: [
      {
        id: 'g-33-lai-qu',
        title: 'Nguyên tắc vàng bổ ngữ xu hướng: 来 (lại gần mình) vs 去 (ra xa mình)',
        pattern: [
          { label: 'Động từ hướng', chinese: '上 / 下 / 进 / 出 / 回 / 过', color: 'indigo' },
          { label: '来 (về phía người nói)', chinese: '上来 / 进来 / 回来', color: 'vermilion' },
          { label: '去 (ra xa người nói)', chinese: '上去 / 进去 / 回去', color: 'jade' },
        ],
        explanation:
          'Luôn đứng ở vị trí của NGƯỜI NÓI để chọn 来 hoặc 去: tiến về phía mình → 来; đi ra xa mình → 去.',
        vietnameseComparison: 'Ở trong nhà gọi bạn vào → 进来; bảo bạn đi vào phòng khác → 进去.',
        examples: [
          { hanzi: '我在四楼，你坐电梯上来吧。', pinyin: 'Wǒ zài sì lóu, nǐ zuò diàntī shànglai ba.', meaning: 'Tôi ở tầng 4, bạn đi thang máy lên đây đi.' },
          { hanzi: '老师走进教室来了。', pinyin: 'Lǎoshī zǒu jìn jiàoshì lái le.', meaning: 'Cô giáo bước vào trong lớp rồi (người nói đang ở trong lớp).' },
        ],
      },
      {
        id: 'g-33-qilai-chulai',
        title: 'Nghĩa mở rộng: 想起来 (nhớ ra) & 想出来 (nghĩ ra)',
        pattern: [
          { label: 'Động từ tư duy', chinese: '想 / 看 / 听', color: 'indigo' },
          { label: '起来 / 出来', chinese: 'qǐlai / chūlai', color: 'vermilion' },
        ],
        explanation:
          '起来 biểu thị ký ức trỗi dậy (想起来 = nhớ ra); 出来 biểu thị kết quả hiện rõ ra hoặc nghĩ ra giải pháp mới (想出来 = nghĩ ra, 看出来 = nhìn ra).',
        vietnameseComparison: 'Nhớ mẹo: 想起来 = lục lại ký ức cũ nhớ ra; 想出来 = nảy ra ý tưởng mới!',
        examples: [
          { hanzi: '我突然想起来今天是她的生日。', pinyin: 'Wǒ tūrán xiǎngqilai jīntiān shì tā de shēngrì.', meaning: 'Tôi bỗng nhiên nhớ ra hôm nay là sinh nhật cô ấy.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-33-1',
        vietnamesePrompt: 'Tôi đợi bạn ở tầng 5, bạn mau lên đây đi.',
        tokens: ['我在五楼', '等你，', '你', '快', '上来吧'],
        pinyinFull: 'Wǒ zài wǔ lóu děng nǐ, nǐ kuài shànglai ba.',
        hint: 'Người nói ở trên tầng 5 nên dùng 上来',
      },
      {
        id: 'se-33-2',
        vietnamesePrompt: 'Cuối cùng tôi cũng nhớ ra tên của anh ấy rồi!',
        tokens: ['我', '终于', '想起来', '他的', '名字了'],
        pinyinFull: 'Wǒ zhōngyú xiǎngqilai tā de míngzi le.',
        hint: '我 + 终于 + 想起来 + 他的名字了',
      },
    ],
    quiz: [
      {
        id: 'q-33-1',
        prompt: 'Bạn đang đứng BÊN TRONG phòng và gọi người ngoài cửa bước vào, bạn nói gì?',
        options: ['请进去！', '请进来！', '请出去！', '请上来！'],
        correctIndex: 1,
        explanation: 'Hướng di chuyển tiến về phía người nói đang ở trong phòng nên dùng 来: 请进来!',
      },
      {
        id: 'q-33-2',
        prompt: 'Nếu muốn nói "nhớ lại một chuyện đã quên", dùng cụm nào?',
        audioText: '我想起来了',
        options: ['想进去', '想下来', '想起来', '想回去'],
        correctIndex: 2,
        explanation: '想起来 = nhớ ra (ký ức trỗi dậy).',
      },
      {
        id: 'q-33-3',
        prompt: 'Câu nào đặt tân ngữ ĐỊA ĐIỂM (教室) đúng vị trí trong bổ ngữ xu hướng?',
        options: ['他走进来了教室。', '他走进教室来了。', '他走来进教室了。', '他教室走进来了。'],
        correctIndex: 1,
        explanation: 'Tân ngữ chỉ địa điểm BẮT BUỘC đứng trước 来 / 去: 走进教室来了.',
      },
    ],
  },

  // ===================== BÀI 34 =====================
  {
    id: 'lesson-34',
    number: 34,
    title: 'Bổ ngữ khả năng',
    chineseTitle: '我看得懂，听得清楚',
    pinyinTitle: 'Wǒ kàndedǒng, tīngdeqīngchu',
    level: 'HSK 3',
    estimatedMinutes: 24,
    summary:
      'Làm chủ Bổ ngữ khả năng (V + 得/不 + Kết quả): 看得懂 / 看不懂, 听得清楚 / 听不清楚, 买得到 / 买不到, 做得完 / 做不完 và cặp đặc biệt 来得及 / 来不及.',
    objectives: [
      'Cấu tạo chính xác dạng khẳng định (V + 得 + C) và phủ định (V + 不 + C) của bổ ngữ khả năng',
      'Phân biệt sắc thái giữa 没听懂 (thực tế đã không nghe hiểu) và 听不懂 (không có khả năng hiểu nổi)',
      'Sử dụng cặp từ thông dụng 来得及 (vẫn kịp) và 来不及 (không kịp nữa)',
    ],
    culturalTip: {
      title: 'Phân biệt "听不懂" và "没听懂" khi giao tiếp',
      content:
        'Nếu người Trung Quốc nói quá nhanh hoặc dùng từ khó khiến bạn không thể hiểu nổi năng lực ngôn ngữ đó, nói "我听不懂" (Tôi nghe không hiểu nổi). Nếu chỉ vì ồn ào nhất thời lúc đó mà bạn bị lỡ mất câu vừa nói, nói "对不起，我没听懂 / 没听清楚，请再说一遍！" sẽ nhẹ nhàng hơn!',
    },
    vocabIds: [
      'v-dong',
      'v-kandedong',
      'v-tingdeqing',
      'v-maidedao',
      'v-zuobuwan',
      'v-chao',
      'v-shengyin',
      'v-heiban',
      'v-zuowei',
      'v-jianzhi',
      'v-laibuji',
      'v-laideji',
      'v-nanti',
    ],
    dialogue: [
      {
        speaker: 'Thầy Vương',
        role: 'Giáo viên',
        hanzi: '坐在后排的同学，你们听得清楚我的声音吗？黑板上的字看得懂吗？',
        pinyin: 'Zuò zài hòupái de tóngxué, nǐmen tīngdeqīngchu wǒ de shēngyīn ma? Hēibǎn shàng de zì kàndedǒng ma?',
        meaning: 'Các bạn ngồi hàng sau nghe rõ giọng thầy không? Chữ trên bảng đen có đọc hiểu được không?',
      },
      {
        speaker: 'Minh',
        role: 'Sinh viên',
        hanzi: '老师，外面有点儿吵，有时候听不太清楚，不过黑板上的字我看得懂！',
        pinyin: 'Lǎoshī, wàimiàn yǒudiǎnr chǎo, yǒushíhou tīng bu tài qīngchu, búguò hēibǎn shàng de zì wǒ kàndedǒng!',
        meaning: 'Thưa thầy, bên ngoài hơi ồn nên thỉnh thoảng nghe không rõ lắm, nhưng chữ trên bảng em đọc hiểu được ạ!',
        note: 'Phủ định nhẹ dùng V + 不太 + Bổ ngữ (听不太清楚)',
      },
      {
        speaker: 'Lan',
        role: 'Sinh viên',
        hanzi: '老师，今天的练习题简直太难了，我一个人做不完！',
        pinyin: 'Lǎoshī, jīntiān de liànxítí jiǎnzhí tài nán le, wǒ yí gè rén zuòbuwán!',
        meaning: 'Thầy ơi, bài tập hôm nay quả thực khó quá, một mình em làm không xuể!',
      },
      {
        speaker: 'Thầy Vương',
        role: 'Giáo viên',
        hanzi: '别着急，如果时间来不及，你们可以明天再交，或者去书店买一本参考书，那里买得到。',
        pinyin: 'Bié zháojí, rúguǒ shíjiān láibují, nǐmen kěyǐ míngtiān zài jiāo, huòzhě qù shūdiàn mǎi yì běn cānkǎoshū, nàlǐ mǎidedào.',
        meaning: 'Đừng lo, nếu không kịp thời gian thì mai nộp cũng được, hoặc ra hiệu sách mua quyển sách tham khảo, ở đó mua được đấy.',
      },
    ],
    grammar: [
      {
        id: 'g-34-potential-comp',
        title: 'Bổ ngữ khả năng: Động từ + 得 / 不 + Kết quả',
        pattern: [
          { label: 'Khẳng định', chinese: 'V + 得 + Kết quả', color: 'jade' },
          { label: 'Phủ định', chinese: 'V + 不 + Kết quả', color: 'vermilion' },
          { label: 'Câu hỏi', chinese: 'V 得 C + V 不 C / V 得 C 吗', color: 'indigo' },
        ],
        explanation:
          'Bổ ngữ khả năng diễn tả điều kiện chủ quan hoặc khách quan có cho phép thực hiện được kết quả hay không. Trong thực tế, dạng phủ định (看不懂, 买不到, 做不完) dùng nhiều hơn dạng khẳng định!',
        vietnameseComparison: 'Không bao giờ dùng "能" cùng lúc với bổ ngữ khả năng (sai: 我能看得懂 ✗ → đúng: 我看得懂 ✓ hoặc 我能看懂 ✓).',
        examples: [
          { hanzi: '这本书字太小，我看不清楚。', pinyin: 'Zhè běn shū zì tài xiǎo, wǒ kàn bu qīngchu.', meaning: 'Sách này chữ nhỏ quá, tôi nhìn không rõ.' },
          { hanzi: '今天的工作太多，我肯定做不完。', pinyin: 'Jīntiān de gōngzuò tài duō, wǒ kěndìng zuòbuwán.', meaning: 'Việc hôm nay nhiều quá, tôi chắc chắn làm không xong.' },
        ],
      },
      {
        id: 'g-34-laideji',
        title: 'Cặp cố định chỉ kịp giờ: 来得及 vs 来不及',
        pattern: [
          { label: 'Vẫn còn kịp', chinese: '来得及 (láidejí)', color: 'jade' },
          { label: 'Không kịp nữa', chinese: '来不及 (láibují)', color: 'vermilion' },
        ],
        explanation:
          'Dùng để nói có kịp thời gian làm gì trước một mốc hẹn hay không.',
        vietnameseComparison: 'Giống "còn kịp / không kịp nữa" trong tiếng Việt.',
        examples: [
          { hanzi: '快点儿出发，不然就来不及了！', pinyin: 'Kuàidiǎnr chūfā, bùrán jiù láibují le!', meaning: 'Xuất phát nhanh lên, nếu không thì không kịp đâu!' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-34-1',
        vietnamesePrompt: 'Bên ngoài ồn quá, tôi nghe không rõ.',
        tokens: ['外面', '太吵了，', '我', '听', '不清楚'],
        pinyinFull: 'Wàimiàn tài chǎo le, wǒ tīng bu qīngchu.',
        hint: '听 + 不 + 清楚',
      },
      {
        id: 'se-34-2',
        vietnamesePrompt: 'Bây giờ đi tàu điện ngầm vẫn kịp.',
        tokens: ['现在', '坐地铁', '还', '来得及'],
        pinyinFull: 'Xiànzài zuò dìtiě hái láidejí.',
        hint: '现在坐地铁 + 还 + 来得及',
      },
    ],
    quiz: [
      {
        id: 'q-34-1',
        prompt: 'Câu nào sau đây SAI ngữ pháp vì thừa động từ năng nguyện?',
        options: ['这篇课文我看得懂。', '我能看懂这篇课文。', '我能看得懂这篇课文。', '我看不懂这篇课文。'],
        correctIndex: 2,
        explanation: 'Không dùng 能 (có thể) ghép cùng với bổ ngữ khả năng (看得懂).',
      },
      {
        id: 'q-34-2',
        prompt: 'Khi cửa hàng bán hết sạch vé và bạn không mua được, bạn nói gì?',
        audioText: '票卖完了，买不到了',
        options: ['买不到', '买得完', '买不上', '买清楚'],
        correctIndex: 0,
        explanation: '买不到 (mǎi bu dào) = không mua được.',
      },
      {
        id: 'q-34-3',
        prompt: 'Trái nghĩa với "来不及" (không kịp) là gì?',
        options: ['来不完', '来得及', '来得到', '来清楚'],
        correctIndex: 1,
        explanation: '来得及 (láidejí) = vẫn kịp; 来不及 (láibují) = không kịp.',
      },
    ],
  },

  // ===================== BÀI 35 =====================
  {
    id: 'lesson-35',
    number: 35,
    title: 'Câu phức nâng cao',
    chineseTitle: '只要坚持，就能成功',
    pinyinTitle: 'Zhǐyào jiānchí, jiù néng chénggōng',
    level: 'HSK 3',
    estimatedMinutes: 25,
    summary:
      'Nâng cấp khả năng lập luận HSK 3 với bốn cặp câu phức cốt lõi: 不但...而且... (tăng tiến), 只要...就... (điều kiện đủ), 只有...才... (điều kiện cần duy nhất), và 除了...以外 (ngoại trừ / bổ sung).',
    objectives: [
      'Phân biệt chính xác 只要...就... (chỉ cần... thì...) và 只有...才... (chỉ có... mới...)',
      'Đặt đúng vị trí liên từ 不但 / 除了 khi hai vế cùng chủ ngữ hoặc khác chủ ngữ',
      'Sử dụng 无论...都... (bất kể... đều...) để nhấn mạnh ý chí hoặc quy luật',
    ],
    culturalTip: {
      title: 'Cách nhớ 只要...就 vs 只有...才 trong 10 giây',
      content:
        '只要 (chỉ cần) đi với 就 (thì) — điều kiện dễ đạt, cứ có A là tự nhiên có B. Còn 只有 (chỉ có) đi với 才 (mới) — điều kiện DUY NHẤT khắt khe, thiếu A là tuyệt đối không có B!',
    },
    vocabIds: [
      'v-budan',
      'v-erqie',
      'v-zhiyao',
      'v-zhiyou',
      'v-chule',
      'v-yiwai',
      'v-wulun',
      'v-dou-all',
      'v-haochu',
      'v-tiaojian',
      'v-jihui',
      'v-xuanze',
      'v-zhongyao',
    ],
    dialogue: [
      {
        speaker: 'Mai',
        role: 'Sinh viên',
        hanzi: '你为什么这么喜欢学习汉语？除了工作需要以外，还有别的原因吗？',
        pinyin: 'Nǐ wèishénme zhème xǐhuan xuéxí Hànyǔ? Chúle gōngzuò xūyào yǐwài, hái yǒu biéde yuányīn ma?',
        meaning: 'Tại sao bạn thích học tiếng Hán đến thế? Ngoài nhu cầu công việc ra, còn lý do nào khác không?',
      },
      {
        speaker: 'Nam',
        role: 'Sinh viên',
        hanzi: '当然！学汉语不但对找工作有好处，而且能给我们带来很多新机会。',
        pinyin: 'Dāngrán! Xué Hànyǔ búdàn duì zhǎo gōngzuò yǒu hǎochu, érqiě néng gěi wǒmen dàilái hěnduō xīn jīhuì.',
        meaning: 'Tất nhiên rồi! Học tiếng Hán không những có lợi cho việc tìm việc mà còn mang lại cho tụi mình nhiều cơ hội mới.',
        note: 'Cùng chủ ngữ (学汉语): chủ ngữ đứng TRƯỚC 不但',
      },
      {
        speaker: 'Mai',
        role: 'Sinh viên',
        hanzi: '我觉得你说得对。只有真正花时间练习，才能掌握一门语言。',
        pinyin: 'Wǒ juéde nǐ shuō de duì. Zhǐyǒu zhēnzhèng huā shíjiān liànxí, cái néng zhǎngwò yì mén yǔyán.',
        meaning: 'Mình thấy bạn nói đúng. Chỉ có thực sự bỏ thời gian luyện tập mới có thể nắm vững một ngôn ngữ.',
      },
      {
        speaker: 'Nam',
        role: 'Sinh viên',
        hanzi: '没错！无论遇到什么困难，只要我们每天坚持，就一定会看到进步！',
        pinyin: 'Méicuò! Wúlùn yùdào shénme kùnnan, zhǐyào wǒmen měitiān jiānchí, jiù yídìng huì kàndào jìnbù!',
        meaning: 'Chuẩn luôn! Bất kể gặp khó khăn gì, chỉ cần mỗi ngày chúng ta kiên trì thì nhất định sẽ thấy tiến bộ!',
      },
    ],
    grammar: [
      {
        id: 'g-35-zhiyao-zhiyou',
        title: 'Phân biệt 只要...就... vs 只有...才...',
        pattern: [
          { label: 'Điều kiện đủ', chinese: '只要 A，就 B', color: 'jade' },
          { label: 'Điều kiện duy nhất', chinese: '只有 A，才 B', color: 'vermilion' },
        ],
        explanation:
          '只要...就... nêu điều kiện dễ dàng/đủ để dẫn tới kết quả. 只有...才... nhấn mạnh điều kiện bắt buộc duy nhất (không có A thì không bao giờ có B).',
        vietnameseComparison: 'Giống hệt cặp "Chỉ cần... thì..." và "Chỉ có... mới..." trong tiếng Việt!',
        examples: [
          { hanzi: '只要天气好，我们就去散步。', pinyin: 'Zhǐyào tiānqì hǎo, wǒmen jiù qù sànbù.', meaning: 'Chỉ cần trời đẹp thì chúng ta đi dạo.' },
          { hanzi: '只有认真复习，才能通过考试。', pinyin: 'Zhǐyǒu rènzhēn fùxí, cái néng tōngguò kǎoshì.', meaning: 'Chỉ có ôn tập nghiêm túc mới có thể vượt qua kỳ thi.' },
        ],
      },
      {
        id: 'g-35-budan-chule',
        title: 'Hai nghĩa của 除了...以外 và vị trí chủ ngữ với 不但...而且...',
        pattern: [
          { label: 'Bổ sung (+ còn)', chinese: '除了 A 以外，还 / 也...', color: 'indigo' },
          { label: 'Loại trừ (- đều)', chinese: '除了 A 以外，都...', color: 'gold' },
        ],
        explanation:
          'Nếu vế sau có 还/也, 除了...以外 mang nghĩa "Ngoài A ra, còn có...". Nếu vế sau có 都, mang nghĩa "Trừ A ra, tất cả đều...". Với 不但...而且..., cùng chủ ngữ thì S đặt TRƯỚC 不但; khác chủ ngữ thì S đặt SAU 不但.',
        vietnameseComparison: 'Chú ý kiểm tra chữ 还/也 vs 都 ở vế hai để hiểu đúng nghĩa của 除了...以外!',
        examples: [
          { hanzi: '除了星期天以外，我每天都上班。', pinyin: 'Chúle xīngqītiān yǐwài, wǒ měitiān dōu shàngbān.', meaning: 'Trừ Chủ nhật ra, ngày nào tôi cũng đi làm.' },
          { hanzi: '除了英语以外，他还会说汉语。', pinyin: 'Chúle Yīngyǔ yǐwài, tā hái huì shuō Hànyǔ.', meaning: 'Ngoài tiếng Anh ra, anh ấy còn biết nói tiếng Hán.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-35-1',
        vietnamesePrompt: 'Chỉ có chăm chỉ ôn tập mới có thể đạt điểm cao.',
        tokens: ['只有', '认真复习，', '才能', '考出', '好成绩'],
        pinyinFull: 'Zhǐyǒu rènzhēn fùxí, cái néng kǎochū hǎo chéngjì.',
        hint: '只有 + Điều kiện duy nhất + 才 + Kết quả',
      },
      {
        id: 'se-35-2',
        vietnamesePrompt: 'Ngoài tiếng Việt ra, tôi còn biết nói tiếng Trung.',
        tokens: ['除了', '越南语', '以外，', '我还', '会说中文'],
        pinyinFull: 'Chúle Yuènányǔ yǐwài, wǒ hái huì shuō Zhōngwén.',
        hint: '除了...以外 + 还...',
      },
    ],
    quiz: [
      {
        id: 'q-35-1',
        prompt: 'Điền cặp liên từ đúng: "___努力学习，___能实现自己的目标。" (Chỉ có... mới...)',
        options: ['只要...就...', '只有...才...', '不但...而且...', '虽然...但是...'],
        correctIndex: 1,
        explanation: '只有..., 才... = Chỉ có... mới... (điều kiện cần thiết duy nhất).',
      },
      {
        id: 'q-35-2',
        prompt: 'Câu "除了小王以外，大家都去参加了" có nghĩa là gì?',
        audioText: '除了小王以外，大家都去参加了',
        options: [
          'Ngoài Tiểu Vương ra, mọi người đều không đi.',
          'Trừ Tiểu Vương ra, tất cả mọi người đều đã đi tham gia.',
          'Tiểu Vương và mọi người cùng đi tham gia.',
          'Chỉ có một mình Tiểu Vương đi tham gia.',
        ],
        correctIndex: 1,
        explanation: 'Vế sau dùng 都 (đều) nên 除了...以外 mang nghĩa loại trừ "Trừ Tiểu Vương ra".',
      },
      {
        id: 'q-35-3',
        prompt: 'Chọn câu đặt vị trí chủ ngữ ĐÚNG với "不但...而且..." khi CÙNG một chủ ngữ:',
        options: [
          '不但他会唱歌，而且他会跳舞。',
          '他不但会唱歌，而且还会跳舞。',
          '不但会唱歌他，而且会跳舞。',
          '他会唱歌不但，而且跳舞。',
        ],
        correctIndex: 1,
        explanation: 'Khi hai vế có cùng chủ ngữ (他), chủ ngữ đứng TRƯỚC 不但: 他不但..., 而且还....',
      },
    ],
  },

  // ===================== BÀI 36 =====================
  {
    id: 'lesson-36',
    number: 36,
    title: 'Tả người, Tính cách & Sở thích',
    chineseTitle: '他性格开朗，对书法很感兴趣',
    pinyinTitle: 'Tā xìnggé kāilǎng, duì shūfǎ hěn gǎn xìngqù',
    level: 'HSK 3',
    estimatedMinutes: 22,
    summary:
      'Miêu tả ngoại hình và tính cách con người (性格, 聪明, 热情, 幽默, 可爱, 耐心, 自信, 个子, 瘦/胖, 漂亮) và bày tỏ niềm đam mê với cấu trúc 对...感兴趣 và 爱好.',
    objectives: [
      'Miêu tả ngoại hình (个子, 瘦, 胖, 漂亮) và phẩm chất tính cách (热情, 幽默, 耐心, 自信)',
      'Thành thạo cấu trúc 对 + Đối tượng + (很)感兴趣 (có hứng thú với...)',
      'Sử dụng lặp lại tính từ (高高的, 圆圆的, 胖胖的) để miêu tả sinh động, đáng yêu',
    ],
    culturalTip: {
      title: 'Khen người bằng tính từ lặp lại AA的',
      content:
        'Khi tả trẻ em, thú cưng hoặc nét dễ thương, người Trung Quốc rất hay lặp lại tính từ + 的: 大大的眼睛 (đôi mắt to tròn), 胖胖的小猫 (chú mèo mũm mĩm), 高高的个子 (vóc dáng cao ráo). Nghe vừa thân mật vừa giàu hình ảnh!',
    },
    vocabIds: [
      'v-xingge',
      'v-congming',
      'v-reqing',
      'v-xingqu',
      'v-aihao',
      'v-youmo',
      'v-keai',
      'v-gezi',
      'v-shou-thin',
      'v-pang',
      'v-piaoliang',
      'v-haixiu',
      'v-naixin',
      'v-zixin',
    ],
    dialogue: [
      {
        speaker: 'An',
        role: 'Bạn học',
        hanzi: '照片上这个个子高高的、笑得很自信的男生是谁呀？',
        pinyin: 'Zhàopiàn shàng zhège gèzi gāogāo de, xiào de hěn zìxìn de nánshēng shì shéi ya?',
        meaning: 'Cậu bạn dáng cao cao, cười rất tự tin trong ảnh này là ai vậy?',
      },
      {
        speaker: 'Mai',
        role: 'Bạn học',
        hanzi: '他是我哥哥！他以前有点儿胖，现在坚持运动，比以前瘦了不少。',
        pinyin: 'Tā shì wǒ gēge! Tā yǐqián yǒudiǎnr pàng, xiànzài jiānchí yùndòng, bǐ yǐqián shòu le bù shǎo.',
        meaning: 'Là anh trai mình đấy! Trước đây anh ấy hơi mập, giờ kiên trì tập thể dục nên gầy đi nhiều rồi.',
      },
      {
        speaker: 'An',
        role: 'Bạn học',
        hanzi: '他性格怎么样？看起来很热情也很幽默！',
        pinyin: 'Tā xìnggé zěnmeyàng? Kàn qǐlái hěn rèqíng yě hěn yōumò!',
        meaning: 'Tính cách anh ấy thế nào? Trông rất nhiệt tình và cũng hài hước nữa!',
      },
      {
        speaker: 'Mai',
        role: 'Bạn học',
        hanzi: '对，他特别聪明耐心，一点儿也不害羞。他的业余爱好很多，最近对中国茶文化特别感兴趣！',
        pinyin: 'Duì, tā tèbié cōngming nàixīn, yìdiǎnr yě bú hàixiū. Tā de yèyú àihào hěnduō, zuìjìn duì Zhōngguó chá wénhuà tèbié gǎn xìngqù!',
        meaning: 'Đúng vậy, anh ấy cực kỳ thông minh và kiên nhẫn, chẳng ngại ngùng chút nào. Sở thích lúc rảnh nhiều lắm, dạo này đặc biệt hứng thú với văn hóa trà Trung Quốc!',
        note: '对 + Sự vật + (很)感兴趣 = rất có hứng thú với...',
      },
    ],
    grammar: [
      {
        id: 'g-36-dui-xingqu',
        title: 'Nói về sở thích: 对 + Đối tượng + (很)感兴趣',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我 / 他', color: 'indigo' },
          { label: '对 + Danh từ/V', chinese: '对中国文化', color: 'gold' },
          { label: '(很 / 特别) + 感兴趣', chinese: 'hěn gǎn xìngqù', color: 'vermilion' },
        ],
        explanation:
          '感兴趣 (cảm thấy hứng thú) không mang tân ngữ trực tiếp phía sau, mà phải đưa đối tượng lên trước cùng giới từ 对. Phủ định là 对...不感兴趣.',
        vietnameseComparison: 'Sai: "我感兴趣中国文化" ✗ → Đúng: "我对中国文化很感兴趣" ✓.',
        examples: [
          { hanzi: '她对拍照和旅游非常感兴趣。', pinyin: 'Tā duì pāizhào hé lǚyóu fēicháng gǎn xìngqù.', meaning: 'Cô ấy vô cùng hứng thú với chụp ảnh và du lịch.' },
        ],
      },
      {
        id: 'g-36-aa-de',
        title: 'Lặp lại tính từ AA的 để miêu tả sinh động',
        pattern: [
          { label: 'Tính từ lặp + 的', chinese: '高高的 / 胖胖的 / 漂漂亮亮的', color: 'vermilion' },
          { label: 'Danh từ', chinese: '个子 / 小猫 / 衣服', color: 'jade' },
        ],
        explanation:
          'Lặp lại tính từ 1 âm tiết thành AA的 (hoặc 2 âm tiết thành AABB的) tạo sắc thái miêu tả nhẹ nhàng, đáng yêu và gợi hình; KHÔNG thêm 很 trước tính từ lặp lại.',
        vietnameseComparison: 'Giống cách nói "cao cao", "tròn tròn", "mũm mĩm" trong tiếng Việt.',
        examples: [
          { hanzi: '这只小狗胖胖的，非常可爱。', pinyin: 'Zhè zhī xiǎogǒu pàngpàng de, fēicháng kěài.', meaning: 'Chú chó con này mũm mĩm, vô cùng đáng yêu.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-36-1',
        vietnamesePrompt: 'Tôi rất có hứng thú với văn hóa Trung Quốc.',
        tokens: ['我', '对', '中国文化', '很', '感兴趣'],
        pinyinFull: 'Wǒ duì Zhōngguó wénhuà hěn gǎn xìngqù.',
        hint: 'Chủ ngữ + 对 + Đối tượng + 很感兴趣',
      },
      {
        id: 'se-36-2',
        vietnamesePrompt: 'Thầy Lý vừa thông minh vừa hài hước.',
        tokens: ['李老师', '既', '聪明', '又', '幽默'],
        pinyinFull: 'Lǐ lǎoshī jì cōngming yòu yōumò.',
        hint: '李老师 + 既聪明 + 又幽默 (hoặc 又聪明又幽默)',
      },
    ],
    quiz: [
      {
        id: 'q-36-1',
        prompt: 'Câu nào ĐÚNG ngữ pháp để nói "Tôi có hứng thú với âm nhạc"?',
        options: ['我感兴趣音乐。', '我对音乐很感兴趣。', '我音乐很感兴趣。', '我在音乐感兴趣。'],
        correctIndex: 1,
        explanation: 'Đối tượng gây hứng thú phải đặt sau giới từ 对: 对音乐感兴趣.',
      },
      {
        id: 'q-36-2',
        prompt: 'Chữ "好" trong từ "爱好" (sở thích) đọc thanh mấy?',
        audioText: '我的业余爱好是拍照',
        options: ['Thanh 3 (hǎo)', 'Thanh 4 (hào)', 'Thanh 1 (hāo)', 'Thanh nhẹ (hao)'],
        correctIndex: 1,
        explanation: 'Trong 爱好 (àihào - sở thích), chữ 好 đọc là hào (thanh 4).',
      },
      {
        id: 'q-36-3',
        prompt: 'Tính từ nào miêu tả người "hay ngại ngùng, nhút nhát"?',
        options: ['热情', '自信', '害羞', '幽默'],
        correctIndex: 2,
        explanation: '害羞 (hàixiū) = ngại ngùng; 自信 = tự tin; 热情 = nhiệt tình; 幽默 = hài hước.',
      },
    ],
  },

  // ===================== BÀI 37 =====================
  {
    id: 'lesson-37',
    number: 37,
    title: 'Văn hóa, Công nghệ & Chinh phục HSK 3',
    chineseTitle: '科技、文化与成功之路',
    pinyinTitle: 'Kējì, wénhuà yǔ chénggōng zhī lù',
    level: 'HSK 3',
    estimatedMinutes: 26,
    summary:
      'Bài tổng kết chương trình New HSK 1–3: thảo luận về giao thoa văn hóa truyền thống (文化, 历史, 传统, 春节) và công nghệ hiện đại (科技, 互联网), giải quyết vấn đề (解决, 办法) và tự tin chinh phục mục tiêu HSK 3 (水平, 目标, 成功, 相信).',
    objectives: [
      'Thảo luận tự tin về chủ đề văn hóa truyền thống, Tết Nguyên Đán và tác động của công nghệ số',
      'Sử dụng thành thạo cụm 解决 + 问题/困难 (giải quyết vấn đề) và 想办法 (tìm cách)',
      'Tổng hợp các cấu trúc HSK 1–3 (把, 被, 越来越, 只要...就, 只有...才) hướng tới kỳ thi HSK 3',
    ],
    culturalTip: {
      title: 'Nét tương đồng văn hóa Tết Nguyên Đán Việt — Trung',
      content:
        'Tết Nguyên Đán (春节) là ngày lễ truyền thống (传统节日) lớn nhất của cả Việt Nam và Trung Quốc, cùng dùng lịch âm, có phong tục dọn nhà đón năm mới, lì xì (红包) và bữa cơm đoàn viên (团圆饭). Học tiếng Trung giúp bạn khám phá chiều sâu văn hóa Á Đông đầy gần gũi!',
    },
    vocabIds: [
      'v-wenhua',
      'v-yingxiang',
      'v-jiejue',
      'v-banfa',
      'v-chenggong',
      'v-keji',
      'v-hulianwang',
      'v-lishi',
      'v-chuantong',
      'v-jieri',
      'v-chunjie',
      'v-shuiping',
      'v-mubiao',
      'v-xiangxin',
    ],
    dialogue: [
      {
        speaker: 'Thầy Vương',
        role: 'Giáo viên',
        hanzi: '转眼间我们就要学完HSK三级了！大家觉得现代科技对学习语言有什么影响？',
        pinyin: 'Zhuǎnyǎnjiān wǒmen jiù yào xuéwán HSK sānjí le! Dàjiā juéde xiàndài kējì duì xuéxí yǔyán yǒu shénme yǐngxiǎng?',
        meaning: 'Chớp mắt chúng ta sắp học xong HSK 3 rồi! Mọi người thấy công nghệ hiện đại có ảnh hưởng gì tới việc học ngoại ngữ?',
      },
      {
        speaker: 'A Minh',
        role: 'Học viên',
        hanzi: '影响太大了！通过互联网，我们随时可以查生词、练发音，遇到难题也很快能找到解决办法。',
        pinyin: 'Yǐngxiǎng tài dà le! Tōngguò hùliánwǎng, wǒmen suíshí kěyǐ chá shēngcí, liàn fāyīn, yùdào nántí yě hěn kuài néng zhǎodào jiějué bànfǎ.',
        meaning: 'Ảnh hưởng lớn lắm ạ! Nhờ Internet, tụi em có thể tra từ mới, luyện phát âm mọi lúc, gặp câu khó cũng nhanh chóng tìm được cách giải quyết.',
      },
      {
        speaker: 'Mai',
        role: 'Học viên',
        hanzi: '而且除了学语言以外，我还通过网络了解了很多中国历史和传统节日，比如春节的文化习俗。',
        pinyin: 'Érqiě chúle xué yǔyán yǐwài, wǒ hái tōngguò wǎngluò liǎojiě le hěnduō Zhōngguó lìshǐ hé chuántǒng jiérì, bǐrú Chūnjié de wénhuà xísú.',
        meaning: 'Hơn nữa ngoài học ngôn ngữ ra, em còn tìm hiểu được nhiều về lịch sử và ngày lễ truyền thống Trung Quốc qua mạng, ví dụ phong tục văn hóa Tết Nguyên Đán ạ.',
      },
      {
        speaker: 'Thầy Vương',
        role: 'Giáo viên',
        hanzi: '大家的汉语水平都提高得非常快！我相信只要继续努力，你们一定能实现目标，取得成功！',
        pinyin: 'Dàjiā de Hànyǔ shuǐpíng dōu tígāo de fēicháng kuài! Wǒ xiāngxìn zhǐyào jìxù nǔlì, nǐmen yídìng néng shíxiàn mùbiāo, qǔdé chénggōng!',
        meaning: 'Trình độ tiếng Hán của cả lớp đều tiến bộ rất nhanh! Thầy tin rằng chỉ cần tiếp tục nỗ lực, các em nhất định sẽ thực hiện được mục tiêu và gặt hái thành công!',
      },
    ],
    grammar: [
      {
        id: 'g-37-dui-yingxiang',
        title: 'Cấu trúc tác động: A 对 B 有 (很大的) 影响',
        pattern: [
          { label: 'Chủ thể A', chinese: '科技 / 互联网', color: 'indigo' },
          { label: '对 + Đối tượng B', chinese: '对生活 / 对学习', color: 'gold' },
          { label: '有 / 产生 + 影响', chinese: '有很大的影响', color: 'vermilion' },
        ],
        explanation:
          '影响 có thể làm danh từ (有很大影响) hoặc động từ (影响我们的生活). Khi dùng làm danh từ tác động lên đối tượng nào, dùng giới từ 对 đứng trước đối tượng đó.',
        vietnameseComparison: 'Giống "có ảnh hưởng lớn đối với..." trong tiếng Việt.',
        examples: [
          { hanzi: '互联网对现代人的生活影响很大。', pinyin: 'Hùliánwǎng duì xiàndài rén de shēnghuó yǐngxiǎng hěn dà.', meaning: 'Internet có ảnh hưởng rất lớn đến cuộc sống của người hiện đại.' },
        ],
      },
      {
        id: 'g-37-jiejue-banfa',
        title: 'Kết hợp từ chuẩn: 解决问题 & 想办法',
        pattern: [
          { label: 'Động từ', chinese: '解决 (giải quyết)', color: 'vermilion' },
          { label: 'Tân ngữ', chinese: '问题 / 困难 / 难题', color: 'jade' },
        ],
        explanation:
          '解决 đi với 问题 (vấn đề), 困难 (khó khăn), 难题 (bài toán khó). Không nói 解决 + 办法 mà phải nói 想办法 (nghĩ cách) hoặc 找到解决办法 (tìm ra biện pháp giải quyết).',
        vietnameseComparison: 'Khác tiếng Việt hay nói "giải quyết bằng biện pháp", lưu ý không ghép 解决办法 như động-tân (đó là cụm danh từ: "biện pháp giải quyết").',
        examples: [
          { hanzi: '我们一定会想办法解决这个问题。', pinyin: 'Wǒmen yídìng huì xiǎng bànfǎ jiějué zhège wèntí.', meaning: 'Chúng tôi nhất định sẽ nghĩ cách giải quyết vấn đề này.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-37-1',
        vietnamesePrompt: 'Công nghệ hiện đại có ảnh hưởng rất lớn đến việc học.',
        tokens: ['现代科技', '对', '学习', '有', '很大的影响'],
        pinyinFull: 'Xiàndài kējì duì xuéxí yǒu hěn dà de yǐngxiǎng.',
        hint: '现代科技 + 对 + 学习 + 有很大的影响',
      },
      {
        id: 'se-37-2',
        vietnamesePrompt: 'Tôi tin rằng bạn nhất định sẽ đạt được mục tiêu của mình.',
        tokens: ['我相信', '你一定能', '实现', '自己的', '目标'],
        pinyinFull: 'Wǒ xiāngxìn nǐ yídìng néng shíxiàn zìjǐ de mùbiāo.',
        hint: '我相信 + 你一定能 + 实现自己的目标',
      },
    ],
    quiz: [
      {
        id: 'q-37-1',
        prompt: 'Từ nào nghĩa là "Tết Nguyên Đán" trong tiếng Trung?',
        audioText: '春节是重要的传统节日',
        options: ['节日', '春节', '历史', '文化'],
        correctIndex: 1,
        explanation: '春节 (Chūnjié - Xuân Tiết) là Tết Nguyên Đán; 传统节日 = ngày lễ truyền thống.',
      },
      {
        id: 'q-37-2',
        prompt: 'Kết hợp động từ — tân ngữ nào ĐÚNG chuẩn?',
        options: ['解决影响', '解决问题', '解决成功', '解决水平'],
        correctIndex: 1,
        explanation: '解决问题 (giải quyết vấn đề); 提高水平 (nâng cao trình độ); 获得成功 (đạt được thành công).',
      },
      {
        id: 'q-37-3',
        prompt: 'Hoàn thành câu: "互联网___我们的日常生活产生了很大的影响。"',
        options: ['把', '被', '对', '比'],
        correctIndex: 2,
        explanation: 'Cấu trúc chuẩn: A 对 B 产生(了)很大的影响.',
      },
    ],
  },
];
