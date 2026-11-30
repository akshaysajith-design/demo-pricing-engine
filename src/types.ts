export type ItemCategory = "physical" | "digital" | "gift_card";

export interface CartItem {
  sku: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  category: ItemCategory;
}

export interface PercentCoupon {
  code: string;
  type: "percent";
  percentOff: number;
  minSubtotalCents?: number;
  maxDiscountCents?: number;
  stackable?: boolean;
}

export interface FixedCoupon {
  code: string;
  type: "fixed";
  amountOffCents: number;
  minSubtotalCents?: number;
  stackable?: boolean;
}

export type Coupon = PercentCoupon | FixedCoupon;

export type RegionCode = "CA" | "NY" | "TX" | "OR" | "DE";

export interface TaxRule {
  region: RegionCode;
  rate: number;
  taxDigitalGoods: boolean;
  taxShipping: boolean;
}

export interface CheckoutInput {
  items: CartItem[];
  coupons?: Coupon[];
  region: RegionCode;
  shippingCents?: number;
}

export interface DiscountLine {
  code: string;
  amountCents: number;
}

export interface CheckoutQuote {
  subtotalCents: number;
  discounts: DiscountLine[];
  totalDiscountCents: number;
  taxableSubtotalCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
}
