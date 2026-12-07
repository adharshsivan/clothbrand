import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOrderTotals,
  isValidLuhn,
  maskCardNumber,
  validateExpiry,
  validateUpiId,
  validateShippingDetails,
} from './checkout';

test('calculateOrderTotals applies DIVA10 promo and free shipping above ₹2,999', () => {
  const belowThreshold = calculateOrderTotals(
    [{ productId: 'sculpted-dome-hoops', priceInr: 1299, quantity: 1 }],
    ''
  );
  assert.equal(belowThreshold.subtotalInr, 1299);
  assert.equal(belowThreshold.shippingInr, 149);
  assert.equal(belowThreshold.taxInr, 65);
  assert.equal(belowThreshold.totalInr, 1513);

  const aboveThresholdWithPromo = calculateOrderTotals(
    [{ productId: 'cognac-saddle-bag', priceInr: 4000, quantity: 1 }],
    'diva10'
  );
  assert.equal(aboveThresholdWithPromo.discountInr, 400);
  assert.equal(aboveThresholdWithPromo.shippingInr, 0);
  assert.equal(aboveThresholdWithPromo.promoApplied, 'DIVA10');
  assert.equal(aboveThresholdWithPromo.taxInr, 180);
  assert.equal(aboveThresholdWithPromo.totalInr, 3780);
});

test('Luhn card validation and masking work accurately', () => {
  assert.equal(isValidLuhn('4111 1111 1111 1111'), true);
  assert.equal(isValidLuhn('4111 1111 1111 1112'), false);
  assert.equal(isValidLuhn('1234'), false);
  assert.equal(maskCardNumber('4111 1111 1111 4242'), '•••• •••• •••• 4242');
});

test('validateExpiry rejects past months and accepts future months', () => {
  const ref = new Date('2026-12-07T00:00:00Z');
  assert.equal(validateExpiry('12/26', ref), true);
  assert.equal(validateExpiry('01/28', ref), true);
  assert.equal(validateExpiry('11/26', ref), false);
  assert.equal(validateExpiry('13/28', ref), false);
});

test('validateUpiId and validateShippingDetails enforce strict formats', () => {
  assert.equal(validateUpiId('ananya.sharma@okaxis'), true);
  assert.equal(validateUpiId('invalid-upi'), false);

  const invalidShipping = validateShippingDetails({
    fullName: 'A',
    email: 'bad-email',
    phone: '123',
    address: 'Hi',
    city: '',
    postalCode: '1',
  });
  assert.equal(Object.keys(invalidShipping).length, 6);

  const validShipping = validateShippingDetails({
    fullName: 'Meera Kapoor',
    email: 'meera@example.com',
    phone: '9876543210',
    address: '14 Palm Grove Avenue, Indiranagar',
    city: 'Bengaluru',
    postalCode: '560038',
  });
  assert.equal(Object.keys(validShipping).length, 0);
});
