import React, { useEffect, useRef, useState } from 'react';
import { BrandLogo } from './BrandLogo';

interface BrandLogoStageProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export const BrandLogoLoaderStage: React.FC<BrandLogoStageProps> = ({
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-[#080D18] select-none ${className}`}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Subtle radial electric-blue core backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(8, 108, 232, 0.24) 0%, rgba(16, 43, 88, 0.14) 45%, rgba(8, 13, 24, 0.96) 80%)',
        }}
        aria-hidden="true"
      />

      {/* Processing shimmer sweep */}
      <div
        className="animate-logo-shimmer absolute inset-y-0 w-1/2 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(11, 143, 243, 0.14) 50%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Expanding boom ripple ring + pulsing Footer-style BrandLogo */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          <span
            className="animate-logo-ripple absolute w-24 h-24 rounded-full border border-[#0B8FF3]/45 pointer-events-none"
            aria-hidden="true"
          />
          <span
            className="animate-logo-ripple absolute w-16 h-16 rounded-full bg-[#086CE8]/15 pointer-events-none"
            style={{ animationDelay: '0.35s' }}
            aria-hidden="true"
          />
          <div className="animate-logo-boom relative z-10 px-4 py-2">
            <BrandLogo variant="dark" size={size} showWordmark={showWordmark} />
          </div>
        </div>
      </div>
    </div>
  );
};

interface ProtectedLogoImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  logoSize?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const ProtectedLogoImage: React.FC<ProtectedLogoImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  logoSize = 'md',
  showWordmark = true,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const showImage = Boolean(src) && loaded && !errored;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none protected-media ${className}`}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Animated BrandLogo loader shown until image finishes loading */}
      {!showImage && (
        <div className="absolute inset-0 z-0">
          <BrandLogoLoaderStage size={logoSize} showWordmark={showWordmark} />
        </div>
      )}

      {src && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          referrerPolicy="no-referrer"
          onLoad={() => {
            setErrored(false);
            setLoaded(true);
          }}
          onError={() => {
            setErrored(true);
            setLoaded(false);
          }}
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          className={`${imgClassName} pointer-events-none select-none transition-opacity duration-300 ${
            showImage ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Transparent protective shield prevents browser image context menu (Copy / Open in new tab / Save as) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 select-none"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      />
    </div>
  );
};
