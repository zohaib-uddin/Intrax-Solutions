import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Award,
  TrendingUp,
  Layers,
  Target,
} from 'lucide-react';
import { motion } from 'motion/react';
import { VISIONARY_DATA } from '../data/agencyData';
import { CEOImageEffect } from '../components/CEOImageEffect';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { Button } from '../components/Button';

export const Visionary: React.FC = () => {
  return (
    <div className="bg-[#FFFFFF] text-[#0F172A] min-h-screen">
      {/* Hero Profile Section */}
      <section className="relative pt-20 pb-24 overflow-hidden bg-[#FFFFFF] border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-icons" seed={3} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#64748B] hover:text-[#086CE8] transition-colors"
            >
              <ArrowLeft size={15} />
              <span>Back to Home</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              {/* Portrait image with subtle top and bottom breathing space */}
              <div className="[&_img]:!object-contain [&_img]:!p-3 [&_img]:!box-border">
                <CEOImageEffect
                  src={VISIONARY_DATA.image}
                  alt={`${VISIONARY_DATA.name} - ${VISIONARY_DATA.role} at ${VISIONARY_DATA.company}`}
                  name={VISIONARY_DATA.name}
                  role={VISIONARY_DATA.role}
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-[#086CE8] text-xs font-bold uppercase tracking-[0.2em]">
                <Award size={15} />
                <span>Executive Leadership · Intrax Solutions</span>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold tracking-tight text-[#0F172A]">
                {VISIONARY_DATA.name}
              </h1>
              <p className="text-lg sm:text-xl font-bold text-[#086CE8] uppercase tracking-wider">
                {VISIONARY_DATA.role}, {VISIONARY_DATA.company}
              </p>

              <p className="text-[#334155] text-base sm:text-lg leading-relaxed">
                {VISIONARY_DATA.shortBio}
              </p>
              <p className="text-[#64748B] text-base leading-relaxed">
                {VISIONARY_DATA.fullBio}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <a
                  href={VISIONARY_DATA.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="black" size="lg">
                    <MessageCircle size={18} className="mr-2" />
                    <span>Contact on WhatsApp</span>
                  </Button>
                </a>
                <Link to="/contact">
                  <Button variant="outline" size="lg">
                    <span>Schedule Strategy Call</span>
                    <ArrowRight size={18} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Highlights Metrics Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-20">
            {VISIONARY_DATA.highlights.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="bg-[#F8FAFC] border border-[#E3EAF3] hover:border-[#086CE8] rounded-2xl p-6 text-center transition-colors shadow-sm"
              >
                <div className="text-3xl sm:text-4xl font-display font-extrabold text-[#086CE8] tabular-nums">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#64748B] mt-2 uppercase tracking-wider">
                  {item.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What He Has Done */}
      <section className="relative py-24 bg-[#F8FAFC] text-[#0F172A] overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-ambient" seed={1} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
              Track Record &amp; Execution
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mt-3 mb-4">
              What Faizan Ali Has Built &amp; Delivered
            </h2>
            <p className="text-[#64748B] text-base sm:text-lg">
              Core systems, growth infrastructure, and commercial initiatives engineered for global D2C and B2B organizations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {VISIONARY_DATA.whatHeHasDone.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                className="bg-white border border-[#E3EAF3] hover:border-[#086CE8] rounded-2xl p-8 transition-all shadow-sm"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#086CE8] text-white flex items-center justify-center font-display font-bold text-sm shrink-0">
                    0{idx + 1}
                  </div>
                  <h3 className="text-xl font-display font-bold text-[#0F172A]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-[#475569] text-sm sm:text-base leading-relaxed">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Brands Worked With */}
      <section className="relative py-24 bg-[#FFFFFF] border-b border-[#E3EAF3] overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={5} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
              Partner Portfolio
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mt-3 mb-4">
              Brands Worked With &amp; Scaled
            </h2>
            <p className="text-[#64748B] text-base sm:text-lg">
              Direct growth leadership across fashion, wellness, consumer goods, and specialty commerce.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VISIONARY_DATA.brandsWorkedWith.map((brand, idx) => (
              <div
                key={idx}
                className="bg-[#F8FAFC] border border-[#E3EAF3] hover:border-[#086CE8] rounded-2xl p-6 transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#086CE8]">
                    {brand.sector}
                  </span>
                  <h3 className="text-xl font-display font-bold text-[#0F172A] mt-1.5 mb-3">
                    {brand.name}
                  </h3>
                </div>
                <div className="pt-3 border-t border-[#E3EAF3] flex items-center gap-2 text-xs font-semibold text-[#334155]">
                  <TrendingUp size={14} className="text-[#16A36A] shrink-0" />
                  <span>{brand.result}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Input Given vs Output Achieved */}
      <section className="relative py-24 bg-[#F8FAFC] text-[#0F172A] overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-ambient" seed={2} />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
              Operational Discipline
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mt-3 mb-4">
              Input Given vs. Output Achieved
            </h2>
            <p className="text-[#64748B] text-base sm:text-lg">
              How structured engineering and disciplined ad execution translate directly into bottom-line outcomes.
            </p>
          </div>

          <div className="space-y-6">
            {VISIONARY_DATA.inputVsOutput.map((row, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className="lg:col-span-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#086CE8] mb-1">
                    <Layers size={14} />
                    <span>Pillar 0{idx + 1}</span>
                  </div>
                  <h3 className="text-lg font-display font-bold text-[#0F172A]">
                    {row.category}
                  </h3>
                </div>
                <div className="lg:col-span-4 bg-[#F8FAFC] border border-[#E3EAF3] rounded-xl p-5">
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-[#64748B] mb-2">
                    Input &amp; Methodology
                  </span>
                  <p className="text-sm text-[#0F172A] leading-relaxed font-medium">
                    {row.input}
                  </p>
                </div>
                <div className="lg:col-span-5 bg-[#F0F6FF] text-[#0F172A] rounded-xl p-5 border border-[#086CE8]/35">
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-[#086CE8] mb-2">
                    Output &amp; Measured Impact
                  </span>
                  <p className="text-sm text-[#0F172A] leading-relaxed font-semibold">
                    {row.output}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Expectations & Final CTA */}
      <section className="relative py-24 bg-[#FFFFFF] text-[#0F172A] overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={6} />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-white border border-[#E3EAF3] rounded-3xl p-8 sm:p-12 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
            <div className="flex items-center gap-3 text-[#086CE8] text-xs font-bold uppercase tracking-widest mb-4">
              <Target size={16} />
              <span>What Partners Can Expect</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0F172A] mb-8">
              Standards &amp; Commitments Under Faizan Ali
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
              {VISIONARY_DATA.expectations.map((exp, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 bg-[#F8FAFC] border border-[#E3EAF3] rounded-xl p-5"
                >
                  <CheckCircle2 size={20} className="text-[#086CE8] shrink-0 mt-0.5" />
                  <p className="text-sm sm:text-base text-[#334155] leading-relaxed font-medium">
                    {exp}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-[#E3EAF3]">
              <div>
                <p className="text-lg font-display font-bold text-[#0F172A]">
                  Ready to work directly with Intrax Solutions leadership?
                </p>
                <p className="text-sm text-[#64748B] mt-1">
                  Start a conversation via WhatsApp or reserve a 30-minute strategy session.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={VISIONARY_DATA.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="black" size="md">
                    <MessageCircle size={17} className="mr-2" />
                    <span>Contact Us on WhatsApp</span>
                  </Button>
                </a>
                <Link to="/contact">
                  <Button variant="outline" size="md">
                    <span>Book Strategy Call</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
