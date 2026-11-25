import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { ArrowLeft } from 'lucide-react';

export const TermsConditions: React.FC = () => {
  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#0F172A] font-sans overflow-x-hidden">
      {/* Header */}
      <section className="relative pt-20 sm:pt-24 pb-16 bg-[#FFFFFF] border-b border-[#E3EAF3] overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={2} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#64748B] hover:text-[#086CE8] transition-colors mb-6"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
          <p className="text-[#086CE8] text-xs font-bold uppercase tracking-[0.2em] mb-3">
            Service Agreement &amp; Standards
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mb-3 uppercase tracking-tight">
            Intrax Solutions <span className="text-[#086CE8]">Terms &amp; Conditions</span>
          </h1>
          <p className="text-[#64748B] font-semibold text-sm">
            Effective Date: February 27, 2026 · Last Updated: November 2026
          </p>
        </div>
      </section>

      {/* Part 1 */}
      <section className="relative bg-[#F8FAFC] text-[#0F172A] py-16 border-b border-[#E3EAF3] overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={3} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 text-sm sm:text-base leading-relaxed relative z-10">
          <div className="bg-white/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              1. Acceptance of Terms &amp; Definitions
            </h2>
            <p className="text-[#475569] mb-4">
              By accessing{' '}
              <a href="https://intrexsolutions.com" className="text-[#086CE8] font-semibold hover:underline">
                https://intrexsolutions.com
              </a>
              , submitting a project inquiry, booking a discovery session, or commissioning agency deliverables from Intrax Solutions, you agree to comply with and be bound by these Terms and Conditions.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-[#475569]">
              <li>
                <strong className="text-[#0F172A]">Agency / Company:</strong> Intrax Solutions, including its leadership, engineers, designers, and media buyers.
              </li>
              <li>
                <strong className="text-[#0F172A]">Client / User:</strong> any individual or legal business entity browsing our site or engaging Intrax Solutions for digital engineering or marketing work.
              </li>
              <li>
                <strong className="text-[#0F172A]">Deliverables:</strong> custom storefronts, Shopify/WordPress themes, ad creatives, strategic roadmaps, SEO audits, and campaign builds specified in an agreed Statement of Work (SOW).
              </li>
            </ul>
          </div>

          <div className="bg-white/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight">
              2. Scope of Services &amp; Transparent Delivery Commitments
            </h2>
            <p className="text-[#475569]">
              Intrax Solutions provides digital transformation services including Shopify &amp; WordPress development, Shopify Whitelabel store launches, Paid Social &amp; Performance Ads management, Search Engine Optimization (SEO), Brand Identity Design, and Social Media Management.
            </p>
            <p className="text-[#475569]">
              Every client project is governed by clear milestone schedules, documented deliverables, and weekly progress check-ins agreed upon prior to kickoff. Unlike agencies that rely on vague verbal assurances, Intrax Solutions commits strictly to written deliverable timelines and verifiable analytics reporting.
            </p>
          </div>

          <div className="bg-white/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight">
              3. Client Account Ownership &amp; Responsibilities
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[#475569]">
              <li>
                <strong className="text-[#0F172A]">Full Client Ownership:</strong> Clients retain 100% ownership of their domains, Shopify/WordPress stores, Meta Business Managers, Google Ads accounts, and customer databases.
              </li>
              <li>
                <strong className="text-[#0F172A]">Timely Approvals &amp; Assets:</strong> Delivery timelines rely on prompt client review of staging builds, creative assets, and delegated platform access.
              </li>
              <li>
                <strong className="text-[#0F172A]">Platform Policy Compliance:</strong> Clients agree that promoted products, claims, and landing pages comply with applicable advertising network rules and consumer protection laws.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Part 2 */}
      <section className="relative bg-[#FFFFFF] text-[#0F172A] py-16 overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={5} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 text-sm sm:text-base leading-relaxed relative z-10">
          <div className="bg-[#F8FAFC]/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight">
              4. Intellectual Property Rights
            </h2>
            <p className="text-[#475569]">
              Upon full settlement of agreed milestone fees, ownership of custom client deliverables transfers directly to the Client in accordance with the signed Statement of Work. Proprietary agency frameworks, code libraries, case studies, logos, and copy displayed on this website remain the intellectual property of Intrax Solutions and may not be duplicated without written permission.
            </p>
          </div>

          <div className="bg-[#F8FAFC]/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight">
              5. Billing, Ad Spend &amp; Confidentiality
            </h2>
            <p className="text-[#475569]">
              Agency service retainers and project milestone invoices are separate from third-party advertising budgets (Meta, Google, TikTok, Snapchat), which are billed directly to the client&apos;s payment method inside the client&apos;s own ad account. Both parties agree to maintain strict confidentiality regarding proprietary store revenue data, ad account telemetry, supplier terms, and unreleased creative strategies.
            </p>
          </div>

          <div className="bg-[#F8FAFC]/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight">
              6. Performance Disclaimers &amp; Limitation of Liability
            </h2>
            <p className="text-[#475569]">
              While Intrax Solutions applies battle-tested creative, conversion, and media-buying systems backed by real historical case studies, marketplace outcomes depend on external factors including product-market fit, pricing, inventory availability, and ad network auctions. To the fullest extent permitted by law, Intrax Solutions shall not be liable for indirect or consequential damages arising from third-party platform outages or website downtime beyond our control.
            </p>
          </div>

          <div className="bg-[#F0F6FF] border border-[#086CE8]/30 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              7. Contact &amp; Legal Inquiries
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[#334155]">
              <li>
                Email:{' '}
                <a href="mailto:contact@intrexsolutions.com" className="text-[#086CE8] font-bold hover:underline">
                  contact@intrexsolutions.com
                </a>
              </li>
              <li>
                Contact Page:{' '}
                <Link to="/contact" className="text-[#086CE8] font-bold hover:underline">
                  intrexsolutions.com/contact
                </Link>
              </li>
              <li>
                WhatsApp / Phone:{' '}
                <a
                  href="https://wa.me/923126109121"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#086CE8] font-bold hover:underline"
                >
                  +92312-6109121
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
