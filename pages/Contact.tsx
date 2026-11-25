import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/Button';
import { CalendlyEmbed } from '../components/CalendlyEmbed';
import { AnimatedSectionBg } from '../components/AnimatedSectionBg';
import {
  Clock,
  Video,
  Instagram,
  Linkedin,
  AlertCircle,
  CheckCircle,
  Send,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { submitContactMessage } from '../lib/api';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required.';
    else if (formData.fullName.length < 3) newErrors.fullName = 'Name must be at least 3 characters.';

    if (!formData.email.trim()) newErrors.email = 'Email address is required.';
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = 'Please enter a valid email address.';

    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required.';
    else if (!/^\+?[\d\s-]{7,}$/.test(formData.phone))
      newErrors.phone = 'Please enter a valid phone number.';

    if (!formData.subject.trim()) newErrors.subject = 'Subject is required.';
    if (!formData.message.trim()) newErrors.message = 'Message is required.';
    else if (formData.message.length < 10)
      newErrors.message = 'Message must be at least 10 characters.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (validate()) {
      setIsSubmitting(true);
      try {
        await submitContactMessage({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        });

        setIsSubmitted(true);
        setFormData({ fullName: '', email: '', phone: '', subject: '', message: '' });
        setTimeout(() => setIsSubmitted(false), 6000);
      } catch (err) {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Failed to send message. Please check your connection.'
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#0F172A] font-sans overflow-x-hidden relative">
      {/* Main Hero & Contact Grid Section */}
      <section className="pt-20 sm:pt-24 pb-20 relative overflow-hidden bg-[#FFFFFF] border-b border-[#E3EAF3]">
        <AnimatedSectionBg mode="light-ambient" seed={2} />

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10 mb-16">
          <p className="text-[#086CE8] font-bold text-xs uppercase tracking-[0.2em] mb-4">
            Get In Touch
          </p>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-extrabold text-[#0F172A] mb-6 leading-[1.03] tracking-tight">
            Contact Our
            <br />
            <span className="text-[#086CE8] italic">E-commerce</span>
            <br />
            Experts
          </h1>
          <p className="text-[#64748B] text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            Have a project in mind? We&apos;d love to hear from you. Send us a message and we&apos;ll get back to you within 24 hours.
          </p>
        </div>

        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* Left: Clean Contact Info List */}
            <div className="lg:col-span-5 space-y-6 pt-2">
              <div className="flex items-start space-x-4 pb-6 border-b border-[#E3EAF3]">
                <div className="w-11 h-11 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center text-[#086CE8] shrink-0">
                  <Mail size={20} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[11px] font-bold text-[#64748B] uppercase tracking-widest mb-1">
                    Email Us
                  </h2>
                  <a
                    href="mailto:contact@intrexsolutions.com"
                    className="text-base sm:text-lg font-display font-bold text-[#0F172A] hover:text-[#086CE8] transition-colors break-all"
                  >
                    contact@intrexsolutions.com
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-4 pb-6 border-b border-[#E3EAF3]">
                <div className="w-11 h-11 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center text-[#086CE8] shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <h2 className="text-[11px] font-bold text-[#64748B] uppercase tracking-widest mb-1">
                    Call Us
                  </h2>
                  <a
                    href="https://wa.me/923126109121"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base sm:text-lg font-display font-bold text-[#0F172A] hover:text-[#086CE8] transition-colors tabular-nums"
                  >
                    +92312-6109121
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-4 pb-6 border-b border-[#E3EAF3]">
                <div className="w-11 h-11 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center text-[#086CE8] shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h2 className="text-[11px] font-bold text-[#64748B] uppercase tracking-widest mb-1">
                    Visit Us
                  </h2>
                  <p className="text-base sm:text-lg font-display font-bold text-[#0F172A]">
                    222 Broadway, New York, NY 10038
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <h3 className="text-[11px] font-bold text-[#64748B] uppercase tracking-widest mb-4">
                  Follow Our Journey
                </h3>
                <div className="flex space-x-3">
                  <a
                    href="https://www.instagram.com/faizanaliforex"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-11 h-11 rounded-xl bg-white border border-[#E3EAF3] flex items-center justify-center text-[#0F172A] hover:text-white hover:bg-[#086CE8] hover:border-[#086CE8] transition-all shadow-sm"
                  >
                    <Instagram size={18} />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/faizanalifx/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-11 h-11 rounded-xl bg-white border border-[#E3EAF3] flex items-center justify-center text-[#0F172A] hover:text-white hover:bg-[#086CE8] hover:border-[#086CE8] transition-all shadow-sm"
                  >
                    <Linkedin size={18} />
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Elevated White Contact Form Card */}
            <div className="lg:col-span-7">
              <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-[0_24px_65px_rgba(15,23,42,0.08)] border border-[#E3EAF3]">
                <AnimatePresence mode="wait">
                  {isSubmitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="text-center py-12"
                    >
                      <div className="w-16 h-16 bg-[#16A36A] rounded-2xl flex items-center justify-center text-white mx-auto mb-5 shadow-lg">
                        <CheckCircle size={32} />
                      </div>
                      <h3 className="text-2xl font-display font-bold mb-3 text-[#0F172A]">
                        Message Sent Successfully
                      </h3>
                      <p className="text-[#64748B] font-medium max-w-md mx-auto">
                        Thank you for reaching out to Intrax Solutions. Our team will review your project inquiry and reply within 24 hours.
                      </p>
                      <Button
                        variant="black"
                        className="mt-7"
                        onClick={() => setIsSubmitted(false)}
                      >
                        Send Another Message
                      </Button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            Full Name
                          </label>
                          <input
                            type="text"
                            name="fullName"
                            placeholder="John Doe"
                            value={formData.fullName}
                            onChange={handleChange}
                            className={`w-full bg-[#F8FAFC] border ${
                              errors.fullName ? 'border-[#E5484D]' : 'border-[#E3EAF3]'
                            } rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#086CE8] focus:bg-white transition-all text-sm font-medium`}
                          />
                          {errors.fullName && (
                            <p className="text-[#E5484D] text-xs font-semibold">{errors.fullName}</p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            Email Address
                          </label>
                          <input
                            type="email"
                            name="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            className={`w-full bg-[#F8FAFC] border ${
                              errors.email ? 'border-[#E5484D]' : 'border-[#E3EAF3]'
                            } rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#086CE8] focus:bg-white transition-all text-sm font-medium`}
                          />
                          {errors.email && (
                            <p className="text-[#E5484D] text-xs font-semibold">{errors.email}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            placeholder="+1 (555) 000-0000"
                            value={formData.phone}
                            onChange={handleChange}
                            className={`w-full bg-[#F8FAFC] border ${
                              errors.phone ? 'border-[#E5484D]' : 'border-[#E3EAF3]'
                            } rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#086CE8] focus:bg-white transition-all text-sm font-medium`}
                          />
                          {errors.phone && (
                            <p className="text-[#E5484D] text-xs font-semibold">{errors.phone}</p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            Subject
                          </label>
                          <input
                            type="text"
                            name="subject"
                            placeholder="Project Inquiry"
                            value={formData.subject}
                            onChange={handleChange}
                            className={`w-full bg-[#F8FAFC] border ${
                              errors.subject ? 'border-[#E5484D]' : 'border-[#E3EAF3]'
                            } rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#086CE8] focus:bg-white transition-all text-sm font-medium`}
                          />
                          {errors.subject && (
                            <p className="text-[#E5484D] text-xs font-semibold">{errors.subject}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                          Your Message
                        </label>
                        <textarea
                          name="message"
                          rows={5}
                          placeholder="Tell us about your project..."
                          value={formData.message}
                          onChange={handleChange}
                          className={`w-full bg-[#F8FAFC] border ${
                            errors.message ? 'border-[#E5484D]' : 'border-[#E3EAF3]'
                          } rounded-2xl px-4 py-3.5 text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#086CE8] focus:bg-white transition-all text-sm font-medium resize-none`}
                        />
                        {errors.message && (
                          <p className="text-[#E5484D] text-xs font-semibold">{errors.message}</p>
                        )}
                      </div>

                      {submitError && (
                        <div className="p-4 bg-red-50 border border-[#E5484D]/30 rounded-xl flex items-center text-[#E5484D] text-sm font-semibold">
                          <AlertCircle size={16} className="mr-2 shrink-0" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      <Button
                        type="submit"
                        variant="black"
                        fullWidth
                        size="lg"
                        className="rounded-full"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <div className="flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" />
                            <span>Sending...</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <span>Send Message</span>
                            <Send size={16} className="ml-2" />
                          </div>
                        )}
                      </Button>
                    </form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Split Booking Section */}
      <section className="py-24 bg-[#F8FAFC] relative overflow-hidden">
        <AnimatedSectionBg mode="light-icons" seed={5} />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-[0_24px_70px_rgba(15,23,42,0.09)] border border-[#E3EAF3] bg-white">
            <div className="p-10 lg:p-14 flex flex-col justify-center bg-white border-b lg:border-b-0 lg:border-r border-[#E3EAF3]">
              <div className="w-10 h-0.5 bg-[#086CE8] mb-6" />
              <h2 className="text-4xl sm:text-5xl font-display font-extrabold leading-tight text-[#0F172A] mb-6">
                Ready to <span className="text-[#086CE8]">Scale?</span>
              </h2>
              <p className="text-[#475569] text-base sm:text-lg leading-relaxed mb-10">
                Book a free strategy session with our{' '}
                <span className="text-[#086CE8] font-semibold">Growth Specialists</span>. We&apos;ll audit your brand and show you exactly how to hit your targets.
              </p>

              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center text-[#086CE8]">
                    <Clock size={22} />
                  </div>
                  <div>
                    <span className="block font-display font-bold text-base text-[#0F172A]">
                      30 MINUTE SESSION
                    </span>
                    <span className="text-xs text-[#64748B] font-semibold uppercase tracking-wider">
                      Strategy Call
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-[#F0F6FF] border border-[#086CE8]/20 flex items-center justify-center text-[#086CE8]">
                    <Video size={22} />
                  </div>
                  <div>
                    <span className="block font-display font-bold text-base text-[#0F172A]">
                      VIDEO CONFERENCE
                    </span>
                    <span className="text-xs text-[#64748B] font-semibold uppercase tracking-wider">
                      Google Meet / Zoom
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#F0F6FF] p-4 sm:p-8 flex flex-col justify-center">
              <div className="text-center mb-5">
                <h3 className="font-display font-bold text-2xl text-[#0F172A]">SELECT A DATE</h3>
                <p className="text-xs text-[#086CE8] font-bold mt-1 uppercase tracking-widest">
                  Limited Slots Available
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-[#E3EAF3]">
                <CalendlyEmbed url="https://calendly.com/intraxmedia/30min" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};