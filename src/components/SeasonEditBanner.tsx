import { ArrowRight } from 'lucide-react';
import { SEASON_EDIT_BANNER_URL } from '../data/catalog';

interface SeasonEditBannerProps {
  onShopEdit: () => void;
}

export function SeasonEditBanner({ onShopEdit }: SeasonEditBannerProps) {
  return (
    <section
      id="season-edit"
      aria-labelledby="season-edit-heading"
      className="relative overflow-hidden bg-amber-warm/45 border-y border-sand-deep"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px]">
          <img
            src={SEASON_EDIT_BANNER_URL}
            alt="Warm sunlit linen table with dried ivory flowers in glass vase and glowing candle"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover"
          />
          <div
            className="hidden lg:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#F2D5A7] to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </div>

        <div className="lg:col-span-6 bg-[#F2D5A7]/70 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 flex flex-col justify-center">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-espresso mb-3">
            <span>The New Season Edit</span>
            <span className="h-px w-8 bg-espresso/40" aria-hidden="true" />
          </div>

          <h2
            id="season-edit-heading"
            className="font-serif text-3xl sm:text-5xl font-semibold text-espresso-dark leading-[1.08] mb-4 max-w-md"
          >
            Made for your moment.
          </h2>

          <p className="text-sm sm:text-base text-espresso/90 leading-relaxed max-w-md mb-7">
            From unhurried mornings to luminous festive evenings, pair breathable linen tailoring with 18k gold bangles, pearl drops, and handcrafted cognac bags.
          </p>

          <div>
            <button
              type="button"
              onClick={onShopEdit}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark transition-colors min-h-[44px] whitespace-nowrap"
            >
              <span>Shop the Edit</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
