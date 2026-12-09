import React, { useState } from 'react';
import { BookMarked, Lightbulb, Sparkles } from 'lucide-react';
import type { UserPreferences } from '../types/learning';
import type { BackBarAction } from '../types/navigation';
import { speakChinese } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { BackBar } from './BackBar';
import { SpeakButton, TonePinyin } from './ToneText';

interface GrammarBasicsViewProps {
  preferences: UserPreferences;
  backAction?: BackBarAction;
}

type CategoryColor = 'vermilion' | 'jade' | 'gold' | 'indigo' | 'purple' | 'teal';

interface GrammarConcept {
  id: string;
  group: 'role' | 'pos';
  name: string;
  chineseName: string;
  shortTag: string;
  color: CategoryColor;
  simpleQuestion: string;
  explanation: string;
  positionRule: string;
  vietnameseTip: string;
  commonWords: { hanzi: string; pinyin: string; meaning: string }[];
  example: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    highlightNote: string;
  };
}

interface AnalyzedSentence {
  id: string;
  title: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  note: string;
  parts: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    pos: string;
    role: string;
    color: CategoryColor;
    detail: string;
  }[];
}

const COLOR_STYLES: Record<
  CategoryColor,
  { badge: string; border: string; softBg: string; text: string; ring: string }
> = {
  indigo: {
    badge: 'bg-[#EAF0FB] dark:bg-[#17243A] text-[#224A94] dark:text-[#93C5FD] border-[#C1D3F5] dark:border-[#2B4670]',
    border: 'border-[#C1D3F5] dark:border-[#2B4670]',
    softBg: 'bg-[#F3F7FE] dark:bg-[#162033]',
    text: 'text-[#224A94] dark:text-[#93C5FD]',
    ring: 'ring-[#2B5EB8]',
  },
  vermilion: {
    badge: 'bg-[#FDECEC] dark:bg-[#331817] text-[#B42318] dark:text-[#FCA5A5] border-[#F5C2BE] dark:border-[#6E2823]',
    border: 'border-[#F5C2BE] dark:border-[#6E2823]',
    softBg: 'bg-[#FFF5F5] dark:bg-[#2B1615]',
    text: 'text-[#C9372C] dark:text-[#FCA5A5]',
    ring: 'ring-[#C9372C]',
  },
  jade: {
    badge: 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]',
    border: 'border-[#B4DFD5] dark:border-[#245E4F]',
    softBg: 'bg-[#F0FAF7] dark:bg-[#122621]',
    text: 'text-[#1D7A67] dark:text-[#6EE7B7]',
    ring: 'ring-[#1D7A67]',
  },
  gold: {
    badge: 'bg-[#FEF6E4] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border-[#F3D89B] dark:border-[#6B501B]',
    border: 'border-[#F3D89B] dark:border-[#6B501B]',
    softBg: 'bg-[#FFFBF0] dark:bg-[#272011]',
    text: 'text-[#A16207] dark:text-[#FDE68A]',
    ring: 'ring-[#C4871D]',
  },
  purple: {
    badge: 'bg-[#F3ECFD] dark:bg-[#27193B] text-[#6D28D9] dark:text-[#D8B4FE] border-[#DDD6FE] dark:border-[#4C2F75]',
    border: 'border-[#DDD6FE] dark:border-[#4C2F75]',
    softBg: 'bg-[#FAF5FF] dark:bg-[#221733]',
    text: 'text-[#6D28D9] dark:text-[#D8B4FE]',
    ring: 'ring-[#7C3AED]',
  },
  teal: {
    badge: 'bg-[#E6F7FA] dark:bg-[#102B33] text-[#0F6E82] dark:text-[#67E8F9] border-[#B6E6EF] dark:border-[#1E5361]',
    border: 'border-[#B6E6EF] dark:border-[#1E5361]',
    softBg: 'bg-[#F0FBFD] dark:bg-[#10242A]',
    text: 'text-[#0F6E82] dark:text-[#67E8F9]',
    ring: 'ring-[#0891B2]',
  },
};

