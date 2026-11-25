import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { type CaseStudyRecord } from '../lib/api';
import { ProtectedLogoImage } from './ProtectedLogoImage';

interface CaseStudyModalProps {
  studies: CaseStudyRecord[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  studies,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + studies.length) % studies.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % studies.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, studies.length, onClose, onChangeIndex]);

  if (activeIndex === null || !studies[activeIndex]) return null;

  const current = studies[activeIndex];
  const handlePrev = () => onChangeIndex((activeIndex - 1 + studies.length) % studies.length);
  const handleNext = () => onChangeIndex((activeIndex + 1) % studies.length);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#080D18]/90 backdrop-blur-md"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      role="dialog"
      aria-modal="true"
      aria-label={`${current.title} preview`}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#111C2E] border border-[#25344B] rounded-2xl shadow-2xl p-6 sm:p-8 text-white"
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#25344B]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white">
                {current.storyLabel}
                {current.storeName ? ` · ${current.storeName}` : ''}
              </h3>
              <span className="px-3 py-1 rounded-lg bg-[#086CE8] text-white text-xs font-bold tracking-wide">
                {current.badge}
              </span>
            </div>
            <p className="text-xs text-[#64748B] font-semibold mt-1">
              {current.period} · Case {activeIndex + 1} of {studies.length}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-[#17243A] border border-[#25344B] hover:border-[#086CE8] text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Full-Resolution Natural-Height Protected Image Frame with Left/Right Arrows */}
        <div className="relative bg-[#080D18] rounded-xl border border-[#25344B] overflow-hidden flex items-center justify-center mb-6 min-h-[280px] sm:min-h-[380px]">
          <ProtectedLogoImage
            src={current.image}
            alt={`Intrax Solutions ${current.title}`}
            className="min-h-[280px] sm:min-h-[380px] flex items-center justify-center"
            imgClassName="w-full h-auto max-h-[65vh] object-contain mx-auto"
            logoSize="lg"
          />

          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#080D18]/85 hover:bg-[#086CE8] border border-[#25344B] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
            aria-label="Previous case study"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#080D18]/85 hover:bg-[#086CE8] border border-[#25344B] text-white flex items-center justify-center shadow-lg transition-all"
            aria-label="Next case study"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Summary & Metrics */}
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
          {current.summary}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {current.metrics.map((metric, idx) => (
            <div
              key={idx}
              className="bg-[#0D1524] border border-[#25344B] rounded-xl p-4"
            >
              <div className="text-lg sm:text-xl font-display font-bold text-[#0B8FF3] tabular-nums">
                {metric.value}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-1">
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
