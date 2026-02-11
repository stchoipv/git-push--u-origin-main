import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getPurchaseIdFromCookie } from "@/lib/auth";
import { generateEducationReport } from "@/lib/report";
import { validateAnswers30Q } from "@/lib/scoring";

export async function POST(req: Request) {
  const cookiePurchaseId = getPurchaseIdFromCookie();
  if (!cookiePurchaseId) return new NextResponse("Not authorized. Please start from /start.", { status: 401 });

  const body = await req.json().catch(() => null) as any;
  if (!body) return new NextResponse("Invalid JSON.", { status: 400 });

  const { student, answers30Q, languageDefault } = body;

  // Ignore client-sent purchaseId and trust cookie
  const purchase = await prisma.purchase.findUnique({ where: { id: cookiePurchaseId } });
  if (!purchase || purchase.status !== "paid") return new NextResponse("Payment required.", { status: 402 });

  validateAnswers30Q(answers30Q);

  const report = generateEducationReport({
    languageDefault,
    student: {
    displayName: String(student?.displayName ?? "").trim() || "Student",
    school: student?.school ? String(student.school).trim() : null,
    gradeLevel: student?.gradeLevel ? String(student.gradeLevel).trim() : null,
    birthYear: student?.birthYear ? String(student.birthYear).trim() : null,
  },
    answers30Q,
    payment: { provider: "stripe", receiptEmail: purchase.email ?? null, transactionId: purchase.stripeSessionId ?? null },
  });

  await prisma.purchase.update({
    where: { id: purchase.id },
   data: { answers: JSON.stringify(answers30Q), report: JSON.stringify(report), completedAt: new Date() },
  });

  return NextResponse.json({ reportId: purchase.id });
}
