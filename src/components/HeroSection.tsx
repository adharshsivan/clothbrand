import { ArrowRight, Heart, Infinity as InfinityIcon, Shirt, Sparkles } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/catalog';

interface HeroSectionProps {
  onDiscoverClick: () => void;
  onPersonalizeClick: () => void;
}

export function HeroSection({ onDiscoverClick, onPersonalizeClick }: HeroSectionProps) {
  return (
    <section id="hero" className="bg-cream border-b border-sand-deep overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 px-6 sm:px-10 lg:px-12 py-12 lg:py-20 flex flex-col justify-center">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-taupe mb-5">
            <span>The Art of Everyday Style</span>
            <span className="h-px w-10 bg-taupe-muted/50" aria-hidden="true" />
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.06] text-espresso-dark max-w-md mb-6">
            Style that feels like you.
          </h1>

          <p className="text-base leading-relaxed text-taupe max-w-md mb-8">
            Discover tailored silhouettes, hammered gold bangles, sculpted earrings, layered chains, and handcrafted sling bags made to celebrate you.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onDiscoverClick}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark transition-colors min-h-[44px] whitespace-nowrap shrink-0"
            >
              <span>Discover the Collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onPersonalizeClick}
              className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark hover:text-espresso underline underline-offset-4 decoration-taupe-muted/60 hover:decoration-espresso transition-colors min-h-[44px] whitespace-nowrap shrink-0"
            >
              Personalize Your Edit
            </button>
          </div>
        </div>

        {/* Right Editorial Image */}
        <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[540px] bg-sand">
          <img
            src={HERO_IMAGE_URL}
            alt="Woman dressed in ivory silk-linen shirt and trousers wearing 18k gold hoop earrings and stacked bangles in sunlit travertine setting"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover object-[78%_center]"
          />
          <div
            className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-cream to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* 4-Column Brand Promise Strip */}
      <div className="bg-sand/55 border-t border-sand-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 lg:divide-x divide-sand-deep">
          <div className="flex items-center gap-4 pt-2 sm:pt-0 lg:pr-6">
            <Shirt className="w-7 h-7 text-taupe-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <div className="font-serif text-2xl font-semibold text-espresso-dark tabular-nums">01</div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe">Your Style</div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-2 sm:pt-0 lg:px-6">
            <InfinityIcon className="w-7 h-7 text-taupe-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <div className="font-serif text-2xl font-semibold text-espresso-dark">∞</div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe">Possibilities</div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 lg:pt-0 lg:px-6">
            <Sparkles className="w-7 h-7 text-taupe-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <div className="font-serif text-2xl font-semibold text-espresso-dark tabular-nums">100%</div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe">Confidence</div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 lg:pt-0 lg:pl-6">
            <Heart className="w-7 h-7 text-taupe-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <div className="font-serif text-2xl font-semibold text-espresso-dark">Curated</div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe">Made For You</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
