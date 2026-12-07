import { Accessibility, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  bagCount: number;
  wishlistCount: number;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenBag: () => void;
  onOpenAccessibility: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  bagCount,
  wishlistCount,
  onOpenSearch,
  onOpenWishlist,
  onOpenBag,
  onOpenAccessibility,
  onNavigateSection,
}: HeaderProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', id: 'hero' },
    { label: 'Collections', id: 'collections' },
    { label: 'For You', id: 'personalized' },
    { label: 'Shop', id: 'shop' },
    { label: 'Our Story', id: 'season-edit' },
  ];

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-sm border-b border-sand-deep">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-espresso focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-cream"
      >
        Skip to main content
      </a>

      {!bannerDismissed && (
        <div className="bg-espresso-dark text-cream px-4 py-1.5 text-[11px] tracking-[0.14em] uppercase flex items-center justify-between gap-4">
          <span className="hidden sm:inline text-amber-soft whitespace-nowrap">
            Code DIVA10 · 10% off first order
          </span>
          <p className="mx-auto text-center truncate font-medium">
            Welcome to Diva Apparel · A little luxury in every look
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement banner"
            className="text-cream/80 hover:text-cream p-0.5 rounded transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (5 single-line nav links) — Zone 3 (Action group) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 group min-w-0"
          aria-label="Diva Apparel home"
        >
          <svg
            viewBox="0 0 36 36"
            className="w-7 h-7 sm:w-8 sm:h-8 shrink-0"
            aria-hidden="true"
          >
            <circle cx="18" cy="18" r="16.5" fill="none" stroke="#9C6B30" strokeWidth="1.2" />
            <path
              d="M12 10h6.5c4.5 0 7.5 3.2 7.5 8s-3 8-7.5 8H12V10zm3.2 2.8v10.4h3c2.8 0 4.5-2.1 4.5-5.2s-1.7-5.2-4.5-5.2h-3z"
              fill="#4A2C12"
            />
          </svg>
          <span className="font-serif text-base sm:text-xl lg:text-2xl font-semibold tracking-wide sm:tracking-wider text-espresso-dark">
            DIVA APPAREL
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 lg:gap-8">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="text-xs font-medium uppercase tracking-[0.12em] text-taupe hover:text-espresso-dark transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-espresso"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open product and voice search"
            className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 rounded-md text-xs font-medium text-espresso-dark hover:bg-sand transition-colors whitespace-nowrap shrink-0 min-h-[40px] min-w-[36px]"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span className="hidden lg:inline uppercase tracking-wider">Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenAccessibility}
            aria-label="Open accessibility preferences"
            title="Accessibility & Screen Reader Options"
            className="inline-flex items-center justify-center p-2 rounded-md text-espresso-dark hover:bg-sand transition-colors shrink-0 min-h-[40px] min-w-[36px]"
          >
            <Accessibility className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Saved wishlist (${wishlistCount} items)`}
            className="relative inline-flex items-center justify-center p-2 rounded-md text-espresso-dark hover:bg-sand transition-colors shrink-0 min-h-[40px] min-w-[36px]"
          >
            <Heart className="w-4 h-4" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-espresso text-cream text-[10px] font-semibold tabular-nums rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Shopping bag (${bagCount} items)`}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-md bg-espresso text-cream text-xs font-medium uppercase tracking-wider hover:bg-espresso-dark transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">
              <span className="hidden sm:inline">Bag </span>({bagCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-espresso-dark hover:bg-sand transition-colors min-h-[44px] min-w-[40px]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-cream border-t border-sand-deep px-4 py-4 space-y-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="block px-3 py-3 rounded-md text-sm font-medium text-espresso-dark hover:bg-sand transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
