import { applyCoupons } from "./coupons.js";
import { calculateTax } from "./tax.js";
import type { CartItem, CheckoutInput, CheckoutQuote } from "./types.js";

function validateItem(item: CartItem): void {
  if (!Number.isInteger(item.unitPriceCents) || item.unitPriceCents < 0) {
    throw new RangeError(
      `Invalid unitPriceCents for ${item.sku}: ${item.unitPriceCents}`,
    );
  }
  if (!Number.isInteger(item.quantity) || item.quantity < 0) {
    throw new RangeError(
      `Invalid quantity for ${item.sku}: ${item.quantity}`,
    );
  }
}

export function calculateSubtotal(items: CartItem[]): number {
  let subtotalCents = 0;
  for (const item of items) {
    validateItem(item);
    subtotalCents += item.unitPriceCents * item.quantity;
  }
  return subtotalCents;
}

export function calculateCheckout(input: CheckoutInput): CheckoutQuote {
  const shippingCents = input.shippingCents ?? 0;
  if (!Number.isInteger(shippingCents) || shippingCents < 0) {
    throw new RangeError(`Invalid shippingCents: ${shippingCents}`);
  }

  if (input.items.length === 0) {
    return {
      subtotalCents: 0,
      discounts: [],
      totalDiscountCents: 0,
      taxableSubtotalCents: 0,
      taxCents: 0,
      shippingCents: 0,
      totalCents: 0,
    };
  }

  const subtotalCents = calculateSubtotal(input.items);
  const { discounts, totalDiscountCents } = applyCoupons(
    subtotalCents,
    input.coupons ?? [],
  );

  const { taxableSubtotalCents, taxCents } = calculateTax(
    input.items,
    input.region,
    shippingCents,
  );

  const discountedSubtotalCents = subtotalCents - totalDiscountCents;
  const totalCents = discountedSubtotalCents + taxCents + shippingCents;

  return {
    subtotalCents,
    discounts,
    totalDiscountCents,
    taxableSubtotalCents,
    taxCents,
    shippingCents,
    totalCents,
  };
}
