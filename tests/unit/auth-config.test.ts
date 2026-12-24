import { describe, expect, it } from "vitest";
import { OTP_PATTERN, parseAuthProviders, resolveNextPath, signInHref } from "@/features/auth/config";
import { authHrefs } from "@/features/entitlements/sign-in-gate";

describe("parseAuthProviders", () => {
  it("returns nothing for empty or missing values", () => {
    expect(parseAuthProviders(undefined)).toEqual([]);
    expect(parseAuthProviders(null)).toEqual([]);
    expect(parseAuthProviders("")).toEqual([]);
    expect(parseAuthProviders(" , ,")).toEqual([]);
  });

  it("ignores case, spaces, duplicates and unknown names, and keeps display order", () => {
    expect(parseAuthProviders("facebook, Google ,apple,google")).toEqual(["google", "apple", "facebook"]);
    expect(parseAuthProviders("github twitter myspace")).toEqual(["github"]);
    expect(parseAuthProviders("APPLE")).toEqual(["apple"]);
  });
});

describe("resolveNextPath", () => {
  const host = "designlike.vercel.app";

  it("uses a safe explicit next", () => {
    expect(resolveNextPath("/resources/aurora?tab=code", null, host)).toBe("/resources/aurora?tab=code");
  });

  it("rejects unsafe or looping next values", () => {
    expect(resolveNextPath("https://evil.example", null, host)).toBe("/dashboard");
    expect(resolveNextPath("//evil.example", null, host)).toBe("/dashboard");
    expect(resolveNextPath("/sign-in?next=/x", null, host)).toBe("/dashboard");
    expect(resolveNextPath("/sign-up", null, host)).toBe("/dashboard");
    expect(resolveNextPath("/auth/callback", null, host)).toBe("/dashboard");
  });

  it("falls back to the same-site page the visitor came from", () => {
    expect(resolveNextPath(null, "https://designlike.vercel.app/explore?type=hero", host)).toBe("/explore?type=hero");
    expect(resolveNextPath(null, "https://designlike.vercel.app/", host)).toBe("/");
    expect(resolveNextPath("", "https://designlike.vercel.app/pricing", host)).toBe("/pricing");
  });

  it("ignores cross-site, auth-page and malformed referers", () => {
    expect(resolveNextPath(null, "https://evil.example/explore", host)).toBe("/dashboard");
    expect(resolveNextPath(null, "https://designlike.vercel.app/sign-in", host)).toBe("/dashboard");
    expect(resolveNextPath(null, "not a url", host)).toBe("/dashboard");
    expect(resolveNextPath(null, "https://designlike.vercel.app/explore", null)).toBe("/dashboard");
  });
});

describe("sign-in links", () => {
  it("keeps next and omits the default", () => {
    expect(signInHref("/resources/a b")).toBe("/sign-in?next=%2Fresources%2Fa%20b");
    expect(signInHref("/dashboard")).toBe("/sign-in");
    expect(signInHref("//evil.example")).toBe("/sign-in");
  });

  it("points every gate link at the single sign-in page", () => {
    const h = authHrefs("/resources/aurora");
    expect(h.signIn).toBe("/sign-in?next=%2Fresources%2Faurora");
    expect(h.signUp).toBe(h.signIn);
    expect(h.emailLink).toBe(h.signIn);
    expect(authHrefs("https://evil.example").signIn).toBe("/sign-in?next=%2F");
  });
});

describe("OTP_PATTERN", () => {
  it("accepts 6 to 10 digits only", () => {
    expect(OTP_PATTERN.test("123456")).toBe(true);
    expect(OTP_PATTERN.test("1234567890")).toBe(true);
    expect(OTP_PATTERN.test("12345")).toBe(false);
    expect(OTP_PATTERN.test("12345a")).toBe(false);
    expect(OTP_PATTERN.test("12345678901")).toBe(false);
  });
});
