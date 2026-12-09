import React from 'react';
import { ArrowRight, Calendar, CheckCircle2, Clock, Gift, Sparkles } from 'lucide-react';
import type { NavTab, QuestProgressItem, QuestScope } from '../types/learning';
import { getDailyResetLabel, getWeeklyResetLabel } from '../utils/quests';

export interface QuestBoardProps {
  dailyQuests: QuestProgressItem[];
  weeklyQuests: QuestProgressItem[];
  onClaimQuest: (scope: QuestScope, questId: string) => void;
  onNavigate: (tab: NavTab) => void;
}

const QuestCard: React.FC<{
  quest: QuestProgressItem;
  onClaimQuest: (scope: QuestScope, questId: string) => void;
  onNavigate: (tab: NavTab) => void;
}> = ({ quest, onClaimQuest, onNavigate }) => {
  const pct = Math.min(100, Math.round((quest.current / Math.max(1, quest.target)) * 100));

  return (
    <div
      data-testid={`quest-card-${quest.id}`}
      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
        quest.claimed
          ? 'bg-[#F4EFE6]/70 dark:bg-[#211E1A] border-[#E5DDD0] dark:border-[#342F29]'
          : quest.completed
            ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
            : 'bg-[#FAF6EE] dark:bg-[#25221E] border-[#E6DFD1] dark:border-[#342F29]'
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
            {quest.title}
          </h4>
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold font-mono bg-[#FEF3C7] dark:bg-[#3A2C12] text-[#92400E] dark:text-[#FBBF24] border border-[#F5D08A] dark:border-[#6B501B]">
            <Sparkles className="w-3 h-3 shrink-0" />
            +{quest.rewardXp} XP
          </span>
        </div>

        <p className="text-xs text-[#6E675C] dark:text-[#A8A095] leading-relaxed">
          {quest.description}
        </p>

        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-[#6E675C] dark:text-[#A8A095]">Tiến độ</span>
            <span className="font-mono text-[#1C1B18] dark:text-[#F3EFE8]">
              {quest.current}/{quest.target}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#E8E0D1] dark:bg-[#342F29] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                quest.completed
                  ? 'bg-[#1D7A67] dark:bg-[#34D399]'
                  : 'bg-gradient-to-r from-[#C9372C] to-[#D97706] dark:from-[#F87171] dark:to-[#FBBF24]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pt-1">
        {quest.claimed ? (
          <div className="min-h-[44px] px-3 py-2 rounded-xl bg-white/80 dark:bg-[#1C1A17] border border-[#D7CFC0] dark:border-[#342F29] text-xs font-bold text-[#1D7A67] dark:text-[#34D399] inline-flex items-center justify-center gap-1.5 w-full">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Đã nhận ✓</span>
          </div>
        ) : quest.completed ? (
          <button
            type="button"
            onClick={() => onClaimQuest(quest.scope, quest.id)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1D7A67] hover:bg-[#166353] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#08241C] text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-[0.98] cursor-pointer"
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>Nhận +{quest.rewardXp} XP</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate(quest.targetTab)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E2D9C8] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-[#C9372C] dark:text-[#F87171] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Làm ngay →</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );
};

export const QuestBoard: React.FC<QuestBoardProps> = ({
  dailyQuests,
  weeklyQuests,
  onClaimQuest,
  onNavigate,
}) => {
  const dailyResetLabel = getDailyResetLabel();
  const weeklyResetLabel = getWeeklyResetLabel();
  const dailyClaimedCount = dailyQuests.filter((q) => q.claimed).length;
  const weeklyClaimedCount = weeklyQuests.filter((q) => q.claimed).length;

  return (
    <section
      aria-label="Bảng nhiệm vụ hằng ngày và hằng tuần"
      className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-5 space-y-5 shadow-2xs"
    >
      {/* Daily Quests Section */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              🎯 Nhiệm vụ hằng ngày
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#6E675C] dark:text-[#A8A095]">
              {dailyClaimedCount}/{dailyQuests.length} đã nhận
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6E675C] dark:text-[#A8A095]">
            <Clock className="w-3.5 h-3.5 shrink-0 text-[#C9372C] dark:text-[#F87171]" />
            <span>{dailyResetLabel}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {dailyQuests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              onClaimQuest={onClaimQuest}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>

      {/* Weekly Quests Section */}
      <div className="pt-4 border-t border-[#EAE3D5] dark:border-[#342F29] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              🏆 Nhiệm vụ tuần
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#6E675C] dark:text-[#A8A095]">
              {weeklyClaimedCount}/{weeklyQuests.length} đã nhận
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6E675C] dark:text-[#A8A095]">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-[#1D7A67] dark:text-[#34D399]" />
            <span>{weeklyResetLabel}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {weeklyQuests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              onClaimQuest={onClaimQuest}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
