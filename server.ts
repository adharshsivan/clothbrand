import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { PRODUCTS, type CategorySlug } from './src/data/catalog';
import {
  calculateOrderTotals,
  isValidLuhn,
  maskCardNumber,
  validateExpiry,
  validateShippingDetails,
  validateUpiId,
  type PaymentMethod,
  type ShippingDetails,
} from './src/utils/checkout';
import {
  DEFAULT_PREFERENCES,
  scoreRecommendations,
  searchCatalog,
  type BehaviorSignals,
  type UserPreferences,
} from './src/utils/recommendations';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface OrderRecord {
  orderId: string;
  createdAt: string;
  status: 'Confirmed — Preparing Shipment';
  paymentMethod: PaymentMethod;
  paymentSummary: string;
  paymentToken: string;
  shipping: ShippingDetails;
  items: Array<{
    productId: string;
    name: string;
    variant: string;
    size?: string;
    quantity: number;
    unitPriceInr: number;
    lineTotalInr: number;
  }>;
  totals: ReturnType<typeof calculateOrderTotals>;
  estimatedDelivery: string;
}

const ordersStore = new Map<string, OrderRecord>();
const newsletterSubscribers = new Set<string>();

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'diva-apparel-storefront' });
  });

  app.get('/api/catalog', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const category = (typeof req.query.category === 'string' ? req.query.category : 'All') as CategorySlug;
    const result = searchCatalog(PRODUCTS, q, category);
    res.json({
      products: result.products,
      interpretedPriceLimit: result.interpretedPriceLimit,
      total: result.products.length,
    });
  });

  app.post('/api/recommendations', (req, res) => {
    const body = (req.body ?? {}) as {
      preferences?: Partial<UserPreferences>;
      signals?: Partial<BehaviorSignals>;
    };
    const prefs: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      ...(body.preferences ?? {}),
      preferredCategories: Array.isArray(body.preferences?.preferredCategories)
        ? body.preferences.preferredCategories
        : [],
    };
    const signals: BehaviorSignals = {
      viewedIds: Array.isArray(body.signals?.viewedIds) ? body.signals.viewedIds : [],
      wishlistIds: Array.isArray(body.signals?.wishlistIds) ? body.signals.wishlistIds : [],
      bagIds: Array.isArray(body.signals?.bagIds) ? body.signals.bagIds : [],
    };

    const ranked = scoreRecommendations(PRODUCTS, prefs, signals);
    res.json({ recommendations: ranked });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const alreadySubscribed = newsletterSubscribers.has(email);
    newsletterSubscribers.add(email);
    res.json({
      ok: true,
      alreadySubscribed,
      message: alreadySubscribed
        ? 'You are already on our Diva Atelier guest list.'
        : 'Welcome to Diva Apparel. Use code DIVA10 for 10% off your first order.',
    });
  });

  app.post('/api/checkout/process', (req, res) => {
    const payload = (req.body ?? {}) as {
      items?: Array<{ productId?: string; variant?: string; size?: string; quantity?: number }>;
      promoCode?: string;
      shipping?: Partial<ShippingDetails>;
      paymentMethod?: PaymentMethod;
      paymentDetails?: {
        cardholderName?: string;
        cardNumber?: string;
        expiry?: string;
        cvv?: string;
        upiId?: string;
        bankCode?: string;
      };
    };

    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    // Resolve items strictly against authoritative server catalog prices
    const resolvedItems: OrderRecord['items'] = [];
    for (const reqItem of payload.items) {
      const product = PRODUCTS.find((p) => p.id === reqItem.productId);
      const quantity = Number.isInteger(reqItem.quantity) && (reqItem.quantity ?? 0) > 0 && (reqItem.quantity ?? 0) <= 20
        ? (reqItem.quantity as number)
        : 0;
      if (!product || quantity <= 0) {
        res.status(400).json({ error: 'One or more items in your bag are invalid.' });
        return;
      }
      resolvedItems.push({
        productId: product.id,
        name: product.name,
        variant: typeof reqItem.variant === 'string' && reqItem.variant.trim() ? reqItem.variant.trim() : product.variants[0].label,
        size: typeof reqItem.size === 'string' ? reqItem.size.trim() : undefined,
        quantity,
        unitPriceInr: product.priceInr,
        lineTotalInr: product.priceInr * quantity,
      });
    }

    const shipping: ShippingDetails = {
      fullName: String(payload.shipping?.fullName ?? '').trim(),
      email: String(payload.shipping?.email ?? '').trim(),
      phone: String(payload.shipping?.phone ?? '').trim(),
      address: String(payload.shipping?.address ?? '').trim(),
      city: String(payload.shipping?.city ?? '').trim(),
      postalCode: String(payload.shipping?.postalCode ?? '').trim(),
    };

    const shippingErrors = validateShippingDetails(shipping);
    if (Object.keys(shippingErrors).length > 0) {
      res.status(400).json({
        error: 'Please check your delivery details.',
        fieldErrors: shippingErrors,
      });
      return;
    }

    const paymentMethod = payload.paymentMethod;
    if (!paymentMethod || !['card', 'upi', 'netbanking', 'cod'].includes(paymentMethod)) {
      res.status(400).json({ error: 'Please select a valid payment method.' });
      return;
    }

    let paymentSummary = '';
    const details = payload.paymentDetails ?? {};

    if (paymentMethod === 'card') {
      const cardName = String(details.cardholderName ?? '').trim();
      const cardNumber = String(details.cardNumber ?? '');
      const expiry = String(details.expiry ?? '');
      const cvv = String(details.cvv ?? '').trim();

      if (cardName.length < 2) {
        res.status(400).json({ error: 'Enter the cardholder name.' });
        return;
      }
      if (!isValidLuhn(cardNumber)) {
        res.status(400).json({ error: 'Enter a valid card number.' });
        return;
      }
      if (!validateExpiry(expiry)) {
        res.status(400).json({ error: 'Card expiry must be a valid future MM/YY date.' });
        return;
      }
      if (!/^\d{3,4}$/.test(cvv)) {
        res.status(400).json({ error: 'Enter a valid 3 or 4 digit security code (CVV).' });
        return;
      }
      paymentSummary = `Card ${maskCardNumber(cardNumber)} · Tokenized TLS Checkout`;
    } else if (paymentMethod === 'upi') {
      const upiId = String(details.upiId ?? '').trim();
      if (!validateUpiId(upiId)) {
        res.status(400).json({ error: 'Enter a valid UPI ID (e.g. name@okaxis).' });
        return;
      }
      paymentSummary = `UPI Instant Pay (${upiId})`;
    } else if (paymentMethod === 'netbanking') {
      const allowedBanks: Record<string, string> = {
        HDFC: 'HDFC Bank',
        ICICI: 'ICICI Bank',
        SBI: 'State Bank of India',
        AXIS: 'Axis Bank',
      };
      const bankCode = String(details.bankCode ?? '').toUpperCase();
      if (!allowedBanks[bankCode]) {
        res.status(400).json({ error: 'Select a supported bank for NetBanking.' });
        return;
      }
      paymentSummary = `NetBanking (${allowedBanks[bankCode]})`;
    } else {
      paymentSummary = 'Cash on Delivery (Pay via Cash or UPI at Doorstep)';
    }

    const totals = calculateOrderTotals(
      resolvedItems.map((i) => ({
        productId: i.productId,
        priceInr: i.unitPriceInr,
        quantity: i.quantity,
      })),
      typeof payload.promoCode === 'string' ? payload.promoCode : ''
    );

    const orderSuffix = crypto.randomInt(1000, 9999);
    const orderId = `DA-2026-${orderSuffix}`;
    const paymentToken = `tok_${crypto.randomBytes(8).toString('hex')}`;

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    const estimatedDelivery = deliveryDate.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    const record: OrderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      status: 'Confirmed — Preparing Shipment',
      paymentMethod,
      paymentSummary,
      paymentToken,
      shipping,
      items: resolvedItems,
      totals,
      estimatedDelivery,
    };

    ordersStore.set(orderId, record);

    res.status(200).json({ ok: true, order: record });
  });

  app.get('/api/orders/:orderId', (req, res) => {
    const orderId = String(req.params.orderId ?? '').trim();
    const order = ordersStore.get(orderId);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Diva Apparel server listening on http://0.0.0.0:${port}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start Diva Apparel server:', err);
  process.exit(1);
});
