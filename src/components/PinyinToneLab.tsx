import React, { useEffect, useRef, useState } from 'react';
import { Info, Sparkles, Volume2 } from 'lucide-react';
import {
  PINYIN_FINALS,
  PINYIN_INITIALS,
  SANDHI_RULES,
  TONE_MINIMAL_PAIRS,
  TONES_DATA,
} from '../data/pinyinData';
import type { PinyinSound, ToneInfo } from '../types/learning';
import type { PinyinToneLabProps, PinyinViewContext } from '../types/navigation';
import { speakChinese, TONE_COLORS } from '../utils/speech';
import { playFeedbackSound } from '../utils/soundFeedback';
import { BackBar } from './BackBar';
import { SpeakButton } from './ToneText';

interface DrillItem {
  id: string;
  category: 'tone-pair' | 'minimal-pair';
  promptLabel: string;
  targetHanzi: string;
  targetPinyin: string;
  options: { hanzi: string; pinyin: string; meaning: string }[];
  tip: string;
}

const PINYIN_DRILL_BANK: DrillItem[] = [
  {
    id: 'tp-1',
    category: 'tone-pair',
    promptLabel: 'Cặp thanh 3 + 3 (biến điệu thành 2 + 3)',
    targetHanzi: '你好',
    targetPinyin: 'nǐ hǎo',
    options: [
      { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'Xin chào (3+3 -> 2+3)' },
      { hanzi: '你号', pinyin: 'nǐ hào', meaning: 'Số của bạn (3+4)' },
      { hanzi: '泥好', pinyin: 'ní hǎo', meaning: 'Âm 2+3 (không phải từ này)' },
    ],
    tip: 'Hai thanh 3 đi liền nhau, chữ đầu đọc thành thanh 2 (ní hǎo).',
  },
  {
    id: 'tp-2',
    category: 'tone-pair',
    promptLabel: 'Biến điệu của 不 (bù + thanh 4 -> bú)',
    targetHanzi: '不是',
    targetPinyin: 'bú shì',
    options: [
      { hanzi: '不是', pinyin: 'bú shì', meaning: 'Không phải (bú shì)' },
      { hanzi: '不吃', pinyin: 'bù chī', meaning: 'Không ăn (bù + thanh 1)' },
      { hanzi: '不来', pinyin: 'bù lái', meaning: 'Không đến (bù + thanh 2)' },
    ],
    tip: '不 đứng trước thanh 4 đọc đổi thành thanh 2: bú shì.',
  },
  {
    id: 'tp-3',
    category: 'tone-pair',
    promptLabel: 'Cặp thanh 1 + 4',
    targetHanzi: '中国',
    targetPinyin: 'zhōng guó',
    options: [
      { hanzi: '中国', pinyin: 'zhōng guó', meaning: 'Trung Quốc (1+2)' },
      { hanzi: '种果', pinyin: 'zhòng guǒ', meaning: 'Trồng quả (4+3)' },
      { hanzi: '中过', pinyin: 'zhōng guò', meaning: 'Qua giữa (1+4)' },
    ],
    tip: 'Chữ 中 (thanh 1 ngang cao) + 国 (thanh 2 đi lên).',
  },
  {
    id: 'mp-1',
    category: 'minimal-pair',
    promptLabel: 'Phân biệt âm đầu lưỡi thẳng (z) vs cong lưỡi (zh)',
    targetHanzi: '早上',
    targetPinyin: 'zǎo shang',
    options: [
      { hanzi: '早上', pinyin: 'zǎo shang', meaning: 'Buổi sáng (z - thẳng lưỡi)' },
      { hanzi: '找上', pinyin: 'zhǎo shang', meaning: 'Tìm lên (zh - cong lưỡi)' },
    ],
    tip: 'Âm z đầu lưỡi chạm mặt sau răng trên, không cong lưỡi như zh.',
  },
  {
    id: 'mp-2',
    category: 'minimal-pair',
    promptLabel: 'Phân biệt âm bật hơi (ch) vs không bật hơi (zh)',
    targetHanzi: '吃饭',
    targetPinyin: 'chī fàn',
    options: [
      { hanzi: '吃饭', pinyin: 'chī fàn', meaning: 'Ăn cơm (ch - bật hơi mạnh)' },
      { hanzi: '知道', pinyin: 'zhī dào', meaning: 'Biết (zh - không bật hơi)' },
    ],
    tip: 'Âm ch phải bật luồng hơi mạnh ra ngoài, còn zh thì không.',
  },
  {
    id: 'mp-3',
    category: 'minimal-pair',
    promptLabel: 'Phân biệt vần mũi trước (an) vs mũi sau (ang)',
    targetHanzi: '帮助',
    targetPinyin: 'bāng zhù',
    options: [
      { hanzi: '帮助', pinyin: 'bāng zhù', meaning: 'Giúp đỡ (ang - mở rộng)' },
      { hanzi: '搬住', pinyin: 'bān zhù', meaning: 'Chuyển đến ở (an - khép)' },
    ],
    tip: 'Vần -ang kết thúc bằng âm ng cuống họng vang hơn -an.',
  },
];

