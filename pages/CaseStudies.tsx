import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { CaseStudyModal } from '../components/CaseStudyModal';
import { PortfolioModal } from '../components/PortfolioModal';
import { ImageCarousel } from '../components/ImageCarousel';
import { BrandLogoLoaderStage, ProtectedLogoImage } from '../components/ProtectedLogoImage';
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

  const [caseStudiesList, setCaseStudiesList] = useState<CaseStudyRecord[]>([]);
  const [portfoliosList, setPortfoliosList] = useState<PortfolioRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activePortfolio, setActivePortfolio] = useState<PortfolioRecord | null>(null);
  const [activePortfolioImageIndex, setActivePortfolioImageIndex] = useState<number>(0);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [csRows, pfRows] = await Promise.all([
        fetchCaseStudies(),
        fetchPortfolios(),
      ]);
      setCaseStudiesList(csRows);
      setPortfoliosList(pfRows);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load records from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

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
    <div className="bg-[#FFFFFF] text-[#0F172A] font-sans min-h-screen">
      {/* Header */}
      <section className="relative pt-20 sm:pt-24 pb-16 text-center overflow-hidden bg-[#FFFFFF] border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-icons" seed={5} />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <Link
            to="/"
            className="mb-8 inline-flex items-center text-[#64748B] hover:text-[#086CE8] transition-colors font-bold uppercase tracking-widest text-xs group"
          >
            <ArrowLeft size={15} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </Link>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold text-[#0F172A] uppercase tracking-tight mb-5">
            Case Studies &amp; <span className="text-[#086CE8]">Portfolio</span>
          </h1>
          <p className="text-[#475569] max-w-2xl mx-auto font-medium text-base sm:text-lg mb-8">
            Verified campaign performance, revenue outcomes, and full-scale e-commerce brand portfolios engineered by Intrax Solutions across global markets.
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                document.getElementById('case-studies')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="px-5 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#086CE8] transition-colors shadow-sm cursor-pointer"
            >
              {loading ? 'Case Studies' : `Case Studies (${caseStudiesList.length})`}
            </button>
            <button
              type="button"
              onClick={() => {
                document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="px-5 py-2.5 rounded-full bg-white border border-[#E3EAF3] hover:border-[#086CE8] text-[#0F172A] hover:text-[#086CE8] text-xs font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
            >
              {loading ? 'Portfolio' : `Portfolio (${portfoliosList.length})`}
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 1: E-COMMERCE CASE STUDIES */}
      <section
        id="case-studies"
        className="relative py-20 bg-[#F8FAFC] text-[#0F172A] overflow-hidden scroll-mt-24 border-b border-[#E3EAF3]"
      >
        <AnimatedSectionBg mode="light-ambient" seed={2} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
              Verified Metrics
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mt-2 mb-3 uppercase tracking-tight">
              E-Commerce <span className="text-[#086CE8]">Case Studies</span>
            </h2>
            <p className="text-[#64748B] max-w-2xl mx-auto text-sm sm:text-base">
              Click any case study dashboard preview below to inspect detailed acquisition metrics.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-6 sm:p-7 border border-[#E3EAF3] shadow-[0_8px_28px_rgba(15,23,42,0.05)] flex flex-col justify-between"
                >
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-center gap-3">
                      <div className="h-6 w-36 rounded-lg bg-[#E3EAF3] animate-pulse" />
                      <div className="h-7 w-24 rounded-lg bg-[#E3EAF3] animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3.5 w-full rounded bg-[#F1F5F9] animate-pulse" />
                      <div className="h-3.5 w-5/6 rounded bg-[#F1F5F9] animate-pulse" />
                    </div>
                  </div>
                  <div className="rounded-xl h-56 overflow-hidden border border-[#E3EAF3]">
                    <BrandLogoLoaderStage size="md" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="max-w-md mx-auto bg-white border border-[#E3EAF3] rounded-2xl p-8 text-center shadow-sm">
              <p className="text-sm text-[#475569] mb-4">{loadError}</p>
              <Button variant="black" size="sm" onClick={loadContent}>
                Retry Loading
              </Button>
            </div>
          ) : caseStudiesList.length === 0 ? (
            <div className="max-w-md mx-auto bg-white border border-[#E3EAF3] rounded-2xl p-8 text-center shadow-sm">
              <p className="text-sm text-[#64748B]">No case studies published yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {caseStudiesList.map((cs, idx) => (
                <div
                  key={cs.id}
                  className="bg-white rounded-2xl p-6 sm:p-7 border border-[#E3EAF3] hover:border-[#086CE8] transition-all shadow-[0_8px_28px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_45px_rgba(8,108,232,0.12)] group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-3 mb-4">
                      <div>
                        <h3 className="text-xl sm:text-2xl font-display font-bold text-[#0F172A] group-hover:text-[#086CE8] transition-colors">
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

                    <p className="text-[#475569] font-medium mb-6 text-sm leading-relaxed">
                      {cs.summary}
                    </p>
                  </div>

                  {/* Single Protected Image Preview with Logo Preloader & Eye Icon Trigger */}
                  <div
                    onClick={() => setActiveIndex(idx)}
                    onContextMenu={(e) => e.preventDefault()}
                    className="relative rounded-xl h-56 overflow-hidden border border-[#E3EAF3] group-hover:border-[#086CE8] transition-colors cursor-pointer bg-[#080D18]"
                  >
                    <ProtectedLogoImage
                      src={cs.image}
                      alt={`Intrax Solutions ${cs.title}`}
                      imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      logoSize="md"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIndex(idx);
                      }}
                      aria-label={`Inspect ${cs.title}`}
                      className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-[#0F172A]/85 hover:bg-[#086CE8] border border-white/25 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: PORTFOLIO SHOWCASE */}
      <section
        id="portfolio"
        className="relative bg-[#FFFFFF] text-[#0F172A] py-24 border-b border-[#E3EAF3] scroll-mt-24 overflow-hidden"
      >
        <AnimatedSectionBg mode="light-icons" seed={6} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16 pb-10 border-b border-[#E3EAF3]">
            <div className="inline-flex items-center gap-2 text-[#086CE8] text-xs font-bold uppercase tracking-[0.2em] mb-3">
              <Briefcase size={14} />
              <span>Brand Partnerships</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] uppercase tracking-tight mb-3">
              Portfolio
            </h2>
            <p className="text-[#64748B] max-w-2xl mx-auto text-sm sm:text-base">
              Deep-dive growth breakdowns and campaign visuals across ambitious e-commerce labels scaled by Intrax Solutions.
            </p>
          </div>

          {loading ? (
            <div className="space-y-24">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center border-b border-[#E3EAF3] pb-20 last:border-0 last:pb-0"
                >
                  <div className="w-full lg:w-1/2 space-y-5">
                    <div className="h-4 w-32 rounded bg-[#E3EAF3] animate-pulse" />
                    <div className="h-9 w-60 rounded-lg bg-[#E3EAF3] animate-pulse" />
                    <div className="h-4 w-48 rounded bg-[#F1F5F9] animate-pulse" />
                    <div className="grid grid-cols-2 gap-6 pt-2">
                      {Array.from({ length: 4 }).map((__, sIdx) => (
                        <div
                          key={sIdx}
                          className="bg-[#F8FAFC] border border-[#E3EAF3] rounded-2xl p-5 space-y-2.5"
                        >
                          <div className="h-8 w-20 rounded bg-[#E3EAF3] animate-pulse" />
                          <div className="h-3 w-28 rounded bg-[#F1F5F9] animate-pulse" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="w-full lg:w-1/2">
                    <div className="rounded-2xl overflow-hidden border border-[#E3EAF3] h-[300px] sm:h-[400px]">
                      <BrandLogoLoaderStage size="lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : portfoliosList.length === 0 ? (
            <div className="max-w-md mx-auto bg-[#F8FAFC] border border-[#E3EAF3] rounded-2xl p-8 text-center">
              <p className="text-sm text-[#64748B]">No portfolio showcases published yet.</p>
            </div>
          ) : (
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
                    <h3 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0F172A] mt-2 mb-2 uppercase tracking-tight">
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
                          className="bg-[#F8FAFC] border border-[#E3EAF3] hover:border-[#086CE8] rounded-2xl p-5 transition-colors"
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
                      onViewClick={(slideIdx) => {
                        setActivePortfolio(item);
                        setActivePortfolioImageIndex(slideIdx);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 bg-[#F8FAFC] text-center overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={1} />
        <div className="max-w-3xl mx-auto px-4 relative z-10">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-[#F0F6FF] border border-[#086CE8]/20 items-center justify-center mb-6 shadow-sm">
            <TrendingUp className="text-[#086CE8]" size={32} />
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold mb-6 text-[#0F172A] uppercase">
            Ready To Be Our Next Case Study?
          </h2>
          <Link to="/contact">
            <Button variant="black" size="lg">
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

      <PortfolioModal
        portfolio={activePortfolio}
        activeImageIndex={activePortfolioImageIndex}
        onClose={() => setActivePortfolio(null)}
        onChangeImageIndex={setActivePortfolioImageIndex}
      />
    </div>
  );
};