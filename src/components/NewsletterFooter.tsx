import { ArrowRight, Heart } from 'lucide-react';
import { useState } from 'react';
import type { CategorySlug } from '../data/catalog';

interface NewsletterFooterProps {
  onSelectCategory: (category: CategorySlug) => void;
  onNavigateSection: (sectionId: string) => void;
}

export function NewsletterFooter({ onSelectCategory, onNavigateSection }: NewsletterFooterProps) {
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    setIsError(false);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setIsError(true);
      setStatusMessage('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setIsError(true);
        setStatusMessage(data.error ?? 'Could not subscribe right now.');
      } else {
        setIsError(false);
        setStatusMessage(data.message);
        setEmail('');
      }
    } catch {
      setIsError(true);
      setStatusMessage('Unable to reach subscription service. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer>
      {/* Warm Amber Newsletter Strip */}
      <section
        aria-labelledby="newsletter-heading"
        className="bg-amber-warm/65 border-t border-sand-deep py-12 sm:py-14 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-espresso mb-2">
              <span>A Little Diva In Your Inbox</span>
              <span className="h-px w-8 bg-espresso/40" aria-hidden="true" />
            </div>
            <h2 id="newsletter-heading" className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-dark mb-1.5">
              Stay in the loop.
            </h2>
            <p className="text-sm text-espresso/90">
              Discover new jewelry drops, artisan sling bags, seasonal lookbooks, and member-only codes.
            </p>
          </div>

          <form onSubmit={handleSubscribe} noValidate className="w-full max-w-md space-y-2">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for Diva Apparel updates
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 bg-cream border border-sand-deep rounded-lg px-4 py-3 text-sm text-espresso-dark placeholder:text-taupe-muted min-h-[46px]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark disabled:opacity-60 transition-colors min-h-[46px] whitespace-nowrap"
              >
                <span>{submitting ? 'Joining...' : 'Subscribe'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {statusMessage && (
              <p
                role={isError ? 'alert' : 'status'}
                className={`text-xs font-medium ${isError ? 'text-[#7F1D1D]' : 'text-espresso-dark'}`}
              >
                {statusMessage}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Deep Espresso Footer */}
      <div className="bg-espresso-dark text-cream pt-12 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-cream/15">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
                <circle cx="18" cy="18" r="16.5" fill="none" stroke="#E8BE7D" strokeWidth="1.2" />
                <path
                  d="M12 10h6.5c4.5 0 7.5 3.2 7.5 8s-3 8-7.5 8H12V10zm3.2 2.8v10.4h3c2.8 0 4.5-2.1 4.5-5.2s-1.7-5.2-4.5-5.2h-3z"
                  fill="#F2D4A0"
                />
              </svg>
              <span className="font-serif text-xl font-semibold tracking-wider text-cream">
                DIVA APPAREL
              </span>
            </div>
            <p className="text-xs leading-relaxed text-cream/80 max-w-xs">
              Style is personal. Confidence is timeless. Curated apparel, bangles, earrings, chains, and bags crafted for everyday grace.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-soft mb-3">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-cream/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('hero')}
                  className="hover:text-amber-soft transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Bangles')}
                  className="hover:text-amber-soft transition-colors"
                >
                  Bangles & Cuffs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Earrings')}
                  className="hover:text-amber-soft transition-colors"
                >
                  Earrings & Chains
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Sling Bags')}
                  className="hover:text-amber-soft transition-colors"
                >
                  Bags & Sling Bags
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-soft mb-3">
              Information
            </h3>
            <ul className="space-y-2 text-sm text-cream/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('season-edit')}
                  className="hover:text-amber-soft transition-colors"
                >
                  Our Story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('personalized')}
                  className="hover:text-amber-soft transition-colors"
                >
                  Style Recommendations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('shop')}
                  className="hover:text-amber-soft transition-colors"
                >
                  Full Shop Catalog
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-soft mb-3">
              Client Care
            </h3>
            <p className="text-sm text-cream/85 mb-1">care@divaapparel.store</p>
            <p className="text-xs text-cream/70">
              14-day complimentary returns · Insured express shipping across India
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] uppercase tracking-[0.14em] text-cream/75">
          <p>© 2026 Diva Apparel. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <span>Made with love</span>
            <Heart className="w-3.5 h-3.5 text-amber-soft" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}
