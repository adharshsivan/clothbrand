import { RotateCcw } from 'lucide-react';
import type { FinishType, OccasionType, Product, StyleMood } from '../data/catalog';
import { DEFAULT_PREFERENCES, type RecommendedProduct, type UserPreferences } from '../utils/recommendations';
import { ProductCard } from './ProductCard';

interface PersonalizationSectionProps {
  preferences: UserPreferences;
  recommendations: RecommendedProduct[];
  wishlistIds: string[];
  onChangePreferences: (next: UserPreferences) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

const MOODS: Array<StyleMood | 'Any'> = ['Any', 'Everyday Chic', 'Minimalist', 'Festive & Ethnic', 'Evening Glam'];
const FINISHES: Array<FinishType | 'Any'> = ['Any', '18k Gold', 'Rose Gold', 'Pearl & Silver', 'Cognac Leather', 'Natural Linen'];
const OCCASIONS: Array<OccasionType | 'Any'> = ['Any', 'Brunch & Day', 'Workwear', 'Festive', 'Evening'];
const BUDGET_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Any Budget', value: null },
  { label: 'Under ₹1,800', value: 1800 },
  { label: 'Under ₹2,200', value: 2200 },
  { label: 'Under ₹3,000', value: 3000 },
];

export function PersonalizationSection({
  preferences,
  recommendations,
  wishlistIds,
  onChangePreferences,
  onToggleWishlist,
  onAddToBag,
  onQuickView,
}: PersonalizationSectionProps) {
  const topFour = recommendations.slice(0, 4);

  return (
    <section
      id="personalized"
      aria-labelledby="personalized-heading"
      className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-sand-deep"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-taupe mb-2">
            <span>Personalized For You</span>
            <span className="h-px w-8 bg-taupe-muted/50" aria-hidden="true" />
          </div>
          <h2 id="personalized-heading" className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-dark">
            Your tailored style edit
          </h2>
          <p className="text-sm text-taupe mt-1.5 max-w-xl">
            Refine your mood, preferred metal or leather finish, and occasion—recommendations adapt automatically as you browse and save pieces.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangePreferences(DEFAULT_PREFERENCES)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sand-deep text-xs font-medium text-espresso-dark hover:bg-sand transition-colors self-start lg:self-auto min-h-[40px] whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Style Profile</span>
        </button>
      </div>

      {/* Style Preference Controls */}
      <div
        className="bg-sand/55 border border-sand-deep rounded-xl p-4 sm:p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        role="region"
        aria-label="Personal style preference selectors"
      >
        <div>
          <label htmlFor="pref-mood" className="block text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark mb-1.5">
            Style Mood
          </label>
          <select
            id="pref-mood"
            value={preferences.mood}
            onChange={(e) =>
              onChangePreferences({ ...preferences, mood: e.target.value as StyleMood | 'Any' })
            }
            className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
          >
            {MOODS.map((mood) => (
              <option key={mood} value={mood}>
                {mood === 'Any' ? 'All Style Moods' : mood}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pref-finish" className="block text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark mb-1.5">
            Metal & Material
          </label>
          <select
            id="pref-finish"
            value={preferences.finish}
            onChange={(e) =>
              onChangePreferences({ ...preferences, finish: e.target.value as FinishType | 'Any' })
            }
            className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
          >
            {FINISHES.map((finish) => (
              <option key={finish} value={finish}>
                {finish === 'Any' ? 'All Finishes' : finish}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pref-occasion" className="block text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark mb-1.5">
            Occasion
          </label>
          <select
            id="pref-occasion"
            value={preferences.occasion}
            onChange={(e) =>
              onChangePreferences({ ...preferences, occasion: e.target.value as OccasionType | 'Any' })
            }
            className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
          >
            {OCCASIONS.map((occasion) => (
              <option key={occasion} value={occasion}>
                {occasion === 'Any' ? 'All Occasions' : occasion}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pref-budget" className="block text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark mb-1.5">
            Price Comfort
          </label>
          <select
            id="pref-budget"
            value={preferences.maxBudget ?? ''}
            onChange={(e) =>
              onChangePreferences({
                ...preferences,
                maxBudget: e.target.value ? Number.parseInt(e.target.value, 10) : null,
              })
            }
            className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.value ?? ''}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top 4 Recommended Pieces */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {topFour.map((rec) => (
          <ProductCard
            key={rec.product.id}
            product={rec.product}
            isWishlisted={wishlistIds.includes(rec.product.id)}
            matchPercent={rec.matchPercent}
            matchReason={rec.reasons.join(' · ')}
            onToggleWishlist={onToggleWishlist}
            onAddToBag={onAddToBag}
            onQuickView={onQuickView}
          />
        ))}
      </div>
    </section>
  );
}
