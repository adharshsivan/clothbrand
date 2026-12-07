import { Mic, MicOff, Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { CategorySlug, Product } from '../data/catalog';
import { searchCatalog } from '../utils/recommendations';
import { ProductCard } from './ProductCard';

export type SortOrder = 'featured' | 'price-asc' | 'price-desc' | 'rating';

interface ProductCatalogProps {
  products: Product[];
  activeCategory: CategorySlug;
  searchQuery: string;
  wishlistIds: string[];
  searchInputRef: RefObject<HTMLInputElement | null>;
  onCategoryChange: (category: CategorySlug) => void;
  onSearchChange: (query: string) => void;
  onAnnounce: (message: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

const CATEGORIES: CategorySlug[] = [
  'All',
  'Bangles',
  'Earrings',
  'Chains',
  'Necklaces',
  'Bags',
  'Sling Bags',
  'Apparel',
];

const VOICE_SUGGESTIONS = [
  'Gold bangles under 2000',
  'Sculpted earrings',
  'Cognac sling bag',
  'Layered gold chain',
  'Linen blazer',
];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function ProductCatalog({
  products,
  activeCategory,
  searchQuery,
  wishlistIds,
  searchInputRef,
  onCategoryChange,
  onSearchChange,
  onAnnounce,
  onToggleWishlist,
  onAddToBag,
  onQuickView,
}: ProductCatalogProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [isListening, setIsListening] = useState(false);
  const [voicePanelOpen, setVoicePanelOpen] = useState(false);
  const [voiceStatusText, setVoiceStatusText] = useState<string>('');
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const searchResult = searchCatalog(products, searchQuery, activeCategory);
  const filteredProducts = [...searchResult.products].sort((a, b) => {
    if (sortOrder === 'price-asc') return a.priceInr - b.priceInr;
    if (sortOrder === 'price-desc') return b.priceInr - a.priceInr;
    if (sortOrder === 'rating') return b.rating - a.rating;
    return Number(b.featured) - Number(a.featured);
  });

  const handleToggleVoiceSearch = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setVoiceStatusText('Voice search paused.');
      onAnnounce('Voice search paused.');
      return;
    }

    setVoicePanelOpen(true);

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceStatusText(
        'Live microphone is unavailable in this browser. Select a spoken phrase below or type in search.'
      );
      onAnnounce('Microphone unavailable. Choose a voice prompt suggestion or type to search.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      setIsListening(true);
      setVoiceStatusText('Listening... Speak e.g. "Gold bangles under 2000" or "Sling bag".');
      onAnnounce('Listening for voice search query.');

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          onSearchChange(transcript);
          setVoiceStatusText(`Heard: "${transcript}"`);
          onAnnounce(`Searched for ${transcript}`);
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
        setVoiceStatusText(
          'Microphone permission was declined or unavailable. Tap a spoken phrase below or type your search.'
        );
        onAnnounce('Microphone could not start. Use a spoken phrase suggestion or keyboard search.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceStatusText('Microphone unavailable. Choose a quick voice phrase below.');
    }
  };

  const applyVoiceSample = (phrase: string) => {
    onCategoryChange('All');
    onSearchChange(phrase);
    setVoiceStatusText(`Applied voice query: "${phrase}"`);
    onAnnounce(`Showing results for ${phrase}`);
  };

  return (
    <section
      id="shop"
      aria-labelledby="catalog-heading"
      className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-taupe mb-2">
            <span>Handpicked With Love</span>
            <span className="h-px w-8 bg-taupe-muted/50" aria-hidden="true" />
          </div>
          <h2 id="catalog-heading" className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-dark">
            The Diva favourites & collection
          </h2>
        </div>

        <p className="text-sm text-taupe tabular-nums" aria-live="polite">
          Showing {filteredProducts.length} of {products.length} pieces
        </p>
      </div>

      {/* Accessible Search + Voice Search + Sort Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <label htmlFor="catalog-search-input" className="sr-only">
            Search women's clothing, bangles, earrings, chains, necklaces, and sling bags
          </label>
          <Search
            className="w-4 h-4 text-taupe absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="catalog-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder='Search bangles, earrings, chains, sling bags, or "under 2000"...'
            className="w-full bg-cream border border-sand-deep rounded-lg pl-10 pr-24 py-2.5 text-sm text-espresso-dark placeholder:text-taupe-muted min-h-[44px]"
          />

          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onAnnounce('Search cleared.');
                }}
                aria-label="Clear search query"
                className="p-1.5 rounded text-taupe hover:text-espresso-dark hover:bg-sand transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleVoiceSearch}
              aria-pressed={isListening}
              aria-label={isListening ? 'Stop voice search' : 'Search by voice'}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors min-h-[34px] ${
                isListening
                  ? 'bg-espresso text-cream'
                  : 'bg-sand text-espresso-dark hover:bg-sand-deep'
              }`}
            >
              {isListening ? (
                <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isListening ? 'Listening' : 'Voice'}</span>
            </button>
          </div>
        </div>

        <div className="shrink-0">
          <label htmlFor="catalog-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="catalog-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="w-full md:w-48 bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>
      </div>

      {/* Voice Search Assistance Drawer */}
      {voicePanelOpen && (
        <div
          className="mb-6 bg-sand/70 border border-sand-deep rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          role="region"
          aria-label="Voice search controls"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-espresso-dark" aria-live="polite">
              {voiceStatusText || 'Speak or choose a natural voice command:'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {VOICE_SUGGESTIONS.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => applyVoiceSample(phrase)}
                  className="px-3 py-1.5 rounded-md bg-cream border border-sand-deep text-xs font-medium text-espresso-dark hover:bg-espresso hover:text-cream transition-colors min-h-[36px] whitespace-nowrap"
                >
                  “{phrase}”
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              recognitionRef.current?.stop();
              setIsListening(false);
              setVoicePanelOpen(false);
            }}
            aria-label="Close voice search panel"
            className="self-start sm:self-center p-2 rounded-md text-espresso-dark hover:bg-sand-deep transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter collection by category"
        className="flex items-center gap-2 overflow-x-auto pb-2 mb-8"
      >
        {CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                onCategoryChange(category);
                onAnnounce(`Filtered catalog to ${category}`);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                active
                  ? 'bg-espresso text-cream'
                  : 'bg-sand/70 text-espresso-dark hover:bg-sand-deep border border-sand-deep'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="bg-sand/45 border border-sand-deep rounded-xl p-10 text-center space-y-4">
          <h3 className="font-serif text-2xl font-semibold text-espresso-dark">
            No matching pieces found
          </h3>
          <p className="text-sm text-taupe max-w-md mx-auto">
            Try clearing your search or switching back to All Categories to explore our bangles, earrings, chains, necklaces, sling bags, and apparel.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('All');
              onSearchChange('');
              onAnnounce('Filters reset. Showing all products.');
            }}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.12em] hover:bg-espresso-dark transition-colors min-h-[44px]"
          >
            Show All Pieces
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToBag={onAddToBag}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      )}
    </section>
  );
}
