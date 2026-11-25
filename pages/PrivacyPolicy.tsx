import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { ArrowLeft } from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#0F172A] font-sans overflow-x-hidden">
      {/* Header */}
      <section className="relative pt-20 sm:pt-24 pb-16 bg-[#FFFFFF] border-b border-[#E3EAF3] overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={1} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#64748B] hover:text-[#086CE8] transition-colors mb-6"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
          <p className="text-[#086CE8] text-xs font-bold uppercase tracking-[0.2em] mb-3">
            Legal &amp; Compliance
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold text-[#0F172A] mb-3 uppercase tracking-tight">
            Intrax Solutions <span className="text-[#086CE8]">Privacy Policy</span>
          </h1>
          <p className="text-[#64748B] font-semibold text-sm">
            Effective Date: February 27, 2026 · Last Updated: November 2026
          </p>
        </div>
      </section>

      {/* Core Sections Part 1 */}
      <section className="relative bg-[#F8FAFC] text-[#0F172A] py-16 border-b border-[#E3EAF3] overflow-hidden">
        <AnimatedSectionBg mode="light-ambient" seed={2} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 text-sm sm:text-base leading-relaxed relative z-10">
          <div className="bg-white/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              1. Interpretation and Definitions
            </h2>
            <p className="text-[#475569] mb-5">
              Intrax Solutions respects your privacy and is committed to protecting the personal, commercial, and technical data entrusted to us when you browse our website, schedule discovery sessions, or partner with our engineering and performance marketing teams.
            </p>
            <ul className="list-disc pl-6 space-y-2.5 text-[#475569]">
              <li>
                <strong className="text-[#0F172A]">Company:</strong> refers to Intrax Solutions, operating digitally via{' '}
                <a href="https://intrexsolutions.com" className="text-[#086CE8] font-semibold hover:underline">
                  intrexsolutions.com
                </a>
                .
              </li>
              <li>
                <strong className="text-[#0F172A]">Personal Data:</strong> any information relating to an identified or identifiable individual or authorized brand representative.
              </li>
              <li>
                <strong className="text-[#0F172A]">Client Account Telemetry:</strong> analytics, conversion metrics, and campaign diagnostics shared strictly under client authorization during audits or active engagements.
              </li>
              <li>
                <strong className="text-[#0F172A]">Cookies &amp; Usage Data:</strong> technical session signals such as browser type, screen viewport, referral pages, and interaction timestamps collected automatically to maintain site reliability.
              </li>
              <li>
                <strong className="text-[#0F172A]">Service:</strong> encompasses all digital consultation, Shopify &amp; WordPress web engineering, branding, SEO, and paid media services delivered by Intrax Solutions.
              </li>
            </ul>
          </div>

          <div className="bg-white/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              2. Information We Collect
            </h2>
            <h3 className="text-base sm:text-lg font-display font-bold text-[#0F172A] mb-2">
              A. Information You Directly Provide
            </h3>
            <p className="text-[#475569] mb-4">
              When you fill out our contact inquiry form, subscribe to agency briefings, or book a strategy consultation via Calendly, we may collect:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-[#475569] mb-6">
              <li>Full name and professional title</li>
              <li>Business or personal email address</li>
              <li>Phone number / WhatsApp contact number</li>
              <li>Storefront URL, project objectives, monthly revenue tier, and campaign goals</li>
            </ul>

            <h3 className="text-base sm:text-lg font-display font-bold text-[#0F172A] mb-2">
              B. Technical &amp; Diagnostic Information
            </h3>
            <p className="text-[#475569]">
              Our servers automatically log standard diagnostic signals including anonymized IP routing, device category, operating system, page navigation sequence, and error telemetry solely to safeguard platform uptime and prevent automated abuse.
            </p>
          </div>

          <div className="bg-white/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              3. How We Use &amp; Safeguard Your Data
            </h2>
            <ul className="list-disc pl-6 space-y-2.5 text-[#475569]">
              <li>
                <strong className="text-[#0F172A]">Inquiry Response &amp; Audits:</strong> Preparing bespoke storefront reviews, advertising audits, and written proposals requested by you.
              </li>
              <li>
                <strong className="text-[#0F172A]">Service Execution:</strong> Configuring ad pixels, server-side attribution APIs, CRM webhooks, and storefront builds strictly within scopes approved by your organization.
              </li>
              <li>
                <strong className="text-[#0F172A]">Zero Data Resale Guarantee:</strong> Intrax Solutions never sells, rents, or trades client contact records or proprietary store metrics to third-party data brokers.
              </li>
              <li>
                <strong className="text-[#0F172A]">Security Controls:</strong> Inquiry records are stored over TLS-encrypted channels in access-restricted PostgreSQL infrastructure with role-based administrative authentication.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Core Sections Part 2 */}
      <section className="relative bg-[#FFFFFF] text-[#0F172A] py-16 overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={4} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 text-sm sm:text-base leading-relaxed relative z-10">
          <div className="bg-[#F8FAFC]/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              4. Advertising Platforms &amp; Attribution Compliance
            </h2>
            <p className="text-[#475569] mb-4">
              When engaged for paid media scaling across Meta (Facebook/Instagram), TikTok, Google Ads, Snapchat, or YouTube, Intrax Solutions implements server-side conversion APIs and consent-aware event tracking in accordance with applicable platform policies and regional privacy statutes.
            </p>
            <p className="text-[#475569]">
              Client ad accounts, Shopify stores, and analytics properties remain the sole legal property of the client at all times; Intrax Solutions operates exclusively via delegated partner permissions.
            </p>
          </div>

          <div className="bg-[#F8FAFC]/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              5. Data Retention &amp; Your Privacy Rights
            </h2>
            <p className="text-[#475569] mb-4">
              We retain contact submissions and project correspondence only for as long as necessary to fulfill active advisory relationships or meet statutory accounting obligations. Depending on your jurisdiction (including GDPR and CCPA protections), you have the right to:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-[#475569]">
              <li>Request a copy of the personal contact data we hold about you</li>
              <li>Request immediate correction or complete erasure of your contact record</li>
              <li>Withdraw consent for marketing newsletters or consultation follow-ups at any time</li>
              <li>Revoke delegated agency platform permissions upon notice</li>
            </ul>
          </div>

          <div className="bg-[#F8FAFC]/95 border border-[#E3EAF3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              6. Third-Party Services &amp; Policy Updates
            </h2>
            <p className="text-[#475569] mb-4">
              Our site embeds scheduling functionality provided by Calendly and provides direct outbound links to WhatsApp, Instagram, and LinkedIn. Interactions on external platforms are governed by their respective privacy policies. Our services are intended strictly for business professionals and adults aged 18 or older.
            </p>
            <p className="text-[#475569]">
              We may revise this Privacy Policy periodically to reflect updated security controls or legal standards; updates take effect immediately upon posting to this page.
            </p>
          </div>

          <div className="bg-[#F0F6FF] border border-[#086CE8]/30 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              7. Contact Our Privacy Team
            </h2>
            <p className="text-[#334155] mb-4">
              For any privacy inquiry, data access request, or removal notice, please reach out directly:
            </p>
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
                WhatsApp / Direct Line:{' '}
                <a
                  href="https://wa.me/923126109121"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#086CE8] font-bold hover:underline"
                >
                  +92312-6109121
                </a>
              </li>
              <li>Office Address: 222 Broadway, New York, NY 10038, United States</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
