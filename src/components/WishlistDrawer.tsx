import { Heart, Plus, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Product } from '../data/catalog';
import { formatInr } from '../utils/checkout';
import { ProductVisual } from './ProductVisual';

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onMoveToBag: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  products,
  onClose,
  onRemove,
  onMoveToBag,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-espresso-dark/50 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wishlist-drawer-title"
        className="w-full max-w-md bg-cream h-full flex flex-col border-l border-sand-deep shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-sand-deep flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-espresso" aria-hidden="true" />
            <h2 id="wishlist-drawer-title" className="font-serif text-2xl font-semibold text-espresso-dark">
              Saved Wishlist ({products.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-10 h-10 rounded-full hover:bg-sand flex items-center justify-center text-espresso-dark"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {products.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Heart className="w-10 h-10 text-taupe-muted mx-auto" strokeWidth={1.3} aria-hidden="true" />
              <h3 className="font-serif text-2xl font-semibold text-espresso-dark">
                No saved pieces yet
              </h3>
              <p className="text-sm text-taupe max-w-xs mx-auto">
                Tap the heart on any bangle, earring, necklace, sling bag, or blazer to save it here.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {products.map((product) => (
                <li
                  key={product.id}
                  className="flex gap-4 pb-4 border-b border-sand-deep last:border-b-0"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-sand shrink-0 border border-sand-deep">
                    <ProductVisual product={product} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-lg font-semibold text-espresso-dark truncate">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="p-1.5 text-taupe hover:text-espresso-dark rounded"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-taupe mb-2 tabular-nums">
                      {product.category} · {formatInr(product.priceInr)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onMoveToBag(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-espresso text-cream text-xs font-semibold hover:bg-espresso-dark transition-colors min-h-[36px]"
                    >
                      <span>Move to Bag</span>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
