export type PaymentMethod = 'card' | 'upi' | 'netbanking' | 'cod';

export interface BagLineInput {
  productId: string;
  priceInr: number;
  quantity: number;
}

export interface OrderTotals {
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  taxInr: number;
  totalInr: number;
  freeShippingThresholdInr: number;
  amountToFreeShippingInr: number;
  promoApplied: string | null;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export const FREE_SHIPPING_THRESHOLD_INR = 2999;
export const STANDARD_SHIPPING_INR = 149;
export const PROMO_CODES: Record<string, number> = {
  DIVA10: 0.1,
  FIRST15: 0.15,
};

export function calculateOrderTotals(
  lines: BagLineInput[],
  promoCodeRaw = ''
): OrderTotals {
  const subtotalInr = lines.reduce(
    (sum, line) => sum + Math.max(0, line.priceInr) * Math.max(0, Math.floor(line.quantity)),
    0
  );

  const normalizedPromo = promoCodeRaw.trim().toUpperCase();
  const discountRate = PROMO_CODES[normalizedPromo] ?? 0;
  const discountInr = Math.round(subtotalInr * discountRate);
  const discountedSubtotal = Math.max(0, subtotalInr - discountInr);

  const shippingInr =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : STANDARD_SHIPPING_INR;

  // 5% GST estimated transparently on discounted merchandise
  const taxInr = Math.round(discountedSubtotal * 0.05);
  const totalInr = discountedSubtotal + shippingInr + taxInr;

  return {
    subtotalInr,
    discountInr,
    shippingInr,
    taxInr,
    totalInr,
    freeShippingThresholdInr: FREE_SHIPPING_THRESHOLD_INR,
    amountToFreeShippingInr: Math.max(0, FREE_SHIPPING_THRESHOLD_INR - discountedSubtotal),
    promoApplied: discountRate > 0 ? normalizedPromo : null,
  };
}

export function isValidLuhn(rawCardNumber: string): boolean {
  const digits = rawCardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number.parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function maskCardNumber(rawCardNumber: string): string {
  const digits = rawCardNumber.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `•••• •••• •••• ${digits.slice(-4)}`;
}

export function validateExpiry(expiry: string, referenceDate = new Date()): boolean {
  const match = expiry.trim().match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!match) return false;
  const month = Number.parseInt(match[1], 10);
  const yearTwo = Number.parseInt(match[2], 10);
  if (month < 1 || month > 12) return false;

  const fullYear = 2000 + yearTwo;
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;

  return fullYear > currentYear || (fullYear === currentYear && month >= currentMonth);
}

export function validateUpiId(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]{2,40}@[a-zA-Z]{2,20}$/.test(upiId.trim());
}

export function validateShippingDetails(details: ShippingDetails): Record<string, string> {
  const errors: Record<string, string> = {};
  if (details.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  const phoneDigits = details.phone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }
  if (details.address.trim().length < 6) {
    errors.address = 'Please enter your full street address.';
  }
  if (details.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }
  if (!/^[A-Za-z0-9\s-]{4,10}$/.test(details.postalCode.trim())) {
    errors.postalCode = 'Enter a valid postal / PIN code.';
  }
  return errors;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
