# Checkout Pricing Engine

Lightweight TypeScript library for calculating e-commerce checkout totals, promotional coupon discounts, and regional sales tax in integer cents.

## Quick Start

```bash
pnpm install
pnpm test
pnpm typecheck
```

## Overview

- `src/types.ts` — Domain types for cart items, coupons, tax rules, and checkout quotes.
- `src/coupons.ts` — Promo code validation and discount calculation (percentage and fixed-amount coupons, stackability, minimum spend, and maximum discount caps).
- `src/tax.ts` — Regional tax rate table (`CA`, `NY`, `TX`, `OR`, `DE`) and taxable-base calculation for physical goods, digital goods, gift cards, and shipping.
- `src/pricing.ts` — `calculateCheckout` entry point that combines item subtotals, discounts, tax, and shipping into a `CheckoutQuote`.

## Usage

```ts
import { calculateCheckout } from "./src/index.js";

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
  coupons: [{ code: "WELCOME10", type: "percent", percentOff: 10 }],
  region: "CA",
  shippingCents: 500,
});
```

All monetary values are represented in integer cents to avoid floating-point drift.
