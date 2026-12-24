import { describe, expect, it } from "vitest";
import { allocate, applyCoupon, commissionSplit, decimalStringToMinor, minorToDecimalString } from "@/lib/payments/money";

describe("money", () => {
  it("formats minor units for provider APIs", () => {
    expect(minorToDecimalString(0)).toBe("0.00");
    expect(minorToDecimalString(5)).toBe("0.05");
    expect(minorToDecimalString(1250)).toBe("12.50");
    expect(() => minorToDecimalString(-1)).toThrow();
    expect(() => minorToDecimalString(1.5)).toThrow();
  });

  it("parses provider decimal strings without floating point errors", () => {
    expect(decimalStringToMinor("12.50")).toBe(1250);
    expect(decimalStringToMinor("12.5")).toBe(1250);
    expect(decimalStringToMinor("12")).toBe(1200);
    expect(decimalStringToMinor("0.29")).toBe(29);
    expect(decimalStringToMinor("1.005")).toBeNull();
    expect(decimalStringToMinor("-1.00")).toBeNull();
    expect(decimalStringToMinor("abc")).toBeNull();
  });

  it("allocates exactly, with remainders going to the largest fractions", () => {
    expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(allocate(31, [1000, 2000])).toEqual([10, 21]);
    expect(allocate(0, [1, 2])).toEqual([0, 0]);
    expect(allocate(10, [0, 0])).toEqual([0, 0]);
    const parts = allocate(997, [300, 450, 1200]);
    expect(parts.reduce((a, b) => a + b, 0)).toBe(997);
  });

  it("splits commission with the platform absorbing payment fees", () => {
    const s = commissionSplit(2400, 120, 8000);
    expect(s.creatorNet).toBe(1920);
    expect(s.platformFee).toBe(360);
    expect(s.creatorNet + s.platformFee + s.paymentFee).toBe(2400);
    expect(() => commissionSplit(100, 0, 12000)).toThrow();
  });

  it("never records a negative platform fee when the payment fee exceeds the platform share", () => {
    const s = commissionSplit(100, 54, 8000); // $1.00 item, $0.54 fee
    expect(s.platformFee).toBe(0);
    expect(s.creatorNet).toBe(46);
    expect(s.creatorNet).toBe(s.gross - s.paymentFee - s.platformFee);
  });

  it("applies coupons on the server and never discounts to zero", () => {
    expect(applyCoupon(2000, null)).toBe(0);
    expect(applyCoupon(2000, { discount_type: "percent", discount_value: 25 })).toBe(500);
    expect(applyCoupon(2000, { discount_type: "fixed", discount_value: 5000 })).toBe(1900);
    expect(applyCoupon(2000, { discount_type: "percent", discount_value: 150 })).toBe(1900);
    expect(applyCoupon(500, { discount_type: "fixed", discount_value: 100, min_subtotal_minor: 1000 })).toBe(0);
  });
});
