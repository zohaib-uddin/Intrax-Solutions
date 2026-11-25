import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { type PortfolioRecord } from '../lib/api';
import { ProtectedLogoImage } from './ProtectedLogoImage';

interface PortfolioModalProps {
  portfolio: PortfolioRecord | null;
  activeImageIndex: number;
  onClose: () => void;
  onChangeImageIndex: (newIndex: number) => void;
}

export const PortfolioModal: React.FC<PortfolioModalProps> = ({
  portfolio,
  activeImageIndex,
  onClose,
  onChangeImageIndex,
}) => {
  const images = portfolio?.images || [];
  const safeIndex = images.length > 0 ? activeImageIndex % images.length : 0;

  useEffect(() => {
    if (!portfolio || images.length === 0) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeImageIndex((safeIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeImageIndex((safeIndex + 1) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [portfolio, images.length, safeIndex, onClose, onChangeImageIndex]);

  if (!portfolio || images.length === 0) return null;

  const handlePrev = () => {
    if (images.length <= 1) return;
    onChangeImageIndex((safeIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    if (images.length <= 1) return;
    onChangeImageIndex((safeIndex + 1) % images.length);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#080D18]/90 backdrop-blur-md"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      role="dialog"
      aria-modal="true"
      aria-label={`${portfolio.name} portfolio preview`}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#111C2E] border border-[#25344B] rounded-2xl shadow-2xl p-6 sm:p-8 text-white"
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#25344B]">
          <div>
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase">
              {portfolio.name}
            </h3>
            <p className="text-xs text-[#94A3B8] font-semibold mt-1">
              {portfolio.description ? `${portfolio.description} · ` : ''}
              Image {safeIndex + 1} of {images.length}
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

        {/* Protected Full-Resolution Portfolio Image with Left/Right Switching Inside This Portfolio */}
        <div className="relative bg-[#080D18] rounded-xl border border-[#25344B] overflow-hidden flex items-center justify-center mb-5 min-h-[300px] sm:min-h-[420px]">
          <ProtectedLogoImage
            src={images[safeIndex]}
            alt={`Intrax Solutions ${portfolio.name} preview ${safeIndex + 1}`}
            className="min-h-[300px] sm:min-h-[420px] flex items-center justify-center"
            imgClassName="w-full h-auto max-h-[64vh] object-contain mx-auto"
            logoSize="lg"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#080D18]/85 hover:bg-[#086CE8] border border-[#25344B] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
                aria-label={`Previous ${portfolio.name} image`}
              >
                <ChevronLeft size={22} />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#080D18]/85 hover:bg-[#086CE8] border border-[#25344B] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
                aria-label={`Next ${portfolio.name} image`}
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>

        {/* Portfolio Image Thumbnails */}
        {images.length > 1 && (
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 mb-6">
            {images.map((imgSrc, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onChangeImageIndex(idx)}
                aria-label={`View image ${idx + 1} of ${portfolio.name}`}
                className={`relative w-20 h-14 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                  idx === safeIndex
                    ? 'border-[#0B8FF3] ring-2 ring-[#086CE8]/40'
                    : 'border-[#25344B] opacity-70 hover:opacity-100'
                }`}
              >
                <ProtectedLogoImage
                  src={imgSrc}
                  alt={`${portfolio.name} thumbnail ${idx + 1}`}
                  imgClassName="w-full h-full object-cover"
                  logoSize="sm"
                  showWordmark={false}
                />
              </button>
            ))}
          </div>
        )}

        {/* Portfolio Stats */}
        {portfolio.stats && portfolio.stats.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {portfolio.stats.map((metric, idx) => (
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
        )}
      </div>
    </div>
  );
};
