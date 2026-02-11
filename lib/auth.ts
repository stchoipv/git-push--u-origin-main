import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE_NAME = "bd_token";

export type PurchaseCookieOptions = {
  httpOnly: boolean;
  sameSite: "lax" | "strict" | "none";
  secure: boolean;
  path: string;
  maxAge: number;
};

export function signPurchaseToken(purchaseId: string): string {
  const secret =
    process.env.APP_SECRET ||
    (process.env.NODE_ENV !== "production" ? "dev_secret_change_me" : "");

  if (!secret) throw new Error("APP_SECRET is not set");

  const ts = Math.floor(Date.now() / 1000);
  const payload = `${purchaseId}.${ts}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifyPurchaseToken(
  token: string
): { purchaseId: string; ts: number } | null {
  const secret =
    process.env.APP_SECRET ||
    (process.env.NODE_ENV !== "production" ? "dev_secret_change_me" : "");

  if (!secret) throw new Error("APP_SECRET is not set");

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [purchaseId, tsStr, sig] = parts;
  const payload = `${purchaseId}.${tsStr}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (expected.length !== sig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;

  const ts = Number(tsStr);
  if (!Number.isFinite(ts)) return null;

  // 30일 만료
  const age = Math.floor(Date.now() / 1000) - ts;
  if (age > 60 * 60 * 24 * 30) return null;

  return { purchaseId, ts };
}

// ✅ 쿠키 "세팅"은 여기서 하지 않습니다.
// Route Handler에서 cookies().set()에 쓸 값만 만들어서 반환합니다.
export function buildPurchaseCookie(purchaseId: string): {
  name: string;
  value: string;
  options: PurchaseCookieOptions;
} {
  const token = signPurchaseToken(purchaseId);
  return {
    name: COOKIE_NAME,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    },
  };
}

// ✅ 읽기는 Server Component에서도 가능
export function getPurchaseIdFromCookie(): string | null {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const parsed = verifyPurchaseToken(token);
  return parsed?.purchaseId ?? null;
}
