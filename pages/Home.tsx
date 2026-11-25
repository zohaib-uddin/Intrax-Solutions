import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { CEOImageEffect } from '../components/CEOImageEffect';
import { CalendlyEmbed } from '../components/CalendlyEmbed';
import { BrandLogo } from '../components/BrandLogo';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { CaseStudyModal } from '../components/CaseStudyModal';
import { BrandLogoLoaderStage, ProtectedLogoImage } from '../components/ProtectedLogoImage';
import { VISIONARY_DATA } from '../data/agencyData';
import {
  fetchCaseStudies,
  fetchTestimonials,
  fetchPortfolios,
  type CaseStudyRecord,
  type TestimonialRecord,
} from '../lib/api';
import { motion } from 'motion/react';
import {
  Star,
  ChevronDown,
  ChevronUp,
  Clock,
  Video,
  Globe,
  ArrowRight,
  Zap,
  Target,
  Settings,
  Briefcase,
  Layers,
  BarChart,
  Users,
  ShoppingCart,
  TrendingUp,
  Eye,
  MessageCircle,
} from 'lucide-react';

interface ServiceOffering {
  title: string;
  desc: string;
}

interface StrategyPillar {
  id: string;
  title: string;
  icon: React.ElementType;
  desc: string;
  offerings: ServiceOffering[];
}

