import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import { EcoDropLogo } from './EcoDropLogo';

interface NavItem {
  label: string;
  to: string;
  sectionId?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'How It Works', to: '/#how-it-works', sectionId: 'how-it-works' },
  { label: 'E-Waste Categories', to: '/#categories', sectionId: 'categories' },
  { label: 'Track Request', to: '/track' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (item: NavItem) => {
    setMobileOpen(false);

    if (item.sectionId) {
      if (location.pathname === '/') {
        const el = document.getElementById(item.sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      navigate('/');
      window.setTimeout(() => {
        const el = document.getElementById(item.sectionId!);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
      return;
    }

    if (item.to === '/' && location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isActive = (item: NavItem) => {
    if (item.sectionId) {
      return location.pathname === '/' && location.hash === `#${item.sectionId}`;
    }
    return location.pathname === item.to && !location.hash;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#123D2A]/10 bg-[#F8FBF7]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => {
            setMobileOpen(false);
            if (location.pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#208B52] rounded-xl"
        >
          <EcoDropLogo size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => {
                  if (item.sectionId) {
                    e.preventDefault();
                    handleNavClick(item);
                  } else {
                    handleNavClick(item);
                  }
                }}
                className={`group relative py-1 text-sm font-medium transition-colors ${
                  active
                    ? 'text-[#123D2A] font-semibold'
                    : 'text-[#17251D]/75 hover:text-[#208B52]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute right-0 -bottom-0.5 left-0 h-0.5 origin-left rounded-full bg-[#208B52] transition-transform duration-300 ${
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/admin"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
              location.pathname === '/admin'
                ? 'border-[#208B52] bg-[#E5F4E8] text-[#123D2A]'
                : 'border-[#123D2A]/12 bg-white text-[#17251D]/80 hover:border-[#208B52]/40 hover:bg-[#E5F4E8]/60 hover:text-[#123D2A]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#208B52]" />
            Admin
          </Link>

          <Link
            to="/book"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#208B52]/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#208B52]/30 active:translate-y-0"
          >
            Schedule Pickup
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#123D2A]/12 bg-white text-[#123D2A] transition-colors hover:bg-[#E5F4E8] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="overflow-hidden border-t border-[#123D2A]/10 bg-white lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1 px-4 py-4">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={(e) => {
                    if (item.sectionId) {
                      e.preventDefault();
                    }
                    handleNavClick(item);
                  }}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#17251D] transition-colors hover:bg-[#E5F4E8] hover:text-[#123D2A]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#17251D] transition-colors hover:bg-[#E5F4E8] hover:text-[#123D2A]"
              >
                <ShieldCheck className="h-4 w-4 text-[#208B52]" />
                Admin Dashboard
              </Link>
              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#208B52]/20"
              >
                Schedule Pickup
                <ArrowRight className="h-4 w-4" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
