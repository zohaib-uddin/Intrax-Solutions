import React from 'react';

interface LegalPageProps {
  title: string;
}

export const LegalPage: React.FC<LegalPageProps> = ({ title }) => {
  return (
    <div className="bg-[#FFFFFF] text-[#10213B] py-24 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-display font-bold mb-8 text-[#10213B] border-b border-[#E3EAF3] pb-4">
          {title}
        </h1>
        <div className="text-[#64748B] space-y-4 leading-relaxed">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          <h3 className="text-lg font-display font-bold text-[#10213B]">1. Introduction</h3>
          <p>
            Welcome to Intrax Solutions. These {title} govern your use of our website and digital consulting services.
          </p>
          <h3 className="text-lg font-display font-bold text-[#10213B]">2. Use of Services</h3>
          <p>
            You agree to use our website strictly for lawful commercial inquiries and authorized engagements.
          </p>
          <h3 className="text-lg font-display font-bold text-[#10213B]">3. Intellectual Property</h3>
          <p>
            All text, case metrics, graphics, and brand marks on this website are the intellectual property of Intrax Solutions.
          </p>
        </div>
      </div>
    </div>
  );
};