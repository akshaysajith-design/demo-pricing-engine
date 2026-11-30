import type { CartItem, RegionCode, TaxRule } from "./types.js";

export const TAX_RULES: Record<RegionCode, TaxRule> = {
  CA: {
    region: "CA",
    rate: 0.0825,
    taxDigitalGoods: false,
    taxShipping: false,
  },
  NY: {
    region: "NY",
    rate: 0.08875,
    taxDigitalGoods: true,
    taxShipping: true,
  },
  TX: {
    region: "TX",
    rate: 0.0625,
    taxDigitalGoods: true,
    taxShipping: true,
  },
  OR: {
    region: "OR",
    rate: 0,
    taxDigitalGoods: false,
    taxShipping: false,
  },
  DE: {
    region: "DE",
    rate: 0,
    taxDigitalGoods: false,
    taxShipping: false,
  },
};

export interface TaxCalculation {
  taxableSubtotalCents: number;
  taxCents: number;
}

export function getTaxRule(region: RegionCode): TaxRule {
  return TAX_RULES[region];
}

export function calculateTax(
  items: CartItem[],
  region: RegionCode,
  shippingCents = 0,
): TaxCalculation {
  const rule = getTaxRule(region);

  if (rule.rate === 0) {
    return { taxableSubtotalCents: 0, taxCents: 0 };
  }

  const taxableItemsCents = items.reduce((sum, item) => {
    if (item.category === "gift_card") {
      return sum;
    }
    if (item.category === "digital" && !rule.taxDigitalGoods) {
      return sum;
    }
    return sum + item.unitPriceCents * item.quantity;
  }, 0);

  const taxableShippingCents = rule.taxShipping ? shippingCents : 0;
  const taxableSubtotalCents = taxableItemsCents + taxableShippingCents;
  const taxCents = Math.round(taxableSubtotalCents * rule.rate);

  return { taxableSubtotalCents, taxCents };
}
