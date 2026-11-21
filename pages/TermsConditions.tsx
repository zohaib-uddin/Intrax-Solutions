import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import { ArrowLeft } from 'lucide-react';

export const TermsConditions: React.FC = () => {
  return (
    <div className="bg-[#080D18] min-h-screen text-white font-sans">
      <section className="relative pt-24 pb-16 border-b border-[#25344B] overflow-hidden">
        <AnimatedSectionBg mode="ambient" seed={2} />
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#0B8FF3] transition-colors mb-6"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-white mb-3 uppercase tracking-tight">
            Intrax Solutions <span className="text-[#0B8FF3]">Terms &amp; Conditions</span>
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
            <p className="text-[#64748B] mb-5">
              The words of which the initial letter is capitalized have meanings defined under the following conditions.
            </p>
            <ul className="list-disc pl-6 space-y-2.5 text-[#64748B]">
              <li>
                <strong className="text-[#10213B]">Company:</strong> refers to Intrax Solutions.
              </li>
              <li>
                <strong className="text-[#10213B]">Device:</strong> means any device that can access the Service such as a computer, smartphone, or tablet.
              </li>
              <li>
                <strong className="text-[#10213B]">Service:</strong> refers to the Website and associated agency advisory resources.
              </li>
              <li>
                <strong className="text-[#10213B]">Website:</strong> refers to Intrax Solutions, accessible from{' '}
                <a href="https://intrexsolutions.com" className="text-[#086CE8] font-semibold hover:underline">
                  https://intrexsolutions.com
                </a>
              </li>
            </ul>
          </div>

          <div className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl p-8 space-y-4">
            <h2 className="text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight">
              Acknowledgment &amp; Service Terms
            </h2>
            <p className="text-[#64748B]">
              These Terms and Conditions govern your access to and use of Intrax Solutions&apos; website. By accessing or submitting inquiries through this website, you agree to be bound by these Terms.
            </p>
            <p className="text-[#64748B]">
              All branding assets, case study summaries, visual systems, and proprietary copy published on this site belong to Intrax Solutions and may not be redistributed without prior written authorization.
            </p>
          </div>

          <div className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl p-8 space-y-4">
            <h2 className="text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight">
              Limitation of Liability
            </h2>
            <p className="text-[#64748B]">
              To the maximum extent permitted by applicable law, Intrax Solutions shall not be liable for any indirect, incidental, special, or consequential damages arising out of or in connection with the use of this informational website.
            </p>
          </div>

          <div className="bg-[#F5F8FC] border border-[#E3EAF3] rounded-2xl p-8">
            <h2 className="text-2xl font-display font-bold text-[#086CE8] uppercase tracking-tight mb-4">
              Contact Us
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[#64748B]">
              <li>
                By email:{' '}
                <a href="mailto:contact@intrexsolutions.com" className="text-[#086CE8] font-bold hover:underline">
                  contact@intrexsolutions.com
                </a>
              </li>
              <li>
                By visiting:{' '}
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
