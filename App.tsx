import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { CaseStudies } from './pages/CaseStudies';
import { Testimonials } from './pages/Testimonials';
import { Visionary } from './pages/Visionary';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { TermsConditions } from './pages/TermsConditions';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminCaseStudies } from './pages/admin/AdminCaseStudies';
import { AdminPortfolios } from './pages/admin/AdminPortfolios';
import { AdminReviews } from './pages/admin/AdminReviews';
import { AdminMessages } from './pages/admin/AdminMessages';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
      return;
    }

    if (pathname.startsWith('/about/') || pathname.startsWith('/portfolio/')) {
      const sectionId = pathname.split('/').pop();
      if (sectionId) {
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 150);
        return;
      }
    }

    if (pathname === '/portfolio') {
      setTimeout(() => {
        const element = document.getElementById('portfolio');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
      return;
    }

    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  return null;
};

const PublicPage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Layout>{children}</Layout>
);

const App: React.FC = () => {
  return (
    <AdminAuthProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Admin Routes (Dedicated Admin Shell) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="case-studies" element={<AdminCaseStudies />} />
            <Route path="case-studies/new" element={<AdminCaseStudies />} />
            <Route path="portfolios" element={<AdminPortfolios />} />
            <Route path="portfolios/new" element={<AdminPortfolios />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="reviews/new" element={<AdminReviews />} />
            <Route path="messages" element={<AdminMessages />} />
          </Route>

          {/* Public Routes */}
          <Route path="/" element={<PublicPage><Home /></PublicPage>} />
          <Route path="/case-studies" element={<PublicPage><CaseStudies /></PublicPage>} />
          <Route path="/portfolio" element={<PublicPage><CaseStudies scrollToSection="portfolio" /></PublicPage>} />
          <Route path="/portfolio/:section" element={<PublicPage><CaseStudies /></PublicPage>} />
          <Route path="/testimonials" element={<PublicPage><Testimonials /></PublicPage>} />
          <Route path="/visionary" element={<PublicPage><Visionary /></PublicPage>} />
          <Route path="/about" element={<PublicPage><About /></PublicPage>} />
          <Route path="/about/:section" element={<PublicPage><About /></PublicPage>} />
          <Route path="/contact" element={<PublicPage><Contact /></PublicPage>} />
          <Route path="/privacy-policy" element={<PublicPage><PrivacyPolicy /></PublicPage>} />
          <Route path="/terms-conditions" element={<PublicPage><TermsConditions /></PublicPage>} />
          <Route path="*" element={<PublicPage><Home /></PublicPage>} />
        </Routes>
      </Router>
    </AdminAuthProvider>
  );
};

export default App;