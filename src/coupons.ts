import type { Coupon, DiscountLine } from "./types.js";

export class CouponError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "CouponError";
    this.code = code;
  }
}

function validateCoupon(coupon: Coupon): void {
  if (!coupon.code.trim()) {
    throw new CouponError(coupon.code, "Coupon code must be non-empty.");
  }

  if (coupon.type === "percent") {
    if (coupon.percentOff <= 0 || coupon.percentOff > 100) {
      throw new CouponError(
        coupon.code,
        `Percent coupon ${coupon.code} must have percentOff between 1 and 100.`,
      );
    }
    if (coupon.maxDiscountCents !== undefined && coupon.maxDiscountCents < 0) {
      throw new CouponError(
        coupon.code,
        `Percent coupon ${coupon.code} cannot have a negative maxDiscountCents.`,
      );
    }
  } else if (coupon.amountOffCents <= 0) {
    throw new CouponError(
      coupon.code,
      `Fixed coupon ${coupon.code} must have a positive amountOffCents.`,
    );
  }
}

function computeSingleDiscount(subtotalCents: number, coupon: Coupon): number {
  if (
    coupon.minSubtotalCents !== undefined &&
    subtotalCents < coupon.minSubtotalCents
  ) {
    return 0;
  }

  if (coupon.type === "percent") {
    let amount = Math.round((subtotalCents * coupon.percentOff) / 100);
    if (coupon.maxDiscountCents !== undefined) {
      amount = Math.min(amount, coupon.maxDiscountCents);
    }
    return Math.min(amount, subtotalCents);
  }

  return Math.min(coupon.amountOffCents, subtotalCents);
}

export interface CouponResult {
  discounts: DiscountLine[];
  totalDiscountCents: number;
}

export function applyCoupons(
  subtotalCents: number,
  coupons: Coupon[],
): CouponResult {
  if (coupons.length === 0 || subtotalCents <= 0) {
    return { discounts: [], totalDiscountCents: 0 };
  }

  const seenCodes = new Set<string>();
  for (const coupon of coupons) {
    validateCoupon(coupon);
    const normalized = coupon.code.toUpperCase();
    if (seenCodes.has(normalized)) {
      throw new CouponError(
        coupon.code,
        `Duplicate coupon code: ${coupon.code}.`,
      );
    }
    seenCodes.add(normalized);
  }

  if (coupons.length > 1) {
    const nonStackable = coupons.find((coupon) => !coupon.stackable);
    if (nonStackable) {
      throw new CouponError(
        nonStackable.code,
        `Coupon ${nonStackable.code} cannot be combined with other promotions.`,
      );
    }
  }

  const discounts: DiscountLine[] = [];
  let totalDiscountCents = 0;

  for (const coupon of coupons) {
    const amountCents = computeSingleDiscount(subtotalCents, coupon);
    if (amountCents > 0) {
      discounts.push({ code: coupon.code, amountCents });
      totalDiscountCents += amountCents;
    }
  }

  return { discounts, totalDiscountCents };
}
