import { describe, expect, it } from "vitest";
import { calculateTax } from "../src/tax.js";
import type { CartItem } from "../src/types.js";

const physicalItem: CartItem = {
  sku: "MUG-01",
  name: "Ceramic Mug",
  unitPriceCents: 2000,
  quantity: 2,
  category: "physical",
};

const digitalItem: CartItem = {
  sku: "EBOOK-01",
  name: "TypeScript Field Guide",
  unitPriceCents: 3000,
  quantity: 1,
  category: "digital",
};

const giftCard: CartItem = {
  sku: "GC-50",
  name: "$50 Store Gift Card",
  unitPriceCents: 5000,
  quantity: 1,
  category: "gift_card",
};

describe("calculateTax", () => {
  it("exempts digital goods and shipping in California", () => {
    const result = calculateTax([physicalItem, digitalItem], "CA", 800);

    expect(result.taxableSubtotalCents).toBe(4000);
    expect(result.taxCents).toBe(330);
  });

  it("taxes physical items, digital goods, and shipping in New York", () => {
    const result = calculateTax([physicalItem, digitalItem], "NY", 800);

    expect(result.taxableSubtotalCents).toBe(7800);
    expect(result.taxCents).toBe(692);
  });

  it("always exempts gift cards from sales tax", () => {
    const result = calculateTax([giftCard, physicalItem], "TX", 0);

    expect(result.taxableSubtotalCents).toBe(4000);
    expect(result.taxCents).toBe(250);
  });

  it("returns zero tax in tax-free states", () => {
    expect(calculateTax([physicalItem], "OR", 1000)).toEqual({
      taxableSubtotalCents: 0,
      taxCents: 0,
    });
    expect(calculateTax([physicalItem], "DE", 1000)).toEqual({
      taxableSubtotalCents: 0,
      taxCents: 0,
    });
  });
});
