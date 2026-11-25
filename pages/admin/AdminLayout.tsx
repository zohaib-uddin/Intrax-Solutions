import React, { useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Briefcase,
  Star,
  MessageSquare,
  ChevronDown,
  LogOut,
  ExternalLink,
  Menu,
  X,
  PlusCircle,
  List,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { BrandLogo } from '../../components/BrandLogo';

export const AdminLayout: React.FC = () => {
  const { isAuthenticated, isLoading, admin, logout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    caseStudies: true,
    portfolios: true,
    reviews: true,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#080D18] text-white flex flex-col items-center justify-center gap-4">
        <div className="w-9 h-9 border-2 border-[#086CE8]/30 border-t-[#0B8FF3] rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Restoring Admin Session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isExact = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-[#25344B]">
        <Link to="/admin" onClick={() => setMobileOpen(false)}>
          <BrandLogo variant="dark" size="sm" />
        </Link>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#0B8FF3] mt-3">
          Admin Control Center
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {/* Dashboard */}
        <Link
          to="/admin"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
            isExact('/admin')
              ? 'bg-[#086CE8] text-white shadow-lg'
              : 'text-slate-300 hover:bg-[#17243A] hover:text-white'
          }`}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </Link>

        {/* Case Studies Dropdown */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => toggleGroup('caseStudies')}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-[#17243A] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <TrendingUp size={18} className="text-[#0B8FF3]" />
              <span>Case Studies</span>
            </span>
            <ChevronDown
              size={15}
              className={`transition-transform ${openGroups.caseStudies ? 'rotate-180' : ''}`}
            />
          </button>
          {openGroups.caseStudies && (
            <div className="mt-1 ml-4 pl-3 border-l border-[#25344B] space-y-1">
              <Link
                to="/admin/case-studies"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isExact('/admin/case-studies')
                    ? 'bg-[#086CE8]/20 text-[#0B8FF3] border border-[#086CE8]/40'
                    : 'text-slate-400 hover:text-white hover:bg-[#17243A]'
                }`}
              >
                <List size={14} />
                <span>All Case Studies</span>
              </Link>
              <Link
                to="/admin/case-studies/new"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isExact('/admin/case-studies/new')
                    ? 'bg-[#086CE8]/20 text-[#0B8FF3] border border-[#086CE8]/40'
                    : 'text-slate-400 hover:text-white hover:bg-[#17243A]'
                }`}
              >
                <PlusCircle size={14} />
                <span>Add Case Study</span>
              </Link>
            </div>
          )}
        </div>

        {/* Portfolio Dropdown */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => toggleGroup('portfolios')}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-[#17243A] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Briefcase size={18} className="text-[#0B8FF3]" />
              <span>Portfolio</span>
            </span>
            <ChevronDown
              size={15}
              className={`transition-transform ${openGroups.portfolios ? 'rotate-180' : ''}`}
            />
          </button>
          {openGroups.portfolios && (
            <div className="mt-1 ml-4 pl-3 border-l border-[#25344B] space-y-1">
              <Link
                to="/admin/portfolios"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isExact('/admin/portfolios')
                    ? 'bg-[#086CE8]/20 text-[#0B8FF3] border border-[#086CE8]/40'
                    : 'text-slate-400 hover:text-white hover:bg-[#17243A]'
                }`}
              >
                <List size={14} />
                <span>All Portfolios</span>
              </Link>
              <Link
                to="/admin/portfolios/new"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isExact('/admin/portfolios/new')
                    ? 'bg-[#086CE8]/20 text-[#0B8FF3] border border-[#086CE8]/40'
                    : 'text-slate-400 hover:text-white hover:bg-[#17243A]'
                }`}
              >
                <PlusCircle size={14} />
                <span>Add Portfolio</span>
              </Link>
            </div>
          )}
        </div>

        {/* Reviews Dropdown */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => toggleGroup('reviews')}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-[#17243A] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Star size={18} className="text-[#0B8FF3]" />
              <span>Reviews</span>
            </span>
            <ChevronDown
              size={15}
              className={`transition-transform ${openGroups.reviews ? 'rotate-180' : ''}`}
            />
          </button>
          {openGroups.reviews && (
            <div className="mt-1 ml-4 pl-3 border-l border-[#25344B] space-y-1">
              <Link
                to="/admin/reviews"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isExact('/admin/reviews')
                    ? 'bg-[#086CE8]/20 text-[#0B8FF3] border border-[#086CE8]/40'
                    : 'text-slate-400 hover:text-white hover:bg-[#17243A]'
                }`}
              >
                <List size={14} />
                <span>All Reviews</span>
              </Link>
              <Link
                to="/admin/reviews/new"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isExact('/admin/reviews/new')
                    ? 'bg-[#086CE8]/20 text-[#0B8FF3] border border-[#086CE8]/40'
                    : 'text-slate-400 hover:text-white hover:bg-[#17243A]'
                }`}
              >
                <PlusCircle size={14} />
                <span>Add Review</span>
              </Link>
            </div>
          )}
        </div>

        {/* Messages */}
        <Link
          to="/admin/messages"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
            isExact('/admin/messages')
              ? 'bg-[#086CE8] text-white shadow-lg'
              : 'text-slate-300 hover:bg-[#17243A] hover:text-white'
          }`}
        >
          <MessageSquare size={18} />
          <span>Messages</span>
        </Link>
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-[#25344B] space-y-2">
        <div className="px-3 py-2 rounded-xl bg-[#080D18] border border-[#25344B]">
          <p className="text-xs font-bold text-white truncate">{admin?.name || 'Administrator'}</p>
          <p className="text-[11px] text-slate-400 truncate">{admin?.email}</p>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#17243A] hover:bg-[#086CE8] text-xs font-bold text-slate-200 hover:text-white transition-colors"
        >
          <ExternalLink size={14} />
          <span>View Live Website</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-[#25344B] hover:border-[#E5484D] hover:bg-[#E5484D]/15 text-xs font-bold text-slate-300 hover:text-[#E5484D] transition-colors cursor-pointer"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080D18] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 shrink-0 flex-col bg-[#0D1524] border-r border-[#25344B] fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0D1524] border-r border-[#25344B] h-full z-10 flex flex-col">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-[#111C2E] text-slate-300"
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-72 min-w-0 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3.5 bg-[#0D1524] border-b border-[#25344B] sticky top-0 z-20">
          <BrandLogo variant="dark" size="sm" />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg bg-[#111C2E] border border-[#25344B] text-[#0B8FF3]"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
