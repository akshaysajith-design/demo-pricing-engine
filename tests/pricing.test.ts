import { describe, expect, it } from "vitest";
import { calculateCheckout } from "../src/pricing.js";

describe("calculateCheckout", () => {
  it("returns zeroed quote for an empty cart", () => {
    const quote = calculateCheckout({
      items: [],
      region: "CA",
      shippingCents: 500,
    });

    expect(quote).toEqual({
      subtotalCents: 0,
      discounts: [],
      totalDiscountCents: 0,
      taxableSubtotalCents: 0,
      taxCents: 0,
      shippingCents: 0,
      totalCents: 0,
    });
  });

  it("calculates subtotal, tax, and shipping for a California order", () => {
    const quote = calculateCheckout({
      items: [
        {
          sku: "KB-01",
          name: "Wireless Keyboard",
          unitPriceCents: 10000,
          quantity: 1,
          category: "physical",
        },
      ],
      region: "CA",
      shippingCents: 750,
    });

    expect(quote.subtotalCents).toBe(10000);
    expect(quote.taxableSubtotalCents).toBe(10000);
    expect(quote.taxCents).toBe(825);
    expect(quote.shippingCents).toBe(750);
    expect(quote.totalCents).toBe(11575);
  });

  it("calculates mixed physical and digital cart with shipping in New York", () => {
    const quote = calculateCheckout({
      items: [
        {
          sku: "STAND-01",
          name: "Laptop Stand",
          unitPriceCents: 6000,
          quantity: 1,
          category: "physical",
        },
        {
          sku: "THEME-01",
          name: "Icon Pack",
          unitPriceCents: 2000,
          quantity: 1,
          category: "digital",
        },
      ],
      region: "NY",
      shippingCents: 1000,
    });

    expect(quote.subtotalCents).toBe(8000);
    expect(quote.taxableSubtotalCents).toBe(9000);
    expect(quote.taxCents).toBe(799);
    expect(quote.totalCents).toBe(9799);
  });

  it("applies a percentage promo code in a tax-free region", () => {
    const quote = calculateCheckout({
      items: [
        {
          sku: "HEADSET-01",
          name: "Studio Headphones",
          unitPriceCents: 12000,
          quantity: 1,
          category: "physical",
        },
      ],
      coupons: [{ code: "SPRING25", type: "percent", percentOff: 25 }],
      region: "OR",
      shippingCents: 500,
    });

    expect(quote.subtotalCents).toBe(12000);
    expect(quote.totalDiscountCents).toBe(3000);
    expect(quote.taxCents).toBe(0);
    expect(quote.totalCents).toBe(9500);
  });

  it("applies stacked promo codes in a tax-free region", () => {
    const quote = calculateCheckout({
      items: [
        {
          sku: "DESK-MAT",
          name: "Wool Desk Mat",
          unitPriceCents: 5000,
          quantity: 2,
          category: "physical",
        },
      ],
      coupons: [
        { code: "SAVE10", type: "percent", percentOff: 10, stackable: true },
        { code: "BONUS5", type: "fixed", amountOffCents: 500, stackable: true },
      ],
      region: "OR",
      shippingCents: 0,
    });

    expect(quote.subtotalCents).toBe(10000);
    expect(quote.totalDiscountCents).toBe(1500);
    expect(quote.totalCents).toBe(8500);
  });
});
