import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { CEOImageEffect } from '../components/CEOImageEffect';
import { CalendlyEmbed } from '../components/CalendlyEmbed';
import { BrandLogo } from '../components/BrandLogo';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { CaseStudyModal } from '../components/CaseStudyModal';
import { CASE_STUDIES, TESTIMONIALS, VISIONARY_DATA } from '../data/agencyData';
import { PORTFOLIO_BRANDS } from '../portfolioData';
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
  Award,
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

  const [testimonialsList, setTestimonialsList] = useState<TestimonialRecord[]>(TESTIMONIALS);
  const [caseStudiesList, setCaseStudiesList] = useState<CaseStudyRecord[]>(
    CASE_STUDIES.map((cs) => ({ ...cs, code: cs.id }))
  );
  const [brands, setBrands] = useState<string[]>(PORTFOLIO_BRANDS.map((b) => b.name));

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchTestimonials().catch(() => null),
      fetchCaseStudies().catch(() => null),
      fetchPortfolios().catch(() => null),
    ]).then(([tRows, csRows, pfRows]) => {
      if (!active) return;
      if (tRows && tRows.length > 0) setTestimonialsList(tRows);
      if (csRows && csRows.length > 0) setCaseStudiesList(csRows);
      if (pfRows && pfRows.length > 0) setBrands(pfRows.map((p) => p.name));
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
        {
          title: 'YouTube Ads',
          desc: 'High-retention in-stream and discovery video campaigns capturing high-intent audiences.',
        },
      ],
    },
    {
      id: 'wordpress',
      title: 'WordPress Websites & Shopify Stores',
      icon: Globe,
      desc: 'Fast, conversion-engineered WordPress platforms and Shopify storefronts built with clean code, intuitive merchandising, and frictionless checkout flows for higher average order values.',
      offerings: [
        {
          title: 'Custom UI/UX & Responsive Design',
          desc: 'Bespoke storefronts calibrated for desktop speed and mobile-first buyer conversion.',
        },
        {
          title: 'Conversion & Checkout Optimization',
          desc: 'Streamlined cart drawers, trust architecture, and one-click wallet checkouts.',
        },
        {
          title: 'CRM, ERP & Payment Integrations',
          desc: 'Seamless webhook pipelines, inventory sync, and automated subscription workflows.',
        },
        {
          title: 'Speed & Core Web Vitals',
          desc: 'Lightweight liquid/theme builds engineered for sub-second loading and higher rankings.',
        },
      ],
    },
    {
      id: 'whitelabel',
      title: 'Shopify Whitelabel Stores',
      icon: ShoppingCart,
      desc: 'Launch a market-ready e-commerce brand without technical delays. We deliver turnkey custom-branded Shopify whitelabel storefronts ready to scale paid acquisition from day one.',
      offerings: [
        {
          title: 'Bespoke Storefront Branding',
          desc: 'Tailored visual systems, custom typography, and niche-specific product storytelling.',
        },
        {
          title: 'Complete Catalog & Bundle Setup',
          desc: 'Structured product pages, persuasive copy, variant mapping, and high-AOV upsell flows.',
        },
        {
          title: 'Mobile-First Purchase Flow',
          desc: 'Frictionless mobile navigation and express payment gateways ready for immediate traffic.',
        },
      ],
    },
    {
      id: 'seo',
      title: 'Search Engine Optimization (SEO)',
      icon: Target,
      desc: 'Capture compounding high-intent organic traffic with technical crawl architecture, commercial keyword matrices, and authority link building that lower your blended acquisition cost.',
      offerings: [
        {
          title: 'Technical SEO & Core Web Vitals',
          desc: 'Schema markup, canonical integrity, crawl diagnostics, and fast indexation health.',
        },
        {
          title: 'Commercial Keyword Intelligence',
          desc: 'Category and product keyword mapping focused squarely on revenue-driving queries.',
        },
        {
          title: 'On-Page & Content Systems',
          desc: 'Semantic landing page optimization, internal link clusters, and editorial buyer guides.',
        },
        {
          title: 'Authority Link Acquisition',
          desc: 'Sustainable high-trust digital PR and editorial placements that elevate domain authority.',
        },
      ],
    },
    {
      id: 'branding',
      title: 'Branding',
      icon: Award,
      desc: 'Craft a distinctive visual identity and positioning framework that separates your brand from commodity competitors and earns immediate customer trust across web and social channels.',
      offerings: [
        {
          title: 'Brand Positioning & Voice',
          desc: 'Clear differentiation strategy, offer hierarchy, and persuasive brand messaging.',
        },
        {
          title: 'Logo, Mark & Color Systems',
          desc: 'Geometric logos and cohesive digital color tokens built for web, ads, and packaging.',
        },
        {
          title: 'Typography & Art Direction',
          desc: 'Readable visual hierarchy, photography standards, and ad creative templates.',
        },
        {
          title: 'Brand Collateral & Launch Kits',
          desc: 'Complete guidelines, social kits, and storefront UI components ready for scale.',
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
          title: 'UGC & Product Motion Creative',
          desc: 'Direct-response product demos and testimonial edits engineered to convert cold traffic.',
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
    {
      id: 'social-mgmt',
      title: 'Social Media Management Services',
      icon: Users,
      desc: 'Consistent end-to-end social execution across strategic content calendars, active community engagement, and transparent analytics that compound brand equity over time.',
      offerings: [
        {
          title: 'Content Strategy & Calendars',
          desc: 'Coordinated Reels, carousels, and platform-native publishing built around launches.',
        },
        {
          title: 'Active Community Management',
          desc: 'Responsive comment, DM, and creator engagement that builds lasting customer loyalty.',
        },
        {
          title: 'Organic Growth Analytics',
          desc: 'Monthly insights tracking reach, engagement velocity, and assisted conversion lift.',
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
    <div className="bg-[#080D18] text-white font-sans selection:bg-[#086CE8] selection:text-white overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-16 pb-24 bg-[#080D18] overflow-hidden border-b border-[#25344B]">
        <AnimatedSectionBg mode="icons" seed={0} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="text-center max-w-5xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111C2E] border border-[#25344B] text-[#0B8FF3] text-xs font-bold uppercase tracking-widest mb-8">
              <span>Intrax Solutions · Digital Technology &amp; Growth Agency</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-extrabold uppercase leading-[1.03] tracking-tight mb-6 text-white">
              #1 <span className="text-[#0B8FF3] blue-glow">E-Commerce</span> Growth Partner.{' '}
              <br className="hidden sm:block" />
              Scale Your <span className="text-[#086CE8] blue-glow">Brand.</span>
            </h1>

            <p className="text-slate-300 text-base sm:text-xl max-w-3xl mx-auto leading-relaxed mb-12">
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
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1 + i * 0.08 }}
                  className="bg-[#111C2E]/95 p-6 rounded-2xl border border-[#25344B] hover:border-[#086CE8] flex flex-col items-start hover:-translate-y-1.5 transition-all duration-300 shadow-lg group relative overflow-hidden"
                >
                  <div className="mb-4 w-11 h-11 rounded-xl bg-[#17243A] border border-[#25344B] flex items-center justify-center group-hover:bg-[#086CE8] group-hover:border-[#0B8FF3] transition-colors">
                    <item.icon className="text-[#0B8FF3] group-hover:text-white transition-colors" size={22} />
                  </div>
                  <p className="text-sm font-medium text-slate-200 leading-relaxed">{item.text}</p>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/contact">
                <Button size="lg" variant="primary" className="uppercase tracking-wider">
                  Book Your Strategy Call
                </Button>
              </Link>
              <Link to="/case-studies">
                <Button size="lg" variant="secondary" className="uppercase tracking-wider">
                  Explore Case Studies
                </Button>
              </Link>
            </div>

            {/* Brand Marquee */}
            <div className="mt-20 pt-10 border-t border-[#25344B] overflow-hidden relative marquee-wrapper">
              <div className="marquee-track whitespace-nowrap gap-16 items-center">
                {[...brands, ...brands].map((brand, idx) => (
                  <span
                    key={idx}
                    className="text-xl sm:text-2xl font-display font-bold text-slate-500 uppercase tracking-wider hover:text-[#0B8FF3] transition-colors cursor-default"
                  >
                    {brand}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. SERVICES & STRATEGIES SECTION (Balanced Depth + Read More Expandable Channels) */}
      <section className="py-24 bg-[#FFFFFF] text-[#10213B] relative overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={1} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#086CE8]">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold uppercase mt-3 mb-4 text-[#10213B] tracking-tight leading-tight">
              We Design &amp; Deliver{' '}
              <span className="text-[#086CE8]">Performance-Focused</span> Campaigns
            </h2>
            <p className="text-[#64748B] max-w-2xl mx-auto text-base sm:text-lg">
              Seven specialized service pillars engineered to turn acquisition spend into predictable, profitable growth. Expand any service below to view specific channels and deliverables.
            </p>
          </div>

          <div className="space-y-5">
            {strategies.map((strat, idx) => {
              const isExpanded = Boolean(expandedServices[strat.id]);
              return (
                <motion.div
                  key={strat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.04 }}
                  className="group bg-white rounded-2xl p-6 sm:p-8 border border-[#E3EAF3] hover:border-[#086CE8] transition-all duration-300 shadow-sm hover:shadow-[0_18px_40px_rgba(16,43,88,0.08)]"
                >
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="shrink-0">
                      <div className="w-16 h-16 bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl flex items-center justify-center text-2xl font-display font-extrabold text-[#086CE8] group-hover:bg-[#086CE8] group-hover:text-white group-hover:border-[#086CE8] transition-all">
                        0{idx + 1}
                      </div>
                    </div>

                    <div className="flex-grow">
                      <div className="flex items-center gap-3 mb-2.5">
                        <h3 className="text-xl sm:text-2xl font-display font-bold text-[#10213B] group-hover:text-[#086CE8] transition-colors">
                          {strat.title}
                        </h3>
                        <strat.icon
                          className="text-[#086CE8] group-hover:scale-110 transition-transform shrink-0"
                          size={22}
                        />
                      </div>

                      <p className="text-[#64748B] leading-relaxed text-sm sm:text-base mb-4">
                        {strat.desc}
                      </p>

                      <button
                        type="button"
                        onClick={() => toggleService(strat.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-widest text-[#086CE8] hover:text-[#102B58] transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? 'Read Less' : 'Read More'}</span>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>

                      {isExpanded && (
                        <div className="mt-5 pt-5 border-t border-[#E3EAF3] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {strat.offerings.map((item, oIdx) => (
                            <div
                              key={oIdx}
                              className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-xl p-4 hover:border-[#086CE8] transition-colors"
                            >
                              <h4 className="font-display font-bold text-sm text-[#10213B] mb-1">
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
      <section className="py-24 bg-[#0D1524] text-white relative border-y border-[#25344B] overflow-hidden">
        <AnimatedSectionBg mode="icons" seed={2} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0B8FF3]">
            Our Purpose
          </span>
          <h2 className="text-4xl sm:text-5xl font-display font-extrabold uppercase mt-3 mb-12 text-white">
            Our <span className="text-[#0B8FF3] blue-glow">Mission</span>
          </h2>

          <div className="bg-[#111C2E]/95 p-8 sm:p-14 rounded-3xl shadow-2xl border border-[#25344B] hover:border-[#086CE8] transition-colors">
            <p className="text-lg sm:text-2xl font-display font-bold text-white leading-relaxed mb-10">
              &ldquo;Intrax Solutions represents a forward-looking digital team. Since 2022, we have grown into a dedicated force of specialists focused on delivering measurable engineering and performance excellence.&rdquo;
            </p>

            {/* Target Icon Placed in the Middle with Rotating Circular Border */}
            <div className="my-10 flex items-center justify-center">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <div
                  className="animate-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#0B8FF3]"
                  aria-hidden="true"
                />
                <div
                  className="animate-spin-slow absolute inset-2.5 rounded-full border-2 border-[#086CE8]/60 border-t-[#0B8FF3]"
                  style={{ animationDirection: 'reverse', animationDuration: '10s' }}
                  aria-hidden="true"
                />
                <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-[#102B58] to-[#086CE8] flex items-center justify-center shadow-[0_0_35px_rgba(8,108,232,0.5)] border border-[#0B8FF3]/50">
                  <Target className="text-white" size={38} />
                </div>
              </div>
            </div>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-medium max-w-3xl mx-auto">
              Our team goes beyond basic campaign execution—we partner closely with you to understand the core of your commerce business. From conversion architecture to high-ROI scaling, we solve growth bottlenecks systematically.
            </p>
          </div>
        </div>
      </section>

      {/* 4. MEET THE VISIONARY */}
      <section className="py-24 bg-[#080D18] text-white overflow-hidden relative">
        <AnimatedSectionBg mode="ambient" seed={3} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-1.5 border border-[#086CE8]/50 bg-[#111C2E] text-[#0B8FF3] font-bold uppercase text-xs rounded-full mb-5 tracking-widest">
              Leadership
            </div>
            <h2 className="text-4xl sm:text-6xl font-display font-extrabold text-white leading-tight mb-3">
              Meet the <span className="text-[#0B8FF3]">Visionary</span>
            </h2>
            <p className="text-slate-400 font-semibold text-base sm:text-lg uppercase tracking-widest">
              The Mind Behind Intrax Solutions
            </p>
          </div>

          <div className="max-w-2xl mx-auto text-center">
            <CEOImageEffect
              src={VISIONARY_DATA.image}
              alt={VISIONARY_DATA.name}
              name={VISIONARY_DATA.name}
              role={VISIONARY_DATA.role}
            />

            <div className="mt-10 bg-[#111C2E] border border-[#25344B] rounded-2xl p-8 text-left shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-5 border-b border-[#25344B]">
                <div>
                  <h3 className="text-3xl font-display font-bold text-white">{VISIONARY_DATA.name}</h3>
                  <p className="text-[#0B8FF3] font-bold text-sm uppercase tracking-wider mt-1">
                    {VISIONARY_DATA.role} · {VISIONARY_DATA.company}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#17243A] border border-[#25344B] text-xs font-semibold text-slate-300 w-fit">
                  $10M+ Ad Spend Managed
                </span>
              </div>

              <p className="text-slate-300 leading-relaxed text-base mb-8">
                {VISIONARY_DATA.shortBio}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <a
                  href={VISIONARY_DATA.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="primary" size="md">
                    <MessageCircle size={18} className="mr-2" />
                    <span>Contact Us on WhatsApp</span>
                  </Button>
                </a>
                <Link to="/visionary">
                  <Button variant="secondary" size="md">
                    <span>View More</span>
                    <ArrowRight size={17} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONIALS (Light Section L->R Marquee + View More button) */}
      <section className="py-24 bg-[#F5F8FC] text-[#10213B] border-y border-[#E3EAF3] relative overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={4} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-14 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#086CE8]">
            Client Feedback
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#10213B] mt-3 mb-4">
            Our Clients Just <span className="text-[#086CE8]">Loved</span> Working With Us
          </h2>
          <p className="text-[#64748B] font-semibold text-sm sm:text-base uppercase tracking-widest">
            Will Your Brand Be Our Next Success Story?
          </p>
        </div>

        <div className="relative z-10 overflow-hidden marquee-wrapper py-2">
          <div className="marquee-track-ltr gap-6 px-3">
            {[...marqueeTestimonials, ...marqueeTestimonials].map((t, idx) => (
              <div
                key={`${t.id}-${idx}`}
                className="w-[310px] sm:w-[350px] shrink-0 bg-white rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between min-h-[215px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      {t.profileImage ? (
                        <img
                          src={t.profileImage}
                          alt={t.name}
                          className="w-11 h-11 rounded-xl object-cover border border-[#E3EAF3] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div
                          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${t.avatarBg} text-white font-display font-bold text-xs flex items-center justify-center shrink-0`}
                        >
                          {t.initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-base text-[#10213B] truncate">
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

                  <p className="text-[#10213B]/80 text-xs sm:text-sm leading-relaxed line-clamp-3">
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
        </div>

        <div className="text-center mt-12 relative z-10 px-4">
          <Link to="/testimonials">
            <Button variant="primary" size="lg">
              <span>View More Testimonials</span>
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* 6. REAL-TIME RESULTS / CASE STUDIES */}
      <section className="py-24 bg-[#080D18] text-white relative overflow-hidden">
        <AnimatedSectionBg mode="ambient" seed={5} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-14 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0B8FF3]">
            Verified Performance
          </span>
          <h2 className="text-4xl sm:text-6xl font-display font-extrabold mt-3 mb-4">
            Real-Time <span className="text-[#0B8FF3] blue-glow">Results</span>
          </h2>
          <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Every strategy is tailored around your brand&apos;s unit economics and executed for measurable, repeatable returns. Click any case study preview to inspect full metrics.
          </p>
        </div>

        <div className="relative z-10 overflow-hidden marquee-wrapper py-2">
          <div className="marquee-track-ltr-slow gap-7 px-4">
            {[...featuredCaseStudies, ...featuredCaseStudies].map((cs, loopIdx) => {
              const originalIndex = loopIdx % featuredCaseStudies.length;
              return (
                <div
                  key={`${cs.id}-${loopIdx}`}
                  className="w-[320px] sm:w-[390px] lg:w-[440px] shrink-0 bg-[#111C2E] rounded-2xl p-6 border border-[#25344B] hover:border-[#086CE8] transition-all shadow-xl group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-3 mb-4">
                      <div>
                        <h3 className="text-xl sm:text-2xl font-display font-bold text-white group-hover:text-[#0B8FF3] transition-colors">
                          {cs.storyLabel}
                        </h3>
                        {cs.storeName && (
                          <p className="text-xs font-semibold text-slate-400 mt-0.5">{cs.storeName}</p>
                        )}
                      </div>
                      <span className="bg-[#086CE8] text-white px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap">
                        {cs.badge}
                      </span>
                    </div>

                    <p className="text-slate-300 text-sm leading-relaxed mb-5 line-clamp-3">
                      {cs.summary}
                    </p>
                  </div>

                  <div
                    onClick={() => setActiveCaseStudyIndex(originalIndex)}
                    className="relative rounded-xl h-56 overflow-hidden border border-[#25344B] group-hover:border-[#086CE8] transition-colors cursor-pointer"
                  >
                    <img
                      src={cs.image}
                      alt={`Intrax Solutions ${cs.storyLabel}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveCaseStudyIndex(originalIndex);
                      }}
                      aria-label={`Inspect ${cs.storyLabel}`}
                      className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#080D18]/85 hover:bg-[#086CE8] border border-[#25344B] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center mt-14 relative z-10 px-4">
          <Link to="/case-studies">
            <Button variant="primary" size="lg" className="uppercase tracking-wider">
              <span>View All Case Studies</span>
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* 7. PROCESS CROSSHAIR */}
      <section className="py-24 bg-[#FFFFFF] text-[#10213B] relative overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={6} />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-[#10213B] mb-3">
              Trust <span className="text-[#086CE8]">Intrax Solutions&apos;</span> Process
            </h2>
            <p className="text-[#64748B] font-bold text-sm sm:text-base uppercase tracking-widest">
              Certified Growth &amp; Performance Specialists
            </p>
          </div>

          <div className="relative">
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-[#E3EAF3] -translate-x-1/2" />
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-px bg-[#E3EAF3] -translate-y-1/2" />

            <div className="hidden md:flex absolute inset-0 items-center justify-center z-20 pointer-events-none">
              <div className="w-20 h-20 rounded-2xl bg-[#080D18] rotate-45 flex items-center justify-center shadow-[0_12px_36px_rgba(8,108,232,0.35)] border-2 border-[#086CE8]">
                <div className="-rotate-45">
                  <BrandLogo variant="dark" size="sm" showWordmark={false} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 relative z-10">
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
                  className={`bg-[#F5F8FC] md:bg-transparent p-6 md:p-4 rounded-2xl border border-[#E3EAF3] md:border-none flex flex-col ${step.align}`}
                >
                  <span className="text-xs font-bold uppercase tracking-widest text-[#086CE8] mb-2">
                    Step {step.num}
                  </span>
                  <h3 className="text-2xl font-display font-bold mb-3 text-[#10213B]">{step.title}</h3>
                  <p className="text-[#64748B] leading-relaxed max-w-sm text-sm sm:text-base">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. BOOKING SECTION */}
      <section className="py-24 bg-[#0D1524] border-t border-[#25344B] relative overflow-hidden">
        <AnimatedSectionBg mode="ambient" seed={7} />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-2xl border border-[#25344B] bg-[#111C2E]">
            <div className="p-8 sm:p-12 lg:p-14 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#25344B]">
              <span className="text-xs font-bold uppercase tracking-widest text-[#0B8FF3] mb-4">
                Strategy Consultation
              </span>
              <h2 className="text-3xl sm:text-5xl font-display font-bold leading-tight text-white mb-6">
                Ready to Scale With <span className="text-[#0B8FF3]">Intrax Solutions?</span>
              </h2>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-10">
                Let our dedicated <span className="text-[#0B8FF3] font-semibold">Digital Growth Specialists</span> audit your current funnel and map out your highest-leverage growth opportunities.
              </p>

              <div className="space-y-5">
                <div className="flex items-center space-x-4">
                  <div className="w-11 h-11 rounded-xl bg-[#17243A] border border-[#25344B] flex items-center justify-center text-[#0B8FF3] shrink-0">
                    <Clock size={20} />
                  </div>
                  <span className="font-semibold text-base text-slate-200">30 Minute Strategy Session</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-11 h-11 rounded-xl bg-[#17243A] border border-[#25344B] flex items-center justify-center text-[#0B8FF3] shrink-0">
                    <Video size={20} />
                  </div>
                  <span className="font-semibold text-base text-slate-200">
                    Web conferencing details provided automatically
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#080D18] p-4 sm:p-8 flex flex-col justify-center">
              <div className="text-center mb-5">
                <h3 className="font-display font-bold text-2xl text-white">Select a Date &amp; Time</h3>
                <p className="text-xs text-[#0B8FF3] font-semibold uppercase tracking-widest mt-1">
                  30 Minute Strategy Session
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#25344B]">
                <CalendlyEmbed url="https://calendly.com/intraxmedia/30min" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQs SECTION */}
      <section className="py-24 bg-[#F5F8FC] text-[#10213B] border-t border-[#E3EAF3] relative overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={8} />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#086CE8]">
              Common Questions
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-[#10213B] mt-2 mb-4">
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
                  className="w-full flex justify-between items-center p-6 text-left focus:outline-none hover:bg-[#F5F8FC]/60 transition-colors cursor-pointer"
                >
                  <span className="text-base sm:text-lg font-display font-bold text-[#10213B] pr-6">
                    {faq.q}
                  </span>
                  {openFaq === i ? (
                    <ChevronUp className="text-[#086CE8] shrink-0" size={20} />
                  ) : (
                    <ChevronDown className="text-[#64748B] shrink-0" size={20} />
                  )}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 pt-1 text-[#64748B] text-sm sm:text-base leading-relaxed border-t border-[#E3EAF3]/60">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-14">
            <Link to="/contact">
              <Button variant="primary" size="lg" className="uppercase tracking-wider">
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