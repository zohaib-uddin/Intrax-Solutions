import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { ArrowLeft } from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="bg-[#080D18] min-h-screen text-white font-sans">
      <section className="relative pt-24 pb-16 border-b border-[#25344B] overflow-hidden">
        <AnimatedSectionBg mode="ambient" seed={1} />
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#0B8FF3] transition-colors mb-6"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-white mb-3 uppercase tracking-tight">
            Intrax Solutions <span className="text-[#0B8FF3]">Privacy Policy</span>
          </h1>
          <p className="text-slate-400 font-semibold text-sm">Last updated: February 27, 2026</p>
        </div>
      </section>

      <section className="bg-[#FFFFFF] text-[#10213B] py-16">
        <div className="max-w-4xl mx-auto px-4 space-y-10 text-base leading-relaxed">
          <div className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl p-8">
            <h2 className="text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              Interpretation and Definitions
            </h2>
            <h3 className="text-lg font-display font-bold text-[#10213B] mb-2">Interpretation</h3>
            <p className="text-[#64748B] mb-6">
              The words of which the initial letter is capitalized have meanings defined under the following conditions. The following definitions shall have the same meaning regardless of whether they appear in singular or in plural.
            </p>
            <h3 className="text-lg font-display font-bold text-[#10213B] mb-3">Definitions</h3>
            <ul className="list-disc pl-6 space-y-2.5 text-[#64748B]">
              <li>
                <strong className="text-[#10213B]">Company:</strong> (referred to as either &quot;the Company&quot;, &quot;We&quot;, &quot;Us&quot; or &quot;Our&quot;) refers to Intrax Solutions.
              </li>
              <li>
                <strong className="text-[#10213B]">Cookies:</strong> small files placed on Your computer or mobile device containing browsing preferences and session details.
              </li>
              <li>
                <strong className="text-[#10213B]">Service:</strong> refers to the Website and digital consulting offerings provided by Intrax Solutions.
              </li>
              <li>
                <strong className="text-[#10213B]">Website:</strong> refers to Intrax Solutions, accessible from{' '}
                <a href="https://intrexsolutions.com" className="text-[#086CE8] font-semibold hover:underline">
                  https://intrexsolutions.com
                </a>
              </li>
              <li>
                <strong className="text-[#10213B]">You:</strong> means the individual accessing or using the Service, or the organization on behalf of which such individual is accessing or using the Service.
              </li>
            </ul>
          </div>

          <div className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl p-8">
            <h2 className="text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              Collecting and Using Your Personal Data
            </h2>
            <h3 className="text-lg font-display font-bold text-[#10213B] mb-2">Personal Data</h3>
            <p className="text-[#64748B] mb-4">
              While using Our Service or submitting a consultation request, We may ask You to provide certain personally identifiable information including:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-[#64748B] mb-6">
              <li>Email address</li>
              <li>Full name</li>
              <li>Phone number</li>
              <li>Usage &amp; diagnostic analytics data</li>
            </ul>
            <h3 className="text-lg font-display font-bold text-[#10213B] mb-2">Use of Personal Data</h3>
            <p className="text-[#64748B]">
              Intrax Solutions uses submitted contact and usage information strictly to respond to business inquiries, coordinate scheduled discovery calls, improve service reliability, and fulfill agreed project engagements.
            </p>
          </div>

          <div className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl p-8">
            <h2 className="text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              Contact Us
            </h2>
            <p className="text-[#64748B] mb-4">
              If you have any questions about this Privacy Policy, you can contact Intrax Solutions:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-[#64748B]">
              <li>
                By email:{' '}
                <a href="mailto:contact@intrexsolutions.com" className="text-[#086CE8] font-bold hover:underline">
                  contact@intrexsolutions.com
                </a>
              </li>
              <li>
                By visiting our contact page:{' '}
                <Link to="/contact" className="text-[#086CE8] font-bold hover:underline">
                  /contact
                </Link>
              </li>
              <li>
                By phone / WhatsApp:{' '}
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
