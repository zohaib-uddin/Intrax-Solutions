import React, { useState, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { CaseStudyModal } from '../components/CaseStudyModal';
import { ImageCarousel } from '../components/ImageCarousel';
import { CASE_STUDIES } from '../data/agencyData';
import { PORTFOLIO_BRANDS } from '../portfolioData';
import {
  fetchCaseStudies,
  fetchPortfolios,
  type CaseStudyRecord,
  type PortfolioRecord,
} from '../lib/api';
import { ArrowLeft, TrendingUp, Eye, Briefcase } from 'lucide-react';

interface CaseStudiesProps {
  scrollToSection?: string;
}

export const CaseStudies: React.FC<CaseStudiesProps> = ({ scrollToSection }) => {
  const location = useLocation();
  const { section } = useParams<{ section: string }>();

  const [caseStudiesList, setCaseStudiesList] = useState<CaseStudyRecord[]>(
    CASE_STUDIES.map((cs) => ({ ...cs, code: cs.id }))
  );
  const [portfoliosList, setPortfoliosList] = useState<PortfolioRecord[]>(
    PORTFOLIO_BRANDS.map((b, idx) => ({
      id: idx + 1,
      name: b.name,
      slug: b.name.toLowerCase().replace(/\s+/g, '-'),
      description: b.description || '',
      stats: b.stats,
      images: b.images,
    }))
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchCaseStudies().catch(() => null),
      fetchPortfolios().catch(() => null),
    ]).then(([csRows, pfRows]) => {
      if (!active) return;
      if (csRows && csRows.length > 0) setCaseStudiesList(csRows);
      if (pfRows && pfRows.length > 0) setPortfoliosList(pfRows);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const targetId =
      section ||
      (location.hash ? location.hash.replace('#', '') : '') ||
      scrollToSection;
    if (targetId) {
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [section, location.hash, scrollToSection, portfoliosList.length]);

  return (
    <div className="bg-[#080D18] text-white font-sans min-h-screen">
      {/* Header */}
      <section className="relative pt-24 pb-16 text-center overflow-hidden border-b border-[#25344B]">
        <AnimatedSectionBg mode="icons" seed={5} />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <Link
            to="/"
            className="mb-8 inline-flex items-center text-slate-400 hover:text-[#0B8FF3] transition-colors font-bold uppercase tracking-widest text-xs group"
          >
            <ArrowLeft size={15} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </Link>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold text-white uppercase tracking-tight mb-5">
            Case Studies &amp; <span className="text-[#0B8FF3] blue-glow">Portfolio</span>
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto font-medium text-base sm:text-lg mb-8">
            Verified campaign performance, revenue outcomes, and full-scale e-commerce brand portfolios engineered by Intrax Solutions across global markets.
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="#case-studies"
              className="px-5 py-2.5 rounded-xl bg-[#086CE8] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#0B8FF3] transition-colors"
            >
              Case Studies ({caseStudiesList.length})
            </a>
            <a
              href="#portfolio"
              className="px-5 py-2.5 rounded-xl bg-[#111C2E] border border-[#25344B] hover:border-[#086CE8] text-slate-200 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Portfolio ({portfoliosList.length})
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 1: E-COMMERCE CASE STUDIES */}
      <section
        id="case-studies"
        className="relative py-20 bg-[#F5F8FC] text-[#10213B] overflow-hidden scroll-mt-24"
      >
        <AnimatedSectionBg mode="light-ambient" seed={2} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#086CE8]">
              Verified Metrics
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#10213B] mt-2 mb-3 uppercase tracking-tight">
              E-Commerce <span className="text-[#086CE8]">Case Studies</span>
            </h2>
            <p className="text-[#64748B] max-w-2xl mx-auto text-sm sm:text-base">
              Click any case study dashboard preview below to inspect detailed acquisition metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {caseStudiesList.map((cs, idx) => (
              <div
                key={cs.id}
                className="bg-white rounded-2xl p-6 sm:p-7 border border-[#E3EAF3] hover:border-[#086CE8] transition-all shadow-sm hover:shadow-[0_20px_45px_rgba(16,43,88,0.08)] group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-3 mb-4">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-display font-bold text-[#10213B] group-hover:text-[#086CE8] transition-colors">
                        {cs.title}
                      </h3>
                      {cs.storeName && (
                        <p className="text-xs font-bold text-[#64748B] mt-0.5">{cs.storeName}</p>
                      )}
                    </div>
                    <span className="bg-[#086CE8] text-white px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap">
                      {cs.badge}
                    </span>
                  </div>

                  <p className="text-[#64748B] font-medium mb-6 text-sm leading-relaxed">
                    {cs.summary}
                  </p>
                </div>

                {/* Single Full-Color Image Preview with Eye Icon Trigger */}
                <div
                  onClick={() => setActiveIndex(idx)}
                  className="relative rounded-xl h-56 overflow-hidden border border-[#E3EAF3] group-hover:border-[#086CE8] transition-colors cursor-pointer"
                >
                  <img
                    src={cs.image}
                    alt={`Intrax Solutions ${cs.title}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(idx);
                    }}
                    aria-label={`Inspect ${cs.title}`}
                    className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#080D18]/85 hover:bg-[#086CE8] border border-[#25344B] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
                  >
                    <Eye size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: PORTFOLIO SHOWCASE */}
      <section
        id="portfolio"
        className="bg-[#FFFFFF] text-[#10213B] py-24 border-t border-[#E3EAF3] scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 pb-10 border-b border-[#E3EAF3]">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5F8FC] border border-[#E3EAF3] text-[#086CE8] text-xs font-bold uppercase tracking-widest mb-4">
              <Briefcase size={14} />
              <span>Brand Partnerships</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#10213B] uppercase tracking-tight mb-3">
              Portfolio
            </h2>
            <p className="text-[#64748B] max-w-2xl mx-auto text-sm sm:text-base">
              Deep-dive growth breakdowns and campaign visuals across ambitious e-commerce labels scaled by Intrax Solutions.
            </p>
          </div>

          <div className="space-y-24">
            {portfoliosList.map((item, index) => (
              <div
                key={item.id}
                id={item.slug || item.name.toLowerCase().replace(/\s+/g, '-')}
                className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center border-b border-[#E3EAF3] pb-20 last:border-0 last:pb-0 scroll-mt-28"
              >
                <div className="w-full lg:w-1/2">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#086CE8]">
                    Partner Brand {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-3xl sm:text-4xl font-display font-extrabold text-[#10213B] mt-2 mb-2 uppercase tracking-tight">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="text-[#64748B] font-semibold mb-8 uppercase tracking-wider text-sm">
                      {item.description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-6">
                    {item.stats.map((stat, i) => (
                      <div
                        key={i}
                        className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl p-5"
                      >
                        <div className="text-2xl sm:text-4xl font-display font-extrabold text-[#086CE8] mb-1.5 tabular-nums">
                          {stat.value}
                        </div>
                        <div className="text-[#64748B] font-bold text-xs uppercase tracking-wider">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full lg:w-1/2">
                  <ImageCarousel
                    images={item.images}
                    name={item.name}
                    height="h-[300px] sm:h-[400px]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 bg-[#0D1524] border-t border-[#25344B] text-center overflow-hidden">
        <AnimatedSectionBg mode="ambient" seed={1} />
        <div className="max-w-3xl mx-auto px-4 relative z-10">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-[#111C2E] border border-[#25344B] items-center justify-center mb-6">
            <TrendingUp className="text-[#0B8FF3]" size={32} />
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold mb-6 text-white uppercase">
            Ready To Be Our Next Case Study?
          </h2>
          <Link to="/contact">
            <Button variant="primary" size="lg">
              Book a Discovery Call
            </Button>
          </Link>
        </div>
      </section>

      <CaseStudyModal
        studies={caseStudiesList}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </div>
  );
};