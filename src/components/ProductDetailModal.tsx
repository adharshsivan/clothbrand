import { Check, Heart, ShieldCheck, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product } from '../data/catalog';
import { formatInr } from '../utils/checkout';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product, variantLabel: string, size?: string) => void;
}

export function ProductDetailModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToBag,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0]?.label ?? '');
      setSelectedSize(product.sizes?.[0]);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-dark/55 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-modal-title"
        className="relative w-full max-w-3xl bg-cream border border-sand-deep rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col md:flex-row"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-cream/95 text-espresso-dark hover:bg-sand flex items-center justify-center border border-sand-deep"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Left Image Column */}
        <div className="md:w-1/2 aspect-[4/3] md:aspect-auto bg-sand shrink-0">
          <ProductVisual product={product} />
        </div>

        {/* Right Purchase Module */}
        <div className="md:w-1/2 p-6 sm:p-8 overflow-y-auto flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-taupe uppercase tracking-[0.14em] mb-2">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.finish}</span>
            </div>

            <h2 id="pdp-modal-title" className="font-serif text-3xl font-semibold text-espresso-dark leading-tight mb-2">
              {product.name}
            </h2>

            <div className="flex items-center gap-4 mb-4">
              <span className="text-xl font-semibold text-espresso-dark tabular-nums">
                {formatInr(product.priceInr)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-taupe tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-warm text-amber-warm" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <p className="text-sm text-taupe leading-relaxed mb-5">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mb-4">
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark mb-2">
                Finish / Color: <span className="font-normal text-taupe">{selectedVariant}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const active = selectedVariant === v.label;
                  return (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setSelectedVariant(v.label)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors min-h-[40px] ${
                        active
                          ? 'border-espresso bg-sand text-espresso-dark'
                          : 'border-sand-deep bg-cream text-taupe hover:border-taupe'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/25"
                        style={{ backgroundColor: v.swatchHex }}
                      />
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-4">
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark mb-2">
                  Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={active}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[40px] ${
                          active
                            ? 'border-espresso bg-espresso text-cream'
                            : 'border-sand-deep bg-cream text-espresso-dark hover:bg-sand'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="border-t border-sand-deep pt-4 mt-4 space-y-1.5 text-xs text-taupe">
              <p className="flex items-start gap-2">
                <Check className="w-4 h-4 text-espresso shrink-0 mt-0.5" aria-hidden="true" />
                <span>{product.craftsmanship}</span>
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-espresso shrink-0 mt-0.5" aria-hidden="true" />
                <span>Complimentary gift box & 14-day easy exchange</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                onAddToBag(product, selectedVariant, selectedSize);
                onClose();
              }}
              className="flex-1 py-3 px-5 rounded-lg bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark transition-colors min-h-[46px]"
            >
              Add to Bag · {formatInr(product.priceInr)}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-pressed={isWishlisted}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className={`w-12 h-12 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                isWishlisted
                  ? 'bg-espresso text-cream border-espresso'
                  : 'bg-cream text-espresso-dark border-sand-deep hover:bg-sand'
              }`}
            >
              <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
