import type { CategorySlug, FinishType, OccasionType, Product, StyleMood } from '../data/catalog';

export interface UserPreferences {
  mood: StyleMood | 'Any';
  finish: FinishType | 'Any';
  occasion: OccasionType | 'Any';
  maxBudget: number | null;
  preferredCategories: Exclude<CategorySlug, 'All'>[];
}

export interface BehaviorSignals {
  viewedIds: string[];
  wishlistIds: string[];
  bagIds: string[];
}

export interface RecommendedProduct {
  product: Product;
  score: number;
  matchPercent: number;
  reasons: string[];
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  mood: 'Everyday Chic',
  finish: '18k Gold',
  occasion: 'Any',
  maxBudget: null,
  preferredCategories: [],
};

const SYNONYM_MAP: Record<string, string[]> = {
  earings: ['earrings', 'earring', 'hoops', 'drops'],
  earing: ['earrings', 'earring', 'hoops', 'drops'],
  earring: ['earrings', 'hoops', 'drops'],
  earrings: ['earrings', 'hoops', 'drops'],
  bangle: ['bangles', 'cuff', 'kundan'],
  bangles: ['bangles', 'cuff', 'kundan'],
  kada: ['bangles', 'cuff'],
  kadas: ['bangles', 'cuff'],
  bracelet: ['bangles', 'cuff'],
  chain: ['chains', 'herringbone', 'necklace'],
  chains: ['chains', 'herringbone', 'necklace'],
  necklace: ['necklaces', 'pendant', 'chain', 'medallion'],
  necklaces: ['necklaces', 'pendant', 'chain', 'medallion'],
  pendant: ['necklaces', 'medallion'],
  sling: ['sling bags', 'crossbody', 'clutch'],
  crossbody: ['sling bags', 'crossbody'],
  bag: ['bags', 'sling bags', 'handbag', 'carryall', 'crossbody'],
  bags: ['bags', 'sling bags', 'handbag', 'carryall', 'crossbody'],
  purse: ['bags', 'sling bags', 'handbag'],
  clothing: ['apparel', 'blazer', 'top', 'trouser'],
  clothes: ['apparel', 'blazer', 'top', 'trouser'],
  dress: ['apparel', 'blazer', 'top', 'trouser'],
  jacket: ['apparel', 'blazer'],
  jackets: ['apparel', 'blazer'],
  pants: ['trouser', 'trousers', 'apparel'],
};

export interface SearchFilterResult {
  products: Product[];
  interpretedPriceLimit: number | null;
  normalizedTokens: string[];
}

export function searchCatalog(
  products: Product[],
  rawQuery: string,
  activeCategory: CategorySlug = 'All'
): SearchFilterResult {
  const categoryFiltered =
    activeCategory === 'All'
      ? products
      : products.filter((p) => p.category === activeCategory);

  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) {
    return {
      products: categoryFiltered,
      interpretedPriceLimit: null,
      normalizedTokens: [],
    };
  }

  let interpretedPriceLimit: number | null = null;
  const priceMatch = trimmed.match(/(?:under|below|less than|<=?)\s*(?:rs\.?|inr|₹)?\s*(\d{3,5})/i);
  if (priceMatch) {
    interpretedPriceLimit = Number.parseInt(priceMatch[1], 10);
  }

  const cleanedQuery = trimmed
    .replace(/(?:under|below|less than|<=?)\s*(?:rs\.?|inr|₹)?\s*\d{3,5}/gi, '')
    .replace(/[^\w\s]/g, ' ')
    .trim();

  const stopWords = new Set(['show', 'me', 'find', 'for', 'women', 'woman', 'a', 'an', 'the', 'with', 'and', 'in']);
  const tokens = cleanedQuery
    .split(/\s+/)
    .filter((t) => t.length > 0 && !stopWords.has(t));

  const results = categoryFiltered.filter((product) => {
    if (interpretedPriceLimit !== null && product.priceInr > interpretedPriceLimit) {
      return false;
    }
    if (tokens.length === 0) {
      return true;
    }

    const haystack = [
      product.name,
      product.category,
      product.subCategory,
      product.description,
      product.finish,
      ...product.moods,
      ...product.occasions,
      ...product.searchKeywords,
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => {
      const expansions = SYNONYM_MAP[token] || [token];
      return expansions.some((term) => haystack.includes(term)) || haystack.includes(token);
    });
  });

  return {
    products: results,
    interpretedPriceLimit,
    normalizedTokens: tokens,
  };
}

export function scoreRecommendations(
  products: Product[],
  prefs: UserPreferences,
  signals: BehaviorSignals
): RecommendedProduct[] {
  const bagProducts = products.filter((p) => signals.bagIds.includes(p.id));
  const wishlistProducts = products.filter((p) => signals.wishlistIds.includes(p.id));
  const pairedBoostIds = new Set<string>();
  const affinityCategories = new Set<string>();

  for (const p of [...bagProducts, ...wishlistProducts]) {
    affinityCategories.add(p.category);
    for (const pairId of p.pairsWithIds) {
      pairedBoostIds.add(pairId);
    }
  }

  const scored: RecommendedProduct[] = products.map((product) => {
    let score = 35; // baseline quality score
    const reasons: string[] = [];

    if (prefs.mood !== 'Any' && product.moods.includes(prefs.mood)) {
      score += 24;
      reasons.push(`Matches ${prefs.mood}`);
    }

    if (prefs.finish !== 'Any' && product.finish === prefs.finish) {
      score += 20;
      reasons.push(`${prefs.finish} finish`);
    }

    if (prefs.occasion !== 'Any' && product.occasions.includes(prefs.occasion)) {
      score += 15;
      reasons.push(`Ideal for ${prefs.occasion}`);
    }

    if (prefs.preferredCategories.includes(product.category)) {
      score += 16;
      reasons.push(`Favorite category: ${product.category}`);
    }

    if (prefs.maxBudget !== null) {
      if (product.priceInr <= prefs.maxBudget) {
        score += 12;
        reasons.push(`Within ₹${prefs.maxBudget.toLocaleString('en-IN')}`);
      } else {
        score -= 22;
      }
    }

    if (pairedBoostIds.has(product.id) && !signals.bagIds.includes(product.id)) {
      score += 22;
      reasons.push('Pairs with items in your bag');
    } else if (affinityCategories.has(product.category) && !signals.bagIds.includes(product.id)) {
      score += 8;
    }

    if (signals.viewedIds.includes(product.id)) {
      score += 5;
    }

    // Slight boost for highly rated pieces
    score += Math.round((product.rating - 4.5) * 10);

    if (reasons.length === 0) {
      reasons.push(product.featured ? 'Diva Atelier Favourite' : `${product.category} Essential`);
    }

    const clampedMatch = Math.max(62, Math.min(99, Math.round(score)));
    return {
      product,
      score,
      matchPercent: clampedMatch,
      reasons: reasons.slice(0, 2),
    };
  });

  return scored.sort((a, b) => {
    // Keep already-in-bag items lower if there are unbagged recommendations
    const aInBag = signals.bagIds.includes(a.product.id) ? 1 : 0;
    const bInBag = signals.bagIds.includes(b.product.id) ? 1 : 0;
    if (aInBag !== bInBag) return aInBag - bInBag;
    if (b.score !== a.score) return b.score - a.score;
    return b.product.rating - a.product.rating;
  });
}
