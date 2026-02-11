import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getPurchaseIdFromCookie } from "@/lib/auth";

export default async function ResultsPage({ params }: { params: { id: string } }) {
  const purchaseId = getPurchaseIdFromCookie();
  if (!purchaseId) redirect("/start");

  // 결제(또는 dev-start paid) 확인
  const viewerPurchase = await prisma.purchase.findUnique({ where: { id: purchaseId } });
  if (!viewerPurchase || viewerPurchase.status !== "paid") redirect("/start");

  // results/:id 는 purchase.id (서버가 reportId로 보내지만 실제 purchase.id)
  const purchase = await prisma.purchase.findUnique({ where: { id: params.id } });
  if (!purchase?.report) redirect("/assessment");

  return (
    <div className="card">
      <h1 className="h1">Your BrainDot Report</h1>
      <p className="p">
        Use the report’s language switcher (EN/ES/FR/DE/KO). For a PDF, use your browser’s Print → Save as PDF.
      </p>
      <div className="hr" />
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <a className="btn" href={`/report/${encodeURIComponent(params.id)}`} target="_blank" rel="noreferrer">
          Open Report in New Tab
        </a>
        <a className="btn secondary" href="/assessment">Back</a>
      </div>
      <iframe
        src={`/report/${encodeURIComponent(params.id)}`}
        style={{ width: "100%", height: "80vh", border: "1px solid var(--border)", borderRadius: 12 }}
      />
    </div>
  );
}
