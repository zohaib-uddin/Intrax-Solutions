import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { BrandLogo } from './BrandLogo';
import { PORTFOLIO_BRANDS } from '../portfolioData';
import { fetchPortfolios } from '../lib/api';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMobileDropdown, setActiveMobileDropdown] = useState<string | null>(null);
  const [portfolioBrands, setPortfolioBrands] = useState<{ name: string; slug: string }[]>(
    PORTFOLIO_BRANDS.map((b) => ({
      name: b.name,
      slug: b.name.toLowerCase().replace(/\s+/g, '-'),
    }))
  );
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPortfolios()
      .then((rows) => {
        if (active && rows.length > 0) {
          setPortfolioBrands(rows.map((r) => ({ name: r.name, slug: r.slug })));
        }
      })
      .catch(() => {
        // Keep initial brand list on failure
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    setIsOpen(false);
    setActiveMobileDropdown(null);
  }, [location]);

  const navLinks = [
    { name: 'Home', path: '/' },
    {
      name: 'Portfolio',
      path: '/portfolio',
      dropdown: [
        {
          name: 'Case Studies',
          path: '/case-studies',
        },
        {
          name: 'Performance Marketing',
          path: '/portfolio',
          subDropdown: portfolioBrands.map((brand) => ({
            name: brand.name,
            path: `/portfolio/${brand.slug}`,
          })),
        },
      ],
    },
    {
      name: 'About Us',
      path: '/about',
      dropdown: [
        { name: 'Our Vision', path: '/about/our-vision' },
        { name: 'Our Domain', path: '/about/our-domain' },
        { name: 'Our Story', path: '/about/our-story' },
        { name: 'Meet the Visionary', path: '/visionary' },
        { name: 'Why Only Intrax', path: '/about/why-intrax' },
      ],
    },
  ];

  const handleMobileDropdownClick = (name: string) => {
    setActiveMobileDropdown(activeMobileDropdown === name ? null : name);
  };

  const isPathActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`) ||
      (path === '/portfolio' && location.pathname.startsWith('/case-studies'))
    );
  };

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-white/98 backdrop-blur-md border-slate-200 shadow-[0_8px_28px_rgba(15,23,42,0.06)] py-3'
          : 'bg-white/95 backdrop-blur-md border-slate-200/70 py-4'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="flex justify-between items-center gap-4 sm:gap-8">
          <Link to="/" className="shrink-0 group focus:outline-none">
            <BrandLogo variant="light" size="md" />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-8 ml-auto">
            {navLinks.map((link) => {
              const active = isPathActive(link.path);
              return (
                <div key={link.name} className="relative group">
                  {link.dropdown ? (
                    <>
                      <Link
                        to={link.path}
                        className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider whitespace-nowrap transition-colors duration-200 relative py-1 ${
                          active ? 'text-[#086CE8]' : 'text-[#0F172A] hover:text-[#086CE8]'
                        }`}
                      >
                        <span>{link.name}</span>
                        <ChevronDown
                          size={14}
                          className="group-hover:rotate-180 transition-transform duration-300"
                        />
                        <span
                          className={`absolute -bottom-0.5 left-0 h-0.5 bg-[#086CE8] transition-all duration-300 ${
                            active ? 'w-full' : 'w-0 group-hover:w-full'
                          }`}
                        />
                      </Link>

                      {/* Dropdown Menu */}
                      <div className="absolute top-full right-0 pt-3 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 z-50">
                        <div className="bg-white rounded-xl shadow-[0_18px_45px_rgba(15,23,42,0.12)] border border-slate-200 py-2">
                          {link.dropdown.map((dropItem: any) => (
                            <div key={dropItem.name} className="relative group/sub">
                              <Link
                                to={dropItem.path}
                                className="flex items-center justify-between px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#086CE8] transition-colors"
                              >
                                <span>{dropItem.name}</span>
                                {dropItem.subDropdown && <ChevronRight size={14} />}
                              </Link>

                              {dropItem.subDropdown && (
                                <div className="absolute right-full top-0 w-64 opacity-0 group-hover/sub:opacity-100 transition-all duration-200 z-[100] pointer-events-none group-hover/sub:pointer-events-auto">
                                  <div className="pr-2">
                                    <div className="bg-white rounded-xl shadow-[0_18px_45px_rgba(15,23,42,0.12)] border border-slate-200 py-2 max-h-[75vh] overflow-y-auto custom-scrollbar">
                                      <div className="px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#086CE8] border-b border-slate-100 mb-1">
                                        Client Portfolio
                                      </div>
                                      {dropItem.subDropdown.map((subItem: any) => (
                                        <Link
                                          key={subItem.path}
                                          to={subItem.path}
                                          className="block px-5 py-2 text-xs font-semibold text-slate-600 hover:bg-[#F0F6FF] hover:text-[#086CE8] transition-colors"
                                        >
                                          {subItem.name}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <Link
                      to={link.path}
                      className={`text-xs font-extrabold uppercase tracking-wider whitespace-nowrap transition-colors duration-200 relative py-1 ${
                        active ? 'text-[#086CE8]' : 'text-[#0F172A] hover:text-[#086CE8]'
                      }`}
                    >
                      <span>{link.name}</span>
                      <span
                        className={`absolute -bottom-0.5 left-0 h-0.5 bg-[#086CE8] transition-all duration-300 ${
                          active ? 'w-full' : 'w-0 group-hover:w-full'
                        }`}
                      />
                    </Link>
                  )}
                </div>
              );
            })}

            <Link to="/contact" className="shrink-0 pl-1">
              <Button size="sm" variant="black" className="rounded-full px-6">
                Get In Touch
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#0F172A] hover:border-[#086CE8] transition-colors"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
            >
              {isOpen ? <X size={22} className="text-[#086CE8]" /> : <Menu size={22} className="text-[#086CE8]" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <div
        className={`lg:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-2xl transition-all duration-300 origin-top overflow-hidden ${
          isOpen ? 'max-h-[82vh] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="px-4 py-6 space-y-2 max-h-[80vh] overflow-y-auto custom-scrollbar">
          {navLinks.map((link) => (
            <div key={link.name}>
              {link.dropdown ? (
                <div>
                  <button
                    type="button"
                    onClick={() => handleMobileDropdownClick(link.name)}
                    className="flex items-center justify-between w-full px-4 py-3 rounded-xl text-base font-semibold text-[#0F172A] hover:text-[#086CE8] hover:bg-[#F8FAFC] transition-colors"
                  >
                    <span>{link.name}</span>
                    <ChevronDown
                      size={18}
                      className={`transform transition-transform ${
                        activeMobileDropdown === link.name ? 'rotate-180 text-[#086CE8]' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`pl-4 space-y-1 overflow-hidden transition-all duration-300 ${
                      activeMobileDropdown === link.name ? 'max-h-[900px] opacity-100 mt-1 mb-2' : 'max-h-0 opacity-0'
                    }`}
                  >
                    {link.dropdown.map((dropItem: any) => (
                      <div key={dropItem.name}>
                        <Link
                          to={dropItem.path}
                          className="block px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-[#086CE8] hover:bg-[#F8FAFC]"
                        >
                          {dropItem.name}
                        </Link>
                        {dropItem.subDropdown && (
                          <div className="pl-3 mt-1 space-y-1 border-l border-slate-200 ml-4">
                            {dropItem.subDropdown.map((subItem: any) => (
                              <Link
                                key={subItem.path}
                                to={subItem.path}
                                className="block px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-[#086CE8] rounded-lg transition-colors"
                              >
                                {subItem.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  to={link.path}
                  className="block px-4 py-3 rounded-xl text-base font-semibold text-[#0F172A] hover:text-[#086CE8] hover:bg-[#F8FAFC] transition-colors"
                >
                  {link.name}
                </Link>
              )}
            </div>
          ))}

          <div className="pt-4 px-2">
            <Link to="/contact" className="block w-full">
              <Button fullWidth variant="black" className="rounded-full">
                Get In Touch
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};