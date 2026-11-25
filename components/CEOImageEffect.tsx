import React from 'react';
import { motion } from 'motion/react';
import { Award } from 'lucide-react';
import { ProtectedLogoImage } from './ProtectedLogoImage';

interface CEOImageEffectProps {
  src: string;
  alt: string;
  name: string;
  role: string;
}

export const CEOImageEffect: React.FC<CEOImageEffectProps> = ({ src, alt, name, role }) => {
  return (
    <div className="relative w-full max-w-md mx-auto aspect-[3/4] group">
      {/* Continuous Outer Animated Orbital Rings */}
      <div
        className="animate-spin-slow hidden sm:block absolute -inset-4 rounded-[2rem] border border-dashed border-[#086CE8]/30 pointer-events-none transition-transform duration-500 group-hover:scale-[1.03]"
        style={{ animationDuration: '28s' }}
        aria-hidden="true"
      />
      <div
        className="animate-spin-slow hidden sm:block absolute -top-6 -left-6 w-16 h-16 border-2 border-[#086CE8]/35 rounded-2xl -z-10 group-hover:border-[#086CE8] transition-colors"
        style={{ animationDuration: '20s' }}
        aria-hidden="true"
      />
      <div
        className="animate-spin-slow hidden sm:block absolute -bottom-5 -left-5 w-12 h-12 rounded-full border-2 border-dashed border-[#0B8FF3]/40 -z-10"
        style={{ animationDirection: 'reverse', animationDuration: '16s' }}
        aria-hidden="true"
      />

      {/* Elevated Light Card Frame with Hover Zoom Lift */}
      <div className="relative w-full h-full rounded-3xl p-2.5 bg-white border-2 border-[#E3EAF3] group-hover:border-[#086CE8] shadow-[0_24px_60px_rgba(15,23,42,0.1)] group-hover:shadow-[0_28px_72px_rgba(8,108,232,0.18)] transition-all duration-500">
        {/* Animated Blueprint Grid & Pulse Glow Backdrop */}
        <div
          className="absolute inset-2.5 rounded-[1.35rem] overflow-hidden"
          style={{
            background: `
              linear-gradient(to right, rgba(8, 108, 232, 0.08) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(8, 108, 232, 0.08) 1px, transparent 1px)
            `,
            backgroundSize: '32px 32px',
            backgroundColor: '#F0F6FF',
          }}
        >
          <motion.div
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.35, 0.7, 0.35],
            }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at center, rgba(8, 108, 232, 0.22) 0%, rgba(11, 143, 243, 0.06) 45%, transparent 72%)',
            }}
          />
        </div>

        {/* Main Image Container with Smooth Hover Zoom & Full Copy/Right-Click Protection */}
        <div className="relative h-full w-full flex items-end justify-center overflow-hidden rounded-[1.35rem] border border-[#E3EAF3] group-hover:border-[#086CE8]/60 transition-colors duration-500">
          <ProtectedLogoImage
            src={src}
            alt={alt}
            className="relative z-10 w-full h-full"
            imgClassName="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            logoSize="md"
          />

          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/15 to-transparent z-20 pointer-events-none transition-opacity duration-500 group-hover:opacity-90" />
        </div>
      </div>

      {/* Floating Leadership Badge */}
      <motion.div
        initial={{ x: 16, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.25 }}
        className="absolute bottom-4 right-2 sm:bottom-5 sm:-right-6 z-30 bg-white/95 backdrop-blur-md px-4 sm:px-5 py-3 sm:py-4 rounded-2xl shadow-[0_18px_40px_rgba(15,23,42,0.14)] border border-[#E3EAF3] group-hover:border-[#086CE8] group-hover:-translate-y-1 transition-all duration-300 max-w-[90%] sm:min-w-[235px]"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-gradient-to-br from-[#102B58] to-[#086CE8] rounded-xl flex items-center justify-center shrink-0 shadow-md">
            <Award size={21} className="text-white" />
          </div>
          <div className="text-left">
            <p className="font-display font-bold text-[#0F172A] text-sm leading-tight">{name}</p>
            <p className="text-[11px] text-[#086CE8] font-bold uppercase tracking-wider mt-0.5">
              {role} · Intrax Solutions
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
