import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Linkedin, Send, MapPin, Phone, Mail, ArrowRight, Check } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="bg-[#FFFFFF] text-[#0F172A] pt-20 pb-10 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-14 mb-16">
          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/" className="inline-block focus:outline-none">
              <BrandLogo variant="light" size="lg" />
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              We work with a passion of taking challenges and creating new horizons in digital engineering &amp; performance marketing.
            </p>
            <div className="flex space-x-3">
              <a
                href="https://www.instagram.com/faizanaliforex"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 bg-[#F8FAFC] border border-slate-200 text-slate-700 hover:border-[#086CE8] hover:bg-[#086CE8] hover:text-white"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://www.linkedin.com/in/faizanalifx/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 bg-[#F8FAFC] border border-slate-200 text-slate-700 hover:border-[#086CE8] hover:bg-[#086CE8] hover:text-white"
              >
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-xs font-display font-extrabold mb-6 text-[#0F172A] uppercase tracking-widest">
              Quick Links
            </h3>
            <ul className="space-y-3.5 text-sm text-slate-700 font-medium">
              <li>
                <Link to="/case-studies" className="hover:text-[#086CE8] transition-colors inline-flex items-center group">
                  <ArrowRight size={14} className="mr-2 text-[#086CE8] group-hover:translate-x-1 transition-transform" />
                  Case Studies
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-[#086CE8] transition-colors inline-flex items-center group">
                  <ArrowRight size={14} className="mr-2 text-[#086CE8] group-hover:translate-x-1 transition-transform" />
                  Portfolio
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="hover:text-[#086CE8] transition-colors inline-flex items-center group">
                  <ArrowRight size={14} className="mr-2 text-[#086CE8] group-hover:translate-x-1 transition-transform" />
                  Testimonials
                </Link>
              </li>
              <li>
                <Link to="/visionary" className="hover:text-[#086CE8] transition-colors inline-flex items-center group">
                  <ArrowRight size={14} className="mr-2 text-[#086CE8] group-hover:translate-x-1 transition-transform" />
                  Meet the Visionary
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#086CE8] transition-colors inline-flex items-center group">
                  <ArrowRight size={14} className="mr-2 text-[#086CE8] group-hover:translate-x-1 transition-transform" />
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-conditions" className="hover:text-[#086CE8] transition-colors inline-flex items-center group">
                  <ArrowRight size={14} className="mr-2 text-[#086CE8] group-hover:translate-x-1 transition-transform" />
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/about/why-intrax" className="hover:text-[#086CE8] transition-colors inline-flex items-center group">
                  <ArrowRight size={14} className="mr-2 text-[#086CE8] group-hover:translate-x-1 transition-transform" />
                  Why Choose Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h3 className="text-xs font-display font-extrabold mb-6 text-[#0F172A] uppercase tracking-widest">
              Newsletter
            </h3>
            <p className="text-sm text-slate-600 mb-5 leading-relaxed">
              Sign up for our latest growth insights, conversion frameworks, and digital marketing briefings.
            </p>
            <form onSubmit={handleSubscribe} className="relative group">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                aria-label="Email Address"
                required
                className="w-full bg-[#F8FAFC] border border-slate-200 text-[#0F172A] px-4 py-3.5 rounded-full focus:outline-none focus:border-[#086CE8] focus:bg-white text-sm transition-all pr-14 placeholder-slate-400"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#086CE8] rounded-full flex items-center justify-center hover:bg-[#0B8FF3] text-white transition-colors shadow-md cursor-pointer"
              >
                {subscribed ? <Check size={17} /> : <Send size={16} />}
              </button>
            </form>
            {subscribed && (
              <p className="text-xs font-semibold text-[#16A36A] mt-2.5">
                Subscribed to Intrax Solutions briefings.
              </p>
            )}
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="text-xs font-display font-extrabold mb-6 text-[#0F172A] uppercase tracking-widest">
              Contact
            </h3>
            <ul className="space-y-4 text-sm text-slate-700">
              <li className="flex items-start space-x-3.5 group">
                <div className="w-9 h-9 rounded-full bg-[#F0F6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 group-hover:bg-[#086CE8] group-hover:border-[#086CE8] transition-colors">
                  <Phone size={15} className="text-[#086CE8] group-hover:text-white" />
                </div>
                <a
                  href="https://wa.me/923126109121"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 font-semibold text-[#0F172A] group-hover:text-[#086CE8] transition-colors"
                >
                  +92312-6109121
                </a>
              </li>
              <li className="flex items-start space-x-3.5 group">
                <div className="w-9 h-9 rounded-full bg-[#F0F6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 group-hover:bg-[#086CE8] group-hover:border-[#086CE8] transition-colors">
                  <Mail size={15} className="text-[#086CE8] group-hover:text-white" />
                </div>
                <a
                  href="mailto:contact@intrexsolutions.com"
                  className="mt-1.5 font-semibold text-[#0F172A] group-hover:text-[#086CE8] transition-colors break-all"
                >
                  contact@intrexsolutions.com
                </a>
              </li>
              <li className="flex items-start space-x-3.5 group">
                <div className="w-9 h-9 rounded-full bg-[#F0F6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 group-hover:bg-[#086CE8] group-hover:border-[#086CE8] transition-colors">
                  <MapPin size={15} className="text-[#086CE8] group-hover:text-white" />
                </div>
                <span className="mt-1 font-medium text-slate-600 leading-relaxed">
                  222 Broadway, New York, NY 10038, United States
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 text-xs text-slate-500">
          <div className="max-w-3xl text-left">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#086CE8] mb-2">
              Intrax Solutions · Top E-Commerce &amp; Performance Marketing Agency
            </h4>
            <p className="text-xs leading-relaxed text-slate-500">
              Intrax Solutions (intrexsolutions.com) is a technology-driven digital marketing, Shopify &amp; WordPress engineering, and paid media scaling agency dedicated to helping ambitious e-commerce and B2B brands achieve compounding growth globally.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end shrink-0">
            <p className="font-semibold text-slate-700">
              &copy; {new Date().getFullYear()} Intrax Solutions. All Rights Reserved.
            </p>
            <div className="flex space-x-6 mt-3 font-semibold text-slate-600">
              <Link to="/privacy-policy" className="hover:text-[#086CE8] transition-colors">
                Privacy
              </Link>
              <Link to="/terms-conditions" className="hover:text-[#086CE8] transition-colors">
                Terms
              </Link>
              <Link to="/admin" className="hover:text-[#086CE8] transition-colors text-slate-400">
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};