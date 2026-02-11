import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !secret) {
    return new NextResponse("Missing webhook secret/signature", { status: 400 });
  }

  const body = await req.text();
  let event: any;

  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err: any) {
    return new NextResponse(`Webhook Error: ${err?.message ?? "Unknown error"}`, { status: 400 });
  }

  // Checkout completed
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any;
    const purchaseId = session.metadata?.purchaseId as string | undefined;
    const email = session.customer_details?.email as string | undefined;

    if (purchaseId) {
      await prisma.purchase.update({
        where: { id: purchaseId },
        data: { status: "paid", email: email ?? null },
      }).catch(() => {});
    } else if (session.id) {
      await prisma.purchase.updateMany({
        where: { stripeSessionId: session.id },
        data: { status: "paid", email: email ?? null },
      }).catch(() => {});
    }
  }

  return NextResponse.json({ received: true });
}
