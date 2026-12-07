import { ArrowRight } from 'lucide-react';
import { COLLECTION_TILES, type CategorySlug } from '../data/catalog';

interface CollectionsStripProps {
  onSelectCollection: (category: CategorySlug) => void;
}

export function CollectionsStrip({ onSelectCollection }: CollectionsStripProps) {
  return (
    <section id="collections" className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-taupe mb-2">
            <span>Find Your Favourite</span>
            <span className="h-px w-8 bg-taupe-muted/50" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-dark">
            Shop the collections
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onSelectCollection('All')}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-espresso-dark hover:text-taupe transition-colors self-start sm:self-auto min-h-[40px] whitespace-nowrap"
        >
          <span>Explore All</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {COLLECTION_TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            onClick={() => onSelectCollection(tile.filterCategory)}
            className="group relative aspect-[4/4] sm:aspect-[4/4.2] rounded-xl overflow-hidden text-left bg-sand border border-sand-deep focus-visible:ring-2 focus-visible:ring-espresso"
          >
            <img
              src={tile.imageUrl}
              alt={`${tile.title} — ${tile.subtitle}`}
              referrerPolicy="no-referrer"
              style={{ objectPosition: tile.imageFocus ?? 'center center' }}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#261406]/85 via-[#261406]/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
              <p className="text-[11px] uppercase tracking-[0.14em] text-amber-soft mb-1">
                {tile.itemCountLabel}
              </p>
              <h3 className="font-serif text-2xl font-semibold leading-tight mb-1.5">
                {tile.title}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/95 group-hover:translate-x-1 transition-transform">
                Explore
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
