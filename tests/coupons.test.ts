import { describe, expect, it } from "vitest";
import { applyCoupons, CouponError } from "../src/coupons.js";

describe("applyCoupons", () => {
  it("applies a single percentage coupon", () => {
    const result = applyCoupons(10000, [
      { code: "SAVE15", type: "percent", percentOff: 15 },
    ]);

    expect(result.discounts).toEqual([{ code: "SAVE15", amountCents: 1500 }]);
    expect(result.totalDiscountCents).toBe(1500);
  });

  it("respects maxDiscountCents on percentage coupons", () => {
    const result = applyCoupons(50000, [
      {
        code: "BIG20",
        type: "percent",
        percentOff: 20,
        maxDiscountCents: 5000,
      },
    ]);

    expect(result.totalDiscountCents).toBe(5000);
  });

  it("caps a single fixed coupon at the subtotal", () => {
    const result = applyCoupons(3000, [
      { code: "GIFT50", type: "fixed", amountOffCents: 5000 },
    ]);

    expect(result.discounts).toEqual([{ code: "GIFT50", amountCents: 3000 }]);
    expect(result.totalDiscountCents).toBe(3000);
  });

  it("skips coupons when minSubtotalCents is not met", () => {
    const result = applyCoupons(2500, [
      {
        code: "SPEND50",
        type: "fixed",
        amountOffCents: 1000,
        minSubtotalCents: 5000,
      },
    ]);

    expect(result.discounts).toEqual([]);
    expect(result.totalDiscountCents).toBe(0);
  });

  it("rejects combining non-stackable coupons", () => {
    expect(() =>
      applyCoupons(10000, [
        { code: "SAVE10", type: "percent", percentOff: 10, stackable: true },
        { code: "FLAT5", type: "fixed", amountOffCents: 500, stackable: false },
      ]),
    ).toThrow(CouponError);
  });

  it("rejects duplicate coupon codes regardless of case", () => {
    expect(() =>
      applyCoupons(10000, [
        { code: "save10", type: "percent", percentOff: 10, stackable: true },
        { code: "SAVE10", type: "percent", percentOff: 10, stackable: true },
      ]),
    ).toThrow(CouponError);
  });

  it("combines multiple stackable coupons", () => {
    const result = applyCoupons(10000, [
      { code: "SAVE10", type: "percent", percentOff: 10, stackable: true },
      { code: "LOYALTY5", type: "fixed", amountOffCents: 500, stackable: true },
    ]);

    expect(result.discounts).toEqual([
      { code: "SAVE10", amountCents: 1000 },
      { code: "LOYALTY5", amountCents: 500 },
    ]);
    expect(result.totalDiscountCents).toBe(1500);
  });
});
