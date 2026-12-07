import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityModal, type A11ySettings } from './components/AccessibilityModal';
import { BagDrawer, type BagItem } from './components/BagDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CollectionsStrip } from './components/CollectionsStrip';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { NewsletterFooter } from './components/NewsletterFooter';
import { PersonalizationSection } from './components/PersonalizationSection';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SeasonEditBanner } from './components/SeasonEditBanner';
import { WishlistDrawer } from './components/WishlistDrawer';
import { PRODUCTS, type CategorySlug, type Product } from './data/catalog';
import {
  DEFAULT_PREFERENCES,
  scoreRecommendations,
  type UserPreferences,
} from './utils/recommendations';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadStoredJson('diva_style_prefs', DEFAULT_PREFERENCES)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadStoredJson('diva_wishlist', [])
  );
  const [viewedIds, setViewedIds] = useState<string[]>(() =>
    loadStoredJson('diva_viewed', [])
  );
  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    const stored = loadStoredJson<Array<{ key: string; productId: string; variant: string; size?: string; quantity: number }>>(
      'diva_bag_v1',
      []
    );
    return stored
      .map((entry): BagItem | null => {
        const product = PRODUCTS.find((p) => p.id === entry.productId);
        if (!product || entry.quantity < 1) return null;
        return {
          key: entry.key,
          product,
          variant: entry.variant,
          size: entry.size,
          quantity: entry.quantity,
        };
      })
      .filter((x): x is BagItem => x !== null);
  });

  const [a11ySettings, setA11ySettings] = useState<A11ySettings>(() =>
    loadStoredJson('diva_a11y', {
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      screenReaderVerbose: true,
    })
  );

  const [activeCategory, setActiveCategory] = useState<CategorySlug>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [promoCode, setPromoCode] = useState('');

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);

  const [announcement, setAnnouncement] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const announce = useCallback((msg: string) => {
    setAnnouncement('');
    window.requestAnimationFrame(() => {
      setAnnouncement(msg);
    });
  }, []);

  // Persist user preferences, wishlist, viewed items, bag, and a11y settings
  useEffect(() => {
    try {
      window.localStorage.setItem('diva_style_prefs', JSON.stringify(preferences));
    } catch {
      // ignore storage quota errors
    }
  }, [preferences]);

  useEffect(() => {
    try {
      window.localStorage.setItem('diva_wishlist', JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('diva_viewed', JSON.stringify(viewedIds));
    } catch {
      // ignore
    }
  }, [viewedIds]);

  useEffect(() => {
    try {
      const compact = bagItems.map((b) => ({
        key: b.key,
        productId: b.product.id,
        variant: b.variant,
        size: b.size,
        quantity: b.quantity,
      }));
      window.localStorage.setItem('diva_bag_v1', JSON.stringify(compact));
    } catch {
      // ignore
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem('diva_a11y', JSON.stringify(a11ySettings));
    } catch {
      // ignore
    }
    const root = document.documentElement;
    root.classList.toggle('a11y-high-contrast', a11ySettings.highContrast);
    root.classList.toggle('a11y-large-text', a11ySettings.largeText);
    root.classList.toggle('a11y-reduced-motion', a11ySettings.reducedMotion);
  }, [a11ySettings]);

  // '/' shortcut focuses search when user is not inside an editable field
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const bagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const recommendations = useMemo(
    () =>
      scoreRecommendations(PRODUCTS, preferences, {
        viewedIds,
        wishlistIds,
        bagIds: bagItems.map((b) => b.product.id),
      }),
    [preferences, viewedIds, wishlistIds, bagItems]
  );

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const navigateToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: a11ySettings.reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleSelectCollection = (category: CategorySlug) => {
    setActiveCategory(category);
    navigateToSection('shop');
    announce(`Showing ${category === 'All' ? 'all collections' : category}.`);
  };

  const handleOpenSearch = () => {
    navigateToSection('shop');
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 150);
  };

  const handleToggleWishlist = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      if (product) {
        announce(
          exists
            ? `Removed ${product.name} from wishlist.`
            : `Saved ${product.name} to wishlist.`
        );
      }
      return next;
    });
  };

  const handleAddToBag = (product: Product, variantLabel?: string, size?: string) => {
    const chosenVariant = variantLabel || product.variants[0]?.label || 'Classic';
    const chosenSize = size ?? product.sizes?.[0];
    const key = `${product.id}__${chosenVariant}__${chosenSize ?? 'onesize'}`;

    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          product,
          variant: chosenVariant,
          size: chosenSize,
          quantity: 1,
        },
      ];
    });
    setBagOpen(true);
    announce(`Added ${product.name} to your shopping bag.`);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveBagItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
    announce('Item removed from shopping bag.');
  };

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setViewedIds((prev) => (prev.includes(product.id) ? prev : [...prev.slice(-9), product.id]));
  };

  const handleOrderConfirmed = () => {
    setBagItems([]);
    setPromoCode('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-espresso-dark">
      {/* Screen Reader Live Announcements */}
      <div
        role="status"
        aria-live={a11ySettings.screenReaderVerbose ? 'polite' : 'off'}
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>

      <Header
        bagCount={bagCount}
        wishlistCount={wishlistIds.length}
        onOpenSearch={handleOpenSearch}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onOpenAccessibility={() => setA11yOpen(true)}
        onNavigateSection={navigateToSection}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          onDiscoverClick={() => navigateToSection('collections')}
          onPersonalizeClick={() => navigateToSection('personalized')}
        />

        <CollectionsStrip onSelectCollection={handleSelectCollection} />

        <SeasonEditBanner onShopEdit={() => handleSelectCollection('All')} />

        <PersonalizationSection
          preferences={preferences}
          recommendations={recommendations}
          wishlistIds={wishlistIds}
          onChangePreferences={(next) => {
            setPreferences(next);
            announce('Updated your personal style recommendations.');
          }}
          onToggleWishlist={handleToggleWishlist}
          onAddToBag={(p) => handleAddToBag(p)}
          onQuickView={handleQuickView}
        />

        <ProductCatalog
          products={PRODUCTS}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          wishlistIds={wishlistIds}
          searchInputRef={searchInputRef}
          onCategoryChange={setActiveCategory}
          onSearchChange={setSearchQuery}
          onAnnounce={announce}
          onToggleWishlist={handleToggleWishlist}
          onAddToBag={(p) => handleAddToBag(p)}
          onQuickView={handleQuickView}
        />
      </main>

      <NewsletterFooter
        onSelectCategory={handleSelectCollection}
        onNavigateSection={navigateToSection}
      />

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={quickViewProduct}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
      />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        promoCode={promoCode}
        allProducts={PRODUCTS}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveBagItem}
        onApplyPromo={setPromoCode}
        onQuickAddPair={(p) => handleAddToBag(p)}
        onProceedToCheckout={() => {
          setBagOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <WishlistDrawer
        open={wishlistOpen}
        products={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onMoveToBag={(p) => {
          setWishlistOpen(false);
          handleAddToBag(p);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={bagItems}
        promoCode={promoCode}
        onClose={() => setCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
        onAnnounce={announce}
      />

      <AccessibilityModal
        open={a11yOpen}
        settings={a11ySettings}
        lastAnnouncement={announcement}
        onClose={() => setA11yOpen(false)}
        onChange={(next) => {
          setA11ySettings(next);
          announce('Updated accessibility settings.');
        }}
        onSpeakSample={() =>
          announce(
            `Diva Apparel storefront active. You have ${bagCount} items in your bag and ${wishlistIds.length} saved items.`
          )
        }
      />
    </div>
  );
}
