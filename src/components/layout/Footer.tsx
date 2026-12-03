import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { Logo } from '../common/Logo';

export function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-surface-secondary border-t border-[#121316]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand Description */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex">
              <Logo />
            </Link>
            <p className="mt-4 text-sm text-ink-muted leading-relaxed max-w-xs">
              A browser-based visual diagramming platform for creating structured flowcharts with
              automatic saving and built-in AI assistance.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#121316]">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/editor" className="hover:text-[#121316] transition-colors">
                  Editor
                </Link>
              </li>
              <li>
                <Link to="/templates" className="hover:text-[#121316] transition-colors">
                  Templates
                </Link>
              </li>
              <li>
                <Link to="/#features" className="hover:text-[#121316] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#121316] transition-colors">
                  Local Workspace
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#121316]">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/about" className="hover:text-[#121316] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-[#121316] transition-colors">
                  Help
                </Link>
              </li>
              <li>
                <Link to="/help#support" className="hover:text-[#121316] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#121316]">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/#how-it-works" className="hover:text-[#121316] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-[#121316] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/help#getting-started" className="hover:text-[#121316] transition-colors">
                  Getting Started
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#121316]">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/privacy" className="hover:text-[#121316] transition-colors">
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/privacy#terms" className="hover:text-[#121316] transition-colors">
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#121316]/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <p className="tabular-nums">
            © {year} FlowCraft. All diagrams remain stored locally in your browser.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#121316]/8 text-xs font-medium text-[#3C404D] hover:text-[#121316] hover:border-[#121316]/20 shadow-[0_1px_2px_rgba(18,19,22,0.04)] transition-all"
          >
            Back to top
            <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
