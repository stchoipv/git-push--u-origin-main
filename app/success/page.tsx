import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import { setPurchaseCookie } from "@/lib/auth";

export default async function SuccessPage({ searchParams }: { searchParams: { session_id?: string } }) {
  const sessionId = searchParams.session_id;
  if (!sessionId) {
    return (
      <div className="card">
        <h1 className="h1">Missing session</h1>
        <p className="p">No Stripe session_id found.</p>
        <a className="btn secondary" href="/start">Go back</a>
      </div>
    );
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const paid = session.payment_status === "paid";

  // Map to purchase (prefer metadata.purchaseId, fallback to session id)
  const purchaseId = (session.metadata?.purchaseId as string | undefined) ?? null;
  let purchase = purchaseId
    ? await prisma.purchase.findUnique({ where: { id: purchaseId } })
    : await prisma.purchase.findFirst({ where: { stripeSessionId: sessionId } });

  if (!purchase) {
    return (
      <div className="card">
        <h1 className="h1">Purchase not found</h1>
        <p className="p">We could not locate your purchase record.</p>
        <a className="btn secondary" href="/start">Try again</a>
      </div>
    );
  }

  if (paid && purchase.status !== "paid") {
    purchase = await prisma.purchase.update({
      where: { id: purchase.id },
      data: { status: "paid", email: purchase.email ?? session.customer_details?.email ?? null },
    });
  }

  if (purchase.status === "paid") {
    setPurchaseCookie(purchase.id);
    redirect("/assessment");
  }

  return (
    <div className="card">
      <h1 className="h1">Payment pending</h1>
      <p className="p">
        Your payment is not confirmed yet. If you just completed checkout, wait a moment and refresh this page.
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        <a className="btn" href={`/success?session_id=${encodeURIComponent(sessionId)}`}>Refresh</a>
        <a className="btn secondary" href="/start">Back to start</a>
      </div>
    </div>
  );
}
