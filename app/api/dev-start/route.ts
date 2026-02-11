import { NextResponse } from "next/server";
import crypto from "crypto";
import { buildPurchaseCookie } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

// dev 환경에서 hot-reload 시 PrismaClient 중복 생성 방지
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export async function GET(request: Request) {
  const purchaseId = `dev_${crypto.randomBytes(8).toString("hex")}`;

  // ✅ 핵심: assessment에서 purchase.status === "paid" 체크하므로
  // dev-start에서 DB에 paid purchase를 반드시 만들어줘야 함
  await prisma.purchase.upsert({
    where: { id: purchaseId },
    update: { status: "paid" },
    create: {
      id: purchaseId,
      status: "paid",
      // 모델에 필요한 필드가 더 있다면 여기에 추가
    },
  });

  const res = NextResponse.redirect(new URL("/assessment", request.url));
  const { name, value, options } = buildPurchaseCookie(purchaseId);
  res.cookies.set(name, value, options);

  return res;
}
