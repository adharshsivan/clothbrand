export type CategorySlug =
  | 'All'
  | 'Bangles'
  | 'Earrings'
  | 'Chains'
  | 'Necklaces'
  | 'Bags'
  | 'Sling Bags'
  | 'Apparel';

export type StyleMood =
  | 'Everyday Chic'
  | 'Minimalist'
  | 'Festive & Ethnic'
  | 'Evening Glam';

export type FinishType =
  | '18k Gold'
  | 'Rose Gold'
  | 'Pearl & Silver'
  | 'Cognac Leather'
  | 'Natural Linen';

export type OccasionType =
  | 'Workwear'
  | 'Brunch & Day'
  | 'Festive'
  | 'Evening';

export interface ProductVariant {
  label: string;
  swatchHex: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategorySlug, 'All'>;
  subCategory: string;
  priceInr: number;
  imageUrl: string;
  imageFocus?: string;
  svgArt?: 'pearl-cuff' | 'pearl-drops' | 'snake-chain' | 'medallion-necklace' | 'knit-top' | 'wide-trouser' | 'quilted-sling' | 'cognac-tote';
  altText: string;
  description: string;
  craftsmanship: string;
  moods: StyleMood[];
  finish: FinishType;
  occasions: OccasionType[];
  variants: ProductVariant[];
  sizes?: string[];
  rating: number;
  reviewCount: number;
  featured: boolean;
  pairsWithIds: string[];
  badgeText?: string;
  searchKeywords: string[];
}

export interface CollectionTile {
  id: string;
  title: string;
  subtitle: string;
  filterCategory: CategorySlug;
  imageUrl: string;
  imageFocus?: string;
  itemCountLabel: string;
}

export const HERO_IMAGE_URL = '/src/assets/images/hero_diva_editorial_1796633825770.jpg';
export const SEASON_EDIT_BANNER_URL = '/src/assets/images/season_edit_banner_1796633825802.jpg';

