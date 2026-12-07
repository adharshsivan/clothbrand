import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog';
import { searchCatalog, scoreRecommendations, DEFAULT_PREFERENCES } from './recommendations';

test('searchCatalog handles common misspellings like earings and voice budget queries', () => {
  const earringsResult = searchCatalog(PRODUCTS, 'earings');
  assert.ok(earringsResult.products.length >= 2);
  assert.ok(earringsResult.products.every((p) => p.category === 'Earrings'));

  const underBudget = searchCatalog(PRODUCTS, 'sling bag under 2000');
  assert.equal(underBudget.interpretedPriceLimit, 2000);
  assert.ok(underBudget.products.some((p) => p.id === 'minimalist-brass-sling'));
  assert.ok(underBudget.products.every((p) => p.priceInr <= 2000));
});

test('searchCatalog filters strictly by activeCategory when selected', () => {
  const banglesOnly = searchCatalog(PRODUCTS, 'gold', 'Bangles');
  assert.ok(banglesOnly.products.length >= 1);
  assert.ok(banglesOnly.products.every((p) => p.category === 'Bangles'));
});

test('scoreRecommendations prioritizes matching mood, finish, and bag pairings', () => {
  const ranked = scoreRecommendations(
    PRODUCTS,
    {
      ...DEFAULT_PREFERENCES,
      mood: 'Festive & Ethnic',
      finish: 'Pearl & Silver',
      occasion: 'Festive',
      maxBudget: 2500,
      preferredCategories: ['Bangles', 'Earrings'],
    },
    {
      viewedIds: [],
      wishlistIds: [],
      bagIds: [],
    }
  );

  const topTwoIds = ranked.slice(0, 2).map((r) => r.product.id);
  assert.ok(topTwoIds.includes('kundan-pearl-cuff'));
  assert.ok(topTwoIds.includes('pearl-drop-earrings'));
  assert.ok(ranked[0].reasons.length >= 1);
});

test('scoreRecommendations boosts complementary accessories paired with bagged items', () => {
  const ranked = scoreRecommendations(
    PRODUCTS,
    {
      mood: 'Any',
      finish: 'Any',
      occasion: 'Any',
      maxBudget: null,
      preferredCategories: [],
    },
    {
      viewedIds: [],
      wishlistIds: [],
      bagIds: ['chic-linen-blazer'],
    }
  );

  // chic-linen-blazer pairsWithIds: hammered-gold-bangles, cognac-saddle-bag
  const topFiveIds = ranked.slice(0, 5).map((r) => r.product.id);
  assert.ok(topFiveIds.includes('hammered-gold-bangles'));
  assert.ok(topFiveIds.includes('cognac-saddle-bag'));
  assert.notEqual(ranked[0].product.id, 'chic-linen-blazer');
});