const GRAMMAR_CONCEPTS: GrammarConcept[] = [
  // ================= THÀNH PHẦN CÂU (5) =================
  {
    id: 'subject',
    group: 'role',
    name: 'Chủ ngữ',
    chineseName: '主语 (zhǔyǔ)',
    shortTag: 'Ai / Cái gì?',
    color: 'indigo',
    simpleQuestion: 'Trả lời cho câu hỏi: "AI?" hoặc "CÁI GÌ?" thực hiện hành động hay được nhắc tới.',
    explanation: 'Chủ ngữ là nhân vật chính của câu. Thường do Đại từ (我 tôi, 你 bạn) hoặc Danh từ (老师 thầy giáo, 今天 hôm nay) đảm nhiệm.',
    positionRule: 'Thường đứng ĐẦU CÂU, trước động từ hoặc tính từ.',
    vietnameseTip: 'Giống hệt Chủ ngữ trong tiếng Việt!',
    commonWords: [
      { hanzi: '我', pinyin: 'wǒ', meaning: 'Tôi' },
      { hanzi: '妈妈', pinyin: 'māma', meaning: 'Mẹ' },
      { hanzi: '天气', pinyin: 'tiānqì', meaning: 'Thời tiết' },
    ],
    example: {
      hanzi: '我喝咖啡。',
      pinyin: 'Wǒ hē kāfēi.',
      meaning: 'Tôi uống cà phê.',
      highlightNote: '我 (Tôi) là Chủ ngữ — người thực hiện việc uống.',
    },
  },
  {
    id: 'predicate',
    group: 'role',
    name: 'Vị ngữ',
    chineseName: '谓语 (wèiyǔ)',
    shortTag: 'Làm gì / Thế nào?',
    color: 'vermilion',
    simpleQuestion: 'Trả lời cho câu hỏi: Chủ ngữ "LÀM GÌ?" hoặc "NHƯ THẾ NÀO?".',
    explanation: 'Vị ngữ là phần cốt lõi nói rõ hành động hoặc trạng thái của Chủ ngữ. Thường là Động từ (吃 ăn, 去 đi) hoặc cụm 很 + Tính từ (很好 rất tốt).',
    positionRule: 'Đứng ngay SAU Chủ ngữ.',
    vietnameseTip: 'Khác tiếng Anh: Tính từ tiếng Trung có thể làm Vị ngữ trực tiếp (我很高兴), KHÔNG cần thêm 是 (là)!',
    commonWords: [
      { hanzi: '吃', pinyin: 'chī', meaning: 'Ăn' },
      { hanzi: '工作', pinyin: 'gōngzuò', meaning: 'Làm việc' },
      { hanzi: '很好', pinyin: 'hěn hǎo', meaning: 'Rất tốt' },
    ],
    example: {
      hanzi: '今天天气很热。',
      pinyin: 'Jīntiān tiānqì hěn rè.',
      meaning: 'Hôm nay thời tiết rất nóng.',
      highlightNote: '很热 (rất nóng) là Vị ngữ miêu tả thời tiết.',
    },
  },
  {
    id: 'object',
    group: 'role',
    name: 'Tân ngữ',
    chineseName: '宾语 (bīnyǔ)',
    shortTag: 'Cái gì / Ai bị tác động?',
    color: 'jade',
    simpleQuestion: 'Trả lời cho câu hỏi: Làm hành động đó LÊN AI hoặc CÁI GÌ?',
    explanation: 'Tân ngữ là đối tượng tiếp nhận hành động của động từ (ví dụ: ăn CƠM, uống TRÀ, học TIẾNG TRUNG).',
    positionRule: 'Đứng ngay SAU Động từ (Chủ ngữ + Động từ + Tân ngữ).',
    vietnameseTip: 'Giống hệt tiếng Việt: "Tôi ăn cơm" → 我吃米饭 (Tân ngữ = 米饭).',
    commonWords: [
      { hanzi: '米饭', pinyin: 'mǐfàn', meaning: 'Cơm trắng' },
      { hanzi: '中文', pinyin: 'Zhōngwén', meaning: 'Tiếng Trung' },
      { hanzi: '衣服', pinyin: 'yīfu', meaning: 'Quần áo' },
    ],
    example: {
      hanzi: '我学习中文。',
      pinyin: 'Wǒ xuéxí Zhōngwén.',
      meaning: 'Tôi học tiếng Trung.',
      highlightNote: '中文 (tiếng Trung) là Tân ngữ của động từ 学习 (học).',
    },
  },
  {
    id: 'attributive',
    group: 'role',
    name: 'Định ngữ',
    chineseName: '定语 (dìngyǔ)',
    shortTag: 'Bổ nghĩa cho Danh từ',
    color: 'gold',
    simpleQuestion: 'Trả lời cho câu hỏi: Danh từ đó "CỦA AI?" hoặc "LOẠI NÀO / ĐẶC ĐIỂM GÌ?".',
    explanation: 'Là phần đứng trước Danh từ (thường nối bằng chữ 的) để làm rõ danh từ đó thuộc về ai hoặc có tính chất gì.',
    positionRule: 'LUÔN ĐỨNG TRƯỚC Danh từ chính: [Định ngữ] + 的 + [Danh từ].',
    vietnameseTip: '⚠️ NGƯỢC HOÀN TOÀN VỚI TIẾNG VIỆT! Tiếng Việt nói "sách của tôi", tiếng Trung phải đảo thành 我的书 ("của tôi + sách").',
    commonWords: [
      { hanzi: '我的', pinyin: 'wǒ de', meaning: 'Của tôi' },
      { hanzi: '中文', pinyin: 'Zhōngwén', meaning: '(thuộc) tiếng Trung' },
      { hanzi: '好吃的', pinyin: 'hǎochī de', meaning: 'Ngon (bổ nghĩa món ăn)' },
    ],
    example: {
      hanzi: '这是我的中文书。',
      pinyin: 'Zhè shì wǒ de Zhōngwén shū.',
      meaning: 'Đây là cuốn sách tiếng Trung của tôi.',
      highlightNote: '我的 (của tôi) và 中文 (tiếng Trung) đều đứng TRƯỚC 书 (sách).',
    },
  },
  {
    id: 'adverbial',
    group: 'role',
    name: 'Trạng ngữ',
    chineseName: '状语 (zhuàngyǔ)',
    shortTag: 'Khi nào? Ở đâu? Bằng cách nào?',
    color: 'purple',
    simpleQuestion: 'Cho biết hành động diễn ra KHI NÀO, Ở ĐÂU, CÙNG AI hoặc NHƯ THẾ NÀO.',
    explanation: 'Cụm thời gian (今天 hôm nay), nơi chốn (在家 ở nhà), phương tiện (坐地铁 đi tàu điện) hoặc phó từ (一起 cùng nhau).',
    positionRule: 'LUÔN ĐỨNG TRƯỚC Động từ: [Chủ ngữ] + [Thời gian] + [Nơi chốn] + [Động từ].',
    vietnameseTip: '⚠️ KHÁC TIẾNG VIỆT! Tiếng Việt nói "Tôi ăn cơm Ở NHÀ", tiếng Trung phải nói "Tôi Ở NHÀ ăn cơm" (我在家吃饭).',
    commonWords: [
      { hanzi: '明天', pinyin: 'míngtiān', meaning: 'Ngày mai' },
      { hanzi: '在家', pinyin: 'zài jiā', meaning: 'Ở nhà' },
      { hanzi: '一起', pinyin: 'yìqǐ', meaning: 'Cùng nhau' },
    ],
    example: {
      hanzi: '我明天在公司工作。',
      pinyin: 'Wǒ míngtiān zài gōngsī gōngzuò.',
      meaning: 'Ngày mai tôi làm việc ở công ty.',
      highlightNote: '明天 (ngày mai) và 在公司 (ở công ty) đều đặt TRƯỚC 工作 (làm việc).',
    },
  },

  // ================= 9 TỪ LOẠI CỐT LÕI (PARTS OF SPEECH) =================
  {
    id: 'noun',
    group: 'pos',
    name: 'Danh từ',
    chineseName: '名词 (míngcí)',
    shortTag: 'Tên gọi sự vật',
    color: 'jade',
    simpleQuestion: 'Dùng để gọi tên người, đồ vật, nơi chốn, thời gian hay khái niệm.',
    explanation: 'Danh từ tiếng Trung KHÔNG chia số ít / số nhiều như tiếng Anh (1 cuốn sách hay 10 cuốn sách chữ 书 đều giữ nguyên!).',
    positionRule: 'Thường làm Chủ ngữ (đầu câu) hoặc Tân ngữ (sau động từ).',
    vietnameseTip: 'Giống tiếng Việt: không biến đổi hình thức số nhiều, khi đếm chỉ cần thêm [Số + Lượng từ] phía trước.',
    commonWords: [
      { hanzi: '老师', pinyin: 'lǎoshī', meaning: 'Giáo viên' },
      { hanzi: '地铁', pinyin: 'dìtiě', meaning: 'Tàu điện ngầm' },
      { hanzi: '衣服', pinyin: 'yīfu', meaning: 'Quần áo' },
      { hanzi: '天气', pinyin: 'tiānqì', meaning: 'Thời tiết' },
    ],
    example: {
      hanzi: '医生在医院工作。',
      pinyin: 'Yīshēng zài yīyuàn gōngzuò.',
      meaning: 'Bác sĩ làm việc ở bệnh viện.',
      highlightNote: '医生 (bác sĩ) và 医院 (bệnh viện) là Danh từ.',
    },
  },
  {
    id: 'pronoun',
    group: 'pos',
    name: 'Đại từ',
    chineseName: '代词 (dàicí)',
    shortTag: 'Thay thế & Để hỏi',
    color: 'indigo',
    simpleQuestion: 'Dùng thay cho tên người/vật (tôi, bạn, này, kia) hoặc để ĐẶT CÂU HỎI (ai, cái gì, ở đâu).',
    explanation: 'Gồm 3 nhóm siêu dễ nhớ: Đại từ nhân xưng (我, 你, 他/她, 我们), Đại từ chỉ thị (这 này, 那 kia), và Đại từ nghi vấn (什么 cái gì, 哪儿 ở đâu, 怎么 thế nào).',
    positionRule: 'Thay trực tiếp vào vị trí của Danh từ; từ để hỏi cũng đứng nguyên chỗ câu trả lời!',
    vietnameseTip: 'Rất thân thiện với người Việt: thêm 们 (men) sau đại từ nhân xưng để thành số nhiều (我 → 我们 chúng tôi).',
    commonWords: [
      { hanzi: '我 / 你 / 他', pinyin: 'wǒ / nǐ / tā', meaning: 'Tôi / Bạn / Anh ấy' },
      { hanzi: '这 / 那', pinyin: 'zhè / nà', meaning: 'Này / Kia' },
      { hanzi: '什么', pinyin: 'shénme', meaning: 'Cái gì' },
      { hanzi: '多少', pinyin: 'duōshao', meaning: 'Bao nhiêu' },
    ],
    example: {
      hanzi: '你叫什么名字？',
      pinyin: 'Nǐ jiào shénme míngzi?',
      meaning: 'Bạn tên là gì?',
      highlightNote: '你 (bạn) là đại từ nhân xưng, 什么 (gì) là đại từ nghi vấn.',
    },
  },
  {
    id: 'verb',
    group: 'pos',
    name: 'Động từ',
    chineseName: '动词 (dòngcí)',
    shortTag: 'Hành động · Trạng thái',
    color: 'vermilion',
    simpleQuestion: 'Chỉ hành động (ăn, đi, mua, nói) hoặc trạng thái/tâm lý (là, có, thích, muốn).',
    explanation: 'Tin cực vui: Động từ tiếng Trung KHÔNG CHIA THÌ theo quá khứ/hiện tại/tương lai như tiếng Anh! Chỉ cần thêm từ chỉ thời gian (hôm qua, ngày mai) hoặc trợ từ 了 (rồi).',
    positionRule: 'Đứng sau Chủ ngữ và trước Tân ngữ.',
    vietnameseTip: 'Giống tiếng Việt 90%: "Tôi đi", "Hôm qua tôi đi", "Ngày mai tôi đi" — chữ 去 (đi) giữ nguyên không bao giờ đổi!',
    commonWords: [
      { hanzi: '是 / 有', pinyin: 'shì / yǒu', meaning: 'Là / Có' },
      { hanzi: '吃 / 喝', pinyin: 'chī / hē', meaning: 'Ăn / Uống' },
      { hanzi: '买 / 去', pinyin: 'mǎi / qù', meaning: 'Mua / Đi' },
      { hanzi: '喜欢', pinyin: 'xǐhuan', meaning: 'Thích' },
    ],
    example: {
      hanzi: '我想买一件衣服。',
      pinyin: 'Wǒ xiǎng mǎi yí jiàn yīfu.',
      meaning: 'Tôi muốn mua một chiếc áo.',
      highlightNote: '想 (muốn) và 买 (mua) là Động từ.',
    },
  },
  {
    id: 'adjective',
    group: 'pos',
    name: 'Tính từ',
    chineseName: '形容词 (xíngróngcí)',
    shortTag: 'Tính chất · Miêu tả',
    color: 'gold',
    simpleQuestion: 'Miêu tả đặc điểm, màu sắc, cảm giác, kích thước (tốt, ngon, đắt, rẻ, đẹp, nóng, vui).',
    explanation: 'Trong tiếng Trung, tính từ có thể đứng làm vị ngữ trực tiếp mà không cần 是, nhưng thường đi kèm phó từ 很 (rất) để câu nghe tự nhiên.',
    positionRule: '1) Sau Chủ ngữ: [A] + 很 + [Tính từ].  2) Trước Danh từ: [Tính từ] + (的) + [Danh từ].',
    vietnameseTip: '⚠️ Chú ý 2 lỗi người Việt hay mắc: Không dùng 是 trước tính từ (sai: 我是高兴 ✗), và khi bổ nghĩa danh từ thì tính từ đứng TRƯỚC danh từ (好人 = người tốt).',
    commonWords: [
      { hanzi: '好 / 好吃', pinyin: 'hǎo / hǎochī', meaning: 'Tốt / Ngon' },
      { hanzi: '贵 / 便宜', pinyin: 'guì / piányi', meaning: 'Đắt / Rẻ' },
      { hanzi: '近 / 远', pinyin: 'jìn / yuǎn', meaning: 'Gần / Xa' },
      { hanzi: '高兴', pinyin: 'gāoxìng', meaning: 'Vui vẻ' },
    ],
    example: {
      hanzi: '这个面条非常好吃！',
      pinyin: 'Zhège miàntiáo fēicháng hǎochī!',
      meaning: 'Mì này cực kỳ ngon!',
      highlightNote: '好吃 (ngon) là Tính từ miêu tả món mì.',
    },
  },
  {
    id: 'adverb',
    group: 'pos',
    name: 'Phó từ',
    chineseName: '副词 (fùcí)',
    shortTag: 'Mức độ · Phủ định · Tần suất',
    color: 'purple',
    simpleQuestion: 'Bổ sung mức độ (rất, quá), phủ định (không, chưa), phạm vi (cũng, đều, cùng nhau).',
    explanation: 'Phó từ giúp câu giàu sắc thái hơn: 很 (rất), 太 (quá), 不 (không), 没 (chưa/không), 也 (cũng), 都 (đều), 一起 (cùng nhau), 越来越 (càng ngày càng).',
    positionRule: 'LUÔN ĐỨNG NGAY TRƯỚC Động từ hoặc Tính từ (KHÔNG bao giờ đứng sau!).',
    vietnameseTip: 'Nhớ mẹo: chữ 一起 (cùng nhau) là phó từ → phải nói 我们一起去 ("chúng ta cùng đi"), không đặt 一起 ở cuối câu!',
    commonWords: [
      { hanzi: '很 / 太', pinyin: 'hěn / tài', meaning: 'Rất / Quá' },
      { hanzi: '不 / 没', pinyin: 'bù / méi', meaning: 'Không / Chưa' },
      { hanzi: '也 / 都', pinyin: 'yě / dōu', meaning: 'Cũng / Đều' },
      { hanzi: '一起', pinyin: 'yìqǐ', meaning: 'Cùng nhau' },
    ],
    example: {
      hanzi: '我们都很喜欢喝茶。',
      pinyin: 'Wǒmen dōu hěn xǐhuan hē chá.',
      meaning: 'Chúng tôi đều rất thích uống trà.',
      highlightNote: '都 (đều) và 很 (rất) là Phó từ đứng trước động từ 喜欢.',
    },
  },
  {
    id: 'preposition',
    group: 'pos',
    name: 'Giới từ',
    chineseName: '介词 (jiècí)',
    shortTag: 'Ở · Từ · Hướng về · Cách · Đem',
    color: 'teal',
    simpleQuestion: 'Giới thiệu nơi chốn, hướng đi, khoảng cách, đối tượng cho động từ chính.',
    explanation: 'Giới từ không đứng một mình mà kết hợp với danh từ phía sau tạo thành cụm trạng ngữ (ví dụ: 在家 ở nhà, 往前 về phía trước, 离公司 cách công ty, 给我 cho tôi, 把作业 đem bài tập).',
    positionRule: 'Cụm [Giới từ + Danh từ] luôn đứng TRƯỚC Động từ chính!',
    vietnameseTip: 'Cực kỳ quan trọng: Tiếng Việt hay đặt "ở nhà / cho tôi / về phía trước" ra sau động từ, nhưng tiếng Trung kéo hết lên TRƯỚC động từ!',
    commonWords: [
      { hanzi: '在', pinyin: 'zài', meaning: 'Ở, tại' },
      { hanzi: '往', pinyin: 'wǎng', meaning: 'Hướng về phía' },
      { hanzi: '离', pinyin: 'lí', meaning: 'Cách (khoảng cách)' },
      { hanzi: '把', pinyin: 'bǎ', meaning: 'Đem, lấy' },
    ],
    example: {
      hanzi: '你往前走两百米。',
      pinyin: 'Nǐ wǎng qián zǒu liǎngbǎi mǐ.',
      meaning: 'Bạn đi thẳng về phía trước 200 mét.',
      highlightNote: '往 (hướng về) là Giới từ nối với 前 (phía trước), đặt trước 走 (đi).',
    },
  },
  {
    id: 'measure',
    group: 'pos',
    name: 'Lượng từ',
    chineseName: '量词 (liàngcí)',
    shortTag: 'Cái · Ly · Chiếc · Cuốn',
    color: 'jade',
    simpleQuestion: 'Đơn vị đếm bắt buộc nằm giữa Số từ (hoặc 这/那) và Danh từ.',
    explanation: 'Mỗi loại đồ vật có lượng từ riêng theo hình dáng: 个 (cái/người — đa năng), 杯 (ly/cốc), 碗 (bát), 件 (chiếc áo), 口 (nhân khẩu trong nhà).',
    positionRule: '[Số từ / 这 / 那] + [Lượng từ] + [Danh từ].',
    vietnameseTip: 'Tiếng Việt cũng có lượng từ ("một LY cà phê", "hai CHIẾC áo") nên người Việt học phần này cực nhanh! Quên từ nào cứ tạm dùng 个 (gè).',
    commonWords: [
      { hanzi: '个', pinyin: 'gè', meaning: 'Cái / Người (đa năng)' },
      { hanzi: '杯', pinyin: 'bēi', meaning: 'Ly, cốc' },
      { hanzi: '件', pinyin: 'jiàn', meaning: 'Chiếc (áo/việc)' },
      { hanzi: '口', pinyin: 'kǒu', meaning: 'Miệng (đếm người trong nhà)' },
    ],
    example: {
      hanzi: '我要一杯冰咖啡。',
      pinyin: 'Wǒ yào yì bēi bīng kāfēi.',
      meaning: 'Tôi muốn một ly cà phê đá.',
      highlightNote: '杯 (ly/cốc) là Lượng từ nằm giữa 一 (1) và 冰咖啡 (cà phê đá).',
    },
  },
  {
    id: 'particle',
    group: 'pos',
    name: 'Trợ từ',
    chineseName: '助词 (zhùcí)',
    shortTag: '的 · 吗 · 呢 · 吧 · 了',
    color: 'vermilion',
    simpleQuestion: 'Các từ nhỏ đứng nối từ hoặc cuối câu để đổi thành câu hỏi, câu gợi ý, hay báo hành động đã xảy ra.',
    explanation: 'Tuy ngắn (thường đọc thanh nhẹ) nhưng cực kỳ quyền lực: thêm 吗 biến câu thường thành câu hỏi Có/Không; thêm 吧 để rủ rê ("...nhé!"); thêm 了 báo sự thay đổi/đã xong.',
    positionRule: 'Trợ từ ngữ khí (吗, 呢, 吧, 了) đứng CUỐI CÂU; 的 đứng giữa định ngữ và danh từ.',
    vietnameseTip: 'Giống y hệt các chữ "à, nhé, nhỉ, rồi, không?, của" trong tiếng Việt!',
    commonWords: [
      { hanzi: '吗', pinyin: 'ma', meaning: '...không? (hỏi Có/Không)' },
      { hanzi: '呢', pinyin: 'ne', meaning: '...còn... thì sao?' },
      { hanzi: '吧', pinyin: 'ba', meaning: '...nhé! / ...đi!' },
      { hanzi: '了', pinyin: 'le', meaning: '...rồi (đã xảy ra/thay đổi)' },
    ],
    example: {
      hanzi: '我们一起去喝咖啡吧！',
      pinyin: 'Wǒmen yìqǐ qù hē kāfēi ba!',
      meaning: 'Chúng ta cùng đi uống cà phê nhé!',
      highlightNote: '吧 (nhé!) ở cuối câu làm lời đề nghị trở nên thân thiện.',
    },
  },
  {
    id: 'conjunction',
    group: 'pos',
    name: 'Liên từ',
    chineseName: '连词 (liáncí)',
    shortTag: 'Nối từ & Nối vế câu',
    color: 'purple',
    simpleQuestion: 'Dùng để nối các từ cùng loại (và, hay là) hoặc nối 2 vế câu nhân quả / tương phản.',
    explanation: 'Liên từ tiếng Trung rất hay đi theo cặp rõ ràng: 因为...所以... (Vì... nên...), 虽然...但是... (Tuy... nhưng...), 如果...就... (Nếu... thì...).',
    positionRule: 'Đứng giữa 2 danh từ (和 và) hoặc đầu mỗi vế câu (因为..., 所以...).',
    vietnameseTip: 'Rất giống tiếng Việt! Chú ý: chữ 和 (và) chỉ nối Danh từ (trà VÀ cà phê), KHÔNG dùng để nối 2 câu độc lập.',
    commonWords: [
      { hanzi: '和', pinyin: 'hé', meaning: 'Và (nối danh từ)' },
      { hanzi: '还是', pinyin: 'háishi', meaning: 'Hay là (câu hỏi)' },
      { hanzi: '因为...所以...', pinyin: 'yīnwèi... suǒyǐ...', meaning: 'Vì... nên...' },
      { hanzi: '虽然...但是...', pinyin: 'suīrán... dànshì...', meaning: 'Tuy... nhưng...' },
    ],
    example: {
      hanzi: '因为下雨，所以我没去。',
      pinyin: 'Yīnwèi xiàyǔ, suǒyǐ wǒ méi qù.',
      meaning: 'Vì trời mưa nên tôi không đi.',
      highlightNote: '因为 (vì) và 所以 (nên) là cặp Liên từ nối nguyên nhân với kết quả.',
    },
  },
];

