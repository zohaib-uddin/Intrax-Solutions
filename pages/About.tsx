import React, { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { CEOImageEffect } from '../components/CEOImageEffect';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { ProtectedLogoImage } from '../components/ProtectedLogoImage';
import { AGENCY_ASSETS, VISIONARY_DATA } from '../data/agencyData';
import {
  Check,
  Zap,
  Globe,
  Video,
  ShoppingCart,
  Users,
  TrendingUp,
  BarChart,
  Layers,
  Handshake,
  Compass,
  Heart,
  BookOpen,
  MessageCircle,
  ArrowRight,
  XCircle,
  CheckCircle2,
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
      title: 'Paid Social Agency',
      icon: Zap,
      desc: 'Full-funnel Meta Ads, Facebook Ads, TikTok Ads, Google Ads, and Snapchat Ads engineered for scalable customer acquisition.',
    },
    {
      title: 'Shopify CRO & WordPress',
      icon: Globe,
      desc: 'Conversion-focused Shopify optimization and high-speed custom WordPress builds designed for higher checkout completion.',
    },
    {
      title: 'AI UGC Ads',
      icon: Video,
      desc: 'High-velocity AI UGC video creatives, scroll-stopping hooks, and localized ad variations built to outperform creative fatigue.',
    },
    {
      title: 'E-Commerce Scaling',
      icon: ShoppingCart,
      desc: 'Complete D2C growth infrastructure unifying offer merchandising, retention systems, and contribution-margin scaling.',
    },
    {
      title: 'Performance Ads',
      icon: TrendingUp,
      desc: 'Disciplined direct-response media buying backed by structured A/B creative testing, retargeting, and ROAS accountability.',
    },
    {
      title: 'Lead Generation',
      icon: Users,
      desc: 'Consistent B2B and service inbound qualification pipelines integrating targeted paid campaigns with conversion-tuned landing pages.',
    },
  ];

  return (
    <div className="bg-[#FFFFFF] text-[#0F172A] font-sans overflow-x-hidden">
      {/* 1. Header Section */}
      <section
        id="our-vision"
        className="pt-20 sm:pt-24 pb-20 bg-[#FFFFFF] relative overflow-hidden scroll-mt-20 border-b border-[#E3EAF3]"
      >
        <AnimatedSectionBg mode="light-icons" seed={1} />
        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <p className="text-[#086CE8] text-xs font-bold uppercase tracking-[0.2em] mb-5">
            About Intrax Solutions
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold mb-14 leading-tight text-[#0F172A]">
            Creating Powerful Growth <br />
            <span className="text-[#086CE8]">Ecosystems For Brand Excellence</span>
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
                className="relative bg-white text-[#0F172A] rounded-2xl px-6 py-8 font-display font-bold text-base border border-[#E3EAF3] hover:border-[#086CE8] whitespace-pre-line text-center flex items-center justify-center transition-all shadow-[0_12px_32px_rgba(15,23,42,0.05)] hover:-translate-y-1"
              >
                <span className="absolute -top-3 left-5 px-2.5 py-0.5 bg-[#086CE8] rounded-md font-extrabold text-xs text-white shadow-sm tabular-nums">
                  0{i + 1}
                </span>
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Vision & Values */}
      <section className="py-24 bg-[#F8FAFC] text-[#0F172A] relative overflow-hidden border-b border-[#E3EAF3]">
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
              className="bg-white p-8 sm:p-10 rounded-3xl border border-[#E3EAF3] hover:border-[#086CE8] shadow-[0_10px_34px_rgba(15,23,42,0.05)] transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-[#F0F6FF] border border-[#086CE8]/20 rounded-xl flex items-center justify-center text-[#086CE8] shrink-0">
                  <item.icon size={24} />
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold uppercase text-[#0F172A]">
                  {item.title}
                </h2>
              </div>
              <p className="text-base sm:text-lg text-[#475569] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Work With Us */}
      <section className="py-24 bg-[#FFFFFF] text-[#0F172A] relative overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-icons" seed={3} />
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center relative z-10">
          <div>
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold mb-6 text-[#0F172A] leading-tight">
              We&apos;re Excited To Partner With You And{' '}
              <span className="text-[#086CE8]">Your Business</span>
            </h2>
            <p className="text-[#475569] text-base sm:text-lg mb-8 leading-relaxed">
              Every engagement starts with a clear audit of your current storefront, acquisition metrics, and margin goals. We identify immediate revenue leaks and map a structured execution plan before launching a single campaign.
            </p>
            <Link to="/contact">
              <Button variant="black" size="lg">
                Schedule A Discovery Call
              </Button>
            </Link>
          </div>

          <div className="relative group">
            <div className="rounded-3xl shadow-[0_24px_60px_rgba(15,23,42,0.12)] border border-[#E3EAF3] overflow-hidden h-[320px] sm:h-[420px]">
              <ProtectedLogoImage
                src={AGENCY_ASSETS.analyticsDashboard}
                alt="Intrax Solutions Growth Analytics Dashboard"
                imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                logoSize="md"
              />
            </div>
            <div className="absolute -bottom-5 right-6 z-20 bg-[#086CE8] text-white px-5 py-3 rounded-xl font-display font-bold shadow-xl flex items-center gap-2">
              <TrendingUp size={20} />
              <span>Results Driven</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Industries */}
      <section
        id="our-domain"
        className="py-24 bg-[#F8FAFC] text-[#0F172A] relative overflow-hidden scroll-mt-24 border-b border-[#E3EAF3]"
      >
        <AnimatedSectionBg mode="light-ambient" seed={4} />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold mb-4 text-[#0F172A]">
              Our Team <span className="text-[#086CE8]">Expertise</span> Across Industries
            </h2>
            <p className="text-[#64748B] font-bold uppercase tracking-wider text-sm">
              Specializing In High-Growth Sectors Worldwide
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {industries.map((ind, i) => (
              <div
                key={i}
                className="bg-white p-7 rounded-2xl border border-[#E3EAF3] hover:border-[#086CE8] transition-all flex flex-col shadow-[0_8px_24px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_38px_rgba(8,108,232,0.1)]"
              >
                <div className="mb-5 text-[#086CE8] bg-[#F0F6FF] border border-[#086CE8]/20 w-14 h-14 rounded-xl flex items-center justify-center">
                  <ind.icon size={27} />
                </div>
                <h3 className="text-lg font-display font-bold mb-2.5 text-[#0F172A]">{ind.title}</h3>
                <p className="text-sm leading-relaxed text-[#64748B]">{ind.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Growth Barriers Banner */}
      <section className="py-20 bg-gradient-to-r from-[#102B58] to-[#086CE8] text-white text-center relative overflow-hidden">
        <AnimatedSectionBg mode="icons" seed={9} />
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
      <section id="our-story" className="py-24 bg-[#FFFFFF] text-[#0F172A] scroll-mt-24 relative overflow-hidden border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-icons" seed={5} />

        <div className="max-w-5xl mx-auto px-4 text-center mb-20 relative z-10">
          <h2 className="text-4xl sm:text-5xl font-display font-extrabold mb-8 text-[#0F172A]">
            Our <span className="text-[#086CE8]">Journey</span>
          </h2>
          <div className="space-y-5 text-[#475569] font-medium leading-relaxed max-w-3xl mx-auto text-base sm:text-lg">
            <p>
              Intrax Solutions is led by{' '}
              <span className="text-[#086CE8] font-bold">Faizan Ali</span> (Founder &amp; CEO), a performance marketing and commerce strategist dedicated to uniting precision data analytics with high-converting brand architecture.
            </p>
            <p>
              At Intrax Solutions, we commit to authentic, measurable outcomes—never empty promises. We have generated tens of millions in verified client revenue across D2C and B2B ecosystems via strategic Meta, TikTok, and Google Ads alongside conversion-focused storefront engineering.
            </p>
          </div>
        </div>

      
<div className="max-w-4xl mx-auto px-4 relative z-10">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8] block mb-3">
              Leadership
            </span>

            <h2 className="text-4xl sm:text-6xl font-display font-extrabold text-[#0F172A] leading-tight mb-3">
              Meet the <span className="text-[#086CE8]">Visionary</span>
            </h2>

            <p className="text-[#64748B] font-bold text-sm sm:text-base uppercase tracking-widest">
              The Mind Behind Intrax Solutions&apos; Success
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            {/* CEO image card */}
            <div className="w-full flex justify-center items-start">
              <div className="w-full max-w-[580px] relative overflow-hidden rounded-[28px] [&_img]:!p-3 [&_img]:!object-cover [&_img]:!object-center">
                <CEOImageEffect
                  src={VISIONARY_DATA.image}
                  alt={VISIONARY_DATA.name}
                  name={VISIONARY_DATA.name}
                  role={VISIONARY_DATA.role}
                />
              </div>
            </div>

            {/* CEO information card - small gap below image */}
            <div className="mt-3 bg-white border border-[#E3EAF3] hover:border-[#086CE8]/60 rounded-3xl p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)] transition-all">
              <h3 className="text-3xl font-display font-bold text-[#0F172A]">
                {VISIONARY_DATA.name}
              </h3>

              <p className="text-[#086CE8] font-bold text-xs uppercase tracking-widest mt-1 mb-5">
                {VISIONARY_DATA.role} · {VISIONARY_DATA.company}
              </p>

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
      <section className="py-24 bg-[#F8FAFC] text-[#0F172A] text-center border-b border-[#E3EAF3] relative overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={6} />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold mb-14 text-[#0F172A]">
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
                className="border border-[#E3EAF3] p-8 rounded-2xl hover:border-[#086CE8] transition-all bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)] flex flex-col items-center text-center"
              >
                <div className="mb-5 text-white bg-[#086CE8] w-14 h-14 rounded-xl flex items-center justify-center shadow-md">
                  <item.icon size={28} />
                </div>
                <h3 className="text-[#0F172A] font-display font-bold text-xl mb-3">{item.title}</h3>
                <p className="text-[#64748B] leading-relaxed text-sm sm:text-base">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Process Steps & 9. Why Intrax (Before / After) */}
      <section id="why-intrax" className="py-24 bg-[#FFFFFF] text-[#0F172A] scroll-mt-24 relative overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={7} />
        <div className="max-w-5xl mx-auto px-4 space-y-12 mb-20 relative z-10">
          <div className="text-center">
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mb-4">
              Trust <span className="text-[#086CE8]">Intrax Solutions&apos;</span> Process
            </h2>
            <p className="text-[#475569] text-base sm:text-lg max-w-2xl mx-auto">
              In the first 90 days, we audit your unit economics and execute focused growth sprints—with{' '}
              <span className="text-[#086CE8] font-bold">zero bloated agency fluff</span>.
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
                className="bg-[#F8FAFC] border border-[#E3EAF3] hover:border-[#086CE8] rounded-2xl p-7 transition-all"
              >
                <span className="text-3xl font-display font-extrabold text-[#086CE8] block mb-3 tabular-nums">
                  {step.num}
                </span>
                <p className="text-[#475569] text-sm sm:text-base leading-relaxed font-medium">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Partnership Card + Before / After */}
        <div className="max-w-4xl mx-auto px-4 text-center mb-14 relative z-10">
          <div className="bg-white border border-[#E3EAF3] p-8 sm:p-10 rounded-3xl shadow-[0_18px_48px_rgba(15,23,42,0.06)]">
            <div className="w-16 h-16 bg-[#086CE8] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-md">
              <Handshake className="text-white" size={32} />
            </div>
            <p className="text-[#475569] text-base leading-relaxed mb-4">
              Our partnership equips your brand with measurement infrastructure, disciplined ad buying, and conversion engineering designed to eliminate guesswork.
            </p>
            <p className="text-[#086CE8] font-display font-bold uppercase tracking-widest text-sm">
              A Win-Win Partnership Engineered For Compounding Growth
            </p>
          </div>
        </div>

        {/* Us vs. Them (Exposing Scammers / Overpromisers vs. Intrax Solutions Delivery) */}
        <div className="max-w-6xl mx-auto px-4 mt-20 mb-14 relative z-10">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#086CE8] block mb-3">
              Zero Empty Promises
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mb-3">
              Us <span className="text-[#086CE8]">vs.</span> Them
            </h2>
            <p className="text-[#475569] text-sm sm:text-base max-w-2xl mx-auto">
              Too many brands get burned by agencies that promise the world on a sales call, collect upfront retainers, miss deadlines, and disappear. Here is exactly how Intrax Solutions works differently.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Them */}
            <div className="bg-[#FFF5F5] p-6 sm:p-8 rounded-2xl border border-[#E5484D]/25 shadow-sm">
              <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E5484D]/20">
                <h3 className="text-xl sm:text-2xl font-display font-bold text-[#991B1B]">
                  Empty-Promise Agencies &amp; Scammers
                </h3>
                <span className="text-xs font-bold uppercase tracking-wider text-[#E5484D]">
                  What to Avoid
                </span>
              </div>
              <ul className="space-y-4 text-sm sm:text-base">
                {[
                  {
                    title: 'Overpromise on Calls, Under-Deliver After Payment',
                    detail: 'Sell big guarantees to lock your retainer, then hand off copy-paste templates with zero execution.',
                  },
                  {
                    title: 'Missed Deadlines & Zero Communication',
                    detail: 'Take weeks to reply, skip scheduled reviews, and vanish whenever performance drops.',
                  },
                  {
                    title: 'Locked Ad Accounts & Hidden Assets',
                    detail: 'Host campaigns inside agency-owned accounts so you lose your pixel data if you leave.',
                  },
                  {
                    title: 'Inflated Vanity Reports',
                    detail: 'Hide weak margins behind impressions and clicks instead of tracking net ROAS and real revenue.',
                  },
                  {
                    title: 'No Team Involvement Post-Onboarding',
                    detail: 'Assign unvetted juniors with no dedicated hours or structured weekly sprint accountability.',
                  },
                ].map((row, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <XCircle size={19} className="text-[#E5484D] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-display font-bold text-[#0F172A] text-sm sm:text-base">
                        {row.title}
                      </p>
                      <p className="text-xs sm:text-sm text-[#64748B] mt-0.5 leading-relaxed">
                        {row.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Us */}
            <div className="bg-[#F0F6FF] p-6 sm:p-8 rounded-2xl border-2 border-[#086CE8] shadow-[0_18px_48px_rgba(8,108,232,0.12)]">
              <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#086CE8]/20">
                <h3 className="text-xl sm:text-2xl font-display font-bold text-[#0F172A]">
                  Intrax Solutions Team
                </h3>
                <span className="text-xs font-bold uppercase tracking-wider text-[#086CE8]">
                  Our Commitment
                </span>
              </div>
              <ul className="space-y-4 text-sm sm:text-base">
                {[
                  {
                    title: '100% Milestone-Backed Delivery',
                    detail: 'Every storefront build, creative sprint, and ad campaign is scoped in clear written milestones delivered on schedule.',
                  },
                  {
                    title: 'Dedicated Team Hours & Direct Access',
                    detail: 'Work closely with our engineers, strategists, and media buyers through regular WhatsApp/Slack updates and weekly calls.',
                  },
                  {
                    title: 'Full Ownership of Every Asset & Pixel',
                    detail: 'Your Shopify store, domains, creatives, and Meta/Google ad accounts stay 100% under your name from day one.',
                  },
                  {
                    title: 'Real Revenue & Contribution Margin KPIs',
                    detail: 'Transparent dashboards measuring CAC, MER, and net profit so every dollar of ad spend is accountable.',
                  },
                  {
                    title: 'Long-Term Hands-On Execution',
                    detail: 'We stay actively embedded with your team through launch, testing, and scaling—never disappearing after kickoff.',
                  },
                ].map((row, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2 size={19} className="text-[#086CE8] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-display font-bold text-[#0F172A] text-sm sm:text-base">
                        {row.title}
                      </p>
                      <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">
                        {row.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
          <div className="bg-[#F8FAFC] p-8 rounded-2xl border border-[#E3EAF3]">
            <h3 className="text-2xl font-display font-bold mb-6 text-[#64748B]">
              Before Intrax Solutions
            </h3>
            <ul className="space-y-3.5 text-sm sm:text-base">
              {[
                'Stagnant revenue plateaus and inconsistent ad results',
                'Rising cost per acquisition with declining ROAS',
                'Unstructured creative testing without data feedback',
                'Slow storefronts with leaky checkout flows',
                'Fragmented attribution and unclear reporting',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[#64748B]">
                  <span className="w-2 h-2 rounded-full bg-slate-400 mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#F0F6FF] p-8 rounded-2xl border-2 border-[#086CE8] shadow-[0_16px_42px_rgba(8,108,232,0.1)]">
            <h3 className="text-2xl font-display font-bold mb-6 text-[#0F172A]">
              With Intrax Solutions
            </h3>
            <ul className="space-y-3.5 text-sm sm:text-base">
              {[
                'Clear roadmaps to predictable multi-channel growth',
                'Systematic creative pipelines aligned with unit economics',
                'Conversion-engineered storefronts built for speed',
                'Transparent metrics tracking CAC, MER, and contribution profit',
                'Server-side attribution engineered for modern privacy',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[#0F172A] font-medium">
                  <Check size={18} className="text-[#086CE8] mt-1 shrink-0" />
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