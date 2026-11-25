import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { ProtectedLogoImage } from './ProtectedLogoImage';

interface ImageCarouselProps {
  images: string[];
  name: string;
  height?: string;
  onViewClick?: (activeIndex: number) => void;
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  name,
  height = 'h-[360px] sm:h-[420px]',
  onViewClick,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const safeImages = images.length > 0 ? images : [];

  useEffect(() => {
    if (currentIndex >= safeImages.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, safeImages.length]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (safeImages.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (safeImages.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % safeImages.length);
  };

  const activeSrc = safeImages[currentIndex] || '';

  return (
    <div
      onClick={() => {
        if (onViewClick && safeImages.length > 0) {
          onViewClick(currentIndex);
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative group overflow-hidden rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] shadow-[0_20px_48px_rgba(15,23,42,0.08)] transition-colors ${height} bg-[#080D18] ${
        onViewClick ? 'cursor-pointer' : ''
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentIndex}-${activeSrc.slice(0, 32)}`}
          initial={{ opacity: 0.35, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0.35, x: -20 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full"
        >
          <ProtectedLogoImage
            src={activeSrc}
            alt={`Intrax Solutions Portfolio - ${name} - Slide ${currentIndex + 1}`}
            imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            logoSize="md"
          />
        </motion.div>
      </AnimatePresence>

      {/* Top-Right View Modal Trigger (same pattern as Case Studies) */}
      {onViewClick && safeImages.length > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewClick(currentIndex);
          }}
          aria-label={`Inspect ${name} portfolio`}
          className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-[#0F172A]/85 hover:bg-[#086CE8] border border-white/25 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
        >
          <Eye size={18} />
        </button>
      )}

      {/* Manual Left/Right Arrow Controls */}
      {safeImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label={`Previous ${name} image`}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#0F172A]/85 hover:bg-[#086CE8] border border-white/20 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next ${name} image`}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#0F172A]/85 hover:bg-[#086CE8] border border-white/20 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>

          {/* Bottom Dots Indicator */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#0F172A]/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/15">
            {safeImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentIndex ? 'w-5 bg-[#0B8FF3]' : 'w-2 bg-slate-400 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
