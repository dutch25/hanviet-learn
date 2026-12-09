import React, { useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Clock, Gift, Sparkles } from 'lucide-react';
import type { NavTab, QuestProgressItem, QuestScope } from '../types/learning';
import { getDailyResetLabel, getWeeklyResetLabel } from '../utils/quests';
import { playFeedbackSound } from '../utils/soundFeedback';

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
      className={`rounded-2xl border p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-all ${
        quest.claimed
          ? 'bg-[#F4EFE6]/70 dark:bg-[#211E1A] border-[#E5DDD0] dark:border-[#342F29] opacity-85'
          : quest.completed
            ? 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-400 dark:border-emerald-700 animate-pop'
            : 'bg-white dark:bg-[#1C1A17] border-[#E6DFD1] dark:border-[#342F29] shadow-2xs'
      }`}
    >
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="text-sm font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] leading-snug truncate">
            {quest.title}
          </h4>
          <span className="shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold font-mono bg-[#FEF3C7] dark:bg-[#3A2C12] text-[#92400E] dark:text-[#FBBF24]">
            <Sparkles className="w-3 h-3 shrink-0" />
            +{quest.rewardXp}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex-1 h-2.5 rounded-full bg-[#EFE9DD] dark:bg-[#2B2620] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                quest.completed
                  ? 'bg-[#1D7A67] dark:bg-[#34D399]'
                  : 'bg-gradient-to-r from-[#C9372C] to-[#D97706] dark:from-[#F87171] dark:to-[#FBBF24]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[11px] font-bold font-mono text-[#5C574F] dark:text-[#A8A095] shrink-0">
            {quest.current}/{quest.target}
          </span>
        </div>
      </div>

      <div className="shrink-0">
        {quest.claimed ? (
          <div className="min-h-[44px] px-3 rounded-xl bg-white/90 dark:bg-[#25221E] border border-[#D7CFC0] dark:border-[#342F29] text-xs font-bold text-[#1D7A67] dark:text-[#34D399] inline-flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Đã nhận</span>
          </div>
        ) : quest.completed ? (
          <button
            type="button"
            onClick={() => {
              playFeedbackSound('complete');
              onClaimQuest(quest.scope, quest.id);
            }}
            className="btn-3d min-h-[44px] px-3.5 rounded-xl bg-[#1D7A67] border-[#135648] dark:bg-[#10B981] dark:border-[#047857] text-white dark:text-[#08241C] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>Nhận</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              playFeedbackSound('tap');
              onNavigate(quest.targetTab);
            }}
            className="btn-3d min-h-[44px] px-3.5 rounded-xl bg-[#FAF6EE] dark:bg-[#26221D] border-[#DFD5C3] dark:border-[#3E3830] hover:border-[#C9372C] text-[#C9372C] dark:text-[#F87171] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Làm</span>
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
  const [scopeTab, setScopeTab] = useState<QuestScope>('daily');
  const dailyResetLabel = getDailyResetLabel();
  const weeklyResetLabel = getWeeklyResetLabel();
  const dailyClaimedCount = dailyQuests.filter((q) => q.claimed).length;
  const weeklyClaimedCount = weeklyQuests.filter((q) => q.claimed).length;
  const activeList = scopeTab === 'daily' ? dailyQuests : weeklyQuests;

  return (
    <section
      aria-label="Bảng nhiệm vụ hằng ngày và hằng tuần"
      className="space-y-4"
    >
      {/* Game-style Quest Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-2xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29]">
          <button
            type="button"
            onClick={() => {
              playFeedbackSound('tap');
              setScopeTab('daily');
            }}
            className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              scopeTab === 'daily'
                ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                : 'text-[#6E675C] dark:text-[#A8A095]'
            }`}
          >
            <span>🎯 Hằng ngày</span>
            <span className="text-[11px] font-mono opacity-80">
              {dailyClaimedCount}/{dailyQuests.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              playFeedbackSound('tap');
              setScopeTab('weekly');
            }}
            className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              scopeTab === 'weekly'
                ? 'bg-white dark:bg-[#1C1A17] text-[#B45309] dark:text-[#FBBF24] shadow-xs'
                : 'text-[#6E675C] dark:text-[#A8A095]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>Tuần này</span>
            <span className="text-[11px] font-mono opacity-80">
              {weeklyClaimedCount}/{weeklyQuests.length}
            </span>
          </button>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E675C] dark:text-[#A8A095]">
          <Clock className="w-3.5 h-3.5 shrink-0 text-[#C9372C] dark:text-[#F87171]" />
          <span>{scopeTab === 'daily' ? dailyResetLabel : weeklyResetLabel}</span>
        </span>
      </div>

      {/* Compact 3-Card Quest List (fits cleanly without scrolling) */}
      <div key={scopeTab} className="space-y-3 animate-page-enter">
        {activeList.map((quest) => (
          <QuestCard
            key={quest.id}
            quest={quest}
            onClaimQuest={onClaimQuest}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </section>
  );
};
