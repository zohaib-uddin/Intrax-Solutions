import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageCarouselProps {
  images: string[];
  name: string;
  height?: string;
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  name,
  height = 'h-[360px] sm:h-[420px]',
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const safeImages = images.length > 0 ? images : [];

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

  return (
    <div
      className={`relative group overflow-hidden rounded-2xl border border-[#25344B] shadow-2xl ${height} bg-[#111C2E]`}
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={safeImages[currentIndex]}
          alt={`Intrax Solutions Case Study - ${name} - Slide ${currentIndex + 1}`}
          initial={{ opacity: 0.25, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0.25, x: -24 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>

      {/* Manual Left/Right Arrow Controls */}
      {safeImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label={`Previous ${name} image`}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#080D18]/80 hover:bg-[#086CE8] border border-[#25344B] hover:border-[#0B8FF3] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next ${name} image`}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#080D18]/80 hover:bg-[#086CE8] border border-[#25344B] hover:border-[#0B8FF3] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>

          {/* Bottom Dots Indicator */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#080D18]/75 px-3 py-1.5 rounded-full border border-[#25344B]">
            {safeImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentIndex ? 'w-5 bg-[#0B8FF3]' : 'w-2 bg-slate-500 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
