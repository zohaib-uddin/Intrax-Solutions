import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, User, ShieldCheck, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { fetchAdminStatus } from '../../lib/api';
import { BrandLogo } from '../../components/BrandLogo';
import { Button } from '../../components/Button';

export const AdminLogin: React.FC = () => {
  const { isAuthenticated, isLoading, login, claim } = useAdminAuth();
  const navigate = useNavigate();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsClaim, setNeedsClaim] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    let mounted = true;
    fetchAdminStatus()
      .then((res) => {
        if (mounted) {
          setNeedsClaim(res.needsClaim);
        }
      })
      .catch(() => {
        if (mounted) setNeedsClaim(false);
      })
      .finally(() => {
        if (mounted) setCheckingStatus(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (needsClaim) {
      if (!name.trim()) {
        setError('Please enter your admin display name.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (needsClaim) {
        await claim(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D18] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, rgba(8, 108, 232, 0.25), transparent 60%)',
        }}
        aria-hidden="true"
      />

      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#0B8FF3] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Website</span>
          </Link>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#0B8FF3] px-2.5 py-1 rounded-md bg-[#111C2E] border border-[#25344B]">
            Admin Portal
          </span>
        </div>

        <div className="bg-[#111C2E] border border-[#25344B] rounded-3xl p-8 sm:p-10 shadow-2xl">
          <div className="mb-7">
            <BrandLogo variant="dark" size="md" />
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white mt-6 mb-2">
              {checkingStatus
                ? 'Verifying Access...'
                : needsClaim
                  ? 'Initialize Admin Access'
                  : 'Admin Sign In'}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              {needsClaim
                ? 'Set up the primary Intrax Solutions administrator credentials to manage case studies, portfolios, reviews, and messages.'
                : 'Sign in with your administrator credentials to manage Intrax Solutions website content.'}
            </p>
          </div>

          {checkingStatus ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-2 border-[#086CE8]/30 border-t-[#0B8FF3] rounded-full animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {needsClaim && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Administrator Name
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Faizan Ali"
                      className="w-full bg-[#080D18] border border-[#25344B] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#086CE8]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@intrexsolutions.com"
                    className="w-full bg-[#080D18] border border-[#25344B] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#086CE8]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-[#080D18] border border-[#25344B] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#086CE8]"
                  />
                </div>
              </div>

              {needsClaim && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <ShieldCheck
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full bg-[#080D18] border border-[#25344B] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#086CE8]"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-[#E5484D]/10 border border-[#E5484D]/40 text-[#E5484D] text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={submitting}
              >
                <span>
                  {submitting
                    ? 'Authenticating...'
                    : needsClaim
                      ? 'Create Admin & Continue'
                      : 'Sign In to Dashboard'}
                </span>
                {!submitting && <ArrowRight size={17} className="ml-2" />}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
