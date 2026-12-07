import { Building2, CheckCircle2, CreditCard, Lock, Smartphone, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  calculateOrderTotals,
  formatInr,
  isValidLuhn,
  validateExpiry,
  validateShippingDetails,
  validateUpiId,
  type PaymentMethod,
  type ShippingDetails,
} from '../utils/checkout';
import type { BagItem } from './BagDrawer';

interface VerifiedOrder {
  orderId: string;
  status: string;
  paymentSummary: string;
  paymentToken: string;
  estimatedDelivery: string;
  shipping: ShippingDetails;
  totals: ReturnType<typeof calculateOrderTotals>;
  items: Array<{
    productId: string;
    name: string;
    variant: string;
    size?: string;
    quantity: number;
    lineTotalInr: number;
  }>;
}

interface CheckoutModalProps {
  open: boolean;
  items: BagItem[];
  promoCode: string;
  onClose: () => void;
  onOrderConfirmed: (orderId: string) => void;
  onAnnounce: (msg: string) => void;
}

export function CheckoutModal({
  open,
  items,
  promoCode,
  onClose,
  onOrderConfirmed,
  onAnnounce,
}: CheckoutModalProps) {
  const [step, setStep] = useState<'shipping' | 'payment' | 'confirmed'>('shipping');
  const [shipping, setShipping] = useState<ShippingDetails>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');

  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bankCode, setBankCode] = useState('HDFC');

  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [verifiedOrder, setVerifiedOrder] = useState<VerifiedOrder | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === 'confirmed' && items.length > 0) {
      setStep('shipping');
      setVerifiedOrder(null);
      setPaymentError('');
    }
  }, [open, items.length, step]);

  if (!open) return null;

  const totals = calculateOrderTotals(
    items.map((i) => ({
      productId: i.product.id,
      priceInr: i.product.priceInr,
      quantity: i.quantity,
    })),
    promoCode
  );

  const handleShippingNext = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateShippingDetails(shipping);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      onAnnounce('Please correct the highlighted delivery fields.');
      return;
    }
    setPaymentError('');
    setStep('payment');
    onAnnounce('Delivery address saved. Choose your payment method.');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    if (paymentMethod === 'card') {
      if (cardholderName.trim().length < 2) {
        setPaymentError('Please enter the name on the card.');
        return;
      }
      if (!isValidLuhn(cardNumber)) {
        setPaymentError('Enter a valid card number (e.g. test Visa 4111 1111 1111 1111).');
        return;
      }
      if (!validateExpiry(expiry)) {
        setPaymentError('Enter a valid future expiry date (MM/YY).');
        return;
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        setPaymentError('Enter a valid 3 or 4 digit security code.');
        return;
      }
    } else if (paymentMethod === 'upi') {
      if (!validateUpiId(upiId)) {
        setPaymentError('Enter a valid UPI ID such as ananya@okaxis.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/checkout/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.product.id,
            variant: i.variant,
            size: i.size,
            quantity: i.quantity,
          })),
          promoCode,
          shipping,
          paymentMethod,
          paymentDetails: {
            cardholderName,
            cardNumber,
            expiry,
            cvv,
            upiId,
            bankCode,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.order) {
        setPaymentError(data.error ?? 'Payment authorization failed. Please verify your details.');
        onAnnounce(data.error ?? 'Payment error');
        return;
      }

      setVerifiedOrder(data.order);
      setStep('confirmed');
      onOrderConfirmed(data.order.orderId);
      onAnnounce(`Order ${data.order.orderId} confirmed!`);
    } catch {
      setPaymentError('Network error while connecting to payment gateway. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-dark/60 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        className="w-full max-w-2xl bg-cream border border-sand-deep rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-sand-deep bg-sand/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-espresso" aria-hidden="true" />
            <h2 id="checkout-modal-title" className="font-serif text-2xl font-semibold text-espresso-dark">
              {step === 'confirmed' ? 'Order Confirmed' : 'Secure Checkout Gateway'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-10 h-10 rounded-full hover:bg-sand flex items-center justify-center text-espresso-dark"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {step !== 'confirmed' && (
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] border-b border-sand-deep pb-3">
              <span className={step === 'shipping' ? 'font-bold text-espresso-dark' : 'text-taupe'}>
                01. Delivery Address
              </span>
              <span className={step === 'payment' ? 'font-bold text-espresso-dark' : 'text-taupe'}>
                02. Payment Gateway
              </span>
              <span className="font-semibold text-espresso-dark tabular-nums">
                Total: {formatInr(totals.totalInr)}
              </span>
            </div>
          )}

          {step === 'shipping' && (
            <form onSubmit={handleShippingNext} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ship-name" className="block text-xs font-semibold text-espresso-dark mb-1">
                    Full Name
                  </label>
                  <input
                    id="ship-name"
                    type="text"
                    required
                    value={shipping.fullName}
                    onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    placeholder="Ananya Sharma"
                    className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                  />
                  {fieldErrors.fullName && (
                    <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ship-email" className="block text-xs font-semibold text-espresso-dark mb-1">
                    Email for Receipt
                  </label>
                  <input
                    id="ship-email"
                    type="email"
                    required
                    value={shipping.email}
                    onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                    aria-invalid={Boolean(fieldErrors.email)}
                    placeholder="ananya@example.com"
                    className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ship-phone" className="block text-xs font-semibold text-espresso-dark mb-1">
                    Mobile Number
                  </label>
                  <input
                    id="ship-phone"
                    type="tel"
                    required
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    placeholder="9876543210"
                    className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                  />
                  {fieldErrors.phone && (
                    <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ship-postal" className="block text-xs font-semibold text-espresso-dark mb-1">
                    PIN / Postal Code
                  </label>
                  <input
                    id="ship-postal"
                    type="text"
                    required
                    value={shipping.postalCode}
                    onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                    aria-invalid={Boolean(fieldErrors.postalCode)}
                    placeholder="560038"
                    className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                  />
                  {fieldErrors.postalCode && (
                    <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.postalCode}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="ship-address" className="block text-xs font-semibold text-espresso-dark mb-1">
                  Street Address & Apartment
                </label>
                <input
                  id="ship-address"
                  type="text"
                  required
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                  aria-invalid={Boolean(fieldErrors.address)}
                  placeholder="14 Palm Grove Avenue, Indiranagar"
                  className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                />
                {fieldErrors.address && (
                  <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.address}</p>
                )}
              </div>

              <div>
                <label htmlFor="ship-city" className="block text-xs font-semibold text-espresso-dark mb-1">
                  City
                </label>
                <input
                  id="ship-city"
                  type="text"
                  required
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  aria-invalid={Boolean(fieldErrors.city)}
                  placeholder="Bengaluru"
                  className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                />
                {fieldErrors.city && (
                  <p className="text-xs text-[#9E2A2B] mt-1">{fieldErrors.city}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-lg bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark transition-colors min-h-[48px]"
              >
                Continue to Payment Gateway
              </button>
            </form>
          )}

          {step === 'payment' && (
            <form onSubmit={handlePlaceOrder} noValidate className="space-y-5">
              <div role="radiogroup" aria-label="Select payment gateway method" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'card' as const, label: 'Card', icon: CreditCard },
                  { id: 'upi' as const, label: 'UPI Pay', icon: Smartphone },
                  { id: 'netbanking' as const, label: 'NetBanking', icon: Building2 },
                  { id: 'cod' as const, label: 'Cash on Delivery', icon: Truck },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setPaymentMethod(opt.id);
                        setPaymentError('');
                      }}
                      className={`p-3 rounded-xl border text-left flex flex-col gap-2 transition-colors min-h-[76px] ${
                        active
                          ? 'border-espresso bg-sand text-espresso-dark'
                          : 'border-sand-deep bg-cream text-taupe hover:border-taupe'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span className="text-xs font-semibold leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'card' && (
                <div className="bg-sand/45 border border-sand-deep rounded-xl p-4 space-y-3">
                  <p className="text-xs text-taupe">
                    256-bit tokenized card processing. Security codes are never stored.
                  </p>
                  <div>
                    <label htmlFor="card-name" className="block text-xs font-semibold text-espresso-dark mb-1">
                      Name on Card
                    </label>
                    <input
                      id="card-name"
                      type="text"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      placeholder="Ananya Sharma"
                      className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="card-number" className="block text-xs font-semibold text-espresso-dark mb-1">
                      Card Number
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 1111 1111 1111"
                      className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark tabular-nums min-h-[44px]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="card-expiry" className="block text-xs font-semibold text-espresso-dark mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="08/28"
                        className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark tabular-nums min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="card-cvv" className="block text-xs font-semibold text-espresso-dark mb-1">
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="•••"
                        className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark tabular-nums min-h-[44px]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="bg-sand/45 border border-sand-deep rounded-xl p-4 space-y-2">
                  <label htmlFor="upi-id" className="block text-xs font-semibold text-espresso-dark">
                    Enter UPI ID (GPay, PhonePe, Paytm, BHIM)
                  </label>
                  <input
                    id="upi-id"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="ananya.sharma@okaxis"
                    className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                  />
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div className="bg-sand/45 border border-sand-deep rounded-xl p-4 space-y-2">
                  <label htmlFor="bank-select" className="block text-xs font-semibold text-espresso-dark">
                    Select Bank
                  </label>
                  <select
                    id="bank-select"
                    value={bankCode}
                    onChange={(e) => setBankCode(e.target.value)}
                    className="w-full bg-cream border border-sand-deep rounded-lg px-3 py-2.5 text-sm text-espresso-dark min-h-[44px]"
                  >
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="AXIS">Axis Bank</option>
                  </select>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="bg-sand/45 border border-sand-deep rounded-xl p-4 text-sm text-espresso-dark space-y-1">
                  <p className="font-semibold">Cash or UPI at Doorstep</p>
                  <p className="text-xs text-taupe">
                    Pay {formatInr(totals.totalInr)} upon insured delivery to {shipping.city} ({shipping.postalCode}).
                  </p>
                </div>
              )}

              {paymentError && (
                <p role="alert" className="text-xs font-medium text-[#9E2A2B] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg p-3">
                  {paymentError}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="sm:w-1/3 py-3 px-4 rounded-lg border border-sand-deep text-xs font-semibold uppercase tracking-[0.12em] text-espresso-dark hover:bg-sand min-h-[48px]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="sm:w-2/3 py-3.5 px-5 rounded-lg bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark disabled:opacity-60 transition-colors min-h-[48px]"
                >
                  {submitting ? 'Authorizing Payment...' : `Pay ${formatInr(totals.totalInr)} Securely`}
                </button>
              </div>
            </form>
          )}

          {step === 'confirmed' && verifiedOrder && (
            <div className="space-y-5">
              <div className="bg-sand/65 border border-sand-deep rounded-xl p-5 flex items-start gap-4">
                <CheckCircle2 className="w-7 h-7 text-espresso shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-taupe">
                    {verifiedOrder.status}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-espresso-dark mt-0.5 tabular-nums">
                    Order #{verifiedOrder.orderId}
                  </h3>
                  <p className="text-xs text-taupe mt-1">
                    Estimated delivery by {verifiedOrder.estimatedDelivery} · {verifiedOrder.paymentSummary}
                  </p>
                </div>
              </div>

              <div className="border border-sand-deep rounded-xl p-4 space-y-2 text-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-taupe mb-2">
                  Itemized Receipt
                </p>
                {verifiedOrder.items.map((item) => (
                  <div key={`${item.productId}-${item.variant}`} className="flex justify-between gap-2 text-espresso-dark">
                    <span>
                      {item.name} × {item.quantity} ({item.variant})
                    </span>
                    <span className="tabular-nums font-medium">{formatInr(item.lineTotalInr)}</span>
                  </div>
                ))}
                <div className="pt-2 mt-2 border-t border-sand-deep flex justify-between font-semibold text-espresso-dark">
                  <span>Total Paid</span>
                  <span className="tabular-nums">{formatInr(verifiedOrder.totals.totalInr)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 px-5 rounded-lg bg-espresso text-cream text-xs font-semibold uppercase tracking-[0.14em] hover:bg-espresso-dark transition-colors min-h-[48px]"
              >
                Continue Exploring Diva Apparel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
