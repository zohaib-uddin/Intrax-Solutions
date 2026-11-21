import React from 'react';
import { motion } from 'motion/react';
import { Award } from 'lucide-react';

interface CEOImageEffectProps {
  src: string;
  alt: string;
  name: string;
  role: string;
}

export const CEOImageEffect: React.FC<CEOImageEffectProps> = ({ src, alt, name, role }) => {
  return (
    <div className="relative w-full max-w-md mx-auto aspect-[3/4] group border border-[#086CE8]/35 rounded-3xl p-2.5 bg-[#111C2E]/80 shadow-[0_24px_60px_rgba(8,13,24,0.55)]">
      {/* Grid Background */}
      <div
        className="absolute inset-0 rounded-[1.4rem] overflow-hidden"
        style={{
          background: `
            linear-gradient(to right, rgba(8, 108, 232, 0.14) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(8, 108, 232, 0.14) 1px, transparent 1px)
          `,
          backgroundSize: '36px 36px',
          backgroundColor: '#0D1524',
        }}
      >
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.35, 0.7, 0.35],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at center, rgba(8, 108, 232, 0.32) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Main Image Container - Full Original Color */}
      <div className="relative h-full w-full flex items-end justify-center overflow-hidden rounded-[1.3rem] border border-[#25344B] group-hover:border-[#086CE8] transition-colors duration-500">
        <img
          src={src}
          alt={alt}
          className="relative z-10 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />

        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#080D18]/80 via-[#080D18]/20 to-transparent z-20" />
      </div>

      {/* Certified Leadership Badge */}
      <motion.div
        initial={{ x: 16, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 }}
        className="absolute bottom-5 -right-3 sm:-right-6 z-30 bg-[#111C2E]/95 backdrop-blur-md px-5 py-4 rounded-2xl shadow-2xl border border-[#086CE8]/60 min-w-[230px]"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-gradient-to-br from-[#102B58] to-[#086CE8] rounded-xl flex items-center justify-center shrink-0 shadow-lg">
            <Award size={22} className="text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm leading-tight">{name}</p>
            <p className="text-[11px] text-[#0B8FF3] font-semibold uppercase tracking-wider mt-0.5">
              {role} · Intrax Solutions
            </p>
          </div>
        </div>
      </motion.div>

      {/* Subtle Corner Accent */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        className="hidden sm:block absolute -top-6 -left-6 w-14 h-14 border border-[#086CE8]/30 rounded-xl -z-10"
      />
    </div>
  );
};
