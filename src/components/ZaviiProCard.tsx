import React from 'react';
import { ArrowRight, Gem } from 'lucide-react';

interface ZaviiProCardProps {
  variant: 'sidebar' | 'inline';
  onExplore: () => void;
}

export const ZaviiProCard: React.FC<ZaviiProCardProps> = ({ variant, onExplore }) => {
  if (variant === 'inline') {
    return (
      <div
        onClick={onExplore}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onExplore();
          }
        }}
        className="bg-[#66F7C2] rounded-[20px] px-5 py-4 flex items-center justify-between gap-4 cursor-pointer transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(15,22,51,0.06)]">
            <Gem className="w-[18px] h-[18px] text-[#0F1633]" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <div className="text-[15px] font-semibold text-[#0F1633] leading-snug">
              ZAVII Pro
            </div>
            <div className="text-[12.5px] text-[#0F1633]/80 truncate">
              Get early access to new requests
            </div>
          </div>
        </div>
        <span
          aria-label="Explore ZAVII Pro"
          className="w-9 h-9 rounded-full bg-[#0F1633] text-white flex items-center justify-center shrink-0 hover:bg-[#1B254F] transition-colors"
        >
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </span>
      </div>
    );
  }

  return (
    <div className="bg-[#66F7C2] rounded-[20px] p-6">
      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-[0_1px_2px_rgba(15,22,51,0.06)]">
        <Gem className="w-[18px] h-[18px] text-[#0F1633]" strokeWidth={1.8} />
      </div>
      <h3 className="mt-4 text-[18px] font-semibold text-[#0F1633] leading-snug">
        ZAVII Pro
      </h3>
      <p className="mt-1 text-[13px] text-[#0F1633]/80">
        Get early access to new requests
      </p>
      <button
        type="button"
        onClick={onExplore}
        className="mt-5 w-full py-3 px-4 rounded-full bg-[#0F1633] text-white text-[13px] font-medium hover:bg-[#1B254F] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1633]"
      >
        Explore ZAVII Pro
      </button>
    </div>
  );
};
