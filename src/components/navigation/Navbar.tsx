import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { Logo } from '../common/Logo';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/#features' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Templates', to: '/templates' },
  { label: 'About', to: '/about' },
  { label: 'FAQ', to: '/#faq' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith('/#')) {
      const hashId = to.slice(2);
      if (location.pathname === '/') {
        const el = document.getElementById(hashId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      navigate(to);
      setTimeout(() => {
        const el = document.getElementById(hashId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }
    navigate(to);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-secondary/85 backdrop-blur-xl border-b border-[#121316]/8 shadow-[0_8px_30px_-18px_rgba(18,19,22,0.16)]'
          : 'bg-surface-secondary/65 backdrop-blur-md border-b border-[#121316]/4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg"
        >
          <Logo />
        </Link>

        {/* Zone 2: Primary Nav Links */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-white/75 border border-[#121316]/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_3px_rgba(18,19,22,0.03)]"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/' && !location.hash
                : item.to.startsWith('/#')
                ? location.pathname === '/' && location.hash === item.to.slice(1)
                : location.pathname === item.to;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                className={`relative px-3.5 py-1.5 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#121316]' : 'text-ink-muted hover:text-[#121316]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="fc-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-surface-section border border-[#121316]/6 shadow-[0_1px_2px_rgba(18,19,22,0.04)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Local Workspace & Primary CTA */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            to="/dashboard"
            className="px-3.5 py-2 text-[13px] font-semibold text-[#3C404D] hover:text-[#121316] hover:bg-black/4 rounded-full transition-all whitespace-nowrap shrink-0"
          >
            Local Workspace
          </Link>
          <Link
            to="/editor"
            className="fc-btn-primary px-4.5 py-2 text-[13px] font-semibold rounded-full whitespace-nowrap shrink-0"
          >
            Start Creating
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-xl text-[#3C404D] hover:text-[#121316] hover:bg-black/5 transition-colors"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-surface-secondary/95 backdrop-blur-xl border-b border-[#121316]/8"
          >
            <div className="px-4 pt-2 pb-5 space-y-1">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.to)}
                  className="w-full text-left px-3.5 py-2.5 text-sm font-medium text-[#3C404D] hover:bg-white hover:text-[#121316] rounded-xl transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-3 mt-2 border-t border-[#121316]/8 flex flex-col gap-2">
                <Link
                  to="/dashboard"
                  className="w-full text-center px-4 py-2.5 text-sm font-semibold text-[#121316] bg-white border border-[#121316]/10 rounded-full hover:bg-surface-section transition-colors"
                >
                  Local Workspace
                </Link>
                <Link
                  to="/editor"
                  className="fc-btn-primary w-full text-center px-4 py-2.5 text-sm font-semibold rounded-full"
                >
                  Start Creating
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
