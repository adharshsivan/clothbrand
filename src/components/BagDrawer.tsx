import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product } from '../data/catalog';
import { calculateOrderTotals, formatInr } from '../utils/checkout';
import { ProductVisual } from './ProductVisual';

export interface BagItem {
  key: string;
  product: Product;
  variant: string;
  size?: string;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  promoCode: string;
  allProducts: Product[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyPromo: (code: string) => void;
  onQuickAddPair: (product: Product) => void;
  onProceedToCheckout: () => void;
}

export function BagDrawer({
  open,
  items,
  promoCode,
  allProducts,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromo,
  onQuickAddPair,
  onProceedToCheckout,
}: BagDrawerProps) {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string>('');

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const totals = calculateOrderTotals(
    items.map((item) => ({
      productId: item.product.id,
      priceInr: item.product.priceInr,
      quantity: item.quantity,
    })),
    promoCode
  );

  // Suggest complementary accessories not currently in bag
  const baggedIds = new Set(items.map((i) => i.product.id));
  const pairSuggestions = items
    .flatMap((i) => i.product.pairsWithIds)
    .filter((id, idx, arr) => !baggedIds.has(id) && arr.indexOf(id) === idx)
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 2);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      onApplyPromo('');
      setPromoFeedback('Promo code cleared.');
      return;
    }
    const testTotals = calculateOrderTotals(
      [{ productId: 'test', priceInr: 1000, quantity: 1 }],
      cleaned
    );
    if (testTotals.promoApplied) {
      onApplyPromo(cleaned);
      setPromoFeedback(`Applied ${cleaned} savings.`);
    } else {
      setPromoFeedback('Try code DIVA10 (10% off) or FIRST15 (15% off).');
    }
  };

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
        aria-labelledby="bag-drawer-title"
        className="w-full max-w-md bg-cream h-full flex flex-col border-l border-sand-deep shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-sand-deep flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-espresso" aria-hidden="true" />
            <h2 id="bag-drawer-title" className="font-serif text-2xl font-semibold text-espresso-dark">
              Your Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-full hover:bg-sand flex items-center justify-center text-espresso-dark"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-sand/60 border-b border-sand-deep text-xs text-espresso-dark">
            {totals.amountToFreeShippingInr === 0 ? (
              <p className="font-medium">Complimentary express delivery unlocked.</p>
            ) : (
              <p>
                Add{' '}
                <span className="font-semibold tabular-nums">
                  {formatInr(totals.amountToFreeShippingInr)}
                </span>{' '}
                more for free express shipping.
              </p>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 text-taupe-muted mx-auto" strokeWidth={1.3} aria-hidden="true" />
              <h3 className="font-serif text-2xl font-semibold text-espresso-dark">
                Your bag is empty
              </h3>
              <p className="text-sm text-taupe max-w-xs mx-auto">
                Explore tailored apparel, 18k gold bangles, sculpted earrings, chains, and handcrafted sling bags.
              </p>
            </div>
          ) : (
            <>
              <ul className="space-y-4">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-4 pb-4 border-b border-sand-deep last:border-b-0"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-sand shrink-0 border border-sand-deep">
                      <ProductVisual product={item.product} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-lg font-semibold text-espresso-dark truncate">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.product.name} from bag`}
                          className="p-1.5 text-taupe hover:text-espresso-dark rounded"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="text-xs text-taupe mb-2">
                        {item.variant}
                        {item.size ? ` · Size ${item.size}` : ''}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-sand-deep rounded-lg bg-cream">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            className="w-9 h-9 flex items-center justify-center text-espresso-dark hover:bg-sand rounded-l-lg"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums text-espresso-dark">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Increase quantity of ${item.product.name}`}
                            className="w-9 h-9 flex items-center justify-center text-espresso-dark hover:bg-sand rounded-r-lg"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-espresso-dark tabular-nums">
                          {formatInr(item.product.priceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Complementary Pairing Upsell */}
              {pairSuggestions.length > 0 && (
                <div className="bg-sand/55 border border-sand-deep rounded-xl p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-espresso-dark">
                    Complete the Look
                  </p>
                  {pairSuggestions.map((pair) => (
                    <div key={pair.id} className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-espresso-dark truncate">{pair.name}</p>
                        <p className="text-xs text-taupe tabular-nums">
                          {pair.category} · {formatInr(pair.priceInr)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAddPair(pair)}
                        aria-label={`Add ${pair.name} to bag`}
                        className="px-3 py-1.5 rounded-md border border-espresso text-xs font-semibold text-espresso-dark hover:bg-espresso hover:text-cream transition-colors shrink-0 min-h-[36px]"
                      >
                        Add +
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Totals & Checkout Button */}
        {items.length > 0 && (
          <div className="border-t border-sand-deep p-6 bg-sand/40 space-y-4">
            <form onSubmit={handlePromoSubmit} className="space-y-1.5">
              <div className="flex gap-2">
                <label htmlFor="promo-code-input" className="sr-only">
                  Promo code
                </label>
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-taupe absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (DIVA10)"
                    className="w-full bg-cream border border-sand-deep rounded-lg pl-8 pr-3 py-2 text-xs text-espresso-dark min-h-[40px]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sand-deep text-espresso-dark text-xs font-semibold hover:bg-espresso hover:text-cream transition-colors min-h-[40px]"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p className="text-xs text-taupe" aria-live="polite">
                  {promoFeedback}
                </p>
              )}
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-taupe">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatInr(totals.subtotalInr)}</span>
              </div>
              {totals.discountInr > 0 && (
                <div className="flex justify-between text-espresso font-medium">
                  <span>Promo ({totals.promoApplied})</span>
                  <span className="tabular-nums">−{formatInr(totals.discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between text-taupe">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {totals.shippingInr === 0 ? 'Free' : formatInr(totals.shippingInr)}
                </span>
              </div>
              <div className="flex justify-between text-taupe">
                <span>Estimated GST (5%)</span>
                <span className="tabular-nums">{formatInr(totals.taxInr)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-espresso-dark pt-2 border-t border-sand-deep">
                <span>Total</span>
                <span className="tabular-nums">{formatInr(totals.totalInr)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark transition-colors min-h-[48px]"
            >
              <span>Proceed to Secure Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
