import React, { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';

export interface BackBarProps {
  label: string;
  contextTag?: string;
  rightSlot?: React.ReactNode;
  onBack: () => void;
  testId?: string;
}

export const BackBar: React.FC<BackBarProps> = ({
  label,
  contextTag,
  rightSlot,
  onBack,
  testId,
}) => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof document === 'undefined') return;

    const updateHeight = () => {
      const rectHeight = el.getBoundingClientRect().height;
      const height = Math.round(rectHeight > 0 ? rectHeight : el.offsetHeight || 61);
      document.documentElement.style.setProperty('--backbar-height', `${height}px`);
    };

    updateHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        updateHeight();
      });
      observer.observe(el);
    }

    return () => {
      observer?.disconnect();
      document.documentElement.style.setProperty('--backbar-height', '0px');
    };
  }, []);

  return (
    <div
      ref={barRef}
      className="sticky top-[env(safe-area-inset-top)] z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2 mb-4 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-md border-b border-[#EAE3D5] dark:border-[#342F29] flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          data-testid={testId ?? 'contextual-back-btn'}
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-[#1C1B18] dark:text-[#F3EFE8] text-sm font-bold shadow-2xs transition-all active:scale-95 cursor-pointer max-w-full"
        >
          <ArrowLeft className="w-4 h-4 shrink-0 text-[#C9372C] dark:text-[#F87171]" />
          <span className="truncate">{label}</span>
        </button>

        {contextTag && (
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] border border-[#EAE3D5] dark:border-[#342F29] text-xs font-medium text-[#6E675C] dark:text-[#A8A095] truncate max-w-[240px]">
            {contextTag}
          </span>
        )}
      </div>

      {rightSlot && (
        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}
        </div>
      )}
    </div>
  );
};
