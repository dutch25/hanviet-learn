import type { Lesson } from '../types/learning';

export const HSK2_LESSONS: Lesson[] = [
  // ===================== BÀI 16 =====================
  {
    id: 'lesson-16',
    number: 16,
    title: 'Hỏi thăm sức khỏe & Khám bệnh',
    chineseTitle: '你怎么了？',
    pinyinTitle: 'Nǐ zěnme le?',
    level: 'HSK 2',
    estimatedMinutes: 20,
    summary:
      'Học cách hỏi thăm khi ai đó không khỏe (怎么了, 身体), mô tả triệu chứng phổ biến (发烧, 感冒, 咳嗽, 头疼), đi khám bác sĩ và dặn dò uống thuốc đúng giờ.',
    objectives: [
      'Hỏi thăm và diễn đạt tình trạng sức khỏe với 怎么了 và 不太舒服',
      'Gọi tên các triệu chứng bệnh thường gặp: 发烧, 感冒, 咳嗽, 头疼',
      'Sử dụng mẫu câu khuyên nhủ với 多 + Động từ (多喝水, 多休息) và 了 chỉ sự thay đổi',
    ],
    culturalTip: {
      title: 'Câu cửa miệng "多喝热水" (Uống nhiều nước ấm nhé!)',
      content:
        'Trong văn hóa giao tiếp Trung Quốc, khi bạn bè bị cảm hay mệt mỏi, người Trung Quốc rất hay dặn "多喝热水" (Uống nhiều nước nóng/ấm vào nhé) vì quan niệm nước ấm giúp điều hòa cơ thể nhanh hồi phục.',
    },
    vocabIds: [
      'v-shenti',
      'v-shufu',
      'v-shengbing',
      'v-fashao',
      'v-ganmao',
      'v-kesou',
      'v-tou',
      'v-teng',
      'v-yao-med',
      'v-jiancha',
      'v-zhuyi',
      'v-haoxie',
      'v-zenmele',
    ],
    dialogue: [
      {
        speaker: 'Mai',
        role: 'Bạn cùng lớp',
        hanzi: '阿明，你怎么了？看起来不太舒服。',
        pinyin: 'Āmíng, nǐ zěnme le? Kàn qǐlái bú tài shūfu.',
        meaning: 'A Minh, bạn sao vậy? Trông sắc mặt có vẻ không khỏe lắm.',
      },
      {
        speaker: 'A Minh',
        role: 'Học viên',
        hanzi: '我可能感冒了，有点儿发烧，头也很疼。',
        pinyin: 'Wǒ kěnéng gǎnmào le, yǒudiǎnr fāshāo, tóu yě hěn téng.',
        meaning: 'Chắc mình bị cảm rồi, hơi sốt một chút, đầu cũng rất đau.',
        note: '有点儿 + tính từ/động từ tâm lý mang nghĩa "hơi..."',
      },
      {
        speaker: 'Mai',
        role: 'Bạn cùng lớp',
        hanzi: '你去医院检查了吗？有没有吃药？',
        pinyin: 'Nǐ qù yīyuàn jiǎnchá le ma? Yǒu méiyǒu chī yào?',
        meaning: 'Bạn đã đi bệnh viện khám chưa? Có uống thuốc không?',
      },
      {
        speaker: 'A Minh',
        role: 'Học viên',
        hanzi: '去过了，医生让我按时吃药，多喝水，还要多休息。',
        pinyin: 'Qùguo le, yīshēng ràng wǒ ànshí chī yào, duō hē shuǐ, hái yào duō xiūxi.',
        meaning: 'Đi rồi, bác sĩ bảo mình uống thuốc đúng giờ, uống nhiều nước và nghỉ ngơi nhiều.',
      },
      {
        speaker: 'Mai',
        role: 'Bạn cùng lớp',
        hanzi: '那你注意身体，祝你早点儿好些！',
        pinyin: 'Nà nǐ zhùyì shēntǐ, zhù nǐ zǎodiǎnr hǎoxiē!',
        meaning: 'Vậy bạn giữ gìn sức khỏe nhé, chúc bạn mau đỡ hơn!',
      },
    ],
    grammar: [
      {
        id: 'g-16-zenmele',
        title: 'Hỏi thăm tình huống bất thường: 怎么了？(Sao vậy?)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '你 / 他', color: 'indigo' },
          { label: '怎么了？', chinese: 'zěnme le?', color: 'vermilion' },
        ],
        explanation:
          '怎么了 đặt ở cuối câu dùng để hỏi khi thấy ai đó có biểu hiện lạ, mệt mỏi, buồn bã hoặc gặp sự cố.',
        vietnameseComparison: 'Tương đương "Bạn làm sao thế? / Có chuyện gì vậy?" trong tiếng Việt.',
        examples: [
          { hanzi: '你怎么了？生病了吗？', pinyin: 'Nǐ zěnme le? Shēngbìng le ma?', meaning: 'Bạn sao thế? Bị ốm rồi à?' },
          { hanzi: '他怎么没来上课？', pinyin: 'Tā zěnme méi lái shàngkè?', meaning: 'Sao anh ấy không đến lớp?' },
        ],
      },
      {
        id: 'g-16-duo-v',
        title: 'Khuyên nhủ với 多 / 少 + Động từ',
        pattern: [
          { label: '多 / 少', chinese: 'duō (nhiều) / shǎo (ít)', color: 'vermilion' },
          { label: 'Động từ', chinese: '喝水 / 休息 / 吃', color: 'jade' },
        ],
        explanation:
          'Khi khuyên ai đó làm việc gì nhiều hơn hoặc ít đi, đặt phó từ 多 hoặc 少 ngay TRƯỚC động từ.',
        vietnameseComparison: 'NGƯỢC với tiếng Việt! Tiếng Việt nói "uống nhiều nước" (động từ trước), tiếng Trung nói 多喝水 ("nhiều uống nước").',
        examples: [
          { hanzi: '感冒了要多喝水，多休息。', pinyin: 'Gǎnmào le yào duō hē shuǐ, duō xiūxi.', meaning: 'Bị cảm rồi phải uống nhiều nước, nghỉ ngơi nhiều.' },
          { hanzi: '睡觉前少喝咖啡。', pinyin: 'Shuìjiào qián shǎo hē kāfēi.', meaning: 'Trước khi ngủ ít uống cà phê thôi.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-16-1',
        vietnamesePrompt: 'Bạn sao vậy? Trông bạn không được khỏe lắm.',
        tokens: ['你', '怎么了？', '看起来', '不太', '舒服'],
        pinyinFull: 'Nǐ zěnme le? Kàn qǐlái bú tài shūfu.',
        hint: '你 + 怎么了 + 看起来 + 不太舒服',
      },
      {
        id: 'se-16-2',
        vietnamesePrompt: 'Bác sĩ bảo tôi uống nhiều nước và nghỉ ngơi nhiều.',
        tokens: ['医生', '让我', '多喝水，', '多', '休息'],
        pinyinFull: 'Yīshēng ràng wǒ duō hē shuǐ, duō xiūxi.',
        hint: 'Đặt 多 trước động từ 喝水 và 休息',
      },
    ],
    quiz: [
      {
        id: 'q-16-1',
        prompt: 'Cách nói nào ĐÚNG chuẩn tiếng Trung cho lời khuyên "uống nhiều nước"?',
        options: ['喝水多', '喝多水', '多喝水', '水多喝'],
        correctIndex: 2,
        explanation: 'Phó từ 多 (nhiều) luôn đứng TRƯỚC động từ (喝): 多喝水.',
      },
      {
        id: 'q-16-2',
        prompt: 'Nghe và chọn triệu chứng bệnh được nhắc tới:',
        audioText: '我感冒了，有点儿发烧和咳嗽。',
        options: ['Đau bụng và buồn ngủ', 'Cảm cúm, hơi sốt và ho', 'Đau chân và khát nước', 'Mệt mỏi và đói bụng'],
        correctIndex: 1,
        explanation: '感冒 (cảm cúm), 发烧 (sốt), 咳嗽 (ho).',
      },
      {
        id: 'q-16-3',
        prompt: 'Chữ "药" (thuốc) có bộ thủ nào ở phía trên và khi uống thuốc dùng động từ gì?',
        options: ['Bộ 艹 (thảo) — dùng 吃药', 'Bộ 氵 (thủy) — dùng 喝药', 'Bộ 口 (khẩu) — dùng 买药', 'Bộ 木 (mộc) — dùng 做药'],
        correctIndex: 0,
        explanation: '药 có bộ 艹 (thảo mộc); tiếng Trung nói uống thuốc viên/thuốc nói chung là 吃药.',
      },
    ],
  },

  // ===================== BÀI 17 =====================
  {
    id: 'lesson-17',
    number: 17,
    title: 'Gọi điện & Hẹn gặp',
    chineseTitle: '我正在打电话呢',
    pinyinTitle: 'Wǒ zhèngzài dǎ diànhuà ne',
    level: 'HSK 2',
    estimatedMinutes: 20,
    summary:
      'Giao tiếp qua điện thoại tự nhiên, phân biệt thời điểm 刚才 (vừa nãy) và 马上 (ngay lập tức), sử dụng thì tiếp diễn 正在...呢 và động từ lặp lại 一下.',
    objectives: [
      'Nghe và gọi điện thoại lịch sự với 接电话, 等一下, 联系',
      'Sử dụng trọn vẹn cấu trúc thì tiếp diễn 正在 + Động từ + 呢',
      'Phân biệt phó từ thời gian 刚才 (vừa mới nãy) và 马上 (ngay sắp tới)',
    ],
    culturalTip: {
      title: 'Mở đầu cuộc gọi bằng "喂" (Wéi)',
      content:
        'Khi bắt máy điện thoại, người Trung Quốc thường nói "喂，你好！" (đọc là wéi, thanh 2). Nếu gọi nhầm số, lịch sự nói "对不起，我打错了。" (Xin lỗi, tôi gọi nhầm số rồi).',
    },
    vocabIds: [
      'v-zhengzai',
      'v-jie',
      'v-deng',
      'v-yixia',
      'v-gangcai',
      'v-mashang',
      'v-huilai',
      'v-chumen',
      'v-wangji',
      'v-jide',
      'v-lianxi-contact',
      'v-shiqing',
      'v-kending',
    ],
    dialogue: [
      {
        speaker: 'Lan',
        role: 'Người gọi',
        hanzi: '喂，请问李文在吗？刚才他没接电话。',
        pinyin: 'Wéi, qǐngwèn Lǐ Wén zài ma? Gāngcái tā méi jiē diànhuà.',
        meaning: 'A lô, xin hỏi Lý Văn có ở đó không? Vừa nãy anh ấy không nghe máy.',
      },
      {
        speaker: 'Đồng nghiệp',
        role: 'Người nghe máy',
        hanzi: '他刚才出门了，现在正在回来的路上呢。',
        pinyin: 'Tā gāngcái chūmén le, xiànzài zhèngzài huílai de lùshang ne.',
        meaning: 'Vừa nãy anh ấy ra ngoài rồi, giờ đang trên đường quay về đấy.',
        note: '正在...呢 nhấn mạnh hành động đang diễn ra lúc nói',
      },
      {
        speaker: 'Lan',
        role: 'Người gọi',
        hanzi: '麻烦你等一下他回来时，告诉他联系我，我有件重要的事情。',
        pinyin: 'Máfan nǐ děng yíxià tā huílai shí, gàosu tā liánxì wǒ, wǒ yǒu jiàn zhòngyào de shìqing.',
        meaning: 'Phiền bạn lát nữa lúc anh ấy về nhắn anh ấy liên lạc với mình nhé, mình có việc quan trọng.',
      },
      {
        speaker: 'Đồng nghiệp',
        role: 'Người nghe máy',
        hanzi: '好的，我肯定记得，我马上给他发微信！',
        pinyin: 'Hǎo de, wǒ kěndìng jìde, wǒ mǎshàng gěi tā fā Wēixìn!',
        meaning: 'Được rồi, mình chắc chắn sẽ nhớ, mình nhắn WeChat cho anh ấy ngay đây!',
      },
    ],
    grammar: [
      {
        id: 'g-17-zhengzai-ne',
        title: 'Thì tiếp diễn với 正在 + Động từ + 呢',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我 / 他', color: 'indigo' },
          { label: '正在', chinese: 'zhèngzài', color: 'vermilion' },
          { label: 'Động từ', chinese: '开会 / 吃饭', color: 'jade' },
          { label: '(呢)', chinese: 'ne', color: 'gold' },
        ],
        explanation:
          '正在 nhấn mạnh hành động đang diễn ra tại thời điểm nói, có thể rút gọn chỉ dùng 在 hoặc cuối câu thêm trợ từ ngữ khí 呢.',
        vietnameseComparison: 'Giống "đang... đây" trong tiếng Việt. Lưu ý: KHÔNG dùng 正在 với tính từ hay động từ tĩnh như 是, 有, 知道.',
        examples: [
          { hanzi: '我正在找手机呢。', pinyin: 'Wǒ zhèngzài zhǎo shǒujī ne.', meaning: 'Tôi đang tìm điện thoại đây.' },
          { hanzi: '她正在准备明天会议的材料。', pinyin: 'Tā zhèngzài zhǔnbèi míngtiān huìyì de cáiliào.', meaning: 'Cô ấy đang chuẩn bị tài liệu cho cuộc họp ngày mai.' },
        ],
      },
      {
        id: 'g-17-yixia',
        title: 'Làm nhẹ câu đề nghị với Động từ + 一下',
        pattern: [
          { label: 'Động từ', chinese: '等 / 看 / 问', color: 'vermilion' },
          { label: '一下', chinese: 'yíxià (một chút)', color: 'jade' },
        ],
        explanation:
          'Đặt 一下 sau động từ để diễn tả hành động diễn ra nhanh, nhẹ nhàng, tạo ngữ khí lịch sự, thân thiện hơn.',
        vietnameseComparison: 'Giống "...một chút / một lát" trong tiếng Việt: 等一下 (đợi chút nhé), 看一下 (xem qua chút).',
        examples: [
          { hanzi: '请等一下，我马上回来。', pinyin: 'Qǐng děng yíxià, wǒ mǎshàng huílai.', meaning: 'Xin đợi một lát, tôi quay lại ngay.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-17-1',
        vietnamesePrompt: 'Tôi đang gọi điện thoại cho giáo viên đây.',
        tokens: ['我', '正在', '给老师', '打电话', '呢'],
        pinyinFull: 'Wǒ zhèngzài gěi lǎoshī dǎ diànhuà ne.',
        hint: 'Chủ ngữ + 正在 + 给 + Ai + 打电话 + 呢',
      },
      {
        id: 'se-17-2',
        vietnamesePrompt: 'Đừng vội, tôi tới ngay lập tức.',
        tokens: ['别着急，', '我', '马上', '就', '到'],
        pinyinFull: 'Bié zháojí, wǒ mǎshàng jiù dào.',
        hint: '马上 đứng trước 就 + Động từ',
      },
    ],
    quiz: [
      {
        id: 'q-17-1',
        prompt: 'Từ nào chỉ thời điểm "vừa mới xảy ra lúc nãy"?',
        options: ['马上', '刚才', '正在', '肯定'],
        correctIndex: 1,
        explanation: '刚才 (gāngcái) = vừa nãy; 马上 (mǎshàng) = ngay lập tức (sắp xảy ra).',
      },
      {
        id: 'q-17-2',
        prompt: 'Câu nào KHÔNG thể dùng cấu trúc 正在...呢?',
        options: ['他正在学习汉语呢。', '我正在看书呢。', '他正在知道这件事呢。', '我们正在吃饭呢。'],
        correctIndex: 2,
        explanation: '知道 (biết) là động từ nhận thức tĩnh, không dùng ở thì tiếp diễn 正在.',
      },
      {
        id: 'q-17-3',
        prompt: 'Nghe và chọn ý đúng nhất:',
        audioText: '对不起，我忘记带手机了。',
        options: ['Xin lỗi, tôi quên mang điện thoại rồi.', 'Xin lỗi, điện thoại của tôi hết pin rồi.', 'Xin lỗi, vừa nãy tôi không nghe máy.', 'Xin lỗi, tôi gọi nhầm số rồi.'],
        correctIndex: 0,
        explanation: '忘记带手机 = quên mang theo điện thoại.',
      },
    ],
  },

  // ===================== BÀI 18 =====================
  {
    id: 'lesson-18',
    number: 18,
    title: 'Giao thông & Chỉ đường chi tiết',
    chineseTitle: '往前走，往左拐',
    pinyinTitle: 'Wǎng qián zǒu, wǎng zuǒ guǎi',
    level: 'HSK 2',
    estimatedMinutes: 22,
    summary:
      'Làm chủ bộ từ vựng chỉ đường chuẩn xác (一直往前走, 往左/右拐, 过马路, 路口), đo khoảng cách với A 离 B 很近/远 và di chuyển bằng tàu điện ngầm.',
    objectives: [
      'Hỏi đường và chỉ đường chi tiết bằng 往 + Hướng + 走/拐 và 过马路',
      'Nói khoảng cách địa lý chính xác với giới từ 离 (A 离 B 很近 / 很远)',
      'Phân biệt phương vị từ 左边 / 右边 và đặt câu có 从...到...',
    ],
    culturalTip: {
      title: 'Cách nhớ nhanh 左 (Trái) và 右 (Phải)',
      content:
        'Chữ 左 (zuǒ - trái) bên dưới có chữ 工 (công - thước thợ); chữ 右 (yòu - phải) bên dưới có bộ 口 (khẩu - cái miệng). Mẹo nhớ: Tay phải cầm đũa đưa thức ăn vào miệng 口 → 右 là bên phải!',
    },
    vocabIds: [
      'v-ditie',
      'v-wang',
      'v-zuobian',
      'v-li',
      'v-jin',
      'v-youbian',
      'v-yuan-far',
      'v-guai',
      'v-yizhi',
      'v-malu',
      'v-guomalu',
      'v-lukou',
      'v-zhan',
      'v-kuai-fast',
    ],
    dialogue: [
      {
        speaker: 'Du khách',
        role: 'Người hỏi đường',
        hanzi: '请问，最近的地铁站离这里远吗？怎么走？',
        pinyin: 'Qǐngwèn, zuì jìn de dìtiězhàn lí zhèlǐ yuǎn ma? Zěnme zǒu?',
        meaning: 'Xin hỏi, ga tàu điện ngầm gần nhất cách đây có xa không? Đi thế nào ạ?',
      },
      {
        speaker: 'Người dân',
        role: 'Người chỉ đường',
        hanzi: '很近！你从这儿一直往前走，到第一个路口往左拐。',
        pinyin: 'Hěn jìn! Nǐ cóng zhèr yìzhí wǎng qián zǒu, dào dì-yī gè lùkǒu wǎng zuǒ guǎi.',
        meaning: 'Gần lắm! Bạn cứ đi thẳng từ đây, đến ngã tư đầu tiên thì rẽ trái.',
        note: '一直往前走 = đi thẳng về phía trước; 往左拐 = rẽ trái',
      },
      {
        speaker: 'Du khách',
        role: 'Người hỏi đường',
        hanzi: '需要过马路吗？地铁站在左边还是右边？',
        pinyin: 'Xūyào guò mǎlù ma? Dìtiězhàn zài zuǒbiān háishi yòubiān?',
        meaning: 'Có cần băng qua đường không ạ? Ga tàu ở bên trái hay bên phải thế?',
      },
      {
        speaker: 'Người dân',
        role: 'Người chỉ đường',
        hanzi: '不用过马路，就在银行的右边，走五分钟就到了。',
        pinyin: 'Búyòng guò mǎlù, jiù zài yínháng de yòubiān, zǒu wǔ fēnzhōng jiù dào le.',
        meaning: 'Không cần qua đường đâu, ở ngay bên phải ngân hàng, đi bộ 5 phút là tới.',
      },
    ],
    grammar: [
      {
        id: 'g-18-wang-dir',
        title: 'Chỉ phương hướng với giới từ 往 (wǎng — hướng về)',
        pattern: [
          { label: '往', chinese: 'wǎng', color: 'vermilion' },
          { label: 'Hướng', chinese: '前 / 后 / 左 / 右', color: 'gold' },
          { label: 'Động từ di chuyển', chinese: '走 / 拐 / 看', color: 'jade' },
        ],
        explanation:
          '往 + Phương hướng + Động từ là công thức chỉ dẫn hướng đi chuẩn mực nhất trong giao tiếp thực tế.',
        vietnameseComparison: 'Giống "đi thẳng / rẽ trái / nhìn về phía..." trong tiếng Việt nhưng hướng luôn đứng TRƯỚC động từ!',
        examples: [
          { hanzi: '一直往前走，然后往右拐。', pinyin: 'Yìzhí wǎng qián zǒu, ránhòu wǎng yòu guǎi.', meaning: 'Đi thẳng về phía trước, sau đó rẽ phải.' },
        ],
      },
      {
        id: 'g-18-li-distance',
        title: 'Diễn tả khoảng cách với 离 (lí — cách)',
        pattern: [
          { label: 'Địa điểm A', chinese: '我家', color: 'indigo' },
          { label: '离', chinese: 'lí', color: 'vermilion' },
          { label: 'Địa điểm B', chinese: '地铁站', color: 'gold' },
          { label: 'Mức độ', chinese: '很近 / 不远', color: 'jade' },
        ],
        explanation:
          'Dùng giới từ 离 đặt giữa hai địa điểm để nói nơi này cách nơi kia bao xa.',
        vietnameseComparison: 'Giống hệt trật tự tiếng Việt: "Nhà tôi cách ga tàu điện ngầm rất gần."',
        examples: [
          { hanzi: '公司离地铁站只有两百米。', pinyin: 'Gōngsī lí dìtiězhàn zhǐ yǒu liǎngbǎi mǐ.', meaning: 'Công ty cách ga tàu điện ngầm chỉ có 200 mét.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-18-1',
        vietnamesePrompt: 'Đi thẳng về phía trước, đến ngã tư thì rẽ phải.',
        tokens: ['一直', '往前走，', '到路口', '往右', '拐'],
        pinyinFull: 'Yìzhí wǎng qián zǒu, dào lùkǒu wǎng yòu guǎi.',
        hint: '一直往前走 + 到路口 + 往右拐',
      },
      {
        id: 'se-18-2',
        vietnamesePrompt: 'Nhà tôi cách trường học không xa.',
        tokens: ['我家', '离', '学校', '不', '远'],
        pinyinFull: 'Wǒ jiā lí xuéxiào bù yuǎn.',
        hint: 'Địa điểm A + 离 + Địa điểm B + 不远',
      },
    ],
    quiz: [
      {
        id: 'q-18-1',
        prompt: 'Cụm từ nào nghĩa là "rẽ trái"?',
        audioText: '往左拐',
        options: ['往右拐', '往前走', '往左拐', '过马路'],
        correctIndex: 2,
        explanation: '左 = trái, 往左拐 = rẽ về bên trái.',
      },
      {
        id: 'q-18-2',
        prompt: 'Chọn câu đúng ngữ pháp để nói "Từ nhà tôi đến công ty đi tàu điện ngầm rất nhanh":',
        options: [
          '我家离公司很远，坐地铁不快。',
          '从我家到公司坐地铁很快。',
          '我家在公司坐地铁很快。',
          '去公司离我家坐地铁很快。',
        ],
        correctIndex: 1,
        explanation: '从 [A] 到 [B] + 坐地铁 + 很快 = Từ A đến B đi tàu điện ngầm rất nhanh.',
      },
      {
        id: 'q-18-3',
        prompt: 'Hiệu sách nằm ở bên phải của siêu thị nói như thế nào?',
        options: ['书店在超市的左边。', '书店在超市的右边。', '超市在书店的右边。', '书店离超市很近。'],
        correctIndex: 1,
        explanation: '右边 (yòubiān) = bên phải; 左边 = bên trái.',
      },
    ],
  },

  // ===================== BÀI 19 =====================
  {
    id: 'lesson-19',
    number: 19,
    title: 'Mua sắm, Thử đồ & So sánh',
    chineseTitle: '这双鞋有点儿贵',
    pinyinTitle: 'Zhè shuāng xié yǒudiǎnr guì',
    level: 'HSK 2',
    estimatedMinutes: 22,
    summary:
      'Làm chủ hội thoại mua quần áo giày dép, xin thử đồ (试试), phân biệt 有点儿 và 一点儿, và sử dụng thành thạo câu so sánh hơn với 比 và so sánh nhất với 最.',
    objectives: [
      'Phân biệt chính xác 有点儿 (+ tính từ, hơi...) và Tính từ + 一点儿 (...hơn chút)',
      'Đặt câu so sánh hơn với 比 (A 比 B + Tính từ) và bổ ngữ mức độ 更 / 多了',
      'Hỏi kích cỡ, màu sắc, khuyến mãi (打折) và thanh toán bằng điện thoại',
    ],
    culturalTip: {
      title: 'Cẩn thận cách tính "打折" (Giảm giá) ở Trung Quốc!',
      content:
        'Ở Việt Nam nói "giảm 20%" nghĩa là trừ đi 20%. Nhưng ở Trung Quốc nói "打八折" (dǎ bā zhé) nghĩa là KHÁCH CHỈ PHẢI TRẢ 80% giá gốc (tức giảm 20%)! Vì thế 打七折 = giảm 30%, 打五折 = giảm một nửa 50%!',
    },
    vocabIds: [
      'v-gui',
      'v-pianyi',
      'v-shishi',
      'v-yanse',
      'v-youdianr',
      'v-bi-compare',
      'v-geng',
      'v-zui',
      'v-heshi',
      'v-shuang',
      'v-daxiao',
      'v-dazhe',
      'v-fukuan',
      'v-biedi',
    ],
    dialogue: [
      {
        speaker: 'Khách',
        role: 'Người mua',
        hanzi: '你好，我可以试试这双黑色的运动鞋吗？',
        pinyin: 'Nǐ hǎo, wǒ kěyǐ shìshi zhè shuāng hēisè de yùndòngxié ma?',
        meaning: 'Chào bạn, tôi có thể thử đôi giày thể thao màu đen này không?',
      },
      {
        speaker: 'Nhân viên',
        role: 'Người bán',
        hanzi: '当然可以！还有白色和蓝色，您喜欢什么颜色？',
        pinyin: 'Dāngrán kěyǐ! Hái yǒu báisè hé lánsè, nín xǐhuan shénme yánsè?',
        meaning: 'Tất nhiên là được ạ! Còn có màu trắng và xanh dương, anh/chị thích màu nào?',
      },
      {
        speaker: 'Khách',
        role: 'Người mua',
        hanzi: '大小很合适，不过这双比那双贵多了。可以便宜一点儿吗？',
        pinyin: 'Dàxiǎo hěn héshì, búguò zhè shuāng bǐ nà shuāng guì duō le. Kěyǐ piányi yìdiǎnr ma?',
        meaning: 'Kích cỡ rất vừa vặn, nhưng đôi này đắt hơn đôi kia nhiều quá. Giảm giá chút được không?',
        note: 'A 比 B + Tính từ + 多了 = A hơn B nhiều lắm',
      },
      {
        speaker: 'Nhân viên',
        role: 'Người bán',
        hanzi: '今天周末打八折，手机付款更方便！',
        pinyin: 'Jīntiān zhōumò dǎ bā zhé, shǒujī fùkuǎn gèng fāngbiàn!',
        meaning: 'Hôm nay cuối tuần giảm còn 80% đấy ạ, thanh toán qua điện thoại càng tiện hơn!',
      },
    ],
    grammar: [
      {
        id: 'g-19-bi-compare',
        title: 'Câu so sánh hơn với giới từ 比 (bǐ — so với)',
        pattern: [
          { label: 'Đối tượng A', chinese: '这件', color: 'indigo' },
          { label: '比', chinese: 'bǐ', color: 'vermilion' },
          { label: 'Đối tượng B', chinese: '那件', color: 'gold' },
          { label: 'Tính từ (+ 多了/一点儿)', chinese: '便宜多了', color: 'jade' },
        ],
        explanation:
          'Trong câu chữ 比, tuyệt đối KHÔNG thêm 很 hay 非常 trước tính từ. Để nói hơn nhiều dùng thêm 多了 phía sau; hơn một chút dùng 一点儿.',
        vietnameseComparison: 'Sai kinh điển hay gặp: "他比我很高" ✗ → Đúng: "他比我高" hoặc "他比我高得多" ✓.',
        examples: [
          { hanzi: '白色的比黑色的更漂亮。', pinyin: 'Báisè de bǐ hēisè de gèng piàoliang.', meaning: 'Cái màu trắng đẹp hơn cái màu đen.' },
          { hanzi: '坐地铁比坐出租车便宜多了。', pinyin: 'Zuò dìtiě bǐ zuò chūzūchē piányi duō le.', meaning: 'Đi tàu điện ngầm rẻ hơn đi taxi nhiều.' },
        ],
      },
      {
        id: 'g-19-youdianr-yidianr',
        title: 'Phân biệt 有点儿 + Tính từ  vs  Tính từ + 一点儿',
        pattern: [
          { label: '有点儿', chinese: 'đứng TRƯỚC tính từ', color: 'vermilion' },
          { label: 'Tính từ', chinese: '贵 / 大', color: 'jade' },
          { label: '一点儿', chinese: 'đứng SAU tính từ', color: 'gold' },
        ],
        explanation:
          '有点儿 mang nghĩa "hơi..." (thường chê nhẹ); 一点儿 đặt sau tính từ mang nghĩa "...hơn một chút" (dùng khi đề nghị, so sánh).',
        vietnameseComparison: 'Nhớ vị trí TRƯỚC vs SAU là không bao giờ nhầm: 有点儿贵 (hơi đắt) vs 便宜一点儿 (rẻ chút).',
        examples: [
          { hanzi: '这双鞋有点儿小，有没有大一点儿的？', pinyin: 'Zhè shuāng xié yǒudiǎnr xiǎo, yǒu méiyǒu dà yìdiǎnr de?', meaning: 'Đôi giày này hơi chật, có đôi nào to hơn chút không?' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-19-1',
        vietnamesePrompt: 'Chiếc áo này đắt hơn chiếc kia nhiều.',
        tokens: ['这件', '衣服', '比', '那件', '贵多了'],
        pinyinFull: 'Zhè jiàn yīfu bǐ nà jiàn guì duō le.',
        hint: 'A + 比 + B + Tính từ + 多了',
      },
      {
        id: 'se-19-2',
        vietnamesePrompt: 'Đôi giày này hơi đắt, có thể rẻ hơn chút không?',
        tokens: ['这双鞋', '有点儿贵，', '可以', '便宜', '一点儿吗？'],
        pinyinFull: 'Zhè shuāng xié yǒudiǎnr guì, kěyǐ piányi yìdiǎnr ma?',
        hint: '有点儿 trước 贵, 一点儿 sau 便宜',
      },
    ],
    quiz: [
      {
        id: 'q-19-1',
        prompt: 'Câu so sánh nào sau đây ĐÚNG ngữ pháp?',
        options: ['今天比昨天很冷。', '今天比昨天冷多了。', '今天冷比昨天很。', '今天比昨天非常冷。'],
        correctIndex: 1,
        explanation: 'Không dùng 很 / 非常 trong câu chữ 比; muốn nhấn mạnh mức độ thì thêm 多了 sau tính từ.',
      },
      {
        id: 'q-19-2',
        prompt: 'Một chiếc áo giá gốc 100 tệ, cửa hàng treo biển "打七折" nghĩa là giá bao nhiêu?',
        options: ['30 tệ', '70 tệ', '107 tệ', '17 tệ'],
        correctIndex: 1,
        explanation: '打七折 nghĩa là trả 70% giá gốc = 70 tệ (tức được giảm 30%).',
      },
      {
        id: 'q-19-3',
        prompt: 'Lượng từ nào dùng đúng cho "giày" (鞋) và "đũa" (筷子)?',
        options: ['件 (jiàn)', '双 (shuāng)', '条 (tiáo)', '本 (běn)'],
        correctIndex: 1,
        explanation: '双 (shuāng - đôi) dùng cho đồ vật đi thành cặp như 一双鞋, 一双筷子.',
      },
    ],
  },

  // ===================== BÀI 20 =====================
  {
    id: 'lesson-20',
    number: 20,
    title: 'Nhà hàng & Khẩu vị',
    chineseTitle: '请给我看看菜单',
    pinyinTitle: 'Qǐng gěi wǒ kànkan càidān',
    level: 'HSK 2',
    estimatedMinutes: 20,
    summary:
      'Gọi món ăn đồ uống chuyên nghiệp tại nhà hàng Trung Quốc, miêu tả khẩu vị (辣, 甜, 咸, 味道), yêu cầu thêm món với 再 + Động từ và thanh toán (买单).',
    objectives: [
      'Gọi phục vụ (服务员), xem thực đơn (菜单), gọi món (点菜) và tính tiền (买单)',
      'Diễn đạt khẩu vị món ăn: 辣 (cay), 甜 (ngọt), 咸 (mặn), 好吃 (ngon)',
      'Sử dụng đúng phó từ 再 (lại/thêm lần nữa) trong lời đề nghị lịch sự',
    ],
    culturalTip: {
      title: 'Dùng đũa lịch sự trên bàn ăn Trung Hoa',
      content:
        'Khi dùng 筷子 (đũa), tránh cắm thẳng đôi đũa vào bát cơm (vì giống thắp hương cúng) và không gõ đũa vào bát. Khi khen đầu bếp hoặc mời bạn, nói "请慢用！" (Chúc ngon miệng!).',
    },
    vocabIds: [
      'v-kafei',
      'v-haochi',
      'v-fuwuyuan',
      'v-maidan',
      'v-caidan',
      'v-diancai',
      'v-la',
      'v-tian',
      'v-xian-salty',
      'v-weidao',
      'v-kuaizi',
      'v-yinliao',
      'v-zai-again',
      'v-bao-full',
    ],
    dialogue: [
      {
        speaker: 'Khách',
        role: 'Thực khách',
        hanzi: '服务员，请给我们菜单，我们要点菜。',
        pinyin: 'Fúwùyuán, qǐng gěi wǒmen càidān, wǒmen yào diǎncài.',
        meaning: 'Phục vụ ơi, làm ơn cho chúng tôi thực đơn, chúng tôi muốn gọi món.',
      },
      {
        speaker: 'Phục vụ',
        role: '服务员',
        hanzi: '好的，请问你们能吃辣吗？我们家的水煮鱼味道特别好。',
        pinyin: 'Hǎo de, qǐngwèn nǐmen néng chī là ma? Wǒmen jiā de shuǐzhǔyú wèidao tèbié hǎo.',
        meaning: 'Vâng ạ, xin hỏi quý khách ăn cay được không? Món cá luộc cay nhà em vị đặc biệt ngon ạ.',
      },
      {
        speaker: 'Khách',
        role: 'Thực khách',
        hanzi: '我不太能吃辣，也不要太咸。再来两杯冰咖啡和一瓶饮料吧。',
        pinyin: 'Wǒ bú tài néng chī là, yě búyào tài xián. Zài lái liǎng bēi bīng kāfēi hé yì píng yǐnliào ba.',
        meaning: 'Tôi không ăn được cay lắm, cũng đừng mặn quá nhé. Cho thêm 2 ly cà phê đá và 1 chai nước ngọt nữa.',
        note: '再来... = gọi thêm / lấy thêm...',
      },
      {
        speaker: 'Khách',
        role: 'Thực khách',
        hanzi: '今天的菜太好吃了，我吃饱了！服务员，买单！',
        pinyin: 'Jīntiān de cài tài hǎochī le, wǒ chībǎo le! Fúwùyuán, mǎidān!',
        meaning: 'Món hôm nay ngon quá, tôi ăn no rồi! Phục vụ ơi, tính tiền!',
      },
    ],
    grammar: [
      {
        id: 'g-20-zai-again',
        title: 'Phó từ 再 (zài — thêm lần nữa / lặp lại chưa xảy ra)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '请 / 我们', color: 'indigo' },
          { label: '再', chinese: 'zài', color: 'vermilion' },
          { label: 'Động từ', chinese: '来一碗 / 吃一点儿', color: 'jade' },
        ],
        explanation:
          '再 dùng cho hành động lặp lại hoặc bổ sung trong tương lai (hoặc trong câu đề nghị gọi thêm món). Khác với 又 (yòu) dùng cho việc đã xảy ra rồi.',
        vietnameseComparison: 'Rất giống "thêm / lại" khi gọi đồ: 再来一杯 (cho thêm 1 ly nữa), 再看看 (xem lại chút).',
        examples: [
          { hanzi: '服务员，请再给我一双筷子。', pinyin: 'Fúwùyuán, qǐng zài gěi wǒ yì shuāng kuàizi.', meaning: 'Phục vụ ơi, làm ơn cho tôi thêm một đôi đũa nữa.' },
          { hanzi: '这个菜很好吃，我想再点一盘。', pinyin: 'Zhège cài hěn hǎochī, wǒ xiǎng zài diǎn yì pán.', meaning: 'Món này ngon lắm, tôi muốn gọi thêm một đĩa nữa.' },
        ],
      },
      {
        id: 'g-20-result-bao',
        title: 'Bổ ngữ kết quả với 饱 (bǎo — no): 吃饱了 / 喝饱了',
        pattern: [
          { label: 'Động từ', chinese: '吃 / 喝', color: 'indigo' },
          { label: '饱', chinese: 'bǎo (no)', color: 'vermilion' },
          { label: '了', chinese: 'le', color: 'gold' },
        ],
        explanation:
          'Ghép trực tiếp tính từ 饱 sau 吃 thành động-bổ ngữ kết quả 吃饱 (ăn no). Phủ định là 没吃饱 (chưa ăn no).',
        vietnameseComparison: 'Giống hệt tiếng Việt "ăn no rồi" (吃饱了).',
        examples: [
          { hanzi: '你吃饱了吗？不够的话再吃点儿。', pinyin: 'Nǐ chībǎo le ma? Búgòu de huà zài chī diǎnr.', meaning: 'Bạn ăn no chưa? Nếu chưa đủ thì ăn thêm chút nữa.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-20-1',
        vietnamesePrompt: 'Làm ơn cho tôi thêm một đôi đũa nữa.',
        tokens: ['请', '再', '给我', '一双', '筷子'],
        pinyinFull: 'Qǐng zài gěi wǒ yì shuāng kuàizi.',
        hint: '请 + 再 + 给我 + 一双 + 筷子',
      },
      {
        id: 'se-20-2',
        vietnamesePrompt: 'Món này không cay, hương vị rất ngon.',
        tokens: ['这个菜', '不辣，', '味道', '很', '好吃'],
        pinyinFull: 'Zhège cài bú là, wèidao hěn hǎochī.',
        hint: '这个菜 + 不辣 + 味道 + 很好吃',
      },
    ],
    quiz: [
      {
        id: 'q-20-1',
        prompt: 'Để gọi thêm một bát cơm nữa, bạn nói thế nào cho tự nhiên?',
        audioText: '请再来一碗米饭',
        options: ['请又来一碗米饭。', '请再来一碗米饭。', '请吃饱一碗米饭。', '请买单一碗米饭。'],
        correctIndex: 1,
        explanation: 'Dùng 再 (zài) cho hành động thêm/lặp lại sắp diễn ra hoặc trong lời đề nghị.',
      },
      {
        id: 'q-20-2',
        prompt: 'Bộ ba tính từ vị giác 辣 — 甜 — 咸 lần lượt có nghĩa là gì?',
        options: ['Chua — Cay — Đắng', 'Cay — Ngọt — Mặn', 'Ngọt — Mặn — Nhạt', 'Cay — Mặn — Đắng'],
        correctIndex: 1,
        explanation: '辣 (là) = cay, 甜 (tián) = ngọt, 咸 (xián) = mặn.',
      },
      {
        id: 'q-20-3',
        prompt: 'Sau khi ăn xong và muốn gọi tính tiền, bạn nói gì với nhân viên?',
        options: ['点菜！', '菜单！', '买单！', '吃饱！'],
        correctIndex: 2,
        explanation: '买单 (mǎidān) = tính tiền / thanh toán.',
      },
    ],
  },

  // ===================== BÀI 21 =====================
  {
    id: 'lesson-21',
    number: 21,
    title: 'Thuê nhà & Không gian sống',
    chineseTitle: '我住在一套安静的房子里',
    pinyinTitle: 'Wǒ zhù zài yí tào ānjìng de fángzi lǐ',
    level: 'HSK 2',
    estimatedMinutes: 20,
    summary:
      'Miêu tả phòng ở, đồ nội thất (桌子, 椅子, 床, 窗户), vị trí xung quanh (对面, 附近), môi trường sống (干净, 安静) và hỏi chuyện thuê nhà (房租).',
    objectives: [
      'Gọi tên các đồ dùng và không gian trong nhà: 房间, 桌子, 椅子, 床, 门, 窗户',
      'Dùng chính xác cụm phương vị 对面 (đối diện), 附近 (gần đây) và động từ 住',
      'Miêu tả ưu nhược điểm căn hộ bằng cặp tính từ 又...又... (vừa... vừa...)',
    ],
    culturalTip: {
      title: 'Xem hướng nhà & ánh sáng khi thuê nhà ở Trung Quốc',
      content:
        'Người Trung Quốc rất thích phòng "朝南" (hướng Nam) vì mùa đông đón nắng ấm áp, mùa hè thoáng gió. Khi đi xem phòng thường hỏi ngay: "房租一个月多少钱？" (Tiền thuê nhà 1 tháng bao nhiêu?).',
    },
    vocabIds: [
      'v-fangjian',
      'v-fangzi',
      'v-zhuozi',
      'v-yizi',
      'v-chuang',
      'v-men',
      'v-chuanghu',
      'v-duimian',
      'v-fujin',
      'v-ganjing',
      'v-anjing',
      'v-zhu-live',
      'v-fangzu',
    ],
    dialogue: [
      {
        speaker: 'Hùng',
        role: 'Người hỏi thuê',
        hanzi: '请问，这套房子附近环境怎么样？安静吗？',
        pinyin: 'Qǐngwèn, zhè tào fángzi fùjìn huánjìng zěnmeyàng? Ānjìng ma?',
        meaning: 'Xin hỏi, môi trường xung quanh căn nhà này thế nào ạ? Có yên tĩnh không?',
      },
      {
        speaker: 'Chủ nhà',
        role: 'Chủ trọ',
        hanzi: '非常安静，房间也打扫得很干净！对面就是一个公园。',
        pinyin: 'Fēicháng ānjìng, fángjiān yě dǎsǎo de hěn gānjìng! Duìmiàn jiù shì yí gè gōngyuán.',
        meaning: 'Rất yên tĩnh, phòng cũng dọn rất sạch sẽ! Đối diện ngay là một công viên.',
      },
      {
        speaker: 'Hùng',
        role: 'Người hỏi thuê',
        hanzi: '里面有桌子、椅子和床吗？窗户大不大？',
        pinyin: 'Lǐmiàn yǒu zhuōzi, yǐzi hé chuáng ma? Chuānghu dà bu dà?',
        meaning: 'Bên trong có bàn, ghế và giường không ạ? Cửa sổ có rộng không?',
      },
      {
        speaker: 'Chủ nhà',
        role: 'Chủ trọ',
        hanzi: '都有，窗户很大！而且房租比附近别的房子便宜。',
        pinyin: 'Dōu yǒu, chuānghu hěn dà! Érqiě fángzū bǐ fùjìn biéde fángzi piányi.',
        meaning: 'Có đủ cả, cửa sổ rất rộng! Hơn nữa tiền thuê rẻ hơn các nhà khác quanh đây.',
      },
    ],
    grammar: [
      {
        id: 'g-21-you-you',
        title: 'Miêu tả hai đặc điểm song song: 又 + Tính từ 1 + 又 + Tính từ 2',
        pattern: [
          { label: 'Chủ ngữ', chinese: '这个房间', color: 'indigo' },
          { label: '又', chinese: 'yòu (vừa)', color: 'vermilion' },
          { label: 'Tính từ 1', chinese: '干净', color: 'jade' },
          { label: '又 + Tính từ 2', chinese: '又安静', color: 'gold' },
        ],
        explanation:
          'Cấu trúc 又 A 又 B dùng để kết nối hai tính chất cùng tích cực hoặc cùng tiêu cực của một sự vật.',
        vietnameseComparison: 'Giống hệt "vừa... vừa..." trong tiếng Việt: 又大又亮 (vừa rộng vừa sáng), 又便宜又好吃 (vừa rẻ vừa ngon).',
        examples: [
          { hanzi: '我住的房间又干净又安静。', pinyin: 'Wǒ zhù de fángjiān yòu gānjìng yòu ānjìng.', meaning: 'Căn phòng tôi ở vừa sạch sẽ vừa yên tĩnh.' },
        ],
      },
      {
        id: 'g-21-zhu-zai',
        title: 'Cấu trúc nơi ở: 住 + 在 + Địa điểm',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '住在', chinese: 'zhù zài', color: 'vermilion' },
          { label: 'Địa điểm', chinese: '学校附近 / 三楼', color: 'jade' },
        ],
        explanation:
          'Một số động từ chỉ vị trí/tồn tại như 住 (sống/ở), 坐 (ngồi), 放 (đặt) đặt cụm 在 + Địa điểm ở PHÍA SAU động từ.',
        vietnameseComparison: 'Giống tiếng Việt: "Tôi sống ở gần trường học" (我住在学校附近).',
        examples: [
          { hanzi: '他住在地铁站对面。', pinyin: 'Tā zhù zài dìtiězhàn duìmiàn.', meaning: 'Anh ấy sống ở đối diện ga tàu điện ngầm.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-21-1',
        vietnamesePrompt: 'Phòng của tôi vừa sạch sẽ vừa yên tĩnh.',
        tokens: ['我的', '房间', '又', '干净', '又安静'],
        pinyinFull: 'Wǒ de fángjiān yòu gānjìng yòu ānjìng.',
        hint: '我的房间 + 又 + 干净 + 又 + 安静',
      },
      {
        id: 'se-21-2',
        vietnamesePrompt: 'Đối diện nhà tôi là một công viên.',
        tokens: ['我家', '对面', '是', '一个', '公园'],
        pinyinFull: 'Wǒ jiā duìmiàn shì yí gè gōngyuán.',
        hint: '我家 + 对面 + 是 + 一个公园',
      },
    ],
    quiz: [
      {
        id: 'q-21-1',
        prompt: 'Hai từ 桌子 (cái bàn) và 椅子 (cái ghế) đều có chung bộ thủ nào?',
        options: ['Bộ 氵 (thủy)', 'Bộ 木 (mộc)', 'Bộ 口 (khẩu)', 'Bộ 亻 (nhân)'],
        correctIndex: 1,
        explanation: 'Bàn ghế truyền thống làm bằng gỗ nên cả 桌 và 椅 đều mang bộ 木 (mộc).',
      },
      {
        id: 'q-21-2',
        prompt: 'Câu nào dịch đúng câu "Cửa hàng ở đối diện nhà tôi"?',
        options: ['商店在我家附近。', '商店在我家对面。', '商店在我家里面。', '商店离我家很远。'],
        correctIndex: 1,
        explanation: '对面 (duìmiàn) = đối diện; 附近 (fùjìn) = gần đây/lân cận.',
      },
      {
        id: 'q-21-3',
        prompt: 'Nghe và chọn đáp án đúng về căn phòng:',
        audioText: '这个房间又干净又安静，房租也不贵。',
        options: ['Phòng hơi ồn nhưng rất rẻ', 'Phòng vừa sạch vừa yên tĩnh, tiền thuê cũng không đắt', 'Phòng rất nhỏ và đắt', 'Phòng không có bàn ghế'],
        correctIndex: 1,
        explanation: '又干净又安静 = vừa sạch vừa yên tĩnh; 房租也不贵 = tiền thuê cũng không đắt.',
      },
    ],
  },

  // ===================== BÀI 22 =====================
  {
    id: 'lesson-22',
    number: 22,
    title: 'Trải nghiệm quá khứ với 过',
    chineseTitle: '我去过北京和长城',
    pinyinTitle: 'Wǒ qùguo Běijīng hé Chángchéng',
    level: 'HSK 2',
    estimatedMinutes: 22,
    summary:
      'Kể về những chuyến du lịch và trải nghiệm từng có trong đời bằng trợ từ động thái 过 (V + 过), phân biệt 过 với 了 và sử dụng số thứ tự 第一次.',
    objectives: [
      'Nắm vững cấu trúc khẳng định, phủ định và nghi vấn với 过 (V + 过 / 没 V + 过 / V + 过...没有)',
      'Phân biệt chính xác trợ từ 过 (kinh nghiệm từng trải) và 了 (hoàn thành sự việc)',
      'Giao tiếp về chủ đề du lịch: đặt vé máy bay (机票), khách sạn (酒店), hộ chiếu (护照)',
    ],
    culturalTip: {
      title: 'Câu tục ngữ "不到长城非好汉"',
      content:
        'Khi đến Bắc Kinh du lịch, người ta hay nhắc câu "不到长城非好汉" (Bú dào Chángchéng fēi hǎohàn — Chưa lên Trường Thành chưa phải hảo hán). Ngoài ra, lượng từ cho số lần đi lại là 次 (cì): 去过两次 (đã từng đi 2 lần).',
    },
    vocabIds: [
      'v-lvyou',
      'v-guo-exp',
      'v-changcheng',
      'v-fengjing',
      'v-paizhao',
      'v-zhaopian',
      'v-shanghai',
      'v-yiqian',
      'v-diyici',
      'v-jiudian',
      'v-huzhao',
      'v-jipiao',
      'v-nanwang',
    ],
    dialogue: [
      {
        speaker: 'Linh',
        role: 'Bạn học',
        hanzi: '你以前去过中国旅游吗？',
        pinyin: 'Nǐ yǐqián qùguo Zhōngguó lǚyóu ma?',
        meaning: 'Trước đây bạn từng đi Trung Quốc du lịch chưa?',
      },
      {
        speaker: 'Nam',
        role: 'Bạn học',
        hanzi: '去过！我去年去过北京和上海，还爬过长城呢！',
        pinyin: 'Qùguo! Wǒ qùnián qùguo Běijīng hé Shànghǎi, hái páguo Chángchéng ne!',
        meaning: 'Từng đi rồi! Năm ngoái mình từng đi Bắc Kinh và Thượng Hải, còn leo Vạn Lý Trường Thành nữa!',
        note: 'Trả lời ngắn gọn câu hỏi V + 过 dùng: 去过 / 没去过',
      },
      {
        speaker: 'Linh',
        role: 'Bạn học',
        hanzi: '长城的风景一定很美吧？你拍了很多照片吗？',
        pinyin: 'Chángchéng de fēngjǐng yídìng hěn měi ba? Nǐ pāi le hěnduō zhàopiàn ma?',
        meaning: 'Phong cảnh Trường Thành chắc đẹp lắm nhỉ? Bạn chụp nhiều ảnh không?',
      },
      {
        speaker: 'Nam',
        role: 'Bạn học',
        hanzi: '对，那是我第一次坐飞机出国，真是太难忘了！',
        pinyin: 'Duì, nà shì wǒ dì-yī cì zuò fēijī chūguó, zhēn shì tài nánwàng le!',
        meaning: 'Đúng vậy, đó là lần đầu tiên mình đi máy bay ra nước ngoài, thật sự quá khó quên!',
      },
    ],
    grammar: [
      {
        id: 'g-22-guo-exp',
        title: 'Trải nghiệm quá khứ với 过 (guo — đã từng)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '(没) + Động từ', chinese: '(méi) qù / chī', color: 'vermilion' },
          { label: '过', chinese: 'guo', color: 'gold' },
          { label: 'Tân ngữ', chinese: '北京 / 烤鸭', color: 'jade' },
        ],
        explanation:
          'Động từ + 过 nhấn mạnh một trải nghiệm đã từng xảy ra trong quá khứ (thường nay đã kết thúc). Phủ định là 没(有) + Động từ + 过 (KHÔNG bỏ 过 khi phủ định!).',
        vietnameseComparison: 'Giống "đã từng..." và "chưa từng..." trong tiếng Việt.',
        examples: [
          { hanzi: '我吃过北京烤鸭，很好吃。', pinyin: 'Wǒ chīguo Běijīng kǎoyā, hěn hǎochī.', meaning: 'Tôi từng ăn vịt quay Bắc Kinh rồi, rất ngon.' },
          { hanzi: '我以前没去过上海。', pinyin: 'Wǒ yǐqián méi qùguo Shànghǎi.', meaning: 'Trước đây tôi chưa từng đi Thượng Hải.' },
        ],
      },
      {
        id: 'g-22-di-ci',
        title: 'Số thứ tự lần đầu tiên: 第 + Số + 次',
        pattern: [
          { label: '第', chinese: 'dì', color: 'vermilion' },
          { label: 'Số từ', chinese: '一 / 二 / 三', color: 'gold' },
          { label: '次', chinese: 'cì (lần)', color: 'jade' },
        ],
        explanation:
          'Thêm 第 trước số từ để tạo số thứ tự: 第一 (thứ nhất), 第二 (thứ hai). Ghép với lượng từ 次 để chỉ lần thứ mấy.',
        vietnameseComparison: 'Âm Hán-Việt là "Đệ nhất thứ" = lần đầu tiên.',
        examples: [
          { hanzi: '这是我第一次来河内。', pinyin: 'Zhè shì wǒ dì-yī cì lái Hénèi.', meaning: 'Đây là lần đầu tiên tôi đến Hà Nội.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-22-1',
        vietnamesePrompt: 'Tôi chưa từng đi Thượng Hải.',
        tokens: ['我', '没', '去过', '上海'],
        pinyinFull: 'Wǒ méi qùguo Shànghǎi.',
        hint: 'Phủ định giữ nguyên 过: 没 + Động từ + 过',
      },
      {
        id: 'se-22-2',
        vietnamesePrompt: 'Đây là lần đầu tiên tôi đi máy bay.',
        tokens: ['这', '是', '我', '第一次', '坐飞机'],
        pinyinFull: 'Zhè shì wǒ dì-yī cì zuò fēijī.',
        hint: '这是我 + 第一次 + 坐飞机',
      },
    ],
    quiz: [
      {
        id: 'q-22-1',
        prompt: 'Phủ định của câu "我去过长城" (Tôi từng đi Trường Thành) là gì?',
        options: ['我不去过长城', '我没去长城', '我没去过长城', '我去没过长城'],
        correctIndex: 2,
        explanation: 'Phủ định trải nghiệm với 过 phải giữ nguyên chữ 过: 我没去过长城.',
      },
      {
        id: 'q-22-2',
        prompt: 'Đi du lịch nước ngoài, giấy tờ nào dùng làm hộ chiếu?',
        audioText: '护照和机票',
        options: ['照片 (zhàopiàn)', '护照 (hùzhào)', '酒店 (jiǔdiàn)', '风景 (fēngjǐng)'],
        correctIndex: 1,
        explanation: '护照 = hộ chiếu; 机票 = vé máy bay.',
      },
      {
        id: 'q-22-3',
        prompt: 'Lượng từ nào đi cùng 照片 (bức ảnh)?',
        options: ['本 (běn)', '张 (zhāng)', '双 (shuāng)', '口 (kǒu)'],
        correctIndex: 1,
        explanation: 'Ảnh mỏng phẳng dùng lượng từ 张 (zhāng): 一张照片.',
      },
    ],
  },

  // ===================== BÀI 23 =====================
  {
    id: 'lesson-23',
    number: 23,
    title: 'Trạng thái tiếp diễn với 着',
    chineseTitle: '她笑着说，手里拿着书',
    pinyinTitle: 'Tā xiàozhe shuō, shǒulǐ názhe shū',
    level: 'HSK 2',
    estimatedMinutes: 20,
    summary:
      'Diễn tả trạng thái tĩnh đang duy trì (门开着, 墙上挂着画), trang phục đang mặc trên người (穿着, 戴着) và hai hành động đồng hành kiểu V1着 + V2 (笑着说).',
    objectives: [
      'Phân biệt trợ từ 着 (trạng thái duy trì) với 正在 (hành động đang diễn ra)',
      'Sử dụng mẫu câu tồn tại: Địa điểm + V着 + Danh từ (墙上挂着地图)',
      'Sử dụng cấu trúc V1着 + V2 để miêu tả cách thức đi kèm hành động (笑着说, 站着听)',
    ],
    culturalTip: {
      title: 'Phân biệt "穿着" (mặc) và "戴着" (đeo/đội)',
      content:
        'Quần áo, giày dép, váy dùng 穿 (chuān): 穿着衬衫. Còn phụ kiện như kính mắt (眼镜), mũ (帽子), đồng hồ, khẩu trang dùng 戴 (dài): 戴着眼镜!',
    },
    vocabIds: [
      'v-zhe-asp',
      'v-na-take',
      'v-xiao-laugh',
      'v-zhanzhe',
      'v-zuozhe',
      'v-kaizhe',
      'v-guan',
      'v-yanjing-eye',
      'v-yanjing-glass',
      'v-shou-hand',
      'v-bao-bag',
      'v-deng-light',
      'v-gua',
    ],
    dialogue: [
      {
        speaker: 'An',
        role: 'Sinh viên',
        hanzi: '你看，教室的门开着，灯也亮着，老师在里面吗？',
        pinyin: 'Nǐ kàn, jiàoshì de mén kāizhe, dēng yě liàngzhe, lǎoshī zài lǐmiàn ma?',
        meaning: 'Bạn nhìn kìa, cửa lớp học đang mở, đèn cũng đang sáng, thầy giáo có ở bên trong không?',
      },
      {
        speaker: 'Hoa',
        role: 'Bạn học',
        hanzi: '在呢！里面坐着几个同学，王老师正笑着说话呢。',
        pinyin: 'Zài ne! Lǐmiàn zuòzhe jǐ gè tóngxué, Wáng lǎoshī zhèng xiàozhe shuōhuà ne.',
        meaning: 'Có đấy! Bên trong đang có mấy bạn ngồi, thầy Vương đang vừa cười vừa nói chuyện kìa.',
        note: '笑着说话 = mỉm cười nói chuyện (V1着 + V2)',
      },
      {
        speaker: 'An',
        role: 'Sinh viên',
        hanzi: '那个戴着眼镜、手里拿着包的人是谁？',
        pinyin: 'Nàge dàizhe yǎnjìng, shǒulǐ názhe bāo de rén shì shéi?',
        meaning: 'Người đang đeo kính, trên tay cầm chiếc túi kia là ai thế?',
      },
      {
        speaker: 'Hoa',
        role: 'Bạn học',
        hanzi: '那是新来的留学生。我们别站在门口了，进去吧！别忘了关门。',
        pinyin: 'Nà shì xīn lái de liúxuéshēng. Wǒmen bié zhàn zài ménkǒu le, jìnqu ba! Bié wàng le guān mén.',
        meaning: 'Đó là du học sinh mới tới đấy. Tụi mình đừng đứng ở cửa nữa, vào thôi! Đừng quên đóng cửa nhé.',
      },
    ],
    grammar: [
      {
        id: 'g-23-zhe-state',
        title: 'Trạng thái duy trì & Câu tồn tại với 着 (zhe)',
        pattern: [
          { label: 'Nơi chốn', chinese: '桌子上 / 墙上', color: 'indigo' },
          { label: 'Động từ + 着', chinese: '放着 / 挂着', color: 'vermilion' },
          { label: 'Danh từ', chinese: '一本书 / 一张地图', color: 'jade' },
        ],
        explanation:
          'Động từ + 着 diễn tả trạng thái kết quả của hành động vẫn đang được giữ nguyên (mở sẵn, treo sẵn, đặt sẵn). Phủ định dùng 没 + Động từ + 着.',
        vietnameseComparison: 'Ví dụ: 门开着 (cửa đang mở sẵn), 门没关着 (cửa không đang đóng).',
        examples: [
          { hanzi: '墙上挂着一张中国地图。', pinyin: 'Qiáng shàng guàzhe yì zhāng Zhōngguó dìtú.', meaning: 'Trên tường đang treo một tấm bản đồ Trung Quốc.' },
          { hanzi: '他手里拿着一杯咖啡。', pinyin: 'Tā shǒulǐ názhe yì bēi kāfēi.', meaning: 'Trên tay anh ấy đang cầm một ly cà phê.' },
        ],
      },
      {
        id: 'g-23-v1zhe-v2',
        title: 'Hành động đi kèm tư thế: Động từ 1 + 着 + Động từ 2',
        pattern: [
          { label: 'Chủ ngữ', chinese: '她 / 我们', color: 'indigo' },
          { label: 'V1 + 着 (trạng thái kèm)', chinese: '笑着 / 站着', color: 'vermilion' },
          { label: 'V2 (hành động chính)', chinese: '说 / 听', color: 'jade' },
        ],
        explanation:
          'Động từ 1 + 着 miêu tả dáng vẻ, tư thế kèm theo khi thực hiện Động từ 2.',
        vietnameseComparison: 'Giống tiếng Việt: "vừa cười vừa nói" (笑着说), "đứng nghe" (站着听), "ngồi xem" (坐着看).',
        examples: [
          { hanzi: '她总是笑着和大家打招呼。', pinyin: 'Tā zǒngshì xiàozhe hé dàjiā dǎ zhāohu.', meaning: 'Cô ấy luôn mỉm cười chào hỏi mọi người.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-23-1',
        vietnamesePrompt: 'Trên tường đang treo một tấm bản đồ.',
        tokens: ['墙上', '挂着', '一张', '地图'],
        pinyinFull: 'Qiáng shàng guàzhe yì zhāng dìtú.',
        hint: 'Nơi chốn (墙上) + Động từ着 (挂着) + Tân ngữ',
      },
      {
        id: 'se-23-2',
        vietnamesePrompt: 'Cô ấy mỉm cười nói chuyện với tôi.',
        tokens: ['她', '笑着', '跟我', '说话'],
        pinyinFull: 'Tā xiàozhe gēn wǒ shuōhuà.',
        hint: 'Chủ ngữ + 笑着 + 跟我说话',
      },
    ],
    quiz: [
      {
        id: 'q-23-1',
        prompt: 'Phân biệt hai từ "眼睛" và "眼镜": từ nào nghĩa là "kính mắt"?',
        options: ['眼睛 (yǎnjing)', '眼镜 (yǎnjìng)', 'Cả hai đều giống nhau', '眼晴'],
        correctIndex: 1,
        explanation: '眼睛 (thanh nhẹ, bộ 目) = đôi mắt; 眼镜 (thanh 4, bộ 王 + 镜) = kính mắt.',
      },
      {
        id: 'q-23-2',
        prompt: 'Câu nào miêu tả đúng trạng thái "cửa phòng vẫn đang mở"?',
        options: ['门开了。', '门开着呢。', '门正在开。', '门开过。'],
        correctIndex: 1,
        explanation: '门开着呢 diễn tả trạng thái cửa đang duy trì ở trạng thái mở.',
      },
      {
        id: 'q-23-3',
        prompt: 'Để nói "ngồi xem ti vi", cấu trúc nào chuẩn xác nhất?',
        options: ['看电视坐着', '坐看电视着', '坐着看电视', '坐了看电视'],
        correctIndex: 2,
        explanation: 'Tư thế đi kèm đứng trước hành động chính: 坐着看电视 (V1着 + V2).',
      },
    ],
  },

  // ===================== BÀI 24 =====================
  {
    id: 'lesson-24',
    number: 24,
    title: 'Đánh giá mức độ với 得',
    chineseTitle: '你的汉语说得真流利！',
    pinyinTitle: 'Nǐ de Hànyǔ shuō de zhēn liúlì!',
    level: 'HSK 2',
    estimatedMinutes: 22,
    summary:
      'Thành thạo Bổ ngữ trình độ với trợ từ 得 (de) để đánh giá kỹ năng làm việc gì đó như thế nào (说得很好, 跑得很快, 写得不错), và lưu ý quan trọng khi động từ có tân ngữ đi kèm!',
    objectives: [
      'Đặt câu đánh giá với Động từ + 得 + 很 + Tính từ (说得很流利, 写得很清楚)',
      'Nắm quy tắc lặp lại động từ khi có tân ngữ: 说汉语说得很标准 (không nói 说得汉语很标准!)',
      'Đặt câu phủ định và câu hỏi chính phản với 得 (说得流利不流利)',
    ],
    culturalTip: {
      title: 'Cách đáp lại khi người Trung Quốc khen "你的中文真好！"',
      content:
        'Người Trung Quốc thường rất hào phóng lời khen với người nước ngoài nói tiếng Trung. Để đáp lại vừa khiêm tốn vừa tự nhiên, bạn có thể cười và nói: "哪里哪里，我还差得远呢！" (Đâu có đâu, tôi còn kém xa lắm!) hoặc "谢谢，我还在努力学习呢！"',
    },
    vocabIds: [
      'v-de-comp',
      'v-pao',
      'v-man',
      'v-liuli',
      'v-qingchu',
      'v-biaozhun',
      'v-fayin',
      'v-renzhen',
      'v-nuli',
      'v-lei',
      'v-cuo',
      'v-dui-right',
      'v-chengji',
    ],
    dialogue: [
      {
        speaker: 'Thầy Vương',
        role: 'Giáo viên',
        hanzi: '阿明，这次口语考试你的成绩不错，发音也很标准！',
        pinyin: 'Āmíng, zhè cì kǒuyǔ kǎoshì nǐ de chéngjì búcuò, fāyīn yě hěn biāozhǔn!',
        meaning: 'A Minh, kỳ thi nói lần này điểm của em rất khá, phát âm cũng rất chuẩn!',
      },
      {
        speaker: 'A Minh',
        role: 'Học viên',
        hanzi: '谢谢老师！因为您平时讲得很清楚，我每天都练习得很认真。',
        pinyin: 'Xièxie lǎoshī! Yīnwèi nín píngshí jiǎng de hěn qīngchu, wǒ měitiān dōu liànxí de hěn rènzhēn.',
        meaning: 'Em cảm ơn thầy! Vì bình thường thầy giảng rất rõ ràng nên ngày nào em cũng luyện rất chăm chỉ.',
      },
      {
        speaker: 'Thầy Vương',
        role: 'Giáo viên',
        hanzi: '你现在说汉语说得越来越流利了，就是有时候说得有点儿快。',
        pinyin: 'Nǐ xiànzài shuō Hànyǔ shuō de yuèláiyuè liúlì le, jiùshì yǒushíhou shuō de yǒudiǎnr kuài.',
        meaning: 'Bây giờ em nói tiếng Hán càng ngày càng trôi chảy rồi, chỉ là thỉnh thoảng nói hơi nhanh chút thôi.',
        note: 'Khi có tân ngữ (汉语) phải lặp lại động từ (说): 说汉语说得...',
      },
      {
        speaker: 'A Minh',
        role: 'Học viên',
        hanzi: '好的，以后我会说得慢一点儿，继续努力！',
        pinyin: 'Hǎo de, yǐhòu wǒ huì shuō de màn yìdiǎnr, jìxù nǔlì!',
        meaning: 'Vâng ạ, sau này em sẽ nói chậm lại một chút và tiếp tục cố gắng ạ!',
      },
    ],
    grammar: [
      {
        id: 'g-24-de-complement',
        title: 'Bổ ngữ trình độ với 得 (de) — Trường hợp KHÔNG có & CÓ tân ngữ',
        pattern: [
          { label: '(Động từ + Tân ngữ)', chinese: '说汉语', color: 'indigo' },
          { label: 'Động từ', chinese: '说', color: 'vermilion' },
          { label: '得', chinese: 'de', color: 'gold' },
          { label: 'Đánh giá', chinese: '很流利 / 不错', color: 'jade' },
        ],
        explanation:
          '得 gắn trực tiếp sau động từ để nối với tính từ đánh giá. Nếu động từ có tân ngữ đi kèm (như 说汉语, 写汉字), BẮT BUỘC phải lặp lại động từ hoặc đưa tân ngữ lên đầu câu!',
        vietnameseComparison: 'Sai hay gặp: "我说得汉语很好" ✗ → Đúng: "我说汉语说得很好" hoặc "我的汉语说得很好" ✓.',
        examples: [
          { hanzi: '他跑得非常快。', pinyin: 'Tā pǎo de fēicháng kuài.', meaning: 'Anh ấy chạy cực kỳ nhanh.' },
          { hanzi: '她写汉字写得很好看。', pinyin: 'Tā xiě Hànzì xiě de hěn hǎokàn.', meaning: 'Cô ấy viết chữ Hán rất đẹp.' },
        ],
      },
      {
        id: 'g-24-de-neg-q',
        title: 'Phủ định và Câu hỏi với bổ ngữ 得',
        pattern: [
          { label: 'Động từ + 得', chinese: '说得', color: 'indigo' },
          { label: '不 + Tính từ / Adj 不 Adj', chinese: '不流利 / 好不好', color: 'vermilion' },
        ],
        explanation:
          'Phủ định đặt 不 ở trước tính từ (sau 得), KHÔNG đặt trước động từ! Ví dụ: 睡得不好 (ngủ không ngon), 写得不错 (viết không tồi).',
        vietnameseComparison: 'Ghi nhớ: Phủ định nằm ở vế đánh giá phía sau 得.',
        examples: [
          { hanzi: '昨天晚上我睡得不太好。', pinyin: 'Zuótiān wǎnshang wǒ shuì de bú tài hǎo.', meaning: 'Tối qua tôi ngủ không được ngon lắm.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-24-1',
        vietnamesePrompt: 'Anh ấy nói tiếng Hán rất lưu loát.',
        tokens: ['他', '说汉语', '说得', '很', '流利'],
        pinyinFull: 'Tā shuō Hànyǔ shuō de hěn liúlì.',
        hint: 'Nhớ lặp lại động từ 说 trước 得!',
      },
      {
        id: 'se-24-2',
        vietnamesePrompt: 'Thầy giáo giảng bài rất rõ ràng.',
        tokens: ['老师', '讲课', '讲得', '非常', '清楚'],
        pinyinFull: 'Lǎoshī jiǎngkè jiǎng de fēicháng qīngchu.',
        hint: '老师 + 讲课 + 讲得 + 非常清楚',
      },
    ],
    quiz: [
      {
        id: 'q-24-1',
        prompt: 'Câu nào ĐÚNG ngữ pháp để khen "Cô ấy viết chữ Hán rất đẹp"?',
        options: ['她写得汉字很好看。', '她写汉字写得很好看。', '她写汉字得很好看。', '她很写汉字得好看。'],
        correctIndex: 1,
        explanation: 'Khi có tân ngữ (汉字) phải lặp lại động từ (写) trước 得: 写汉字写得很好看.',
      },
      {
        id: 'q-24-2',
        prompt: 'Phủ định của "他跑得很快" (Anh ấy chạy rất nhanh) là câu nào?',
        options: ['他不跑得快。', '他跑不快得。', '他跑得不快。', '他没跑得快。'],
        correctIndex: 2,
        explanation: 'Phủ định của bổ ngữ trình độ đặt 不 ngay sau 得: 他跑得不快.',
      },
      {
        id: 'q-24-3',
        prompt: 'Cụm từ "不错" (búcuò) trong giao tiếp mang nghĩa khen ngợi gì?',
        audioText: '你的发音真不错',
        options: ['Rất tệ', 'Khá tốt / Tuyệt lắm (không tồi)', 'Sai hết rồi', 'Quá chậm'],
        correctIndex: 1,
        explanation: '不错 (không sai / không tồi) là cách khen rất tự nhiên nghĩa là "khá tốt / tuyệt đấy".',
      },
    ],
  },

  // ===================== BÀI 25 =====================
  {
    id: 'lesson-25',
    number: 25,
    title: 'Quan hệ nhân quả & Điều kiện',
    chineseTitle: '因为忙，所以没去',
    pinyinTitle: 'Yīnwèi máng, suǒyǐ méi qù',
    level: 'HSK 2',
    estimatedMinutes: 22,
    summary:
      'Kết nối câu phức mạch lạc với ba cặp liên từ xương sống: 因为...所以... (nguyên nhân - kết quả), 虽然...但是... (nhượng bộ) và 如果...就... (điều kiện - giả thiết).',
    objectives: [
      'Dùng chính xác cặp liên từ 因为...所以... và 虽然...但是... (dùng cả 2 vế cùng lúc!)',
      'Đặt câu điều kiện giả thiết với 如果...就... (Nếu... thì...)',
      'Diễn đạt khả năng xảy ra với 可能 (có thể) và chắc chắn với 一定 (nhất định)',
    ],
    culturalTip: {
      title: 'Đừng dịch thói quen tiếng Anh sang tiếng Trung!',
      content:
        'Trong tiếng Anh không được dùng cả "Because" lẫn "So" trong một câu. Nhưng trong tiếng Trung, dùng trọn vẹn cặp "因为..., 所以..." và "虽然..., 但是..." lại là chuẩn mực ngữ pháp rõ ràng và tự nhiên nhất!',
    },
    vocabIds: [
      'v-yinwei',
      'v-suiran',
      'v-suoyi',
      'v-danshi',
      'v-ruguo',
      'v-buguo',
      'v-keneng',
      'v-yiding',
      'v-mang',
      'v-youkong',
      'v-yihou',
      'v-shijian-thing',
      'v-bangmang',
    ],
    dialogue: [
      {
        speaker: 'Lan',
        role: 'Đồng nghiệp',
        hanzi: '昨天你怎么没来参加聚会？是不是工作太忙了？',
        pinyin: 'Zuótiān nǐ zěnme méi lái cānjiā jùhuì? Shì bu shì gōngzuò tài máng le?',
        meaning: 'Hôm qua sao bạn không tới dự tiệc? Có phải công việc bận quá không?',
      },
      {
        speaker: 'Khánh',
        role: 'Đồng nghiệp',
        hanzi: '对啊，因为家里有点儿事，所以我没去成。',
        pinyin: 'Duì a, yīnwèi jiālǐ yǒudiǎnr shì, suǒyǐ wǒ méi qùchéng.',
        meaning: 'Đúng rồi, vì nhà có chút việc nên mình không đi được.',
      },
      {
        speaker: 'Lan',
        role: 'Đồng nghiệp',
        hanzi: '没关系！如果这个周末你有空，我们再去喝咖啡吧。',
        pinyin: 'Méi guānxi! Rúguǒ zhège zhōumò nǐ yǒukòng, wǒmen zài qù hē kāfēi ba.',
        meaning: 'Không sao đâu! Nếu cuối tuần này bạn rảnh, tụi mình lại đi uống cà phê nhé.',
        note: '如果 + Điều kiện, 主语 + 就 + Kết quả',
      },
      {
        speaker: 'Khánh',
        role: 'Đồng nghiệp',
        hanzi: '好！虽然我最近可能还会很忙，但是周末一定抽出时间！',
        pinyin: 'Hǎo! Suīrán wǒ zuìjìn kěnéng hái huì hěn máng, dànshì zhōumò yídìng chōuchū shíjiān!',
        meaning: 'Được! Tuy dạo này mình có thể vẫn còn bận, nhưng cuối tuần nhất định sẽ thu xếp thời gian!',
      },
    ],
    grammar: [
      {
        id: 'g-25-yinwei-suiran',
        title: 'Hai cặp liên từ chuẩn: 因为...所以... & 虽然...但是...',
        pattern: [
          { label: '因为 / 虽然', chinese: 'yīnwèi / suīrán', color: 'vermilion' },
          { label: 'Vế 1', chinese: '下雨 / 很难', color: 'gold' },
          { label: '所以 / 但是', chinese: 'suǒyǐ / dànshì', color: 'vermilion' },
          { label: 'Vế 2', chinese: '我没去 / 很有趣', color: 'jade' },
        ],
        explanation:
          '因为...所以... nối nguyên nhân với kết quả; 虽然...但是... nối hai ý tương phản. Nếu hai vế cùng chủ ngữ, chủ ngữ có thể đứng trước hoặc sau liên từ thứ nhất.',
        vietnameseComparison: 'Giống hệt tiếng Việt: "Vì... nên..." và "Tuy... nhưng...".',
        examples: [
          { hanzi: '因为天气很好，所以我们去爬山。', pinyin: 'Yīnwèi tiānqì hěn hǎo, suǒyǐ wǒmen qù páshān.', meaning: 'Vì thời tiết đẹp nên chúng tôi đi leo núi.' },
          { hanzi: '虽然他很忙，但是经常帮我学习。', pinyin: 'Suīrán tā hěn máng, dànshì jīngcháng bāng wǒ xuéxí.', meaning: 'Tuy anh ấy rất bận nhưng thường xuyên giúp tôi học.' },
        ],
      },
      {
        id: 'g-25-ruguo-jiu',
        title: 'Câu điều kiện: 如果...，(就)... (Nếu... thì...)',
        pattern: [
          { label: '如果', chinese: 'rúguǒ (nếu)', color: 'vermilion' },
          { label: 'Giả thiết', chinese: '明天有空', color: 'gold' },
          { label: 'Chủ ngữ + 就', chinese: '我就', color: 'indigo' },
          { label: 'Kết quả', chinese: '去帮你', color: 'jade' },
        ],
        explanation:
          'Chú ý vị trí của 就: LUÔN đứng SAU chủ ngữ của vế hai (我就去), KHÔNG bao giờ đứng trước chủ ngữ (không nói 就我去)!',
        vietnameseComparison: 'Tiếng Việt có thể nói "thì tôi đi", nhưng tiếng Trung bắt buộc nói "tôi thì đi" (我就去).',
        examples: [
          { hanzi: '如果你需要帮忙，就给我打电话。', pinyin: 'Rúguǒ nǐ xūyào bāngmáng, jiù gěi wǒ dǎ diànhuà.', meaning: 'Nếu bạn cần giúp đỡ thì gọi điện cho tôi nhé.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-25-1',
        vietnamesePrompt: 'Tuy chữ Hán hơi khó nhưng rất thú vị.',
        tokens: ['虽然', '汉字', '有点儿难，', '但是', '很有意思'],
        pinyinFull: 'Suīrán Hànzì yǒudiǎnr nán, dànshì hěn yǒuyìsi.',
        hint: '虽然 + Vế 1 + 但是 + Vế 2',
      },
      {
        id: 'se-25-2',
        vietnamesePrompt: 'Nếu cuối tuần bạn rảnh thì chúng ta cùng đi dạo.',
        tokens: ['如果', '周末你有空，', '我们', '就', '一起去散步'],
        pinyinFull: 'Rúguǒ zhōumò nǐ yǒukòng, wǒmen jiù yìqǐ qù sànbù.',
        hint: 'Đặt 就 sau chủ ngữ 我们',
      },
    ],
    quiz: [
      {
        id: 'q-25-1',
        prompt: 'Chọn vị trí đặt chữ "就" ĐÚNG trong câu điều kiện:',
        options: ['如果下雨，就我不去。', '如果下雨，我就不过去了。', '就如果下雨，我不去。', '如果就下雨，我不去。'],
        correctIndex: 1,
        explanation: 'Phó từ 就 luôn đứng SAU chủ ngữ vế hai (我就...).',
      },
      {
        id: 'q-25-2',
        prompt: 'Điền cặp liên từ thích hợp: "___他每天工作很累，___还是坚持学中文。"',
        options: ['因为...所以...', '虽然...但是...', '如果...就...', '一边...一边...'],
        correctIndex: 1,
        explanation: 'Hai vế tương phản (rất mệt ↔ vẫn kiên trì học) nên dùng 虽然...但是... (Tuy... nhưng...).',
      },
      {
        id: 'q-25-3',
        prompt: 'Động từ ly hợp "帮忙" có dùng trực tiếp "帮忙我" được không?',
        options: ['Có, 帮忙我 là đúng chuẩn', 'Không, phải nói 帮我 hoặc 帮助我 / 帮我一个忙', 'Chỉ dùng trong câu phủ định', 'Chỉ dùng ở quá khứ'],
        correctIndex: 1,
        explanation: '帮忙 là động từ ly hợp không mang tân ngữ trực tiếp phía sau; muốn có tân ngữ dùng 帮助我 hoặc 帮我.',
      },
    ],
  },

  // ===================== BÀI 26 =====================
  {
    id: 'lesson-26',
    number: 26,
    title: 'Hành động song song & Trình tự',
    chineseTitle: '我们一边聊天，一边散步',
    pinyinTitle: 'Wǒmen yìbiān liáotiān, yìbiān sànbù',
    level: 'HSK 2',
    estimatedMinutes: 20,
    summary:
      'Miêu tả thói quen sinh hoạt, rèn luyện thể thao (运动, 锻炼, 散步), hai việc làm song song (一边...一边...), chuỗi trình tự (先...再...然后...) và sự việc sắp xảy ra (快要...了).',
    objectives: [
      'Dùng thành thạo 一边 V1, 一边 V2 cho hai hành động diễn ra đồng thời',
      'Kể lại chuỗi sự việc mạch lạc với 先..., 再..., 然后...',
      'Diễn tả hành động sắp xảy ra ngay bằng 快要 + V/Adj + 了',
    ],
    culturalTip: {
      title: 'Văn hóa tập thể dục buổi sáng & đi dạo sau bữa tối',
      content:
        'Ở Trung Quốc, sau bữa tối (晚饭以后), các gia đình rất hay đi 散步 (tản bộ/đi dạo) ở công viên gần nhà để tiêu cơm và trò chuyện (聊天). Buổi sáng sớm thì có nhiều người lớn tuổi 锻炼身体 (tập thái cực quyền, khiêu vũ).',
    },
    vocabIds: [
      'v-yiqi',
      'v-yundong',
      'v-yibian',
      'v-xian',
      'v-ranhou',
      'v-kuaiyao',
      'v-kaishi',
      'v-jieshu',
      'v-sanbu',
      'v-liaotian',
      'v-duanlian',
      'v-xizao',
      'v-shuaya',
    ],
    dialogue: [
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '你每天早上的生活习惯是什么？',
        pinyin: 'Nǐ měitiān zǎoshang de shēnghuó xíguàn shì shénme?',
        meaning: 'Thói quen sinh hoạt mỗi sáng của bạn là gì?',
      },
      {
        speaker: 'Lan',
        role: 'Bạn học',
        hanzi: '我六点起床，先刷牙洗脸，然后去公园锻炼身体。',
        pinyin: 'Wǒ liù diǎn qǐchuáng, xiān shuāyá xǐliǎn, ránhòu qù gōngyuán duànliàn shēntǐ.',
        meaning: 'Mình dậy lúc 6 giờ, trước tiên đánh răng rửa mặt, sau đó ra công viên tập thể dục.',
        note: '先..., 然后... = trước tiên..., sau đó...',
      },
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '晚上呢？你经常和朋友一起运动吗？',
        pinyin: 'Wǎnshang ne? Nǐ jīngcháng hé péngyou yìqǐ yùndòng ma?',
        meaning: 'Còn buổi tối thì sao? Bạn có hay tập thể thao cùng bạn bè không?',
      },
      {
        speaker: 'Lan',
        role: 'Bạn học',
        hanzi: '有啊，晚饭后我们常常一边散步，一边聊天。呀，快要上课了，我们快走吧！',
        pinyin: 'Yǒu a, wǎnfàn hòu wǒmen chángcháng yìbiān sànbù, yìbiān liáotiān. Ya, kuàiyào shàngkè le, wǒmen kuài zǒu ba!',
        meaning: 'Có chứ, sau bữa tối tụi mình hay vừa đi dạo vừa tán gẫu. Ôi, sắp vào học rồi, đi nhanh thôi!',
      },
    ],
    grammar: [
      {
        id: 'g-26-yibian',
        title: 'Hai hành động song song: 一边 + V1，一边 + V2',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我们 / 她', color: 'indigo' },
          { label: '一边 + V1', chinese: '一边散步', color: 'vermilion' },
          { label: '一边 + V2', chinese: '一边聊天', color: 'jade' },
        ],
        explanation:
          'Dùng để diễn tả cùng một chủ thể thực hiện đồng thời hai hành động có thể diễn ra song song. (Khẩu ngữ đôi khi nói tắt 边...边...).',
        vietnameseComparison: 'Giống hệt "vừa... vừa..." trong tiếng Việt!',
        examples: [
          { hanzi: '我喜欢一边喝茶，一边听音乐。', pinyin: 'Wǒ xǐhuan yìbiān hē chá, yìbiān tīng yīnyuè.', meaning: 'Tôi thích vừa uống trà vừa nghe nhạc.' },
        ],
      },
      {
        id: 'g-26-kuaiyao-le',
        title: 'Sắp xảy ra: 快要 / 就要 / 要 + Động từ + 了',
        pattern: [
          { label: '快要', chinese: 'kuàiyào (sắp)', color: 'vermilion' },
          { label: 'Sự việc', chinese: '下雨 / 下课 / 结束', color: 'jade' },
          { label: '了', chinese: 'le', color: 'gold' },
        ],
        explanation:
          '快要...了 diễn tả sự việc sắp diễn ra trong tương lai rất gần. Lưu ý: nếu câu đã có mốc thời gian cụ thể (như 下个月, 明天) thì dùng 就要...了, không dùng 快要.',
        vietnameseComparison: 'Giống "sắp... rồi" trong tiếng Việt: 快要下雨了 (trời sắp mưa rồi).',
        examples: [
          { hanzi: '快要考试了，大家都在认真复习。', pinyin: 'Kuàiyào kǎoshì le, dàjiā dōu zài rènzhēn fùxí.', meaning: 'Sắp thi rồi, mọi người đều đang chăm chỉ ôn tập.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-26-1',
        vietnamesePrompt: 'Tôi thích vừa uống cà phê vừa nghe nhạc.',
        tokens: ['我', '喜欢', '一边喝咖啡，', '一边', '听音乐'],
        pinyinFull: 'Wǒ xǐhuan yìbiān hē kāfēi, yìbiān tīng yīnyuè.',
        hint: '一边 + V1 + 一边 + V2',
      },
      {
        id: 'se-26-2',
        vietnamesePrompt: 'Trời sắp mưa rồi, chúng ta mau về nhà thôi.',
        tokens: ['快要', '下雨', '了，', '我们', '快回家吧'],
        pinyinFull: 'Kuàiyào xiàyǔ le, wǒmen kuài huí jiā ba.',
        hint: '快要 + 下雨 + 了',
      },
    ],
    quiz: [
      {
        id: 'q-26-1',
        prompt: 'Câu nào miêu tả ĐÚNG hai hành động làm song song "vừa ăn cơm vừa xem tivi"?',
        options: ['一起吃饭，一起看电视', '先吃饭，然后看电视', '一边吃饭，一边看电视', '快要吃饭了，看电视'],
        correctIndex: 2,
        explanation: '一边...一边... diễn tả hai hành động diễn ra đồng thời.',
      },
      {
        id: 'q-26-2',
        prompt: 'Nếu trong câu có thời gian cụ thể "Tháng sau sắp nghỉ hè rồi", chọn câu đúng nhất:',
        options: ['下个月快要放假了。', '下个月就要放假了。', '明天快要放假了。', '刚才要放假了。'],
        correctIndex: 1,
        explanation: 'Khi có từ chỉ thời gian cụ thể (下个月, 明天) đặt trước, dùng 就要...了 chứ không dùng 快要...了.',
      },
      {
        id: 'q-26-3',
        prompt: 'Nghe và chọn đúng thứ tự hành động:',
        audioText: '我先洗澡，然后看一会儿书。',
        options: ['Đọc sách trước rồi đi tắm', 'Tắm trước rồi đọc sách một lát', 'Vừa tắm vừa đọc sách', 'Chưa tắm đã đi ngủ'],
        correctIndex: 1,
        explanation: '先洗澡 (tắm trước), 然后看一会儿书 (sau đó đọc sách một lát).',
      },
    ],
  },

  // ===================== BÀI 27 =====================
  {
    id: 'lesson-27',
    number: 27,
    title: 'Kế hoạch, Quà tặng & Tổng kết HSK 2',
    chineseTitle: '准备生日礼物和学习计划',
    pinyinTitle: 'Zhǔnbèi shēngrì lǐwù hé xuéxí jìhuà',
    level: 'HSK 2',
    estimatedMinutes: 24,
    summary:
      'Tổng hợp các mẫu câu HSK 2 qua chủ đề chuẩn bị tiệc sinh nhật, chọn quà tặng (礼物, 鲜花, 蛋糕), lập kế hoạch (打算, 计划, 准备) và bày tỏ hy vọng tương lai (希望).',
    objectives: [
      'Phân biệt sắc thái giữa 打算 (dự định), 计划 (kế hoạch cụ thể) và 准备 (chuẩn bị hành động)',
      'Biết cách tặng quà, gửi lời chúc và mời bạn tham gia sự kiện (参加晚会)',
      'Ôn tập tổng hợp cấu trúc câu HSK 2 chuẩn bị bước lên HSK 3',
    ],
    culturalTip: {
      title: 'Những món quà nên tránh khi tặng người Trung Quốc',
      content:
        'Khi tặng quà (送礼物), người Trung Quốc kiêng tặng đồng hồ treo tường/để bàn (送钟 sòng zhōng đồng âm với 送终 — đưa tang), ô/dù (伞 sǎn đồng âm 散 — ly tán) và quả lê (梨 lí đồng âm 离 — chia ly). Thay vào đó, hoa tươi (鲜花), trà ngon và bánh ngọt (蛋糕) luôn được yêu thích!',
    },
    vocabIds: [
      'v-dasuan',
      'v-liwu',
      'v-song',
      'v-zhunbei',
      'v-xiwang',
      'v-jihua',
      'v-wanhui',
      'v-canjia',
      'v-xianhua',
      'v-dangao',
      'v-kaixin',
      'v-tebie',
      'v-zongshi',
    ],
    dialogue: [
      {
        speaker: 'Mai',
        role: 'Bạn học',
        hanzi: '下周六是小兰的生日，你打算送她什么礼物？',
        pinyin: 'Xià zhōuliù shì Xiǎolán de shēngrì, nǐ dǎsuàn sòng tā shénme lǐwù?',
        meaning: 'Thứ Bảy tuần sau là sinh nhật Tiểu Lan, bạn định tặng cô ấy quà gì thế?',
      },
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '我准备买一束鲜花和一个大蛋糕，晚上一起参加她的生日晚会！',
        pinyin: 'Wǒ zhǔnbèi mǎi yí shù xiānhuā hé yí gè dà dàngāo, wǎnshang yìqǐ cānjiā tā de shēngrì wǎnhuì!',
        meaning: 'Mình định mua một bó hoa tươi và một chiếc bánh kem lớn, tối cùng tham gia tiệc sinh nhật của cô ấy!',
      },
      {
        speaker: 'Mai',
        role: 'Bạn học',
        hanzi: '太棒了！小兰总是特别喜欢鲜花，收到一定很开心。',
        pinyin: 'Tài bàng le! Xiǎolán zǒngshì tèbié xǐhuan xiānhuā, shōudào yídìng hěn kāixīn.',
        meaning: 'Tuyệt quá! Tiểu Lan luôn đặc biệt thích hoa tươi, nhận được chắc chắn sẽ rất vui.',
      },
      {
        speaker: 'Minh',
        role: 'Bạn học',
        hanzi: '对了，考完HSK二级以后，你有什么学习计划？我希望今年能学完HSK三级！',
        pinyin: 'Duì le, kǎowán HSK èrjí yǐhòu, nǐ yǒu shénme xuéxí jìhuà? Wǒ xīwàng jīnnián néng xuéwán HSK sānjí!',
        meaning: 'À này, sau khi thi xong HSK 2 bạn có kế hoạch học tập gì không? Mình hy vọng năm nay học xong HSK 3!',
      },
    ],
    grammar: [
      {
        id: 'g-27-dasuan-zhunbei',
        title: 'Phân biệt 打算 (dự định) — 准备 (chuẩn bị) — 计划 (kế hoạch)',
        pattern: [
          { label: 'Chủ ngữ', chinese: '我', color: 'indigo' },
          { label: '打算 / 准备 / 计划', chinese: 'dǎsuàn / zhǔnbèi / jìhuà', color: 'vermilion' },
          { label: 'Động từ', chinese: '去中国 / 买礼物', color: 'jade' },
        ],
        explanation:
          'Cả ba đều có thể đứng trước động từ nói về dự tính tương lai. 打算 mang tính ý định suy nghĩ; 准备 thiên về sắp sửa bắt tay thực hiện; 计划 mang tính kế hoạch chi tiết, dài hạn (cũng hay làm danh từ: 学习计划).',
        vietnameseComparison: 'Không dùng dạng phủ định với 准备 quá nhiều khi chỉ ý định; thường phủ định là 不打算 (không có ý định).',
        examples: [
          { hanzi: '我打算明年去上海留学。', pinyin: 'Wǒ dǎsuàn míngnián qù Shànghǎi liúxué.', meaning: 'Tôi dự định năm sau đi Thượng Hải du học.' },
          { hanzi: '我已经准备好礼物了。', pinyin: 'Wǒ yǐjīng zhǔnbèi hǎo lǐwù le.', meaning: 'Tôi đã chuẩn bị xong quà rồi.' },
        ],
      },
      {
        id: 'g-27-song-gei',
        title: 'Cấu trúc tặng/gửi cho ai: 送 (给) + Ai + Vật gì',
        pattern: [
          { label: 'Người tặng', chinese: '我', color: 'indigo' },
          { label: '送 (给)', chinese: 'sòng (gěi)', color: 'vermilion' },
          { label: 'Người nhận', chinese: '妈妈 / 朋友', color: 'gold' },
          { label: 'Món quà', chinese: '一束鲜花', color: 'jade' },
        ],
        explanation:
          'Có thể dùng 送 + Ai + Món quà hoặc thêm 给 thành 送给 + Ai + Món quà (rất hay gặp trong giao tiếp).',
        vietnameseComparison: 'Giống "tặng cho ai món gì" trong tiếng Việt.',
        examples: [
          { hanzi: '我送给朋友一本中文书。', pinyin: 'Wǒ sònggěi péngyou yì běn Zhōngwén shū.', meaning: 'Tôi tặng cho bạn một cuốn sách tiếng Trung.' },
        ],
      },
    ],
    sentenceExercises: [
      {
        id: 'se-27-1',
        vietnamesePrompt: 'Tôi dự định tặng mẹ một bó hoa tươi.',
        tokens: ['我', '打算', '送给', '妈妈', '一束鲜花'],
        pinyinFull: 'Wǒ dǎsuàn sònggěi māma yí shù xiānhuā.',
        hint: '我 + 打算 + 送给 + 妈妈 + 一束鲜花',
      },
      {
        id: 'se-27-2',
        vietnamesePrompt: 'Tôi hy vọng năm sau có thể tham gia kỳ thi HSK 3.',
        tokens: ['我希望', '明年', '能参加', 'HSK三级', '考试'],
        pinyinFull: 'Wǒ xīwàng míngnián néng cānjiā HSK sānjí kǎoshì.',
        hint: '我希望 + 明年 + 能参加 + HSK三级考试',
      },
    ],
    quiz: [
      {
        id: 'q-27-1',
        prompt: 'Khi tặng quà cho người Trung Quốc, món quà nào KHÔNG nên tặng vì lý do đồng âm?',
        options: ['Hoa tươi (鲜花)', 'Trà ngon (好茶)', 'Đồng hồ (钟) hoặc Ô (伞)', 'Bánh kem (蛋糕)'],
        correctIndex: 2,
        explanation: '送钟 đồng âm với 送终 (đưa tang), 伞 đồng âm 散 (chia ly), nên thường tránh tặng.',
      },
      {
        id: 'q-27-2',
        prompt: 'Câu nào dùng từ loại CHÍNH XÁC nhất cho "Kế hoạch học tập của tôi"?',
        options: ['我的学习打算', '我的学习准备', '我的学习计划', '我的学习希望'],
        correctIndex: 2,
        explanation: '计划 (jìhuà) là danh từ chuẩn để chỉ một bản kế hoạch học tập cụ thể.',
      },
      {
        id: 'q-27-3',
        prompt: 'Nghe và chọn ý đúng:',
        audioText: '收到你的礼物，我特别开心！',
        options: ['Tặng quà cho bạn tôi thấy rất vui.', 'Nhận được quà của bạn, tôi đặc biệt vui!', 'Tôi đang chuẩn bị quà sinh nhật cho bạn.', 'Tôi hy vọng bạn sẽ thích món quà này.'],
        correctIndex: 1,
        explanation: '收到你的礼物 = nhận được quà của bạn; 特别开心 = đặc biệt vui.',
      },
    ],
  },
];
