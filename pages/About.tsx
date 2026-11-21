import React, { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { CEOImageEffect } from '../components/CEOImageEffect';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { AGENCY_ASSETS, VISIONARY_DATA } from '../data/agencyData';
import {
  Check,
  ShoppingBag,
  Target,
  Smartphone,
  Home,
  Activity,
  Globe,
  Users,
  Truck,
  TrendingUp,
  BarChart,
  Layers,
  Handshake,
  Compass,
  Heart,
  BookOpen,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';

export const About: React.FC = () => {
  const location = useLocation();
  const { section } = useParams();

  useEffect(() => {
    if (section) {
      const element = document.getElementById(section);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location, section]);

  const industries = [
    {
      title: 'Clothing & Fashion',
      icon: ShoppingBag,
      desc: 'Deep expertise in apparel merchandising, seasonal creative testing, and rapid D2C lookbook conversion funnels.',
    },
    {
      title: 'Gifting & Lifestyle',
      icon: Target,
      desc: 'Memorable brand experiences and high-intent gifting campaigns built around emotional resonance and repeat AOV.',
    },
    {
      title: 'Tech & Gadgets',
      icon: Smartphone,
      desc: 'Product launch systems highlighting technical utility, clear value demonstrations, and rapid paid acquisition.',
    },
    {
      title: 'Real Estate',
      icon: Home,
      desc: 'Lead-capture ecosystems and market positioning narratives crafted for high-value commercial and residential portfolios.',
    },
    {
      title: 'Healthcare & Wellness',
      icon: Activity,
      desc: 'Compliant, trust-building acquisition frameworks tailored for health, wellness, and supplement brands.',
    },
    {
      title: 'E-Commerce',
      icon: Globe,
      desc: 'Full-funnel Shopify & WordPress infrastructure engineered to maximize traffic conversion and customer lifetime value.',
    },
    {
      title: 'Lead Generation',
      icon: Users,
      desc: 'Consistent inbound qualification pipelines integrating targeted paid ads with high-converting landing architectures.',
    },
    {
      title: 'Global Commerce',
      icon: Truck,
      desc: 'Cross-border expansion strategies combining supply readiness, offer engineering, and multi-channel execution.',
    },
  ];

  return (
    <div className="bg-[#080D18] text-white font-sans overflow-x-hidden">
      {/* 1. Header Section */}
      <section
        id="our-vision"
        className="pt-24 pb-20 bg-[#080D18] relative overflow-hidden scroll-mt-20 border-b border-[#25344B]"
      >
        <AnimatedSectionBg mode="icons" seed={1} />
        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111C2E] border border-[#25344B] text-[#0B8FF3] text-xs font-bold uppercase tracking-widest mb-6">
            <span>About Intrax Solutions</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold mb-14 leading-tight text-white">
            Creating Powerful Growth <br />
            <span className="text-[#0B8FF3] blue-glow">Ecosystems For Brand Excellence</span>
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
            {[
              'Customer Acquisition\n& Retention',
              'Strategy &\nData Analytics',
              'Creative Direction\n& Branding',
              'Execution &\nGlobal Scaling',
            ].map((step, i) => (
              <div
                key={i}
                className="relative bg-[#111C2E] text-white rounded-2xl px-6 py-7 font-display font-bold text-base border border-[#25344B] hover:border-[#086CE8] whitespace-pre-line text-center flex items-center justify-center transition-all shadow-lg"
              >
                <span className="absolute -top-3 left-5 px-2.5 py-0.5 bg-[#086CE8] rounded-md font-extrabold text-xs text-white">
                  0{i + 1}
                </span>
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Vision & Values */}
      <section className="py-24 bg-[#FFFFFF] text-[#10213B] relative overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={2} />
        <div className="max-w-5xl mx-auto px-4 space-y-8 relative z-10">
          {[
            {
              title: "Our Agency's Vision",
              icon: Compass,
              text: 'At Intrax Solutions, our vision goes beyond conventional marketing. We invest deeply in every partnership, conducting rigorous strategic audits to eliminate conversion bottlenecks and capture market share. We build complete digital growth ecosystems engineered for long-term scalability and category leadership.',
            },
            {
              title: 'Intrax Standards',
              icon: Heart,
              text: 'The Intrax name stands for unwavering integrity, transparent telemetry, and dependable technical execution. Every strategy we implement is grounded in real unit economics and open communication—measuring our success strictly by the compounding growth our partners achieve.',
            },
            {
              title: 'E-Commerce Consultations & Growth Blueprints',
              icon: BookOpen,
              text: 'Strategic clarity sits at the core of our methodology. Our dedicated executive consultations and commerce roadmaps translate proven multi-million-dollar frameworks directly into actionable growth execution tailored to your business model.',
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-[#F5F8FC] p-8 sm:p-10 rounded-3xl border border-[#E3EAF3] hover:border-[#086CE8] shadow-sm transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-[#086CE8] rounded-xl flex items-center justify-center text-white shrink-0">
                  <item.icon size={24} />
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold uppercase text-[#10213B]">
                  {item.title}
                </h2>
              </div>
              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Work With Us */}
      <section className="py-24 bg-[#0D1524] text-white relative overflow-hidden border-y border-[#25344B]">
        <AnimatedSectionBg mode="icons" seed={3} />
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center relative z-10">
          <div>
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold mb-6 text-white leading-tight">
              We&apos;re Excited To Partner With You And{' '}
              <span className="text-[#0B8FF3]">Your Business</span>
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mb-8 leading-relaxed">
              Every engagement starts with a clear audit of your current storefront, acquisition metrics, and margin goals. We identify immediate revenue leaks and map a structured execution plan before launching a single campaign.
            </p>
            <Link to="/contact">
              <Button variant="primary" size="lg">
                Schedule A Discovery Call
              </Button>
            </Link>
          </div>

          <div className="relative group">
            <img
              src={AGENCY_ASSETS.analyticsDashboard}
              alt="Intrax Solutions Growth Analytics Dashboard"
              className="rounded-3xl shadow-2xl border border-[#25344B] w-full h-auto object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-5 right-6 bg-[#086CE8] text-white px-5 py-3 rounded-xl font-display font-bold shadow-xl flex items-center gap-2">
              <TrendingUp size={20} />
              <span>Results Driven</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Industries */}
      <section
        id="our-domain"
        className="py-24 bg-[#FFFFFF] text-[#10213B] relative overflow-hidden scroll-mt-24"
      >
        <AnimatedSectionBg mode="light-ambient" seed={4} />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold mb-4 text-[#10213B]">
              Our Team <span className="text-[#086CE8]">Expertise</span> Across Industries
            </h2>
            <p className="text-[#64748B] font-bold uppercase tracking-wider text-sm">
              Specializing In High-Growth Sectors Worldwide
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {industries.map((ind, i) => (
              <div
                key={i}
                className="bg-[#F5F8FC] p-7 rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] transition-all flex flex-col"
              >
                <div className="mb-5 text-[#086CE8] bg-white border border-[#E3EAF3] w-14 h-14 rounded-xl flex items-center justify-center">
                  <ind.icon size={28} />
                </div>
                <h3 className="text-lg font-display font-bold mb-2.5 text-[#10213B]">{ind.title}</h3>
                <p className="text-sm leading-relaxed text-[#64748B]">{ind.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Growth Barriers Banner */}
      <section className="py-20 bg-gradient-to-r from-[#102B58] to-[#086CE8] text-white text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold mb-4">
            Break Through E-Commerce Growth Barriers
          </h2>
          <p className="text-blue-100 font-bold text-lg mb-8 uppercase tracking-widest">
            Start Your Scaling Journey
          </p>
          <Link to="/contact">
            <Button variant="black" size="lg">
              Book A Discovery Call + Analysis
            </Button>
          </Link>
        </div>
      </section>

      {/* 6. Our Story & Meet the Visionary (Faizan Ali ONLY, Centered) */}
      <section id="our-story" className="py-24 bg-[#080D18] text-white scroll-mt-24 relative overflow-hidden">
        <AnimatedSectionBg mode="ambient" seed={5} />

        <div className="max-w-5xl mx-auto px-4 text-center mb-20 relative z-10">
          <h2 className="text-4xl sm:text-5xl font-display font-extrabold mb-8 text-white">
            Our <span className="text-[#0B8FF3]">Journey</span>
          </h2>
          <div className="space-y-5 text-slate-300 font-medium leading-relaxed max-w-3xl mx-auto text-base sm:text-lg">
            <p>
              Intrax Solutions is led by{' '}
              <span className="text-[#0B8FF3] font-bold">Faizan Ali</span> (Founder &amp; CEO), a performance marketing and commerce strategist dedicated to uniting precision data analytics with high-converting brand architecture.
            </p>
            <p>
              At Intrax Solutions, we commit to authentic, measurable outcomes—never empty promises. We have generated tens of millions in verified client revenue across D2C and B2B ecosystems via strategic Meta, TikTok, and Google Ads alongside conversion-focused storefront engineering.
            </p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <div className="text-center mb-14">
            <div className="inline-block px-4 py-1.5 border border-[#086CE8]/50 bg-[#111C2E] text-[#0B8FF3] font-bold uppercase text-xs rounded-full mb-5 tracking-widest">
              Leadership
            </div>
            <h2 className="text-4xl sm:text-6xl font-display font-extrabold text-white leading-tight mb-3">
              Meet the <span className="text-[#0B8FF3]">Visionary</span>
            </h2>
            <p className="text-slate-400 font-bold text-base uppercase tracking-widest">
              The Mind Behind Intrax Solutions&apos; Success
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <CEOImageEffect
              src={VISIONARY_DATA.image}
              alt={VISIONARY_DATA.name}
              name={VISIONARY_DATA.name}
              role={VISIONARY_DATA.role}
            />
            <div className="mt-10 bg-[#111C2E] border border-[#25344B] rounded-2xl p-8">
              <h3 className="text-3xl font-display font-bold text-white">{VISIONARY_DATA.name}</h3>
              <p className="text-[#0B8FF3] font-bold text-sm uppercase tracking-wider mt-1 mb-5">
                {VISIONARY_DATA.role} · {VISIONARY_DATA.company}
              </p>
              <p className="text-slate-300 leading-relaxed text-base mb-8">{VISIONARY_DATA.shortBio}</p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <a href={VISIONARY_DATA.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" size="md">
                    <MessageCircle size={18} className="mr-2" />
                    <span>Contact Us on WhatsApp</span>
                  </Button>
                </a>
                <Link to="/visionary">
                  <Button variant="secondary" size="md">
                    <span>View Full Profile</span>
                    <ArrowRight size={17} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Core Domains */}
      <section className="py-24 bg-[#FFFFFF] text-[#10213B] text-center border-t border-[#E3EAF3]">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold mb-14 text-[#10213B]">
            We Strategize, Unify And Excel Across Three Core Domains
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[
              {
                title: 'Customer Acquisition & Retention',
                icon: Users,
                text: 'Attract high-intent buyers and compound Customer Lifetime Value through lifecycle email automation and retention systems.',
              },
              {
                title: 'Strategy & Data Analytics',
                icon: BarChart,
                text: 'Every allocation decision is anchored in attribution telemetry, margin thresholds, and real-time cohort performance.',
              },
              {
                title: 'Creative Direction & Branding',
                icon: Layers,
                text: 'High-impact visual identities and thumb-stopping video creative built to differentiate and convert across every placement.',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="border border-[#E3EAF3] p-8 rounded-2xl hover:border-[#086CE8] transition-all bg-[#F5F8FC] flex flex-col items-center text-center"
              >
                <div className="mb-5 text-white bg-[#086CE8] w-14 h-14 rounded-xl flex items-center justify-center">
                  <item.icon size={28} />
                </div>
                <h3 className="text-[#10213B] font-display font-bold text-xl mb-3">{item.title}</h3>
                <p className="text-[#64748B] leading-relaxed text-sm sm:text-base">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Process Steps & 9. Why Intrax (Before / After) */}
      <section id="why-intrax" className="py-24 bg-[#0D1524] text-white scroll-mt-24 border-t border-[#25344B]">
        <div className="max-w-5xl mx-auto px-4 space-y-12 mb-20">
          <div className="text-center">
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white mb-4">
              Trust <span className="text-[#0B8FF3]">Intrax Solutions&apos;</span> Process
            </h2>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto">
              In the first 90 days, we audit your unit economics and execute focused growth sprints—with{' '}
              <span className="text-[#0B8FF3] font-bold">zero bloated agency fluff</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                text: 'Identify core commercial objectives and resolve immediate conversion bottlenecks first.',
              },
              {
                num: '02',
                text: 'Operate with transparent KPIs and lean pricing directly aligned with net revenue growth.',
              },
              {
                num: '03',
                text: 'Maintain rapid creative iteration and platform adaptation to stay ahead of competitors.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-[#111C2E] border border-[#25344B] rounded-2xl p-7"
              >
                <span className="text-3xl font-display font-extrabold text-[#0B8FF3] block mb-3">
                  {step.num}
                </span>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Partnership Card + Before / After */}
        <div className="max-w-4xl mx-auto px-4 text-center mb-14">
          <div className="bg-[#111C2E] border border-[#25344B] p-8 sm:p-10 rounded-3xl shadow-xl">
            <div className="w-16 h-16 bg-[#086CE8] rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Handshake className="text-white" size={32} />
            </div>
            <p className="text-slate-300 text-base leading-relaxed mb-4">
              Our partnership equips your brand with measurement infrastructure, disciplined ad buying, and conversion engineering designed to eliminate guesswork.
            </p>
            <p className="text-[#0B8FF3] font-display font-bold uppercase tracking-widest text-sm">
              A Win-Win Partnership Engineered For Compounding Growth
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#111C2E] p-8 rounded-2xl border border-[#25344B]">
            <h3 className="text-2xl font-display font-bold mb-6 text-slate-400">Before Intrax Solutions</h3>
            <ul className="space-y-3.5 text-sm sm:text-base">
              {[
                'Stagnant revenue plateaus and inconsistent ad results',
                'Rising cost per acquisition with declining ROAS',
                'Unstructured creative testing without data feedback',
                'Slow storefronts with leaky checkout flows',
                'Fragmented attribution and unclear reporting',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-slate-500 mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#102B58]/50 p-8 rounded-2xl border border-[#086CE8]/60 shadow-xl">
            <h3 className="text-2xl font-display font-bold mb-6 text-white">With Intrax Solutions</h3>
            <ul className="space-y-3.5 text-sm sm:text-base">
              {[
                'Clear roadmaps to predictable multi-channel growth',
                'Systematic creative pipelines aligned with unit economics',
                'Conversion-engineered storefronts built for speed',
                'Transparent metrics tracking CAC, MER, and contribution profit',
                'Server-side attribution engineered for modern privacy',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-white font-medium">
                  <Check size={18} className="text-[#0B8FF3] mt-1 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};