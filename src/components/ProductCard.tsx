import { Eye, Heart, Plus, Star } from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatInr } from '../utils/checkout';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  matchReason?: string;
  matchPercent?: number;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  matchReason,
  matchPercent,
  onToggleWishlist,
  onAddToBag,
  onQuickView,
}: ProductCardProps) {
  return (
    <article
      className="group flex flex-col bg-cream rounded-xl border border-sand-deep overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
      aria-label={product.name}
    >
      {/* Product Visual Container */}
      <div className="relative aspect-[4/3] bg-sand overflow-hidden">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="w-full h-full block text-left focus-visible:outline-offset-[-3px]"
          aria-label={`View details for ${product.name}`}
        >
          <ProductVisual product={product} />
        </button>

        {/* Top-left subtle editorial kicker text (no pill clutter) */}
        {(matchPercent || product.badgeText) && (
          <span className="pointer-events-none absolute top-3 left-3 bg-cream/92 backdrop-blur-xs px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-[0.1em] text-espresso-dark tabular-nums">
            {matchPercent ? `${matchPercent}% Match` : product.badgeText}
          </span>
        )}

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute top-2.5 right-2.5 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isWishlisted
              ? 'bg-espresso text-cream shadow-sm'
              : 'bg-cream/90 text-espresso-dark hover:bg-cream'
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        {/* Quick View subtle hover/focus trigger */}
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.name}`}
          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-cream/92 text-[11px] font-semibold text-espresso-dark opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Quick View</span>
        </button>
      </div>

      {/* Product Details */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-taupe mb-1">
            <span className="truncate">
              {product.category} <span aria-hidden="true">·</span> {product.finish}
            </span>
            <span className="inline-flex items-center gap-1 text-espresso-dark font-medium tabular-nums shrink-0">
              <Star className="w-3 h-3 fill-amber-warm text-amber-warm" aria-hidden="true" />
              <span className="sr-only">Rated </span>
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="font-serif text-xl font-semibold text-espresso-dark leading-snug min-h-[3.1rem]">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="text-left line-clamp-2 hover:underline underline-offset-4 decoration-taupe-muted"
            >
              {product.name}
            </button>
          </h3>

          {matchReason ? (
            <p className="text-xs text-taupe mt-1 line-clamp-1">{matchReason}</p>
          ) : (
            <p className="text-xs text-taupe mt-1 line-clamp-1">{product.subCategory}</p>
          )}
        </div>

        <div className="pt-1 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-semibold text-espresso-dark tabular-nums">
              {formatInr(product.priceInr)}
            </span>
            <div className="flex items-center gap-1.5" aria-label="Available finishes">
              {product.variants.map((variant) => (
                <span
                  key={variant.label}
                  title={variant.label}
                  className="w-3.5 h-3.5 rounded-full border border-espresso/25"
                  style={{ backgroundColor: variant.swatchHex }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddToBag(product)}
            aria-label={`Add ${product.name} to bag`}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-espresso text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark bg-transparent hover:bg-espresso hover:text-cream transition-colors min-h-[44px] whitespace-nowrap"
          >
            <span>Add to Bag</span>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
