import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getPurchaseIdFromCookie } from "@/lib/auth";
import AssessmentClient from "./assessment-client";

export default async function AssessmentPage() {
  const purchaseId = getPurchaseIdFromCookie();
  if (!purchaseId) redirect("/start");

  const purchase = await prisma.purchase.findUnique({ where: { id: purchaseId } });
  if (!purchase || purchase.status !== "paid") redirect("/start");

  return (
    <div className="card">
      <h1 className="h1">BrainDot 30Q</h1>
      <p className="p">Answer all 30 items. When you submit, your education report will be generated automatically.</p>
      <div className="hr" />
      <AssessmentClient purchaseId={purchaseId} />
    </div>
  );
}