export const PinyinToneLab: React.FC<PinyinToneLabProps> = ({
  speechRate,
  backAction,
  preservedContext,
  onContextChange,
  restoreToken,
  onTrackActivity,
  onLogMistake,
}) => {
  const [prevRestoreToken, setPrevRestoreToken] = useState(restoreToken);
  const [selectedTone, setSelectedTone] = useState<ToneInfo>(
    () => TONES_DATA.find((t) => t.tone === preservedContext?.selectedTone) ?? TONES_DATA[0]
  );
  const [activeSubTab, setActiveSubTab] = useState<PinyinViewContext['activeSubTab']>(
    preservedContext?.activeSubTab ?? 'tones'
  );
  const [activeSound, setActiveSound] = useState<PinyinSound>(() => {
    const allSounds = [...PINYIN_INITIALS, ...PINYIN_FINALS];
    const found = preservedContext?.activeSoundSymbol
      ? allSounds.find((s) => s.symbol === preservedContext.activeSoundSymbol)
      : undefined;
    if (found) return found;
    return preservedContext?.activeSubTab === 'finals' ? PINYIN_FINALS[0] : PINYIN_INITIALS[0];
  });
  const [drillFilter, setDrillFilter] = useState<PinyinViewContext['drillFilter']>(
    preservedContext?.drillFilter ?? 'all'
  );
  const [drillIndex, setDrillIndex] = useState(preservedContext?.drillIndex ?? 0);
  const [drillSelected, setDrillSelected] = useState<string | null>(null);
  const [drillScore, setDrillScore] = useState({ correct: 0, total: 0 });
  const inspectorRef = useRef<HTMLDivElement>(null);
  const onContextChangeRef = useRef(onContextChange);

  if (restoreToken !== prevRestoreToken) {
    setPrevRestoreToken(restoreToken);
    if (preservedContext) {
      setSelectedTone(
        TONES_DATA.find((t) => t.tone === preservedContext.selectedTone) ?? TONES_DATA[0]
      );
      setActiveSubTab(preservedContext.activeSubTab);
      const allSounds = [...PINYIN_INITIALS, ...PINYIN_FINALS];
      const found = allSounds.find((s) => s.symbol === preservedContext.activeSoundSymbol);
      setActiveSound(
        found ?? (preservedContext.activeSubTab === 'finals' ? PINYIN_FINALS[0] : PINYIN_INITIALS[0])
      );
      setDrillFilter(preservedContext.drillFilter);
      setDrillIndex(preservedContext.drillIndex);
      setDrillSelected(null);
    }
  }

  useEffect(() => {
    onContextChangeRef.current = onContextChange;
  }, [onContextChange]);

  useEffect(() => {
    onContextChangeRef.current?.({
      activeSubTab,
      selectedTone: selectedTone.tone,
      activeSoundSymbol: activeSound.symbol,
      drillFilter,
      drillIndex,
    });
  }, [activeSubTab, selectedTone.tone, activeSound.symbol, drillFilter, drillIndex]);

  const handleSelectTone = (tone: ToneInfo) => {
    setSelectedTone(tone);
    speakChinese(tone.exampleChar, speechRate);
  };

  const handleSelectSound = (sound: PinyinSound) => {
    setActiveSound(sound);
    speakChinese(sound.sampleChar, speechRate);
  };

  const groupSounds = (list: PinyinSound[]) => {
    const map = new Map<string, PinyinSound[]>();
    list.forEach((item) => {
      const existing = map.get(item.group) ?? [];
      existing.push(item);
      map.set(item.group, existing);
    });
    return Array.from(map.entries());
  };

  const selectedToneStyle = TONE_COLORS[selectedTone.tone];

  return (
    <div className="space-y-6">
      {backAction && (
        <BackBar
          label={backAction.label}
          contextTag={backAction.sublabel}
          onBack={backAction.onBack}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
            Bước 1 · Nền tảng phát âm
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
            Phòng Luyện Pinyin & 4 Thanh điệu Trực quan
          </h2>
          <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1">
            Nghe giọng chuẩn, xem đồ thị cao độ 5 bậc và đối chiếu trực tiếp cách phát âm với tiếng Việt.
          </p>
        </div>

        {/* Sub-navigation */}
        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] self-start">
          {[
            { id: 'tones', label: '4+1 Thanh điệu' },
            { id: 'initials', label: '23 Thanh mẫu' },
            { id: 'finals', label: 'Vận mẫu' },
            { id: 'sandhi', label: 'Biến điệu' },
            { id: 'drill', label: 'Luyện nghe cặp âm' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveSubTab(tab.id as typeof activeSubTab);
                if (tab.id === 'initials') setActiveSound(PINYIN_INITIALS[0]);
                if (tab.id === 'finals') setActiveSound(PINYIN_FINALS[0]);
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeSubTab === tab.id
                  ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                  : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: 4 TONES INTERACTIVE VISUALIZER */}
      {activeSubTab === 'tones' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-12 gap-5">
            {/* Tone Selector Buttons */}
            <div className="lg:col-span-5 space-y-2.5">
              {TONES_DATA.map((tone) => {
                const isSelected = selectedTone.tone === tone.tone;
                const toneStyle = TONE_COLORS[tone.tone];
                return (
                  <button
                    key={tone.tone}
                    type="button"
                    onClick={() => handleSelectTone(tone)}
                    className={`w-full min-h-[44px] text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-white dark:bg-[#1C1A17] border-[#C9372C] dark:border-[#F87171] shadow-md ring-2 ring-[#C9372C]/15 dark:ring-[#F87171]/20'
                        : 'bg-white/80 dark:bg-[#1C1A17]/80 border-[#EAE3D5] dark:border-[#342F29] hover:border-[#D3C7B4] dark:hover:border-[#4A443C] hover:bg-white dark:hover:bg-[#1C1A17]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center font-bold ${toneStyle.bg} ${toneStyle.border} ${toneStyle.text}`}
                      >
                        <span className="text-lg leading-none">{tone.mark}</span>
                        <span className="text-[10px] mt-0.5">{tone.tone === 5 ? 'Nhẹ' : `T${tone.tone}`}</span>
                      </div>
                      <div>
                        <div className="font-bold text-sm text-[#1C1B18] dark:text-[#F3EFE8]">{tone.name}</div>
                        <div className="text-xs text-[#6B655D] dark:text-[#B8B0A4] mt-0.5">{tone.pitchScale}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-hanzi text-2xl font-bold ${toneStyle.text}`}>{tone.exampleChar}</div>
                      <div className="text-xs font-mono text-[#6B655D] dark:text-[#B8B0A4]">{tone.examplePinyin}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive SVG Pitch Graph & Explanation */}
            <div className="lg:col-span-7 bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <span className={`text-xs font-bold uppercase tracking-wider ${selectedToneStyle.text}`}>
                      {selectedTone.chineseName}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-0.5">
                      {selectedTone.name}
                    </h3>
                  </div>
                  <SpeakButton
                    text={selectedTone.exampleChar}
                    rate={speechRate}
                    label={`Nghe mẫu "${selectedTone.examplePinyin}"`}
                    size="lg"
                    variant="solid"
                  />
                </div>

                {/* 5-level Chao Pitch Chart SVG */}
                <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4 mb-5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#7A7368] dark:text-[#B8B0A4] mb-2">
                    <span>Đồ thị cao độ giọng nói (Thang 5 bậc Triệu Nguyên Nhiệm)</span>
                    <span className="font-mono font-semibold" style={{ color: selectedToneStyle.cssVar }}>
                      {selectedTone.pitchScale}
                    </span>
                  </div>
                  <svg viewBox="0 0 265 130" className="w-full h-40">
                    {[
                      { level: 5, y: 24, label: '5 (Cao nhất)' },
                      { level: 4, y: 45, label: '4' },
                      { level: 3, y: 66, label: '3 (Trung)' },
                      { level: 2, y: 87, label: '2' },
                      { level: 1, y: 108, label: '1 (Thấp nhất)' },
                    ].map((row) => (
                      <g key={row.level}>
                        <line
                          x1="15"
                          y1={row.y}
                          x2="190"
                          y2={row.y}
                          stroke="var(--color-border-subtle)"
                          strokeDasharray={row.level === 3 ? '0' : '4 4'}
                          strokeWidth="1"
                        />
                        <text
                          x="195"
                          y={row.y + 3}
                          fontSize="8"
                          fill="var(--color-ink-muted)"
                          fontFamily="monospace"
                        >
                          {row.label}
                        </text>
                      </g>
                    ))}

                    {/* Ghost curves of other tones */}
                    {TONES_DATA.filter((t) => t.tone !== selectedTone.tone && t.tone !== 5).map((ghost) => (
                      <path
                        key={ghost.tone}
                        d={ghost.svgPath}
                        fill="none"
                        className="stroke-[#D9D0C1] dark:stroke-[#4A443C]"
                        strokeWidth="2"
                        strokeLinecap="round"
                        opacity="0.55"
                      />
                    ))}

                    {/* Active tone curve */}
                    <path
                      d={selectedTone.svgPath}
                      fill={selectedTone.tone === 5 ? selectedToneStyle.cssVar : 'none'}
                      stroke={selectedToneStyle.cssVar}
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Detailed Explanations */}
                <div className="space-y-3">
                  <div className="rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-3.5">
                    <div className="text-xs font-bold text-[#9A630E] dark:text-[#FBBF24] mb-1">
                      🇻🇳 Liên hệ trực tiếp với tiếng Việt
                    </div>
                    <p className="text-sm text-[#3A3731] dark:text-[#FDE68A] leading-relaxed">
                      {selectedTone.vietnameseAnalogy}
                    </p>
                  </div>
                  <p className="text-sm text-[#4A463F] dark:text-[#D5CEC3] leading-relaxed">
                    {selectedTone.description}
                  </p>
                  <div className="rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] p-3.5 text-xs sm:text-sm text-[#3A3731] dark:text-[#E5DFD5] flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-[#C9372C] dark:text-[#F87171] shrink-0 mt-0.5" />
                    <span>
                      <strong>Mẹo luyện nhanh:</strong> {selectedTone.tip}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#EAE3D5] dark:border-[#342F29] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`font-hanzi text-3xl font-bold ${selectedToneStyle.text}`}>
                    {selectedTone.exampleChar}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {selectedTone.examplePinyin} — {selectedTone.exampleMeaning}
                    </div>
                    <div className="text-xs text-[#7A7368] dark:text-[#B8B0A4]">
                      Âm Hán-Việt: {selectedTone.exampleHanViet}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Pairs Comparison Matrix */}
          <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Luyện tai: Sai 1 thanh điệu = Khác hoàn toàn nghĩa!
              </h3>
              <p className="text-xs sm:text-sm text-[#6B655D] dark:text-[#B8B0A4]">
                Nhấn từng ô từ trái sang phải để nghe sự thay đổi cao độ rõ rệt của cùng một âm tiết.
              </p>
            </div>
            <div className="space-y-3">
              {TONE_MINIMAL_PAIRS.map((row) => (
                <div key={row.syllable} className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {row.items.map((cell) => {
                    const toneStyle = TONE_COLORS[cell.tone];
                    return (
                      <button
                        key={`${row.syllable}-${cell.tone}`}
                        type="button"
                        onClick={() => speakChinese(cell.char, speechRate)}
                        className={`group min-h-[44px] p-3.5 rounded-xl border text-left transition-all hover:shadow-sm active:scale-[0.98] cursor-pointer ${toneStyle.bg} ${toneStyle.border}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`font-hanzi text-2xl font-bold ${toneStyle.text}`}>{cell.char}</span>
                          <Volume2 className={`w-4 h-4 opacity-60 group-hover:opacity-100 ${toneStyle.text}`} />
                        </div>
                        <div className={`text-sm font-mono font-bold mt-1 ${toneStyle.text}`}>{cell.pinyin}</div>
                        <div className="text-xs text-[#3A3731] dark:text-[#E5DFD5] mt-0.5">{cell.meaning}</div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2 & 3: INITIALS & FINALS SOUNDBOARD */}
      {(activeSubTab === 'initials' || activeSubTab === 'finals') && (
        <div className="space-y-4">
          {/* Compact Sticky Active-Sound Bar on Mobile (<lg) */}
          <div
            data-testid="pinyin-inspector-sticky"
            className={`lg:hidden sticky ${
              backAction
                ? 'top-[calc(env(safe-area-inset-top)+var(--backbar-height,61px))] z-10'
                : 'top-[env(safe-area-inset-top)] z-20'
            } -mx-4 sm:-mx-6 px-4 sm:px-6 py-2 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-md border-b border-[#EAE3D5] dark:border-[#342F29] flex items-center justify-between gap-2.5 shadow-2xs`}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="shrink-0 w-11 h-11 rounded-xl bg-[#C9372C]/10 dark:bg-[#F87171]/15 border border-[#C9372C]/25 dark:border-[#F87171]/30 flex flex-col items-center justify-center">
                <span className="font-mono text-base font-extrabold leading-none text-[#C9372C] dark:text-[#F87171]">
                  {activeSound.symbol}
                </span>
                <span className="font-hanzi text-[11px] leading-tight text-[#5C574F] dark:text-[#B8B0A4]">
                  {activeSound.sampleChar}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                  {activeSound.vietnameseTip}
                </div>
                <div className="text-[11px] text-[#5C574F] dark:text-[#B8B0A4] truncate">
                  {activeSound.samplePinyin} · {activeSound.mouthTip}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <SpeakButton text={activeSound.sampleChar} rate={speechRate} size="sm" />
              <button
                type="button"
                onClick={() =>
                  inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center justify-center min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/45 cursor-pointer whitespace-nowrap"
              >
                ↑ Khẩu hình
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-5 items-start">
            {/* Interactive Sound Grid */}
            <div className="order-last lg:order-first lg:col-span-7 space-y-5">
            {groupSounds(activeSubTab === 'initials' ? PINYIN_INITIALS : PINYIN_FINALS).map(([groupName, sounds]) => (
              <div
                key={groupName}
                className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-5"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4] mb-3">
                  {groupName}
                </h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                  {sounds.map((sound) => {
                    const isActive = activeSound.symbol === sound.symbol;
                    return (
                      <button
                        key={sound.symbol}
                        type="button"
                        onClick={() => handleSelectSound(sound)}
                        className={`min-h-[44px] min-w-[44px] p-3 rounded-xl border text-center transition-all cursor-pointer active:scale-95 ${
                          isActive
                            ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-md'
                            : 'bg-[#FBF9F5] dark:bg-[#25221E] border-[#E8E0D2] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-[#1C1B18] dark:text-[#F3EFE8]'
                        }`}
                      >
                        <div className="text-lg font-extrabold font-mono leading-none">{sound.symbol}</div>
                        <div
                          className={`font-hanzi text-xs mt-1.5 ${
                            isActive ? 'text-white/90' : 'text-[#7A7368] dark:text-[#B8B0A4]'
                          }`}
                        >
                          {sound.sampleChar}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Sticky Inspector Panel (first on mobile <lg so visual guidance appears immediately) */}
          <div
            ref={inspectorRef}
            className="order-first lg:order-last lg:col-span-5 lg:sticky lg:top-20 scroll-mt-36 bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#7A7368] dark:text-[#B8B0A4]">{activeSound.group}</span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-5xl font-extrabold font-mono text-[#C9372C] dark:text-[#F87171]">
                    {activeSound.symbol}
                  </span>
                  <span className="text-sm font-mono text-[#6E675C] dark:text-[#A8A095]">IPA {activeSound.ipa}</span>
                </div>
              </div>
              <SpeakButton
                text={activeSound.sampleChar}
                rate={speechRate}
                label="Nghe âm"
                size="lg"
                variant="solid"
              />
            </div>

            <div className="rounded-2xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-4">
              <div className="text-xs font-bold text-[#9A630E] dark:text-[#FBBF24] mb-1">
                🇻🇳 Cách đọc tương đương tiếng Việt
              </div>
              <p className="text-sm font-semibold text-[#1C1B18] dark:text-[#FDE68A] leading-relaxed">
                {activeSound.vietnameseTip}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F4EFE6] dark:bg-[#26221D] p-4 space-y-1">
              <div className="text-xs font-bold text-[#5C574F] dark:text-[#B8B0A4] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#1D7A67] dark:text-[#34D399]" /> Khẩu hình miệng & lưỡi
              </div>
              <p className="text-sm text-[#3A3731] dark:text-[#E5DFD5] leading-relaxed">{activeSound.mouthTip}</p>
            </div>

            <div className="pt-3 border-t border-[#EAE3D5] dark:border-[#342F29] flex items-center justify-between">
              <div>
                <div className="text-xs text-[#7A7368] dark:text-[#B8B0A4]">Chữ Hán ví dụ</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-hanzi text-3xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                    {activeSound.sampleChar}
                  </span>
                  <span className="font-mono text-base font-bold text-[#1D7A67] dark:text-[#34D399]">
                    {activeSound.samplePinyin}
                  </span>
                </div>
              </div>
              <SpeakButton text={activeSound.sampleChar} rate={0.65} label="Nghe chậm 0.65x" size="md" />
            </div>

            {activeSubTab === 'initials' && (
              <div className="text-xs text-[#6B655D] dark:text-[#B8B0A4] bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] rounded-xl p-3 leading-relaxed">
                <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Cặp âm bật hơi cực quan trọng:</strong> b–p, d–t,
                g–k, j–q, zh–ch, z–c. Hãy để một tờ giấy mỏng trước miệng: khi đọc nhóm sau (
                <em>p, t, k, q, ch, c</em>), tờ giấy phải rung mạnh!
              </div>
            )}
          </div>
          </div>
        </div>
      )}

      {/* TAB 4: TONE SANDHI RULES */}
      {activeSubTab === 'sandhi' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-4 text-sm text-[#5C4312] dark:text-[#FDE68A]">
            <strong>Biến điệu (变调) là gì?</strong> Là hiện tượng dấu thanh viết trên Pinyin vẫn giữ nguyên, nhưng
            khi đọc nối tiếp trong câu, người bản xứ đổi thanh điệu để phát âm tự nhiên và đỡ mỏi miệng. Chỉ cần nắm
            chắc 3 quy tắc vàng dưới đây!
          </div>

          <div className="grid gap-5">
            {SANDHI_RULES.map((rule) => (
              <div
                key={rule.id}
                className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{rule.title}</h3>
                  <span className="font-mono text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171] border border-[#C9372C]/25 dark:border-[#F87171]/35">
                    {rule.formula}
                  </span>
                </div>
                <p className="text-sm text-[#4A463F] dark:text-[#D5CEC3] leading-relaxed">{rule.explanation}</p>
                <div className="grid sm:grid-cols-3 gap-3">
                  {rule.examples.map((ex) => (
                    <div
                      key={ex.hanzi}
                      className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-hanzi text-2xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                          {ex.hanzi}
                        </span>
                        <SpeakButton text={ex.hanzi} rate={speechRate} size="sm" />
                      </div>
                      <div className="space-y-0.5 text-xs">
                        <div className="text-[#6E675C] dark:text-[#A8A095]">
                          Viết: <span className="font-mono">{ex.writtenPinyin}</span>
                        </div>
                        <div className="text-[#C9372C] dark:text-[#F87171] font-bold">
                          Đọc: <span className="font-mono">{ex.spokenPinyin}</span>
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-[#3A3731] dark:text-[#E5DFD5] pt-1 border-t border-[#EAE3D5] dark:border-[#342F29]">
                        {ex.meaning}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: TONE PAIR & MINIMAL PAIR DRILL */}
      {activeSubTab === 'drill' && (() => {
        const filteredDrills =
          drillFilter === 'all'
            ? PINYIN_DRILL_BANK
            : PINYIN_DRILL_BANK.filter((d) => d.category === drillFilter);
        const currentDrill = filteredDrills[drillIndex % filteredDrills.length] ?? PINYIN_DRILL_BANK[0];

        const handlePickOption = (hanzi: string) => {
          if (drillSelected) return;
          setDrillSelected(hanzi);
          const isCorrect = hanzi === currentDrill.targetHanzi;
          playFeedbackSound(isCorrect ? 'correct' : 'wrong');
          if (isCorrect) {
            onTrackActivity?.('pinyin_drills', 1);
          } else {
            onLogMistake?.({
              kind: 'pinyin',
              key: currentDrill.id,
              hanzi: currentDrill.targetHanzi,
              pinyin: currentDrill.targetPinyin,
              prompt: currentDrill.promptLabel,
              correctAnswer: `${currentDrill.targetHanzi} (${currentDrill.targetPinyin})`,
            });
          }
          setDrillScore((prev) => ({
            correct: prev.correct + (isCorrect ? 1 : 0),
            total: prev.total + 1,
          }));
        };

        const handleNextDrill = () => {
          setDrillSelected(null);
          setDrillIndex((prev) => (prev + 1) % filteredDrills.length);
        };

        return (
          <div className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#E6DFD1] dark:border-[#342F29] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Luyện nghe Cặp thanh điệu & Âm gần giống
                </h3>
                <p className="text-xs text-[#6E685E] dark:text-[#A39B8F] mt-0.5">
                  Bấm Nghe âm rồi chọn đúng chữ Hán + Pinyin bạn vừa nghe được.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E6DFD1] dark:border-[#342F29] text-[#1C1B18] dark:text-[#F3EFE8]">
                  Đúng: {drillScore.correct}/{drillScore.total}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'tone-pair', label: 'Cặp thanh & Biến điệu' },
                { id: 'minimal-pair', label: 'Âm gần giống (zh/z, an/ang)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setDrillFilter(f.id as typeof drillFilter);
                    setDrillIndex(0);
                    setDrillSelected(null);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    drillFilter === f.id
                      ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white'
                      : 'bg-[#FAF6EE] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4] border border-[#E6DFD1] dark:border-[#342F29]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E6DFD1] dark:border-[#342F29] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
                  {currentDrill.promptLabel}
                </span>
                <button
                  type="button"
                  onClick={() => speakChinese(currentDrill.targetHanzi, speechRate)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] text-white text-sm font-bold hover:bg-[#B02E24] dark:hover:bg-[#E05C52] transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe âm mẫu
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {currentDrill.options.map((opt) => {
                  const isPicked = drillSelected === opt.hanzi;
                  const isTarget = opt.hanzi === currentDrill.targetHanzi;
                  let style =
                    'bg-white dark:bg-[#1C1A17] border-[#E6DFD1] dark:border-[#342F29] hover:border-[#C9372C]';
                  if (drillSelected) {
                    if (isTarget) {
                      style = 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-800 dark:text-emerald-300';
                    } else if (isPicked) {
                      style = 'bg-rose-50 dark:bg-rose-950/30 border-rose-500 text-rose-800 dark:text-rose-300';
                    }
                  }
                  return (
                    <button
                      key={opt.hanzi}
                      type="button"
                      onClick={() => handlePickOption(opt.hanzi)}
                      className={`min-h-[44px] p-4 rounded-xl border text-left transition-all cursor-pointer ${style}`}
                    >
                      <div className="text-2xl font-bold font-hanzi text-[#1C1B18] dark:text-[#F3EFE8]">
                        {opt.hanzi}
                      </div>
                      <div className="text-sm font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF] mt-0.5">
                        {opt.pinyin}
                      </div>
                      {drillSelected && (
                        <div className="text-xs text-[#5C574F] dark:text-[#B8B0A4] mt-1">{opt.meaning}</div>
                      )}
                    </button>
                  );
                })}
              </div>

              {drillSelected && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E6DFD1] dark:border-[#342F29]">
                  <p className="text-xs text-[#5C574F] dark:text-[#B8B0A4]">
                    💡 <strong>Mẹo nhớ:</strong> {currentDrill.tip}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextDrill}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] text-xs font-bold cursor-pointer self-end sm:self-auto"
                  >
                    Câu tiếp theo →
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