const ANALYZED_SENTENCES: AnalyzedSentence[] = [
  {
    id: 's1',
    title: 'Mẫu 1: Câu cơ bản có Thời gian & Nơi chốn',
    hanzi: '我今天在家学习中文。',
    pinyin: 'Wǒ jīntiān zài jiā xuéxí Zhōngwén.',
    meaning: 'Hôm nay tôi học tiếng Trung ở nhà.',
    note: 'Nhìn thứ tự vàng của tiếng Trung: Chủ ngữ → Thời gian → Nơi chốn → Động từ → Tân ngữ!',
    parts: [
      { hanzi: '我', pinyin: 'wǒ', meaning: 'Tôi', pos: 'Đại từ', role: 'Chủ ngữ', color: 'indigo', detail: 'Người thực hiện hành động học.' },
      { hanzi: '今天', pinyin: 'jīntiān', meaning: 'Hôm nay', pos: 'Danh từ thời gian', role: 'Trạng ngữ (Thời gian)', color: 'purple', detail: 'Thời gian luôn đứng trước động từ.' },
      { hanzi: '在', pinyin: 'zài', meaning: 'Ở', pos: 'Giới từ', role: 'Trạng ngữ (Nơi chốn)', color: 'teal', detail: 'Giới từ đi với danh từ nơi chốn 家.' },
      { hanzi: '家', pinyin: 'jiā', meaning: 'Nhà', pos: 'Danh từ', role: 'Tân ngữ của giới từ', color: 'jade', detail: 'Cùng với 在 tạo thành cụm "ở nhà" đặt TRƯỚC động từ.' },
      { hanzi: '学习', pinyin: 'xuéxí', meaning: 'Học tập', pos: 'Động từ', role: 'Vị ngữ', color: 'vermilion', detail: 'Hành động chính của câu.' },
      { hanzi: '中文', pinyin: 'Zhōngwén', meaning: 'Tiếng Trung', pos: 'Danh từ', role: 'Tân ngữ', color: 'jade', detail: 'Đối tượng của hành động học.' },
    ],
  },
  {
    id: 's2',
    title: 'Mẫu 2: Câu có Định ngữ (的) và Tính từ',
    hanzi: '妈妈做的面条非常好吃。',
    pinyin: 'Māma zuò de miàntiáo fēicháng hǎochī.',
    meaning: 'Mì mà mẹ nấu cực kỳ ngon.',
    note: 'Phần bổ nghĩa "mẹ nấu" (妈妈做的) đứng TRƯỚC danh từ chính "mì" (面条) — ngược tiếng Việt!',
    parts: [
      { hanzi: '妈妈做', pinyin: 'māma zuò', meaning: 'Mẹ nấu', pos: 'Cụm bổ nghĩa', role: 'Định ngữ', color: 'gold', detail: 'Bổ nghĩa làm rõ bát mì nào.' },
      { hanzi: '的', pinyin: 'de', meaning: 'Của / Mà', pos: 'Trợ từ', role: 'Nối định ngữ', color: 'vermilion', detail: 'Nối phần định ngữ phía trước với danh từ phía sau.' },
      { hanzi: '面条', pinyin: 'miàntiáo', meaning: 'Mì sợi', pos: 'Danh từ', role: 'Chủ ngữ chính', color: 'indigo', detail: 'Danh từ trung tâm được nhắc tới.' },
      { hanzi: '非常', pinyin: 'fēicháng', meaning: 'Cực kỳ', pos: 'Phó từ', role: 'Trạng ngữ mức độ', color: 'purple', detail: 'Phó từ nhấn mạnh mức độ, đứng trước tính từ.' },
      { hanzi: '好吃', pinyin: 'hǎochī', meaning: 'Ngon', pos: 'Tính từ', role: 'Vị ngữ', color: 'gold', detail: 'Tính từ làm vị ngữ trực tiếp, không cần chữ 是!' },
    ],
  },
  {
    id: 's3',
    title: 'Mẫu 3: Câu gọi đồ có Lượng từ & Trợ từ',
    hanzi: '我想买两杯冰咖啡。',
    pinyin: 'Wǒ xiǎng mǎi liǎng bēi bīng kāfēi.',
    meaning: 'Tôi muốn mua hai ly cà phê đá.',
    note: 'Giữa số từ 两 (2) và danh từ 冰咖啡 (cà phê đá) luôn có Lượng từ 杯 (ly/cốc).',
    parts: [
      { hanzi: '我', pinyin: 'wǒ', meaning: 'Tôi', pos: 'Đại từ', role: 'Chủ ngữ', color: 'indigo', detail: 'Chủ thể mong muốn.' },
      { hanzi: '想', pinyin: 'xiǎng', meaning: 'Muốn', pos: 'Động từ năng nguyện', role: 'Bổ trợ vị ngữ', color: 'vermilion', detail: 'Thể hiện mong muốn nhẹ nhàng.' },
      { hanzi: '买', pinyin: 'mǎi', meaning: 'Mua', pos: 'Động từ', role: 'Vị ngữ chính', color: 'vermilion', detail: 'Hành động mua.' },
      { hanzi: '两', pinyin: 'liǎng', meaning: 'Hai (2)', pos: 'Số từ', role: 'Định ngữ số lượng', color: 'gold', detail: 'Trước lượng từ dùng 两 thay vì 二.' },
      { hanzi: '杯', pinyin: 'bēi', meaning: 'Ly / Cốc', pos: 'Lượng từ', role: 'Đơn vị đếm', color: 'teal', detail: 'Lượng từ cho đồ uống đựng trong cốc/ly.' },
      { hanzi: '冰咖啡', pinyin: 'bīng kāfēi', meaning: 'Cà phê đá', pos: 'Danh từ', role: 'Tân ngữ', color: 'jade', detail: '冰 (đá) đứng trước 咖啡 (cà phê).' },
    ],
  },
  {
    id: 's4',
    title: 'Mẫu 4: Câu nhân quả với Liên từ & Phương tiện',
    hanzi: '因为很近，所以我们一起坐地铁去。',
    pinyin: 'Yīnwèi hěn jìn, suǒyǐ wǒmen yìqǐ zuò dìtiě qù.',
    meaning: 'Vì rất gần nên chúng tôi cùng nhau đi tàu điện ngầm tới.',
    note: 'Chú ý cả 一起 (cùng nhau) và 坐地铁 (đi tàu điện) đều đứng TRƯỚC động từ 去 (đi)!',
    parts: [
      { hanzi: '因为', pinyin: 'yīnwèi', meaning: 'Bởi vì', pos: 'Liên từ', role: 'Mở vế nguyên nhân', color: 'purple', detail: 'Đi cặp với 所以 ở vế sau.' },
      { hanzi: '很近', pinyin: 'hěn jìn', meaning: 'Rất gần', pos: 'Phó từ + Tính từ', role: 'Vị ngữ vế 1', color: 'gold', detail: '很 (rất) + 近 (gần).' },
      { hanzi: '所以', pinyin: 'suǒyǐ', meaning: 'Cho nên', pos: 'Liên từ', role: 'Mở vế kết quả', color: 'purple', detail: 'Nối sang kết quả.' },
      { hanzi: '我们', pinyin: 'wǒmen', meaning: 'Chúng tôi', pos: 'Đại từ số nhiều', role: 'Chủ ngữ', color: 'indigo', detail: '我 + 们 thành số nhiều.' },
      { hanzi: '一起', pinyin: 'yìqǐ', meaning: 'Cùng nhau', pos: 'Phó từ', role: 'Trạng ngữ', color: 'purple', detail: 'Phó từ đặt trước động từ.' },
      { hanzi: '坐地铁', pinyin: 'zuò dìtiě', meaning: 'Đi tàu điện ngầm', pos: 'Cụm phương tiện', role: 'Trạng ngữ cách thức', color: 'teal', detail: 'Phương tiện đi lại đặt TRƯỚC động từ 去.' },
      { hanzi: '去', pinyin: 'qù', meaning: 'Đi', pos: 'Động từ', role: 'Vị ngữ chính', color: 'vermilion', detail: 'Hành động đích.' },
    ],
  },
];