export const COLLECTION_TILES: CollectionTile[] = [
  {
    id: 'col-apparel',
    title: 'Tailored Apparel',
    subtitle: 'Blazers, knits & wide-leg trousers',
    filterCategory: 'Apparel',
    imageUrl: '/src/assets/images/product_chic_apparel_1796633827214.jpg',
    imageFocus: 'center 35%',
    itemCountLabel: '4 signature pieces',
  },
  {
    id: 'col-bangles',
    title: 'Bangles & Cuffs',
    subtitle: 'Hammered 18k gold & kundan cuffs',
    filterCategory: 'Bangles',
    imageUrl: '/src/assets/images/product_bangles_gold_1796633826344.jpg',
    imageFocus: 'center center',
    itemCountLabel: '2 handcrafted sets',
  },
  {
    id: 'col-jewelry',
    title: 'Earrings & Necklaces',
    subtitle: 'Sculpted hoops, chains & pendants',
    filterCategory: 'Earrings',
    imageUrl: '/src/assets/images/product_earrings_necklace_1796633826356.jpg',
    imageFocus: 'center center',
    itemCountLabel: '4 heirloom designs',
  },
  {
    id: 'col-bags',
    title: 'Bags & Sling Bags',
    subtitle: 'Supple calfskin & brass clasps',
    filterCategory: 'Sling Bags',
    imageUrl: '/src/assets/images/product_sling_bag_1796633826896.jpg',
    imageFocus: 'center center',
    itemCountLabel: '2 everyday icons',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'chic-linen-blazer',
    name: 'The Chic Linen Blazer',
    category: 'Apparel',
    subCategory: 'Jackets',
    priceInr: 2499,
    imageUrl: '/src/assets/images/product_chic_apparel_1796633827214.jpg',
    imageFocus: '50% 25%',
    altText: 'Tailored ivory linen women blazer with mother-of-pearl buttons styled on travertine stone',
    description:
      'Relaxed single-breasted tailoring cut from breathable European flax linen with soft shoulder structure and horn buttons.',
    craftsmanship: '100% breathable flax linen · lined in organic cotton voile.',
    moods: ['Minimalist', 'Everyday Chic'],
    finish: 'Natural Linen',
    occasions: ['Workwear', 'Brunch & Day'],
    variants: [
      { label: 'Warm Ivory', swatchHex: '#EFE8DA' },
      { label: 'Oatmeal Sand', swatchHex: '#D7C5AC' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    rating: 4.9,
    reviewCount: 128,
    featured: true,
    pairsWithIds: ['hammered-gold-bangles', 'cognac-saddle-bag'],
    badgeText: 'Bestseller',
    searchKeywords: ['blazer', 'jacket', 'linen', 'coat', 'suit', 'ivory', 'clothing'],
  },
  {
    id: 'hammered-gold-bangles',
    name: 'Hammered 18k Gold Bangle Trio',
    category: 'Bangles',
    subCategory: 'Bangles',
    priceInr: 1799,
    imageUrl: '/src/assets/images/product_bangles_gold_1796633826344.jpg',
    imageFocus: 'center center',
    altText: 'Set of three hammered 18k gold plated bangles resting on cream travertine stone',
    description:
      'Three artisanal bangles hand-textured for subtle golden light reflection—wear stacked together or solo.',
    craftsmanship: '18k gold vermeil over hypoallergenic recycled brass · tarnish-resistant seal.',
    moods: ['Festive & Ethnic', 'Everyday Chic', 'Evening Glam'],
    finish: '18k Gold',
    occasions: ['Festive', 'Evening', 'Brunch & Day'],
    variants: [
      { label: '18k Brushed Gold', swatchHex: '#D4A853' },
      { label: 'Warm Rose Gold', swatchHex: '#D79E85' },
    ],
    sizes: ['2.4 (S)', '2.6 (M)', '2.8 (L)'],
    rating: 4.9,
    reviewCount: 214,
    featured: true,
    pairsWithIds: ['sculpted-dome-hoops', 'layered-herringbone-chain'],
    badgeText: 'Signature Set',
    searchKeywords: ['bangle', 'bangles', 'kadas', 'bracelet', 'gold', 'wrist', 'jewelry', 'jewellery'],
  },
  {
    id: 'sculpted-dome-hoops',
    name: 'Sculpted Gold Dome Hoops',
    category: 'Earrings',
    subCategory: 'Earrings',
    priceInr: 1299,
    imageUrl: '/src/assets/images/product_earrings_necklace_1796633826356.jpg',
    imageFocus: '72% 45%',
    altText: 'Pair of sculpted hammered 18k gold hoop earrings on cream travertine pedestal',
    description:
      'Featherlight hollow-core gold hoops with organic hammered facets and secure click-top hinges for all-day comfort.',
    craftsmanship: 'Nickel-free 18k gold plating · 4.2g featherweight comfort latch.',
    moods: ['Everyday Chic', 'Minimalist', 'Evening Glam'],
    finish: '18k Gold',
    occasions: ['Workwear', 'Brunch & Day', 'Evening'],
    variants: [
      { label: '18k Yellow Gold', swatchHex: '#D4A853' },
      { label: 'Champagne Gold', swatchHex: '#DEC28B' },
    ],
    rating: 4.8,
    reviewCount: 176,
    featured: true,
    pairsWithIds: ['sunburst-pendant-necklace', 'hammered-gold-bangles'],
    searchKeywords: ['earring', 'earrings', 'earings', 'hoops', 'gold', 'studs', 'jewelry'],
  },
  {
    id: 'minimalist-brass-sling',
    name: 'Minimalist Brass-Clasp Sling Bag',
    category: 'Sling Bags',
    subCategory: 'Sling Bags',
    priceInr: 1999,
    imageUrl: '/src/assets/images/product_sling_bag_1796633826896.jpg',
    imageFocus: 'center center',
    altText: 'Cognac brown grained leather crossbody sling bag with antique brass turn-lock clasp',
    description:
      'Compact hands-free crossbody sling bag crafted in supple pebbled leather with an adjustable strap and interior card slots.',
    craftsmanship: 'Full-grain pebbled leather · solid brushed antique brass hardware.',
    moods: ['Everyday Chic', 'Minimalist'],
    finish: 'Cognac Leather',
    occasions: ['Brunch & Day', 'Workwear', 'Evening'],
    variants: [
      { label: 'Cognac Tan', swatchHex: '#8E4E24' },
      { label: 'Espresso Brown', swatchHex: '#4A2C12' },
    ],
    rating: 4.9,
    reviewCount: 192,
    featured: true,
    pairsWithIds: ['chic-linen-blazer', 'sculpted-dome-hoops'],
    badgeText: 'Top Rated',
    searchKeywords: ['sling', 'sling bag', 'crossbody', 'bag', 'purse', 'handbag', 'leather', 'satchel'],
  },
  {
    id: 'espresso-knit-top',
    name: 'The Espresso Knit Top',
    category: 'Apparel',
    subCategory: 'Tops',
    priceInr: 1499,
    imageUrl: '/src/assets/images/product_chic_apparel_1796633827214.jpg',
    svgArt: 'knit-top',
    altText: 'Fine-gauge espresso brown women knit sweater top with clean crew neckline',
    description:
      'Ultra-soft combed cotton-silk knit top in rich espresso brown, designed to tuck effortlessly into high-waisted trousers.',
    craftsmanship: '70% combed organic cotton, 30% mulberry silk · breathable 14-gauge knit.',
    moods: ['Minimalist', 'Everyday Chic'],
    finish: 'Natural Linen',
    occasions: ['Workwear', 'Brunch & Day'],
    variants: [
      { label: 'Espresso Roast', swatchHex: '#4A2C12' },
      { label: 'Warm Ivory', swatchHex: '#EFE8DA' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    rating: 4.7,
    reviewCount: 94,
    featured: false,
    pairsWithIds: ['wide-leg-trouser', 'layered-herringbone-chain'],
    searchKeywords: ['top', 'tops', 'knit', 'sweater', 'blouse', 'shirt', 'brown', 'apparel'],
  },
  {
    id: 'wide-leg-trouser',
    name: 'The Wide-Leg Tailored Trouser',
    category: 'Apparel',
    subCategory: 'Trousers',
    priceInr: 1899,
    imageUrl: '/src/assets/images/product_chic_apparel_1796633827214.jpg',
    svgArt: 'wide-trouser',
    altText: 'High-waisted pleated camel beige wide-leg tailored women trousers',
    description:
      'Fluid high-rise trousers with twin front pleats and an elongated drape that moves gracefully from desk to dinner.',
    craftsmanship: 'Tencel-linen twill weave · concealed side pockets & elasticated back ease.',
    moods: ['Minimalist', 'Everyday Chic'],
    finish: 'Natural Linen',
    occasions: ['Workwear', 'Brunch & Day', 'Evening'],
    variants: [
      { label: 'Camel Sand', swatchHex: '#C29B6B' },
      { label: 'Mocha Taupe', swatchHex: '#82644A' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    rating: 4.8,
    reviewCount: 112,
    featured: false,
    pairsWithIds: ['espresso-knit-top', 'cognac-saddle-bag'],
    searchKeywords: ['trouser', 'trousers', 'pants', 'bottoms', 'wide leg', 'camel', 'apparel'],
  },
  {
    id: 'kundan-pearl-cuff',
    name: 'Kundan & Pearl Heritage Cuff',
    category: 'Bangles',
    subCategory: 'Bangles',
    priceInr: 2299,
    imageUrl: '/src/assets/images/product_bangles_gold_1796633826344.jpg',
    svgArt: 'pearl-cuff',
    altText: 'Handcrafted openable gold cuff bangle inlaid with baroque freshwater pearls',
    description:
      'An heirloom-inspired openable bangle cuff uniting hand-set kundan accents and luminous freshwater pearls.',
    craftsmanship: 'Hand-carved brass core · 22k antique gold finish & genuine freshwater pearls.',
    moods: ['Festive & Ethnic', 'Evening Glam'],
    finish: 'Pearl & Silver',
    occasions: ['Festive', 'Evening'],
    variants: [
      { label: 'Antique Gold & Pearl', swatchHex: '#DFC58B' },
      { label: 'Rose Gold & Pearl', swatchHex: '#D8A494' },
    ],
    sizes: ['Free Size (Hinged)'],
    rating: 4.9,
    reviewCount: 83,
    featured: false,
    pairsWithIds: ['pearl-drop-earrings', 'sunburst-pendant-necklace'],
    badgeText: 'Artisan Edit',
    searchKeywords: ['bangle', 'bangles', 'cuff', 'kundan', 'pearl', 'festive', 'ethnic', 'wedding'],
  },
  {
    id: 'pearl-drop-earrings',
    name: 'Freshwater Pearl Drop Earrings',
    category: 'Earrings',
    subCategory: 'Earrings',
    priceInr: 1599,
    imageUrl: '/src/assets/images/product_earrings_necklace_1796633826356.jpg',
    svgArt: 'pearl-drops',
    altText: 'Delicate baroque freshwater pearl drop earrings suspended from brushed gold bars',
    description:
      'Organic baroque freshwater pearls suspended beneath sleek architectural gold pins for soft movement around the face.',
    craftsmanship: 'Natural freshwater pearls · hypoallergenic sterling silver posts.',
    moods: ['Festive & Ethnic', 'Minimalist', 'Evening Glam'],
    finish: 'Pearl & Silver',
    occasions: ['Festive', 'Evening', 'Brunch & Day'],
    variants: [
      { label: 'Ivory Pearl & Gold', swatchHex: '#F3EEE4' },
      { label: 'Ivory Pearl & Silver', swatchHex: '#D4D6DA' },
    ],
    rating: 4.8,
    reviewCount: 69,
    featured: false,
    pairsWithIds: ['kundan-pearl-cuff', 'sunburst-pendant-necklace'],
    searchKeywords: ['earrings', 'earings', 'pearl', 'drops', 'jhumka', 'dangle', 'bridal', 'festive'],
  },
  {
    id: 'layered-herringbone-chain',
    name: 'Layered Herringbone Gold Chain',
    category: 'Chains',
    subCategory: 'Chains',
    priceInr: 1699,
    imageUrl: '/src/assets/images/product_earrings_necklace_1796633826356.jpg',
    svgArt: 'snake-chain',
    altText: 'Liquid-shine 18k gold herringbone snake chain resting flat against cream linen',
    description:
      'A fluid, mirror-smooth flat herringbone chain engineered to drape seamlessly along the collarbone without kinking.',
    craftsmanship: 'Waterproof PVD 18k gold over 316L stainless steel · 42cm + 5cm extender.',
    moods: ['Minimalist', 'Everyday Chic', 'Evening Glam'],
    finish: '18k Gold',
    occasions: ['Workwear', 'Brunch & Day', 'Evening'],
    variants: [
      { label: '18k Mirror Gold', swatchHex: '#D9AE57' },
      { label: 'Rose Gold', swatchHex: '#D99E86' },
    ],
    sizes: ['42 cm', '46 cm'],
    rating: 4.9,
    reviewCount: 151,
    featured: false,
    pairsWithIds: ['sunburst-pendant-necklace', 'sculpted-dome-hoops'],
    badgeText: 'Waterproof',
    searchKeywords: ['chain', 'chains', 'herringbone', 'snake chain', 'gold chain', 'collarbone'],
  },
  {
    id: 'sunburst-pendant-necklace',
    name: 'Sunburst Medallion Pendant Necklace',
    category: 'Necklaces',
    subCategory: 'Necklaces',
    priceInr: 1899,
    imageUrl: '/src/assets/images/product_earrings_necklace_1796633826356.jpg',
    imageFocus: '25% 65%',
    svgArt: 'medallion-necklace',
    altText: 'Layered 18k gold pendant necklace featuring a hammered coin medallion and vertical bar drop',
    description:
      'A dual-strand necklace pairing a hand-hammered coin medallion with a slender sculptural gold bar.',
    craftsmanship: '18k gold vermeil · adjustable twin lobster clasp (40cm & 46cm).',
    moods: ['Everyday Chic', 'Festive & Ethnic', 'Evening Glam'],
    finish: '18k Gold',
    occasions: ['Brunch & Day', 'Evening', 'Festive'],
    variants: [
      { label: '18k Gold', swatchHex: '#D4A853' },
      { label: 'Rose Gold', swatchHex: '#D79E85' },
    ],
    rating: 4.9,
    reviewCount: 137,
    featured: false,
    pairsWithIds: ['layered-herringbone-chain', 'hammered-gold-bangles'],
    searchKeywords: ['necklace', 'necklaces', 'pendant', 'locket', 'layered', 'medallion', 'chain'],
  },
  {
    id: 'cognac-saddle-bag',
    name: 'The Classic Cognac Carryall Bag',
    category: 'Bags',
    subCategory: 'Handbags',
    priceInr: 2999,
    imageUrl: '/src/assets/images/product_sling_bag_1796633826896.jpg',
    imageFocus: 'center center',
    svgArt: 'cognac-tote',
    altText: 'Structured cognac calfskin women handbag with top handle and detachable shoulder strap',
    description:
      'Our architectural top-handle handbag sized for daily essentials, notebook, and cosmetics with detachable crossbody strap.',
    craftsmanship: 'Vegetable-tanned leather · sueded cotton twill interior & zip pocket.',
    moods: ['Minimalist', 'Everyday Chic'],
    finish: 'Cognac Leather',
    occasions: ['Workwear', 'Brunch & Day'],
    variants: [
      { label: 'Rich Cognac', swatchHex: '#8E4E24' },
      { label: 'Warm Camel', swatchHex: '#B68352' },
    ],
    rating: 4.9,
    reviewCount: 164,
    featured: false,
    pairsWithIds: ['chic-linen-blazer', 'wide-leg-trouser'],
    badgeText: 'Signature Icon',
    searchKeywords: ['bag', 'bags', 'handbag', 'tote', 'satchel', 'purse', 'carryall', 'office bag'],
  },
  {
    id: 'ivory-quilted-sling',
    name: 'Ivory Quilted Chain Sling Bag',
    category: 'Sling Bags',
    subCategory: 'Sling Bags',
    priceInr: 2199,
    imageUrl: '/src/assets/images/product_sling_bag_1796633826896.jpg',
    svgArt: 'quilted-sling',
    altText: 'Soft ivory quilted leather evening sling bag with braided gold chain strap',
    description:
      'Supple diamond-quilted evening sling bag featuring a woven gold chain shoulder strap and magnetic flap closure.',
    craftsmanship: 'Buttery vegan nappa leather · diamond quilting & brushed gold chain strap.',
    moods: ['Evening Glam', 'Festive & Ethnic'],
    finish: '18k Gold',
    occasions: ['Evening', 'Festive', 'Brunch & Day'],
    variants: [
      { label: 'Ivory Cream', swatchHex: '#F2EAE0' },
      { label: 'Sand Taupe', swatchHex: '#CBB89D' },
    ],
    rating: 4.8,
    reviewCount: 98,
    featured: false,
    pairsWithIds: ['kundan-pearl-cuff', 'pearl-drop-earrings'],
    searchKeywords: ['sling', 'sling bag', 'clutch', 'evening bag', 'chain bag', 'ivory', 'crossbody'],
  },
];
