import type { HskLevel } from '../types/learning';

export interface HskTestQuestion {
  id: string;
  section: 'Nghe hiểu' | 'Đọc hiểu' | 'Ngữ pháp';
  prompt: string;
  audioText?: string;
  hanziDisplay?: string;
  pinyinDisplay?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface HskMockExam {
  level: HskLevel;
  title: string;
  durationMinutes: number;
  passPercent: number;
  description: string;
  questions: HskTestQuestion[];
}

export const HSK_MOCK_EXAMS: HskMockExam[] = [
  {
    level: 'HSK 1',
    title: 'Đề thi thử HSK 1 — Nền tảng giao tiếp',
    durationMinutes: 8,
    passPercent: 60,
    description: 'Kiểm tra từ vựng chào hỏi, số đếm, thời gian, gia đình và cấu trúc câu cơ bản.',
    questions: [
      {
        id: 'hsk1-q1',
        section: 'Nghe hiểu',
        prompt: 'Nghe câu sau và chọn nghĩa tiếng Việt đúng nhất:',
        audioText: '我叫小明，我是中国人。',
        options: [
          'Tôi tên là Tiểu Minh, tôi là người Trung Quốc.',
          'Tôi tên là Tiểu Minh, tôi là người Việt Nam.',
          'Bạn tên là gì? Bạn là người Trung Quốc à?',
          'Anh ấy là Tiểu Minh, là giáo viên tiếng Trung.',
        ],
        correctIndex: 0,
        explanation: '我叫小明 (Wǒ jiào Xiǎomíng) = Tôi tên là Tiểu Minh; 我是中国人 = Tôi là người Trung Quốc.',
      },
      {
        id: 'hsk1-q2',
        section: 'Nghe hiểu',
        prompt: 'Nghe đoạn hỏi đáp và chọn giờ đúng:',
        audioText: '现在十点十五分。',
        options: ['10:05', '10:15', '10:50', '11:15'],
        correctIndex: 1,
        explanation: '十点十五分 (shí diǎn shíwǔ fēn) = 10 giờ 15 phút.',
      },
      {
        id: 'hsk1-q3',
        section: 'Nghe hiểu',
        prompt: 'Nghe câu sau và chọn địa điểm người nói muốn đến:',
        audioText: '我想去中国旅游。',
        options: ['Đi làm ở công ty', 'Đi Trung Quốc du lịch', 'Đi nhà hàng ăn lẩu', 'Đi thư viện học bài'],
        correctIndex: 1,
        explanation: '去中国旅游 (qù Zhōngguó lǚyóu) = đi Trung Quốc du lịch.',
      },
      {
        id: 'hsk1-q4',
        section: 'Đọc hiểu',
        prompt: 'Đọc câu sau và chọn đáp án đúng: “我家有四口人。”',
        hanziDisplay: '我家有四口人。',
        pinyinDisplay: 'Wǒ jiā yǒu sì kǒu rén.',
        options: [
          'Nhà tôi có 3 người.',
          'Nhà tôi có 4 người.',
          'Nhà tôi có 5 người.',
          'Tôi có 4 người bạn.',
        ],
        correctIndex: 1,
        explanation: '四 (sì) = 4, 口人 = nhân khẩu (người trong gia đình).',
      },
      {
        id: 'hsk1-q5',
        section: 'Đọc hiểu',
        prompt: '“星期三” là thứ mấy trong tuần?',
        hanziDisplay: '今天星期三。',
        pinyinDisplay: 'Jīntiān xīngqīsān.',
        options: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm'],
        correctIndex: 2,
        explanation: 'Tiếng Trung đếm từ 星期一 (Thứ Hai) → 星期二 (Thứ Ba) → 星期三 (Thứ Tư).',
      },
      {
        id: 'hsk1-q6',
        section: 'Ngữ pháp',
        prompt: 'Chọn câu ĐÚNG ngữ pháp tiếng Trung:',
        options: [
          '我是很高兴。',
          '我很高兴。',
          '我高兴是。',
          '很高兴我是。',
        ],
        correctIndex: 1,
        explanation: 'Trước tính từ (高兴) không dùng 是 (là) mà dùng phó từ mức độ như 很.',
      },
      {
        id: 'hsk1-q7',
        section: 'Ngữ pháp',
        prompt: 'Điền từ đúng để phủ định: “我___姐姐。” (Tôi không có chị gái)',
        options: ['不有', '没有', '不是', '没是'],
        correctIndex: 1,
        explanation: 'Phủ định của 有 (có) luôn luôn là 没有 (méiyǒu), tuyệt đối không dùng 不有.',
      },
      {
        id: 'hsk1-q8',
        section: 'Ngữ pháp',
        prompt: 'Cách xếp thời gian nào ĐÚNG chuẩn tiếng Trung cho “8 giờ sáng ngày mai”?',
        options: ['八点早上明天', '早上明天八点', '明天早上八点', '明天八点早上'],
        correctIndex: 2,
        explanation: 'Nguyên tắc Lớn trước – Nhỏ sau: Ngày mai (明天) → Sáng (早上) → 8 giờ (八点).',
      },
    ],
  },
  {
    level: 'HSK 2',
    title: 'Đề thi thử HSK 2 — Giao tiếp đời sống',
    durationMinutes: 10,
    passPercent: 60,
    description: 'Kiểm tra kỹ năng mua sắm, hỏi đường, nhà hàng, thời tiết và các cặp liên từ.',
    questions: [
      {
        id: 'hsk2-q1',
        section: 'Nghe hiểu',
        prompt: 'Nghe câu sau và cho biết khách hàng muốn làm gì?',
        audioText: '服务员，我要买单！',
        options: ['Gọi thêm món', 'Xin thực đơn', 'Tính tiền', 'Đổi bàn khác'],
        correctIndex: 2,
        explanation: '买单 (mǎidān) = tính tiền / thanh toán.',
      },
      {
        id: 'hsk2-q2',
        section: 'Nghe hiểu',
        prompt: 'Nghe chỉ dẫn đường và chọn hướng đúng:',
        audioText: '地铁站在银行的左边。',
        options: [
          'Ga tàu điện ngầm ở bên phải ngân hàng.',
          'Ga tàu điện ngầm ở bên trái ngân hàng.',
          'Ngân hàng ở đối diện ga tàu điện ngầm.',
          'Ga tàu điện ngầm cách ngân hàng rất xa.',
        ],
        correctIndex: 1,
        explanation: '在银行的左边 = ở bên trái của ngân hàng.',
      },
      {
        id: 'hsk2-q3',
        section: 'Đọc hiểu',
        prompt: 'Đọc câu sau: “这件衣服有点儿贵，便宜一点儿可以吗？” Người nói đang làm gì?',
        hanziDisplay: '这件衣服有点儿贵，便宜一点儿可以吗？',
        pinyinDisplay: 'Zhè jiàn yīfu yǒudiǎnr guì, piányi yìdiǎnr kěyǐ ma?',
        options: [
          'Khen áo rất rẻ và mua ngay',
          'Chê áo hơi đắt và xin giảm giá một chút',
          'Hỏi áo này có màu đen không',
          'Xin thử một chiếc áo cỡ lớn hơn',
        ],
        correctIndex: 1,
        explanation: '有点儿贵 = hơi đắt; 便宜一点儿可以吗 = rẻ hơn một chút được không?',
      },
      {
        id: 'hsk2-q4',
        section: 'Đọc hiểu',
        prompt: 'Chọn chữ Hán đúng mang nghĩa “MUA” (mǎi):',
        options: ['卖', '买', '贵', '钱'],
        correctIndex: 1,
        explanation: '买 (mǎi) = mua; 卖 (mài, có thêm nét 十 ở trên) = bán.',
      },
      {
        id: 'hsk2-q5',
        section: 'Ngữ pháp',
        prompt: 'Chọn câu có vị trí cụm nơi chốn ĐÚNG:',
        options: [
          '我吃饭在家里。',
          '我在家吃饭。',
          '在家里吃饭我。',
          '我吃在家饭。',
        ],
        correctIndex: 1,
        explanation: 'Cụm nơi chốn [在 + Địa điểm] luôn đứng TRƯỚC động từ: 我在家吃饭.',
      },
      {
        id: 'hsk2-q6',
        section: 'Ngữ pháp',
        prompt: 'Chọn câu đặt vị trí “一起” (cùng nhau) CHÍNH XÁC:',
        options: [
          '我们去喝咖啡一起。',
          '我们一起去喝咖啡。',
          '一起去我们喝咖啡。',
          '我们去一起喝咖啡。',
        ],
        correctIndex: 1,
        explanation: 'Phó từ 一起 luôn đứng ngay trước cụm động từ (去喝咖啡).',
      },
      {
        id: 'hsk2-q7',
        section: 'Ngữ pháp',
        prompt: 'Điền cặp liên từ đúng: “___下雨，___我没出门。” (Vì trời mưa nên tôi không ra ngoài)',
        options: ['虽然...但是...', '因为...所以...', '如果...就...', '不但...而且...'],
        correctIndex: 1,
        explanation: '因为...所以... = Bởi vì... cho nên... (quan hệ nhân quả).',
      },
    ],
  },
  {
    level: 'HSK 3',
    title: 'Đề thi thử HSK 3 — Diễn đạt nâng cao',
    durationMinutes: 10,
    passPercent: 60,
    description: 'Kiểm tra câu chữ 把, 越来越, 虽然...但是..., và khả năng đọc hiểu câu phức.',
    questions: [
      {
        id: 'hsk3-q1',
        section: 'Nghe hiểu',
        prompt: 'Nghe câu sau và chọn nhận xét đúng:',
        audioText: '你的中文说得越来越流利了！',
        options: [
          'Tiếng Trung của bạn càng ngày càng trôi chảy!',
          'Tiếng Trung của bạn vẫn còn hơi khó hiểu.',
          'Bạn nên luyện nói tiếng Trung mỗi ngày.',
          'Tiếng Trung và tiếng Việt rất giống nhau.',
        ],
        correctIndex: 0,
        explanation: '越来越流利 (yuèláiyuè liúlì) = càng ngày càng trôi chảy.',
      },
      {
        id: 'hsk3-q2',
        section: 'Đọc hiểu',
        prompt: 'Đọc câu: “汉字虽然难，但是很有意思。” Ý chính là gì?',
        hanziDisplay: '汉字虽然难，但是很有意思。',
        pinyinDisplay: 'Hànzì suīrán nán, dànshì hěn yǒuyìsi.',
        options: [
          'Chữ Hán vừa khó vừa nhàm chán.',
          'Chữ Hán tuy khó nhưng rất thú vị.',
          'Vì chữ Hán khó nên tôi không học nữa.',
          'Chữ Hán rất dễ học nếu biết bộ thủ.',
        ],
        correctIndex: 1,
        explanation: '虽然...但是... = Tuy... nhưng...; 有意思 = thú vị.',
      },
      {
        id: 'hsk3-q3',
        section: 'Ngữ pháp',
        prompt: 'Câu chữ 把 nào sau đây ĐÚNG ngữ pháp?',
        options: [
          '我把作业做。',
          '我把作业做完了。',
          '我做把作业完了。',
          '把作业我做完了。',
        ],
        correctIndex: 1,
        explanation: 'Trong câu chữ 把, sau động từ bắt buộc có thành phần kết quả/trạng thái (như 完了), không dùng động từ trần "做".',
      },
      {
        id: 'hsk3-q4',
        section: 'Ngữ pháp',
        prompt: 'Câu nào sử dụng “越来越” ĐÚNG chuẩn?',
        options: [
          '天气越来越很热。',
          '天气越来越热了。',
          '天气很越来越热。',
          '天气热越来越。',
        ],
        correctIndex: 1,
        explanation: 'Bản thân 越来越 đã chỉ mức độ tăng tiến nên tuyệt đối KHÔNG thêm 很 ở giữa.',
      },
      {
        id: 'hsk3-q5',
        section: 'Đọc hiểu',
        prompt: '“我已经习惯每天学二十分钟中文了。” có nghĩa là gì?',
        hanziDisplay: '我已经习惯每天学二十分钟中文了。',
        pinyinDisplay: 'Wǒ yǐjīng xíguàn měitiān xué èrshí fēnzhōng Zhōngwén le.',
        options: [
          'Tôi dự định mỗi ngày học 20 phút tiếng Trung.',
          'Tôi đã quen với việc mỗi ngày học 20 phút tiếng Trung rồi.',
          'Tôi không thích học tiếng Trung mỗi ngày.',
          'Mỗi ngày tôi học tiếng Trung 2 tiếng đồng hồ.',
        ],
        correctIndex: 1,
        explanation: '已经习惯...了 = đã quen với... rồi.',
      },
      {
        id: 'hsk3-q6',
        section: 'Ngữ pháp',
        prompt: 'Chọn câu dùng đúng trợ từ sở hữu & định ngữ 的:',
        options: [
          '我老师的朋友',
          '朋友的我老师',
          '我的朋友老师',
          '老师朋友的我',
        ],
        correctIndex: 0,
        explanation: 'Danh từ trung tâm ("bạn" — 朋友) luôn đứng ở CUỐI CÙNG: 我老师的朋友 (Bạn của thầy giáo tôi).',
      },
    ],
  },
];