export const Home: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [expandedServices, setExpandedServices] = useState<Record<string, boolean>>({});
  const [activeCaseStudyIndex, setActiveCaseStudyIndex] = useState<number | null>(null);

  const [testimonialsList, setTestimonialsList] = useState<TestimonialRecord[]>([]);
  const [caseStudiesList, setCaseStudiesList] = useState<CaseStudyRecord[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loadingDynamicData, setLoadingDynamicData] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchTestimonials().catch(() => null),
      fetchCaseStudies().catch(() => null),
      fetchPortfolios().catch(() => null),
    ])
      .then(([tRows, csRows, pfRows]) => {
        if (!active) return;
        if (tRows && tRows.length > 0) setTestimonialsList(tRows);
        if (csRows && csRows.length > 0) setCaseStudiesList(csRows);
        if (pfRows && pfRows.length > 0) setBrands(pfRows.map((p) => p.name));
      })
      .finally(() => {
        if (active) setLoadingDynamicData(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const toggleService = (id: string) => {
    setExpandedServices((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const strategies: StrategyPillar[] = [
    {
      id: 'paid-social',
      title: 'Paid Social Agency',
      icon: Zap,
      desc: 'Turn social feeds into a predictable acquisition engine. We architect full-funnel paid campaigns backed by audience telemetry and high-retention creative to convert cold prospects into repeat buyers.',
      offerings: [
        {
          title: 'Meta Ads',
          desc: 'Structured Facebook & Instagram funnels combining custom lookalikes and rapid creative testing.',
        },
        {
          title: 'Facebook Ads',
          desc: 'High-intent feed and reel placements tuned for profitable CPA and repeat purchase volume.',
        },
        {
          title: 'TikTok Ads',
          desc: 'Native short-form direct-response video campaigns built for lower CPMs and viral product scale.',
        },
        {
          title: 'Google Ads',
          desc: 'Shopping feeds, high-intent Search, and Performance Max bidding optimized for net ROAS.',
        },
        {
          title: 'Snapchat Ads',
          desc: 'Full-screen mobile story placements targeting impulse and Gen-Z commerce buyers.',
        },
      ],
    },
    {
      id: 'shopify-cro-wordpress',
      title: 'Shopify CRO & WordPress',
      icon: Globe,
      desc: 'Fast, conversion-engineered Shopify storefronts and WordPress websites built to turn existing traffic into higher checkout completions, bigger cart sizes, and stronger average order values.',
      offerings: [
        {
          title: 'Shopify Conversion Rate Optimization',
          desc: 'High-converting product pages, sticky cart drawers, trust architecture, and frictionless checkout flows.',
        },
        {
          title: 'Custom WordPress Development',
          desc: 'Clean, responsive WordPress builds tailored for brand authority, lead capture, and sub-second speed.',
        },
        {
          title: 'Checkout, Bundle & AOV Upgrades',
          desc: 'Quantity breaks, one-click upsells, and streamlined mobile purchase funnels built to lift revenue per visitor.',
        },
        {
          title: 'Speed & Core Web Vitals',
          desc: 'Lightweight theme engineering and script optimization for instant mobile loading across every device.',
        },
      ],
    },
    {
      id: 'ai-ugc-ads',
      title: 'AI UGC Ads',
      icon: Video,
      desc: 'Scale direct-response video production without creator bottlenecks. We engineer ultra-realistic AI UGC ad variations, scroll-stopping hooks, and multilingual creatives built for rapid social testing.',
      offerings: [
        {
          title: 'AI Creator Hook Variations',
          desc: 'Dozens of visual and spoken opening hooks tested rapidly to maximize 3-second thumbstop rates.',
        },
        {
          title: 'Direct-Response Video Scripts',
          desc: 'Problem-agitate-solve product storytelling formatted natively for Meta Reels, TikTok, and Snapchat.',
        },
        {
          title: 'Multilingual Ad Localization',
          desc: 'Launch winning UGC concepts across international English, European, and regional markets in days.',
        },
      ],
    },
    {
      id: 'ecommerce',
      title: 'E-Commerce',
      icon: ShoppingCart,
      desc: 'Complete end-to-end e-commerce growth infrastructure—combining offer positioning, catalog merchandising, retention email flows, and multi-channel scaling built around real unit economics.',
      offerings: [
        {
          title: 'Storefront Scaling Architecture',
          desc: 'Product page clarity, offer structuring, and merchandising built specifically for cold paid traffic.',
        },
        {
          title: 'Lifecycle & Retention Flows',
          desc: 'Automated abandoned cart recovery, post-purchase upsells, and repeat-buyer campaigns to boost LTV.',
        },
        {
          title: 'Unit Economics & MER Diagnostics',
          desc: 'Weekly cohort tracking across contribution margin, AOV, and blended acquisition efficiency.',
        },
      ],
    },
    {
      id: 'performance',
      title: 'Performance Ads',
      icon: TrendingUp,
      desc: 'Disciplined direct-response media buying focused strictly on contribution margin and measurable ROAS—combining rigorous A/B creative testing with algorithmic bid scaling.',
      offerings: [
        {
          title: 'Creative Audits & Hook Strategy',
          desc: 'Eliminating ad fatigue with data-backed thumbstop hooks and clear offer framing.',
        },
        {
          title: 'Iterative A/B Creative Testing',
          desc: 'Structured variable isolation across Meta and TikTok to scale winning concepts fast.',
        },
        {
          title: 'Full-Funnel Retargeting',
          desc: 'Sequential messaging across awareness, consideration, and dynamic cart recovery.',
        },
      ],
    },
  ];

  const marqueeTestimonials = testimonialsList.slice(0, 7);
  const featuredCaseStudies = caseStudiesList.slice(0, 5);

  const faqs = [
    {
      q: 'What does an Intrax Solutions brand & digital transformation include?',
      a: 'Our transformation spans technical storefront engineering, brand identity positioning, full-funnel paid acquisition, and conversion rate optimization—aligning every digital touchpoint around profitable growth.',
    },
    {
      q: 'How does Intrax Solutions deliver measurable increases in conversions and revenue?',
      a: 'We combine deep analytics, structured A/B creative testing, page-speed optimization, and checkout funnel diagnostics so more of your existing and paid traffic converts into high-LTV customers.',
    },
    {
      q: 'How precisely do you target ideal buyers across Meta, TikTok, and Google?',
      a: 'We implement server-side attribution, custom audience segmentation, lookalike modeling, and high-intent search keyword matrices to connect your offers with ready-to-buy prospects.',
    },
    {
      q: 'Why choose Intrax Solutions over traditional marketing agencies?',
      a: 'Traditional agencies operate in silos. Intrax Solutions unifies web engineering, creative direction, and performance media under transparent unit-economics KPIs with direct leadership oversight.',
    },
    {
      q: 'How quickly can we onboard and start seeing campaign momentum?',
      a: 'After an initial 30-minute strategy session and full account diagnostic, onboarding completes within days and structured acquisition testing launches immediately with transparent weekly reporting.',
    },
  ];

  return (
    <div className="bg-[#FFFFFF] text-[#0F172A] font-sans selection:bg-[#086CE8] selection:text-white overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-16 sm:pt-20 pb-20 bg-[#FFFFFF] overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-icons" seed={0} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-5xl mx-auto"
          >
            <p className="text-[#086CE8] text-xs font-bold uppercase tracking-[0.2em] mb-5">
              Intrax Solutions · Digital Technology &amp; Growth Agency
            </p>

            <h1 className="text-4xl sm:text-6xl lg:text-[4.4rem] font-display font-extrabold uppercase leading-[1.03] tracking-tight mb-6 text-[#0F172A]">
              #1 <span className="text-[#086CE8]">E-Commerce</span> Growth Partner.{' '}
              <br className="hidden sm:block" />
              Scale Your <span className="text-[#086CE8] italic">Brand.</span>
            </h1>

            <p className="text-[#64748B] text-base sm:text-xl max-w-3xl mx-auto leading-relaxed mb-12 font-medium">
              Intrax Solutions unifies performance media, Shopify &amp; WordPress engineering, and conversion architecture to help ambitious brands scale globally with predictable returns.
            </p>

            {/* 4 Capability Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12 text-left">
              {[
                {
                  text: 'End-to-end Marketing Operations (MOM) engineered to streamline your growth engine.',
                  icon: Settings,
                },
                {
                  text: 'Dedicated performance & technical execution for both B2B and D2C brands.',
                  icon: Briefcase,
                },
                {
                  text: 'Unified integration of paid media and organic acquisition channels for compounding scale.',
                  icon: Layers,
                },
                {
                  text: 'Reach high-intent audiences and multiply net revenue through data-backed campaigns.',
                  icon: BarChart,
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08 + i * 0.07 }}
                  className="bg-white/95 p-6 rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] flex flex-col items-start hover:-translate-y-1.5 transition-all duration-300 shadow-[0_12px_32px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_44px_rgba(8,108,232,0.12)] group"
                >
                  <div className="mb-4 w-11 h-11 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center group-hover:bg-[#086CE8] group-hover:border-[#086CE8] transition-colors">
                    <item.icon className="text-[#086CE8] group-hover:text-white transition-colors" size={21} />
                  </div>
                  <p className="text-sm font-medium text-[#334155] leading-relaxed">{item.text}</p>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/contact">
                <Button size="lg" variant="black" className="uppercase tracking-wider">
                  Book Your Strategy Call
                </Button>
              </Link>
              <Link to="/case-studies">
                <Button size="lg" variant="outline" className="uppercase tracking-wider">
                  Explore Case Studies
                </Button>
              </Link>
            </div>

            {/* Brand Marquee */}
            {brands.length > 0 && (
              <div className="mt-16 pt-10 border-t border-[#E3EAF3] overflow-hidden relative marquee-wrapper">
                <div className="marquee-track whitespace-nowrap gap-16 items-center">
                  {[...brands, ...brands].map((brand, idx) => (
                    <span
                      key={idx}
                      className="text-xl sm:text-2xl font-display font-bold text-[#0F172A]/40 uppercase tracking-wider hover:text-[#086CE8] transition-colors cursor-default"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* 2. SERVICES & STRATEGIES SECTION */}
      <section className="py-24 bg-[#F8FAFC] text-[#0F172A] relative overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-ambient" seed={1} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold uppercase mt-3 mb-4 text-[#0F172A] tracking-tight leading-tight">
              We Design &amp; Deliver{' '}
              <span className="text-[#086CE8]">Performance-Focused</span> Campaigns
            </h2>
            <p className="text-[#64748B] max-w-2xl mx-auto text-base sm:text-lg">
              Five focused service pillars engineered to turn acquisition spend into predictable, profitable growth. Expand any service below to view specific channels and deliverables.
            </p>
          </div>

          <div className="space-y-5">
            {strategies.map((strat, idx) => {
              const isExpanded = Boolean(expandedServices[strat.id]);
              return (
                <motion.div
                  key={strat.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.04 }}
                  className="group bg-white rounded-2xl p-6 sm:p-8 border border-[#E3EAF3] hover:border-[#086CE8] transition-all duration-300 shadow-[0_8px_28px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_44px_rgba(8,108,232,0.1)]"
                >
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="shrink-0">
                      <div className="w-14 h-14 bg-[#0F172A] rounded-full flex items-center justify-center text-xl font-display font-extrabold text-white group-hover:bg-[#086CE8] transition-all shadow-md tabular-nums">
                        {idx + 1}
                      </div>
                    </div>

                    <div className="flex-grow">
                      <div className="flex items-center gap-3 mb-2.5">
                        <h3 className="text-xl sm:text-2xl font-display font-bold text-[#0F172A] group-hover:text-[#086CE8] transition-colors">
                          {strat.title}
                        </h3>
                        <strat.icon
                          className="text-[#086CE8] group-hover:scale-110 transition-transform shrink-0"
                          size={21}
                        />
                      </div>

                      <p className="text-[#64748B] leading-relaxed text-sm sm:text-base mb-4">
                        {strat.desc}
                      </p>

                      <button
                        type="button"
                        onClick={() => toggleService(strat.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-widest text-[#086CE8] hover:text-[#0F172A] transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? 'Read Less' : 'Read More'}</span>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>

                      {isExpanded && (
                        <div className="mt-5 pt-5 border-t border-[#E3EAF3] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {strat.offerings.map((item, oIdx) => (
                            <div
                              key={oIdx}
                              className="bg-[#F8FAFC] border border-[#E3EAF3] rounded-xl p-4 hover:border-[#086CE8] transition-colors"
                            >
                              <h4 className="font-display font-bold text-sm text-[#0F172A] mb-1">
                                {item.title}
                              </h4>
                              <p className="text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. OUR MISSION */}
      <section className="py-24 bg-[#FFFFFF] text-[#0F172A] relative border-b border-[#E3EAF3] overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={2} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
            Our Purpose
          </span>
          <h2 className="text-4xl sm:text-5xl font-display font-extrabold uppercase mt-3 mb-12 text-[#0F172A]">
            Our <span className="text-[#086CE8]">Mission</span>
          </h2>

          <div className="bg-white/95 p-8 sm:p-14 rounded-3xl shadow-[0_24px_60px_rgba(15,23,42,0.07)] border border-[#E3EAF3] hover:border-[#086CE8] transition-colors">
            <p className="text-lg sm:text-2xl font-display font-bold text-[#0F172A] leading-relaxed mb-10">
              &ldquo;Intrax Solutions represents a forward-looking digital team. Since 2022, we have grown into a dedicated force of specialists focused on delivering measurable engineering and performance excellence.&rdquo;
            </p>

            {/* Target Icon Placed in the Middle with Rotating Circular Border */}
            <div className="my-10 flex items-center justify-center">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <div
                  className="animate-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#086CE8]/70"
                  aria-hidden="true"
                />
                <div
                  className="animate-spin-slow absolute inset-2.5 rounded-full border-2 border-[#0B8FF3]/30 border-t-[#086CE8]"
                  style={{ animationDirection: 'reverse', animationDuration: '10s' }}
                  aria-hidden="true"
                />
                <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-[#102B58] to-[#086CE8] flex items-center justify-center shadow-[0_14px_34px_rgba(8,108,232,0.32)]">
                  <Target className="text-white" size={36} />
                </div>
              </div>
            </div>

            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed font-medium max-w-3xl mx-auto">
              Our team goes beyond basic campaign execution—we partner closely with you to understand the core of your commerce business. From conversion architecture to high-ROI scaling, we solve growth bottlenecks systematically.
            </p>
          </div>
        </div>
      </section>

      {/* 4. MEET THE VISIONARY (Faizan Ali ONLY, Upgraded Hover Zoom Card) */}
      <section className="py-24 bg-[#F8FAFC] text-[#0F172A] overflow-hidden relative border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-ambient" seed={3} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8] block mb-3">
              Leadership
            </span>
            <h2 className="text-4xl sm:text-6xl font-display font-extrabold text-[#0F172A] leading-tight mb-3">
              Meet the <span className="text-[#086CE8]">Visionary</span>
            </h2>
            <p className="text-[#64748B] font-semibold text-sm sm:text-base uppercase tracking-[0.16em]">
              The Mind Behind Intrax Solutions
            </p>
          </div>

          <div className=" relative overflow-hidden rounded-[28px] [&_img]:!p-3 [&_img]:!object-cover [&_img]:!object-center">
                         <CEOImageEffect
                           src={VISIONARY_DATA.image}
                           alt={VISIONARY_DATA.name}
                           name={VISIONARY_DATA.name}
                           role={VISIONARY_DATA.role}
                         />

            <div className="mt-12 bg-white border border-[#E3EAF3] hover:border-[#086CE8]/60 rounded-3xl p-8 text-left shadow-[0_20px_50px_rgba(15,23,42,0.06)] transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-5 border-b border-[#E3EAF3]">
                <div>
                  <h3 className="text-3xl font-display font-bold text-[#0F172A]">
                    {VISIONARY_DATA.name}
                  </h3>
                  <p className="text-[#086CE8] font-bold text-xs uppercase tracking-widest mt-1">
                    {VISIONARY_DATA.role} · {VISIONARY_DATA.company}
                  </p>
                </div>
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-[#F0F6FF] border border-[#086CE8]/20 text-xs font-bold text-[#102B58] w-fit tabular-nums">
                  $10M+ Ad Spend Managed
                </span>
              </div>

              <p className="text-[#475569] leading-relaxed text-base mb-8">
                {VISIONARY_DATA.shortBio}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <a
                  href={VISIONARY_DATA.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="black" size="md">
                    <MessageCircle size={18} className="mr-2" />
                    <span>Contact Us on WhatsApp</span>
                  </Button>
                </a>
                <Link to="/visionary">
                  <Button variant="outline" size="md">
                    <span>View More</span>
                    <ArrowRight size={17} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONIALS (L->R Marquee + View More button) */}
      <section className="py-24 bg-[#FFFFFF] text-[#0F172A] border-b border-[#E3EAF3] relative overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={4} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-14 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
            Client Feedback
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mt-3 mb-4">
            Our Clients Just <span className="text-[#086CE8]">Loved</span> Working With Us
          </h2>
          <p className="text-[#64748B] font-semibold text-sm sm:text-base uppercase tracking-widest">
            Will Your Brand Be Our Next Success Story?
          </p>
        </div>

        <div className="relative z-10 overflow-hidden marquee-wrapper py-2">
          {loadingDynamicData ? (
            <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#E3EAF3] p-6 min-h-[215px] flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#E3EAF3] animate-pulse shrink-0" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 w-28 rounded bg-[#E3EAF3] animate-pulse" />
                        <div className="h-3 w-36 rounded bg-[#F1F5F9] animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-2 pt-2">
                      <div className="h-3.5 w-full rounded bg-[#F1F5F9] animate-pulse" />
                      <div className="h-3.5 w-4/5 rounded bg-[#F1F5F9] animate-pulse" />
                    </div>
                  </div>
                  <div className="h-3 w-28 rounded bg-[#E3EAF3] animate-pulse" />
                </div>
              ))}
            </div>
          ) : marqueeTestimonials.length > 0 ? (
            <div className="marquee-track-ltr gap-6 px-3">
              {[...marqueeTestimonials, ...marqueeTestimonials].map((t, idx) => (
                <div
                  key={`${t.id}-${idx}`}
                  className="w-[310px] sm:w-[350px] shrink-0 bg-white rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] p-6 shadow-[0_8px_28px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_44px_rgba(8,108,232,0.12)] transition-all flex flex-col justify-between min-h-[215px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {t.profileImage ? (
                          <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#E3EAF3] shrink-0">
                            <ProtectedLogoImage
                              src={t.profileImage}
                              alt={t.name}
                              imgClassName="w-full h-full object-cover"
                              logoSize="sm"
                              showWordmark={false}
                            />
                          </div>
                        ) : (
                          <div
                            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${t.avatarBg} text-white font-display font-bold text-xs flex items-center justify-center shrink-0`}
                          >
                            {t.initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-base text-[#0F172A] truncate">
                            {t.name}
                          </h3>
                          <p className="text-xs font-semibold text-[#64748B] truncate">
                            {t.role}
                            {t.company ? `, ${t.company}` : ''}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-1 mb-2.5">
                      {[...Array(t.rating)].map((_, starIdx) => (
                        <Star key={starIdx} className="text-[#086CE8] fill-[#086CE8]" size={13} />
                      ))}
                    </div>

                    <p className="text-[#334155] text-xs sm:text-sm leading-relaxed line-clamp-3">
                      &ldquo;{t.text}&rdquo;
                    </p>
                  </div>

                  {t.outcome && (
                    <div className="pt-3 mt-3 border-t border-[#E3EAF3] flex items-center justify-between text-xs font-bold text-[#086CE8]">
                      <span>{t.outcome}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="text-center mt-12 relative z-10 px-4">
          <Link to="/testimonials">
            <Button variant="black" size="lg">
              <span>View More Testimonials</span>
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* 6. REAL-TIME RESULTS / CASE STUDIES */}
      <section className="py-24 bg-[#F8FAFC] text-[#0F172A] relative overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-ambient" seed={5} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-14 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
            Verified Performance
          </span>
          <h2 className="text-4xl sm:text-6xl font-display font-extrabold mt-3 mb-4 text-[#0F172A]">
            Real-Time <span className="text-[#086CE8]">Results</span>
          </h2>
          <p className="text-[#64748B] max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Every strategy is tailored around your brand&apos;s unit economics and executed for measurable, repeatable returns. Click any case study preview to inspect full metrics.
          </p>
        </div>

        <div className="relative z-10 overflow-hidden marquee-wrapper py-2">
          {loadingDynamicData ? (
            <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-7">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-6 border border-[#E3EAF3] shadow-[0_10px_32px_rgba(15,23,42,0.05)] flex flex-col justify-between"
                >
                  <div className="space-y-4 mb-5">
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
          ) : featuredCaseStudies.length > 0 ? (
            <div className="marquee-track-ltr-slow gap-7 px-4">
              {[...featuredCaseStudies, ...featuredCaseStudies].map((cs, loopIdx) => {
                const originalIndex = loopIdx % featuredCaseStudies.length;
                return (
                  <div
                    key={`${cs.id}-${loopIdx}`}
                    className="w-[320px] sm:w-[390px] lg:w-[440px] shrink-0 bg-white rounded-2xl p-6 border border-[#E3EAF3] hover:border-[#086CE8] transition-all shadow-[0_10px_32px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_48px_rgba(8,108,232,0.12)] group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-3 mb-4">
                        <div>
                          <h3 className="text-xl sm:text-2xl font-display font-bold text-[#0F172A] group-hover:text-[#086CE8] transition-colors">
                            {cs.storyLabel}
                          </h3>
                          {cs.storeName && (
                            <p className="text-xs font-semibold text-[#64748B] mt-0.5">{cs.storeName}</p>
                          )}
                        </div>
                        <span className="bg-[#086CE8] text-white px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap">
                          {cs.badge}
                        </span>
                      </div>

                      <p className="text-[#475569] text-sm leading-relaxed mb-5 line-clamp-3">
                        {cs.summary}
                      </p>
                    </div>

                    <div
                      onClick={() => setActiveCaseStudyIndex(originalIndex)}
                      onContextMenu={(e) => e.preventDefault()}
                      className="relative rounded-xl h-56 overflow-hidden border border-[#E3EAF3] group-hover:border-[#086CE8] transition-colors cursor-pointer bg-[#080D18]"
                    >
                      <ProtectedLogoImage
                        src={cs.image}
                        alt={`Intrax Solutions ${cs.storyLabel}`}
                        imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        logoSize="md"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCaseStudyIndex(originalIndex);
                        }}
                        aria-label={`Inspect ${cs.storyLabel}`}
                        className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-[#0F172A]/85 hover:bg-[#086CE8] border border-white/25 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
                      >
                        <Eye size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="text-center mt-14 relative z-10 px-4">
          <Link to="/case-studies">
            <Button variant="black" size="lg" className="uppercase tracking-wider">
              <span>View All Case Studies</span>
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* 7. PROCESS CROSSHAIR */}
      <section className="py-24 bg-[#FFFFFF] text-[#0F172A] relative overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-icons" seed={6} />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-[#0F172A] mb-3">
              Trust <span className="text-[#086CE8]">Intrax Solutions&apos;</span> Process
            </h2>
            <p className="text-[#64748B] font-bold text-sm sm:text-base uppercase tracking-widest">
              Certified Growth &amp; Performance Specialists
            </p>
          </div>

          <div className="relative">
            {/* Mobile / Tablet Center Emblem */}
            <div className="flex md:hidden justify-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-white rotate-45 flex items-center justify-center shadow-[0_12px_30px_rgba(8,108,232,0.2)] border-2 border-[#086CE8]">
                <div className="-rotate-45">
                  <BrandLogo variant="light" size="sm" showWordmark={false} />
                </div>
              </div>
            </div>

            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-[#E3EAF3] -translate-x-1/2" />
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-px bg-[#E3EAF3] -translate-y-1/2" />

            <div className="hidden md:flex absolute inset-0 items-center justify-center z-20 pointer-events-none">
              <div className="w-24 h-24 rounded-2xl bg-white rotate-45 flex items-center justify-center shadow-[0_16px_42px_rgba(8,108,232,0.22)] border-2 border-[#086CE8]">
                <div className="-rotate-45">
                  <BrandLogo variant="light" size="md" showWordmark={false} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-16 relative z-10">
              {[
                {
                  num: '01',
                  title: 'Flexible Integration',
                  desc: 'Our engineering and marketing teams adapt seamlessly to your business objectives—scaling velocity while maintaining strict efficiency benchmarks.',
                  align: 'md:text-right md:items-end md:pr-12',
                },
                {
                  num: '02',
                  title: 'Advanced Protection',
                  desc: 'We deploy resilient server-side tracking and privacy-first attribution architecture so signal loss never slows down your acquisition performance.',
                  align: 'md:text-left md:items-start md:pl-12',
                },
                {
                  num: '03',
                  title: 'Audience Enhancement',
                  desc: 'Deep customer telemetry and behavioral optimization help you build first-party data equity rather than relying purely on rented ad channels.',
                  align: 'md:text-right md:items-end md:pr-12',
                },
                {
                  num: '04',
                  title: 'Full Transparency',
                  desc: 'Zero black-box reporting. You receive real-time clarity into spend allocation, conversion funnels, creative diagnostics, and net ROI.',
                  align: 'md:text-left md:items-start md:pl-12',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className={`bg-[#F8FAFC] md:bg-transparent p-6 md:p-4 rounded-2xl border border-[#E3EAF3] md:border-none flex flex-col ${step.align}`}
                >
                  <span className="text-xs font-bold uppercase tracking-widest text-[#086CE8] mb-2">
                    Step {step.num}
                  </span>
                  <h3 className="text-2xl font-display font-bold mb-3 text-[#0F172A]">{step.title}</h3>
                  <p className="text-[#64748B] leading-relaxed max-w-sm text-sm sm:text-base">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. BOOKING SECTION */}
      <section className="py-24 bg-[#F8FAFC] border-b border-[#E3EAF3] relative overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={7} />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-[0_24px_70px_rgba(15,23,42,0.09)] border border-[#E3EAF3] bg-white">
            <div className="p-8 sm:p-12 lg:p-14 flex flex-col justify-center bg-white border-b lg:border-b-0 lg:border-r border-[#E3EAF3]">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8] mb-4">
                Strategy Consultation
              </span>
              <h2 className="text-3xl sm:text-5xl font-display font-extrabold leading-tight text-[#0F172A] mb-6">
                Ready to Scale With <span className="text-[#086CE8]">Intrax Solutions?</span>
              </h2>
              <p className="text-[#475569] text-base sm:text-lg leading-relaxed mb-10">
                Let our dedicated <span className="text-[#086CE8] font-semibold">Digital Growth Specialists</span> audit your current funnel and map out your highest-leverage growth opportunities.
              </p>

              <div className="space-y-5">
                <div className="flex items-center space-x-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center text-[#086CE8] shrink-0">
                    <Clock size={20} />
                  </div>
                  <span className="font-semibold text-base text-[#0F172A]">
                    30 Minute Strategy Session
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center text-[#086CE8] shrink-0">
                    <Video size={20} />
                  </div>
                  <span className="font-semibold text-base text-[#0F172A]">
                    Web conferencing details provided automatically
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#F0F6FF] p-4 sm:p-8 flex flex-col justify-center">
              <div className="text-center mb-5">
                <h3 className="font-display font-bold text-2xl text-[#0F172A]">Select a Date &amp; Time</h3>
                <p className="text-xs text-[#086CE8] font-bold uppercase tracking-widest mt-1">
                  30 Minute Strategy Session
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-[#E3EAF3]">
                <CalendlyEmbed url="https://calendly.com/intraxmedia/30min" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQs SECTION */}
      <section className="py-24 bg-[#FFFFFF] text-[#0F172A] relative overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={8} />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8]">
              Common Questions
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0F172A] mt-2 mb-4">
              Frequently Asked Questions
            </h2>
            <div className="h-1 w-16 bg-[#086CE8] mx-auto rounded-full" />
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="border border-[#E3EAF3] rounded-2xl overflow-hidden bg-white hover:border-[#086CE8] transition-colors shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(i)}
                  className="w-full flex justify-between items-center p-6 text-left focus:outline-none hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <span className="text-base sm:text-lg font-display font-bold text-[#0F172A] pr-6">
                    {faq.q}
                  </span>
                  {openFaq === i ? (
                    <ChevronUp className="text-[#086CE8] shrink-0" size={20} />
                  ) : (
                    <ChevronDown className="text-[#64748B] shrink-0" size={20} />
                  )}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 pt-1 text-[#64748B] text-sm sm:text-base leading-relaxed border-t border-[#E3EAF3]">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-14">
            <Link to="/contact">
              <Button variant="black" size="lg" className="uppercase tracking-wider">
                Book My Strategy Slot
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <CaseStudyModal
        studies={featuredCaseStudies}
        activeIndex={activeCaseStudyIndex}
        onClose={() => setActiveCaseStudyIndex(null)}
        onChangeIndex={setActiveCaseStudyIndex}
      />
    </div>
  );
};