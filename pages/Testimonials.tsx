import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Quote, ArrowRight, TrendingUp, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { TESTIMONIALS } from '../data/agencyData';
import { fetchTestimonials, type TestimonialRecord } from '../lib/api';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { Button } from '../components/Button';

export const Testimonials: React.FC = () => {
  const [reviews, setReviews] = useState<TestimonialRecord[]>(TESTIMONIALS);

  useEffect(() => {
    let active = true;
    fetchTestimonials()
      .then((rows) => {
        if (active && rows.length > 0) {
          setReviews(rows);
        }
      })
      .catch(() => {
        // Fallback smoothly to initial static array
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#080D18] text-white min-h-screen">
      {/* Header Section */}
      <section className="relative pt-24 pb-16 overflow-hidden border-b border-[#25344B]">
        <AnimatedSectionBg mode="icons" seed={2} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#0B8FF3] transition-colors mb-8"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111C2E] border border-[#25344B] text-[#0B8FF3] text-xs font-bold uppercase tracking-widest mb-6 block mx-auto w-fit">
            <span>Verified Client Reviews</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold tracking-tight text-white mb-6">
            Client <span className="text-[#0B8FF3] blue-glow">Testimonials</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Discover how global e-commerce and B2B partners scaled profitably with Intrax Solutions across paid acquisition, conversion engineering, and lifecycle growth.
          </p>
        </div>
      </section>

      {/* 3-Column Testimonials Grid */}
      <section className="relative py-20 bg-[#F5F8FC] text-[#10213B] overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={4} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {reviews.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: (idx % 6) * 0.06 }}
                className="bg-white rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] p-8 shadow-sm hover:shadow-[0_20px_45px_rgba(16,43,88,0.08)] transition-all duration-300 flex flex-col justify-between min-h-[320px] group"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4 min-w-0">
                      {item.profileImage ? (
                        <img
                          src={item.profileImage}
                          alt={item.name}
                          className="w-14 h-14 rounded-2xl object-cover border border-[#E3EAF3] shrink-0 shadow-md"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div
                          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.avatarBg} text-white font-display font-bold text-base flex items-center justify-center shrink-0 shadow-md`}
                        >
                          {item.initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="font-display font-bold text-lg text-[#10213B] group-hover:text-[#086CE8] transition-colors leading-snug truncate">
                          {item.name}
                        </h2>
                        <p className="text-xs font-semibold text-[#64748B] mt-0.5 truncate">
                          {item.role}
                          {item.company ? ` · ${item.company}` : ''}
                        </p>
                      </div>
                    </div>
                    <Quote size={24} className="text-[#086CE8]/20 shrink-0" />
                  </div>

                  <div className="flex items-center gap-1 mb-4" aria-label={`${item.rating} out of 5 stars`}>
                    {[...Array(item.rating)].map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        size={15}
                        className="text-[#086CE8] fill-[#086CE8]"
                      />
                    ))}
                  </div>

                  <p className="text-[#10213B]/85 text-sm sm:text-[15px] leading-relaxed font-medium">
                    &ldquo;{item.text}&rdquo;
                  </p>
                </div>

                {item.outcome && (
                  <div className="pt-5 mt-6 border-t border-[#E3EAF3] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#086CE8]">
                      <TrendingUp size={14} />
                      <span>{item.outcome}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                      Verified Partner
                    </span>
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 bg-[#0D1524] border-t border-[#25344B] overflow-hidden">
        <AnimatedSectionBg mode="ambient" seed={1} />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            Ready to Become Our Next <span className="text-[#0B8FF3]">Success Story?</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
            Partner with Intrax Solutions for data-backed growth engineering, high-converting digital experiences, and accountable campaign execution.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/contact">
              <Button variant="primary" size="lg">
                <span>Book Strategy Call</span>
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
            <Link to="/case-studies">
              <Button variant="secondary" size="lg">
                View Case Studies
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
