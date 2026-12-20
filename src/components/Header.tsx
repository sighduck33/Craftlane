import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Services', to: '/services' },
  { label: 'Pricing', to: '/pricing' },
];

/**
 * Top navigation follows a clean three-zone layout:
 * 1. Brand wordmark (single line)
 * 2. Concise single-line navigation links
 * 3. Single primary Contact action
 */
export function Header() {
  const { settings } = useContent();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b ${
      isActive
        ? 'text-[var(--color-ink)] border-[var(--color-ink)]'
        : 'text-[var(--color-ink-muted)] border-transparent hover:text-[var(--color-ink)] hover:border-[var(--color-border-strong)]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[var(--color-canvas)]/95 backdrop-blur-sm border-b border-[var(--color-border)]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0"
        >
          {settings.brandName || 'Craftlane'}
        </Link>

        {/* Zone 2: Primary navigation links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-5 py-2 text-sm font-medium rounded-md bg-[var(--color-accent)] text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-hover)] transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Contact
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[var(--color-ink)] hover:bg-[var(--color-canvas-subtle)] transition-colors cursor-pointer"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3 py-3 text-base font-medium rounded-md min-h-[44px] flex items-center transition-colors ${
                  isActive
                    ? 'bg-[var(--color-canvas-subtle)] text-[var(--color-ink)]'
                    : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-canvas-subtle)] hover:text-[var(--color-ink)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/contact"
            className="mt-2 inline-flex items-center justify-center px-5 py-3 text-base font-medium rounded-md bg-[var(--color-accent)] text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-hover)] min-h-[44px]"
          >
            Contact
          </Link>
        </nav>
      )}
    </header>
  );
}
