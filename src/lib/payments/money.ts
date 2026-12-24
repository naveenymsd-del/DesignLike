/** Money helpers. All amounts are integers in minor units; strings are only for provider APIs. */

export function minorToDecimalString(minor: number): string {
  if (!Number.isInteger(minor) || minor < 0) throw new Error("Amount must be a non-negative integer of minor units");
  return `${Math.floor(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;
}

/** Parses "12.5" / "12.50" / "12" into 1250 without floating-point maths. Returns null for invalid input. */
export function decimalStringToMinor(value: string): number | null {
  const m = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0"));
}

/** Split `total` across `weights` proportionally, assigning rounding remainders to the largest shares. Sum is exact. */
export function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum === 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const floors = raw.map(Math.floor);
  let rest = total - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac);
  for (const { i } of order) {
    if (rest <= 0) break;
    floors[i]++;
    rest--;
  }
  return floors;
}

export interface Split {
  gross: number;
  paymentFee: number;
  platformFee: number;
  creatorNet: number;
}

/**
 * Creator commission. Platform share is taken from the gross; the payment
 * processor fee is borne by the platform share first (documented in PAYMENT_FLOW.md).
 */
export function commissionSplit(gross: number, paymentFee: number, creatorShareBps: number): Split {
  if (creatorShareBps < 0 || creatorShareBps > 10_000) throw new Error("creatorShareBps out of range");
  const fee = Math.min(Math.max(0, paymentFee), gross);
  const share = Math.floor((gross * creatorShareBps) / 10_000);
  // The platform absorbs the payment fee from its share; if the fee is larger than that
  // share (tiny or heavily discounted prices), the remainder comes out of the creator's.
  const platformFee = Math.max(0, gross - share - fee);
  const creatorNet = gross - fee - platformFee;
  return { gross, paymentFee: fee, platformFee, creatorNet };
}

export interface Coupon {
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_subtotal_minor?: number | null;
}

export function applyCoupon(subtotal: number, coupon: Coupon | null): number {
  if (!coupon) return 0;
  if (coupon.min_subtotal_minor && subtotal < coupon.min_subtotal_minor) return 0;
  const d = coupon.discount_type === "percent" ? Math.floor((subtotal * Math.min(100, Math.max(0, coupon.discount_value))) / 100) : coupon.discount_value;
  // Never discount to zero through PayPal: a zero-value order can't be captured.
  return Math.max(0, Math.min(d, subtotal - 100));
}
