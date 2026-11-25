import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Quote, ArrowRight, TrendingUp, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { fetchTestimonials, type TestimonialRecord } from '../lib/api';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { ProtectedLogoImage } from '../components/ProtectedLogoImage';
import { Button } from '../components/Button';

export const Testimonials: React.FC = () => {
  const [reviews, setReviews] = useState<TestimonialRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchTestimonials()
      .then((rows) => {
        if (active) {
          setReviews(rows);
        }
      })
      .catch(() => {
        if (active) {
          setReviews([]);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#FFFFFF] text-[#0F172A] min-h-screen">
      {/* Header Section */}
      <section className="relative pt-20 sm:pt-24 pb-16 overflow-hidden bg-[#FFFFFF] border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-icons" seed={2} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#64748B] hover:text-[#086CE8] transition-colors mb-8"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>

          <p className="text-[#086CE8] text-xs font-bold uppercase tracking-[0.2em] mb-4">
            Verified Client Reviews
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold tracking-tight text-[#0F172A] mb-6">
            Client <span className="text-[#086CE8]">Testimonials</span>
          </h1>
          <p className="text-[#475569] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Discover how global e-commerce and B2B partners scaled profitably with Intrax Solutions across paid acquisition, conversion engineering, and lifecycle growth.
          </p>
        </div>
      </section>

      {/* 3-Column Testimonials Grid */}
      <section className="relative py-20 bg-[#F8FAFC] text-[#0F172A] overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-ambient" seed={4} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#E3EAF3] p-8 min-h-[320px] flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-[#E3EAF3] animate-pulse shrink-0" />
                      <div className="space-y-2 flex-1">
                        <div className="h-5 w-32 rounded bg-[#E3EAF3] animate-pulse" />
                        <div className="h-3 w-40 rounded bg-[#F1F5F9] animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-2.5 pt-3">
                      <div className="h-3.5 w-full rounded bg-[#F1F5F9] animate-pulse" />
                      <div className="h-3.5 w-11/12 rounded bg-[#F1F5F9] animate-pulse" />
                      <div className="h-3.5 w-3/4 rounded bg-[#F1F5F9] animate-pulse" />
                    </div>
                  </div>
                  <div className="h-4 w-32 rounded bg-[#E3EAF3] animate-pulse" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="max-w-md mx-auto bg-white border border-[#E3EAF3] rounded-2xl p-8 text-center">
              <p className="text-sm text-[#64748B]">No client testimonials published yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {reviews.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: (idx % 6) * 0.06 }}
                  className="bg-white rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] p-8 shadow-[0_8px_28px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_45px_rgba(8,108,232,0.1)] transition-all duration-300 flex flex-col justify-between min-h-[320px] group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-6">
                      <div className="flex items-center gap-4 min-w-0">
                        {item.profileImage ? (
                          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#E3EAF3] shrink-0 shadow-sm">
                            <ProtectedLogoImage
                              src={item.profileImage}
                              alt={item.name}
                              imgClassName="w-full h-full object-cover"
                              logoSize="sm"
                              showWordmark={false}
                            />
                          </div>
                        ) : (
                          <div
                            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.avatarBg} text-white font-display font-bold text-base flex items-center justify-center shrink-0 shadow-sm`}
                          >
                            {item.initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="font-display font-bold text-lg text-[#0F172A] group-hover:text-[#086CE8] transition-colors leading-snug truncate">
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

                    <p className="text-[#334155] text-sm sm:text-[15px] leading-relaxed font-medium">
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
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 bg-[#FFFFFF] overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={1} />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0F172A] mb-4">
            Ready to Become Our Next <span className="text-[#086CE8]">Success Story?</span>
          </h2>
          <p className="text-[#475569] text-base sm:text-lg mb-8 max-w-2xl mx-auto">
            Partner with Intrax Solutions for data-backed growth engineering, high-converting digital experiences, and accountable campaign execution.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/contact">
              <Button variant="black" size="lg">
                <span>Book Strategy Call</span>
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
            <Link to="/case-studies">
              <Button variant="outline" size="lg">
                View Case Studies
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