export const GrammarBasicsView: React.FC<GrammarBasicsViewProps> = ({
  preferences,
  backAction,
}) => {
  const [sectionTab, setSectionTab] = useState<'all' | 'role' | 'pos'>('all');
  const [selectedSentenceIdx, setSelectedSentenceIdx] = useState(0);
  const [selectedPartIdx, setSelectedPartIdx] = useState<number>(0);

  const visibleConcepts =
    sectionTab === 'all'
      ? GRAMMAR_CONCEPTS
      : GRAMMAR_CONCEPTS.filter((c) => c.group === sectionTab);

  const activeSentence = ANALYZED_SENTENCES[selectedSentenceIdx];
  const activePart = activeSentence.parts[selectedPartIdx] ?? activeSentence.parts[0];

  return (
    <div className="space-y-8">
      {backAction && (
        <BackBar
          label={backAction.label}
          contextTag={backAction.sublabel}
          onBack={backAction.onBack}
        />
      )}

      {/* Header */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#2B5EB8] dark:text-[#60A5FA]">
          Cẩm nang nền tảng dễ hiểu cho người mới
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
          Giải thích Từ loại & Thành phần câu Tiếng Trung
        </h2>
        <p className="text-base text-[#5C574F] dark:text-[#B8B0A4] leading-relaxed max-w-3xl">
          Hiểu rõ <strong>Chủ ngữ, Vị ngữ, Tân ngữ, Tính từ, Đại từ, Giới từ, Phó từ, Lượng từ, Trợ từ</strong> bằng ngôn
          ngữ đời thường — biết ngay từ nào đặt trước, từ nào đặt sau để tự ghép câu chính xác!
        </p>
      </div>

      {/* Golden Formula Banner */}
      <section className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-base font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
          <Sparkles className="w-5 h-5 text-[#C9372C] dark:text-[#F87171]" />
          <span>Công thức "Xương sống" cho 90% câu tiếng Trung</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {[
            { label: '1. Chủ ngữ', sub: 'Ai?', color: 'indigo' as const },
            { label: '2. Thời gian', sub: 'Khi nào?', color: 'purple' as const },
            { label: '3. Nơi chốn (在...)', sub: 'Ở đâu?', color: 'teal' as const },
            { label: '4. Động từ', sub: 'Làm gì?', color: 'vermilion' as const },
            { label: '5. Tân ngữ', sub: 'Cái gì?', color: 'jade' as const },
          ].map((block, i, arr) => (
            <React.Fragment key={block.label}>
              <div className={`px-4 py-2.5 rounded-2xl border ${COLOR_STYLES[block.color].badge}`}>
                <div className="text-sm font-extrabold">{block.label}</div>
                <div className="text-xs opacity-85 mt-0.5">{block.sub}</div>
              </div>
              {i < arr.length - 1 && (
                <span className="text-lg font-extrabold text-[#9C9488] dark:text-[#7E766B]">→</span>
              )}
            </React.Fragment>
          ))}
        </div>
        <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] leading-relaxed">
          💡 <strong>Bí quyết vàng nhớ trong 10 giây:</strong> Mọi thứ phụ (<em>thời gian, nơi chốn, phương tiện, cách thức, phần bổ nghĩa trước 的</em>) trong tiếng Trung đều <strong>đứng TRƯỚC</strong> từ chính!
        </p>
      </section>

      {/* Interactive Sentence Anatomy Visualizer */}
      <section className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              Mổ xẻ câu trực quan (Nhấn từng mảnh để xem vai trò)
            </h3>
            <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-0.5">
              Chọn 1 câu mẫu bên dưới rồi nhấn vào từng từ để thấy rõ nó là loại từ gì và đóng vai trò gì trong câu.
            </p>
          </div>
          <SpeakButton
            text={activeSentence.hanzi}
            rate={preferences.speechRate}
            label="Nghe cả câu"
            size="md"
            variant="solid"
          />
        </div>

        {/* Sentence Selector Pills: compact horizontal strip on mobile, wrap pills on sm+ */}
        <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0">
          {ANALYZED_SENTENCES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedSentenceIdx(idx);
                setSelectedPartIdx(0);
              }}
              className={`shrink-0 sm:shrink min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer whitespace-nowrap sm:whitespace-normal ${
                selectedSentenceIdx === idx
                  ? 'bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#141210] border-transparent shadow-xs'
                  : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]'
              }`}
            >
              <span className="sm:hidden">Mẫu {idx + 1}</span>
              <span className="hidden sm:inline">{s.title}</span>
            </button>
          ))}
        </div>

        {/* Interactive Word Blocks */}
        <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#141210] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-5 space-y-4">
          <div className="sm:hidden text-xs font-bold text-[#7A7368] dark:text-[#B8B0A4]">
            {activeSentence.title}
          </div>
          <div className="flex flex-wrap gap-3">
            {activeSentence.parts.map((part, idx) => {
              const style = COLOR_STYLES[part.color];
              const isSelected = idx === selectedPartIdx;
              return (
                <button
                  key={`${activeSentence.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedPartIdx(idx)}
                  className={`min-h-[44px] text-left px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    style.badge
                  } ${isSelected ? `ring-2 ring-offset-2 dark:ring-offset-[#141210] ${style.ring} scale-[1.03] shadow-md` : 'opacity-90 hover:opacity-100'}`}
                >
                  <div className="text-[11px] font-extrabold uppercase tracking-wide opacity-80">{part.pos}</div>
                  <div className="font-hanzi text-2xl sm:text-3xl font-bold mt-0.5">{part.hanzi}</div>
                  {preferences.showPinyin && (
                    <div className="font-mono text-xs sm:text-sm font-semibold mt-0.5">{part.pinyin}</div>
                  )}
                  <div className="text-xs font-medium mt-0.5 opacity-90">{part.meaning}</div>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#EAE3D5] dark:border-[#342F29] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Nghĩa cả câu: <span className="text-[#1D7A67] dark:text-[#34D399]">{activeSentence.meaning}</span>
              </div>
              <div className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-0.5">{activeSentence.note}</div>
            </div>
          </div>
        </div>

        {/* Selected Part Inspector */}
        {activePart && (
          <div
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              COLOR_STYLES[activePart.color].softBg
            } ${COLOR_STYLES[activePart.color].border}`}
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-hanzi text-3xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                  {activePart.hanzi}
                </span>
                <span className="font-mono text-base font-bold text-[#3A3731] dark:text-[#E5DFD5]">
                  {activePart.pinyin}
                </span>
                <span className="text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-[#1C1A17] text-[#5C574F] dark:text-[#D5CEC3] border border-[#E5DDD0] dark:border-[#342F29]">
                  Đọc: {getVietnameseReading(activePart.pinyin)}
                </span>
              </div>
              <div className="text-sm sm:text-base font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
                Từ loại: <span className={COLOR_STYLES[activePart.color].text}>{activePart.pos}</span> · Vai trò trong
                câu: <span className={COLOR_STYLES[activePart.color].text}>{activePart.role}</span>
              </div>
              <p className="text-sm text-[#4A463F] dark:text-[#D5CEC3]">{activePart.detail}</p>
            </div>
            <SpeakButton text={activePart.hanzi} rate={preferences.speechRate} label="Nghe từ này" size="md" />
          </div>
        )}
      </section>

      {/* Filter Bar for Concept Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-[#C9372C] dark:text-[#F87171]" />
          <h3 className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
            Từ điển giải thích dễ hiểu ({visibleConcepts.length} khái niệm)
          </h3>
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] self-start">
          {[
            { id: 'all', label: 'Tất cả (14)' },
            { id: 'role', label: '5 Thành phần câu' },
            { id: 'pos', label: '9 Từ loại' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionTab(tab.id as typeof sectionTab)}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                sectionTab === tab.id
                  ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                  : 'text-[#5C574F] dark:text-[#B8B0A4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Concept Cards Grid (Large, clear, easy-to-read cards) */}
      <div className="grid md:grid-cols-2 gap-5">
        {visibleConcepts.map((item) => {
          const style = COLOR_STYLES[item.color];
          return (
            <article
              key={item.id}
              className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-6 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${style.badge}`}>
                        {item.group === 'role' ? 'Thành phần câu' : 'Từ loại'} · {item.shortTag}
                      </span>
                    </div>
                    <h4 className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {item.name}{' '}
                      <span className="font-hanzi-sans text-base font-semibold text-[#7A7368] dark:text-[#B8B0A4]">
                        {item.chineseName}
                      </span>
                    </h4>
                  </div>
                </div>

                {/* Plain-language explanation */}
                <div className={`rounded-2xl p-3.5 border ${style.softBg} ${style.border}`}>
                  <div className="text-sm sm:text-base font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
                    {item.simpleQuestion}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#3A3731] dark:text-[#E5DFD5] leading-relaxed">
                  {item.explanation}
                </p>

                <div className="space-y-2 text-sm">
                  <div className="text-[#3A3731] dark:text-[#E5DFD5]">
                    <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">📍 Vị trí trong câu:</strong>{' '}
                    {item.positionRule}
                  </div>
                  <div className="rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-3 text-sm text-[#4A3A15] dark:text-[#FDE68A] flex items-start gap-2 leading-relaxed">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309] dark:text-[#FBBF24]" />
                    <span>{item.vietnameseTip}</span>
                  </div>
                </div>

                {/* Common words chips */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                    Các từ hay gặp nhất
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.commonWords.map((w) => (
                      <button
                        key={w.hanzi}
                        type="button"
                        onClick={() => speakChinese(w.hanzi.split('/')[0].trim(), preferences.speechRate)}
                        title={`Nghe phát âm ${w.hanzi}`}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C] text-sm cursor-pointer transition-colors"
                      >
                        <span className="font-hanzi text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                          {w.hanzi}
                        </span>
                        {preferences.showPinyin && (
                          <span className="font-mono text-xs text-[#6B655D] dark:text-[#B8B0A4]">{w.pinyin}</span>
                        )}
                        <span className="text-xs font-semibold text-[#1D7A67] dark:text-[#34D399]">({w.meaning})</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Example Sentence */}
              <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="font-hanzi-sans text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                    {item.example.hanzi}
                  </div>
                  {preferences.showPinyin && (
                    <div className="font-mono text-sm">
                      <TonePinyin pinyin={item.example.pinyin} enabled={preferences.toneColors} />
                    </div>
                  )}
                  <div className="text-sm font-semibold text-[#1D7A67] dark:text-[#34D399]">
                    {item.example.meaning}
                  </div>
                  <div className="text-xs sm:text-sm text-[#5C574F] dark:text-[#B8B0A4] pt-0.5">
                    → {item.example.highlightNote}
                  </div>
                </div>
                <SpeakButton text={item.example.hanzi} rate={preferences.speechRate} size="md" />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
